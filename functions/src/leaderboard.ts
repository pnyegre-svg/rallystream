/**
 * @fileoverview Manages the creation and updating of materialized leaderboards.
 * A materialized leaderboard is a single document that aggregates all stage
 * results, pre-calculating ranks and gaps. This is a key cost-control measure,
 * as it allows hundreds or thousands of fans to read a single document instead
 * of performing a large query each.
 */
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";
import { hashLeaderboard, requireRole, nowTs } from "./util";

const db = admin.firestore();

/**
 * Recomputes the leaderboard for a given stage.
 * This function is designed to be called by other functions after a change
 * that could affect the results (e.g., a new time, penalty, or adjustment).
 *
 * @param eventId The ID of the event.
 * @param stageId The ID of the stage to recompute.
 * @returns A promise that resolves when the leaderboard is updated.
 */
export async function recomputeLeaderboard(eventId: string, stageId: string) {
  logger.log(`Recomputing leaderboard for ${eventId}/${stageId}...`);

  const stageResultsRef = db.collection(
    `events/${eventId}/stages/${stageId}/stageResults`
  );
  // An index is required for this query.
  const resultsSnap = await stageResultsRef
    .where("status", "in", ["ok", "incomplete"])
    .orderBy("totalMs", "asc")
    .get();

  if (resultsSnap.empty) {
    logger.warn(`No results found for ${eventId}/${stageId}, clearing board.`);
    // Clear the leaderboard if no results exist.
    await db
      .doc(`events/${eventId}/stages/${stageId}/leaderboard/${stageId}`)
      .set({ rows: [], hash: "", updatedAt: nowTs(), topN: 0 });
    return;
  }

  const results = resultsSnap.docs.map((doc) => doc.data());
  const leaderTimeMs = results[0].totalMs;

  const rows = results.map((r, index) => ({
    pos: index + 1,
    carId: r.carId,
    timeMs: r.totalMs,
    gapMs: r.totalMs - leaderTimeMs,
    penaltiesMs: r.penaltiesMs,
    status: r.status,
  }));

  const hash = hashLeaderboard(rows);
  const leaderboardData = {
    rows,
    hash,
    updatedAt: nowTs(),
    topN: rows.length,
  };

  // The document ID is the stage ID itself, creating a singleton document.
  const leaderboardRef = db.doc(
    `events/${eventId}/stages/${stageId}/leaderboard/${stageId}`
  );
  await leaderboardRef.set(leaderboardData);

  logger.log(`Leaderboard for ${eventId}/${stageId} updated successfully.`);
}

/**
 * A callable function for admins to manually trigger a leaderboard recalc.
 * Useful for correcting data inconsistencies or testing.
 */
export const forceLeaderboardRecalc = functions
  .region("europe-west3")
  .https.onCall(async (data, context) => {
    requireRole(context, ["admin", "organizer"]);
    const { eventId, stageId } = data;

    if (!eventId || !stageId) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Missing eventId or stageId."
      );
    }

    try {
      await recomputeLeaderboard(eventId, stageId);
      return { success: true, message: "Leaderboard recomputation started." };
    } catch (error) {
      logger.error("Forced recalc failed:", error);
      throw new functions.https.HttpsError(
        "internal",
        "Failed to recompute leaderboard."
      );
    }
  });

/**
 * @fileoverview Handles the application of penalties and time adjustments.
 * This function listens for writes to the penalties and adjustments collections
 * and updates the corresponding aggregated stage result.
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";
import { z } from "zod";
import { PenaltyOrAdjustmentSchema, StageResultSchema } from "./types";
import { recomputeLeaderboard } from "./leaderboard";

const db = admin.firestore();

/**
 * A generic handler for both penalties and adjustments.
 *
 * @param change The document change object from the trigger.
 * @param context The event context.
 */
async function handlePenaltyOrAdjustment(
  change: functions.Change<functions.firestore.DocumentSnapshot>,
  context: functions.EventContext
) {
  // We only care about creation and updates. Deletes could be handled
  // to "undo" a penalty, but for an audit trail, it's better to create
  // an offsetting adjustment.
  if (!change.after.exists) {
    return;
  }
  const data = change.after.data()!;
  const { eventId } = context.params;

  // Validate the incoming data against the schema.
  const validation = PenaltyOrAdjustmentSchema.safeParse(data);
  if (!validation.success) {
    logger.error("Invalid penalty/adjustment data:", validation.error.issues);
    return;
  }
  const { scope, deltaMs } = validation.data;

  // We only handle stage-level penalties here. Event-level penalties
  // would be applied in a separate, final results calculation process.
  if (scope.type !== "stage" || !scope.stageId) {
    return;
  }

  const stageResultRef = db.doc(
    `events/${eventId}/stages/${scope.stageId}/stageResults/${scope.carId}`
  );

  try {
    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(stageResultRef);
      if (!doc.exists) {
        // This might happen if a penalty is issued before a car has started.
        // We'll create a placeholder result.
        logger.warn(
          `Stage result for car ${scope.carId} not found. Creating placeholder.`
        );
        const newResult = StageResultSchema.parse({
          carId: scope.carId,
          penaltiesMs: deltaMs,
          totalMs: deltaMs, // Total is just penalties for now
          status: "pending",
        });
        transaction.set(stageResultRef, newResult);
      } else {
        const currentData = doc.data()!;
        const newPenaltiesMs = (currentData.penaltiesMs || 0) + deltaMs;
        const newTotalMs = (currentData.rawTimeMs || 0) + newPenaltiesMs;
        transaction.update(stageResultRef, {
          penaltiesMs: newPenaltiesMs,
          totalMs: newTotalMs,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    });

    // After the transaction, enqueue a leaderboard recalculation.
    await recomputeLeaderboard(eventId, scope.stageId);
    logger.log(
      `Applied ${deltaMs}ms to ${scope.carId} on stage ${scope.stageId}.`
    );
  } catch (error) {
    logger.error("Failed to apply penalty/adjustment:", error);
  }
}

// Trigger for penalties
export const onPenaltyWrite = functions
  .region("europe-west3")
  .firestore.document("events/{eventId}/penalties/{penId}")
  .onWrite(handlePenaltyOrAdjustment);

// Trigger for adjustments
export const onAdjustmentWrite = functions
  .region("europe-west3")
  .firestore.document("events/{eventId}/adjustments/{adjId}")
  .onWrite(handlePenaltyOrAdjustment);

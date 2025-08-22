/**
 * @fileoverview Foundational logic for fan alerts.
 * This function is triggered when a stage leaderboard is updated. It compares
 * the new leaderboard with the previous state to identify significant ranking
 * changes or lead changes and queues them for potential fan notifications.
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

const db = admin.firestore();

// This threshold can be configured, e.g., via Remote Config.
const RANK_JUMP_THRESHOLD = 3;

type LeaderboardRow = {
  pos: number;
  carId: string;
};

/**
 * Triggered on write to a materialized leaderboard document. It identifies
 * significant changes and writes them to an alertsQueue collection.
 */
export const onLeaderboardUpdate = functions
  .region("europe-west3")
  .firestore.document(
    "events/{eventId}/stages/{stageId}/leaderboard/{leaderboardDocId}"
  )
  .onWrite(async (change, context) => {
    const { eventId, stageId } = context.params;
    const beforeData = change.before.data();
    const afterData = change.after.data();

    // Ensure we have data to compare
    if (!afterData || !afterData.rows?.length) {
      logger.info("No new leaderboard data to process for alerts.", {
        eventId,
        stageId,
      });
      return;
    }
    // Exit if this is a new leaderboard with no history to compare against.
    if (!beforeData || !beforeData.rows?.length) {
      logger.info("New leaderboard created, no previous data for alerts.", {
        eventId,
        stageId,
      });
      return;
    }

    const beforeRows: LeaderboardRow[] = beforeData.rows;
    const afterRows: LeaderboardRow[] = afterData.rows;

    const beforePosMap = new Map<string, number>(
      beforeRows.map((r) => [r.carId, r.pos])
    );
    const afterPosMap = new Map<string, number>(
      afterRows.map((r) => [r.carId, r.pos])
    );
    const alerts: object[] = [];

    // 1. Check for a new leader
    const beforeLeader = beforeRows[0];
    const afterLeader = afterRows[0];
    if (beforeLeader.carId !== afterLeader.carId) {
      alerts.push({
        eventId,
        stageId,
        carId: afterLeader.carId,
        type: "lead_change",
        from: beforePosMap.get(afterLeader.carId) ?? 0,
        to: 1,
        ts: admin.firestore.FieldValue.serverTimestamp(),
        processed: false,
      });
    }

    // 2. Check for significant rank jumps
    for (const carId of afterPosMap.keys()) {
      const from = beforePosMap.get(carId);
      const to = afterPosMap.get(carId)!;
      // Alert on new entries into the top ranks or large jumps
      if (from === undefined || (from - to >= RANK_JUMP_THRESHOLD)) {
        alerts.push({
          eventId,
          stageId,
          carId,
          type: "rank_jump",
          from: from ?? 0, // 0 indicates new to leaderboard
          to: to,
          ts: admin.firestore.FieldValue.serverTimestamp(),
          processed: false,
        });
      }
    }

    if (alerts.length > 0) {
      const batch = db.batch();
      alerts.forEach((alert) => {
        const ref = db.collection("alertsQueue").doc();
        batch.set(ref, alert);
      });
      await batch.commit();
      logger.log(`Queued ${alerts.length} alerts for ${eventId}/${stageId}`, {
        count: alerts.length,
      });
    }
  });

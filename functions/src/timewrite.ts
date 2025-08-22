/**
 * @fileoverview Handles incoming time submissions from timekeepers.
 * This is the core of the results processing pipeline. It's designed to be
 * idempotent and robust, updating a materialized stage result for each car.
 */
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";
import { z } from "zod";
import { TimeSubmissionSchema, StageResultSchema } from "./types";
import { recomputeLeaderboard } from "./leaderboard";

const db = admin.firestore();

/**
 * Triggered on write to the times collection for a stage.
 * It processes start and finish times to calculate a raw stage time.
 */
export const onTimeWrite = functions
  .region("europe-west3")
  .firestore.document("events/{eventId}/stages/{stageId}/times/{submissionId}")
  .onWrite(async (change, context) => {
    // For idempotency, we primarily care about the creation of a new time.
    // An onWrite trigger also protects against duplicate function executions for the same event.
    // If the document already existed and the data is identical, we can exit early.
    if (change.before.exists &&
        JSON.stringify(change.before.data()) === JSON.stringify(change.after.data())) {
      logger.log("Duplicate onTimeWrite trigger ignored.", {
        submissionId: context.params.submissionId,
      });
      return null;
    }

    // We only process the write if it's a new document or being updated.
    const submissionData = change.after.data();
    if (!submissionData) {
      logger.log("Time submission deleted, no action taken.", {
        submissionId: context.params.submissionId,
      });
      return null;
    }

    const { eventId, stageId, submissionId } = context.params;

    // Validate the incoming data against the Zod schema.
    const validation = TimeSubmissionSchema.safeParse(submissionData);
    if (!validation.success) {
      logger.error("Invalid time submission data:", {
        submissionId,
        error: validation.error.issues,
      });
      // Optionally, write to an error collection for manual review.
      return null;
    }
    const { carId, control, valueMs, submittedBy } = validation.data;
    const stageResultRef = db.doc(`events/${eventId}/stages/${stageId}/stageResults/${carId}`);

    try {
      await db.runTransaction(async (transaction) => {
        const doc = await transaction.get(stageResultRef);
        let currentData = doc.data();

        // If the stage result doesn't exist, create it.
        if (!doc.exists) {
          currentData = StageResultSchema.parse({ carId });
        }

        const updates: Partial<z.infer<typeof StageResultSchema>> = {};

        if (control === "start") {
          updates.startMs = valueMs;
        } else if (control === "finish") {
          updates.finishMs = valueMs;
        }

        const start = updates.startMs ?? currentData?.startMs;
        const finish = updates.finishMs ?? currentData?.finishMs;

        // Recompute raw time if we have both start and finish.
        if (start && finish) {
          updates.rawTimeMs = Math.max(0, finish - start);
          updates.status = "ok";
        } else {
          updates.status = "incomplete";
        }
        
        // Recompute total time.
        const penaltiesMs = currentData?.penaltiesMs ?? 0;
        updates.totalMs = (updates.rawTimeMs ?? currentData?.rawTimeMs ?? 0) + penaltiesMs;

        if (doc.exists) {
            transaction.update(stageResultRef, {...updates, updatedAt: admin.firestore.FieldValue.serverTimestamp()});
        } else {
            transaction.set(stageResultRef, {...currentData, ...updates, updatedAt: admin.firestore.FieldValue.serverTimestamp()});
        }
      });
      
      // Write a record to the audit log after successfully committing the transaction.
      const auditRef = db.collection("audit").doc();
      await auditRef.set({
          actorUid: submittedBy,
          eventId,
          path: change.after.ref.path,
          action: "timewrite",
          after: submissionData,
          ts: admin.firestore.FieldValue.serverTimestamp(),
      });
      
      // Enqueue leaderboard recalculation.
      // This is done outside the transaction to avoid contention.
      await recomputeLeaderboard(eventId, stageId);

    } catch (error) {
      logger.error("Error processing time submission:", {
        submissionId,
        error,
      });
      // Re-throw error to signal failure, causing Firestore to retry the function.
      throw error;
    }
    return null;
  });

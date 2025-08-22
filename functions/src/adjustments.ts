
'use server';
/**
 * @fileoverview Manages triggers related to penalties and adjustments.
 */

import * as logger from 'firebase-functions/logger';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { computeStageLeaderboard } from './liveResults';

/**
 * A Firestore trigger that runs whenever a new adjustment/penalty is created.
 */
export const onAdjustmentWrite = onDocumentCreated(
  {
    document: 'events/{eventId}/adjustments/{adjustmentId}',
    region: 'europe-west3',
  },
  async (event) => {
    const { eventId } = event.params;
    const adjustment = event.data?.data();

    const stageId = adjustment?.scope?.stageId;

    if (!stageId) {
      logger.warn('Adjustment missing stageId, skipping leaderboard recompute.', {
        eventId,
        adjustmentId: event.params.adjustmentId,
      });
      return;
    }

    // A penalty or adjustment was applied, we need to recompute the leaderboard.
    const count = await computeStageLeaderboard(eventId, stageId);
    logger.log(
      `Leaderboard recomputed due to new adjustment for stage ${stageId}`,
      { eventId, stageId, count }
    );
  }
);

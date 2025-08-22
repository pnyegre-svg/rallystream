
'use server';
/**
 * @fileoverview Manages live results processing for RallyStream.
 *
 * This file contains the core logic for calculating and updating stage leaderboards
 * in real-time. It's designed for high efficiency and low cost by using materialized
 * views (single-document leaderboards per stage), which fan-out clients listen to.
 *
 * Key features:
 * - Listens for new time entries in Firestore.
 * - Recomputes a stage leaderboard when a new time is added.
 * - Stores the computed leaderboard in a separate document (`/events/{eventId}/leaderboards/{stageId}`).
 * - Includes placeholder logic for triggering alerts on significant ranking changes.
 * - Creates an audit trail for every processed time entry.
 */

import * as logger from 'firebase-functions/logger';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as admin from 'firebase-admin';
import type { Entry } from './types';
import { TimeSubmissionSchema } from './types';
import { hashLeaderboard } from './util';


if (!admin.apps.length) admin.initializeApp();
const db = getFirestore();

/**
 * Represents a raw time entry recorded for a competitor on a stage.
 * The `immutable` flag is a security rule convention to prevent modification.
 */
type TimeRow = Zod.infer<typeof TimeSubmissionSchema>;


// This threshold can be configured later, e.g., via Remote Config
const RANKING_CHANGE_ALERT_THRESHOLD = 2;

/**
 * Creates an audit log entry for a specific action.
 * @param eventId The ID of the event being audited.
 * @param timeId The ID of the time document that triggered the action.
 * @param timeData The data of the time document.
 */
async function createAuditLog(
  action: 'TIME_PROCESSED' | 'TIME_SUBMISSION_CONFLICT',
  path: string,
  logData: Record<string, any>
) {
  try {
    await db.collection('audit').add({
      ...logData,
      action,
      path,
      ts: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    logger.error('Failed to write to audit log', {
      action,
      path,
      error,
    });
  }
}

/**
 * Computes the leaderboard for a given stage by aggregating all time entries.
 * This function is the core of the live results engine.
 * @param eventId The ID of the event.
 * @param stageId The ID of the stage to compute.
 * @returns The number of competitors ranked in the leaderboard.
 */
export async function computeStageLeaderboard(eventId: string, stageId: string) {
  const timesSnap = await db
    .collection(`events/${eventId}/times`)
    .where('stageId', '==', stageId)
    .get();

  // Aggregate start and finish times for each bib number.
  const byBib = new Map<string, { start?: number; finish?: number; penaltiesMs: number }>();
  timesSnap.forEach((d) => {
    const t = d.data() as TimeRow;
    const rec = byBib.get(t.bib) ?? { penaltiesMs: 0 };
    if (t.type === 'start' && t.ms != null) rec.start = t.ms;
    if (t.type === 'finish' && t.ms != null) rec.finish = t.ms;
    byBib.set(t.bib, rec);
  });
  
  // Aggregate adjustments
  const adjustmentsSnap = await db.collection(`events/${eventId}/adjustments`)
    .where('scope.stageId', '==', stageId)
    .get();

  adjustmentsSnap.forEach(doc => {
    const adj = doc.data();
    const carId = adj.scope.carId;
    if (byBib.has(carId)) {
        const rec = byBib.get(carId)!;
        rec.penaltiesMs = (rec.penaltiesMs ?? 0) + (adj.deltaMs ?? 0);
        byBib.set(carId, rec);
    }
  });


  // Calculate total time for each competitor who has both a start and finish time.
  const entries: Entry[] = [];
  byBib.forEach((v, bib) => {
    if (v.start != null && v.finish != null) {
      const rawTimeMs = Math.max(0, v.finish - v.start);
      const totalMs = rawTimeMs + v.penaltiesMs;
      entries.push({ bib, totalMs, gapToLeadMs: 0, position: 0, delta: 0, penaltiesMs: v.penaltiesMs, rawTimeMs });
    }
  });

  // Sort entries by total time to determine rankings.
  entries.sort((a, b) => a.totalMs - b.totalMs);

  // Calculate position and gap to leader.
  if (entries.length) {
    const lead = entries[0].totalMs;
    entries.forEach((e, idx) => {
      e.position = idx + 1;
      e.gapToLeadMs = e.totalMs - lead;
    });
  }

  // To compute the change in position (delta), we fetch the *previous* leaderboard state.
  const lbRef = db.doc(`events/${eventId}/leaderboards/${stageId}`);
  const prev = await lbRef.get();
  const prevPos = new Map<string, number>();
  if (prev.exists) {
    const data = prev.data() as { entries?: Entry[] };
    (data.entries ?? []).forEach((e) => prevPos.set(e.bib, e.position));
  }

  entries.forEach((e) => {
    const before = prevPos.get(e.bib);
    e.delta = before == null ? 0 : before - e.position; // + means gained places

    // **Alerting Logic Placeholder**
    // If a competitor's position changes significantly, log it.
    // In a full implementation, this would query for subscribed users and send a notification.
    if (Math.abs(e.delta) >= RANKING_CHANGE_ALERT_THRESHOLD) {
      logger.info(`ALERT: Bib ${e.bib} position changed by ${e.delta} places to P${e.position}!`, {
        alert: {
          type: 'rank_jump',
          bib: e.bib,
          delta: e.delta,
          position: e.position,
        },
        eventId,
        stageId,
      });
    }
  });

  // Atomically write the newly computed leaderboard. Clients listen to this doc.
  await lbRef.set(
    {
      stageId,
      updatedAt: FieldValue.serverTimestamp(),
      entries,
    },
    { merge: true }
  );

  return entries.length;
}

/**
 * A Firestore trigger that runs whenever a new time document is created.
 * This is the entry point for our real-time results processing.
 */
export const recomputeLeaderboard = onDocumentCreated(
  {
    document: 'events/{eventId}/times/{timeId}',
    region: 'europe-west3',
  },
  async (event) => {
    const start = performance.now();
    const { eventId, timeId } = event.params as { eventId: string; timeId: string };
    const time = event.data?.data() as TimeRow | undefined;
    
    const logPayload = {
        traceId: event.id, // Use event ID as a trace ID
        eventId,
        timeId,
        stageId: time?.stageId,
        correlationId: time?.correlationId,
    };

    if (!time?.stageId) {
      logger.warn('Time document missing stageId, skipping.', logPayload);
      return;
    }
    
    // **Audit Trail**: Log every processed time entry.
    await createAuditLog('TIME_PROCESSED', event.data!.ref.path, {
        actorUid: time.submittedBy || 'system',
        eventId: eventId,
        after: time,
      });
    
    // **Alerting Logic Placeholder for Start/Finish**
    if (time.type === 'start' || time.type === 'finish') {
        logger.info(`ALERT: Bib ${time.bib} has ${time.type}ed stage ${time.stageId}.`, {
            alert: {
                type: 'stage_status',
                bib: time.bib,
                status: time.type,
            },
            ...logPayload
        });
    }
    
    // Asynchronously kick off the leaderboard computation.
    const count = await computeStageLeaderboard(eventId, time.stageId);
    const latencyMs = performance.now() - start;

    logger.log('Leaderboard updated successfully.', { 
        ...logPayload,
        metrics: {
            latencyMs,
            recomputedEntries: count,
        }
    });
  }
);

/**
 * An HTTP-callable function to fetch the latest materialized leaderboard for a stage.
 * This is used for initial page loads before the real-time listener attaches.
 */
export const getLeaderboard = onRequest(
  { region: 'europe-west3', cors: true },
  async (req, res) => {
    const eventId = String(req.query.eventId ?? '');
    const stageId = String(req.query.stageId ?? '');
    if (!eventId || !stageId) {
      res.status(400).json({ error: 'Missing params' });
      return;
    }
    
    const snap = await db.doc(`events/${eventId}/leaderboards/${stageId}`).get();
    if (!snap.exists) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    
    const data = snap.data()!;
    const rows = (data.entries as Entry[] || []).map(e => ({
        pos: e.position,
        carId: e.bib,
        timeMs: e.totalMs,
        gapMs: e.gapToLeadMs,
        penaltiesMs: e.penaltiesMs,
        status: "ok", // Placeholder status
    }));

    const hash = hashLeaderboard(rows);

    // Set caching headers
    res.set('Cache-Control', 'public, max-age=5, s-maxage=30');
    res.set('ETag', `"${hash}"`);
    res.set('Access-Control-Allow-Origin', '*');

    // Handle ETag match
    if (req.get('if-none-match') === `"${hash}"`) {
        res.status(304).send();
        return;
    }

    const payload = {
        eventId,
        stageId,
        updatedAt: data.updatedAt?.toDate().toISOString() || new Date().toISOString(),
        hash,
        rows,
        topN: rows.length,
        metadata: {
            stageName: `Stage ${stageId}`, // Placeholder
            distanceKm: 12.3, // Placeholder
        },
    };
    
    res.json(payload);
  }
);

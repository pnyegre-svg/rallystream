
'use server';

import 'server-only';
import { db } from '@/lib/firebase.server';
import { FieldValue } from 'firebase-admin/firestore';

interface PenaltyInput {
  eventId: string;
  stageId: string;
  bib: string;
  penaltySeconds: number;
  reason: string;
}

/**
 * Saves a penalty/adjustment for a competitor.
 */
export async function applyPenalty(input: PenaltyInput) {
  const { eventId, stageId, bib, penaltySeconds, reason } = input;

  if (!eventId || !stageId || !bib || !reason || penaltySeconds <= 0) {
    throw new Error('Invalid input: Missing or invalid required fields.');
  }

  const adjustmentsRef = db.collection(`events/${eventId}/adjustments`);

  try {
    const penaltyDoc = {
      scope: {
        type: 'stage',
        stageId: stageId,
        carId: bib, // Assuming bib is the carId for simplicity
      },
      deltaMs: penaltySeconds * 1000, // Convert seconds to milliseconds
      reasonCode: reason,
      notes: `Penalty applied via Steward Console.`,
      issuedBy: 'steward/console-v1', // Should be replaced with authenticated steward UID
      issuedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await adjustmentsRef.add(penaltyDoc);

    return { success: true, id: docRef.id };
  } catch (error) {
    console.error(`Failed to apply penalty for bib ${bib}:`, error);
    throw new Error('Could not save penalty to Firestore.');
  }
}


/**
 * Gets the current ETag-like hash for a given leaderboard.
 */
export async function getLeaderboardHash(eventId: string, stageId: string): Promise<string | null> {
    if (!eventId || !stageId) {
        throw new Error("Missing eventId or stageId");
    }
    const snap = await db.doc(`events/${eventId}/leaderboards/${stageId}`).get();
    if (!snap.exists) return null;
    return (snap.data()?.hash as string) ?? null;
}

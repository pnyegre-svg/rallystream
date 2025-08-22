
'use server';

import 'server-only';
import { db } from '@/lib/firebase.server';
import { FieldValue } from 'firebase-admin/firestore';

// Timekeeper Actions
interface SaveTimeInput {
  eventId: string;
  stageId: string;
  bib: string;
  type: 'start' | 'finish';
  deviceId?: string;
  localMonotonicMs?: number;
}

export async function saveTime(input: SaveTimeInput) {
  const { eventId, stageId, bib, type } = input;
  const deviceId = input.deviceId ?? 'web-kiosk-v2';
  const localMonotonicMs = input.localMonotonicMs ?? Date.now();
  const serverTimestamp = FieldValue.serverTimestamp();

  if (!eventId || !stageId || !bib || !type) {
    throw new Error('Invalid input: Missing required fields.');
  }

  const idempotencyKey = `${deviceId}:${localMonotonicMs}`;
  const docRef = db.collection(`events/${eventId}/times`).doc(idempotencyKey);

  const timeDocPayload = {
    eventId, stageId, carId: bib, control: type,
    valueMs: Date.now(), deviceId, localMonotonicMs,
    submittedBy: 'timekeeper/web-kiosk-v2',
    correlationId: `${eventId}:${stageId}:${deviceId}:${localMonotonicMs}`,
    bib, type, ms: Date.now(), source: 'web', immutable: true,
  };

  try {
    let docStatus: 'CREATED' | 'DUPLICATE-ACK' | 'CONFLICT' = 'CREATED';
    await db.runTransaction(async (transaction) => {
      const existingDoc = await transaction.get(docRef);

      if (existingDoc.exists) {
        const existingData = existingDoc.data();
        const payloadsAreEqual = existingData?.bib === bib && existingData?.type === type && existingData?.stageId === stageId;

        if (payloadsAreEqual) {
          docStatus = 'DUPLICATE-ACK';
        } else {
          const auditRef = db.collection('audit').doc();
          transaction.set(auditRef, {
            action: 'TIME_SUBMISSION_CONFLICT',
            actorUid: timeDocPayload.submittedBy,
            path: docRef.path,
            before: existingData,
            after: timeDocPayload,
            ts: serverTimestamp,
            notes: 'A submission with the same idempotency key had a different payload.',
          });
          docStatus = 'CONFLICT';
        }
      } else {
        transaction.set(docRef, { ...timeDocPayload, tsServer: serverTimestamp });
        docStatus = 'CREATED';
      }
    });

    if (docStatus === 'CONFLICT') {
        return { success: false, status: 'CONFLICT', error: 'Payload conflict detected.' };
    }
    
    return { success: true, bib, type, submissionId: idempotencyKey, status: docStatus };

  } catch (error: any) {
    console.error(`Failed to save time for bib ${bib}:`, error);
    throw new Error('Could not save timestamp to Firestore.');
  }
}


// Steward Actions
interface PenaltyInput {
  eventId: string;
  stageId: string;
  bib: string;
  penaltySeconds: number;
  reason: string;
}

export async function applyPenalty(input: PenaltyInput) {
  const { eventId, stageId, bib, penaltySeconds, reason } = input;

  if (!eventId || !stageId || !bib || !reason || !penaltySeconds) {
    throw new Error('Invalid input: Missing required fields.');
  }

  const adjustmentsRef = db.collection(`events/${eventId}/adjustments`);

  try {
    const penaltyDoc = {
      scope: { type: 'stage', stageId: stageId, carId: bib },
      deltaMs: penaltySeconds * 1000,
      reasonCode: reason,
      notes: `Penalty applied via Steward Console.`,
      issuedBy: 'steward/console-v2',
      issuedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await adjustmentsRef.add(penaltyDoc);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error(`Failed to apply penalty for bib ${bib}:`, error);
    throw new Error('Could not save penalty to Firestore.');
  }
}

export async function getLeaderboardHash(eventId: string, stageId: string): Promise<string | null> {
    if (!eventId || !stageId) throw new Error("Missing eventId or stageId");
    const snap = await db.doc(`events/${eventId}/leaderboards/${stageId}`).get();
    if (!snap.exists) return null;
    return (snap.data()?.hash as string) ?? null;
}

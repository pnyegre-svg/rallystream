
'use server';

import { db } from '@/lib/firebase.server';
import { FieldValue } from 'firebase-admin/firestore';
import { createHash } from 'crypto';

interface SaveTimeInput {
  eventId: string;
  stageId: string;
  bib: string;
  type: 'start' | 'finish';
  deviceId?: string;
  localMonotonicMs?: number;
}

/**
 * Saves a start or finish time for a competitor with strict idempotency checks.
 *
 * It uses a deterministic ID `deviceId:localMonotonicMs`.
 * If the document exists and the payload is identical, it returns a DUPLICATE-ACK.
 * If the document exists and the payload differs, it throws a CONFLICT error and logs to audit.
 * If the document does not exist, it creates it.
 */
export async function saveTime(input: SaveTimeInput) {
  const { eventId, stageId, bib, type } = input;
  const deviceId = input.deviceId ?? 'web-kiosk-v1';
  const localMonotonicMs = input.localMonotonicMs ?? Date.now();
  const serverTimestamp = FieldValue.serverTimestamp();

  if (!eventId || !stageId || !bib || !type) {
    throw new Error('Invalid input: Missing required fields.');
  }

  // Idempotency key is a combination of the device and its local monotonic clock.
  const idempotencyKey = `${deviceId}:${localMonotonicMs}`;
  const docRef = db.collection(`events/${eventId}/times`).doc(idempotencyKey);

  const timeDocPayload = {
    // Data contract fields
    eventId,
    stageId,
    carId: bib,
    control: type,
    valueMs: Date.now(), // Absolute timestamp in ms since epoch
    deviceId,
    localMonotonicMs,
    submittedBy: 'timekeeper/web-kiosk-v1', // Should be replaced with auth UID
    correlationId: `${eventId}:${stageId}:${deviceId}:${localMonotonicMs}`,

    // Original fields for compatibility with existing logic
    bib,
    type,
    ms: Date.now(),
    tsServer: serverTimestamp,
    source: 'web',
    immutable: true, // A flag for security rules
  };

  try {
    await db.runTransaction(async (transaction) => {
      const existingDoc = await transaction.get(docRef);

      if (existingDoc.exists) {
        // Document already exists, check for conflict.
        const existingData = existingDoc.data();
        const newHash = createHash('sha256').update(JSON.stringify(timeDocPayload)).digest('hex');
        const oldHash = createHash('sha256').update(JSON.stringify(existingData)).digest('hex');

        if (newHash === oldHash) {
          // Payloads are identical, this is a safe duplicate.
          console.log(`Duplicate submission ignored: ${idempotencyKey}`);
          // Exiting transaction without writing is considered a success.
        } else {
          // Payloads differ. This is a conflict.
          console.error(`Conflict detected for idempotency key: ${idempotencyKey}`);
          // Write a specific audit log for the conflict.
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
          // Reject the transaction by throwing an error.
          throw new Error('CONFLICT');
        }
      } else {
        // Document does not exist, create it.
        transaction.set(docRef, { ...timeDocPayload, tsServer: serverTimestamp });
      }
    });

    // If the transaction completed without error, it's either a new write or a safe duplicate.
    const finalDoc = await docRef.get();
    if (finalDoc.exists) {
        return { success: true, bib, type, submissionId: idempotencyKey, status: 'OK' };
    } else {
        // This case handles the safe duplicate where we exited the transaction early.
        return { success: true, bib, type, submissionId: idempotencyKey, status: 'DUPLICATE-ACK' };
    }

  } catch (error: any) {
    if (error.message === 'CONFLICT') {
      // The transaction was intentionally aborted due to a conflict.
      return { success: false, status: 'CONFLICT', error: 'Payload conflict detected.' };
    }
    console.error(`Failed to save time for bib ${bib} (ID: ${idempotencyKey}):`, error);
    // Re-throw other errors to be caught by the client
    throw new Error('Could not save timestamp to Firestore.');
  }
}

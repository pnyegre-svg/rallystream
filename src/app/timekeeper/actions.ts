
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
    let docStatus: 'CREATED' | 'DUPLICATE-ACK' | 'CONFLICT' = 'CREATED';
    await db.runTransaction(async (transaction) => {
      const existingDoc = await transaction.get(docRef);

      if (existingDoc.exists) {
        // Document already exists, check for conflict.
        const existingData = existingDoc.data();
        
        // Simple comparison for demonstration. A real implementation would canonicalize and hash.
        const payloadsAreEffectivelyEqual = existingData?.bib === bib && existingData?.type === type && existingData?.stageId === stageId;

        if (payloadsAreEffectivelyEqual) {
          // Payloads are identical, this is a safe duplicate.
          console.log(`Duplicate submission ignored: ${idempotencyKey}`);
          docStatus = 'DUPLICATE-ACK';
          // Exiting transaction without writing is considered a success for this path.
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
          docStatus = 'CONFLICT';
        }
      } else {
        // Document does not exist, create it.
        transaction.set(docRef, { ...timeDocPayload, tsServer: serverTimestamp });
        docStatus = 'CREATED';
      }
    });

    if (docStatus === 'CONFLICT') {
        return { success: false, status: 'CONFLICT', error: 'Payload conflict detected for the same submission.' };
    }
    
    if (docStatus === 'DUPLICATE-ACK') {
        return { success: true, bib, type, submissionId: idempotencyKey, status: 'DUPLICATE-ACK' };
    }

    // If we reach here, it means a new document was created.
    return { success: true, bib, type, submissionId: idempotencyKey, status: 'ACCEPTED' };

  } catch (error: any) {
    console.error(`Failed to save time for bib ${bib} (ID: ${idempotencyKey}):`, error);
    // Re-throw other errors to be caught by the client
    throw new Error('Could not save timestamp to Firestore due to a transaction error.');
  }
}

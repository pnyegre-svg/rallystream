
'use server';

import { db } from '@/lib/firebase.server';
import { FieldValue } from 'firebase-admin/firestore';
import { createHash } from 'crypto';

interface SaveTimeInput {
  eventId: string;
  stageId: string;
  bib: string;
  type: 'start' | 'finish';
  // These fields are added to support a more robust data contract
  // even if they are not all used in V1 of the client.
  deviceId?: string;
  localMonotonicMs?: number;
}

/**
 * Saves a start or finish time for a competitor.
 * This action is designed to be called from the client-side and
 * leverages Firestore's offline capabilities. It creates a predictable,
 * idempotent document ID to prevent duplicate submissions.
 */
export async function saveTime(input: SaveTimeInput) {
  const { eventId, stageId, bib, type, deviceId = 'web-kiosk-v1' } = input;
  const localMonotonicMs = input.localMonotonicMs ?? Date.now(); // Fallback for simplicity

  if (!eventId || !stageId || !bib || !type) {
    throw new Error('Invalid input: Missing required fields.');
  }

  // Generate a consistent, idempotent ID based on the content.
  // This prevents creating duplicate entries if the client retries.
  const submissionHash = createHash('sha256')
    .update(`${eventId}-${stageId}-${bib}-${type}`)
    .digest('hex')
    .slice(0, 12); // Short hash for a reasonable ID length

  const submissionId = `${type}-${bib}-${submissionHash}`;
  const docRef = db.collection(`events/${eventId}/times`).doc(submissionId);

  try {
    const timeDoc = {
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
      tsServer: FieldValue.serverTimestamp(),
      source: 'web',
      immutable: true, // A flag for security rules
    };

    // Use `set` with `merge: true` to create or update, ensuring idempotency.
    await docRef.set(timeDoc, { merge: true });

    return { success: true, bib, type, submissionId };
  } catch (error) {
    console.error(`Failed to save time for bib ${bib} (ID: ${submissionId}):`, error);
    // Re-throw the error to be caught by the client
    throw new Error('Could not save timestamp to Firestore.');
  }
}

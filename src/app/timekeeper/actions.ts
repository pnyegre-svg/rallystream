
'use server';

import { db } from '@/lib/firebase.server';
import { FieldValue } from 'firebase-admin/firestore';

interface SaveTimeInput {
  eventId: string;
  stageId: string;
  bib: string;
  type: 'start' | 'finish';
}

/**
 * Saves a start or finish time for a competitor.
 * This action is designed to be called from the client-side and
 * leverages Firestore's offline capabilities.
 */
export async function saveTime(input: SaveTimeInput) {
  const { eventId, stageId, bib, type } = input;

  if (!eventId || !stageId || !bib || !type) {
    throw new Error('Invalid input: Missing required fields.');
  }

  try {
    const timeDoc = {
      stageId,
      bib,
      type,
      ms: Date.now(), // Client-reported time
      tsServer: FieldValue.serverTimestamp(),
      source: 'web',
      immutable: true,
    };

    await db.collection(`events/${eventId}/times`).add(timeDoc);

    return { success: true, bib, type };
  } catch (error) {
    console.error(`Failed to save time for bib ${bib}:`, error);
    // Re-throw the error to be caught by the client
    throw new Error('Could not save timestamp to Firestore.');
  }
}

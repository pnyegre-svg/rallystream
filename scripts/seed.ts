/**
 * @fileoverview A script to seed the Firestore database with sample data.
 *
 * This is incredibly useful for development and testing, allowing for a consistent
 * starting point. It populates a sample rally event, including stages, time entries,
 * and feed posts, so that all features of the app can be tested end-to-end.
 *
 * To run: `npx tsx scripts/seed.ts`
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
dotenv.config();

// Initialize Firebase Admin SDK
// Ensure you have your service account key JSON file referenced in your env variables.
const serviceAccount = JSON.parse(
  process.env.FIREBASE_ADMIN_SDK_SERVICE_ACCOUNT!
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const EVENT_ID = 'rally-finland-2024';
const BATCH_LIMIT = 500; // Firestore batch write limit

async function seed() {
  console.log(`Seeding database for event: ${EVENT_ID}...`);

  // Use a batched write for efficiency
  let batch = db.batch();
  let writeCount = 0;

  const commitBatch = async () => {
    await batch.commit();
    console.log(`Committed ${writeCount} writes.`);
    batch = db.batch();
    writeCount = 0;
  };
  
  const addToBatch = (ref: FirebaseFirestore.DocumentReference, data: any) => {
    batch.set(ref, data);
    writeCount++;
    if (writeCount >= BATCH_LIMIT) {
        commitBatch();
    }
  }

  // 1. Seed Event Document
  const eventRef = db.collection('events').doc(EVENT_ID);
  addToBatch(eventRef, {
    title: 'Rally Finland 2024',
    dateRange: {
      start: Timestamp.fromDate(new Date('2024-08-01T08:00:00Z')),
      end: Timestamp.fromDate(new Date('2024-OS-04T16:00:00Z')),
    },
    locationName: 'Jyväskylä, Finland',
    country: 'FIN',
    coords: { lat: 62.2426, lon: 25.7473 },
    servicePark: {
      name: 'Jyväskylä Paviljonki',
      lat: 62.241,
      lon: 25.759,
      hours: '08:00 - 20:00 daily',
    },
    createdAt: FieldValue.serverTimestamp(),
  });
  console.log('Event doc added to batch.');

  // 2. Seed Stages
  const stages = [
    { id: 'SS1', name: 'Harju', distanceKm: 3.48, order: 1, status: 'published' },
    { id: 'SS2', name: 'Laukaa', distanceKm: 11.78, order: 2, status: 'published' },
    { id: 'SS3', name: 'Ouninpohja', distanceKm: 33.0, order: 3, status: 'open' },
    { id: 'SS4', name: 'Ruuhimäki', distanceKm: 7.76, order: 4, status: 'planned' },
  ];
  for (const stage of stages) {
    const stageRef = eventRef.collection('stages').doc(stage.id);
     addToBatch(stageRef, {
      ...stage,
      startTime: Timestamp.fromDate(new Date(`2024-08-01T${9 + stage.order}:00:00Z`)),
    });
  }
  console.log(`${stages.length} stages added to batch.`);

  // 3. Seed Time Data (for SS1 and SS2 to simulate a live event)
  const competitors = ['1', '2', '8', '11', '18', '33'];
  const timesRef = eventRef.collection('times');
  let baseTime = Date.now() - 3600 * 1000; // 1 hour ago

  for (const stageId of ['SS1', 'SS2']) {
    for (const bib of competitors) {
      const startMs = baseTime + (competitors.indexOf(bib) * 60 * 1000); // Stagger starts
      const finishMs = startMs + 180 * 1000 + Math.random() * 30 * 1000; // 3min stage time + variance

      const startRef = timesRef.doc();
      addToBatch(startRef, {
        stageId,
        bib,
        type: 'start',
        ms: startMs,
        tsServer: FieldValue.serverTimestamp(),
        immutable: true,
      });

      const finishRef = timesRef.doc();
      addToBatch(finishRef, {
        stageId,
        bib,
        type: 'finish',
        ms: finishMs,
        tsServer: FieldValue.serverTimestamp(),
        immutable: true,
      });
      baseTime += 2000; // Offset for next car
    }
  }
  console.log('Time entries added to batch.');

  // 4. Seed Live Feed
  const feedRef = eventRef.collection('feed');
  const feedPosts = [
    {
      pinned: true,
      type: 'update',
      content: 'Welcome to Live Coverage of Rally Finland! SS1 is about to go live.',
      authorRole: 'organizer',
    },
    {
      type: 'photo',
      content: 'The cars are lining up for the start of SS1 Harju!',
      mediaUrls: ['https://placehold.co/600x400.png'],
      authorRole: 'media',
    },
  ];
  for (const post of feedPosts) {
     const postRef = feedRef.doc();
     addToBatch(postRef, {
      ...post,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  console.log('Feed posts added to batch.');

  // Final commit
  await commitBatch();

  console.log('Database seeding complete!');
}

seed().catch((err) => {
  console.error('Error seeding database:', err);
  process.exit(1);
});

    
/**
 * @fileoverview A script to seed the Firestore database with sample data.
 *
 * This is incredibly useful for development and testing, allowing for a consistent
 * starting point. It populates a sample rally event, including stages, time entries,
 * and feed posts, so that all features of the app can be tested end-to-end.
 *
 * To run: `npx tsx scripts/seed.ts`
 * To run at scale: `npx tsx scripts/seed.ts --entrants=50 --stages=12`
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
dotenv.config();

// Initialize Firebase Admin SDK
// Ensure you have your service account key JSON file referenced in your env variables.
const serviceAccount = JSON.parse(
  process.env.GOOGLE_APPLICATION_CREDENTIALS_CONTENT!
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const EVENT_ID = 'rally-finland-2024';
const BATCH_LIMIT = 500;

// Helper to parse command-line arguments
const getArg = (argName: string): number | undefined => {
  const arg = process.argv.find(a => a.startsWith(`--${argName}=`));
  if (!arg) return undefined;
  return parseInt(arg.split('=')[1], 10);
};

async function seed() {
  const numEntrants = getArg('entrants') ?? 15;
  const numStages = getArg('stages') ?? 4;
  console.log(`Seeding database for event: ${EVENT_ID} with ${numEntrants} entrants and ${numStages} stages.`);

  // Use a batched write for efficiency
  let batch = db.batch();
  let writeCount = 0;

  const commitBatch = async (force = false) => {
    if (writeCount === 0 || (!force && writeCount < BATCH_LIMIT)) return;
    await batch.commit();
    console.log(`Committed ${writeCount} writes.`);
    batch = db.batch();
    writeCount = 0;
  };
  
  const addToBatch = (ref: FirebaseFirestore.DocumentReference, data: any) => {
    batch.set(ref, data, { merge: true });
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
      end: Timestamp.fromDate(new Date('2024-08-04T16:00:00Z')),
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
    updatedAt: FieldValue.serverTimestamp(),
  });
  console.log('Event doc added to batch.');

  // 2. Seed Stages
  const stages = Array.from({ length: numStages }, (_, i) => ({
    id: `SS${i + 1}`,
    name: `Stage ${i + 1} - ${['Harju', 'Laukaa', 'Ouninpohja', 'Ruuhimäki', 'Päijälä', 'Myhinpää'][i % 6]}`,
    distanceKm: 10 + Math.random() * 20,
    order: i + 1,
    status: i < 2 ? 'finished' : i === 2 ? 'running' : 'not_started',
  }));
  for (const stage of stages) {
    const stageRef = eventRef.collection('stages').doc(stage.id);
     addToBatch(stageRef, {
      ...stage,
      startTimePlanned: Timestamp.fromDate(new Date(`2024-08-01T${9 + stage.order}:00:00Z`)),
    });
  }
  console.log(`${stages.length} stages added to batch.`);

  // 3. Seed Entries
  const competitors = Array.from({ length: numEntrants }, (_, i) => String(i + 1));
  const entriesRef = eventRef.collection('entries');
  for (const bib of competitors) {
    const entryRef = entriesRef.doc(bib);
    addToBatch(entryRef, {
      carNum: bib,
      crew: { driver: `Driver ${bib}`, codriver: `Co-driver ${bib}`},
      vehicle: { make: 'Toyota', model: 'GR Yaris Rally1', class: 'Rally1' },
      seed: parseInt(bib, 10),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  console.log(`${competitors.length} entries added to batch.`);

  // 4. Seed Time Data (for finished/running stages)
  const timesRef = eventRef.collection('times');
  let baseTime = Date.now() - 3600 * 1000 * numStages; // Start time in the past

  for (const stage of stages) {
    if (stage.status === 'not_started') continue;
    
    for (const bib of competitors) {
      // Simulate some DNFs
      if (Math.random() < 0.05) continue; 

      const startMs = baseTime + (competitors.indexOf(bib) * 60 * 1000); // Stagger starts by 1 min
      const stageTimeMs = stage.distanceKm * 60 * 1000 * (0.8 + Math.random() * 0.4); // Realistic stage time
      const finishMs = startMs + stageTimeMs;

      const startRef = timesRef.doc();
      addToBatch(startRef, {
        stageId: stage.id,
        bib,
        type: 'start',
        ms: startMs,
        serverTs: FieldValue.serverTimestamp(),
        immutable: true,
      });

      // Don't add finish times for all cars on the running stage
      if (stage.status === 'running' && competitors.indexOf(bib) > competitors.length / 2) {
          continue;
      }

      const finishRef = timesRef.doc();
      addToBatch(finishRef, {
        stageId: stage.id,
        bib,
        type: 'finish',
        ms: finishMs,
        serverTs: FieldValue.serverTimestamp(),
        immutable: true,
      });
      baseTime += 3000; // Offset for next car
    }
    baseTime += 15 * 60 * 1000; // Time between stages
  }
  console.log('Time entries added to batch.');

  // 5. Seed Live Feed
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
      approved: true,
    });
  }
  console.log('Feed posts added to batch.');

  // Final commit
  await commitBatch(true);

  console.log('Database seeding complete!');
}

seed().catch((err) => {
  console.error('Error seeding database:', err);
  process.exit(1);
});

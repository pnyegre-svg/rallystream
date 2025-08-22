import * as logger from "firebase-functions/logger";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onRequest } from "firebase-functions/v2/https";
import {getFirestore, FieldValue} from "firebase-admin/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) admin.initializeApp();
const db = getFirestore();

type TimeRow = {
  stageId: string;
  bib: string;
  type: "start"|"inter"|"finish";
  ms?: number;
  tsServer?: admin.firestore.Timestamp;
};

type Entry = {
  bib: string;
  driver?: string;
  vehicle?: string;
  totalMs: number;
  gapToLeadMs: number;
  position: number;
  delta: number;
};

// This threshold can be configured later, e.g., via Remote Config
const RANKING_CHANGE_ALERT_THRESHOLD = 2;

async function computeStageLeaderboard(eventId: string, stageId: string) {
  const timesSnap = await db.collection(`events/${eventId}/times`)
    .where("stageId","==",stageId)
    .get();

  const byBib = new Map<string, {start?: number; finish?: number}>();
  timesSnap.forEach(d => {
    const t = d.data() as TimeRow;
    const rec = byBib.get(t.bib) ?? {};
    if (t.type === "start" && t.ms != null) rec.start = t.ms;
    if (t.type === "finish" && t.ms != null) rec.finish = t.ms;
    byBib.set(t.bib, rec);
  });

  const entries: Entry[] = [];
  byBib.forEach((v, bib) => {
    if (v.start != null && v.finish != null) {
      const total = Math.max(0, v.finish - v.start);
      entries.push({ bib, totalMs: total, gapToLeadMs: 0, position: 0, delta: 0 });
    }
  });

  entries.sort((a,b)=> a.totalMs - b.totalMs);
  if (entries.length) {
    const lead = entries[0].totalMs;
    entries.forEach((e, idx) => {
      e.position = idx+1;
      e.gapToLeadMs = e.totalMs - lead;
    });
  }

  // compute delta vs previous
  const lbRef = db.doc(`events/${eventId}/leaderboards/${stageId}`);
  const prev = await lbRef.get();
  const prevPos = new Map<string, number>();
  if (prev.exists) {
    const data = prev.data() as { entries?: Entry[] };
    (data.entries ?? []).forEach(e => prevPos.set(e.bib, e.position));
  }
  entries.forEach(e => {
    const before = prevPos.get(e.bib);
    e.delta = before == null ? 0 : before - e.position; // + means gained places

    // **Alerting Logic Placeholder**
    // If a competitor's position changes significantly, log it.
    // In a full implementation, this would query for subscribed users and send a notification.
    if (Math.abs(e.delta) >= RANKING_CHANGE_ALERT_THRESHOLD) {
      logger.info(`ALERT: Bib ${e.bib} position changed by ${e.delta} places to P${e.position}!`);
      // e.g., sendAlertsForBib(e.bib, `P${e.position} (Δ${e.delta})`);
    }
  });

  await lbRef.set({
    stageId,
    updatedAt: FieldValue.serverTimestamp(),
    entries
  }, { merge: true });

  return entries.length;
}

export const recomputeLeaderboard = onDocumentCreated(
  {
    document: "events/{eventId}/times/{timeId}",
    region: "europe-west1"
  },
  async (event) => {
    const { eventId } = event.params as { eventId: string };
    const time = event.data?.data() as TimeRow | undefined;
    if (!time?.stageId) return;

    // **Alerting Logic Placeholder for Start/Finish**
    if (time.type === 'start' || time.type === 'finish') {
        logger.info(`ALERT: Bib ${time.bib} has ${time.type}ed stage ${time.stageId}.`);
        // e.g., sendAlertsForBib(time.bib, `${time.type}ed stage ${time.stageId}`);
    }
    
    const count = await computeStageLeaderboard(eventId, time.stageId);
    logger.log("Leaderboard updated", { eventId, stageId: time.stageId, count });
  }
);

export const getLeaderboard = onRequest(
  { region: "europe-west1", cors: true },
  async (req, res) => {
    const eventId = String(req.query.eventId ?? "");
    const stageId = String(req.query.stageId ?? "");
    if (!eventId || !stageId) return res.status(400).json({ error: "Missing params" });
    const snap = await db.doc(`events/${eventId}/leaderboards/${stageId}`).get();
    if (!snap.exists) return res.status(404).json({ error: "Not found" });
    return res.json(snap.data());
  }
);

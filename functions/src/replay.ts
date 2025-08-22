import { onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();

type TimeRow = {
  stageId: string;
  bib: string;
  type: "start"|"inter"|"finish";
  ms?: number;
};

function computeFrames(times: TimeRow[]) {
  // Build lookups: we will replay by finish events
  const starts = new Map<string, number>(); // bib -> start ms
  const finishes: Array<{bib:string; ms:number}> = [];
  for (const t of times) {
    if (t.type === "start" && typeof t.ms === "number") {
      starts.set(t.bib, t.ms);
    } else if (t.type === "finish" && typeof t.ms === "number") {
      finishes.push({ bib: t.bib, ms: t.ms });
    }
  }
  // Sort finishes by ms ascending
  finishes.sort((a,b)=> a.ms - b.ms);

  const currentTotals = new Map<string, number>(); // bib -> totalMs
  const frames: Array<{ t:number; entries: Array<{bib:string; position:number; totalMs:number; gapToLeadMs:number}> }> = [];

  for (const f of finishes) {
    const start = starts.get(f.bib);
    if (start != null) {
      currentTotals.set(f.bib, Math.max(0, f.ms - start));
    }
    // Build snapshot
    const entries = Array.from(currentTotals.entries())
      .map(([bib,totalMs]) => ({ bib, totalMs }))
      .sort((a,b)=> a.totalMs - b.totalMs)
      .map((e, idx, arr) => {
        const lead = arr.length ? arr[0].totalMs : e.totalMs;
        return {
          bib: e.bib,
          position: idx + 1,
          totalMs: e.totalMs,
          gapToLeadMs: e.totalMs - lead
        };
      });

    frames.push({ t: f.ms, entries });
  }

  return { frames, frameCount: frames.length };
}

export const getReplayFrames = onRequest({ region: "europe-west3", cors: true }, async (req, res) => {
  try {
    const eventId = String(req.query.eventId ?? "");
    const stageId = String(req.query.stageId ?? "");
    if (!eventId || !stageId) {
      return res.status(400).json({ error: "Missing eventId or stageId" });
    }

    const snap = await db.collection(`events/${eventId}/times`).where("stageId","==",stageId).get();
    const times = snap.docs.map(d => d.data() as TimeRow);

    const { frames, frameCount } = computeFrames(times);

    res.set("Cache-Control", "public, max-age=15");
    return res.json({ frames, frameCount });
  } catch (err) {
    logger.error("getReplayFrames error", err);
    return res.status(500).json({ error: "Internal error" });
  }
});

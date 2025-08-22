import { onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import fetch from "node-fetch";
import * as logger from "firebase-functions/logger";

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();

export const getEventHub = onRequest({ region: "europe-west1", cors: true }, async (req, res) => {
  try {
    const eventId = String(req.query.eventId ?? "");
    if (!eventId) return res.status(400).json({ error: "Missing eventId" });

    const evSnap = await db.doc(`events/${eventId}`).get();
    if (!evSnap.exists) return res.status(404).json({ error: "Event not found" });
    const event = evSnap.data()!;
    const { coords } = event;
    const stagesSnap = await db.collection(`events/${eventId}/stages`).orderBy("order", "asc").get();
    const stages = stagesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    let weather = null;
    if (coords?.lat != null && coords?.lon != null) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
      const wx = await fetch(url);
      weather = await wx.json();
    }

    res.set("Cache-Control", "public, max-age=120"); // ISR-ish cache
    return res.json({ event: { id: evSnap.id, ...event }, stages, weather });
  } catch (e) {
    logger.error(e);
    return res.status(500).json({ error: "Internal error" });
  }
});

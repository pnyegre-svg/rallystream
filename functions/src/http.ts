/**
 * @fileoverview Exposes public, cacheable HTTP endpoints.
 * These functions are designed to be consumed by clients that may not have
 * a direct Firestore connection, such as third-party websites or the
 * embeddable widget. They serve materialized, read-only data.
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as cors from "cors";

const db = admin.firestore();
const corsHandler = cors({ origin: true });

/**
 * Serves the materialized leaderboard document for a given stage.
 * This endpoint is heavily cached at the CDN layer to minimize Firestore reads.
 */
export const getLeaderboard = functions
  .region("europe-west3")
  .https.onRequest((req, res) => {
    corsHandler(req, res, async () => {
      const { eventId, stageId } = req.query;

      if (typeof eventId !== "string" || typeof stageId !== "string") {
        res.status(400).send("Missing or invalid eventId or stageId");
        return;
      }

      // The document ID is the stage ID itself for this singleton document.
      const leaderboardRef = db
        .collection(`events/${eventId}/stages/${stageId}/leaderboard`)
        .doc(stageId);

      try {
        const doc = await leaderboardRef.get();
        if (!doc.exists) {
          res.status(404).send("Leaderboard not found.");
          return;
        }
        // Set cache headers for CDN and client.
        // s-maxage=30: CDN can cache for 30s.
        // max-age=5: Client can cache for 5s.
        // This allows for quick propagation of updates while still protecting the backend.
        res.set("Cache-Control", "public, max-age=5, s-maxage=30");
        res.json(doc.data());
      } catch (error) {
        res.status(500).send("Internal server error.");
      }
    });
  });

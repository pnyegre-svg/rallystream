
/**
 * @fileoverview Defines the data structures and validation schemas for the
 * RallyStream application using the Zod library. This provides a single
 * source of truth for data shapes, ensuring consistency between the database,
 * Cloud Functions, and potentially client-side code.
 */

import { z } from "zod";

/**
 * Schema for a time submission record. This is the raw data captured by
 * a timekeeper or imported from another system.
 */
export const TimeSubmissionSchema = z.object({
  carId: z.string().min(1),
  control: z.enum(["start", "inter", "finish", "stop"]),
  valueMs: z
    .number()
    .int()
    .positive()
    .describe("Absolute timestamp in milliseconds since the Unix epoch."),
  deviceId: z.string().optional(),
  localTs: z.number().optional(),
  serverTs: z.any().describe("Firestore Server Timestamp"),
  source: z.enum(["timekeeper", "import", "correction"]),
  checksum: z.string().optional(),
  submittedBy: z.string().min(1),
  reason: z.string().optional(),
});

/**
 * Schema for a penalty or adjustment. These are stored in separate collections
 * but share the same fundamental structure.
 */
export const PenaltyOrAdjustmentSchema = z.object({
  scope: z.object({
    type: z.enum(["stage", "event"]),
    stageId: z.string().optional(),
    carId: z.string().min(1),
  }),
  deltaMs: z
    .number()
    .int()
    .describe("The time change in milliseconds. Positive for penalties, negative for credits."),
  reasonCode: z.string().min(1),
  notes: z.string().optional(),
  issuedBy: z.string().min(1),
  issuedAt: z.any().describe("Firestore Server Timestamp"),
  provenance: z
    .object({
      stewardUid: z.string().min(1),
      signature: z.string().optional(),
    })
    .optional(),
});

/**
 * Schema for a materialized stage result. This document aggregates all data
 * for a single car on a single stage, including their raw time and any
 * penalties or adjustments. It's the source for the final leaderboard.
 */
export const StageResultSchema = z.object({
  carId: z.string().min(1),
  startMs: z.number().int().positive().optional(),
  finishMs: z.number().int().positive().optional(),
  rawTimeMs: z.number().int().nonnegative().optional(),
  penaltiesMs: z.number().int().default(0),
  totalMs: z.number().int().nonnegative().optional(),
  status: z.enum([
    "pending",
    "ok",
    "incomplete",
    "dns", // Did Not Start
    "dnf", // Did Not Finish
    "dsq", // Disqualified
  ]),
  notes: z.string().optional(),
  updatedAt: z.any().describe("Firestore Server Timestamp"),
});

/**
 * Represents a single competitor's entry in a materialized leaderboard.
 */
export type Entry = {
  bib: string;
  driver?: string; // Denormalized for convenience
  vehicle?: string; // Denormalized for convenience
  totalMs: number;
  gapToLeadMs: number;
  position: number;
  delta: number; // Change in position since the last update
};

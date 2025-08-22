
/**
 * @fileoverview Utility functions shared across the Cloud Functions backend.
 */
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { createHash } from "crypto";

/**
 * A helper to consistently get a Firestore Server Timestamp.
 * @returns A Firestore Server Timestamp.
 */
export function nowTs() {
  return admin.firestore.FieldValue.serverTimestamp();
}

/**
 * Hashes a leaderboard's rows to produce a unique signature.
 * This is useful for quickly determining if a leaderboard has changed
 * without needing to compare every row.
 *
 * @param rows The array of leaderboard rows.
 * @returns A hex-encoded SHA-256 hash.
 */
export function hashLeaderboard(rows: unknown[]): string {
  const hash = createHash("sha256");
  hash.update(JSON.stringify(rows));
  return hash.digest("hex");
}

/**
 * Enforces role-based access control for a callable function.
 * Throws an HttpsError if the calling user does not have one of the
 * required roles.
 *
 * @param context The function's context object.
 * @param roles An array of strings representing the allowed roles.
 */
export function requireRole(
  context: functions.https.CallableContext,
  roles: string[]
) {
  // Ensure the user is authenticated.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }
  // Check for the role in the user's custom claims.
  const userRole = context.auth.token.role;
  if (!userRole || !roles.includes(userRole)) {
    throw new functions.https.HttpsError(
      "permission-denied",
      "You do not have permission to perform this action."
    );
  }
}

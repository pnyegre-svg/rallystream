
/**
 * @fileoverview Manages user roles and custom claims.
 * This is a critical security function and should only be callable by
 * authenticated users with the 'admin' role.
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";
import { requireRole } from "./util";

/**
 * Sets a custom role claim on a user account.
 * This function is callable by other authenticated users. The security rule
 * is enforced within the function itself.
 *
 * @param data The UID of the target user and the role to assign.
 * @param context The context of the calling user.
 */
export const setUserRole = functions
  .region("europe-west3")
  .https.onCall(async (data, context) => {
    // 1. Ensure the caller is an admin.
    requireRole(context, ["admin"]);
    const { uid, role } = data;

    if (typeof uid !== "string" || typeof role !== "string") {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "The function must be called with 'uid' and 'role' arguments."
      );
    }

    try {
      // 2. Set the custom claim on the target user.
      await admin.auth().setCustomUserClaims(uid, { role });
      logger.log(
        `SUCCESS: Set role '${role}' for user ${uid} by admin ${context.auth?.uid}`
      );
      return { status: "success" };
    } catch (error) {
      logger.error(`Error setting user role for UID ${uid}:`, error);
      throw new functions.https.HttpsError(
        "internal",
        "An error occurred while setting the user role."
      );
    }
  });

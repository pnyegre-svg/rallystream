
/**
 * @fileoverview Main entry point for all Cloud Functions for Firebase.
 *
 * This file acts as a manifest, exporting all the individual function triggers
 * from their respective modules. This keeps the codebase organized as the
//  * platform grows.
 */

import * as admin from "firebase-admin";
import { setGlobalOptions } from "firebase-functions/v2";

// Initialize Firebase Admin SDK.
// It's safe to call this at the top level; it's a no-op if already initialized.
admin.initializeApp();

// Set global options for all functions, e.g., region, memory, etc.
// This helps maintain consistency and simplifies configuration.
setGlobalOptions({ region: "europe-west3" });

// Export functions from their specific modules.
export * from "./auth";
export * from "./liveResults";
export * from "./eventHub";
export * from "./replay";
export * from "./rulesRunner";
export * from "./adjustments";
export * from "./rulesEngine";


/**
 * @fileoverview Main entry point for all Cloud Functions for Firebase.
 *
 * This file acts as a manifest, exporting all the individual function triggers
 * from their respective modules. This keeps the codebase organized as the
//  * platform grows.
 */
import { setGlobalOptions } from "firebase-functions/v2";

// Set global options for all functions, e.g., region, memory, etc.
// This helps maintain consistency and simplifies configuration.
// We are using 'europe-west1' for all functions in this project.
setGlobalOptions({ region: "europe-west1" });

// Export functions from their specific modules.
export * from "./eventHub";
export * from "./liveResults";
export * from "./replay";

// Future functions like penalty management or user notifications would be exported here.
// export * from "./penalties";
// export * from "./notifications";

    
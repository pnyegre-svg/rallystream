/**
 * @fileoverview Handles basic pre-processing for user-submitted posts.
 * This function provides a hook for future moderation or enrichment.
 */

import * as functions from "firebase-functions";
import * as logger from "firebase-functions/logger";

// A very basic profanity list. In a real app, this would be a managed list
// or use a dedicated content moderation service (e.g., Cloud Vision API).
const PROFANITY_LIST = ["badword1", "badword2"];

/**
 * Triggered when a new post is created in a live feed.
 * It performs a basic check and sets an 'approved' flag. Organizers
 * can then build a UI to review and approve posts.
 */
export const onPostCreate = functions
  .region("europe-west3")
  .firestore.document("events/{eventId}/posts/{postId}")
  .onCreate(async (snap, context) => {
    const post = snap.data();
    if (!post || typeof post.text !== "string") {
      return;
    }
    const { eventId, postId } = context.params;

    let approved = true;
    for (const word of PROFANITY_LIST) {
      if (post.text.toLowerCase().includes(word)) {
        approved = false;
        break;
      }
    }

    // By default, we write `approved: false` to force manual review.
    // The logic above is a placeholder for a future auto-approval system.
    await snap.ref.update({
      approved: false, // Forcing manual approval for all posts initially.
      moderation: {
        status: approved ? "auto-approved-stub" : "needs-review-stub",
        checkedAt: new Date(),
      },
    });

    logger.log(
      `Post ${postId} in event ${eventId} processed. Needs review.`
    );
  });

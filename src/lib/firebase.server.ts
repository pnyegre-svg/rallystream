
import 'server-only';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  // When deployed to App Hosting, the GOOGLE_APPLICATION_CREDENTIALS
  // environment variable is automatically set.
  admin.initializeApp();
}

export const db = admin.firestore();
export const auth = admin.auth();

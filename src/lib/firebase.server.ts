
import 'server-only';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    // When deployed to App Hosting, the GOOGLE_APPLICATION_CREDENTIALS
    // environment variable is automatically set.
    admin.initializeApp();
  } catch (e) {
    console.error('Firebase admin initialization error', e);
  }
}

export const db = admin.firestore();
export const auth = admin.auth();

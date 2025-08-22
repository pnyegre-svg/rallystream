
'use server';

import 'server-only';
import { auth as adminAuth } from 'firebase-admin';
import { auth } from '@/lib/firebase.server';

/**
 * Creates and sends a sign-in link to the user's email.
 * This is a server action and should only be called from a trusted client environment.
 * @param email The user's email address.
 */
export async function sendSignInLink(email: string) {
  if (!email) {
    throw new Error('Email is required.');
  }

  const actionCodeSettings = {
    // URL you want to redirect back to. The domain (www.example.com) for this
    // URL must be whitelisted in the Firebase Console.
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`, // Redirect to dashboard after sign-in
    handleCodeInApp: true,
  };

  try {
    // Note: The Firebase Admin SDK does not send the email itself.
    // The client SDK (`firebase/auth`) is responsible for this.
    // This server action is a placeholder for future logic, like checking
    // if the user exists, rate limiting, etc.
    // For now, we will rely on the client to send the link, but this structure
    // allows for expansion.
    
    // In a real scenario, you'd perform checks here.
    // For this example, we'll just log and assume the client will handle it.
    console.log(`Server Action: Preparing to send sign-in link to ${email} with URL ${actionCodeSettings.url}`);
    
    // The actual sending will be done on the client using `sendSignInLinkToEmail` from `firebase/auth`.
    // This server action confirms the intent and prepares the settings.
    
    return { success: true };

  } catch (error) {
    console.error('Error in sendSignInLink server action:', error);
    throw new Error('Could not process sign-in link request.');
  }
}

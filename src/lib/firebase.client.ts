
"use client";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "rallystream",
  "appId": "1:568501337908:web:1139904ef503fbb1742f61",
  "storageBucket": "rallystream.firebasestorage.app",
  "apiKey": "AIzaSyD2TiMwphrGwOTOcq_wXoJH8RPvUPge-d8",
  "authDomain": "rallystream.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "568501337908"
};

export const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

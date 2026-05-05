import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';

if (!getApps().length) {
  // Use a mock initialization for development/testing if real credentials aren't provided
  try {
    initializeApp({
        credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')),
        databaseURL: process.env.FIREBASE_DATABASE_URL
    });
  } catch (e) {
      console.warn("Initializing Firebase with default (mock) config for testing.");
      initializeApp({projectId: "demo-project"});
  }
}

export const db = getFirestore();
export const auth = getAuth();
export const rtdb = getDatabase();

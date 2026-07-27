import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";

function buildApp(): App | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) return null;

  if (getApps().length) return getApps()[0];

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

const app = buildApp();

export const db: Firestore | null = app ? getFirestore(app) : null;

export function firebaseConfigured() {
  return Boolean(db);
}

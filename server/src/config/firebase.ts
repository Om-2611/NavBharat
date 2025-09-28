import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

// Initialize Firebase Admin
const app = initializeApp({
  credential: cert({
    projectId: firebaseConfig.projectId,
    privateKey: firebaseConfig.privateKey,
    clientEmail: firebaseConfig.clientEmail,
  }),
});

export const auth = getAuth(app);
export const db = getFirestore(app);
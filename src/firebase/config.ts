import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA756Fy7Hyvm3znJ9Gp5Y5vl5QI6FIWZAU",
  authDomain: "hacker-ring.firebaseapp.com",
  projectId: "hacker-ring",
  storageBucket: "hacker-ring.firebasestorage.app",
  messagingSenderId: "832865713519",
  appId: "1:832865713519:web:3a2f0a27527a5b5d0f3c9a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
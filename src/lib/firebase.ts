import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableNetwork, initializeFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Only use emulators in local development (never in production)
// Check for both DEV mode AND localhost to be extra sure
// Add environment variable to force production mode if needed
const isLocalDevelopment = import.meta.env.DEV && 
  import.meta.env.VITE_FORCE_PRODUCTION !== 'true' &&
  (typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1'
  ));

console.log('Firebase Environment Check:', {
  isDev: import.meta.env.DEV,
  hostname: typeof window !== 'undefined' ? window.location.hostname : 'server',
  isLocalDevelopment,
  mode: import.meta.env.MODE,
  nodeEnv: import.meta.env.NODE_ENV
});

// Initialize Firebase services
export const auth = getAuth(app);

// Initialize Firestore with minimal settings to avoid WebChannel issues
export const db = isLocalDevelopment 
  ? getFirestore(app) // Use default settings in development
  : initializeFirestore(app, {
      // Use REST API instead of WebSocket/WebChannel
      experimentalForceLongPolling: true,
      // Small cache to minimize memory usage
      cacheSizeBytes: 1048576,
      // Ignore undefined properties
      ignoreUndefinedProperties: true,
    });

// In production, we'll primarily use localStorage and avoid most Firestore operations
if (!isLocalDevelopment) {
  console.log('🔒 Production Mode: Using minimal Firestore configuration');
}

export const functions = getFunctions(app);

// Simplified error handling for Firestore operations
export const handleFirestoreError = async (error: any) => {
  console.error('Firestore operation failed:', error);
  throw new Error(error?.message || 'Database operation failed');
};

export const ensureFirestoreNetwork = async () => {
  // In production with long polling, we don't need to manage network state
  if (isLocalDevelopment) {
    try {
      await enableNetwork(db);
    } catch (error) {
      console.warn('Network enable failed (development):', error);
    }
  }
};

// Safe Firestore operations that avoid real-time listeners
export const safeFirestoreOperations = {
  // Use get() instead of onSnapshot to avoid real-time listener issues
  async getDocument(docRef: any) {
    try {
      const docSnap = await docRef.get();
      return docSnap;
    } catch (error) {
      console.warn('Firestore get failed, using fallback:', error);
      throw error;
    }
  },

  // Safe set operation
  async setDocument(docRef: any, data: any) {
    try {
      await docRef.set(data);
      return true;
    } catch (error) {
      console.warn('Firestore set failed:', error);
      throw error;
    }
  },

  // Safe update operation
  async updateDocument(docRef: any, data: any) {
    try {
      await docRef.update(data);
      return true;
    } catch (error) {
      console.warn('Firestore update failed:', error);
      throw error;
    }
  }
};

// Configure emulators only for local development
if (isLocalDevelopment) {
  console.log('🔧 Connecting to Firebase Emulators (Development Mode)');
  
  // Connect to Auth emulator
  import('firebase/auth').then(({ connectAuthEmulator }) => {
    try {
      connectAuthEmulator(auth, 'http://localhost:9099');
      console.log('✅ Connected to Auth Emulator');
    } catch (error) {
      console.log('Auth emulator already connected or not available');
    }
  });
  
  // Connect to Firestore emulator
  import('firebase/firestore').then(({ connectFirestoreEmulator }) => {
    try {
      connectFirestoreEmulator(db, 'localhost', 8080);
      console.log('✅ Connected to Firestore Emulator');
    } catch (error) {
      console.log('Firestore emulator already connected or not available');
    }
  });
  
  // Connect to Functions emulator
  import('firebase/functions').then(({ connectFunctionsEmulator }) => {
    try {
      connectFunctionsEmulator(functions, 'localhost', 5001);
      console.log('✅ Connected to Functions Emulator');
    } catch (error) {
      console.log('Functions emulator already connected or not available');
    }
  });
} else {
  console.log('🚀 Using Production Firebase Services');
  console.log('🔒 Production Config:', {
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId
  });
}

export default app;
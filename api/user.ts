import { VercelRequest, VercelResponse } from '@vercel/node';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK if not already initialized
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

// Get Firestore instance
const db = admin.firestore();

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',  // Allow all origins
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',  // Allow all headers
  'Access-Control-Allow-Credentials': 'false'  // Must be false when Allow-Origin is *
};

// Default user data template for new users
const defaultUserData = {
  usage: {
    textGenerated: 0,
    codeGenerated: 0,
    documentsCreated: 0,
    minutesTranscribed: 0,
    totalApiCalls: 0,
  },
  limits: {
    textGeneration: 10000,
    codeGeneration: 50,
    documentCreation: 20,
    transcription: 120,
  },
  profile: {
    displayName: '',
    email: '',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
};

// Helper function to verify Firebase ID token
async function verifyAuth(authHeader: string | undefined) {
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid authorization header');
  }
  
  const token = authHeader.split('Bearer ')[1];
  if (!token) {
    throw new Error('Invalid authentication token');
  }
  
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error: any) {
    console.error('Token verification failed:', error);
    throw new Error('Invalid authentication token');
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers first
  Object.entries(corsHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify authentication
    const decodedToken = await verifyAuth(req.headers.authorization as string);
    const userId = decodedToken.uid;
    const userEmail = decodedToken.email || '';

    // Reference to user's document
    const userRef = db.collection('users').doc(userId);

    if (req.method === 'GET') {
      // Get user data from Firestore
      const userDoc = await userRef.get();
      
      if (!userDoc.exists) {
        // Create new user document if it doesn't exist
        const newUserData = {
          ...defaultUserData,
          profile: {
            ...defaultUserData.profile,
            email: userEmail,
            displayName: decodedToken.name || '',
          }
        };
        await userRef.set(newUserData);
        return res.status(200).json({ ...newUserData, userId });
      }

      // Return existing user data
      return res.status(200).json({
        ...userDoc.data(),
        userId
      });
    }

    if (req.method === 'POST') {
      const { displayName } = req.body;

      if (!displayName) {
        return res.status(400).json({ error: 'Display name is required' });
      }

      // Update user's display name in Firestore
      await userRef.update({
        'profile.displayName': displayName,
        'profile.updatedAt': admin.firestore.FieldValue.serverTimestamp(),
      });

      // Return success response
      return res.status(200).json({
        success: true,
        displayName,
        userId
      });
    }

  } catch (error: any) {
    console.error('User data error:', error);
    return res.status(500).json({ 
      error: error.message || 'Failed to process request' 
    });
  }
}
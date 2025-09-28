import { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenerativeAI } from '@google/generative-ai';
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

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENAI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',  // Allow all origins
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',  // Allow all headers
  'Access-Control-Allow-Credentials': 'false'  // Must be false when Allow-Origin is *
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
  // Always set CORS headers first
  Object.entries(corsHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  // Handle CORS preflight - must come before any auth checks
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST for actual requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Auth check only for POST requests
    const decodedToken = await verifyAuth(req.headers.authorization as string);
    const userId = decodedToken.uid;

    // Get user document reference
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();
    const currentUsage = userData?.usage?.textGenerated || 0;
    const limit = userData?.limits?.textGeneration || 10000;

    if (currentUsage >= limit) {
      return res.status(403).json({
        error: 'Text generation quota exceeded',
        currentUsage,
        limit
      });
    }

    const { prompt, context } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Generate text using Gemini
    const fullPrompt = context ? `Context: ${context}\n\nPrompt: ${prompt}` : prompt;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const generatedText = response.text();

    const charactersGenerated = generatedText.length;

    // Update usage in Firestore
    await userRef.update({
      'usage.textGenerated': admin.firestore.FieldValue.increment(charactersGenerated),
      'usage.totalApiCalls': admin.firestore.FieldValue.increment(1),
      'usage.lastActivity': admin.firestore.FieldValue.serverTimestamp()
    });

    return res.status(200).json({
      text: generatedText,
      charactersGenerated,
      remainingQuota: limit - (currentUsage + charactersGenerated),
      userId
    });

  } catch (error: any) {
    console.error('Text generation error:', error);
    return res.status(500).json({ 
      error: error.message || 'Failed to generate text' 
    });
  }
}
import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Load environment variables
config();

// Initialize Firebase Admin
if (!process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error('FIREBASE_PRIVATE_KEY is not set in environment variables');
}

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENAI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Create Express app
const server = express();

// Middleware
server.use(cors());
server.use(express.json());

// Auth middleware
const authMiddleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new Error('Missing or invalid authorization header');
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await getAuth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Route to generate text
server.post('/api/generateText', authMiddleware, async (req, res) => {
  try {
    const { prompt, context } = req.body;
    const userId = req.user.uid;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Get user document
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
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

    // Generate text
    const fullPrompt = context ? `Context: ${context}\n\nPrompt: ${prompt}` : prompt;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const generatedText = response.text();
    const charactersGenerated = generatedText.length;

    // Update usage
    await userRef.update({
      'usage.textGenerated': FieldValue.increment(charactersGenerated),
      'usage.totalApiCalls': FieldValue.increment(1),
      'usage.lastActivity': FieldValue.serverTimestamp()
    });

    res.json({
      text: generatedText,
      charactersGenerated,
      remainingQuota: limit - (currentUsage + charactersGenerated),
      userId
    });
  } catch (error) {
    console.error('Error generating text:', error);
    res.status(500).json({ error: 'Failed to generate text' });
  }
});

// Health check endpoint
server.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
server.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
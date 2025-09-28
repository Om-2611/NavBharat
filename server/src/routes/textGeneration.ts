import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { db } from '../config/firebase';
import { FieldValue } from 'firebase-admin/firestore';

const router = Router();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

router.post('/generate', async (req, res) => {
  try {
    const { prompt } = req.body;
    const userId = req.user?.uid;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Check user's quota
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();

    if (!userData) {
      return res.status(404).json({ error: 'User data not found' });
    }

    if (userData.requestsRemaining <= 0) {
      return res.status(403).json({ error: 'Request quota exceeded' });
    }

    // Generate text
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Update user's quota
    await userRef.update({
      requestsRemaining: FieldValue.increment(-1),
      lastRequestTime: FieldValue.serverTimestamp(),
    });

    res.json({ text });
  } catch (error) {
    console.error('Text generation error:', error);
    res.status(500).json({ error: 'Failed to generate text' });
  }
});
import { configureGenkit } from '@genkit-ai/core';
import { firebase } from '@genkit-ai/firebase';
import { googleAI } from '@genkit-ai/googleai';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { generate } from '@genkit-ai/ai';
import { gemini15Flash } from '@genkit-ai/googleai';
// Initialize Firebase Admin
initializeApp();
const db = getFirestore();
const auth = getAuth();
// Configure Genkit
configureGenkit({
    plugins: [
        firebase(),
        googleAI({
            apiKey: process.env.GOOGLE_GENAI_API_KEY,
        }),
    ],
    logLevel: 'debug',
    enableTracingAndMetrics: true,
});
// Helper function to verify authentication
async function verifyAuth(authHeader) {
    if (!authHeader?.startsWith('Bearer ')) {
        throw new HttpsError('unauthenticated', 'Missing or invalid authorization header');
    }
    const token = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await auth.verifyIdToken(token);
        return decodedToken;
    }
    catch (error) {
        throw new HttpsError('unauthenticated', 'Invalid authentication token');
    }
}
// Cloud Function: Create user profile when user signs up
export const createUserProfile = onDocumentCreated('users/{userId}', async (event) => {
    const userId = event.params.userId;
    const userData = event.data?.data();
    if (!userData)
        return;
    // Initialize user profile with default values
    const userProfile = {
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usage: {
            textGenerated: 0,
            codeGenerated: 0,
            documentsCreated: 0,
            minutesTranscribed: 0,
            totalApiCalls: 0,
        },
        limits: {
            textGeneration: 10000, // characters per month
            codeGeneration: 50, // requests per month
            documentCreation: 20, // documents per month
            transcription: 120, // minutes per month
        },
    };
    await event.data?.ref.set(userProfile, { merge: true });
    console.log(`User profile created for: ${userId}`);
});
// Cloud Function: Generate Text
export const generateText = onCall({
    cors: ["http://localhost:5173", "http://localhost:5174", "https://hacker-ring.web.app", "https://hacker-ring.firebaseapp.com"]
}, async (request) => {
    const { authorization } = request.rawRequest.headers;
    const decodedToken = await verifyAuth(authorization);
    const userId = decodedToken.uid;
    const { prompt, context } = request.data;
    if (!prompt) {
        throw new HttpsError('invalid-argument', 'Prompt is required');
    }
    try {
        // Check user limits
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        if (!userData) {
            throw new HttpsError('not-found', 'User profile not found');
        }
        const usage = userData.usage || {};
        const limits = userData.limits || {};
        if (usage.textGenerated >= limits.textGeneration) {
            throw new HttpsError('resource-exhausted', 'Text generation limit exceeded');
        }
        // Generate text using Genkit
        const result = await generate({
            model: gemini15Flash,
            prompt: context ? `Context: ${context}\n\nPrompt: ${prompt}` : prompt,
            config: {
                temperature: 0.7,
                maxOutputTokens: 1000,
            },
        });
        const generatedText = result.text();
        const charactersGenerated = generatedText.length;
        // Update user usage
        await db.collection('users').doc(userId).update({
            'usage.textGenerated': (usage.textGenerated || 0) + charactersGenerated,
            'usage.totalApiCalls': (usage.totalApiCalls || 0) + 1,
            updatedAt: new Date().toISOString(),
        });
        return {
            text: generatedText,
            charactersGenerated,
            remainingQuota: limits.textGeneration - (usage.textGenerated + charactersGenerated),
        };
    }
    catch (error) {
        console.error('Text generation error:', error);
        throw new HttpsError('internal', 'Failed to generate text');
    }
});
// Cloud Function: Generate Code
export const generateCode = onCall({
    cors: ["http://localhost:5173", "http://localhost:5174", "https://hacker-ring.web.app", "https://hacker-ring.firebaseapp.com"]
}, async (request) => {
    const { authorization } = request.rawRequest.headers;
    const decodedToken = await verifyAuth(authorization);
    const userId = decodedToken.uid;
    const { prompt, language = 'javascript', requirements } = request.data;
    if (!prompt) {
        throw new HttpsError('invalid-argument', 'Prompt is required');
    }
    try {
        // Check user limits
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        if (!userData) {
            throw new HttpsError('not-found', 'User profile not found');
        }
        const usage = userData.usage || {};
        const limits = userData.limits || {};
        if (usage.codeGenerated >= limits.codeGeneration) {
            throw new HttpsError('resource-exhausted', 'Code generation limit exceeded');
        }
        // Create a detailed prompt for code generation
        const codePrompt = `
You are an expert ${language} developer. Generate clean, efficient, and well-documented code.

Requirements:
${requirements || 'No specific requirements provided'}

Task: ${prompt}

Please provide:
1. Clean, readable code
2. Appropriate comments
3. Error handling where necessary
4. Follow best practices for ${language}

Code:
`;
        const result = await generate({
            model: gemini15Flash,
            prompt: codePrompt,
            config: {
                temperature: 0.3, // Lower temperature for more consistent code
                maxOutputTokens: 2000,
            },
        });
        const generatedCode = result.text();
        // Update user usage
        await db.collection('users').doc(userId).update({
            'usage.codeGenerated': (usage.codeGenerated || 0) + 1,
            'usage.totalApiCalls': (usage.totalApiCalls || 0) + 1,
            updatedAt: new Date().toISOString(),
        });
        return {
            code: generatedCode,
            language,
            remainingQuota: limits.codeGeneration - (usage.codeGenerated + 1),
        };
    }
    catch (error) {
        console.error('Code generation error:', error);
        throw new HttpsError('internal', 'Failed to generate code');
    }
});
// Cloud Function: Summarize Content
export const summarizeContent = onCall({
    cors: ["http://localhost:5173", "http://localhost:5174", "https://hacker-ring.web.app", "https://hacker-ring.firebaseapp.com"]
}, async (request) => {
    const { authorization } = request.rawRequest.headers;
    const decodedToken = await verifyAuth(authorization);
    const userId = decodedToken.uid;
    const { content, summaryType = 'brief' } = request.data;
    if (!content) {
        throw new HttpsError('invalid-argument', 'Content is required');
    }
    try {
        // Check user limits
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        if (!userData) {
            throw new HttpsError('not-found', 'User profile not found');
        }
        const usage = userData.usage || {};
        const limits = userData.limits || {};
        if (usage.totalApiCalls >= (limits.textGeneration / 100)) { // Approximate limit
            throw new HttpsError('resource-exhausted', 'API call limit exceeded');
        }
        let summaryPrompt = '';
        switch (summaryType) {
            case 'brief':
                summaryPrompt = 'Provide a brief summary (2-3 sentences) of the following content:';
                break;
            case 'detailed':
                summaryPrompt = 'Provide a detailed summary with key points and insights from the following content:';
                break;
            case 'bullet-points':
                summaryPrompt = 'Summarize the following content as bullet points with key takeaways:';
                break;
            default:
                summaryPrompt = 'Summarize the following content:';
        }
        const result = await generate({
            model: gemini15Flash,
            prompt: `${summaryPrompt}\n\n${content}`,
            config: {
                temperature: 0.4,
                maxOutputTokens: 800,
            },
        });
        const summary = result.text();
        // Update user usage
        await db.collection('users').doc(userId).update({
            'usage.totalApiCalls': (usage.totalApiCalls || 0) + 1,
            updatedAt: new Date().toISOString(),
        });
        return {
            summary,
            summaryType,
            originalLength: content.length,
            summaryLength: summary.length,
        };
    }
    catch (error) {
        console.error('Content summarization error:', error);
        throw new HttpsError('internal', 'Failed to summarize content');
    }
});
// Cloud Function: Get User Usage Stats
export const getUserUsage = onCall({
    cors: ["http://localhost:5173", "http://localhost:5174", "https://hacker-ring.web.app", "https://hacker-ring.firebaseapp.com"]
}, async (request) => {
    const { authorization } = request.rawRequest.headers;
    const decodedToken = await verifyAuth(authorization);
    const userId = decodedToken.uid;
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        if (!userData) {
            throw new HttpsError('not-found', 'User profile not found');
        }
        return {
            usage: userData.usage || {},
            limits: userData.limits || {},
            profile: {
                displayName: userData.displayName || '',
                email: userData.email || '',
                createdAt: userData.createdAt || '',
            },
        };
    }
    catch (error) {
        console.error('Get usage error:', error);
        throw new HttpsError('internal', 'Failed to get usage data');
    }
});
// Cloud Function: Update User Profile
export const updateUserProfile = onCall({
    cors: ["http://localhost:5173", "http://localhost:5174", "https://hacker-ring.web.app", "https://hacker-ring.firebaseapp.com"]
}, async (request) => {
    const { authorization } = request.rawRequest.headers;
    const decodedToken = await verifyAuth(authorization);
    const userId = decodedToken.uid;
    const { displayName } = request.data;
    if (!displayName) {
        throw new HttpsError('invalid-argument', 'Display name is required');
    }
    try {
        await db.collection('users').doc(userId).update({
            displayName,
            updatedAt: new Date().toISOString(),
        });
        return { success: true, displayName };
    }
    catch (error) {
        console.error('Update profile error:', error);
        throw new HttpsError('internal', 'Failed to update profile');
    }
});
//# sourceMappingURL=index.js.map
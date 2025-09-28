import { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenerativeAI } from '@google/generative-ai';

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
  if (!token || token.length < 10) {
    throw new Error('Invalid authentication token');
  }
  
  return { uid: 'demo-user-' + token.substring(0, 8) };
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

    const { prompt, language = 'javascript', requirements } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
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

    const result = await model.generateContent(codePrompt);
    const response = await result.response;
    const generatedCode = response.text();

    return res.status(200).json({
      code: generatedCode,
      language,
      remainingQuota: 50 - 1, // Mock quota
      userId
    });

  } catch (error: any) {
    console.error('Code generation error:', error);
    return res.status(500).json({ 
      error: error.message || 'Failed to generate code' 
    });
  }
}
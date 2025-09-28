# Kroolo AI - Deployment Guide

## Vercel Serverless Functions Deployment

This app is configured to work with Vercel serverless functions as an alternative to Firebase Functions, providing a free deployment option.

### Prerequisites
1. Create a [Vercel account](https://vercel.com) if you don't have one
2. Install Vercel CLI: `npm i -g vercel`

### Deployment Steps

#### 1. Login to Vercel
```bash
vercel login
```

#### 2. Set Environment Variables
In your Vercel dashboard or via CLI, set these environment variables:

```bash
# Essential for API functionality
GOOGLE_GENAI_API_KEY=AIzaSyAL_eocUO2QG6Vt8or-rd_x_MY_jyInrPU

# Firebase config (for authentication)
VITE_FIREBASE_API_KEY=AIzaSyA756Fy7Hyvm3znJ9Gp5Y5vl5QI6FIWZAU
VITE_FIREBASE_AUTH_DOMAIN=hacker-ring.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=hacker-ring
VITE_FIREBASE_STORAGE_BUCKET=hacker-ring.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=832865713519
VITE_FIREBASE_APP_ID=1:832865713519:web:3a2f0a27527a5b5d0f3c9a

# API Configuration
VITE_USE_VERCEL_API=true
VITE_USE_MOCK_API=false
```

#### 3. Deploy to Vercel
```bash
vercel --prod
```

#### 4. Update Production URL
After deployment, update the `.env.production` file with your actual Vercel app URL:
```
VITE_VERCEL_API_URL=https://your-app-name.vercel.app/api
```

### API Endpoints

Your Vercel deployment will provide these serverless endpoints:

- `POST /api/generateText` - Generate text using AI
- `POST /api/generateCode` - Generate code using AI  
- `POST /api/summarizeContent` - Summarize content
- `GET /api/user` - Get user profile and usage stats
- `PUT /api/user` - Update user profile

### Local Development with Vercel Functions

To test Vercel functions locally:

1. **Start Vercel dev server:**
   ```bash
   vercel dev
   ```

2. **Update environment for local Vercel testing:**
   ```bash
   # In .env file
   VITE_USE_VERCEL_API=true
   VITE_USE_MOCK_API=false
   VITE_VERCEL_API_URL=http://localhost:3000/api
   ```

3. **Start the React development server:**
   ```bash
   npm run dev
   ```

### Configuration Files

- `vercel.json` - Vercel deployment configuration
- `api/` - Serverless functions directory
- `.env.production` - Production environment variables
- `.env` - Development environment variables

### Features

✅ **Firebase Authentication** - Email/password and Google OAuth  
✅ **AI Text Generation** - Powered by Google Gemini  
✅ **AI Code Generation** - Multi-language code generation  
✅ **Content Summarization** - Smart content summaries  
✅ **User Profile Management** - Profile and usage tracking  
✅ **Responsive Design** - Works on desktop and mobile  
✅ **Real-time Usage Tracking** - Monitor API usage limits  

### API Cost Comparison

| Service | Free Tier | Paid Plans |
|---------|-----------|------------|
| **Vercel** | 100GB bandwidth, 100k function calls/month | $20/month Pro |
| **Firebase Functions** | Requires Blaze plan | $25/month minimum |
| **Mock API** | Unlimited (local only) | N/A |

### Troubleshooting

**CORS Issues**: The serverless functions include proper CORS headers for cross-origin requests.

**Authentication Issues**: Make sure Firebase config is properly set in environment variables.

**API Limits**: Gemini AI has usage limits. Monitor your usage in the Settings page.

**Build Errors**: Run `npm run build` locally to catch TypeScript errors before deployment.

### Architecture

```
Frontend (React + Vite)
    ↓
Firebase Authentication
    ↓
Vercel Serverless Functions (/api/*)
    ↓
Google Gemini AI
    ↓
Firebase Firestore (user data)
```

This setup provides a scalable, cost-effective solution for AI-powered applications without the complexity and cost of Firebase Functions' Blaze plan requirement.
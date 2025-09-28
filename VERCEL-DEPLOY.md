# Quick Vercel Deployment Guide

## Option 2: Vercel Serverless Functions Deployment

### 🚀 One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/kroolo-ai)

### 📋 Manual Deployment Steps

#### 1. Install Vercel CLI
```bash
npm install -g vercel
```

#### 2. Login to Vercel
```bash
vercel login
```
*This will open your browser for authentication*

#### 3. Deploy Your App
```bash
vercel --prod
```

#### 4. Set Environment Variables
In your Vercel dashboard (https://vercel.com/dashboard), go to your project settings and add:

**Required Environment Variables:**
```
GOOGLE_GENAI_API_KEY=AIzaSyAL_eocUO2QG6Vt8or-rd_x_MY_jyInrPU
VITE_USE_VERCEL_API=true
VITE_USE_MOCK_API=false
VITE_FIREBASE_API_KEY=AIzaSyA756Fy7Hyvm3znJ9Gp5Y5vl5QI6FIWZAU
VITE_FIREBASE_AUTH_DOMAIN=hacker-ring.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=hacker-ring
VITE_FIREBASE_STORAGE_BUCKET=hacker-ring.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=832865713519
VITE_FIREBASE_APP_ID=1:832865713519:web:3a2f0a27527a5b5d0f3c9a
```

#### 5. Redeploy (after setting env vars)
```bash
vercel --prod
```

### ✅ Your App Features
- **🔐 Authentication**: Firebase Auth (Email + Google)
- **🤖 AI Text Generation**: Powered by Google Gemini
- **💻 AI Code Generation**: Multi-language support
- **📄 Content Summarization**: Smart summaries
- **👤 User Profiles**: Profile management & usage tracking

### 🔧 Local Development with Vercel
```bash
# Terminal 1: Start Vercel dev server
vercel dev

# Terminal 2: Start React app
npm run dev
```

### 📊 Cost Comparison
| Service | Free Tier | Monthly Cost |
|---------|-----------|--------------|
| **Vercel** | 100GB bandwidth, 100k requests | $0 |
| **Firebase Functions** | Requires Blaze Plan | $25+ |

### 🛠 Troubleshooting
- **Build errors**: Run `npm run build` locally first
- **CORS issues**: Functions include proper CORS headers
- **Auth issues**: Verify Firebase config in Vercel dashboard
- **API limits**: Monitor Gemini usage in Settings page

### 📱 Live Demo
After deployment, your app will be available at:
`https://your-app-name.vercel.app`

**Need help?** Check the full DEPLOYMENT.md guide for detailed instructions.
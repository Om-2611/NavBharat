<<<<<<< HEAD
Hacker-ring
=======
# Kroolo AI Application - Setup Guide

## 🚀 Getting Started

This is a comprehensive AI-powered productivity application built with React, TypeScript, Firebase, and Google Genkit. Follow this step-by-step guide to set up your development environment.

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn
- A Google Cloud Platform account
- Firebase CLI installed globally: `npm install -g firebase-tools`

## 🔧 Setup Instructions

### Step 1: Clone and Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd functions
npm install
cd ..
```

### Step 2: Firebase Project Setup

1. **Create a Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication with Email/Password and Google providers
   - Enable Firestore Database
   - Enable Functions (Blaze plan required for external API calls)

2. **Initialize Firebase in your project:**
   ```bash
   firebase login
   firebase use --add  # Select your project
   ```

3. **Get your Firebase configuration:**
   - Go to Project Settings > General > Your apps
   - Add a web app and copy the config

### Step 3: Environment Configuration

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your configuration in `.env`:**
   ```env
   # Firebase Configuration
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   # Genkit Configuration
   GOOGLE_GENAI_API_KEY=your_gemini_api_key_here
   ```

3. **Get your Gemini API Key:**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create an API key for Gemini
   - Add it to your `.env` file

### Step 4: Deploy Functions

```bash
# Build and deploy your functions
npm run functions:build
npm run functions:deploy
```

### Step 5: Run the Application

```bash
# Start the development server
npm run dev

# Or run with Firebase emulators for local development
npm run firebase:emulator
```

## 🎯 Features Implemented

### ✅ Step 1: Backend Infrastructure
- [x] Firebase project setup
- [x] Genkit AI integration
- [x] Cloud Functions for AI operations
- [x] Firestore database configuration

### ✅ Step 2: Authentication System
- [x] Email/password authentication
- [x] Google OAuth integration
- [x] User profile creation
- [x] Authentication state management
- [x] Protected routes

### ✅ Step 3: AI Features
- [x] Text generation with Gemini
- [x] Code generation with language selection
- [x] Content summarization
- [x] Usage tracking and limits
- [x] Authenticated API calls

### ✅ Step 4: Settings & Profile Management
- [x] User profile editing
- [x] Real-time usage statistics
- [x] Account management
- [x] Data persistence in Firestore

### 🔄 Step 5: Google Workspace Integration (Next Phase)
- [ ] OAuth 2.0 flow for Google Workspace
- [ ] Save to Google Docs
- [ ] Create Google Sheets
- [ ] Generate Google Slides
- [ ] Refresh token management

## 🏗️ Architecture Overview

```
Frontend (React + TypeScript)
├── Authentication (Firebase Auth)
├── UI Components (Shadcn/ui)
├── State Management (React Context)
└── API Integration (Firebase Functions SDK)

Backend (Firebase Functions + Genkit)
├── Authentication Middleware
├── AI Processing (Gemini)
├── Usage Tracking
└── Data Persistence (Firestore)

Database (Firestore)
├── Users Collection
├── Generated Content
└── Workspace Tokens (Future)
```

## 🔐 Security Features

- **Authentication Required**: All AI features require user authentication
- **Rate Limiting**: Built-in usage limits per user
- **Data Isolation**: Users can only access their own data
- **Token Verification**: All API calls verify Firebase ID tokens
- **Firestore Rules**: Database-level security rules

## 🚀 Deployment

### Frontend Deployment (Firebase Hosting)
```bash
npm run firebase:deploy
```

### Function-only Deployment
```bash
npm run functions:deploy
```

## 📊 Usage Limits (Free Tier)

- **Text Generation**: 10,000 characters/month
- **Code Generation**: 50 requests/month
- **Document Creation**: 20 documents/month
- **Transcription**: 120 minutes/month

## 🛠️ Development Tips

1. **Local Development**: Use Firebase emulators for offline development
2. **Testing**: Test authentication flows with real Firebase project
3. **Debugging**: Check browser console and Firebase Functions logs
4. **Performance**: Monitor Genkit traces in Firebase console

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Review Firebase Functions logs
3. Verify environment variables are set correctly
4. Ensure Firebase project has proper permissions

## 🎉 What's Next?

After completing the setup, you can:
1. Create an account and test all AI features
2. Monitor usage in the Settings page
3. Implement Google Workspace integration
4. Add more AI models or features
5. Customize the UI and branding

Happy coding! 🚀
>>>>>>> 087ba06 (Initial commit with server setup and text generation API)

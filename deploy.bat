@echo off
echo ========================================
echo Kroolo AI - Vercel Deployment Script
echo ========================================
echo.

echo Step 1: Installing Vercel CLI...
npm install -g vercel

echo.
echo Step 2: Login to Vercel (this will open browser)...
echo Please login to your Vercel account when prompted.
vercel login

echo.
echo Step 3: Deploy to Vercel...
echo This will deploy your app with serverless functions.
vercel --prod

echo.
echo ========================================
echo Deployment Complete!
echo ========================================
echo.
echo After deployment:
echo 1. Copy your Vercel app URL
echo 2. Set environment variables in Vercel dashboard:
echo    - GOOGLE_GENAI_API_KEY
echo    - VITE_USE_VERCEL_API=true
echo    - Firebase config variables
echo.
echo Your app will be available at: https://your-app.vercel.app
echo ========================================

pause
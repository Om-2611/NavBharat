import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/auth/LoginForm';
import SignupForm from '../components/auth/SignupForm';
import ThemeToggle from '../components/common/ThemeToggle';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [magicLinkSent, setMagicLinkSent] = useState('');
  const { currentUser, confirmMagicLink } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const mode = urlParams.get('mode');
    
    if (mode === 'magiclink') {
      const email = localStorage.getItem('emailForSignIn');
      if (email) {
        confirmMagicLink(email, window.location.href).catch(error => {
          console.error('Magic link confirmation failed:', error);
        });
      }
    }
  }, [location, confirmMagicLink]);

  const handleMagicLinkSent = (email: string) => {
    setMagicLinkSent(email);
  };

  if (magicLinkSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-xl sm:rounded-xl sm:px-10 border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                Check your email
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                We've sent a magic link to <strong>{magicLinkSent}</strong>
              </p>
              <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                Click the link in your email to sign in. The link will expire in 1 hour.
              </p>
              <button
                onClick={() => setMagicLinkSent('')}
                className="mt-6 text-indigo-600 dark:text-emerald-400 hover:text-indigo-500 dark:hover:text-emerald-300 text-sm font-medium"
              >
                ← Back to sign in
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex flex-col items-center">
          <div className="bg-indigo-600 dark:bg-emerald-600 p-3 rounded-full mb-4">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">HackerRing</h1>
          <h2 className="text-lg text-gray-600 dark:text-gray-400">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-xl sm:rounded-xl sm:px-10 border border-gray-200 dark:border-gray-700">
          <div className="mb-6">
            <div className="flex border border-gray-200 dark:border-gray-600 rounded-lg p-1">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors duration-200 ${
                  isLogin
                    ? 'bg-indigo-600 dark:bg-emerald-600 text-white'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors duration-200 ${
                  !isLogin
                    ? 'bg-indigo-600 dark:bg-emerald-600 text-white'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="transition-all duration-300">
            {isLogin ? (
              <LoginForm onMagicLinkSent={handleMagicLinkSent} />
            ) : (
              <SignupForm />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import fetch from 'node-fetch';

const firebaseConfig = {
  apiKey: "AIzaSyA756Fy7Hyvm3znJ9Gp5Y5vl5QI6FIWZAU",
  authDomain: "hacker-ring.firebaseapp.com",
  projectId: "hacker-ring",
  storageBucket: "hacker-ring.firebasestorage.app",
  messagingSenderId: "832865713519",
  appId: "1:832865713519:web:3a2f0a27527a5b5d0f3c9a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function testApi() {
  try {
    // Sign in (replace with your test credentials)
    const userCredential = await signInWithEmailAndPassword(auth, 'abc@gmail.com', '123456');
    const idToken = await userCredential.user.getIdToken();
    
    // Make API request
    const response = await fetch('https://kroolo-main-4kjze5sj4-22e51a6646-hitamorgs-projects.vercel.app/api/generateText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`
      },
      body: JSON.stringify({
        prompt: "Write a detailed account of the Quit India Movement, including its significance, key events, and impact on India's independence struggle",
        context: "Focus on historical accuracy and major figures involved in the movement"
      })
    });

    const text = await response.text();
    console.log('Response Status:', response.status);
    console.log('Response Headers:', response.headers);
    console.log('Response Body:', text);
    
    if (response.ok) {
      const data = JSON.parse(text);
      console.log('Generated Text:', data.text);
      console.log('Characters Generated:', data.charactersGenerated);
      console.log('Remaining Quota:', data.remainingQuota);
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

testApi();
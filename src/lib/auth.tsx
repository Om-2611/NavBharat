import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
  usage?: {
    textGenerated: number;
    codeGenerated: number;
    documentsCreated: number;
    minutesTranscribed: number;
    totalApiCalls: number;
  };
  limits?: {
    textGeneration: number;
    codeGeneration: number;
    documentCreation: number;
    transcription: number;
  };
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (displayName: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create default profile (local storage based)
  const createDefaultProfile = (user: User, additionalData?: any): UserProfile => {
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || additionalData?.displayName || user.email?.split('@')[0] || 'User',
      photoURL: user.photoURL || '',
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
        textGeneration: 10000,
        codeGeneration: 500,
        documentCreation: 100,
        transcription: 120,
      },
      ...additionalData,
    };
  };

  // Save profile to localStorage
  const saveProfileToLocal = (profile: UserProfile) => {
    try {
      localStorage.setItem(`kroolo_profile_${profile.uid}`, JSON.stringify(profile));
    } catch (error) {
      console.warn('Failed to save profile to localStorage:', error);
    }
  };

  // Load profile from localStorage
  const loadProfileFromLocal = (uid: string): UserProfile | null => {
    try {
      const stored = localStorage.getItem(`kroolo_profile_${uid}`);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.warn('Failed to load profile from localStorage:', error);
      return null;
    }
  };

  // Create or update user profile (localStorage first, Firestore optional)
  const createUserProfile = async (user: User, additionalData?: any) => {
    if (!user) return;
    
    // First check localStorage
    let profile = loadProfileFromLocal(user.uid);
    
    if (!profile) {
      // Create new profile
      profile = createDefaultProfile(user, additionalData);
      saveProfileToLocal(profile);
    }
    
    setUserProfile(profile);
    
    // Try to sync with Firestore in background (non-blocking)
    setTimeout(async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, profile!, { merge: true });
        console.log('✅ Profile synced to Firestore');
      } catch (error) {
        console.warn('Firestore sync failed (using localStorage):', error);
      }
    }, 1000); // Delay to avoid blocking UI
  };

  // Refresh user profile from localStorage first, Firestore second
  const refreshUserProfile = async () => {
    if (!user) return;
    
    // Load from localStorage first (immediate)
    const localProfile = loadProfileFromLocal(user.uid);
    if (localProfile) {
      setUserProfile(localProfile);
    }
    
    // Try Firestore in background
    setTimeout(async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const firestoreProfile = userSnap.data() as UserProfile;
          saveProfileToLocal(firestoreProfile);
          setUserProfile(firestoreProfile);
          console.log('✅ Profile refreshed from Firestore');
        }
      } catch (error) {
        console.warn('Firestore refresh failed (using localStorage):', error);
      }
    }, 500);
  };

  // Get Firebase ID token for API calls
  const getAuthToken = async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  };

  // Sign in
  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      await createUserProfile(result.user);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign up
  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      setError(null);
      setLoading(true);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name
      await updateProfile(result.user, { displayName });
      
      await createUserProfile(result.user, { displayName });
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      setError(null);
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      await createUserProfile(result.user);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      // Clear localStorage
      if (user) {
        localStorage.removeItem(`kroolo_profile_${user.uid}`);
      }
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  // Update user profile
  const updateUserProfile = async (displayName: string) => {
    if (!user || !userProfile) return;
    
    try {
      setError(null);
      
      // Update Firebase Auth profile
      await updateProfile(user, { displayName });
      
      // Update local profile
      const updatedProfile = {
        ...userProfile,
        displayName,
        updatedAt: new Date().toISOString(),
      };
      
      saveProfileToLocal(updatedProfile);
      setUserProfile(updatedProfile);
      
      // Update Firestore in background
      setTimeout(async () => {
        try {
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, {
            displayName,
            updatedAt: new Date().toISOString(),
          });
        } catch (error) {
          console.warn('Firestore profile update failed:', error);
        }
      }, 500);
      
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  // Delete account
  const deleteAccount = async () => {
    if (!user) return;
    
    try {
      setError(null);
      
      // Clear localStorage
      localStorage.removeItem(`kroolo_profile_${user.uid}`);
      
      // Try to mark as deleted in Firestore (non-blocking)
      setTimeout(async () => {
        try {
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, {
            deleted: true,
            deletedAt: new Date().toISOString(),
          });
        } catch (error) {
          console.warn('Firestore delete marking failed:', error);
        }
      }, 100);
      
      // Delete Firebase Auth account
      await deleteUser(user);
      
      setUser(null);
      setUserProfile(null);
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        await createUserProfile(user);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    logout,
    updateUserProfile,
    deleteAccount,
    refreshUserProfile,
    getAuthToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
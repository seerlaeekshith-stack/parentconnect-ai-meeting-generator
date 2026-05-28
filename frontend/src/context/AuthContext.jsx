import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

// Mock default user
const DEFAULT_DEMO_USER = {
  uid: 'mock-teacher-id',
  email: 'demo.teacher@school.edu',
  displayName: 'Anita Sharma',
  schoolName: 'St. Mary School & Daycare',
  schoolLogo: '',
  isDemo: true
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(true);

  // Check if Firebase configs exist in Vite env
  const isFirebaseConfigured = !!(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );

  useEffect(() => {
    // Initial Auth State Check
    const initializeAuth = async () => {
      setLoading(true);
      
      if (isFirebaseConfigured) {
        setIsDemoMode(false);
        // If Firebase Web SDK is imported and initialized:
        // We'll set up standard onAuthStateChanged listners.
        // For local development simplicity and zero-config running,
        // we'll check localStorage first.
      }

      // Check localStorage for saved sessions (works for both Mock & Firebase offline fallbacks)
      const savedUser = localStorage.getItem('auth_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, [isFirebaseConfigured]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        // Firebase Auth code would go here
        // Example: const res = await signInWithEmailAndPassword(auth, email, password)
      }
      
      // Local Demo Mode Mock Auth
      const demoUser = {
        uid: `usr_${Date.now()}`,
        email,
        displayName: email.split('@')[0].toUpperCase(),
        schoolName: 'ParentConnect AI Academy',
        schoolLogo: '',
        isDemo: true
      };
      
      setUser(demoUser);
      localStorage.setItem('auth_user', JSON.stringify(demoUser));
      localStorage.setItem('auth_token', demoUser.uid);
      setLoading(false);
      return demoUser;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signup = async (email, password, displayName, schoolName) => {
    setLoading(true);
    try {
      const newUser = {
        uid: `usr_${Date.now()}`,
        email,
        displayName: displayName || email.split('@')[0],
        schoolName: schoolName || 'ParentConnect School',
        schoolLogo: '',
        isDemo: true
      };
      setUser(newUser);
      localStorage.setItem('auth_user', JSON.stringify(newUser));
      localStorage.setItem('auth_token', newUser.uid);
      setLoading(false);
      return newUser;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const googleUser = {
        uid: `usr_google_${Date.now()}`,
        email: 'google.teacher@gmail.com',
        displayName: 'Google Educator Demo',
        schoolName: 'Vanguard International School',
        schoolLogo: '',
        isDemo: true
      };
      setUser(googleUser);
      localStorage.setItem('auth_user', JSON.stringify(googleUser));
      localStorage.setItem('auth_token', googleUser.uid);
      setLoading(false);
      return googleUser;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
  };

  const updateProfile = async (profileData) => {
    if (!user) return;
    const updated = { ...user, ...profileData };
    setUser(updated);
    localStorage.setItem('auth_user', JSON.stringify(updated));
    return updated;
  };

  const loginDemoUser = () => {
    setUser(DEFAULT_DEMO_USER);
    localStorage.setItem('auth_user', JSON.stringify(DEFAULT_DEMO_USER));
    localStorage.setItem('auth_token', DEFAULT_DEMO_USER.uid);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isDemoMode,
      login,
      signup,
      loginWithGoogle,
      logout,
      updateProfile,
      loginDemoUser
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

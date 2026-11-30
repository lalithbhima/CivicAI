import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/config/firebase";
import {
  loadProfile,
  saveProfile,
  isProfileComplete,
  type UserProfile,
} from "@/lib/userProfile";

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isFirebaseReady: boolean;
  hasCompletedOnboarding: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (name: string, gradeLevel: string) => Promise<void>;
  updateProfileFields: (updates: Partial<UserProfile>) => Promise<void>;
  biometricEnabled: boolean;
  setBiometricEnabled: (enabled: boolean) => void;
  tryBiometricUnlock: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BIOMETRIC_KEY = "civic-biometric-enabled";
const BIOMETRIC_CRED_KEY = "civic-biometric-credential";
const googleProvider = new GoogleAuthProvider();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabledState] = useState(
    () => localStorage.getItem(BIOMETRIC_KEY) === "true"
  );

  const syncProfile = useCallback((user: FirebaseUser | null) => {
    if (!user) {
      setProfile(null);
      return;
    }
    const stored = loadProfile(user.uid);
    if (stored) {
      setProfile(stored);
    } else if (user.displayName) {
      setProfile({ name: user.displayName, gradeLevel: "" });
    } else {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      syncProfile(user);
      setIsLoading(false);
    });
    return unsub;
  }, [syncProfile]);

  const setBiometricEnabled = (enabled: boolean) => {
    setBiometricEnabledState(enabled);
    localStorage.setItem(BIOMETRIC_KEY, String(enabled));
    if (!enabled) localStorage.removeItem(BIOMETRIC_CRED_KEY);
  };

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const completeOnboarding = async (name: string, gradeLevel: string) => {
    if (!firebaseUser) return;
    const newProfile: UserProfile = { name: name.trim(), gradeLevel };
    saveProfile(firebaseUser.uid, newProfile);
    setProfile(newProfile);
    if (firebaseUser.displayName !== name.trim()) {
      await updateProfile(firebaseUser, { displayName: name.trim() });
    }
  };

  const updateProfileFields = async (updates: Partial<UserProfile>) => {
    if (!firebaseUser || !profile) return;
    const updated = { ...profile, ...updates };
    saveProfile(firebaseUser.uid, updated);
    setProfile(updated);
    if (updates.name && firebaseUser.displayName !== updates.name) {
      await updateProfile(firebaseUser, { displayName: updates.name });
    }
  };

  const tryBiometricUnlock = async (): Promise<boolean> => {
    if (!biometricEnabled || !window.PublicKeyCredential) return false;
    try {
      const stored = localStorage.getItem(BIOMETRIC_CRED_KEY);
      if (!stored) return false;
      const credentialId = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0));
      await navigator.credentials.get({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          allowCredentials: [{ id: credentialId, type: "public-key" }],
          userVerification: "required",
          timeout: 60000,
        },
      });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isAuthenticated: !!firebaseUser,
        isLoading,
        isFirebaseReady: isFirebaseConfigured,
        hasCompletedOnboarding: isProfileComplete(profile),
        signIn,
        signUp,
        signInWithGoogle,
        logout,
        completeOnboarding,
        updateProfileFields,
        biometricEnabled,
        setBiometricEnabled,
        tryBiometricUnlock,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

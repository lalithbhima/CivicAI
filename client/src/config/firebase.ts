import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBP4Zq65uaxi8ihxlW_n5BeJI9taeRUGJg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "civicai-31f76.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "civicai-31f76",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "civicai-31f76.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "168481911265",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:168481911265:web:be334f88488eefcb81a2a0",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-SDDBL8XG8Q",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain
);

export const isFirestoreConfigured = isFirebaseConfigured;

const app: FirebaseApp = initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore | null = isFirestoreConfigured ? getFirestore(app) : null;

let analytics: Analytics | null = null;

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, auth, db, analytics };

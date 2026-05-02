import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDOXSPELzfwIanvOQWvUwrZLWsBxvO9M7g",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "febjes-99dd4.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "febjes-99dd4",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "febjes-99dd4.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "997722138891",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:997722138891:web:bbafdb55a4d55b8ff45a0e",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-RCV9F25D8S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

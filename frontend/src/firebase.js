import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDOXSPELzfwIanvOQWvUwrZLWsBxvO9M7g",
  authDomain: "febjes-99dd4.firebaseapp.com",
  projectId: "febjes-99dd4",
  storageBucket: "febjes-99dd4.firebasestorage.app",
  messagingSenderId: "997722138891",
  appId: "1:997722138891:web:bbafdb55a4d55b8ff45a0e",
  measurementId: "G-RCV9F25D8S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

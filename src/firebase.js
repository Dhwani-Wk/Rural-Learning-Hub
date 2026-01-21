import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCjfJaHH8-bnVCmHvUwMm0tN4KI3KBp72Q",
  authDomain: "rural-learning-hub-263c0.firebaseapp.com",
  projectId: "rural-learning-hub-263c0",
  storageBucket: "rural-learning-hub-263c0.firebasestorage.app",
  messagingSenderId: "953603352394",
  appId: "1:953603352394:web:7aaac010b50efebbb783b3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);

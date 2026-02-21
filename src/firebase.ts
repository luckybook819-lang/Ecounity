import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDzgUbsCZFg5iDtSfwdQbAScNrCptmVeB0",
  authDomain: "ecounity-d06a9.firebaseapp.com",
  projectId: "ecounity-d06a9",
  storageBucket: "ecounity-d06a9.firebasestorage.app",
  messagingSenderId: "735958642373",
  appId: "1:735958642373:web:6b8b12b7064715e5e34aac"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAxQqQBY4OaaGiLw6StY_bARXdr5GuBMLY",
  authDomain: "game-money-manager.firebaseapp.com",
  projectId: "game-money-manager",
  storageBucket: "game-money-manager.firebasestorage.app",
  messagingSenderId: "599513381568",
  appId: "1:599513381568:web:28812f73a344cb6694cb25",
  measurementId: "G-8G1HHXRX6Q",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

export { db };


// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA9zWcrZW5pgJtKv_RCr5K5qqUNb4ILhhA",
  authDomain: "codevault-fd0d7.firebaseapp.com",
  projectId: "codevault-fd0d7",
  storageBucket: "codevault-fd0d7.firebasestorage.app",
  messagingSenderId: "781689675361",
  appId: "1:781689675361:web:630c4cfe549f954b9f1420",
  measurementId: "G-SZNTRMNPMK",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export { auth };

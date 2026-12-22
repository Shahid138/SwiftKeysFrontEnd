import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Firebase web config is public by design; access is controlled by Firebase security rules.
const firebaseConfig = {
  apiKey: "AIzaSyDqYlKQUifUnDOst1qY5pikD9YWL4lcySQ",
  authDomain: "swiftkeys-24768.firebaseapp.com",
  projectId: "swiftkeys-24768",
  storageBucket: "swiftkeys-24768.firebasestorage.app",
  messagingSenderId: "733476070165",
  appId: "1:733476070165:web:dbe9da8d51a30bb4bf3f1c",
  measurementId: "G-QRZQ001Z5L",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Analytics throws in browsers that block it (privacy modes, some extensions), so start it only when supported.
void isSupported().then((supported) => {
  if (supported) getAnalytics(app);
});

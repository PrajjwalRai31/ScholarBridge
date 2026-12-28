import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA7EU_mZUQhxvilXrwUWqNWUcTdFnjein0",
  authDomain: "scholar-bridge-8fa30.firebaseapp.com",
  projectId: "scholar-bridge-8fa30",
  storageBucket: "scholar-bridge-8fa30.firebasestorage.app",
  messagingSenderId: "197465761387",
  appId: "1:197465761387:web:4517ff395ef745a511f32e"
};

const app = initializeApp(firebaseConfig);
window.FB = {
  auth: getAuth(app), db: getFirestore(app),
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  doc, getDoc, setDoc, updateDoc
};

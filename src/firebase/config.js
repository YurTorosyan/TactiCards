import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDPuyR_nlM0pSoruRL2XOT0gea-7XV_X0Y",
  authDomain: "varnews.firebaseapp.com",
  projectId: "varnews",
  storageBucket: "varnews.firebasestorage.app",
  messagingSenderId: "17812979578",
  appId: "1:17812979578:web:0d0d064ffc4c28350560c3",
  measurementId: "G-JN3EY6CX8T"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
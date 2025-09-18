import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyCfIwBZIHq-Kh5qtlfXYAxiMAEey0hOHp0",
  authDomain: "studio-6126357120-1cabf.firebaseapp.com",
  projectId: "studio-6126357120-1cabf",
  storageBucket: "studio-6126357120-1cabf.appspot.com",
  messagingSenderId: "292146895189",
  appId: "1:292146895189:web:335b3ad954d4768e61b7dc"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };

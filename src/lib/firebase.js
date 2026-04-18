import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDjLdu3v7RbCutBh66GIicTZv-7DhUtDCg",
  authDomain: "saascontador.firebaseapp.com",
  projectId: "saascontador",
  storageBucket: "saascontador.firebasestorage.app",
  messagingSenderId: "118710482245",
  appId: "1:118710482245:web:3a88dd82049ae2167afa2c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

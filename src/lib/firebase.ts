import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDBA-0bdeTKBTHLqjeyHoryRM8zynwVKN8",
  authDomain: "moneymate-382b4.firebaseapp.com",
  projectId: "moneymate-382b4",
  storageBucket: "moneymate-382b4.firebasestorage.app",
  messagingSenderId: "283041110856",
  appId: "1:283041110856:web:1e69ff0c704c8a008fb17d"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
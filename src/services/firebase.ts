import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'hijablinkug-6a48d.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hijablinkug-6a48d',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'hijablinkug-6a48d.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '954129993772',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:954129993772:web:950c538c2d98877fe48189',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    auth.useDeviceLanguage();
    setPersistence(auth, browserLocalPersistence).catch(() => {});
    db = getFirestore(app);
  } catch (err) {
    console.warn('Firebase initialization skipped:', err);
  }
}

export { app, auth, db, googleProvider };

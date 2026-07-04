import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const isCustomFirebase = !!import.meta.env.VITE_FIREBASE_API_KEY;

const firebaseConfig = isCustomFirebase ? {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
} : {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId,
};

let app: any = null;
let auth: any = null;
let db: any = null;

const googleProvider = new GoogleAuthProvider();

if (firebaseConfig.apiKey) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    if (isCustomFirebase) {
      db = initializeFirestore(app, {
        experimentalForceLongPolling: true,
      });
    } else {
      db = initializeFirestore(app, {
        experimentalForceLongPolling: true,
      }, appletConfig.firestoreDatabaseId);
    }
  } catch (error) {
    console.error("Firebase initialization error:", error);
  }
}

export { app, auth, db, googleProvider };

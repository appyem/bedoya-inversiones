import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAbL4UcI2skyD0k6gUiXliOTFjEpsyPkU8",
  authDomain: "tienda-bedoya.firebaseapp.com",
  projectId: "tienda-bedoya",
  storageBucket: "tienda-bedoya.firebasestorage.app",
  messagingSenderId: "529271419238",
  appId: "1:529271419238:web:e2c769db587374beb658a7"
};

// Evita inicializar múltiples veces la app en desarrollo con Hot Reload
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB9oJujZRT3TCVFeinr-VuQsA6YmJoEOzk",
  authDomain: "minirent-landlord.firebaseapp.com",
  projectId: "minirent-landlord",
  storageBucket: "minirent-landlord.firebasestorage.app",
  messagingSenderId: "853147470002",
  appId: "1:853147470002:web:5caf8b46d4f635576e21ab",
  measurementId: "G-N185W1VQ4Y"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);

export const tenantsCollection = collection(db, 'tenants');
export const paymentsCollection = collection(db, 'payments');
export const complaintsCollection = collection(db, 'complaints');
export const propertiesCollection = collection(db, 'properties');

export default app;

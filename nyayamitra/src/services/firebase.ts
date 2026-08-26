// Firebase Web SDK — initialized once for the whole app
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: 'AIzaSyDkicNWvD6L2Z1QMzxOewWGtBpN4AX57Q0',
    authDomain: 'nyayaamitraa.firebaseapp.com',
    projectId: 'nyayaamitraa',
    storageBucket: 'nyayaamitraa.firebasestorage.app',
    messagingSenderId: '548379481431',
    appId: '1:548379481431:web:bbb1cf564c2c38389b9a12',
};

// Prevent re-initialization in Next.js hot-reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

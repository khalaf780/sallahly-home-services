// js/firebase-sdk.js
// Single entry point for every Firebase SDK call used by the app.
// Real mode  -> re-exports the official Firebase 10.8.0 modules from the CDN.
// Demo mode  -> re-exports the localStorage mock in demo-backend.js (same API subset).
import { isDemo } from './app-config.js';

const CDN = 'https://www.gstatic.com/firebasejs/10.8.0/';

let appM, authM, fsM, stM;
if (isDemo) {
    appM = authM = fsM = stM = await import('./demo-backend.js');
} else {
    [appM, authM, fsM, stM] = await Promise.all([
        import(CDN + 'firebase-app.js'),
        import(CDN + 'firebase-auth.js'),
        import(CDN + 'firebase-firestore.js'),
        import(CDN + 'firebase-storage.js')
    ]);
}

export { isDemo };

// app
export const initializeApp = appM.initializeApp;

// auth
export const getAuth = authM.getAuth;
export const onAuthStateChanged = authM.onAuthStateChanged;
export const signOut = authM.signOut;
export const signInWithEmailAndPassword = authM.signInWithEmailAndPassword;
export const createUserWithEmailAndPassword = authM.createUserWithEmailAndPassword;
export const sendPasswordResetEmail = authM.sendPasswordResetEmail;

// firestore
export const getFirestore = fsM.getFirestore;
export const collection = fsM.collection;
export const doc = fsM.doc;
export const getDoc = fsM.getDoc;
export const getDocs = fsM.getDocs;
export const setDoc = fsM.setDoc;
export const addDoc = fsM.addDoc;
export const updateDoc = fsM.updateDoc;
export const deleteDoc = fsM.deleteDoc;
export const onSnapshot = fsM.onSnapshot;
export const query = fsM.query;
export const where = fsM.where;
export const serverTimestamp = fsM.serverTimestamp;
export const Timestamp = fsM.Timestamp;

// storage
export const getStorage = stM.getStorage;
export const ref = stM.ref;
export const uploadBytes = stM.uploadBytes;
export const getDownloadURL = stM.getDownloadURL;

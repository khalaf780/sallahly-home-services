// js/firebase-config.js
// Firebase initialisation. The project config is NOT stored in the repository:
// it is read from the git-ignored js/config.js (see config.example.js).
// Without it, the app transparently uses the offline demo backend.
import { firebaseConfig } from './app-config.js';
import { initializeApp, getAuth, getFirestore, getStorage } from './firebase-sdk.js';

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

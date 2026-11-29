// js/app-config.js
// Loads the optional, git-ignored `js/config.js` (copy of `config.example.js`).
// If it is missing, or still contains the placeholder values, the app runs in
// DEMO MODE: a localStorage-backed mock of the Firebase calls (see demo-backend.js).

let userConfig = {};
try {
    const mod = await import('./config.js');
    userConfig = mod.default || {};
} catch (e) {
    // No config.js present -> demo mode (expected on GitHub Pages)
}

const fb = userConfig.firebase || {};
const looksLikePlaceholder = (v) => !v || /^YOUR_/i.test(String(v));

export const isDemo = looksLikePlaceholder(fb.apiKey) || looksLikePlaceholder(fb.projectId);

export const firebaseConfig = isDemo ? { projectId: 'demo-sallahly' } : fb;

// Admin accounts are identified client-side by e-mail (prototype behaviour).
// Real deployments should ALSO enforce this with Firestore security rules.
export const DEMO_ADMIN_EMAIL = 'admin@demo.test';
export const adminEmails = (isDemo ? [DEMO_ADMIN_EMAIL] : (userConfig.adminEmails || []))
    .map((e) => String(e).toLowerCase());

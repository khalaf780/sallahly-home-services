// js/demo-backend.js
// ---------------------------------------------------------------------------
// DEMO MODE backend: a tiny localStorage-backed mock of the subset of the
// Firebase Web SDK (app / auth / firestore / storage) that this app uses.
// It lets visitors click through the customer, technician and admin flows on
// a static host (e.g. GitHub Pages) with no Firebase project and no secrets.
//
// Everything lives in the visitor's own browser (localStorage). Nothing is sent
// anywhere. Accounts and passwords here are fake demo values.
// ---------------------------------------------------------------------------

const KEY = 'sallahly_demo_v1';
const DEMO_PASSWORD = 'demo1234';
const DEFAULT_LAT = 30.0444; // Cairo (fixed demo location, no real GPS used)
const DEFAULT_LNG = 31.2357;

// ---------- errors ----------
class FirebaseError extends Error {
    constructor(code, message) {
        super(message || code);
        this.name = 'FirebaseError';
        this.code = code;
    }
}

// ---------- Timestamp ----------
export class Timestamp {
    constructor(seconds, nanoseconds = 0) {
        this.seconds = seconds;
        this.nanoseconds = nanoseconds;
    }
    toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
    toDate() { return new Date(this.toMillis()); }
    static now() { return Timestamp.fromMillis(Date.now()); }
    static fromDate(d) { return Timestamp.fromMillis(d.getTime()); }
    static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
}

const SERVER_TS = { __serverTimestamp: true };
export function serverTimestamp() { return SERVER_TS; }

// raw (stored) form uses { __ts: millis } for timestamps
function enc(v) {
    if (v === SERVER_TS) return { __ts: Date.now() };
    if (v instanceof Timestamp) return { __ts: v.toMillis() };
    if (v instanceof Date) return { __ts: v.getTime() };
    if (Array.isArray(v)) return v.map(enc);
    if (v && typeof v === 'object') {
        const o = {};
        for (const k of Object.keys(v)) if (v[k] !== undefined) o[k] = enc(v[k]);
        return o;
    }
    return v;
}
function dec(v) {
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
        if (Object.keys(v).length === 1 && '__ts' in v) return Timestamp.fromMillis(v.__ts);
        const o = {};
        for (const k of Object.keys(v)) o[k] = dec(v[k]);
        return o;
    }
    return v;
}
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---------- state / persistence ----------
let state = null;

function ts(msAgo) { return { __ts: Date.now() - msAgo }; }
const H = 3600e3, D = 24 * H;

function buildSeed() {
    const cats = [
        ['سباكة', '🚰', 'تصليح تسريبات، تركيب أطقم حمامات، تسليك مجاري'],
        ['كهرباء', '⚡', 'تصليح أعطال، تأسيس كهرباء، تركيب نجف وإضاءة'],
        ['نجارة', '🪚', 'تصليح أبواب وشبابيك، تجميع وتركيب أثاث'],
        ['تكييفات', '❄️', 'صيانة، تنظيف، شحن فريون، فك وتركيب'],
        ['أجهزة بيضاء', '🧺', 'تصليح غسالات، ثلاجات، بوتاجازات، سخانات'],
        ['إلكترونيات ودش', '📡', 'برمجة ريسيفر، تركيب أطباق دش، تعليق شاشات'],
        ['نقاشة ودهانات', '🖌️', 'دهان غرف، معجون، ديكورات حوائط'],
        ['ألوميتال وزجاج', '🪟', 'تصليح شبابيك ألوميتال، تركيب زجاج'],
        ['سيراميك ورخام', '🧱', 'تركيب أو تصليح أجزاء تالفة'],
        ['نقل وتغليف العفش', '📦', 'نقل آمن وتغليف للحفاظ على الأثاث'],
        ['تنظيف ومكافحة حشرات', '✨', 'تنظيف منازل، إبادة حشرات وقوارض']
    ];
    const categories = {};
    cats.forEach(([name, icon, description], i) => {
        categories['cat_' + (i + 1)] = { name, icon, description };
    });

    const users = {
        demo_customer: { name: 'أحمد العميل (تجريبي)', phone: '01000000001', email: 'customer@demo.test', role: 'customer', isFakeData: true, createdAt: ts(9 * D) },
        demo_customer2: { name: 'سارة العميل (تجريبي)', phone: '01000000002', email: 'customer2@demo.test', role: 'customer', isFakeData: true, createdAt: ts(8 * D) },
        demo_tech: { name: 'الأسطى سيد (سباك)', phone: '01111111111', email: 'tech@demo.test', role: 'technician', status: 'verified', mainCategory: 'سباكة', subCategory: 'سباكة', rating: 4.8, isFakeData: true, createdAt: ts(7 * D) },
        demo_tech2: { name: 'محمود تكييفات', phone: '01111111112', email: 'tech2@demo.test', role: 'technician', status: 'verified', mainCategory: 'تكييفات', subCategory: 'تكييفات', rating: 4.5, isFakeData: true, createdAt: ts(6 * D) },
        demo_tech3: { name: 'كريم الكهربائي', phone: '01111111113', email: 'tech3@demo.test', role: 'technician', status: 'verified', mainCategory: 'كهرباء', subCategory: 'كهرباء', rating: 3.9, isFakeData: true, createdAt: ts(5 * D) },
        demo_tech4: { name: 'عصام نقاش', phone: '01111111114', email: 'tech4@demo.test', role: 'technician', status: 'verified', mainCategory: 'نقاشة ودهانات', subCategory: 'نقاشة ودهانات', rating: 5.0, isFakeData: true, createdAt: ts(4 * D) }
    };

    const posts = {
        post_1: { userId: 'demo_customer', customerId: 'demo_customer', customerName: users.demo_customer.name, userRole: 'customer', category: 'سباكة', description: 'عندي تسريب في حنفية المطبخ ومحتاج حد قريب.', isFakeData: true, createdAt: ts(2 * D) },
        post_2: { userId: 'demo_customer2', customerId: 'demo_customer2', customerName: users.demo_customer2.name, userRole: 'customer', category: 'تكييفات', description: 'التكييف بينزل مياه من جوه الغرفة، هل في فني قريب؟', isFakeData: true, createdAt: ts(1 * D) },
        post_3: { userId: 'demo_tech4', customerId: 'demo_tech4', customerName: users.demo_tech4.name, userRole: 'technician', category: 'نقاشة ودهانات', description: 'متاح لشغل نقاشة الشقق بخامات ممتازة، تواصلوا معايا.', isFakeData: true, createdAt: ts(5 * H) }
    };
    const comments = {
        com_1: { postId: 'post_1', userId: 'demo_tech', userName: users.demo_tech.name, userRole: 'technician', text: 'أنا سباك وقريب منك، نص ساعة وأكون عندك.', isFakeData: true, createdAt: ts(2 * D - H) },
        com_2: { postId: 'post_2', userId: 'demo_tech2', userName: users.demo_tech2.name, userRole: 'technician', text: 'دي غالباً مشكلة سدد في خرطوم التصريف، ممكن أعدي أشوفها.', isFakeData: true, createdAt: ts(1 * D - H) }
    };
    const reviews = {
        rev_1: { technicianId: 'demo_tech', customerId: 'demo_customer', rating: 5, comment: 'شغله ممتاز وسريع', isFakeData: true, createdAt: ts(3 * D) },
        rev_2: { technicianId: 'demo_tech2', customerId: 'demo_customer2', rating: 4, comment: 'محترم جدا لكن اتأخر ربع ساعة', isFakeData: true, createdAt: ts(2 * D) }
    };
    // Past requests so the customer history page is not empty (demo numbers only)
    const requests = {
        req_h1: { customerId: 'demo_customer', technicianId: 'demo_tech', category: 'سباكة', description: 'تسريب مياه تحت الحوض', cost: 200, status: 'completed', location: { lat: DEFAULT_LAT, lng: DEFAULT_LNG }, isFakeData: true, createdAt: ts(6 * D) },
        req_h2: { customerId: 'demo_customer', technicianId: 'demo_tech2', category: 'تكييفات', description: 'تنظيف وصيانة تكييف', cost: 500, status: 'paid_and_rated', location: { lat: DEFAULT_LAT, lng: DEFAULT_LNG }, isFakeData: true, createdAt: ts(4 * D) },
        req_h3: { customerId: 'demo_customer', technicianId: 'demo_tech3', category: 'كهرباء', description: 'تغيير مفتاح إنارة', cost: 150, status: 'completed', location: { lat: DEFAULT_LAT, lng: DEFAULT_LNG }, isFakeData: true, createdAt: ts(3 * D) }
    };

    const accounts = {
        'customer@demo.test': { uid: 'demo_customer', email: 'customer@demo.test', password: DEMO_PASSWORD },
        'tech@demo.test': { uid: 'demo_tech', email: 'tech@demo.test', password: DEMO_PASSWORD },
        'admin@demo.test': { uid: 'demo_admin', email: 'admin@demo.test', password: DEMO_PASSWORD }
    };

    return { v: 1, db: { categories, users, posts, comments, reviews, requests }, accounts, session: null };
}

function load() {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) { state = JSON.parse(raw); return; }
    } catch (e) { /* fall through to reseed */ }
    state = buildSeed();
    save();
}
function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota / private mode */ }
}
load();

export function resetDemoData() {
    localStorage.removeItem(KEY);
    state = buildSeed();
    save();
}

const coll = (name) => (state.db[name] = state.db[name] || {});
let seq = 0;
const newId = () => 'd' + Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- change notification ----------
const subs = new Set();
let notifyQueued = false;
function notifyAll() {
    if (notifyQueued) return;
    notifyQueued = true;
    setTimeout(() => { notifyQueued = false; subs.forEach((fn) => fn()); }, 0);
}
function commit() { save(); notifyAll(); }

window.addEventListener('storage', (e) => {
    if (e.key === KEY) { load(); refreshAuth(); notifyAll(); }
});

// ---------- app ----------
export function initializeApp(config) { return { name: '[DEMO]', options: config || {} }; }

// ---------- Firestore ----------
export function getFirestore() { return { type: 'demo-firestore' }; }

export function collection(_db, name) { return { type: 'collection', name }; }

export function doc(a, b, c) {
    if (a && a.type === 'collection') return { type: 'doc', coll: a.name, id: b || newId() };
    return { type: 'doc', coll: b, id: c || newId() };
}

export function where(field, op, value) { return { type: 'where', field, op, value }; }

export function query(c, ...constraints) {
    return { type: 'query', name: c.name, constraints: constraints.filter((x) => x && x.type === 'where') };
}

function getField(obj, path) {
    return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function cmpVal(v) { return v instanceof Timestamp ? v.toMillis() : v; }
function matches(data, w) {
    const f = cmpVal(getField(data, w.field));
    const v = Array.isArray(w.value) ? w.value.map(cmpVal) : cmpVal(w.value);
    switch (w.op) {
        case '==': return f === v;
        case '!=': return f !== v;
        case '<': return f < v;
        case '<=': return f <= v;
        case '>': return f > v;
        case '>=': return f >= v;
        case 'in': return Array.isArray(v) && v.includes(f);
        case 'not-in': return Array.isArray(v) && !v.includes(f);
        case 'array-contains': return Array.isArray(f) && f.includes(v);
        default: throw new FirebaseError('invalid-argument', 'Unsupported operator in demo mode: ' + w.op);
    }
}

function makeDocSnap(collName, id, raw) {
    const exists = raw !== undefined;
    const data = exists ? dec(clone(raw)) : undefined;
    return {
        id,
        ref: { type: 'doc', coll: collName, id },
        exists: () => exists,
        data: () => (exists ? dec(clone(raw)) : undefined),
        get: (f) => (exists ? getField(data, f) : undefined)
    };
}
function makeQuerySnap(target) {
    const name = target.name;
    const cons = target.constraints || [];
    const docs = Object.entries(coll(name))
        .filter(([, raw]) => cons.every((w) => matches(dec(raw), w)))
        .map(([id, raw]) => makeDocSnap(name, id, raw));
    return {
        docs,
        size: docs.length,
        empty: docs.length === 0,
        forEach: (cb) => docs.forEach(cb)
    };
}

export async function getDoc(ref) {
    return makeDocSnap(ref.coll, ref.id, coll(ref.coll)[ref.id]);
}
export async function getDocs(target) {
    return makeQuerySnap(target);
}
export async function setDoc(ref, data, options) {
    const c = coll(ref.coll);
    const next = enc(data);
    c[ref.id] = options && options.merge ? { ...(c[ref.id] || {}), ...next } : next;
    commit();
}
export async function addDoc(collRef, data) {
    const id = newId();
    coll(collRef.name)[id] = enc(data);
    commit();
    return { type: 'doc', coll: collRef.name, id };
}
export async function updateDoc(ref, data) {
    const c = coll(ref.coll);
    if (!c[ref.id]) throw new FirebaseError('not-found', 'No document to update: ' + ref.coll + '/' + ref.id);
    const next = enc(data);
    for (const k of Object.keys(next)) {
        if (k.includes('.')) {
            const parts = k.split('.');
            let o = c[ref.id];
            for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]] = o[parts[i]] || {};
            o[parts[parts.length - 1]] = next[k];
        } else {
            c[ref.id][k] = next[k];
        }
    }
    commit();
}
export async function deleteDoc(ref) {
    delete coll(ref.coll)[ref.id];
    commit();
}

export function onSnapshot(target, onNext, onError) {
    let last = null;
    const run = () => {
        try {
            let snap, sig;
            if (target.type === 'doc') {
                const raw = coll(target.coll)[target.id];
                snap = makeDocSnap(target.coll, target.id, raw);
                sig = JSON.stringify(raw === undefined ? null : raw);
            } else {
                snap = makeQuerySnap(target);
                sig = JSON.stringify(snap.docs.map((d) => [d.id, coll(target.name)[d.id]]));
            }
            if (sig === last) return;
            last = sig;
            onNext(snap);
        } catch (err) {
            if (onError) onError(err); else console.error(err);
        }
    };
    subs.add(run);
    setTimeout(run, 0); // always async, like the real SDK
    return () => subs.delete(run);
}

// ---------- Auth ----------
const authObj = { currentUser: null, app: null };
const authSubs = new Set();

function userFromSession() {
    if (!state.session) return null;
    const acc = Object.values(state.accounts).find((a) => a.uid === state.session);
    return acc ? { uid: acc.uid, email: acc.email, displayName: null } : null;
}
function refreshAuth() {
    authObj.currentUser = userFromSession();
    authSubs.forEach((fn) => setTimeout(() => fn(authObj.currentUser), 0));
}

export function getAuth() {
    authObj.currentUser = userFromSession();
    return authObj;
}
export function onAuthStateChanged(_auth, cb) {
    authSubs.add(cb);
    setTimeout(() => cb(authObj.currentUser = userFromSession()), 0);
    return () => authSubs.delete(cb);
}
export async function signInWithEmailAndPassword(_auth, email, password) {
    const acc = state.accounts[String(email || '').trim().toLowerCase()];
    if (!acc || acc.password !== password) {
        throw new FirebaseError('auth/invalid-credential', 'Invalid email or password (demo mode).');
    }
    state.session = acc.uid;
    save();
    refreshAuth();
    return { user: userFromSession() };
}
export async function createUserWithEmailAndPassword(_auth, email, password) {
    const key = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+$/.test(key)) throw new FirebaseError('auth/invalid-email', 'Invalid email');
    if (state.accounts[key]) throw new FirebaseError('auth/email-already-in-use', 'Email already in use');
    if (!password || password.length < 6) throw new FirebaseError('auth/weak-password', 'Weak password');
    const uid = 'demo_u_' + newId();
    state.accounts[key] = { uid, email: key, password };
    state.session = uid;
    save();
    refreshAuth();
    return { user: userFromSession() };
}
export async function signOut() {
    state.session = null;
    save();
    refreshAuth();
}
export async function sendPasswordResetEmail(_auth, email) {
    const key = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+$/.test(key)) throw new FirebaseError('auth/invalid-email', 'Invalid email');
    // Demo: nothing is actually sent.
}

// ---------- Storage ----------
const fileUrls = new Map();
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120"><rect width="100%" height="100%" fill="#e2e8f0"/>' +
    '<text x="50%" y="50%" font-size="14" text-anchor="middle" fill="#64748b" font-family="sans-serif">demo upload</text></svg>');

export function getStorage() { return { type: 'demo-storage' }; }
export function ref(_storage, path) { return { path }; }
export async function uploadBytes(r, file) {
    let url = PLACEHOLDER;
    if (file && file.size <= 150000 && typeof FileReader !== 'undefined') {
        url = await new Promise((resolve) => {
            const fr = new FileReader();
            fr.onload = () => resolve(fr.result);
            fr.onerror = () => resolve(PLACEHOLDER);
            fr.readAsDataURL(file);
        });
    }
    fileUrls.set(r.path, url);
    return { ref: r };
}
export async function getDownloadURL(r) {
    return fileUrls.get(r.path) || PLACEHOLDER;
}

// ---------- simulated technician for customer requests ----------
// No real technician app writes to Firestore in this repo, so in demo mode a
// created request advances on its own: searching -> accepted -> on_the_way ->
// arrived -> in_progress -> completed (about 40 seconds in total).
const ORDER = ['searching', 'accepted', 'on_the_way', 'arrived', 'in_progress', 'completed'];
const STEPS = [['accepted', 6], ['on_the_way', 12], ['arrived', 24], ['in_progress', 30], ['completed', 40]];
const DEMO_COST = 250; // fake demo amount shown on the checkout screen

function simTick() {
    let changed = false;
    const reqs = coll('requests');
    for (const r of Object.values(reqs)) {
        if (r.isFakeData || !r.createdAt || !r.location || ORDER.indexOf(r.status) < 0 || r.status === 'completed') continue;
        const t = (Date.now() - r.createdAt.__ts) / 1000;
        let target = 'searching';
        for (const [s, sec] of STEPS) if (t >= sec) target = s;

        if (ORDER.indexOf(target) > ORDER.indexOf(r.status)) {
            r.status = target;
            changed = true;
            if (!r.technicianId) r.technicianId = 'demo_tech';
            if (target === 'completed') r.cost = DEMO_COST;
        }
        if (r.technicianId && ORDER.indexOf(r.status) >= 1) {
            const start = { lat: r.location.lat + 0.02, lng: r.location.lng + 0.02 };
            const p = r.status === 'on_the_way' ? Math.min(Math.max((t - 12) / 12, 0), 1)
                : ORDER.indexOf(r.status) > 2 ? 1 : 0;
            const next = {
                lat: +(start.lat + (r.location.lat - start.lat) * p).toFixed(5),
                lng: +(start.lng + (r.location.lng - start.lng) * p).toFixed(5)
            };
            if (!r.techLocation || r.techLocation.lat !== next.lat || r.techLocation.lng !== next.lng) {
                r.techLocation = next;
                changed = true;
            }
        }
    }
    if (changed) commit();
}
setInterval(simTick, 1000);

// ---------- demo banner ----------
function mountBanner() {
    if (document.getElementById('demo-mode-banner')) return;
    const el = document.createElement('div');
    el.id = 'demo-mode-banner';
    el.dir = 'rtl';
    el.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;' +
        'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:999px;padding:4px 14px;' +
        'font:700 12px/1.6 Cairo,Tahoma,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.15);white-space:nowrap;';
    el.innerHTML = 'وضع العرض التجريبي · بيانات محلية في متصفحك ' +
        '<a href="#" id="demo-reset-link" style="margin-inline-start:8px;text-decoration:underline;color:#b45309">إعادة ضبط</a>';
    document.body.appendChild(el);
    document.getElementById('demo-reset-link').addEventListener('click', (e) => {
        e.preventDefault();
        resetDemoData();
        const inSub = /\/(customer|technician|admin)\//.test(location.pathname);
        location.href = (inSub ? '../' : '') + 'index.html';
    });
}
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBanner);
    else mountBanner();
}

export const DEMO_ACCOUNTS = {
    customer: { email: 'customer@demo.test', password: DEMO_PASSWORD },
    technician: { email: 'tech@demo.test', password: DEMO_PASSWORD },
    admin: { email: 'admin@demo.test', password: DEMO_PASSWORD }
};

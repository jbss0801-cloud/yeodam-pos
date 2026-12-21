import { firebaseConfig, STAFF_EMAIL } from './config.js';

const V = '11.10.0';
const APP = `https://www.gstatic.com/firebasejs/${V}/firebase-app.js`;
const AUTH = `https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`;
const FS = `https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`;

const isConfigured = () => !!(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId);

/* 앱이 쓰는 최소 인터페이스: db.collection(n).orderBy(f,d).limit(n).onSnapshot(cb,err) / db.doc(path).set(d) / .delete() */

function cloudAdapter(F, fdb) {
  const q = (name, cons) => ({
    onSnapshot: (cb, err) => F.onSnapshot(F.query(F.collection(fdb, name), ...cons), cb, err),
    orderBy: (f, d) => q(name, [...cons, F.orderBy(f, d)]),
    limit: n => q(name, [...cons, F.limit(n)]),
  });
  return {
    collection: name => q(name, []),
    doc: path => {
      const r = F.doc(fdb, path);
      return { set: d => F.setDoc(r, d), delete: () => F.deleteDoc(r) };
    },
  };
}

function localAdapter() {
  const K = 'yd-pos-local-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (_) { return {}; } };
  let S = load();
  const subs = new Set();
  const clone = x => JSON.parse(JSON.stringify(x));
  const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (_) {} };
  const fire = () => subs.forEach(f => f());
  window.addEventListener('storage', e => { if (e.key === K) { S = load(); fire(); } });
  const q = (name, order, dir, max) => ({
    onSnapshot(cb) {
      const f = () => {
        let ids = Object.keys(S[name] || {});
        if (order) ids.sort((a, b) => (dir === 'desc' ? -1 : 1) * ((S[name][a][order] || 0) - (S[name][b][order] || 0)));
        if (max) ids = ids.slice(0, max);
        cb({ docs: ids.map(id => ({ id, data: () => clone(S[name][id]) })), metadata: { fromCache: false } });
      };
      subs.add(f); setTimeout(f, 0);
      return () => subs.delete(f);
    },
    orderBy: (f, d) => q(name, f, d, max),
    limit: n => q(name, order, dir, n),
  });
  return {
    collection: name => q(name),
    doc: path => {
      const [c, id] = path.split('/');
      return {
        set: async d => { (S[c] || (S[c] = {}))[id] = clone(d); save(); setTimeout(fire, 0); },
        delete: async () => { if (S[c]) delete S[c][id]; save(); setTimeout(fire, 0); },
      };
    },
  };
}

export async function openDb() {
  if (!isConfigured()) return { mode: 'local', db: localAdapter() };
  const [A, Au, F] = await Promise.all([import(APP), import(AUTH), import(FS)]);
  const app = A.initializeApp(firebaseConfig);
  const auth = Au.getAuth(app);
  let fdb;
  try {
    fdb = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch (_) {
    fdb = F.getFirestore(app);
  }
  return {
    mode: 'cloud',
    db: cloudAdapter(F, fdb),
    email: STAFF_EMAIL,
    onUser: cb => Au.onAuthStateChanged(auth, cb),
    login: pw => Au.signInWithEmailAndPassword(auth, STAFF_EMAIL, pw),
    logout: () => Au.signOut(auth),
  };
}

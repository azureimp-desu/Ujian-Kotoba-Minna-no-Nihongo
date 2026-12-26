import cfg from "./firebase-config.js";
const bar = document.getElementById("authbar");
const enabled = cfg && cfg.apiKey && !String(cfg.apiKey).startsWith("ISI");
let user = null, db = null, fs = null;
const KINDS = { kotoba: { p: "kotoba:bab", r: b => String(b) }, bunpou: { p: "bunpou:bab", r: b => "b" + b }, kanji: { p: "kanji:les", r: b => "k" + b }, kanjitulis: { p: "kanjitulis:les", r: b => "t" + b }, kanjiisi: { p: "kanjiisi:les", r: b => "i" + b }, dokkai: { p: "dokkai:lv", r: b => "d" + b } };
const readLocal = (k, b) => { try { return JSON.parse(localStorage.getItem(KINDS[k].p + b)); } catch (e) { return null; } };
const merge = (a, b) => {
  if (!a && !b) return null;
  if (!a) return b;
  if (!b) return a;
  const w = (b.t || 0) > (a.t || 0) ? b : a;
  const o = Object.assign({}, w);
  o.runs = Math.max(a.runs || 0, b.runs || 0);
  if (o.last === undefined) o.last = o.best || 0;
  return o;
};
window.kotobaSync = {
  push(b, kind = "kotoba") {
    if (!user || !db) return;
    const o = readLocal(kind, b);
    if (!o) return;
    fs.setDoc(fs.doc(db, "users", user.uid), { progress: { [KINDS[kind].r(b)]: o } }, { merge: true })
      .catch(e => { console.error(e); status("Gagal menyimpan ke akun. Coba lagi nanti."); });
  }
};
function status(t) { const s = document.getElementById("authstatus"); if (s) s.textContent = t; }
function draw(auth, api) {
  if (!bar) return;
  bar.innerHTML = "";
  const msg = document.createElement("span"); msg.id = "authstatus";
  const btn = document.createElement("button"); btn.className = "btn alt small";
  if (user) {
    msg.textContent = "Halo, " + (user.displayName || user.email) + ". Progres tersinkron.";
    btn.textContent = "Keluar"; btn.onclick = () => api.signOut(auth);
  } else {
    msg.textContent = "Login supaya progres tersimpan di semua perangkat.";
    btn.textContent = "Login dengan Google";
    btn.onclick = async () => {
      const p = new api.GoogleAuthProvider();
      try { await api.signInWithPopup(auth, p); }
      catch (e) {
        if (e.code === "auth/popup-blocked") api.signInWithRedirect(auth, p);
        else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") status("Login gagal: " + e.code);
      }
    };
  }
  bar.append(msg, btn);
}
async function sync() {
  const ref = fs.doc(db, "users", user.uid);
  const snap = await fs.getDoc(ref);
  const remote = (snap.exists() && snap.data().progress) || {};
  const merged = {};
  const IDS = Array.from({ length: 50 }, (_, i) => i + 1).concat(Array.from({ length: 10 }, (_, i) => "g" + (i + 1)));
  for (const k in KINDS) for (const b of IDS) {
    const rk = KINDS[k].r(b), m = merge(readLocal(k, b), remote[rk]);
    if (m) { merged[rk] = m; try { localStorage.setItem(KINDS[k].p + b, JSON.stringify(m)); } catch (e) {} }
  }
  await fs.setDoc(ref, { progress: merged }, { merge: true });
  dispatchEvent(new Event("kotoba-progress"));
}
async function init() {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  try {
    const [app, auth, store] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
    const a = app.initializeApp(cfg), au = auth.getAuth(a);
    db = store.getFirestore(a); fs = store;
    draw(au, auth);
    auth.onAuthStateChanged(au, async u => {
      user = u; draw(au, auth);
      if (u) { try { await sync(); } catch (e) { console.error(e); status("Gagal sinkron: " + (e.code || e.message)); } }
    });
  } catch (e) { console.error(e); if (bar) bar.textContent = "Fitur login tidak bisa dimuat."; }
}
if (enabled) init();

/* Paper Fight Bot — the whole signed-in side of the site.
   ---------------------------------------------------------------------------
   Loaded as a module on every page. It works out which page it is on and
   wires up only what that page needs.

   Accounts are email and password. Discord sign in would have needed
   Identity Platform, which is a paid tier, so it is not here.

   Being the owner is a field on your own user document, set by hand once in
   the Firestore console. See FIREBASE-SETUP.md. The rules stop anyone
   promoting themselves.
   --------------------------------------------------------------------------- */

import { auth, db } from "./firebase.js";
import { renderMarkdown } from "./md.js";
import { DEFAULT_FAQ, DEFAULT_WIKI } from "./defaults.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, sendPasswordResetEmail,
  GoogleAuthProvider, signInWithPopup
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import {
  doc, getDoc, setDoc, updateDoc, collection, addDoc, getDocs,
  query, where, orderBy, limit, onSnapshot, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

const HEAD_PX = 24;
const head = (name, px) => "https://mc-heads.net/avatar/" + encodeURIComponent(name) + "/" + px;
const headAlt = (name, px) => "https://minotar.net/helm/" + encodeURIComponent(name) + "/" + px + ".png";

const state = { user: null, profile: null, ready: false, unread: new Set() };

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const page = () => (location.pathname.split("/").pop() || "index.html").toLowerCase();

function isOwner() {
  return !!(state.profile && state.profile.role === "owner");
}

// 6.6.0: names only the site's owner may use (firestore.rules says the same,
// and refuses them whatever this page does)
const RESERVED_NAMES = ["funnyfam14", "staff", "admin", "administrator", "owner", "moderator", "mod",
  "fightbot", "fightmc", "paperfightbot", "support", "official"];
const reservedName = n => RESERVED_NAMES.includes(String(n || "").toLowerCase())
  && !(state.profile && state.profile.role === "owner");
const RESERVED_SAY = "That name is kept for the site's staff. Use your own Minecraft name.";

function displayName() {
  if (state.profile && state.profile.mcName) return state.profile.mcName;
  if (state.user) return state.user.email;
  return null;
}

/** The little spinning pixel sword, for anything that is still loading. */
function sword(big) {
  const s = document.createElement("span");
  s.className = "sword" + (big ? " big" : "");
  s.setAttribute("aria-hidden", "true");
  return s;
}

/** A "working on it" line: the sword, then what is being waited for. */
function loading(what) {
  const p = document.createElement("p");
  p.className = "loading";
  p.append(sword(), Object.assign(document.createElement("span"), { textContent: what }));
  return p;
}

function paintHead(img, name, px) {
  if (!img || !name) return;
  img.alt = name + "'s Minecraft head";
  img.style.display = "";
  img.onerror = () => {
    img.onerror = () => { img.onerror = null; img.style.display = "none"; };
    img.src = headAlt(name, px);
  };
  img.src = head(name, px);
}

function when(el, text, bad) {
  if (!el) return;
  el.textContent = text || "";
  el.style.color = bad ? "var(--ember)" : "var(--grass)";
  el.hidden = !text;
}

/** Firebase error codes are not for humans. */
function friendly(err) {
  const code = (err && err.code) || "";
  if (code.includes("email-already-in-use")) return "That email already has an account. Sign in instead.";
  if (code.includes("invalid-email")) return "That does not look like an email address.";
  if (code.includes("weak-password")) return "Password needs to be at least six characters.";
  if (code.includes("invalid-credential") || code.includes("wrong-password")
      || code.includes("user-not-found")) return "Email or password is wrong.";
  if (code.includes("too-many-requests")) return "Too many tries. Wait a minute and go again.";
  if (code.includes("network")) return "Could not reach the server. Check your connection.";
  if (code.includes("permission-denied")) return "You are not allowed to do that.";
  if (code.includes("popup-closed")) return "Sign in window closed before it finished.";
  if (code.includes("popup-blocked")) return "Your browser blocked the popup. Allow popups and try again.";
  if (code.includes("operation-not-allowed")) return "That sign in method is not switched on in Firebase yet.";
  if (code.includes("account-exists-with-different-credential")) {
    return "That email already has an account made a different way. Sign in with the other method.";
  }
  return (err && err.message) || "Something went wrong.";
}

const stamp = value => {
  if (!value) return "";
  const d = value.toDate ? value.toDate() : new Date(value);
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

// ------------------------------------------------- the red dot on Reports
// A report counts as new to you when the last thing that happened on it was
// not yours: a staff reply if you filed it, your reporter's reply (or a brand
// new report) if you are staff. What you have already read is remembered on
// your own user document, so the dot follows you between your phone and your
// computer instead of living in one browser.

const SEEN_CAP = 300;
let unreadStop = null;

function seenMap() {
  const s = state.profile && state.profile.seenReports;
  return (s && typeof s === "object") ? s : {};
}

/** Firestore timestamps, plain numbers and dates all come out as milliseconds. */
function msOf(t) {
  if (!t) return 0;
  if (typeof t === "number") return t;
  if (typeof t.seconds === "number") return t.seconds * 1000 + Math.round((t.nanoseconds || 0) / 1e6);
  if (t.toDate) return t.toDate().getTime();
  return 0;
}

/** When something last happened on a report. Reports filed before this
    existed only have updatedAt, so fall back through to createdAt. */
const touched = r => msOf(r.lastAt) || msOf(r.updatedAt) || msOf(r.createdAt);

function isNew(id, r) {
  const mine = r.uid === (state.user && state.user.uid);
  const staffSpoke = r.lastBy === "staff";
  // whoever spoke last does not need telling about it
  if (mine ? !staffSpoke : staffSpoke) return false;
  return touched(r) > (seenMap()[id] || 0);
}

function paintUnread() {
  const n = state.unread.size;
  const label = n > 9 ? "9+" : String(n);
  const owner = isOwner();

  for (const c of navCounts) {
    c.n.textContent = label;
    c.n.hidden = !n || c.owner !== owner;
  }
  if (approvalCount) { approvalCount.textContent = pending > 9 ? "9+" : String(pending); approvalCount.hidden = !pending; }
  // the dot on the button: reports waiting on you, and uploads waiting on the owner
  const all = n + (owner ? pending : 0);
  const dotOn = owner ? $(".dd-admin .bar-dot") : $(".dd-me .bar-dot");
  const dotOff = owner ? $(".dd-me .bar-dot") : $(".dd-admin .bar-dot");
  if (dotOff) dotOff.hidden = true;
  if (dotOn) {
    dotOn.textContent = all > 9 ? "9+" : String(all);
    dotOn.hidden = !all;
    dotOn.title = (n ? (n === 1 ? "1 report is waiting on you" : n + " reports are waiting on you") : "")
      + (owner && pending ? (n ? ", " : "") + (pending === 1 ? "1 upload to approve" : pending + " uploads to approve") : "");
  }

  // the matching "new" chips on the reports list, when that is the page
  $$(".rep[data-id]").forEach(row => {
    const chip = row.querySelector(".rep-new");
    if (chip) chip.style.display = state.unread.has(row.getAttribute("data-id")) ? "inline-block" : "none";
  });

  // and in the tab title, for anyone who leaves the site open
  const bare = document.title.replace(/^\(\d+\+?\)\s+/, "");
  document.title = all ? "(" + (all > 9 ? "9+" : all) + ") " + bare : bare;
}

/** Follow the reports that concern you, live. */
function watchUnread() {
  if (unreadStop) { unreadStop(); unreadStop = null; }
  state.unread = new Set();
  paintUnread();
  if (!state.user) return;

  const q = isOwner()
    ? query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(60))
    : query(collection(db, "reports"), where("uid", "==", state.user.uid), limit(60));

  // live, so the dot turns up while the page is open, and clears itself when
  // the same person reads the report in another tab
  unreadStop = onSnapshot(q, snap => {
    const fresh = new Set();
    snap.forEach(d => { if (isNew(d.id, d.data())) fresh.add(d.id); });
    state.unread = fresh;
    paintUnread();
  }, () => { /* offline, or no reports to list: no dot, and no noise about it */ });
}

/** Remember that a report has been read. at is when it was last touched. */
async function markRead(id, at) {
  if (!state.user || !id) return;
  const was = seenMap();
  const now = at || Date.now();
  if ((was[id] || 0) >= now) return;

  const seen = Object.assign({}, was, { [id]: now });
  let pruned = false;
  const keys = Object.keys(seen);
  if (keys.length > SEEN_CAP) {
    pruned = true;
    keys.sort((a, b) => seen[a] - seen[b])
        .slice(0, keys.length - SEEN_CAP)
        .forEach(k => { delete seen[k]; });
  }

  if (state.profile) state.profile.seenReports = seen;
  state.unread.delete(id);
  paintUnread();

  try {
    const ref = doc(db, "users", state.user.uid);
    if (pruned) await updateDoc(ref, { seenReports: seen });
    else await setDoc(ref, { seenReports: { [id]: now } }, { merge: true });
  } catch (e) { /* the dot is a nicety, not worth interrupting anyone over */ }
}

/** What to stamp on a report when you act on it, so the other side gets a dot. */
const touch = () => ({
  lastAt: serverTimestamp(),
  lastBy: isOwner() ? "staff" : "reporter",
  updatedAt: serverTimestamp()
});

// --------------------------------------------------------------- the nav
// Two drop-downs at the end of the bar (site.js opens and closes them):
//   Admin - only for the owner: Reports, Approvals, Edit pages
//   you   - "Sign in" (create an account, log in, or Google, right there in the
//           drop-down), or once you are in, your head and name: your account,
//           your reports, your uploads, sign out.

const ICON = {
  shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.7"/>',
  pencil: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z"/><path d="M14 7l3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  inbox: '<path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h4.5l1 2.5h5l1-2.5H20"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  out: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
  plus: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6 1.3 0 2.5.3 3.6.8M19 15v6M16 18h6"/>'
};
const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>";
const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true" style="width:20px;height:20px"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

const el = (tag, props, ...kids) => {
  const e = Object.assign(document.createElement(tag), props || {});
  kids.forEach(k => k != null && e.append(k));
  return e;
};
const html = (tag, props, inner) => { const e = el(tag, props); e.innerHTML = inner; return e; };
const barChanged = () => dispatchEvent(new Event("pfb:bar"));

let navCounts = [];       // the little numbers: how many reports are waiting on you
let approvalCount = null; // and, for the owner, how many uploads wait to be approved
let pending = 0;
let pendingStop = null;

function mountNav() {
  const tools = $(".bar .bar-tools");
  if (!tools || tools.querySelector(".dd")) return;

  // ---- Admin
  const admin = el("div", { className: "dd dd-admin", hidden: true });
  const adminBtn = html("button", { type: "button", className: "dd-btn plain" },
    svg("shield").replace("<svg", '<svg class="ico"') + '<span class="lbl">Admin</span><span class="bar-dot" hidden></span><span class="chev"></span>');
  adminBtn.setAttribute("aria-haspopup", "true"); adminBtn.setAttribute("aria-expanded", "false");
  const adminPanel = el("div", { className: "dd-panel" });
  const repN = el("span", { className: "n", hidden: true });
  const appN = el("span", { className: "n", hidden: true });
  const item = (href, icon, label, n) => {
    const a = html("a", { className: "dd-item", href }, svg(icon) + "<span>" + label + "</span>");
    if (n) a.append(n);
    return a;
  };
  adminPanel.append(el("p", { className: "dd-title", textContent: "Admin" }),
    item("reports.html", "flag", "Reports", repN),
    item("approvals.html", "check", "Approvals", appN),
    item("admin.html", "pencil", "Edit pages"));
  admin.append(adminBtn, adminPanel);

  // ---- you
  const me = el("div", { className: "dd dd-me" });
  const meBtn = el("button", { type: "button", className: "dd-btn auth loading" });
  meBtn.setAttribute("aria-haspopup", "true"); meBtn.setAttribute("aria-expanded", "false");
  const mePanel = el("div", { className: "dd-panel" });
  me.append(meBtn, mePanel);
  tools.append(admin, me);

  const myN = el("span", { className: "n", hidden: true });
  navCounts = [{ n: repN, owner: true }, { n: myN, owner: false }];
  approvalCount = appN;

  // anything that needs you signed in can ask for the drop-down: pfb:signin
  addEventListener("pfb:signin", e => {
    if (state.user) return;
    const step = (e.detail && e.detail.step) || "menu";
    // after the click that asked has finished, or its "click outside" closes it again
    setTimeout(() => {
      signInStep(mePanel, step);
      bar && bar.closeAll();
      me.classList.add("open");
      meBtn.setAttribute("aria-expanded", "true");
      scrollTo({ top: 0, behavior: "smooth" });
    }, 0);
  });

  refresh.push(() => {
    // Until Firebase has said who you are, a spinning sword rather than
    // "Sign in" and then your name popping in over it.
    if (!state.ready) {
      admin.hidden = true;
      meBtn.className = "dd-btn auth loading";
      meBtn.replaceChildren(sword(), el("span", { className: "who", textContent: "Loading" }));
      barChanged();
      return;
    }
    admin.hidden = !isOwner();
    if (!state.user) {
      meBtn.className = "dd-btn plain";
      meBtn.innerHTML = '<span class="who">Sign in</span><span class="chev"></span>';
      if (!mePanel.dataset.step || mePanel.dataset.step === "signed-in") signInStep(mePanel, "menu");
      barChanged();
      return;
    }
    meBtn.className = "dd-btn";
    meBtn.replaceChildren();
    const mc = state.profile && state.profile.mcName;
    if (mc) {
      const img = el("img", { width: HEAD_PX, height: HEAD_PX, alt: "" });
      paintHead(img, mc, 64);
      meBtn.append(img);
    } else {
      meBtn.insertAdjacentHTML("beforeend", svg("user").replace("<svg", '<svg class="ico"'));
    }
    meBtn.append(el("span", { className: "who", textContent: displayName() }),
      el("span", { className: "bar-dot", hidden: true }), el("span", { className: "chev" }));

    // the panel: who you are, then where to go
    mePanel.dataset.step = "signed-in";
    const head = el("div", { className: "dd-head" });
    if (mc) { const img = el("img", { width: 40, height: 40, alt: "" }); paintHead(img, mc, 80); head.append(img); }
    head.append(el("div", {}, el("b", { textContent: mc || "Signed in" }),
      el("small", { textContent: (state.user && state.user.email) || "" })));
    const out = html("button", { type: "button", className: "dd-item" }, svg("out") + "<span>Sign out</span>");
    out.addEventListener("click", () => signOut(auth));
    // (replaceChildren writes a null out as the word "null" - so none goes in)
    mePanel.replaceChildren(...[head,
      item("account.html", "user", "Your account"),
      isOwner() ? null : item("reports.html", "inbox", "Your reports", myN),
      item("extensions.html#mine", "upload", "Your uploads"),
      el("div", { className: "dd-sep" }), out].filter(Boolean));
    if (!mePanel.firstChild) return;
    paintUnread();   // in case the count arrived before the nav existed
    barChanged();
  });
}

/** The signed-out drop-down: three ways in, each a step of its own. */
function signInStep(panel, step) {
  panel.dataset.step = step;
  const note = el("p", { className: "dd-note", hidden: true });
  const say = (text, bad) => { note.textContent = text || ""; note.className = "dd-note " + (bad ? "bad" : "good"); note.hidden = !text; };
  const back = () => { const b = el("button", { type: "button", className: "dd-link", textContent: "Back" }); b.addEventListener("click", () => signInStep(panel, "menu")); return b; };
  const field = (label, type, id, auto) => {
    const i = el("input", { type, id, autocomplete: auto || "off", required: type !== "text" });
    if (type === "email") i.inputMode = "email";
    return [el("label", { htmlFor: id }, label, i), i];
  };
  const busy = (b, on, text) => { b.disabled = on; if (text) b.querySelector("span").textContent = text; };
  const done = () => { bar && bar.closeAll(); };

  const google = html("button", { type: "button", className: "dd-item google" }, GOOGLE_G + "<span>Log in with Google</span>");
  google.addEventListener("click", async () => {
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      await ensureProfile(cred.user);
      done();
    } catch (e) { say(friendly(e), true); }
  });

  let body;
  if (step === "login") {
    const [lE, email] = field("Email", "email", "ddEmail", "email");
    const [lP, pass] = field("Password", "password", "ddPass", "current-password");
    const go = html("button", { type: "submit", className: "dd-item main" }, "<span>Log in</span>");
    const reset = el("button", { type: "button", className: "dd-link", textContent: "Forgot your password?" });
    const form = el("form", { className: "dd-form" }, lE, lP, go, note, el("div", { className: "row" }, back(), reset));
    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      busy(go, true, "Logging in");
      try { await signInWithEmailAndPassword(auth, email.value.trim(), pass.value); done(); }
      catch (e) { say(friendly(e), true); }
      busy(go, false, "Log in");
    });
    reset.addEventListener("click", async () => {
      if (!email.value.trim()) return say("Put your email in first.", true);
      try { await sendPasswordResetEmail(auth, email.value.trim()); say("Reset email sent. Check your inbox."); }
      catch (e) { say(friendly(e), true); }
    });
    body = [el("p", { className: "dd-title", textContent: "Log in" }), form];
  } else if (step === "register") {
    const [lU, user] = field("Minecraft name (you can add it later)", "text", "ddMc", "username");
    const [lE, email] = field("Email", "email", "ddREmail", "email");
    const [lP, pass] = field("Password (six or more characters)", "password", "ddRPass", "new-password");
    const go = html("button", { type: "submit", className: "dd-item main" }, "<span>Create account</span>");
    const form = el("form", { className: "dd-form" }, lU, lE, lP, go, note, el("div", { className: "row" }, back()));
    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const mc = user.value.trim();
      if (mc && !/^[A-Za-z0-9_]{3,16}$/.test(mc)) return say("Minecraft name is three to sixteen letters, numbers or underscores.", true);
      if (reservedName(mc)) return say(RESERVED_SAY, true);
      busy(go, true, "Creating your account");
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.value.trim(), pass.value);
        await setDoc(doc(db, "users", cred.user.uid), { email: cred.user.email, mcName: mc, role: "user", createdAt: serverTimestamp() });
        if (state.profile) state.profile.mcName = mc;
        done();
      } catch (e) { say(friendly(e), true); }
      busy(go, false, "Create account");
    });
    body = [el("p", { className: "dd-title", textContent: "Create an account" }), form];
  } else {
    const login = html("button", { type: "button", className: "dd-item main" }, "<span>Log in</span>");
    login.addEventListener("click", () => signInStep(panel, "login"));
    const reg = html("button", { type: "button", className: "dd-item" }, svg("plus") + "<span>Create account</span>");
    reg.addEventListener("click", () => signInStep(panel, "register"));
    body = [el("p", { className: "dd-title", textContent: "Sign in" }),
      el("p", { className: "dd-note", style: "color:var(--text-3);padding:0 8px 8px", textContent: "For reports, and for sharing skins and configs on Extensions." }),
      login, reg, google, note];
  }
  const wrap = el("div", { className: "dd-step" }, ...body);
  panel.replaceChildren(wrap);
  if (step !== "menu") { const f = wrap.querySelector("input"); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); }
}

/** For the owner: uploads that are waiting to be approved, followed live. */
function watchApprovals() {
  if (pendingStop) { pendingStop(); pendingStop = null; }
  pending = 0;
  paintUnread();
  if (!isOwner()) return;
  pendingStop = onSnapshot(query(collection(db, "projects"), where("status", "==", "pending")), snap => {
    pending = snap.size;
    paintUnread();
  }, () => {});
}

const refresh = [];
const rerender = () => {
  refresh.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  // for the other scripts on the page (Extensions): who is signed in, now
  window.pfbAuth = { ready: state.ready, user: state.user, profile: state.profile, owner: isOwner(),
    name: (state.profile && state.profile.mcName) || "" };
  dispatchEvent(new CustomEvent("pfb:auth", { detail: window.pfbAuth }));
};

// ----------------------------------------------------------- account page

function mountAccount() {
  const why = $("[data-why]");
  const next = new URLSearchParams(location.search).get("next");
  if (why && next) {
    why.textContent = "Sign in and you will be taken on to " + next + ".";
    why.hidden = false;
  }

  const go = () => {
    if (next && /^[a-z0-9._-]+\.html$/i.test(next)) location.href = next;
  };

  // two panels: signing in, and making an account. Swapping between them
  // never asks for anything you have not been shown a box for.
  const signInPanel = $("#signInPanel");
  const registerPanel = $("#registerPanel");
  const show = which => {
    if (signInPanel) signInPanel.hidden = which !== "signin";
    if (registerPanel) registerPanel.hidden = which !== "register";
  };
  $("#showRegister") && $("#showRegister").addEventListener("click", () => show("register"));
  $("#showSignIn") && $("#showSignIn").addEventListener("click", () => show("signin"));

  const note = $("#authNote"), regNote = $("#regNote");

  // ---- google
  const google = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      await ensureProfile(cred.user);
      when(note, ""); when(regNote, "");
      go();
    } catch (e) { when(note, friendly(e), true); when(regNote, friendly(e), true); }
  };
  $$("[data-google]").forEach(b => b.addEventListener("click", google));

  // ---- email in
  const email = $("#email"), pass = $("#password");
  const onSignIn = async () => {
    try {
      await signInWithEmailAndPassword(auth, email.value.trim(), pass.value);
      when(note, "");
      go();
    } catch (e) { when(note, friendly(e), true); }
  };
  $("#signIn") && $("#signIn").addEventListener("click", onSignIn);
  pass && pass.addEventListener("keydown", e => { if (e.key === "Enter") onSignIn(); });

  $("#reset") && $("#reset").addEventListener("click", async () => {
    if (!email.value.trim()) return when(note, "Put your email in first.", true);
    try {
      await sendPasswordResetEmail(auth, email.value.trim());
      when(note, "Reset email sent. Check your inbox.");
    } catch (e) { when(note, friendly(e), true); }
  });

  // ---- register
  const rUser = $("#regUser"), rEmail = $("#regEmail"), rPass = $("#regPassword");
  $("#createAccount") && $("#createAccount").addEventListener("click", async () => {
    const mc = (rUser.value || "").trim();
    if (mc && !/^[A-Za-z0-9_]{3,16}$/.test(mc)) {
      return when(regNote, "Minecraft name is three to sixteen letters, numbers or underscores.", true);
    }
    if (reservedName(mc)) return when(regNote, RESERVED_SAY, true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, rEmail.value.trim(), rPass.value);
      await setDoc(doc(db, "users", cred.user.uid), {
        email: cred.user.email, mcName: mc, role: "user", createdAt: serverTimestamp()
      });
      when(regNote, "");
      go();
    } catch (e) { when(regNote, friendly(e), true); }
  });
  rPass && rPass.addEventListener("keydown", e => {
    if (e.key === "Enter") $("#createAccount").click();
  });

  $$("[data-signout]").forEach(b => b.addEventListener("click", () => signOut(auth)));

  // ---- minecraft name, once signed in
  const mcInput = $("#mcname"), mcNote = $("#mcNote");
  $("#saveMc") && $("#saveMc").addEventListener("click", async () => {
    const value = (mcInput.value || "").trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(value)) {
      return when(mcNote, "Three to sixteen letters, numbers or underscores.", true);
    }
    if (reservedName(value)) return when(mcNote, RESERVED_SAY, true);
    try {
      await updateDoc(doc(db, "users", state.user.uid), { mcName: value });
      state.profile.mcName = value;
      when(mcNote, "Saved.");
      rerender();
    } catch (e) { when(mcNote, friendly(e), true); }
  });

  refresh.push(() => {
    const out = $("[data-signed-out]"), inn = $("[data-signed-in]");
    if (out) out.hidden = !!state.user;
    if (inn) inn.hidden = !state.user;
    if (!state.user) { show("signin"); return; }

    const nameEl = $("[data-user-name]");
    if (nameEl) nameEl.textContent = displayName() || "there";
    const roleEl = $("[data-user-role]");
    if (roleEl) roleEl.textContent = isOwner() ? "Owner" : "Player";

    const card = $("[data-mc-card]");
    const mc = state.profile && state.profile.mcName;
    if (card) card.hidden = !mc;
    if (mc) {
      paintHead($("[data-mc-head]"), mc, 128);
      const n = $("[data-mc-name]");
      if (n) n.textContent = mc;
      if (mcInput && !mcInput.value) mcInput.value = mc;
    }
    const nudge = $("[data-name-nudge]");
    if (nudge) nudge.hidden = !!mc;
  });
}

/** Google gives us no Minecraft name, so make the record if it is missing. */
async function ensureProfile(user) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    email: user.email || "", mcName: "", role: "user", createdAt: serverTimestamp()
  });
}

// ------------------------------------------------------------ report form

const FIELDS = ["mcname", "pluginver", "server", "what", "steps", "console", "plugins", "logs"];

/* Debug logs go in the Firestore document as text rather than into Storage,
   which would need a billing account. A document can hold 1MB, so the log is
   capped well under that to leave room for everything else. */
const LOG_CAP = 150000;
/** Of a log too long to keep whole: this much of its start (versions, plugins, config) is kept, and the end. */
const LOG_HEAD = 30000;
const keepOf = text => text.length <= LOG_CAP ? text
  : text.slice(0, LOG_HEAD) + "\n\n[... " + Math.round((text.length - LOG_CAP) / 1000) + "KB from the middle left out ...]\n\n" + text.slice(-(LOG_CAP - LOG_HEAD - 80));

/**
 * What a FightBot debug log says about the server it came from:
 * { fb: "6.4.12", server: "Paper 26.3", plugins: ["FightBot 6.4.12", ...] or null, pluginsHidden }.
 * Read from the first part of the log, where /fb debug on writes how the server stands.
 */
function readDebugLog(text) {
  const out = { fb: "", server: "", plugins: null, pluginsHidden: false };
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n").slice(0, 2500);
  if (!lines.some(l => /^# FightBot debug log/.test(l) || /^== FightBot ==/.test(l))) return out;
  let section = "";
  for (const raw of lines) {
    const l = raw.trimEnd();
    const sec = l.match(/^== (.+?) ==$/);
    if (sec) {
      if (section === "Plugins" && out.plugins) break;     // read once - the end of the log repeats it
      section = sec[1];
      if (section === "Plugins") out.plugins = [];
      continue;
    }
    if (/^Left out \(debug\.include/.test(l) && /plugins/.test(l)) out.pluginsHidden = true;
    if (section === "FightBot" && !out.fb) {
      const m = l.match(/^Version: ([0-9][\w.\-]*)/);
      if (m) out.fb = m[1];
    } else if (section === "Server" && !out.server) {
      // "Software: Paper 26.3-262-827eeeb (MC: 26.3)" -> "Paper 26.3"
      const m = l.match(/^Software: (\S+) (.*)$/);
      if (m) {
        const mc = m[2].match(/\(MC: ([^)]+)\)/);
        out.server = (m[1] + " " + (mc ? mc[1] : m[2].split(" ")[0])).slice(0, 60);
      }
    } else if (section === "Plugins") {
      const m = l.match(/^\s{2}(\(off\) )?(\S.*)$/);
      if (m && out.plugins.length < 300) out.plugins.push((m[1] ? "(off) " : "") + m[2].slice(0, 80));
    }
  }
  if (out.plugins && !out.plugins.length) out.plugins = null;
  return out;
}

const NEEDS = {
  logs:    "a debug log",
  steps:   "steps to reproduce it",
  plugins: "your plugin list",
  versions:"your server and FightBot versions"
};
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };

function mountReportForm() {
  const status = $("#status");

  refresh.push(() => {
    if (state.ready && !state.user) {
      location.replace("account.html?next=report.html");
      return;
    }
    const mc = state.profile && state.profile.mcName;
    const nameEl = document.getElementById("mcname");
    if (nameEl && !nameEl.value && mc) nameEl.value = mc;
    const ver = document.getElementById("pluginver");
    if (ver && !ver.value && typeof CONFIG !== "undefined") { ver.value = CONFIG.version || ""; ver.dataset.auto = "1"; }
  });

  // 6.4.12: the debug log first - it fills in the versions and plugins
  const filled = $("#logFilled");
  const fillFrom = text => {
    const got = readDebugLog(text);
    const said = [];
    // a field is filled if it's empty, or was filled in for you before
    const put = (id, v) => {
      const e = document.getElementById(id);
      if (!e || !v) return false;
      if (e.value && !e.dataset.auto) return false;
      e.value = v; e.dataset.auto = "1";
      return true;
    };
    if (put("pluginver", got.fb)) said.push("FightBot " + got.fb);
    if (put("server", got.server)) said.push(got.server);
    if (got.plugins && put("plugins", got.plugins.join("\n"))) said.push(got.plugins.length === 1 ? "1 plugin" : got.plugins.length + " plugins");
    if (filled) {
      filled.hidden = false;
      filled.textContent = got.fb || got.server
        ? (said.length ? "Filled in from the log: " + said.join(", ") + "." : "Read the log - what it says is already filled in.")
          + (got.pluginsHidden ? " Its plugin list was left out (debug.include.plugins)." : "")
        : "That doesn't look like a FightBot debug log, so nothing was filled in. It's still sent with your report.";
    }
  };
  ["pluginver", "server", "plugins"].forEach(id => {
    const e = document.getElementById(id);
    if (e) e.addEventListener("input", () => { delete e.dataset.auto; });   // typed by hand: yours, left alone
  });
  const logBox = document.getElementById("logs");
  if (logBox) {
    let t = 0;
    logBox.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => logBox.value.trim() && fillFrom(logBox.value), 400); });
  }
  // 6.5.2: "Report a bug" on a log in the web editor - it left the log in this browser
  try {
    const kept = JSON.parse(localStorage.getItem("fightbot.reportLog") || "null");
    if (kept && kept.text && Date.now() - kept.at < 30 * 60 * 1000) {
      fillFrom(kept.text);
      const box = document.getElementById("logs");
      if (box) box.value = keepOf(kept.text);
      when(status, "Attached " + kept.file + " from the web editor.");
      if (state.user) localStorage.removeItem("fightbot.reportLog");   // (kept through signing in, if it sends you there)
    } else if (kept) {
      localStorage.removeItem("fightbot.reportLog");
    }
  } catch (e) { /* no storage here: pick the file instead */ }
  const fileInput = $("#logFile");
  if (fileInput) {
    fileInput.addEventListener("change", async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        fillFrom(text);            // read from the whole file, before any of it is cut
        const box = document.getElementById("logs");
        box.value = keepOf(text);
        when(status, text.length > LOG_CAP
          ? "The log is long, so its start and its last " + Math.round((LOG_CAP - LOG_HEAD) / 1000) + "KB were kept. That's where the useful parts are."
          : "Loaded " + f.name + ".");
      } catch (e) {
        when(status, "Could not read that file.", true);
      }
    });
  }

  $("#sendReport") && $("#sendReport").addEventListener("click", async () => {
    const gaps = [];
    if (!val("mcname")) gaps.push("your Minecraft name");
    if (!val("pluginver")) gaps.push("the plugin version");
    if (!val("server")) gaps.push("your server software and version");
    if (val("what").length < 15) gaps.push("a bit more detail on what went wrong");
    if (gaps.length) return when(status, "Still need " + gaps.join(", ") + ".", true);

    try {
      const payload = {
        uid: state.user.uid, status: "open", needs: [],
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        lastAt: serverTimestamp(), lastBy: "reporter"   // so staff see a dot
      };
      FIELDS.forEach(f => payload[f] = f === "logs" ? keepOf(val(f)) : val(f).slice(0, 20000));
      const ref = await addDoc(collection(db, "reports"), payload);
      try { localStorage.removeItem("fightbot.reportLog"); } catch (e) { /* fine */ }
      location.href = "reports.html?id=" + ref.id;
    } catch (e) {
      when(status, friendly(e), true);
    }
  });
}

// ---------------------------------------------------------- reports pages

async function loadReports() {
  const list = $("#reportList");
  if (!list) return;
  list.replaceChildren(loading("Fetching your reports"));

  try {
    const q = isOwner()
      ? query(collection(db, "reports"), orderBy("createdAt", "desc"))
      : query(collection(db, "reports"), where("uid", "==", state.user.uid));

    const snap = await getDocs(q);
    const rows = [];
    snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
    rows.sort((a, b) => (b.createdAt && b.createdAt.seconds || 0) - (a.createdAt && a.createdAt.seconds || 0));

    if (!rows.length) {
      list.innerHTML = '<p class="lede">No reports yet. '
        + '<a href="report.html" style="color:var(--iron)">File one</a>.</p>';
      return;
    }

    list.innerHTML = rows.map(r => `
      <a class="rep" data-id="${esc(r.id)}" href="reports.html?id=${encodeURIComponent(r.id)}">
        <span class="rep-top">
          <span class="rep-status ${statusOf(r)}">${statusOf(r).replace("-", " ")}</span>
          <span class="rep-new" style="display:none">new</span>
        </span>
        <span class="rep-what">${esc((r.what || "").slice(0, 90))}</span>
        <span class="rep-meta">${esc(r.mcname || "someone")} &middot; ${esc(r.pluginver || "?")} &middot; ${stamp(r.createdAt)}</span>
      </a>`).join("");
    paintUnread();   // light up the ones waiting on you
  } catch (e) {
    list.innerHTML = `<p class="lede" style="color:var(--ember)">${friendly(e)}</p>`;
  }
}

// Everything a reporter typed is escaped before it goes into the page: it's
// shown to staff, and HTML in it must never run in their browser.
const esc = s => String(s || "").replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));
const lines = s => esc(s).replace(/\n/g, "<br>");
const STATUSES = ["open", "answered", "needs-info", "in-progress", "fixed", "closed", "wont-fix"];
const statusOf = r => STATUSES.includes(r.status) ? r.status : "open";

async function loadThread(id) {
  const wrap = $("#thread");
  if (!wrap) return;
  wrap.replaceChildren(loading("Opening the report"));

  try {
    const snap = await getDoc(doc(db, "reports", id));
    if (!snap.exists()) { wrap.innerHTML = '<p class="lede">That report does not exist.</p>'; return; }
    const r = snap.data();

    const msgs = [];
    const m = await getDocs(query(collection(db, "reports", id, "messages"), orderBy("createdAt", "asc")));
    m.forEach(d => msgs.push(d.data()));

    markRead(id, touched(r));   // reading it is what clears the dot

    wrap.innerHTML = `
      <div class="rep-head">
        <span class="rep-status ${statusOf(r)}">${statusOf(r).replace("-", " ")}</span>
        <div class="rep-meta">${esc(r.mcname || "someone")} &middot; ${esc(r.pluginver || "?")} on ${esc(r.server || "?")} &middot; ${stamp(r.createdAt)}</div>
      </div>
      <h2>What went wrong</h2>
      <p>${lines(r.what)}</p>
      ${r.steps ? `<h2>Steps to reproduce</h2><p>${lines(r.steps)}</p>` : ""}
      ${r.console ? `<h2>Console output</h2><pre>${esc(r.console)}</pre>` : ""}
      ${r.plugins ? `<h2>Plugins</h2><pre>${esc(r.plugins)}</pre>` : ""}
      ${r.logs ? `<details class="port"><summary>Debug log (${Math.round(r.logs.length / 1000)}KB)</summary>
        <div class="port-body"><pre style="max-height:420px;overflow:auto">${esc(r.logs)}</pre></div></details>` : ""}
      ${Array.isArray(r.needs) && r.needs.length ? `<div class="note gold"><b>Waiting on you.</b> Staff asked for ${
        r.needs.map(n => NEEDS[n] || esc(n)).join(", ")}.</div>` : ""}
      <h2>Replies</h2>
      <div class="msgs">${msgs.length ? msgs.map(x => `
        <div class="msg ${x.isStaff ? "staff" : ""}">
          <div class="msg-who">${esc(x.name || "someone")}${x.isStaff ? ' <span class="badge">staff</span>' : ""} <span class="msg-when">${stamp(x.createdAt)}</span></div>
          <div class="msg-body">${lines(x.body)}</div>
        </div>`).join("") : '<p class="lede">No replies yet.</p>'}</div>`;

    const box = $("#replyBox");
    if (box) box.hidden = false;
    const owner = isOwner();
    const tools = $("#ownerTools");
    if (tools) tools.hidden = !owner;

    // staff asked for something, and this is the person who can supply it
    const supply = $("#supplyPanel");
    const mine = r.uid === state.user.uid;
    const wanted = Array.isArray(r.needs) ? r.needs : [];
    if (supply) {
      supply.hidden = !(mine && wanted.length);
      Object.keys(NEEDS).forEach(k => {
        const row = supply.querySelector('[data-need="' + k + '"]');
        if (row) row.hidden = wanted.indexOf(k) < 0;
      });
      const pre = supply.querySelector("#supplyLogs");
      if (pre && !pre.value && r.logs) pre.value = r.logs;
      const pl = supply.querySelector("#supplyPlugins");
      if (pl && !pl.value && r.plugins) pl.value = r.plugins;
      const st = supply.querySelector("#supplySteps");
      if (st && !st.value && r.steps) st.value = r.steps;
      const vs = supply.querySelector("#supplyVersions");
      if (vs && !vs.value) vs.value = [r.pluginver, r.server].filter(Boolean).join(" on ");
    }
  } catch (e) {
    wrap.innerHTML = `<p class="lede" style="color:var(--ember)">${friendly(e)}</p>`;
  }
}

function mountReports() {
  const id = new URLSearchParams(location.search).get("id");

  $("#sendReply") && $("#sendReply").addEventListener("click", async () => {
    const body = ($("#replyText").value || "").trim();
    const note = $("#replyNote");
    if (body.length < 2) return when(note, "Write something first.", true);
    try {
      await addDoc(collection(db, "reports", id, "messages"), {
        uid: state.user.uid,
        name: displayName() || "someone",
        body,
        isStaff: isOwner(),
        createdAt: serverTimestamp()
      });
      // tell the report who spoke last, so the other side gets the red dot
      await updateDoc(doc(db, "reports", id),
        isOwner() ? Object.assign({ status: "answered" }, touch()) : touch());
      $("#replyText").value = "";
      when(note, "");
      loadThread(id);
    } catch (e) { when(note, friendly(e), true); }
  });

  // staff asking for more. Sets what is wanted on the report and says so in
  // the thread, so the reporter sees it both places.
  $("#requestInfo") && $("#requestInfo").addEventListener("click", async () => {
    const wanted = $$("[data-want]:checked").map(c => c.getAttribute("data-want"));
    const note = $("#replyNote");
    if (!wanted.length) return when(note, "Tick what you need first.", true);
    const extra = ($("#requestWhy") && $("#requestWhy").value || "").trim();
    try {
      await updateDoc(doc(db, "reports", id),
        Object.assign({ needs: wanted, status: "needs-info" }, touch()));
      await addDoc(collection(db, "reports", id, "messages"), {
        uid: state.user.uid,
        name: displayName() || "staff",
        body: "Could you send " + wanted.map(w => NEEDS[w] || w).join(", ") + "?"
              + (extra ? "\n\n" + extra : ""),
        isStaff: true,
        createdAt: serverTimestamp()
      });
      $$("[data-want]").forEach(c => { c.checked = false; });
      if ($("#requestWhy")) $("#requestWhy").value = "";
      when(note, "Asked for it.");
      loadThread(id);
    } catch (e) { when(note, friendly(e), true); }
  });

  // the reporter sending back whatever was asked for
  $("#sendInfo") && $("#sendInfo").addEventListener("click", async () => {
    const note = $("#supplyNote");
    const patch = Object.assign({ needs: [], status: "open" }, touch());
    const given = [];

    const logs = $("#supplyLogs") && $("#supplyLogs").value.trim();
    const plugins = $("#supplyPlugins") && $("#supplyPlugins").value.trim();
    const steps = $("#supplySteps") && $("#supplySteps").value.trim();
    const versions = $("#supplyVersions") && $("#supplyVersions").value.trim();

    if (logs) { patch.logs = logs.slice(0, LOG_CAP); given.push("a debug log"); }
    if (plugins) { patch.plugins = plugins.slice(0, 20000); given.push("my plugin list"); }
    if (steps) { patch.steps = steps.slice(0, 20000); given.push("steps to reproduce"); }
    if (versions) { patch.server = versions.slice(0, 500); given.push("versions"); }

    if (!given.length) return when(note, "Fill in at least one of the boxes.", true);

    try {
      await updateDoc(doc(db, "reports", id), patch);
      await addDoc(collection(db, "reports", id, "messages"), {
        uid: state.user.uid,
        name: displayName() || "someone",
        body: "Sent " + given.join(", ") + ".",
        isStaff: false,
        createdAt: serverTimestamp()
      });
      when(note, "Sent, thanks.");
      loadThread(id);
    } catch (e) { when(note, friendly(e), true); }
  });

  const supplyFile = $("#supplyLogFile");
  if (supplyFile) {
    supplyFile.addEventListener("change", async () => {
      const f = supplyFile.files && supplyFile.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        $("#supplyLogs").value = text.length > LOG_CAP ? text.slice(-LOG_CAP) : text;
        when($("#supplyNote"), "Loaded " + f.name + ".");
      } catch (e) { when($("#supplyNote"), "Could not read that file.", true); }
    });
  }

  $$("[data-set-status]").forEach(btn => btn.addEventListener("click", async () => {
    try {
      await updateDoc(doc(db, "reports", id),
        Object.assign({ status: btn.getAttribute("data-set-status") }, touch()));
      loadThread(id);
    } catch (e) { when($("#replyNote"), friendly(e), true); }
  }));

  refresh.push(() => {
    if (state.ready && !state.user) {
      location.replace("account.html?next=reports.html");
      return;
    }
    if (!state.user) return;
    const listWrap = $("#listWrap"), threadWrap = $("#threadWrap");
    if (id) {
      if (listWrap) listWrap.hidden = true;
      if (threadWrap) threadWrap.hidden = false;
      loadThread(id);
    } else {
      if (threadWrap) threadWrap.hidden = true;
      if (listWrap) listWrap.hidden = false;
      const heading = $("#listHeading");
      if (heading) heading.textContent = isOwner() ? "Every report" : "Your reports";
      loadReports();
    }
  });
}

// -------------------------------------------------- owner content editing

const uid = () => Math.random().toString(36).slice(2, 9);

/** Reads a content doc, coping with the old single blob format. */
async function readContent(key) {
  try {
    const snap = await getDoc(doc(db, "content", key));
    if (!snap.exists()) return null;
    return snap.data();
  } catch (e) {
    return null;
  }
}

// ---- the public FAQ page
async function renderFaq() {
  const host = $("#faqBody");
  if (!host) return;
  const data = await readContent("faq");

  // an older single blob, from before entries existed
  if (data && !Array.isArray(data.items) && data.markdown && data.markdown.trim()) {
    host.innerHTML = renderMarkdown(data.markdown);
    flagEdited();
    return;
  }

  const items = data && Array.isArray(data.items) && data.items.length
    ? data.items : DEFAULT_FAQ;
  if (data && Array.isArray(data.items) && data.items.length) flagEdited();

  host.innerHTML = '<div class="qa">' + items.map(it => `
      <details>
        <summary>${escapeText(it.q)}</summary>
        ${renderMarkdown(it.a, { headings: false })}
      </details>`).join("") + "</div>";
}

// ---- the public wiki page
async function renderWiki() {
  const body = $("#wikiBody");
  if (!body) return;
  const data = await readContent("wiki");
  const nav = $(".wiki-nav");

  if (data && !Array.isArray(data.sections) && data.markdown && data.markdown.trim()) {
    body.innerHTML = renderMarkdown(data.markdown);
    if (nav) nav.hidden = true;
    flagEdited();
    return;
  }

  const sections = data && Array.isArray(data.sections) && data.sections.length
    ? data.sections : DEFAULT_WIKI;
  if (data && Array.isArray(data.sections) && data.sections.length) flagEdited();

  body.innerHTML = sections.map(sec => `
      <h2 id="${escapeText(sec.id)}">${escapeText(sec.title)}</h2>
      ${renderMarkdown(sec.body)}`).join("");
  if (nav) {
    nav.innerHTML = sections
      .map(sec => `<a href="#${escapeText(sec.id)}">${escapeText(sec.title)}</a>`).join("");
  }
}

function escapeText(s) {
  // quotes too (6.6.0): ids from the pages' content go inside attributes
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function flagEdited() {
  // the "maintained by the owner" banner was removed, nothing to do
}

// ---- the owner's editor
function mountAdmin() {
  const note = $("#adminNote");
  let key = "faq";
  let items = [];          // faq: {id,q,a}   wiki: {id,title,body}

  const isFaq = () => key === "faq";
  const host = () => $("#itemList");

  async function load() {
    const data = await readContent(key);
    items = [];
    if (data) {
      if (isFaq() && Array.isArray(data.items)) items = data.items.slice();
      if (!isFaq() && Array.isArray(data.sections)) items = data.sections.slice();

      // an older single blob becomes one starter entry rather than vanishing
      if (!items.length && data.markdown && data.markdown.trim()) {
        items = isFaq()
          ? [{ id: uid(), q: "Imported", a: data.markdown }]
          : [{ id: uid(), title: "Imported", body: data.markdown }];
        when(note, "Your earlier text was brought in as one entry. Split it up as you like.");
      }
    }
    // nothing saved yet, so start from what the site already shows. Adding an
    // entry then adds to that list instead of replacing the whole page.
    if (!items.length) items = (isFaq() ? DEFAULT_FAQ : DEFAULT_WIKI).map(x => Object.assign({}, x));
    draw();
  }

  function draw(openId) {
    const wrap = host();
    if (!wrap) return;
    if (!items.length) {
      wrap.innerHTML = '<p class="lede">Nothing here yet. The page shows its built in text until you add something.</p>';
      return;
    }
    wrap.innerHTML = items.map((it, idx) => {
      const title = isFaq() ? it.q : it.title;
      const open = it.id === openId;
      return `
      <div class="ed-item" data-id="${escapeText(it.id)}">
        <div class="ed-head">
          <span class="ed-title">${escapeText(title) || "<em>untitled</em>"}</span>
          <span class="ed-tools">
            <button class="ed-btn" data-up="${escapeText(it.id)}" title="Move up" ${idx === 0 ? "disabled" : ""}>&uarr;</button>
            <button class="ed-btn" data-down="${escapeText(it.id)}" title="Move down" ${idx === items.length - 1 ? "disabled" : ""}>&darr;</button>
            <button class="ed-btn" data-edit="${escapeText(it.id)}">Edit</button>
            <button class="ed-btn danger" data-del="${escapeText(it.id)}">Delete</button>
          </span>
        </div>
        <div class="ed-body" ${open ? "" : "hidden"}>
          <label>${isFaq() ? "Question" : "Section title"}</label>
          <input class="ed-input" data-field="title" value="${escapeAttr(title)}">
          <label>${isFaq() ? "Answer" : "Section text"}</label>
          <textarea class="ed-input mono" data-field="body" rows="10">${escapeText(isFaq() ? it.a : it.body)}</textarea>
          <p class="hint">${isFaq()
            ? "Markdown works. Headings are off here, the question is already the heading."
            : "Markdown works, headings included. Use # for sub headings inside the section."}</p>
          <div class="cta-row" style="margin-top:6px">
            <button class="btn" data-save="${escapeText(it.id)}" type="button">Save</button>
            <button class="btn ghost" data-close="${escapeText(it.id)}" type="button">Close</button>
          </div>
          <div class="preview" data-preview style="margin-top:16px"></div>
        </div>
      </div>`;
    }).join("");
    wire();
  }

  function escapeAttr(s) {
    return escapeText(s).replace(/"/g, "&quot;");
  }

  function find(id) { return items.find(x => x.id === id); }

  function wire() {
    const wrap = host();
    wrap.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
      draw(b.getAttribute("data-edit"));
      livePreview(b.getAttribute("data-edit"));
    }));
    wrap.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => draw()));

    wrap.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", async () => {
      const it = find(b.getAttribute("data-del"));
      const label = isFaq() ? it.q : it.title;
      if (!confirm("Delete \"" + (label || "this entry") + "\"?")) return;
      items = items.filter(x => x.id !== it.id);
      await persist();
      draw();
    }));

    wrap.querySelectorAll("[data-up],[data-down]").forEach(b => b.addEventListener("click", async () => {
      const up = b.hasAttribute("data-up");
      const id = b.getAttribute(up ? "data-up" : "data-down");
      const i = items.findIndex(x => x.id === id);
      const j = up ? i - 1 : i + 1;
      if (j < 0 || j >= items.length) return;
      const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
      await persist();
      draw();
    }));

    wrap.querySelectorAll("[data-save]").forEach(b => b.addEventListener("click", async () => {
      const id = b.getAttribute("data-save");
      const box = wrap.querySelector('.ed-item[data-id="' + id + '"]');
      const title = box.querySelector('[data-field="title"]').value.trim();
      const body = box.querySelector('[data-field="body"]').value;
      if (!title) return when(note, isFaq() ? "The question cannot be empty." : "The section needs a title.", true);
      const it = find(id);
      if (isFaq()) { it.q = title; it.a = body; }
      else { it.title = title; it.body = body; it.id = it.id || uid(); }
      await persist();
      draw();
    }));

    wrap.querySelectorAll('[data-field="body"]').forEach(area => {
      area.addEventListener("input", () => {
        const box = area.closest(".ed-item");
        const prev = box.querySelector("[data-preview]");
        if (prev) prev.innerHTML = renderMarkdown(area.value, { headings: !isFaq() });
      });
    });
  }

  function livePreview(id) {
    const box = host().querySelector('.ed-item[data-id="' + id + '"]');
    if (!box) return;
    const area = box.querySelector('[data-field="body"]');
    const prev = box.querySelector("[data-preview]");
    if (area && prev) prev.innerHTML = renderMarkdown(area.value, { headings: !isFaq() });
  }

  async function persist() {
    try {
      const payload = {
        updatedAt: serverTimestamp(),
        updatedBy: displayName() || state.user.uid,
        markdown: ""            // clear the old format so it cannot come back
      };
      if (isFaq()) payload.items = items;
      else payload.sections = items;
      await setDoc(doc(db, "content", key), payload);
      when(note, "Saved. The " + key + " page is live.");
    } catch (e) {
      when(note, friendly(e), true);
    }
  }

  /**
   * Accepts either JSON from the export button, or plain Markdown where every
   * "## heading" starts a new entry. Returns entries, or throws.
   */
  function parseImport(text) {
    const t = (text || "").trim();
    if (!t) throw new Error("Nothing to import.");

    if (t.startsWith("[") || t.startsWith("{")) {
      const data = JSON.parse(t);
      const arr = Array.isArray(data) ? data : (data.items || data.sections);
      if (!Array.isArray(arr) || !arr.length) throw new Error("No entries in that JSON.");
      return arr.map(raw => {
        const title = raw.q || raw.title || raw.question || raw.name || "";
        const body = raw.a || raw.body || raw.answer || raw.text || "";
        if (!title) throw new Error("An entry has no question or title.");
        return isFaq()
          ? { id: raw.id || uid(), q: String(title), a: String(body) }
          : { id: raw.id || uid(), title: String(title), body: String(body) };
      });
    }

    // markdown: each heading starts an entry, everything under it is the body
    const lines = t.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let cur = null;
    for (const line of lines) {
      const h = line.match(/^#{1,3}\s+(.*)$/);
      if (h) {
        if (cur) out.push(cur);
        cur = { title: h[1].trim(), body: [] };
      } else if (cur) {
        cur.body.push(line);
      }
    }
    if (cur) out.push(cur);
    if (!out.length) throw new Error("No headings found. Start each entry with ## followed by its title.");

    return out.map(e => {
      const body = e.body.join("\n").trim();
      return isFaq()
        ? { id: uid(), q: e.title, a: body }
        : { id: uid(), title: e.title, body: body };
    });
  }

  $("#doImport") && $("#doImport").addEventListener("click", async () => {
    const box = $("#importText");
    const add = $("#importAppend") && $("#importAppend").checked;
    try {
      const parsed = parseImport(box.value);
      items = add ? items.concat(parsed) : parsed;
      await persist();
      draw();
      box.value = "";
      when(note, (add ? "Added " : "Imported ") + parsed.length + " entr"
        + (parsed.length === 1 ? "y" : "ies") + ".");
    } catch (e) {
      when(note, e.message || "Could not read that.", true);
    }
  });

  $("#doExport") && $("#doExport").addEventListener("click", () => {
    const payload = isFaq() ? { items } : { sections: items };
    const text = JSON.stringify(payload, null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = key + "-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    when(note, "Downloaded, and copied to your clipboard.");
  });

  $("#restoreDefaults") && $("#restoreDefaults").addEventListener("click", async () => {
    if (!confirm("Put the built in " + key + " back? Anything you have written here is replaced.")) return;
    items = (isFaq() ? DEFAULT_FAQ : DEFAULT_WIKI).map(x => Object.assign({}, x));
    await persist();
    draw();
    when(note, "Built in " + key + " restored.");
  });

  $("#addItem") && $("#addItem").addEventListener("click", async () => {
    const entry = isFaq()
      ? { id: uid(), q: "New question", a: "" }
      : { id: uid(), title: "New section", body: "" };
    items.push(entry);
    await persist();
    draw(entry.id);
  });

  // ---- the lock switch
  const lockNote = $("#lockNote");

  function drawLock() {
    const on = !!(lockDoc && lockDoc.on);
    const stateLine = $("#lockState");
    if (stateLine) {
      stateLine.textContent = on
        ? "The site is locked. Everyone but you sees the message below."
        : "The site is open. Everyone can see it.";
      stateLine.style.color = on ? "var(--gold)" : "var(--grass)";
      stateLine.style.fontSize = "17px";
      stateLine.hidden = false;
    }
    const box = $("#lockMsg");
    if (box && document.activeElement !== box) {
      box.value = (lockDoc && lockDoc.message) || LOCK_DEFAULT;
    }
    const lockBtn = $("#lockOn"), openBtn = $("#lockOff");
    if (lockBtn) { lockBtn.hidden = on; }
    if (openBtn) { openBtn.hidden = !on; }
    const save = $("#lockSave");
    if (save) save.hidden = !on;
  }

  async function setLock(on) {
    const box = $("#lockMsg");
    const message = ((box && box.value) || "").trim() || LOCK_DEFAULT;
    if (on && !confirm("Lock the site? Everyone but you will see the message instead of the site, and the editor will not open.")) return;
    try {
      await setDoc(doc(db, "content", "lock"),
        { on, message, by: displayName() || "the owner", at: serverTimestamp() });
      lockDoc = { on, message };
      store.set(LOCK_CACHE, on ? "on" : "off");
      applyLock();
      drawLock();
      when(lockNote, on ? "Locked. Only you can see the site now." : "Unlocked. The site is back for everyone.");
    } catch (e) {
      when(lockNote, e.message || "Could not change it.", true);
    }
  }

  $("#lockOn") && $("#lockOn").addEventListener("click", () => setLock(true));
  $("#lockOff") && $("#lockOff").addEventListener("click", () => setLock(false));
  $("#lockSave") && $("#lockSave").addEventListener("click", () => setLock(true));

  refresh.push(() => { if (isOwner()) drawLock(); });
  lockWatchers.push(() => { if (isOwner()) drawLock(); });

  $$("[data-doc]").forEach(btn => btn.addEventListener("click", () => {
    key = btn.getAttribute("data-doc");
    $$("[data-doc]").forEach(b => b.classList.toggle("on", b === btn));
    const label = $("#addLabel");
    if (label) label.textContent = isFaq() ? "Add a question" : "Add a section";
    when(note, "");
    load();
  }));

  refresh.push(() => {
    if (!state.ready) return;
    if (!state.user) { location.replace("account.html?next=admin.html"); return; }
    const gate = $("#adminGate"), tool = $("#adminTool");
    if (!isOwner()) {
      if (gate) gate.hidden = false;
      if (tool) tool.hidden = true;
      return;
    }
    if (gate) gate.hidden = true;
    if (tool && tool.hidden) {
      tool.hidden = false;
      const first = $('[data-doc="faq"]');
      if (first) first.click();
    }
  });
}

// ------------------------------------------------------------- site lock
/* One switch on the Edit pages screen puts the whole site behind a curtain
   while something is being changed — a new plugin release that needs the site
   changed too, say. It lives in content/lock, which the rules already make
   public to read and owner only to write, so there is nothing to add in the
   Firebase console for it.

   The owner still sees everything, with a band at the top as a reminder.
   account.html is never curtained, or signing in to unlock would be a
   chicken and egg. The editor is a separate page with no sign in of its own;
   it reads the same document and looks for the flag left here. */

const LOCK_CACHE = "pfbLock";    // so a locked site does not flash its content
const OWNER_FLAG = "pfbOwner";   // and the editor knows the owner when it sees one

const LOCK_DEFAULT = "The site is down for a bit while it is being worked on. Back soon.";

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } },
  drop(k) { try { localStorage.removeItem(k); } catch (e) { /* ditto */ } }
};

let lockDoc = null;        // what the database says, once we know
let curtain = null;
const lockWatchers = [];   // the Edit pages screen keeps its switch in step

/** Nothing is hidden on the sign in page: that is the way back in. */
const curtainable = () => page() !== "account.html";

function showCurtain(message) {
  if (!curtainable()) return;
  document.documentElement.classList.add("locked");
  if (curtain) {
    curtain.querySelector(".lock-why").textContent = message;
    return;
  }
  const wrap = document.createElement("div");
  wrap.className = "lockwall";
  wrap.id = "siteLock";
  wrap.innerHTML =
    '<div class="lock-in">' +
      '<img src="assets/wordmark.png" alt="Paper Fight Bot" width="620" height="136">' +
      '<h1>Back in a bit</h1>' +
      '<p class="lock-why"></p>' +
      '<p class="lock-small">The plugin itself is unaffected — your bots keep fighting.</p>' +
      '<a class="btn ghost" href="account.html">Owner? Sign in</a>' +
    '</div>';
  wrap.querySelector(".lock-why").textContent = message;
  document.body.append(wrap);
  curtain = wrap;
}

function hideCurtain() {
  document.documentElement.classList.remove("locked");
  if (curtain) { curtain.remove(); curtain = null; }
}

/** The owner's reminder that everyone else is looking at the curtain. */
function lockBand(on) {
  let band = $("#lockBand");
  if (!on) { if (band) band.remove(); return; }
  if (band) return;
  band = document.createElement("div");
  band.id = "lockBand";
  band.className = "lockband";
  band.innerHTML = '<b>The site is locked.</b> Only you can see it. ' +
    '<a href="admin.html">Unlock it on Edit pages</a>.';
  document.body.prepend(band);
}

function applyLock() {
  for (const f of lockWatchers) { try { f(); } catch (e) { /* never block the curtain */ } }
  const known = lockDoc !== null;
  const cached = store.get(LOCK_CACHE);
  const on = known ? !!lockDoc.on : cached === "on";
  const why = (known && lockDoc.message) || LOCK_DEFAULT;

  if (!on) { hideCurtain(); lockBand(false); return; }

  // Before sign in has settled, trust the flag the owner's last visit left.
  const owner = state.ready ? isOwner() : store.get(OWNER_FLAG) === "1";
  if (owner) { hideCurtain(); lockBand(true); }
  else { lockBand(false); showCurtain(why); }
}

function gotLock(data) {
  lockDoc = data || { on: false };
  store.set(LOCK_CACHE, lockDoc.on ? "on" : "off");
  applyLock();
}

/** Followed rather than polled, so the curtain goes up and comes down on
    every open tab the moment the switch is flipped. If Firebase cannot be
    reached at all, the site stays open: a lock is a courtesy, not a guard. */
function watchLock() {
  applyLock();
  try {
    onSnapshot(doc(db, "content", "lock"),
      snap => gotLock(snap.exists() ? snap.data() : { on: false }),
      () => gotLock({ on: false }));
  } catch (e) {
    gotLock({ on: false });
  }
}

// ------------------------------------------------------------------ boot

function route() {
  const p = page();
  mountNav();
  if (p === "account.html") mountAccount();
  if (p === "report.html") mountReportForm();
  if (p === "reports.html") mountReports();
  if (p === "admin.html") mountAdmin();
  if (p === "faq.html") renderFaq();
  if (p === "wiki.html") renderWiki();
}

onAuthStateChanged(auth, async user => {
  state.user = user;
  state.profile = null;
  if (user) {
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      state.profile = snap.exists()
        ? snap.data()
        : { email: user.email, mcName: "", role: "user" };
      if (!snap.exists()) {
        await setDoc(doc(db, "users", user.uid), {
          email: user.email, mcName: "", role: "user", createdAt: serverTimestamp()
        });
      }
    } catch (e) {
      state.profile = { email: user.email, mcName: "", role: "user" };
    }
  }
  state.ready = true;
  if (isOwner()) store.set(OWNER_FLAG, "1"); else store.drop(OWNER_FLAG);
  applyLock();
  rerender();
  watchUnread();
  watchApprovals();
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { route(); rerender(); watchLock(); });
} else {
  route();
  rerender();
  watchLock();
}

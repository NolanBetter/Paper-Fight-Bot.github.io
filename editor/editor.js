/* The server editor's screens.
   ---------------------------------------------------------------------------
   Everything that talks to the server lives in ../assets/fightbot-web.js.
   This file is only the tabs and their forms. The protocol is written up in
   FightBot-WebEditor-Spec.md.

   Nothing else runs on this page on purpose: the link in the address bar is
   the key to someone's server, so no analytics, no widgets, and none of the
   site's own scripts (which load Firebase from another domain).
   --------------------------------------------------------------------------- */

import { connectFromLink, toWav, playable, parseLink, findRelay, b64, b64url, unb64url }
  from "../assets/fightbot-web.js";
import { skinModel, detectSlim } from "./skin3d.js";

const $ = id => document.getElementById(id);

/** Small DOM builder. Anything starting with "on" becomes a listener. */
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids) if (kid !== null && kid !== undefined) e.append(kid);
  return e;
};

let toastTimer;
function toast(msg, err = false) {
  const t = $("toast");
  t.textContent = msg;
  t.className = "ed-toast" + (err ? " err" : "");
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, err ? 9000 : 4500);
}

const kb = n => n < 1024 ? n + " B"
  : n < 1048576 ? (n / 1024).toFixed(1) + " KB"
  : (n / 1048576).toFixed(1) + " MB";

const slug = s => s.toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");

/** A true/false switch. Blocky, big, and it says ON or OFF in words, so the
    colour is never the only thing telling you the answer. */
function mcSwitch({ checked = false, disabled = false, label, id, onChange } = {}) {
  const input = el("input", { type: "checkbox", disabled, id, "aria-label": label });
  input.checked = !!checked;
  const word = el("span", { class: "word", text: checked ? "ON" : "OFF" });
  const wrap = el("label", { class: "mc-sw" + (disabled ? " disabled" : "") },
    input,
    el("span", { class: "track" }, el("span", { class: "knob" })),
    word);
  input.addEventListener("change", () => {
    word.textContent = input.checked ? "ON" : "OFF";
    word.classList.remove("pop");
    void word.offsetWidth;            // so the pop plays again on every flick
    word.classList.add("pop");
    if (onChange) onChange(input.checked);
  });
  wrap.input = input;
  return wrap;
}

// ------------------------------------------------------------- the secret
// It stays with this page alone: taken out of the address bar (so out of
// history, screenshots and anything the browser syncs) and kept in this
// history entry's state, which — unlike sessionStorage — the site's other
// pages cannot read. A reload or Back still has it.

let hash = "";
if (location.hash.includes("k=")) {
  hash = location.hash;
  history.replaceState({ fbweb: hash }, "", location.pathname + location.search);
} else if (history.state && typeof history.state.fbweb === "string") {
  hash = history.state.fbweb;
}
try { sessionStorage.removeItem("fbweb"); } catch (e) { /* an older page may have left one */ }
const forgetLink = () => {
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* nothing to do */ }
};

// ---------------------------------------------------------------- state

let ed = null, status = null, readOnly = false;

/* Settings this page will not change, whatever the server allows. The AI key
   is somebody's account with Groq, Gemini or OpenAI: a link in a chat log is
   enough to spend their money with it, so it only ever goes in config.yml on
   the server. FightBot never sends the key itself either way. */
const OFF_LIMITS = new Set(["ai.api-key"]);
let lists = null;                 // groups, routes, kits, saves, players, worlds
let botList = [];                 // the last bots we were sent

/** Minecraft names do not care about case, and FightBot may hold a group
    member as "pixelmaster38" while the bot on the server calls itself
    "PixelMaster38". Match names the way the game does, or the same bot shows
    up twice: once as a missing member, once as one you could add. */
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const findBot = n => botList.find(x => same(x.name, n));
const listHas = (list, n) => (list || []).some(x => same(x, n));
const tabs = ["settings", "bots", "teams", "formations", "skins", "emotes", "voice", "lore", "debug", "extensions"];

// 6.6.0: what the server lets this editor do, from its config.yml (web.tabs and
// web.settings). The server refuses anything turned off whatever this page does;
// this only keeps the page from offering it. null: a FightBot older than 6.6.0.
let locks = null;
const tabOn = t => !locks || !locks.tabs || locks.tabs[t] !== false;
const groupOn = g => !g || !locks || !locks.settings || locks.settings[g] !== false;
// each tab of this page, and the config.yml tabs it shows
const PAGE_TABS = {
  settings: ["settings"], bots: ["bots"], teams: ["groups", "kits"], formations: ["formations"],
  skins: ["skins"], emotes: ["emotes", "models"], voice: ["voice"], lore: ["ai"], debug: ["debug"],
  extensions: ["extensions"]
};
const pageTabOn = t => t === "extensions"
  ? !!locks && tabOn("extensions")          // extensions came with 6.6.0
  : PAGE_TABS[t].some(tabOn);

/** Hide what config.yml has turned off; returns the first tab still showing. */
function applyLocks() {
  for (const b of document.querySelectorAll("#tabs button")) b.hidden = !pageTabOn(b.dataset.tab);
  $("groupsCard").hidden = $("routesCard").hidden = !tabOn("groups");
  $("kitsCard").hidden = $("savesCard").hidden = !tabOn("kits");
  $("emotesCard").hidden = !tabOn("emotes");
  $("modelsCard").hidden = !tabOn("models");
  return tabs.find(pageTabOn) || null;
}
let current = "settings";

/* The opening card's three steps - finding the server, the private line, and
   FightBot saying hello - each ticked off as it happens, so a slow start
   shows where it's waiting instead of a spinner that never changes. */
let slowTimer = null;
function step(id, state) {
  const li = $(id);
  if (li) li.className = state || "";
}
function stepsFrom(first) {
  const order = ["stepFind", "stepOpen", "stepHello"];
  order.forEach((id, i) => step(id, i < order.indexOf(first) ? "done" : i === order.indexOf(first) ? "now" : ""));
  $("startSteps").hidden = false;
  $("startSlow").hidden = true;
  clearTimeout(slowTimer);
  slowTimer = setTimeout(() => { if (!$("start").hidden && !$("startSpin").hidden) $("startSlow").hidden = false; }, 9000);
}
function stepsFailed() {
  clearTimeout(slowTimer);
  $("startSlow").hidden = true;
  for (const id of ["stepFind", "stepOpen", "stepHello"]) if ($(id).className === "now") step(id, "fail");
}
function stepsHidden() {
  clearTimeout(slowTimer);
  $("startSteps").hidden = true;
  $("startSlow").hidden = true;
}

function setConn(text, kind, busy) {
  const c = $("conn");
  c.replaceChildren();
  if (busy) c.append(el("span", { class: "sword", "aria-hidden": "true" }));
  c.append(document.createTextNode(text));
  c.className = "ed-pill " + kind;
}

/** How much longer this link lasts, refreshed while the page is open. The
    short form goes in the strip; the whole story is in its tooltip. */
let endsTimer = null;
function showEnds() {
  const box = $("ends");
  if (!status || !status.endsAt) { box.textContent = ""; return; }
  const left = status.endsAt - Date.now();
  if (left <= 0) {
    box.textContent = "link has run out";
    box.title = "Type /fightbot web in game for a new link.";
    return;
  }
  const mins = Math.round(left / 60000);
  const h = Math.floor(mins / 60);
  box.textContent = (h ? h + "h " + (mins % 60) + "m" : mins + "m") + " left";
  box.title = "This link stops working at " + new Date(status.endsAt).toLocaleTimeString()
    + (status.idleMinutes ? ", or after " + status.idleMinutes + " minutes unused" : "") + ".";
  const full = $("endsFull");
  if (full) full.textContent = box.textContent + ": " + box.title.charAt(0).toLowerCase() + box.title.slice(1);
}

// ------------------------------------------------------ the owner's lock
/* fightmc.xyz can be put behind a curtain from its Lock the site screen while
   something is being changed — a FightBot release the site has to catch up
   with, say. One GET of a public document says so: no sign in, no Firebase
   SDK on this page, and nothing of the link is sent. The ids below are the
   same public ones the rest of the site carries; they name the project and
   grant nothing.

   If the answer does not arrive, the editor opens as normal. A lock is a
   courtesy to visitors, never a thing that should stand between someone and
   their own server. */

const LOCK_URL = "https://firestore.googleapis.com/v1/projects/pfbwebsite-45ce2"
  + "/databases/(default)/documents/content/lock";
const LOCK_KEY = "AIzaSyDHFEiYuEYY0Rw29gleoFVAyZ-Pyg68EMc";

/** The message to show, or null to carry on. */
async function siteLocked() {
  try {
    // signing in on the site leaves this behind, so the owner is let through
    if (localStorage.getItem("pfbOwner") === "1") return null;
  } catch (e) { /* a private window has no storage: just ask */ }
  try {
    const r = await fetch(LOCK_URL + "?key=" + LOCK_KEY, { cache: "no-store" });
    if (!r.ok) return null;                        // no document, no lock
    const f = (await r.json()).fields || {};
    if (!f.on || f.on.booleanValue !== true) return null;
    return (f.message && f.message.stringValue)
      || "The site is down for a bit while it is being worked on. Back soon.";
  } catch (e) {
    return null;                                   // offline, blocked, anything
  }
}

function showLocked(why) {
  $("lockedWhy").textContent = why;
  $("locked").hidden = false;
  $("start").hidden = true;
  setConn("Site locked", "bad");
}

async function start() {
  const locked = await siteLocked();
  if (locked) { showLocked(locked); return; }

  if (!hash.includes("k=")) {
    $("startTitle").textContent = "This page needs a link";
    $("startMsg").textContent = "The editor only opens with the one-off link FightBot gives you, "
      + "so nobody else can reach your server.";
    $("howTo").hidden = false;
    $("startSpin").hidden = true;
    stepsHidden();
    setConn("No link", "bad");
    return;
  }

  // A /fbp web link lists a whole network instead of being one server.
  stepsFrom("stepFind");
  try {
    const where = parseLink(hash);
    const look = await peekSession(where.secret, where.relay);
    if (!look.gone) stepsFrom("stepOpen");
    if (look.network) {
      net = look.list;
      net.onNetwork = data => { netData = data; drawServers(); };
      net.onGone = listGone;
      showNetwork(look.network);
      return;                       // nothing is open until they pick one
    }
  } catch (e) {
    // not a link at all, or the relay would not talk: the editor says so
  }

  await openServer(hash);
}

/** Connect to one server and show its editor. */
async function openServer(link) {
  if (!["done", "now"].includes($("stepFind").className)) stepsFrom("stepOpen");
  // the line is open once the relay answers; FightBot's hello is the last step
  const helloTimer = setTimeout(() => { if (!ed) stepsFrom("stepHello"); }, 1200);
  try {
    ed = await connectFromLink(link, {
      onState: (name, data) => { if (name === "bots") showBots(data); },
      onEvent: (name, data) => {
        if (name === "debug.lines") liveLines(data);
        else if (name === "paused") resume();
      },
      onClose: why => {
        if (switching) return;      // we let go of it on purpose
        setConn("Closed", "bad");
        if (netData) {
          if (picked) serverState.set(picked, "closed");
          drawServers();
        } else {
          forgetLink();
        }
        clearInterval(endsTimer);
        $("ends").textContent = "";
        $("finish").hidden = true;
        $("tabs").hidden = true;
        for (const t of tabs) $("tab-" + t).hidden = true;
        $("savebar").hidden = true;
        $("cmdCard").hidden = true;
        $("start").hidden = false;
        $("startSpin").hidden = true;
        stepsHidden();
        $("startTitle").textContent = netData ? picked + "'s editor closed" : "The editor closed";
        $("startMsg").textContent = "It closed because " + why + "."
          + (netData ? " The other servers keep working \u2014 pick one above." : "");
        $("howTo").hidden = !!netData;
        toast("The editor closed: " + why + ".", true);
      },
      onConnection: ok => {
        if (!ed || ed.closed) return;
        setConn(ok ? "Connected" : "Reconnecting…", ok ? "ok" : "wait");
        if (ok) resume();   // whatever was running before the drop
      }
    });
  } catch (e) {
    clearTimeout(helloTimer);
    stepsFailed();
    $("startSpin").hidden = true;
    setConn("Not connected", "bad");
    $("startTitle").textContent = netData ? "Could not open " + picked : "Could not open the editor";
    $("startMsg").textContent = e.message;
    if (/expired|closed|isn't a FightBot|won't talk to/.test(e.message)) {
      if (!netData) forgetLink();
      $("howTo").hidden = !!netData;
    }
    return false;
  }

  clearTimeout(helloTimer);
  stepsHidden();
  status = ed.status;
  readOnly = !!status.readOnly;
  locks = status.locks || null;
  setConn("Connected", "ok");
  const line = [
    "FightBot " + status.fightbot,
    status.server,
    status.players + (status.maxPlayers ? "/" + status.maxPlayers : "") + " playing",
    status.bots + (status.bots === 1 ? " bot" : " bots"),
    status.tps ? status.tps + " TPS" : null,
    // how long one message to the relay took when the link opened
    status.relayMs ? "relay " + status.relayMs + " ms" + (status.relayMs > 700 ? " (slow)" : "") : null
  ].filter(Boolean).join(" · ");
  $("server").textContent = line;
  // the short version, always in view; the rest a tap away
  $("briefText").textContent = [
    status.bots + (status.bots === 1 ? " bot" : " bots"),
    status.tps ? status.tps + " TPS" : null,
    status.relayMs > 700 ? "slow relay" : null
  ].filter(Boolean).join(" · ");
  $("brief").hidden = false;
  $("server").title = line
    + (status.openedBy ? "\nOpened by " + status.openedBy : "")
    + (status.relayMs > 700
      ? "\nThe relay is a long way from this server, so the editor feels slow."
      : "");
  showEnds();
  endsTimer = setInterval(showEnds, 30000);
  $("finish").hidden = false;
  $("readonly").hidden = !readOnly;
  $("startSpin").hidden = true;
  $("start").hidden = true;
  $("tabs").hidden = false;

  loadLists().catch(() => { /* pickers fall back to what bots.list gives */ });
  const first = applyLocks();
  $("allOff").hidden = !!first;
  if (first) show(first);
  else { $("tabs").hidden = true; for (const t of tabs) $("tab-" + t).hidden = true; }
  return true;
}

// ============================================ one link for a whole network
/* /fbp web on a proxy hands out a "list session": an ordinary session whose
   only content is two snapshots naming every server and its own link.

   Nothing listens on a list session's inbox, and the spec is explicit that the
   page must not send it anything — but the library always says hello when it
   connects. So the list is read with the small reader below instead: it opens
   the stream, unseals the snapshots and writes nothing at all. The derivation
   and the unsealing are section 5 of the spec, the same as the library's. */

const enc = new TextEncoder(), dec = new TextDecoder();

async function sha256(label, secret) {
  const b = new Uint8Array(enc.encode(label).length + secret.length);
  b.set(enc.encode(label), 0);
  b.set(secret, enc.encode(label).length);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", b));
}

class ListSession {
  constructor(sid, key, base) {
    this.sid = sid;
    this.key = key;
    this.base = base;
    this.onNetwork = null;    // the server list changed
    this.onGone = null;       // the list itself has ended
    this.closed = false;
  }

  static async make(secret, relayFromLink) {
    const sid = b64url(await sha256("fightbot-web sid", secret)).slice(0, 24);
    const key = await crypto.subtle.importKey("raw", await sha256("fightbot-web key", secret),
      "AES-GCM", false, ["decrypt"]);
    const relay = (await findRelay(relayFromLink)).replace(/\/+$/, "");
    return new ListSession(sid, key, relay + "/fightbot-web/v1/sessions/" + sid);
  }

  async unseal(channel, sealed) {
    const b = unb64url(sealed);
    if (b.length < 30 || b[0] !== 1) throw new Error("not a sealed message");
    let plain = new Uint8Array(await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b.subarray(2, 14),
        additionalData: enc.encode(this.sid + "/" + channel), tagLength: 128 },
      this.key, b.subarray(14)));
    if (b[1] & 1) {
      plain = new Uint8Array(await new Response(
        new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    }
    return JSON.parse(dec.decode(plain));
  }

  /** Pull the snapshots out of whatever the stream just handed us. */
  async snapshots(state) {
    const out = {};
    for (const [name, v] of Object.entries(state || {})) {
      if (!v || typeof v.d !== "string") continue;
      try { out[name] = (await this.unseal("state/" + name, v.d)).data; }
      catch (e) { /* not from this session: ignore it */ }
    }
    return out;
  }

  /** Open the stream. first(state) is called once, with whatever is there. */
  listen(first) {
    if (this.closed) return;
    const es = new EventSource(this.base + ".json");
    this.es = es;
    let opened = false;

    const take = async e => {
      let m;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      if (!m || typeof m.path !== "string") return;
      const parts = m.path.split("/").filter(Boolean);

      if (!parts.length) {
        if (m.data === null || typeof m.data !== "object") return this.gone();
        const snaps = await this.snapshots(m.data.state);
        if (!opened) { opened = true; if (first) first(snaps); }
        else if (snaps.network && this.onNetwork) this.onNetwork(snaps.network);
        return;
      }
      if (parts[0] !== "state") return;
      const state = parts.length === 1 ? m.data : (m.data ? { [parts[1]]: m.data } : null);
      if (!state) return;
      const snaps = await this.snapshots(state);
      if (snaps.network && this.onNetwork) this.onNetwork(snaps.network);
    };

    es.addEventListener("put", take);
    es.addEventListener("patch", take);
    // the relay turns away a session that is not there any more
    es.addEventListener("cancel", () => this.recheck());
    es.onerror = () => { if (es.readyState === 2) this.recheck(); };

    // nothing at all? treat it as an ordinary session and let the editor try
    this.firstTimer = setTimeout(() => { if (!opened) { opened = true; if (first) first({}); } }, 5000);
  }

  /** The stream was turned away. Gone for good, or just a wobble? */
  async recheck() {
    if (this.closed || this.checking) return;
    this.checking = true;
    try { this.es.close(); } catch (e) { /* closing anyway */ }
    try {
      const r = await fetch(this.base + "/meta.json", { cache: "no-store" });
      if (!r.ok) return this.gone();
      if (!(await r.json())) return this.gone();
      this.checking = false;
      setTimeout(() => this.listen(null), 1000);   // still there: pick it back up
    } catch (e) {
      this.gone();
    }
  }

  gone() {
    if (this.closed) return;
    this.stop();
    if (this.onGone) this.onGone();
  }

  stop() {
    this.closed = true;
    clearTimeout(this.firstTimer);
    try { this.es && this.es.close(); } catch (e) { /* closing anyway */ }
  }
}

/** Is this link a network list? Read only, and quick: the stream's first
    message carries the whole session, so there is nothing to wait around for. */
async function peekSession(secret, relayFromLink) {
  const list = await ListSession.make(secret, relayFromLink);
  // A link that has expired is turned away before anything arrives: that ends
  // the wait too, and the editor's own connection then says it's expired.
  // (Before 6.4.10 such a link waited on "Finding your server" for good.)
  let gone = false;
  const snaps = await new Promise(ok => { list.onGone = () => { gone = true; ok({}); }; list.listen(ok); });
  list.onGone = null;
  const isList = !!(snaps.network || (snaps.status && snaps.status.network));
  if (!isList) { list.stop(); return { list: null, network: null, gone }; }
  return { list, network: snaps.network || { servers: [] } };
}

// ---- the picker -------------------------------------------------------

let net = null;            // the list session, while one is open
let netData = null;        // { proxy, openedBy, expires, servers }
let picked = null;         // the server whose editor is showing
let switching = false;     // dropping a connection on purpose, not a close
let netOver = false;
let netTimer = null;
const serverState = new Map();   // name -> idle | opening | open | closed | failed

const STATE_WORDS = {
  idle: "ready",
  opening: "opening…",
  open: "open below",
  closed: "closed — /fightbot web on it for its own link",
  failed: "could not open"
};

function showNetwork(data) {
  netData = data;
  stepsHidden();
  $("network").hidden = false;
  $("startSpin").hidden = true;
  $("startTitle").textContent = "Pick a server";
  $("startMsg").textContent = "This link covers every server on the network. "
    + "Choose one above and its editor opens here.";
  $("howTo").hidden = true;
  setConn("No server picked", "wait");
  $("finish").hidden = true;
  drawServers();
}

function drawServers() {
  const box = $("servers");
  box.replaceChildren();

  for (const s of (netData.servers || [])) {
    const state = s.error ? "failed" : (serverState.get(s.name) || "idle");
    const dead = !!s.error || state === "closed" || netOver;
    box.append(el("button", {
      class: "ed-srv" + (picked === s.name ? " on" : "") + (dead ? " off" : ""),
      type: "button", disabled: dead,
      "aria-current": picked === s.name ? "true" : null,
      onclick: () => pickServer(s)
    },
      el("span", { class: "nm", text: s.name }),
      el("span", { class: "sub", text: s.error || STATE_WORDS[state] })));
  }

  if (!(netData.servers || []).length) {
    box.append(empty("The proxy did not list any servers."));
  }

  const info = $("netInfo");
  if (netOver) {
    info.className = "ed-netinfo gone";
    info.textContent = "This network link has closed — type /fbp web on the proxy for a new one.";
    return;
  }
  info.className = "ed-netinfo";
  info.textContent = [
    netData.proxy,
    netData.openedBy ? "opened by " + netData.openedBy : null,
    netLeft()
  ].filter(Boolean).join(" · ");

  clearTimeout(netTimer);
  if (netData.expires) {
    const left = netData.expires - Date.now();
    if (left <= 0) listGone();
    else netTimer = setTimeout(() => drawServers(), Math.min(left, 30000));
  }
}

function netLeft() {
  if (!netData.expires) return null;
  const mins = Math.round((netData.expires - Date.now()) / 60000);
  if (mins <= 0) return "out of time";
  const h = Math.floor(mins / 60);
  return (h ? h + "h " + (mins % 60) + "m" : mins + "m") + " left on this link";
}

function listGone() {
  if (netOver) return;
  netOver = true;
  clearTimeout(netTimer);
  if (net) net.stop();
  drawServers();
  forgetLink();
  toast("This network link has closed — type /fbp web on the proxy for a new one.", true);
}

/** Let go of the server we were on, without ending its session. */
function dropServer() {
  if (!ed || ed.closed) { ed = null; return; }
  switching = true;
  ed.shutdown("switched to another server");   // no bye: its link keeps working
  switching = false;
  ed = null;
  if (picked) serverState.set(picked, "idle");
  clearInterval(endsTimer);
  watching = false;
  viewingBot = null;
  team = null;
  lists = null;
  botList = [];
  cfg = null;
  edits = {};
  chosen.clear();
  openSections.clear();
  $("cmdOut").replaceChildren();
  $("cmdCard").hidden = true;
  $("savebar").hidden = true;
  $("tabs").hidden = true;
  $("viewer").hidden = true;
  viewing = null;
  for (const t of tabs) $("tab-" + t).hidden = true;
}

async function pickServer(s) {
  if (s.error || netOver || picked === s.name) return;
  dropServer();
  picked = s.name;
  serverState.set(s.name, "opening");
  drawServers();

  $("startSpin").hidden = false;
  $("start").hidden = false;
  $("startTitle").textContent = "Opening " + s.name + "…";
  $("startMsg").textContent = "Connecting to that server.";
  stepsFrom("stepOpen");

  const ok = await openServer(s.link);
  serverState.set(s.name, ok ? "open" : "failed");
  drawServers();
}

/** The top bar's details: the server's whole line, opened and closed by its short one. */
$("brief").addEventListener("click", () => {
  const open = $("brief").getAttribute("aria-expanded") !== "true";
  $("brief").setAttribute("aria-expanded", String(open));
  $("details").classList.toggle("open", open);
});

/** The lens of glass behind the tab you're on: it slides to the one you pick. */
function tabLens() {
  const nav = $("tabs");
  if (!nav || nav.hidden) return;
  let lens = nav.querySelector(".tab-lens");
  if (!lens) {
    lens = el("span", { class: "tab-lens", "aria-hidden": "true" });
    nav.prepend(lens);
    nav.classList.add("lensed", "still");
    requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove("still")));
  }
  const b = nav.querySelector("button.on");
  if (!b || !b.offsetWidth) return;
  lens.style.width = b.offsetWidth + "px";
  lens.style.height = b.offsetHeight + "px";
  lens.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
  // a row that scrolls sideways (a phone) keeps the tab you're on in view
  if (nav.scrollWidth > nav.clientWidth + 1) {
    const left = b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, left), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}
addEventListener("resize", () => tabLens(), { passive: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tabLens());

function show(name) {
  const leaving = current;
  current = name;
  for (const t of tabs) $("tab-" + t).hidden = t !== name;
  for (const b of document.querySelectorAll("#tabs button")) {
    const on = b.dataset.tab === name;
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.classList.toggle("on", on);
  }
  tabLens();
  // FightBot's answers belong to the two tabs that send it commands
  $("cmdCard").hidden = !(["bots", "teams", "emotes"].includes(name) && $("cmdOut").textContent.trim());

  if (!ed || ed.closed) return;
  watch();
  // the live log only runs while you can see it
  if (leaving === "debug" && name !== "debug" && liveOn()) setLive(false);
  // and a model that is spinning away on a tab nobody is looking at
  if (leaving === "skins" && name !== "skins") closeSkin();

  const load = {
    settings: loadSettings, bots: loadBots, teams: loadTeams, formations: loadFormations,
    skins: loadSkins, emotes: loadEmotes, voice: loadVoice, lore: loadLore, debug: loadDebug,
    extensions: loadExtensions
  }[name];
  load().catch(e => toast(e.message, true));
}

for (const b of document.querySelectorAll("#tabs button")) {
  b.addEventListener("click", () => show(b.dataset.tab));
}

// ============================================================ extensions
/* 6.6.0. The list of extensions in the server's plugins/FightBot/extensions
   folder, and a switch for each. Nothing is installed from here: an extension
   gets onto a server only by its owner putting the jar in that folder. */
async function loadExtensions() {
  busy($("extList"), "Reading the extensions folder\u2026");
  drawExtensions(await ed.listExtensions());
}

function drawExtensions(data) {
  const list = (data && data.extensions) || [];
  const on = list.filter(x => x.on).length;
  $("extCount").textContent = list.length ? on + " of " + list.length + " on" : "";
  $("extState").textContent = data && data.enabled === false
    ? "Extensions are turned off on this server (extensions.enabled in config.yml), so none of these run."
    : "";
  const box = $("extList");
  box.replaceChildren();
  if (!list.length) {
    box.append(empty("No extensions yet. Put an extension's .jar in plugins/FightBot/extensions/ on the server."));
    return;
  }
  for (const x of list) {
    const what = [x.version ? "v" + x.version : null, x.author ? "by " + x.author : null, x.file].filter(Boolean).join(" · ");
    const row = el("div", { class: "ed-ext" + (x.ok ? "" : " refused") });
    const head = el("div", { class: "ed-ext-head" },
      el("div", { class: "ed-ext-name" },
        el("div", { class: "nm", text: x.name || x.file }),
        el("div", { class: "sub", text: what })),
      x.ok
        ? mcSwitch({ checked: x.on, disabled: readOnly || (data && data.enabled === false), label: "turn " + (x.name || x.file) + " on or off",
            onChange: v => setExtension(x, v) })
        : el("span", { class: "chip bad", text: "Refused" }));
    row.append(head);
    if (x.description) row.append(el("p", { class: "ed-ext-desc", text: x.description }));
    if (x.ok && x.status && !x.on) row.append(el("p", { class: "ed-ext-note", text: x.status }));
    if (!x.ok && (x.problems || []).length) {
      row.append(el("p", { class: "ed-ext-note", text: "FightBot won't run it: " + x.problems.join("; ") + "." }));
    }
    if (x.ok && (x.uses || []).length) {
      row.append(el("p", { class: "ed-ext-uses", text: "It can: " + x.uses.join(", ") + "." }));
    }
    if (x.on && (x.commands || []).length) {
      row.append(el("p", { class: "ed-ext-uses", text: "Commands: " + x.commands.map(c => "/fightbot " + c).join(", ") }));
    }
    box.append(row);
  }
}

async function setExtension(x, on) {
  if (readOnly) {
    toast("This server's editor is read-only, so it will not change anything.", true);
    loadExtensions().catch(() => {});
    return;
  }
  try {
    drawExtensions(await ed.setExtension(x.key, on));
    toast((x.name || x.file) + (on ? " is on." : " is off."));
  } catch (e) {
    toast(e.message, true);
    loadExtensions().catch(() => {});
  }
}

// Bots are only watched while they are on screen and this window is in front —
// a hidden tab has no business pulling a snapshot every two seconds.
let watching = false;
const needsBots = () => current === "bots" || current === "teams";
function watch(force = false) {
  if (!ed || ed.closed) return;
  const want = needsBots() && document.visibilityState === "visible";
  if (want === watching && !force) return;
  watching = want;
  ed.watchBots(want).catch(() => { watching = null; });
}

document.addEventListener("visibilitychange", () => {
  watch();
  if (document.visibilityState === "visible" && needsBots() && ed && !ed.closed) {
    loadBots().catch(() => {});
  }
});

/** The server stops sending when it has not heard from the page for a while
    (a sleeping laptop, a throttled tab). Ask again for what is still wanted. */
function resume() {
  if (!ed || ed.closed) return;
  if (needsBots() && document.visibilityState === "visible") watch(true);
  if (current === "debug" && liveOn()) ed.liveDebug(true).catch(() => {});
}

$("finish").addEventListener("click", async () => {
  if (!ed || ed.closed) return;
  if (!confirm("Close the editor? This link stops working — you can get another with /fightbot web.")) return;
  $("finish").disabled = true;
  await ed.close();
});

window.addEventListener("pagehide", () => {
  if (ed && !ed.closed && watching) ed.watchBots(false).catch(() => {});
});

// ====================================================== running commands

/** Everything the in-game menus do, the page does by sending the command.
    FightBot runs it as whoever opened the editor, with their permissions. */
async function run(line, { refresh = true } = {}) {
  if (readOnly) { toast("This server's editor is read-only, so it will not change anything.", true); return false; }
  try {
    const r = await ed.request("command", { line });
    say(r.command || line, r.output || []);
    if (refresh) await refreshAll();
    return true;
  } catch (e) {
    toast(e.message, true);
    return false;
  }
}

function say(command, out) {
  const box = $("cmdOut");
  box.append(document.createTextNode(
    "> /fightbot " + command + "\n" + (out.length ? out.join("\n") : "(nothing to say)") + "\n\n"));
  while (box.textContent.length > 40000 && box.firstChild && box.firstChild !== box.lastChild) {
    box.firstChild.remove();
  }
  $("cmdCard").hidden = !["bots", "teams", "emotes"].includes(current);
  box.scrollTop = box.scrollHeight;
}

$("cmdClear").addEventListener("click", () => {
  $("cmdOut").replaceChildren();
  $("cmdCard").hidden = true;
});

/** After anything that changes things: the pickers and the bot list. */
async function refreshAll() {
  await loadLists().catch(() => {});
  if (current === "bots") await loadBots().catch(() => {});
  if (current === "teams") drawTeams();
  if (viewingBot) await loadBotSwitches(viewingBot).catch(() => {});
}

async function loadLists() {
  lists = await ed.request("lists");
  fillPickers();
  if (current === "teams") drawTeams();      // drawTeams redraws the open panel too
}

// ---- the pickers ------------------------------------------------------

/** Rebuild a select, keeping what was chosen if it is still there. */
function options(id, items, { blank } = {}) {
  const s = $(id);
  if (!s) return;
  const keep = s.value;
  const all = (blank !== undefined ? [{ value: "", label: blank }] : []).concat(items);
  s.replaceChildren(...all.map(o => el("option", { value: o.value, text: o.label })));
  if (keep && all.some(o => o.value === keep)) s.value = keep;
  s.disabled = readOnly || !all.length;
}

const groupNames = () => Object.keys((lists && lists.groups) || {});
const routeNames = () => ((lists && lists.routes) || []).map(r => r.name);

/** "which bots": one of them, all of them, or a whole group. */
function whoList() {
  return botList.map(b => ({ value: b.name, label: b.name }))
    .concat([{ value: "--all", label: "every bot" }])
    .concat(groupNames().map(g => ({ value: "--group " + g, label: "group " + g })));
}

/** Anything a bot can be pointed at. */
function targetList(exclude) {
  const players = ((lists && lists.players) || []).map(p => ({ value: p, label: p + " (player)" }));
  const bots = botList.filter(b => !same(b.name, exclude)).map(b => ({ value: b.name, label: b.name + " (bot)" }));
  const groups = groupNames().map(g => ({ value: g, label: g + " (group)" }));
  return players.concat(bots, groups);
}

const slotList = rows => (rows || []).map(k =>
  ({ value: String(k.slot), label: k.slot + (k.label ? ": " + k.label : "") }));

/** Only the fixed selects live here. The group, route, kit and save screens
    build their own as they are drawn, so they are never stale. */
function fillPickers() {
  options("botTarget", targetList(viewingBot));
  options("botRoute", routeNames().map(r => ({ value: r, label: r })));
  options("botKit", slotList(lists && lists.kits));
  options("voiceBot", botList.map(b => ({ value: b.name, label: b.name }))
    .concat([{ value: "--all", label: "every bot" }]));
}

// ---- the little pieces the screens are built from ---------------------

/** What you last chose in each picker. Running a command redraws the screen it
    was on, and without this your choice would be thrown away every time. */
const chosen = new Map();

const picker = (items, label, key) => {
  const s = el("select", { class: "ed-input", disabled: readOnly || !items.length, "aria-label": label });
  s.replaceChildren(...items.map(o => el("option", { value: o.value, text: o.label })));
  if (key) {
    const was = chosen.get(key);
    if (was && items.some(o => o.value === was)) s.value = was;
    s.addEventListener("change", () => chosen.set(key, s.value));
  }
  return s;
};

const endPicker = key => picker(
  [{ value: "loop", label: "then loop" },
   { value: "back", label: "then walk back" },
   { value: "stop", label: "then stop" }],
  "at the end of the route", key);
const btn = (text, onclick) => el("button", { class: "btn sm", disabled: readOnly, text, onclick });
const ghost = (text, onclick) => el("button", { class: "btn ghost sm", disabled: readOnly, text, onclick });
const empty = text => el("div", { class: "ed-empty", text });

/** Put a spinning sword in a container while its list is on the way. Only
    when it is empty: redrawing a list you can already see should not flicker. */
function busy(box, what) {
  if (!box || box.firstChild) return;
  const line = el("div", { class: "ed-busy" },
    el("span", { class: "sword", "aria-hidden": "true" }), " " + what);
  box.replaceChildren(box.tagName === "TBODY"
    ? el("tr", {}, el("td", { colspan: "4" }, line))
    : line);
}

/** A row you click to open that thing's own screen. */
const pickRow = (title, sub, onClick) =>
  el("button", { class: "ed-pickrow", type: "button", onclick: onClick },
    el("span", { class: "nm", text: title }),
    el("span", { class: "sub", text: sub }));

// ============================================================== settings

let cfg = null, edits = {};

/** "mace.dive-height" reads better as "Dive height". */
const pretty = key => {
  const last = key.split(".").slice(-1)[0].replace(/-/g, " ");
  return last.charAt(0).toUpperCase() + last.slice(1);
};

async function loadSettings() {
  busy($("sections"), "Reading config.yml\u2026");
  cfg = await ed.getConfig();
  edits = {};
  renderSettings();
}

/** Which sections you had open. Saving rebuilds the whole list, and without
    this every one of them would snap shut — which also made the page shorter,
    so the browser dropped you at the bottom of it. */
const openSections = new Set();

function renderSettings({ keepPlace = false } = {}) {
  const box = $("sections");
  const y = window.scrollY;

  for (const d of document.querySelectorAll("details.ed-sec")) {
    const name = d.querySelector("summary span").textContent;
    if (d.open) openSections.add(name); else openSections.delete(name);
  }

  box.replaceChildren();
  const find = $("find").value.trim().toLowerCase();

  // config.yml's own order, grouped into its own sections
  const groups = new Map();
  for (const e of cfg.schema) {
    if (e.key === "config-version") continue;
    if (find && !(e.key + " " + (e.title || "") + " " + (e.help || "") + " " + (e.note || "") + " "
        + Object.values(e.optionHelp || {}).join(" ")).toLowerCase().includes(find)) continue;
    if (!groups.has(e.section)) groups.set(e.section, []);
    groups.get(e.section).push(e);
  }

  for (const [section, entries] of groups) {
    const body = el("div", { class: "body" });
    const help = entries[0].sectionHelp;
    // 6.6.0: a group of settings the server has locked for this editor (web.settings in config.yml)
    const locked = !groupOn(entries[0].groupKey);
    if (locked) {
      body.append(el("p", { class: "note gold ed-seclock",
        text: "This server lets you look at these settings here, but not change them. Its owner can change that in config.yml: web.settings."
          + entries[0].groupKey + "." }));
    }
    if (help && !find) body.append(el("p", { class: "ed-sechelp", text: help }));
    for (const e of entries) body.append(settingRow(e));
    const title = section || "Settings";
    box.append(el("details", { class: "ed-sec" + (locked ? " locked" : ""), open: (find || openSections.has(title)) ? true : undefined },
      el("summary", {}, el("span", { text: title }), locked ? el("em", { class: "ed-lockmark", text: "locked" }) : null), body));
  }

  if (!groups.size) {
    box.append(el("p", { class: "lede", text: find ? "No setting matches that." : "This server sent no settings." }));
  }
  updateSavebar();
  // Stay where you were reading. "instant" matters: the site sets
  // scroll-behavior:smooth, so without it the page glides off after a save.
  if (keepPlace) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
}

function settingRow(e) {
  const row = el("div", { class: "setting", "data-key": e.key });
  const value = e.key in edits ? edits[e.key] : cfg.values[e.key];
  // 6.6.0: fileOnly settings (who may use the editors, extensions) are changed in config.yml and nowhere else
  const disabled = readOnly || e.readOnly || e.fileOnly || !groupOn(e.groupKey);
  let input;

  const changed = v => {
    const same = JSON.stringify(v) === JSON.stringify(cfg.values[e.key]);
    if (same) delete edits[e.key]; else edits[e.key] = v;
    row.classList.toggle("changed", !same);
    row.classList.remove("bad");
    const why = row.querySelector(".why");
    if (why) why.remove();
    updateSavebar();
  };

  if (e.type === "boolean") {
    input = mcSwitch({ checked: !!value, disabled, label: e.key, onChange: changed });

  } else if (e.type === "choice") {
    input = el("select", { class: "ed-input", disabled, "aria-label": e.key },
      ...(e.options || []).map(o => el("option", { value: o, text: o })));
    input.value = value;
    input.addEventListener("change", () => { changed(input.value); markChoice(row, input.value); });

  } else if (e.type === "integer" || e.type === "number") {
    input = el("input", { type: "number", class: "ed-input", disabled, "aria-label": e.key,
      step: e.type === "integer" ? 1 : "any", min: e.min, max: e.max });
    input.value = value;
    input.addEventListener("input", () => { if (input.value !== "") changed(Number(input.value)); });

  } else if (e.type === "list") {
    input = el("textarea", { class: "ed-input", rows: 3, disabled, "aria-label": e.key,
      placeholder: "one per line" });
    input.value = (value || []).join("\n");
    input.addEventListener("input", () => changed(input.value.split("\n").map(s => s.trim()).filter(Boolean)));

  } else if (OFF_LIMITS.has(e.key)) {
    // A key that pays a bill somewhere. It is never sent to this page, and
    // this page will not set one either: it only says whether the server has
    // one. Put it in config.yml on the server, where it is read by nobody
    // but FightBot.
    input = el("div", { class: "ed-locked" },
      el("b", { text: cfg.secrets && cfg.secrets[e.key] ? "A key is set" : "No key set" }),
      el("span", { text: "Only from the server's config.yml, never from here." }));

  } else if (e.secret) {
    // the value itself never leaves the server: type to replace it
    input = el("input", { type: "password", class: "ed-input", disabled, autocomplete: "off",
      "aria-label": e.key, placeholder: cfg.secrets && cfg.secrets[e.key] ? "set — type to replace" : "not set" });
    input.addEventListener("input", () => changed(input.value));

  } else {
    input = el("input", { type: "text", class: "ed-input", disabled, "aria-label": e.key });
    input.value = value === undefined || value === null ? "" : value;
    input.addEventListener("input", () => changed(input.value));
  }

  const range = e.min !== undefined ? "  (" + e.min + "–" + e.max + ")" : "";
  row.append(
    el("div", {},
      el("div", { class: "name", text: (e.title || pretty(e.key))
        + (e.fileOnly ? " · only in config.yml" : e.readOnly ? " · read only" : "") }),
      el("div", { class: "key", text: e.key + range })),
    el("div", {}, input)
  );
  const help = [e.help, e.note].filter(Boolean).join("\n");
  if (help) row.append(el("p", { class: "help", text: help }));
  // 6.4.5: what each choice means, the one it's on marked
  if (e.type === "choice" && e.optionHelp && !e.choicesInHelp) {
    row.append(el("ul", { class: "ed-choices" },
      ...(e.options || []).map(o => el("li", { "data-choice": o },
        el("b", { text: o }), el("span", { text: " — " + (e.optionHelp[o] || "") })))));
    markChoice(row, value);
  }
  if (e.key in edits) row.classList.add("changed");
  return row;
}

function markChoice(row, value) {
  row.querySelectorAll(".ed-choices li").forEach(li =>
    li.classList.toggle("on", String(li.dataset.choice).toLowerCase() === String(value).toLowerCase()));
}

function updateSavebar() {
  const n = Object.keys(edits).length;
  $("savebar").hidden = n === 0;
  $("saveCount").textContent = n === 1 ? "1 change not saved" : n + " changes not saved";
}

$("find").addEventListener("input", renderSettings);
$("openAll").addEventListener("click", () => {
  document.querySelectorAll("details.ed-sec").forEach(d => { d.open = true; });
});
$("undo").addEventListener("click", () => { edits = {}; renderSettings({ keepPlace: true }); });

$("save").addEventListener("click", async () => {
  $("save").disabled = true;
  try {
    const r = await ed.setConfig(edits);
    const rejected = r.rejected || {};
    if (Object.keys(rejected).length) {
      // all or nothing: nothing was written, so keep the edits and mark them
      for (const [key, why] of Object.entries(rejected)) {
        const row = document.querySelector('.setting[data-key="' + CSS.escape(key) + '"]');
        if (!row) continue;
        row.classList.add("bad");
        if (!row.querySelector(".why")) row.append(el("p", { class: "why", text: why }));
      }
      toast("Nothing was saved. Fix the settings marked in red and save again.", true);
    } else {
      cfg = r;
      edits = {};
      renderSettings({ keepPlace: true });
      toast(r.changed
        ? "Saved " + r.changed + (r.changed === 1 ? " setting" : " settings") + ". FightBot reloaded them."
          + (r.note ? " " + r.note : "")
        : "Nothing had changed.");
    }
  } catch (e) {
    toast(e.message, true);
  } finally {
    $("save").disabled = false;
  }
});

// ================================================================== bots

let viewingBot = null;

async function loadBots() {
  busy($("bots"), "Looking for bots on the server\u2026");
  showBots(await ed.listBots());
}

/** A bot's face, cut out of its skin image with CSS. The image comes from
    Mojang, so the box spins until it arrives rather than sitting blank. */
function face(texture, small) {
  const f = el("div", { class: "ed-face" + (small ? " sm" : ""), role: "img", "aria-label": "skin" });
  if (!texture) return f;

  const url = "https://textures.minecraft.net/texture/" + texture;
  const spin = el("span", { class: "sword waiting", "aria-hidden": "true" });
  f.append(spin);

  const img = new Image();
  img.onload = () => { f.style.backgroundImage = "url(" + url + ")"; spin.remove(); };
  img.onerror = () => spin.remove();   // no skin to show: the plain box is the answer
  img.src = url;
  return f;
}

const describe = b => [
  b.doing + (b.targets && b.targets.length ? " " + b.targets.join(", ") : ""),
  b.route || null,
  b.world + " " + Math.round(b.x) + " " + Math.round(b.y) + " " + Math.round(b.z),
  b.group ? "group " + b.group : null,
  b.holding && b.holding !== "AIR" ? "holding " + b.holding.toLowerCase().replace(/_/g, " ") : null
].filter(Boolean).join(" · ");

/** The names we last saw, so a snapshot that only moved a bot a few blocks
    does not redraw a screen somebody is clicking on. */
let roster = "";
const rosterOf = bots => bots.map(b => b.name.toLowerCase()).sort().join(",");

function showBots(data) {
  botList = (data && data.bots) || [];
  fillPickers();

  // A bot spawned or died. The groups, routes and kits were built from the
  // old list and from FightBot's own lists, so both want asking again.
  const now = rosterOf(botList);
  if (now !== roster) {
    roster = now;
    if (ed && !ed.closed) loadLists().catch(() => {});   // this redraws Groups & kits
  }

  if (current !== "bots") return;

  // the one-bot panel keeps up with the snapshots too
  if (viewingBot) {
    const b = findBot(viewingBot);
    if (b) $("botInfo").textContent = describe(b);
    else { closeBot(); toast(viewingBot + " is not on the server any more."); }
  }

  $("botCount").textContent = botList.length + (botList.length === 1 ? " bot" : " bots")
    + (data && data.at ? " · " + new Date(data.at).toLocaleTimeString() : "");

  const box = $("bots");
  box.replaceChildren();
  if (!botList.length) {
    box.append(el("p", { class: "lede", text: "No bots right now. Spawn one above, or type /fightbot spawn in game." }));
    return;
  }

  for (const b of botList) {
    const pct = b.maxHealth ? Math.max(0, Math.min(100, (b.health / b.maxHealth) * 100)) : 0;

    const voice = el("select", { class: "ed-input", disabled: readOnly, "aria-label": "voice chat for " + b.name },
      // Voice Chat draws "muted" as the crossed-out speaker and calls it
      // deafened, so that is what it says here. The value sent is unchanged.
      ...[["talks", "talks"], ["muted", "deafened"], ["no-mod", "no mod"]]
        .map(([v, label]) => el("option", { value: v, text: "voice: " + label })));
    voice.value = b.voice || "no-mod";
    voice.addEventListener("change", () => ed.setPresence(b.name, voice.value).then(
      () => toast(b.name + ": voice " + voice.value),
      e => toast(e.message, true)));

    box.append(el("div", { class: "ed-bot" },
      face(b.skin),
      el("div", { class: "nm" }, b.name, el("small", { text: "  " + b.ping + " ms" })),
      el("div", { class: "ed-hp", title: b.health + " of " + b.maxHealth + " health" },
        el("i", { style: "width:" + pct + "%" })),
      el("div", { class: "what", text: describe(b) }),
      el("div", { class: "acts" },
        el("button", { class: "btn sm", text: "Open", onclick: () => openBot(b.name) }),
        el("button", { class: "btn ghost sm", disabled: readOnly, text: "Stop",
          onclick: () => ed.stopBot(b.name).then(
            r => toast(b.name + (r.stopped ? " stopped " + r.stopped : " was not doing anything")),
            e => toast(e.message, true)) }),
        el("button", { class: "btn sm danger", disabled: readOnly, text: "Remove",
          onclick: () => confirm("Remove " + b.name + "?")
            && ed.removeBot(b.name).then(showBots, e => toast(e.message, true)) }),
        voice)));
  }
}

$("botsRefresh").addEventListener("click", () => refreshAll().catch(e => toast(e.message, true)));
$("allStop").addEventListener("click", () => run("stop --all"));

// Spawning bots is deliberately not here: that stays in game, with someone who
// has fightbot.use standing on the server.

// ---- one bot ----------------------------------------------------------

async function openBot(name) {
  viewingBot = name;
  $("botsAll").hidden = true;
  $("botPanel").hidden = false;
  $("botName").textContent = name;
  const b = findBot(name);
  $("botInfo").textContent = b ? describe(b) : "";
  fillPickers();
  for (const id of ["botFight", "botStop", "botRoam", "botPatrol", "botFree",
                    "botGiveKit", "botStoreKit", "botRemove"]) {
    const b = $(id);
    if (b) b.disabled = readOnly;
  }
  await loadBotSwitches(name);
}

function closeBot() {
  viewingBot = null;
  $("botPanel").hidden = true;
  $("botsAll").hidden = false;
  fillPickers();
}

$("botBack").addEventListener("click", closeBot);

/** Is the server running at least this FightBot ("6.4.0")? A Spigot build
    says "6.4.0-spigot", which counts the same. */
function atLeast(want) {
  const have = String((status && status.fightbot) || "0").split("-")[0].split(".").map(Number);
  const need = want.split(".").map(Number);
  for (let i = 0; i < need.length; i++) {
    if ((have[i] || 0) !== need[i]) return (have[i] || 0) > need[i];
  }
  return true;
}

/** Who a fight is against, the way /fightbot fight says it from 6.4.0: a
    player by name, a bot after --bot, a group after --group. Before 6.4.0 a
    bot went by its plain name, and a group couldn't be fought from here. */
function fightArg(t) {
  if (isGroup(t)) return "--group " + groupKey(t);
  if (findBot(t) && atLeast("6.4.0")) return "--bot " + t;
  return t;
}

/** A player in /fightbot groupadd and groupremove: after --player from 6.4.4,
    where a plain name is a bot. Older servers take the plain name. */
const playerArg = n => atLeast("6.4.4") ? "--player " + n : n;

/** A patrol target: from 6.4.4 a plain name is a player, a bot goes after
    --bot and a group after --group. Older servers take the plain name. */
function targetArg(t) {
  if (!atLeast("6.4.4")) return t;
  if (isGroup(t)) return "--group " + groupKey(t);
  if (findBot(t)) return "--bot " + t;
  return t;
}

$("botFight").addEventListener("click", () => {
  const t = $("botTarget").value;
  if (!t) return toast("Nobody to fight: no players, bots or groups.", true);
  if (isGroup(t) && !atLeast("6.4.0")) return toast("Fighting a whole group needs FightBot 6.4.0 or newer on the server.", true);
  run("fight " + viewingBot + " " + fightArg(t));
});
$("botStop").addEventListener("click", () => run("stop " + viewingBot));
$("botRoam").addEventListener("click", () => {
  if (!$("botRoute").value) return toast("Make a route in game first.", true);
  run("roamingstart " + viewingBot + " " + $("botRoute").value + " " + $("botEnd").value);
});
$("botPatrol").addEventListener("click", () => {
  if (!$("botRoute").value) return toast("Make a route in game first.", true);
  run("patrollingstart " + viewingBot + " " + $("botRoute").value + " " + $("botEnd").value);
});
$("botFree").addEventListener("click", () => run("roamingfree " + viewingBot));
$("botGiveKit").addEventListener("click", () => {
  if (!$("botKit").value) return toast("No kits stored yet.", true);
  run("kit " + viewingBot + " " + $("botKit").value);
});
$("botStoreKit").addEventListener("click", () => {
  if (!$("botKit").value) return toast("No kit slot to store it in.", true);
  run("saveload " + viewingBot + " " + $("botKit").value);
});
$("botRemove").addEventListener("click", async () => {
  if (!confirm("Remove " + viewingBot + "?")) return;
  const name = viewingBot;
  closeBot();
  await run("remove " + name);
});

/** The switches from the bot's in-game settings screen. */
async function loadBotSwitches(name) {
  const box = $("botSwitches");
  // Only say "reading" the first time. Every command reloads these, and
  // blanking them each time made the whole list flicker.
  if (!box.firstChild) {
    box.append(el("p", { class: "lede" },
      el("span", { class: "sword", "aria-hidden": "true" }), " Reading its settings…"));
  }
  let r;
  try {
    r = await ed.request("bot.settings", { name });
  } catch (e) {
    box.replaceChildren(el("p", { class: "lede", text: e.message }));
    return;
  }
  if (!same(viewingBot, name)) return;   // they moved on while it loaded

  box.replaceChildren();
  const rows = r.settings || [];
  if (!rows.length) {
    box.append(el("p", { class: "lede", text: "This server sent no switches for this bot." }));
    return;
  }
  for (const s of rows) {
    box.append(el("div", { class: "ed-switch" + (s.own ? " own" : ""), "data-key": s.key },
      el("div", {},
        el("div", { class: "name", text: s.label || s.key }),
        s.what ? el("div", { class: "what", text: s.what }) : null,
        s.own
          ? el("button", { class: "btn ghost tiny", disabled: readOnly,
              text: "This bot only — follow the server again",
              onclick: () => flipBot(name, s.key, null) })
          : null),
      mcSwitch({ checked: !!s.value, disabled: readOnly, label: s.label || s.key,
        onChange: v => flipBot(name, s.key, v) })));
  }
}

async function flipBot(name, key, value) {
  if (readOnly) return;
  try {
    await ed.request("bot.settings", { name, key, value });
    toast(value === null ? "Back to the server's setting." : "Saved for " + name + ".");
  } catch (e) {
    toast(e.message, true);
  }
  await loadBotSwitches(name);
}

// ===================================================== groups, routes, kits
// Four short lists. Click one and it gets a screen of its own, the way the
// in-game menus work, rather than every control being on show at once.

let team = null;   // { kind: "group"|"route"|"kit"|"save", id, given }

async function loadTeams() {
  busy($("groups"), "Reading your groups\u2026");
  busy($("routes"), "Reading your routes\u2026");
  busy($("kits"), "Reading your kits\u2026");
  busy($("saves"), "Reading your saves\u2026");
  if (!lists) await loadLists();
  // the member heads and the pick lists both need to know who is actually here
  try { showBots(await ed.listBots()); } catch (e) { /* carry on with what we have */ }
  drawTeams();
}

function drawTeams() {
  if (team) { drawTeamPanel(); return; }

  const groups = Object.entries((lists && lists.groups) || {});
  $("groupCount").textContent = groups.length + (groups.length === 1 ? " group" : " groups");
  const g = $("groups");
  g.replaceChildren();
  if (!groups.length) g.append(empty("No groups yet. Make one below."));
  for (const [name, members] of groups) {
    g.append(pickRow(name,
      members.length ? members.length + (members.length === 1 ? " bot" : " bots") : "empty",
      () => openTeam("group", name)));
  }

  const routes = (lists && lists.routes) || [];
  $("routeCount").textContent = routes.length + (routes.length === 1 ? " route" : " routes");
  const r = $("routes");
  r.replaceChildren();
  if (!routes.length) {
    r.append(empty("No routes yet. Make one in game with /fightbot roamingroutecreate <name>."));
  }
  for (const route of routes) {
    const t = (route.targets || []).length;
    r.append(pickRow(route.name,
      (route.points || 0) + (route.points === 1 ? " point" : " points")
        + (t ? " · " + t + (t === 1 ? " target" : " targets") : ""),
      () => openTeam("route", route.name)));
  }

  const kits = (lists && lists.kits) || [];
  const kBox = $("kits");
  kBox.replaceChildren();
  if (!kits.length) {
    kBox.append(empty("No kits stored yet. Open a bot and store its gear in a slot."));
  }
  for (const row of kits) {
    kBox.append(pickRow("Slot " + row.slot, row.label || "(no label)",
      () => openTeam("kit", String(row.slot))));
  }

  // Saves spawn bots, so FightBot refuses every save command from the web.
  // They are listed here to be read, not opened.
  const saves = (lists && lists.saves) || [];
  const sBox = $("saves");
  sBox.replaceChildren();
  if (!saves.length) {
    sBox.append(empty("Nothing stored. Use /fightbot savegear <bot> <slot> in game."));
  }
  for (const row of saves) {
    sBox.append(el("div", { class: "ed-memrow read" },
      el("div", { class: "nm" }, "Slot " + row.slot,
        el("div", { class: "sub", text: row.label || "(no label)" })),
      el("span", { class: "sub", text: "/fightbot save " + row.slot })));
  }
}

function openTeam(kind, id) {
  team = { kind, id, given: new Set() };
  $("teamsAll").hidden = true;
  $("teamPanel").hidden = false;
  drawTeamPanel();
  window.scrollTo(0, 0);
}

function closeTeam() {
  team = null;
  $("teamPanel").hidden = true;
  $("teamsAll").hidden = false;
  drawTeams();
}

$("teamBack").addEventListener("click", closeTeam);

function drawTeamPanel() {
  if (!team) return;
  const body = $("teamBody");
  body.replaceChildren();
  if (team.kind === "group") groupPanel(body);
  else if (team.kind === "route") routePanel(body);
  else slotPanel(body);
}

/** A row with a bot's face, what it is doing, and one button. */
function botRow(name, label, onAction, quiet) {
  const b = findBot(name);
  return el("div", { class: "ed-memrow" },
    face(b && b.skin, true),
    // show the bot's own spelling of its name when it is here
    el("div", { class: "nm" }, b ? b.name : name,
      el("div", { class: "sub", text: b ? describe(b) : "not on the server right now" })),
    el("button", { class: "btn sm" + (quiet ? " ghost" : ""), disabled: readOnly,
      text: label, onclick: onAction }));
}

/** A row for somebody who is playing, rather than a bot. */
function playerRow(name, label, onAction, { quiet = false, sub } = {}) {
  return el("div", { class: "ed-memrow" },
    el("div", { class: "ed-face sm tile person", "aria-hidden": "true", text: name.slice(0, 1).toUpperCase() }),
    el("div", { class: "nm" }, name,
      el("div", { class: "sub", text: sub || (listHas(lists && lists.players, name)
        ? "a player, online now" : "a player, not online right now") })),
    el("button", { class: "btn sm" + (quiet ? " ghost" : ""), disabled: readOnly,
      text: label, onclick: onAction }));
}

const skinOf = name => {
  const b = findBot(name);
  return b ? b.skin : null;
};

const groupKey = name => groupNames().find(g => same(g, name)) || null;
const isGroup = name => !!groupKey(name);

/** A head for a bot or a player, a lettered tile for a whole group. */
const avatar = name => isGroup(name)
  ? el("div", { class: "ed-face sm tile", "aria-hidden": "true", text: name.slice(0, 1).toUpperCase() })
  : face(skinOf(name), true);

/** Is a route's target actually around at the moment? */
function targetState(name) {
  const bot = findBot(name);
  if (bot) return { here: true, what: "a bot, on the server now", skin: bot.skin };
  if (listHas(lists && lists.players, name)) {
    return { here: true, what: "a player, online now", skin: null };
  }
  const g = groupKey(name);
  if (g) {
    const n = lists.groups[g].length;
    return { here: n > 0, skin: null,
      what: n ? "a group, " + n + (n === 1 ? " bot in it" : " bots in it") : "a group, empty right now" };
  }
  return { here: false, skin: null, what: "not on the server right now" };
}

// ---- one group --------------------------------------------------------

function groupPanel(body) {
  const name = team.id;
  const members = (lists && lists.groups && lists.groups[name]) || null;
  if (!members) { closeTeam(); return; }   // it was deleted while open

  // A group holds players as well as bots from 6.0.0. A member that is not a
  // bot on the server, but is somebody online, is a player on its team.
  const players = members.filter(n => !findBot(n) && listHas(lists && lists.players, n));
  const bots = members.filter(n => !listHas(players, n));

  $("teamTitle").textContent = "Group: " + name;
  $("teamInfo").textContent = members.length
    ? [bots.length + (bots.length === 1 ? " bot" : " bots"),
       players.length ? players.length + (players.length === 1 ? " player" : " players") : null
      ].filter(Boolean).join(" and ") + " in it."
    : "Nothing in it yet.";

  body.append(el("h3", { class: "ed-sub", text: "In this group" }));
  const inBox = el("div", { class: "ed-rows" });
  if (!members.length) inBox.append(empty("Empty. Add a bot or a player below."));
  for (const n of bots) {
    inBox.append(botRow(n, "Take out", () => run("groupremove " + name + " " + n), true));
  }
  for (const n of players) {
    inBox.append(playerRow(n, "Take out", () => run("groupremove " + name + " " + playerArg(n)),
      { quiet: true, sub: "a player, on this group's side" }));
  }
  body.append(inBox);

  // A bot that died or was removed leaves its name behind in the group. A
  // player who logged off does too, but they come back, so only bots count.
  const gone = bots.filter(n => !findBot(n));
  if (gone.length) {
    body.append(el("p", { class: "ed-hint" },
      gone.length === 1
        ? "1 bot in this group is not on the server any more."
        : gone.length + " bots in this group are not on the server any more.",
      " ",
      el("button", { class: "btn sm", disabled: readOnly,
        text: gone.length === 1 ? "Take it out" : "Take them out",
        onclick: async () => {
          for (const n of gone) await run("groupremove " + name + " " + n, { refresh: false });
          await refreshAll();
          toast(gone.length + (gone.length === 1 ? " bot" : " bots") + " taken out of " + name + ".");
        } })));
  }

  const free = botList.filter(b => !listHas(members, b.name));
  body.append(el("h3", { class: "ed-sub", text: "Add a bot" }));
  if (atLeast("6.4.0")) {
    // 6.4.0: "--all" is every bot that isn't in a group yet, and a whole
    // group can be moved in. "Every bot" is the old --all, one at a time.
    const loose = free.filter(b => !b.group);
    const others = groupNames().filter(g => !same(g, name));
    const row = el("div", { class: "ed-row" });
    if (loose.length) {
      row.append(btn("Add every free bot (" + loose.length + ")", () => run("groupadd " + name + " --all")));
    }
    if (free.length > loose.length) {
      row.append(ghost("Add every bot (" + free.length + ")", async () => {
        if (!confirm("Put all " + free.length + " bots in " + name + "? Bots in other groups move here.")) return;
        for (const b of free) await run("groupadd " + name + " " + b.name, { refresh: false });
        await refreshAll();
      }));
    }
    if (others.length) {
      const from = picker(others.map(g => ({ value: g, label: g })), "group to move in", "group-move");
      row.append(from, ghost("Move that group in", () => from.value
        && run("groupadd " + name + " --group " + from.value)));
    }
    if (row.firstChild) {
      body.append(el("p", { class: "ed-hint", text: "Free bots aren't in any group. "
        + "Moving a group in brings its bots and players here, and leaves that group empty." }));
      body.append(row);
    }
  } else if (free.length > 1) {
    body.append(el("p", { class: "ed-hint" },
      free.length + " bots are not in this group.", " ",
      el("button", { class: "btn sm", disabled: readOnly, text: "Put every bot in it",
        onclick: () => run("groupadd " + name + " --all") })));
  }
  const addBox = el("div", { class: "ed-rows" });
  if (!free.length) {
    addBox.append(empty(botList.length
      ? "Every bot on the server is already in this group."
      : "No bots on the server. Spawn one in game with /fightbot spawn."));
  }
  for (const b of free) {
    addBox.append(botRow(b.name, b.group ? "Move it here" : "Add",
      () => run("groupadd " + name + " " + b.name)));
  }
  body.append(addBox);

  // Players fight on the group's side. With groups.friendly-fire off (the
  // default), its bots never turn on them.
  const whoIsFree = ((lists && lists.players) || []).filter(n => !listHas(members, n));
  body.append(el("h3", { class: "ed-sub", text: "Add a player" }));
  const playBox = el("div", { class: "ed-rows" });
  if (!whoIsFree.length) {
    playBox.append(empty(((lists && lists.players) || []).length
      ? "Everyone online is already in this group."
      : "Nobody else is online. A player has to be on the server to join a group."));
  }
  for (const n of whoIsFree) {
    playBox.append(playerRow(n, "Add", () => run("groupadd " + name + " " + playerArg(n))));
  }
  body.append(playBox);

  body.append(el("h3", { class: "ed-sub", text: "What this group does" }));

  const target = picker(targetList().filter(t => !same(t.value, name)), "who to fight", "group-target");
  body.append(el("div", { class: "ed-row" }, target,
    btn("Set them on this", () => target.value
      ? run(atLeast("6.4.0") ? "fight --group " + name + " " + fightArg(target.value)
          : "groupfight " + name + " " + target.value)
      : toast("Nobody to fight.", true)),
    ghost("Stop them", () => run("groupstop " + name))));

  const route = picker(routeNames().map(r => ({ value: r, label: r })), "route", "group-route");
  const end = endPicker("end");
  body.append(el("div", { class: "ed-row" }, route, end,
    btn("Walk the route", () => route.value
      ? run("roamingstart --group " + name + " " + route.value + " " + end.value)
      : toast("Make a route in game first.", true)),
    btn("Patrol it", () => route.value
      ? run("patrollingstart --group " + name + " " + route.value + " " + end.value)
      : toast("Make a route in game first.", true))));

  const kit = picker(slotList(lists && lists.kits), "kit", "group-kit");
  body.append(el("div", { class: "ed-row" }, kit,
    btn("Give them this kit", () => kit.value
      ? run("kit --group " + name + " " + kit.value)
      : toast("No kits stored yet.", true))));

  body.append(el("div", { class: "ed-danger" },
    el("button", { class: "btn sm danger", disabled: readOnly, text: "Delete this group",
      onclick: () => confirm("Delete the group " + name + "? Its bots are freed.")
        && run("groupdel " + name) })));
}

// ---- one route --------------------------------------------------------

function routePanel(body) {
  const route = ((lists && lists.routes) || []).find(r => r.name === team.id);
  if (!route) { closeTeam(); return; }

  $("teamTitle").textContent = "Route: " + route.name;
  $("teamInfo").textContent = (route.points || 0) + (route.points === 1 ? " point." : " points.")
    + " Points are placed in game, standing where you want each one.";

  const targets = route.targets || [];
  body.append(el("h3", { class: "ed-sub", text: "Who patrols on this route go after" }));
  body.append(el("p", { class: "lede", text:
    "FightBot drops a target that has gone by itself, so this list is who patrols are actually "
    + "hunting. Anything that slipped through is marked." }));

  const tBox = el("div", { class: "ed-rows" });
  if (!targets.length) tBox.append(empty("Nobody. Patrols on this route will not go after anyone."));
  for (const t of targets) {
    const st = targetState(t);
    tBox.append(el("div", { class: "ed-memrow" + (st.here ? "" : " gone") },
      avatar(t),
      el("div", { class: "nm" }, t, el("div", { class: "sub", text: st.what })),
      el("button", { class: "btn ghost sm", disabled: readOnly, text: "Remove",
        onclick: () => run("patrollingtargetdel " + route.name + " " + t) })));
  }
  body.append(tBox);

  const free = targetList().filter(t => !listHas(targets, t.value));
  body.append(el("h3", { class: "ed-sub", text: "Add a target" }));
  const aBox = el("div", { class: "ed-rows" });
  if (!free.length) aBox.append(empty("Nobody left to add."));
  for (const t of free) {
    aBox.append(el("div", { class: "ed-memrow" },
      avatar(t.value),
      el("div", { class: "nm" }, t.label),
      el("button", { class: "btn sm", disabled: readOnly, text: "Add",
        onclick: () => run("patrollingtargetadd " + route.name + " " + targetArg(t.value)) })));
  }
  body.append(aBox);

  body.append(el("h3", { class: "ed-sub", text: "Send bots along it" }));
  const who = picker(whoList(), "which bots", "route-who");
  const end = endPicker("end");
  body.append(el("div", { class: "ed-row" }, who, end));
  body.append(el("div", { class: "ed-row" },
    btn("Walk it", () => run("roamingstart " + who.value + " " + route.name + " " + end.value)),
    btn("Patrol it", () => run("patrollingstart " + who.value + " " + route.name + " " + end.value)),
    ghost("Stop them", () => run("roamingstop " + who.value))));

  body.append(el("div", { class: "ed-danger" },
    el("button", { class: "btn sm danger", disabled: readOnly, text: "Delete this route",
      onclick: () => confirm("Delete the route " + route.name + "? Bots walking it stop.")
        && run("roamingroutedel " + route.name) })));
}

// ---- one kit or save --------------------------------------------------

function slotPanel(body) {
  const row = ((lists && lists.kits) || []).find(r => String(r.slot) === team.id);
  if (!row) { closeTeam(); return; }

  $("teamTitle").textContent = "Kit " + row.slot;
  $("teamInfo").textContent = row.label || "(nothing stored in it yet)";

  {
    body.append(el("h3", { class: "ed-sub", text: "Give it to a bot" }));
    body.append(el("p", { class: "lede", text:
      "Click a bot and it takes the kit, replacing what it carries, then drops off this list. "
      + "A bot that is busy is skipped — stop it first." }));

    const box = el("div", { class: "ed-rows" });
    const left = botList.filter(b => !team.given.has(b.name.toLowerCase()));
    if (!left.length) {
      box.append(empty(botList.length ? "Every bot has had it." : "No bots on the server."));
    }
    for (const b of left) {
      box.append(botRow(b.name, "Give it", async () => {
        if (await run("kit " + b.name + " " + row.slot, { refresh: false })) {
          team.given.add(b.name.toLowerCase());
          drawTeamPanel();
        }
      }));
    }
    body.append(box);

    const g = picker(groupNames().map(n => ({ value: n, label: n })), "group", "kit-group");
    body.append(el("div", { class: "ed-row" },
      el("span", { class: "ed-lab", text: "Or a whole group" }), g,
      btn("Give it to them", () => g.value
        ? run("kit --group " + g.value + " " + row.slot)
        : toast("No groups yet.", true))));
  }

  const b = picker(botList.map(x => ({ value: x.name, label: x.name })), "bot", "slot-bot");
  body.append(el("h3", { class: "ed-sub", text: "Or store a bot's gear here instead" }));
  body.append(el("div", { class: "ed-row" }, b,
    btn("Store it", () => b.value
      ? run("saveload " + b.value + " " + row.slot)
      : toast("No bots on the server.", true))));

  body.append(el("div", { class: "ed-danger" },
    el("button", { class: "btn sm danger", disabled: readOnly, text: "Delete this kit",
      onclick: () => confirm("Delete kit " + row.slot + "?") && run("delload " + row.slot) })));
}

$("groupCreate").addEventListener("click", async () => {
  const name = $("groupNew").value.trim();
  if (!name) return toast("Give the group a name first.", true);
  if (!/^[A-Za-z0-9_-]+$/.test(name)) return toast("Letters, numbers, - and _ only, with no spaces.", true);
  if (await run("groupcreate " + name)) {
    $("groupNew").value = "";
    openTeam("group", name);
  }
});

// ================================================================= skins

async function loadSkins() {
  busy($("skins"), "Reading the skins folder\u2026");
  showSkins(await ed.listSkins());
}

let openSkinFile = null;

function showSkins(d) {
  // the skin being looked at may have just been deleted, or replaced
  if (openSkinFile) {
    const still = d.files.find(f => f.file === openSkinFile);
    if (!still) closeSkin();
    else if (still.texture && still.texture !== openSkinTexture) openSkin(still);
  }

  $("skinStatus").textContent = [
    "Skin source: " + d.source + (d.folderMode ? "" : " — bots will not wear this folder until it is 'folder'"),
    d.signing ? "signing " + d.signDone + " of " + d.signTotal + "…" : null,
    d.signProblem || null,
    d.signFailed ? d.signFailed + " could not be signed" : null
  ].filter(Boolean).join(" · ");

  const t = $("skins");
  t.replaceChildren();
  if (!d.files.length) {
    t.append(el("tr", {}, el("td", { class: "muted", colspan: "3", text: "No skins in the folder yet." })));
    return;
  }
  for (const f of d.files) {
    const name = f.texture
      ? el("button", { class: "ed-link", text: f.file, title: "See it as a model",
          onclick: () => openSkin(f) })
      : el("b", { text: f.file });
    t.append(el("tr", {},
      el("td", { class: "facecell" }, face(f.texture, true)),
      el("td", {}, name),
      el("td", { class: "muted", text: [
        f.kind === "image" ? (f.signed ? "signed, ready" : "waiting to be signed") : "signed (.yml)",
        kb(f.bytes),
        f.texture ? null : "nothing to show until it is signed"
      ].filter(Boolean).join(" · ") }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", disabled: readOnly, text: "Delete",
          onclick: () => confirm("Delete " + f.file + "?")
            && ed.deleteSkin(f.file).then(showSkins, e => toast(e.message, true)) }))));
  }
}

// ---- one skin, as a model ---------------------------------------------

let shown = null;          // the model on screen, so it can be stopped

/** The model, with its own controls: turn it, spin it, and the second layer
    (the hat and jacket) on or off. Built for anything with a skin image —
    a file in the folder, or the one you are about to upload. */
function skinViewer(url, { label, slim = false, flat = true, info = [] } = {}) {
  if (shown) shown.stop();

  const model = skinModel(url, { label, slim, height: 300 });
  shown = model;

  const layers = mcSwitch({
    checked: true, label: "second layer", onChange: v => model.setLayers(v)
  });
  const slimSw = mcSwitch({
    checked: slim, label: "slim arms", onChange: v => model.setSlim(v)
  });
  const deepSw = mcSwitch({
    checked: true, label: "3D layers", onChange: v => model.setLayers3d(v)
  });
  const spinBtn = el("button", { class: "btn sm ghost", text: "Spin it",
    onclick: () => { spinBtn.textContent = model.spin() ? "Stop spinning" : "Spin it"; } });

  // the pixels auto-tell us whether these are Alex's narrower arms
  detectSlim(url).then(v => {
    if (v === null || v === slimSw.input.checked) return;
    slimSw.input.checked = v;
    slimSw.querySelector(".word").textContent = v ? "ON" : "OFF";
    model.setSlim(v);
  });

  const side = el("div", { class: "ed-skinside" },
    el("h3", { class: "ed-sub", text: "The image" }),
    flat ? el("img", { class: "ed-skinflat", src: url, alt: "the whole skin image" }) : null,
    ...info.map(line => el("p", { class: "sk-tip", text: line })),
    el("h3", { class: "ed-sub", text: "Show" }),
    el("div", { class: "ed-row" }, el("span", { class: "ed-lab", text: "Second layer" }), layers),
    el("div", { class: "ed-row" }, el("span", { class: "ed-lab", text: "3D layers" }), deepSw),
    el("div", { class: "ed-row" }, el("span", { class: "ed-lab", text: "Slim arms" }), slimSw),
    el("div", { class: "ed-row" }, spinBtn,
      el("button", { class: "btn sm ghost", text: "Face me", onclick: () => model.reset() })));

  return el("div", { class: "ed-skinview" },
    el("div", { class: "shot" }, model,
      el("p", { class: "sk-tip", text: "Drag it to turn it round. Arrow keys work too." })),
    side);
}

let openSkinTexture = null;

function openSkin(f) {
  const url = "https://textures.minecraft.net/texture/" + f.texture;
  openSkinFile = f.file;
  openSkinTexture = f.texture;
  $("skinTitle").textContent = f.file;
  $("skinNote").textContent = [
    f.kind === "image" ? "an image in the skins folder" : "signed skin data (.yml)",
    kb(f.bytes)
  ].filter(Boolean).join(" · ");
  const view = $("skinView");
  view.replaceChildren(skinViewer(url, { label: f.file + ", as a model" }));
  $("skinPanel").hidden = false;
  $("skinList").hidden = true;
  $("skinPanel").scrollIntoView({ block: "start", behavior: "instant" });
}

function closeSkin() {
  openSkinFile = null;
  openSkinTexture = null;
  if (shown) { shown.stop(); shown = null; }
  $("skinView").replaceChildren();
  $("skinPanel").hidden = true;
  $("skinList").hidden = false;
}

$("skinBack").addEventListener("click", closeSkin);

/* Previewing what you picked happens entirely in the browser — nothing is
   sent until you press Upload. Images go in as data: URLs and sound as a
   blob:, which is exactly what this page's Content-Security-Policy allows. */

let skinOk = false;

$("skinFile").addEventListener("change", async () => {
  const f = $("skinFile").files[0];
  if (f && !$("skinName").value) $("skinName").value = slug(f.name.replace(/\.png$/i, ""));
  await showSkinPreview(f);
});

async function showSkinPreview(f) {
  const box = $("skinPreview");
  skinOk = false;
  box.replaceChildren();
  box.hidden = !f;
  if (!f) return;

  box.append(el("div", { class: "ed-busy" },
    el("span", { class: "sword", "aria-hidden": "true" }), " Looking at it\u2026"));

  let url, w, h;
  try {
    url = await new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => no(new Error("could not read it"));
      r.readAsDataURL(f);
    });
    ({ w, h } = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight });
      i.onerror = () => no(new Error("that is not an image this browser can open"));
      i.src = url;
    }));
  } catch (e) {
    box.replaceChildren(el("p", { class: "ed-bad", text: e.message }));
    return;
  }

  const rightSize = w === 64 && (h === 64 || h === 32);
  const tooBig = f.size > 262144;
  skinOk = rightSize && !tooBig;

  const facts = [
    f.name,
    w + " \u00d7 " + h + " \u00b7 " + kb(f.size),
    rightSize ? "the right size for a skin" : "a skin has to be 64 \u00d7 64, or an old 64 \u00d7 32",
    tooBig ? "over the 256 KB limit" : null
  ].filter(Boolean);

  if (!rightSize) {
    // not a skin: say so, and show the picture rather than a mangled model
    const head = el("div", { class: "ed-face big", role: "img", "aria-label": "the image you picked" });
    head.style.backgroundImage = "url(" + url + ")";
    box.replaceChildren(el("div", { class: "ed-preview" },
      head,
      el("img", { class: "ed-skinwhole", src: url, alt: "the image, " + w + " by " + h }),
      el("div", { class: "ed-previnfo" },
        el("div", { class: "name", text: f.name }),
        el("div", { class: "sub", text: w + " \u00d7 " + h + " \u00b7 " + kb(f.size) }),
        el("div", { class: "sub bad",
          text: "a skin has to be 64 \u00d7 64, or an old 64 \u00d7 32" }),
        tooBig ? el("div", { class: "sub bad", text: "over the 256 KB limit" }) : null)));
    return;
  }

  // it is a skin: turn it around before sending it
  box.replaceChildren(skinViewer(url, {
    label: "the skin you picked, as a model",
    info: facts
  }));
}

let voiceUrl = null;

$("voiceFile").addEventListener("change", () => {
  const f = $("voiceFile").files[0];
  if (f && !$("voiceName").value) $("voiceName").value = slug(f.name.replace(/\.[^.]+$/, ""));
  showVoicePreview(f);
});

function showVoicePreview(f) {
  const box = $("voicePreview");
  box.replaceChildren();
  if (voiceUrl) { URL.revokeObjectURL(voiceUrl); voiceUrl = null; }
  box.hidden = !f;
  if (!f) return;

  voiceUrl = URL.createObjectURL(f);
  const player = el("audio", { controls: true, src: voiceUrl, class: "ed-audio" });
  const info = el("div", { class: "ed-previnfo" },
    el("div", { class: "name", text: f.name }),
    el("div", { class: "sub", text: kb(f.size) + (f.size > 3 * 1048576 ? " \u00b7 over the 3 MB limit" : "") }));

  player.addEventListener("loadedmetadata", () => {
    const secs = Math.round(player.duration * 10) / 10;
    const max = voiceMax || 15;
    info.append(el("div", { class: secs > max ? "sub bad" : "sub good",
      text: secs + "s" + (secs > max ? " \u2014 lines are cut off after " + max + "s" : "") }));
  });
  player.addEventListener("error", () => {
    info.append(el("div", { class: "sub",
      text: "this browser cannot play it, so it will be converted to a WAV when you upload" }));
  });

  box.replaceChildren(el("div", { class: "ed-preview" }, player, info));
}

$("skinUpload").addEventListener("click", async () => {
  const f = $("skinFile").files[0];
  if (!f) return toast("Pick a PNG first.", true);
  if (!$("skinName").value.trim()) return toast("Give it a name.", true);
  const btn = $("skinUpload");
  btn.disabled = true;
  try {
    if (!skinOk) return toast("That image is not a 64 \u00d7 64 skin \u2014 see what is wrong under the picker.", true);
    const bytes = new Uint8Array(await f.arrayBuffer());
    let r;
    try {
      r = await ed.uploadSkin($("skinName").value.trim(), bytes);
    } catch (e) {
      if (!/already/.test(e.message) || !confirm(e.message + "\n\nReplace it?")) throw e;
      r = await ed.uploadSkin($("skinName").value.trim(), bytes, true);
    }
    showSkins(r);
    $("skinFile").value = "";
    $("skinName").value = "";
    showSkinPreview(null);
    toast(r.note || "Saved " + (r.saved || "it") + ".");
  } catch (e) {
    toast(e.message, true);
  } finally {
    btn.disabled = false;
  }
});

// ======================================================= skin packs (6.4.12)
/* Skin packs people shared on the website's Extensions page, read straight
   from the site's database (anyone may read what's live - no sign in), and
   sent to this server in batches: added to its skins, or in their place.
   Only 64x64 PNG skins go, and the server checks each one again. */

const FIRESTORE = "https://firestore.googleapis.com/v1/projects/pfbwebsite-45ce2/databases/(default)/documents";
const PACK_BATCH = 20;

const fsVal = v => v == null ? null
  : "stringValue" in v ? v.stringValue
  : "integerValue" in v ? Number(v.integerValue)
  : "doubleValue" in v ? v.doubleValue
  : "booleanValue" in v ? v.booleanValue
  : "timestampValue" in v ? Date.parse(v.timestampValue) : null;
const fsDoc = d => {
  const o = { id: String(d.name || "").split("/").pop() };
  for (const [k, v] of Object.entries(d.fields || {})) o[k] = fsVal(v);
  return o;
};

async function livePacks() {
  const eq = (f, v) => ({ fieldFilter: { field: { fieldPath: f }, op: "EQUAL", value: { stringValue: v } } });
  const r = await fetch(FIRESTORE + ":runQuery", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "projects" }],
      where: { compositeFilter: { op: "AND", filters: [eq("kind", "skins"), eq("status", "live")] } }, limit: 300 } })
  });
  if (!r.ok) throw new Error("The website's skin packs didn't load (" + r.status + ").");
  return (await r.json()).filter(x => x.document).map(x => fsDoc(x.document))
    .filter(p => p.count > 0).sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
}

async function packSkins(id) {
  const out = [];
  let token = "";
  do {
    const r = await fetch(FIRESTORE + "/projects/" + encodeURIComponent(id) + "/skins?pageSize=300"
      + (token ? "&pageToken=" + encodeURIComponent(token) : ""));
    if (!r.ok) throw new Error("That pack's skins didn't load (" + r.status + ").");
    const j = await r.json();
    for (const d of j.documents || []) out.push(fsDoc(d));
    token = j.nextPageToken || "";
  } while (token && out.length < 2000);
  return out.filter(s => typeof s.png === "string" && s.png.startsWith("data:image/png;base64,"))
    .map(s => Object.assign(s, { name: String(s.name || "skin") }))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }));
}

/** One more download on the website (anyone may add one to something live). */
function countPackDownload(id) {
  fetch(FIRESTORE.replace(/\/documents$/, "/documents:commit"), {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: {
      document: FIRESTORE.replace("https://firestore.googleapis.com/v1/", "") + "/projects/" + id,
      fieldTransforms: [{ fieldPath: "downloads", increment: { integerValue: "1" } }] } }] })
  }).catch(() => {});
}

/** A skin's face from its data: URL, small. */
function packHead(png, px = 40) {
  const c = el("canvas", { class: "ed-packhead", width: String(px), height: String(px) });
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  const img = new Image();
  img.onload = () => { g.drawImage(img, 8, 8, 8, 8, 0, 0, px, px); g.drawImage(img, 40, 8, 8, 8, 0, 0, px, px); };
  img.src = png;
  return c;
}

let packs = null;

function openPacks() {
  $("packCard").hidden = false;
  $("packTitle").textContent = "Skin packs";
  $("packCard").scrollIntoView({ behavior: "smooth", block: "start" });
  showPackList();
}

$("packOpen").addEventListener("click", openPacks);
$("packBack").addEventListener("click", () => {
  if ($("packCard").dataset.view === "one") { $("packTitle").textContent = "Skin packs"; showPackList(); }
  else $("packCard").hidden = true;
});

async function showPackList() {
  const body = $("packBody");
  $("packCard").dataset.view = "list";
  body.replaceChildren(el("div", { class: "ed-busy" }, el("span", { class: "sword", "aria-hidden": "true" }), " Loading the website's skin packs…"));
  try {
    if (!packs) packs = await livePacks();
  } catch (e) {
    body.replaceChildren(el("p", { class: "lede", text: e.message }));
    return;
  }
  if (!packs.length) {
    body.replaceChildren(el("p", { class: "lede", text: "Nobody has shared a skin pack yet." }));
    return;
  }
  const find = el("input", { type: "search", class: "ed-input", placeholder: "Find a pack", "aria-label": "find a skin pack" });
  const list = el("div", { class: "ed-packs" });
  const draw = () => {
    const q = find.value.trim().toLowerCase();
    list.replaceChildren(...packs.filter(p => !q || (p.title + " " + (p.summary || "") + " " + (p.ownerName || "")).toLowerCase().includes(q))
      .map(p => el("button", { class: "ed-pack", type: "button", onclick: () => showPack(p) },
        p.icon && String(p.icon).startsWith("data:image/png;base64,")
          ? el("img", { class: "ed-packicon", src: p.icon, alt: "" })
          : el("span", { class: "ed-packicon none", "aria-hidden": "true", text: "\u{1F9CD}" }),
        el("span", { class: "ed-packtext" },
          el("b", { text: p.title || "A skin pack" }),
          el("small", { text: [p.count === 1 ? "1 skin" : (p.count || 0) + " skins",
            p.ownerName === "Staff" ? "by FightBot staff" : p.ownerName ? "by " + p.ownerName : null].filter(Boolean).join(" · ") }),
          p.summary ? el("small", { class: "muted", text: p.summary }) : null))));
    if (!list.firstChild) list.append(el("p", { class: "lede", text: "No pack matches that." }));
  };
  find.addEventListener("input", draw);
  draw();
  body.replaceChildren(el("div", { class: "ed-row" }, find), list);
}

async function showPack(p) {
  const body = $("packBody");
  $("packCard").dataset.view = "one";
  $("packTitle").textContent = p.title || "A skin pack";
  body.replaceChildren(el("div", { class: "ed-busy" }, el("span", { class: "sword", "aria-hidden": "true" }), " Loading its skins…"));
  let skins;
  try { skins = await packSkins(p.id); }
  catch (e) { body.replaceChildren(el("p", { class: "lede", text: e.message })); return; }
  if (!skins.length) { body.replaceChildren(el("p", { class: "lede", text: "This pack has no skins in it." })); return; }

  const heads = el("div", { class: "ed-packheads" }, ...skins.slice(0, 48).map(s => {
    const h = packHead(s.png);
    h.title = s.name;
    return h;
  }), skins.length > 48 ? el("span", { class: "muted", text: "and " + (skins.length - 48) + " more" }) : null);
  const choice = name => el("input", { type: "radio", name: "packHow", value: name });
  const add = choice("add"), replace = choice("replace");
  add.checked = true;
  const go = el("button", { class: "btn sm", type: "button", disabled: readOnly,
    text: "Add " + (skins.length === 1 ? "1 skin" : skins.length + " skins") });
  const bar = el("div", { class: "ed-packbar", hidden: true }, el("span"));
  const said = el("p", { class: "lede", hidden: true });
  const old = !atLeast("6.4.12");
  replace.addEventListener("change", () => { go.textContent = "Replace them with " + (skins.length === 1 ? "1 skin" : skins.length + " skins"); go.classList.add("danger"); });
  add.addEventListener("change", () => { go.textContent = "Add " + (skins.length === 1 ? "1 skin" : skins.length + " skins"); go.classList.remove("danger"); });

  go.addEventListener("click", async () => {
    if (old) return toast("Adding a whole pack needs FightBot 6.4.12 or newer on the server.", true);
    const clear = replace.checked;
    if (clear && !confirm("Delete every skin in this server's skins folder, then add the " + skins.length + " from " + (p.title || "this pack") + "?")) return;
    go.disabled = true;
    bar.hidden = false; said.hidden = false;
    const fill = bar.firstChild;
    let added = 0, already = 0, cleared = 0, last = null;
    const failed = [];
    try {
      for (let i = 0; i < skins.length; i += PACK_BATCH) {
        const batch = skins.slice(i, i + PACK_BATCH);
        said.textContent = "Sending skins: " + i + " of " + skins.length + "…";
        const r = await ed.request("skins.add", {
          skins: batch.map(s => ({ name: s.name, data: s.png.slice(s.png.indexOf(",") + 1) })),
          clear: clear && i === 0, last: i + PACK_BATCH >= skins.length
        }, { timeout: 120000 });
        added += r.added || 0; already += r.already || 0; cleared += r.cleared || 0;
        (r.failed || []).forEach(f => failed.push(f));
        fill.style.width = Math.round(Math.min(skins.length, i + PACK_BATCH) / skins.length * 100) + "%";
        last = r;
      }
      countPackDownload(p.id);
      const parts = [(added === 1 ? "1 skin" : added + " skins") + " added from " + (p.title || "the pack") + "."];
      if (cleared) parts.unshift("Cleared " + cleared + " old skin file" + (cleared === 1 ? "" : "s") + ".");
      if (already) parts.push(already + " were there already.");
      if (failed.length) parts.push(failed.length + " left out: " + failed.slice(0, 3).join("; ") + (failed.length > 3 ? "…" : "") + ".");
      parts.push(last && last.folderMode
        ? "They're being signed now - a few seconds each - and bots wear each one once it is."
        : "Bots wear the skins folder only while identity.skin-source is folder (Settings: “Where skins come from”).");
      said.textContent = parts.join(" ");
      if (last && last.files) showSkins(last);
      toast(added + " skins added.");
    } catch (e) {
      said.textContent = "Stopped: " + e.message + (added ? " (" + added + " went in before that)" : "");
      toast(e.message, true);
    } finally {
      go.disabled = readOnly;
    }
  });

  // (replaceChildren writes a null out as the word "null" - so none goes in)
  body.replaceChildren(...[
    el("p", { class: "lede", text: [p.summary, (skins.length === 1 ? "1 skin" : skins.length + " skins"),
      p.ownerName === "Staff" ? "by FightBot staff" : p.ownerName ? "by " + p.ownerName : null].filter(Boolean).join(" · ") }),
    heads,
    el("div", { class: "ed-packhow", role: "radiogroup", "aria-label": "how to add them" },
      el("label", { class: "ed-radio" }, add, el("span", {}, el("b", { text: "Add them" }), el("small", { text: "Keep the skins already here, and add these." }))),
      el("label", { class: "ed-radio" }, replace, el("span", {}, el("b", { text: "Replace every skin" }), el("small", { text: "Delete the skins in the folder first, so bots wear only these." })))),
    old ? el("p", { class: "lede small-note", text: "This server runs FightBot " + ((status && status.fightbot) || "?") + ". Adding a whole pack needs 6.4.12 or newer - it updates itself on the next restart." }) : null,
    el("div", { class: "ed-row" }, go), bar, said].filter(Boolean));
}

// ================================================================= voice

// ======================================================= emotes & models
/* Two folders on the server, both the same shape: a list of files, an upload
   and a delete. Emotes can also be played on a bot, which is a command like
   any other. Both need a mod in each player's game to be seen at all, which
   the page says rather than leaving people wondering. */

const EMOTE_MAX = 2 * 1048576;

async function loadEmotes() {
  // the "play on" picker lists the bots that are here
  if (ed && !ed.closed) await ed.listBots().then(showBots).catch(() => {});
  busy($("emotes"), "Reading the emotes folder\u2026");
  busy($("models"), "Reading the models folder\u2026");
  // either may be refused by a FightBot older than 6.0.0, so neither waits
  // on the other
  const [e, m] = await Promise.allSettled([
    ed.request("emotes.list"), ed.request("models.list")
  ]);
  if (e.status === "fulfilled") showEmotes(e.value);
  else folderProblem($("emotes"), $("emoteStatus"), e.reason, "Emotes");
  if (m.status === "fulfilled") showModels(m.value);
  else folderProblem($("models"), $("modelStatus"), m.reason, "Player models");
}

/** An older FightBot does not know these at all. Say so once, plainly. */
function folderProblem(table, line, err, what) {
  line.textContent = what + " need FightBot 6.0.0 or newer on the server. "
    + ((err && err.message) || "This server would not answer.");
  table.replaceChildren(el("tr", {},
    el("td", { class: "muted", colspan: "3", text: "Nothing to show." })));
  const row = $(table.id === "emotes" ? "emotePlay" : "modelProjects");
  if (row) row.hidden = true;
}

/** The rows both folders share. */
function fileRows(table, d, onDelete) {
  table.replaceChildren();
  if (!d.files || !d.files.length) {
    table.append(el("tr", {}, el("td", { class: "muted", colspan: "3",
      text: "Nothing in the folder yet. Add one above." })));
    return;
  }
  for (const f of d.files) {
    table.append(el("tr", {},
      el("td", {}, el("b", { text: f.name || f.file })),
      el("td", { class: "muted", text: [f.file, kb(f.bytes)].filter(Boolean).join(" \u00b7 ") }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", disabled: readOnly, text: "Delete",
          onclick: () => confirm("Delete " + f.file + "?") && onDelete(f.file) }))));
  }
}

function showEmotes(d) {
  $("emoteStatus").textContent = d.ready
    ? (d.files || []).length + ((d.files || []).length === 1 ? " emote file" : " emote files")
      + ((d.names || []).length ? " \u00b7 " + d.names.length + " ready to play" : "")
    : (d.problem || "Emotecraft is not on this server, so bots cannot play emotes yet.");

  fileRows($("emotes"), d, file =>
    ed.request("emotes.delete", { file }).then(showEmotes, e => toast(e.message, true)));

  // play one on a bot, every bot, or a whole group
  const row = $("emotePlay");
  row.hidden = false;
  row.replaceChildren();
  const names = d.names || [];
  if (!names.length) {
    row.append(el("p", { class: "lede", text: d.ready
      ? "No emotes to play yet. Add one below."
      : "Emotes play once Emotecraft is on the server." }));
    return;
  }
  const who = picker(whoList(), "which bots", "emote-who");
  const what = picker(names.map(n => ({ value: n, label: n })), "emote", "emote-what");
  row.append(who, what,
    btn("Play it", () => who.value && what.value
      ? run("emote " + who.value + " " + what.value, { refresh: false })
      : toast("Pick a bot and an emote.", true)),
    ghost("Stop", () => who.value
      ? run("emote " + who.value + " --stop", { refresh: false })
      : toast("Pick a bot first.", true)));
}

function showModels(d) {
  $("modelStatus").textContent = d.ready
    ? (d.files || []).length + ((d.files || []).length === 1 ? " model" : " models")
      + " in the folder"
    : (d.problem || "Customizable Player Models is not on this server, so bots wear their skins.");

  fileRows($("models"), d, file =>
    ed.request("models.delete", { file }).then(showModels, e => toast(e.message, true)));

  // a .cpmproject is the editor's save file, not something a bot can wear
  const note = $("modelProjects");
  const projects = d.projects || [];
  note.hidden = !projects.length;
  if (projects.length) {
    note.replaceChildren(
      el("b", { text: projects.length === 1 ? "One file is a CPM project, not a model: "
        : projects.length + " files are CPM projects, not models: " }),
      document.createTextNode(projects.join(", ")),
      el("p", { class: "lede", style: "margin:10px 0 0",
        text: d.projectHelp || "Open it in the CPM editor and use File > Export, with "
          + "\"Export mode: Model\", then upload the .cpmmodel it makes." }));
  }
}

/** Both uploads, which differ only in what they are called. */
function wireUpload({ file, name, button, types, type, after }) {
  $(file).addEventListener("change", () => {
    const f = $(file).files[0];
    if (f && !$(name).value) $(name).value = slug(f.name.replace(/\.[^.]+$/, ""));
  });

  $(button).addEventListener("click", async () => {
    const f = $(file).files[0];
    if (!f) return toast("Pick a file first.", true);
    const ext = "." + (f.name.split(".").pop() || "").toLowerCase();
    if (!types.includes(ext)) {
      return toast("That has to be " + types.join(" or ") + ", not " + ext + ".", true);
    }
    if (f.size > EMOTE_MAX) return toast("That is over 2 MB.", true);
    const given = $(name).value.trim();
    if (!given) return toast("Give it a name.", true);

    const btn = $(button);
    btn.disabled = true;
    try {
      const data = b64(new Uint8Array(await f.arrayBuffer()));
      const send = (overwrite) =>
        ed.request(type + ".upload", { name: given + ext, data, overwrite }, { timeout: 120000 });
      let r;
      try {
        r = await send(false);
      } catch (e) {
        if (!/already/i.test(e.message) || !confirm(e.message + "\n\nReplace it?")) throw e;
        r = await send(true);
      }
      after(r);
      $(file).value = "";
      $(name).value = "";
      toast("Added " + (r.saved || given + ext) + ".");
    } catch (e) {
      toast(e.message, true);
    } finally {
      btn.disabled = false;
    }
  });
}

wireUpload({ file: "emoteFile", name: "emoteName", button: "emoteUpload",
  types: [".json", ".emotecraft"], type: "emotes", after: showEmotes });
wireUpload({ file: "modelFile", name: "modelName", button: "modelUpload",
  types: [".cpmmodel"], type: "models", after: showModels });

async function loadVoice() {
  busy($("lines"), "Reading the voice lines\u2026");
  if (!botList.length) {
    try { showBots(await ed.listBots()); } catch (e) { /* the list still works without bots */ }
  }
  showVoice(await ed.listVoice());
}

const heard = [];   // blob urls handed to <audio>, let go of on the next draw

function showVoice(d) {
  for (const u of heard.splice(0)) URL.revokeObjectURL(u);
  voiceMax = d.maxSeconds || 15;
  $("voiceStatus").textContent = d.installed
    ? d.status
    : "Simple Voice Chat is not on this server, so lines can be added but bots cannot say them yet.";

  /** Fetch the line and play it in this browser, to whoever is looking. */
  const listen = async (name, btn) => {
    const row = btn.closest("tr");
    const was = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Fetching\u2026";
    try {
      const got = await ed.getVoice(name);
      const url = playable(got);
      heard.push(url);
      const player = el("audio", { controls: true, src: url, class: "ed-audio",
        "aria-label": name });
      const cell = row.querySelector(".acts");
      const old = row.querySelector("audio");
      if (old) old.remove();
      cell.append(player);
      player.play().catch(() => { /* they can press play themselves */ });
    } catch (e) {
      toast(e.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = was;
    }
  };

  const play = name => ed.playVoice(name, $("voiceBot").value || "--all").then(
    r => toast(r.started + (r.started === 1 ? " bot is" : " bots are") + " saying " + name
      + (r.problems && r.problems.length ? " — " + r.problems[0] : "")),
    e => toast(e.message, true));

  const t = $("lines");
  t.replaceChildren();

  for (const l of d.builtIn || []) {
    t.append(el("tr", {},
      el("td", {}, el("b", { text: l.name })),
      el("td", { class: "muted", text: ["FightBot's own",
        l.speaker || null,
        l.sayOn && l.sayOn.length ? "says it on " + l.sayOn.join(", ") : null,
        l.seconds ? l.seconds + "s" : null].filter(Boolean).join(" · ") }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", disabled: readOnly || !d.ready, text: "Play",
          onclick: () => play(l.name) }),
        el("button", { class: "btn ghost sm", text: "Listen",
          onclick: ev => listen(l.name, ev.currentTarget) }))));
  }

  for (const l of d.custom || []) {
    t.append(el("tr", {},
      el("td", {}, el("b", { text: l.name })),
      el("td", { class: "muted", text: l.problem
        ? "cannot play: " + l.problem
        : [l.file, (l.seconds == null ? "?" : l.seconds) + "s", kb(l.bytes)].join(" · ") }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", disabled: readOnly || !d.ready || !!l.problem, text: "Play",
          onclick: () => play(l.name) }),
        el("button", { class: "btn ghost sm", disabled: !!l.problem, text: "Listen",
          onclick: ev => listen(l.name, ev.currentTarget) }),
        el("button", { class: "btn ghost sm", disabled: readOnly, text: "Delete",
          onclick: () => confirm("Delete " + l.name + "?")
            && ed.deleteVoice(l.name).then(showVoice, e => toast(e.message, true)) }))));
  }

  if (!(d.builtIn || []).length && !(d.custom || []).length) {
    t.append(el("tr", {}, el("td", { class: "muted", text: "No lines yet." })));
  }
  if (d.customEnabled === false) {
    t.append(el("tr", {}, el("td", { class: "muted",
      text: "Added lines are switched off in config.yml (voice.custom.enabled)." })));
  }
}

$("voiceUpload").addEventListener("click", async () => {
  const f = $("voiceFile").files[0];
  if (!f) return toast("Pick a sound file first.", true);
  if (!$("voiceName").value.trim()) return toast("Give the line a name.", true);
  const btn = $("voiceUpload");
  btn.disabled = true;
  try {
    let ext = (f.name.split(".").pop() || "").toLowerCase();
    let bytes = new Uint8Array(await f.arrayBuffer());

    if (ext !== "mp3" && ext !== "wav") {
      toast("Converting " + f.name + " in your browser…");
      try {
        bytes = await toWav(bytes.buffer, 60);
      } catch (e) {
        return toast("This browser cannot read " + f.name + ". Save it as an MP3 and upload that.", true);
      }
      ext = "wav";
    }
    if (bytes.length > 3 * 1048576) return toast("That is over 3 MB. Try a shorter clip.", true);

    const name = $("voiceName").value.trim();
    let r;
    try {
      r = await ed.uploadVoice(name, ext, bytes);
    } catch (e) {
      if (!/already/.test(e.message) || !confirm(e.message + "\n\nReplace it?")) throw e;
      r = await ed.uploadVoice(name, ext, bytes, true);
    }
    showVoice(r);
    $("voiceFile").value = "";
    $("voiceName").value = "";
    showVoicePreview(null);
    toast("Added " + (r.saved || name) + (r.seconds ? " (" + r.seconds + "s)" : "") + ".");
  } catch (e) {
    toast(e.message, true);
  } finally {
    btn.disabled = false;
  }
});

// ============================================================ AI lore (6.5.2)

let loreData = null, loreOpen = null;

async function loadLore() {
  busy($("loreFiles"), "Reading the lore\u2026");
  let d;
  try {
    d = await ed.listLore();
  } catch (e) {
    // an older FightBot: no AI lore there yet
    $("loreOld").hidden = false;
    $("loreFiles").replaceChildren();
    $("loreBots").replaceChildren();
    $("loreStatus").textContent = "";
    return;
  }
  $("loreOld").hidden = true;
  showLore(d);
}

const loreName = path => path.replace(/^(bots|groups)\//, "").replace(/\.(txt|md)$/i, "");

function showLore(d) {
  loreData = d;
  const said = { short: "a few words", medium: "a sentence or two", long: "as long as the answer needs" };
  $("loreStatus").textContent = (d.enabled ? "AI chat is on" : "AI chat is off (ai.enabled in Settings)")
    + (d.provider ? ", using " + d.provider : "") + ". Answers: " + (said[d.length] || d.length)
    + ". Up to " + (d.loreLimit ? d.loreLimit.toLocaleString() + " characters" : "all") + " of a bot's lore go with each answer.";

  const t = $("loreFiles");
  t.replaceChildren();
  for (const f of d.files || []) {
    const kind = f.path.startsWith("bots/") ? "one bot" : f.path.startsWith("groups/") ? "a group" : "every bot";
    t.append(el("tr", {},
      el("td", {}, el("b", { text: f.path })),
      el("td", { class: "muted", text: [kind, kb(f.bytes), new Date(f.modified).toLocaleString()].join(" \u00b7 ") }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", text: "Open", onclick: () => openLore(f.path).catch(e => toast(e.message, true)) }),
        el("button", { class: "btn ghost sm", text: "Download", onclick: () => downloadLore(f.path).catch(e => toast(e.message, true)) }),
        el("button", { class: "btn ghost sm", text: "Delete", disabled: readOnly,
          onclick: () => confirm("Delete " + f.path + "?") && ed.deleteLore(f.path).then(showLore, e => toast(e.message, true)) }))));
  }
  if (!(d.files || []).length) {
    t.append(el("tr", {}, el("td", { class: "muted", text: "No lore yet. Make a file below, or upload one." })));
  }

  // how each bot talks
  const b = $("loreBots");
  b.replaceChildren();
  const pick = (bot, what, options, now, from) => {
    // set by a lore file: that wins, so it's shown and can be changed there
    if (/lore file/.test(from || "")) {
      const fixed = el("select", { class: "ed-input", disabled: true, "aria-label": bot.name + " " + what,
        title: "Set by " + from + " - change it there" });
      fixed.append(el("option", { value: "", text: "from lore: " + now }));
      return fixed;
    }
    const sel = el("select", { class: "ed-input", disabled: readOnly, "aria-label": bot.name + " " + what });
    sel.append(el("option", { value: "", text: "its own" + (from && !/chosen/.test(from) ? " (" + now + ")" : "") }));
    for (const o of options) sel.append(el("option", { value: o.id || o, text: o.label || o }));
    sel.value = /chosen/.test(from || "") ? now : "";
    sel.title = from ? "From: " + from : "";
    sel.addEventListener("change", () => ed.setAi(bot.name, what, sel.value || null).then(showLore, e => { toast(e.message, true); loadLore(); }));
    return sel;
  };
  for (const bot of d.bots || []) {
    b.append(el("tr", {},
      el("td", {}, el("b", { text: bot.name }), bot.hasLore ? el("span", { class: "muted", text: "  has lore" }) : null),
      el("td", {}, pick(bot, "voice", d.voices || [], bot.voice, bot.voiceFrom)),
      el("td", {}, pick(bot, "personality", d.personalities || [], bot.personality, bot.personalityFrom)),
      el("td", {}, pick(bot, "length", d.lengths || [], bot.length, bot.lengthFrom))));
  }
  if (!(d.bots || []).length) b.append(el("tr", {}, el("td", { class: "muted", text: "No bots in the game right now." })));
}

async function openLore(path) {
  const r = await ed.getLore(path);
  loreOpen = path;
  $("loreEditCard").hidden = false;
  $("loreEditName").textContent = path;
  $("loreText").value = r.text || "";
  countLore();
  $("loreText").readOnly = readOnly;
  $("loreSave").disabled = readOnly;
  $("loreEditCard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function countLore() {
  const n = $("loreText").value.length;
  const cap = loreData && loreData.loreLimit;
  $("loreCount").textContent = n.toLocaleString() + " characters" + (cap && n > cap ? " \u2014 more than the " + cap.toLocaleString() + " sent with each answer" : "");
}
$("loreText").addEventListener("input", countLore);

$("loreSave").addEventListener("click", async () => {
  if (!loreOpen) return;
  try {
    showLore(await ed.saveLore(loreOpen, $("loreText").value, true));
    toast("Saved " + loreOpen + ".");
  } catch (e) { toast(e.message, true); }
});
$("loreClose").addEventListener("click", () => { loreOpen = null; $("loreEditCard").hidden = true; });

/** The path a new file goes to: server.txt, groups/<name>.txt or bots/<name>.txt. */
function lorePath(kind, name, ext = "txt") {
  if (kind === "server") return "server." + ext;
  const clean = String(name || "").trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(clean)) throw new Error("Names are letters, numbers, - and _ (up to 40).");
  return kind + "/" + clean + "." + ext;
}

$("loreNew").addEventListener("click", async () => {
  try {
    const path = lorePath($("loreKind").value, $("loreName").value);
    const exists = (loreData && loreData.files || []).some(f => f.path.toLowerCase() === path.toLowerCase());
    if (!exists) {
      const start = path.startsWith("bots/")
        ? "personality: friendly\nlength: medium\n---\n" + loreName(path) + " is "
        : "";
      showLore(await ed.saveLore(path, start, false));
    }
    await openLore(path);
  } catch (e) { toast(e.message, true); }
});

$("loreUpload").addEventListener("click", async () => {
  const f = $("loreFile").files && $("loreFile").files[0];
  if (!f) return toast("Pick a .txt or .md file first.", true);
  const ext = (f.name.match(/\.(txt|md)$/i) || [])[1];
  if (!ext) return toast("Only .txt and .md files can be uploaded as lore.", true);
  if (loreData && f.size > (loreData.maxFile || 200000)) return toast("That's too big for a lore file.", true);
  try {
    const text = await f.text();
    if (/\u0000/.test(text)) return toast("That isn't a text file.", true);
    const kind = $("loreKind").value;
    const name = $("loreName").value.trim() || f.name.replace(/\.(txt|md)$/i, "");
    const path = lorePath(kind, name, ext.toLowerCase());
    try {
      showLore(await ed.saveLore(path, text, false));
    } catch (e) {
      if (!/already/i.test(e.message) || !confirm(e.message + "\n\nReplace it?")) throw e;
      showLore(await ed.saveLore(path, text, true));
    }
    toast("Uploaded " + path + ".");
    $("loreFile").value = "";
  } catch (e) { toast(e.message, true); }
});

async function downloadLore(path) {
  const r = await ed.getLore(path);
  const url = URL.createObjectURL(new Blob([r.text || ""], { type: "text/plain" }));
  const a = el("a", { href: url, download: path.replace("/", "-") });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ============================================================ debug logs

const PAGE = 262144;          // how much of a log to pull at a time
const LIVE_KEEP = 2097152;    // characters kept on screen while following live
let viewing = null, viewFrom = 0, liveChars = 0;
let voiceMax = 15;
let liveSwitch = null;

const liveOn = () => !!(liveSwitch && liveSwitch.input.checked);
function setLive(on) {
  if (liveSwitch) {
    liveSwitch.input.checked = on;
    liveSwitch.querySelector(".word").textContent = on ? "ON" : "OFF";
  }
  if (ed && !ed.closed) ed.liveDebug(on).catch(() => {});
}

async function loadDebug() {
  busy($("logs"), "Looking for debug logs\u2026");
  showDebug(await ed.listDebug());
}

function showDebug(d) {
  $("debugState").textContent = d.enabled
    ? "Logging is on" + (d.current ? " — writing " + d.current : "")
    : "Logging is off. Nothing is being written.";

  $("debugToggleRow").replaceChildren(
    el("span", { class: "ed-lab", text: "Write a debug log" }),
    mcSwitch({ checked: !!d.enabled, disabled: readOnly, label: "debug logging",
      onChange: on => ed.setDebug(on).then(showDebug, e => { toast(e.message, true); loadDebug(); }) }));

  const t = $("logs");
  t.replaceChildren();
  for (const f of d.files || []) {
    t.append(el("tr", {},
      el("td", {}, el("b", { text: f.file }), f.file === d.current
        ? el("span", { class: "muted", text: "  (being written now)" }) : null),
      el("td", { class: "muted", text: kb(f.bytes) }),
      el("td", { class: "muted", text: new Date(f.modified).toLocaleString() }),
      el("td", { class: "acts" },
        el("button", { class: "btn ghost sm", text: "View", onclick: () => view(f).catch(e => toast(e.message, true)) }),
        el("button", { class: "btn ghost sm", text: "Download", onclick: () => download(f).catch(e => toast(e.message, true)) }),
        el("button", { class: "btn ghost sm", text: "Report a bug", title: "Opens the bug report page with this log attached",
          onclick: ev => reportWith(f, ev.currentTarget).catch(e => toast(e.message, true)) }))));
  }
  if (!(d.files || []).length) {
    t.append(el("tr", {}, el("td", { class: "muted", text: "No logs yet. Turn logging on, then make the bug happen." })));
  }
}

/** Open a log at its end — the useful part — and page backwards from there. */
async function view(f) {
  viewing = f.file;
  $("viewer").hidden = false;
  $("viewName").textContent = f.file;

  if (!liveSwitch) {
    liveSwitch = mcSwitch({ id: "liveTail", label: "follow live", onChange: on => {
      ed.liveDebug(on).catch(e => { setLive(false); toast(e.message, true); });
    } });
    $("liveRow").replaceChildren(el("span", { class: "ed-lab", text: "Follow live" }), liveSwitch);
  }

  const r = await ed.getDebug(f.file, -PAGE, PAGE);
  viewFrom = r.offset;
  const pre = $("logText");
  pre.textContent = r.text;
  liveChars = r.text.length;
  $("loadMore").disabled = viewFrom <= 0;
  pre.scrollTop = pre.scrollHeight;
}

$("loadMore").addEventListener("click", async () => {
  if (!viewing || viewFrom <= 0) return;
  const btn = $("loadMore");
  btn.disabled = true;
  try {
    const from = Math.max(0, viewFrom - PAGE);
    const r = await ed.getDebug(viewing, from, viewFrom - from);
    viewFrom = from;
    $("logText").prepend(document.createTextNode(r.text));
    liveChars += r.text.length;
  } catch (e) {
    toast(e.message, true);
  } finally {
    btn.disabled = viewFrom <= 0;
  }
});

async function download(f) {
  const parts = [];
  for (let at = 0; at < f.bytes;) {
    const r = await ed.getDebug(f.file, at, 524288);
    if (!r.length) break;
    parts.push(r.text);
    at += r.length;
  }
  const url = URL.createObjectURL(new Blob(parts, { type: "text/plain" }));
  const a = el("a", { href: url, download: f.file });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * 6.5.2: report a bug with this log. The report keeps a log's start (versions,
 * plugins, settings) and its last part, so only those are fetched. The page
 * picks it up from this browser when it opens - after signing in, too.
 */
async function reportWith(f, btn) {
  const HEAD = 30000, CAP = 150000;
  const was = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Fetching\u2026";
  try {
    let text;
    if (f.bytes <= CAP) {
      const parts = [];
      for (let at = 0; at < f.bytes;) {
        const r = await ed.getDebug(f.file, at, 524288);
        if (!r.length) break;
        parts.push(r.text);
        at += r.length;
      }
      text = parts.join("");
    } else {
      const head = await ed.getDebug(f.file, 0, HEAD);
      const tail = await ed.getDebug(f.file, -(CAP - HEAD - 80), CAP - HEAD - 80);
      text = head.text + "\n\n[... " + Math.round((f.bytes - CAP) / 1000) + "KB from the middle left out ...]\n\n" + tail.text;
    }
    try {
      localStorage.setItem("fightbot.reportLog", JSON.stringify({ file: f.file, text, at: Date.now() }));
    } catch (e) {
      throw new Error("Your browser wouldn't hold the log for the report page. Download it and pick it there instead.");
    }
    window.open("../report.html#from-editor", "_blank");
  } finally {
    btn.disabled = false;
    btn.textContent = was;
  }
}

/** New lines while following live. Appended as text nodes, never by rewriting
    the whole log, so a long tail stays quick. */
function liveLines(d) {
  if (!viewing || !d || d.file !== viewing) return;
  const pre = $("logText");
  const atEnd = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 30;
  pre.append(document.createTextNode(d.text));
  liveChars += d.text.length;
  while (liveChars > LIVE_KEEP && pre.firstChild && pre.firstChild !== pre.lastChild) {
    liveChars -= pre.firstChild.textContent.length;
    pre.firstChild.remove();
    viewFrom = -1;              // the start is gone, so "load earlier" cannot line up
    $("loadMore").disabled = true;
  }
  if (atEnd) pre.scrollTop = pre.scrollHeight;
}

// ============================================================ formations
/* A march's shape, drawn spot by spot. FightBot keeps each shape as a list of
   grid spots: "across" (0 is straight behind you, below 0 to the left) and
   "back" (0 is the first row). Bots fill a shape front row first, the middle
   of each row first - the order below matches FightBot's own - and more bots
   than it has spots form rows behind it.

   The rules the grid keeps, and FightBot checks again when it's saved:
   every bot is next to another (side by side or corner to corner) or has
   one empty square between them, there are always two empty squares round
   every edge so the shape can grow, and it fits FightBot's limits. */

const FM_TEMPLATES = {
  "Rows": [[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[-1,2],[0,2],[1,2]],
  "Wedge": [[0,0],[-1,1],[1,1],[-2,2],[2,2],[-3,3],[3,3]],
  "Square": [[-2,0],[-1,0],[0,0],[1,0],[-2,1],[1,1],[-2,2],[1,2],[-2,3],[-1,3],[0,3],[1,3]],
  "Line": [[-3,0],[-2,0],[-1,0],[0,0],[1,0],[2,0],[3,0]],
  "Column": [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]],
  "Diamond": [[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-1,3],[1,3],[0,4]]
};

const fm = {
  data: null,          // what layouts.list said
  name: "",            // the shape on screen ("" for a new one)
  spots: new Set(),    // "across,back"
  rowGap: -1, sideGap: -1,
  dirty: false,
  limits: { spots: 400, across: 32, back: 64, near: 1 }
};
/** How far apart two bots may be: 2 is one empty square between them (FightBot 6.4.11). */
const fmNear = () => Math.max(1, Math.min(2, Number(fm.limits.near) || 1));
const fmKey = (a, b) => a + "," + b;
const fmParse = k => k.split(",").map(Number);

/** One group: walk from one spot to everything near it. */
function fmConnected(set) {
  if (set.size <= 1) return true;
  const first = set.values().next().value, seen = new Set([first]), todo = [first];
  const r = fmNear();
  while (todo.length) {
    const [a, b] = fmParse(todo.pop());
    for (let da = -r; da <= r; da++) for (let db = -r; db <= r; db++) {
      const k = fmKey(a + da, b + db);
      if (set.has(k) && !seen.has(k)) { seen.add(k); todo.push(k); }
    }
  }
  return seen.size === set.size;
}

const fmTouches = (set, a, b) => {
  const r = fmNear();
  for (let da = -r; da <= r; da++) for (let db = -r; db <= r; db++) {
    if ((da || db) && set.has(fmKey(a + da, b + db))) return true;
  }
  return false;
};

/** The front row moved up to row 0, as FightBot keeps it. */
function fmNormalise(set) {
  if (!set.size) return set;
  let minB = Infinity;
  for (const k of set) minB = Math.min(minB, fmParse(k)[1]);
  if (minB === 0) return set;
  const out = new Set();
  for (const k of set) { const [a, b] = fmParse(k); out.add(fmKey(a, b - minB)); }
  return out;
}

function fmFits(set) {
  if (set.size > fm.limits.spots) return "A shape can have " + fm.limits.spots + " bots at most.";
  let maxB = 0;
  for (const k of set) {
    const [a, b] = fmParse(k);
    if (Math.abs(a) > fm.limits.across) return "That's further out than a march goes (" + fm.limits.across + " either side).";
    maxB = Math.max(maxB, b);
  }
  if (maxB > fm.limits.back) return "That's deeper than a march goes (" + fm.limits.back + " rows).";
  return null;
}

/** Can this change be made? null if it can, else why not, for people. */
function fmCheck(next) {
  if (!fmConnected(next)) return fmNear() > 1
    ? "Bots can have one empty square between them, not more - that would split the shape."
    : "Bots have to touch - side by side or corner to corner - so that would split the shape.";
  return fmFits(fmNormalise(next));
}

function fmApply(next) {
  fm.spots = fmNormalise(next);
  fm.dirty = true;
  fmDraw();
}

/** Spots in the order bots fill them: front row first, the middle first, then left before right. */
function fmOrder() {
  return [...fm.spots].map(fmParse).sort((x, y) => x[1] - y[1] || Math.abs(x[0]) - Math.abs(y[0]) || x[0] - y[0]);
}

const fmGap = (own, server) => own >= 0 ? own : Math.max(0, Number(server) || 0);

function fmDraw() {
  const grid = $("fmGrid");
  const d = fm.data || {};
  const def = d.defaults || {};
  const rowGap = fmGap(fm.rowGap, def.rowGap), sideGap = fmGap(fm.sideGap, def.sideGap);

  // the bounds: everything placed, the middle column, and two spare squares all round
  let minA = 0, maxA = 0, maxB = 0;
  for (const k of fm.spots) { const [a, b] = fmParse(k); minA = Math.min(minA, a); maxA = Math.max(maxA, a); maxB = Math.max(maxB, b); }
  if (!fm.spots.size) { minA = -1; maxA = 1; maxB = 1; }
  minA -= 2; maxA += 2;
  const minB = fm.spots.size ? -2 : 0, lastB = maxB + 2;
  const cols = maxA - minA + 1;

  // squares as big as fit, and as far apart as the bots will stand
  const stageW = Math.max(260, $("fmStage").clientWidth - 40);
  const cell = Math.max(26, Math.min(46, Math.floor((stageW - (cols - 1) * Math.min(40, 4 + sideGap * 8)) / cols)));
  grid.style.setProperty("--fm-cell", cell + "px");
  grid.style.gridTemplateColumns = "repeat(" + cols + ", " + cell + "px)";
  grid.style.columnGap = Math.min(40, 4 + sideGap * 8) + "px";
  grid.style.rowGap = Math.min(40, 4 + rowGap * 8) + "px";

  const order = fmOrder();
  const slot = new Map(order.map((p, i) => [fmKey(p[0], p[1]), i]));
  const faces = botList.filter(b => b.skin && /^[0-9a-f]{16,80}$/i.test(b.skin));
  const cells = [];
  for (let b = minB; b <= lastB; b++) {
    for (let a = minA; a <= maxA; a++) {
      const k = fmKey(a, b), filled = fm.spots.has(k);
      const c = el("button", {
        type: "button", class: "fm-cell" + (a === 0 ? " mid" : "") + (filled ? " filled" : ""),
        "data-a": a, "data-b": b,
        "aria-label": (filled ? "Bot " + (slot.get(k) + 1) + ", " : "Empty, ")
          + (b < 0 ? "in front of the first row" : "row " + (b + 1)) + ", "
          + (a === 0 ? "in the middle" : Math.abs(a) + " to the " + (a < 0 ? "left" : "right"))
      });
      if (filled) {
        const i = slot.get(k), who = faces[i];
        const token = el("span", { class: "fm-bot" + (who ? " face" : ""), text: who ? "" : String(i + 1) });
        if (who) token.style.backgroundImage = "url(https://textures.minecraft.net/texture/" + who.skin + ")";
        c.append(token);
      }
      cells.push(c);
    }
  }
  grid.replaceChildren(...cells);

  // what it adds up to
  const n = fm.spots.size;
  const widest = (() => { const per = new Map(); for (const p of order) per.set(p[1], (per.get(p[1]) || 0) + 1); return Math.max(0, ...per.values()); })();
  const across = n ? (Math.max(...order.map(p => p[0])) - Math.min(...order.map(p => p[0])) + 1) : 0;
  const deep = n ? maxB + 1 : 0;
  $("fmStats").replaceChildren(
    el("span", { class: "chip", text: n + (n === 1 ? " bot" : " bots") }),
    el("span", { class: "chip", text: across + " across" }),
    el("span", { class: "chip", text: deep + (deep === 1 ? " row" : " rows") + " deep" }),
    el("span", { class: "chip", text: rowGap + " between rows" }),
    el("span", { class: "chip", text: sideGap + " between bots" }));
  $("fmMore").textContent = n
    ? "More bots than this march in rows of " + widest + " behind it. Fewer fill it front row first, from the middle out."
    : "Drag the bot from the tray onto any square to start.";
  const gap = Math.max(0, Number(def.gap) || 0);
  $("fmGapLabel").textContent = "The first row stands " + (gap + 1) + (gap + 1 === 1 ? " block" : " blocks") + " behind you (formation.march.gap).";

  // the side panel
  const inUse = d.inUse || "";
  const saved = (d.layouts || []).find(l => same(l.name, fm.name));
  $("fmTitle").textContent = fm.name ? fm.name : "A new shape";
  $("fmState").textContent = fm.dirty ? "not saved yet" : saved ? (same(inUse, saved.name) ? "marches use this one" : "saved") : "";
  $("fmRowServer").checked = fm.rowGap < 0;
  $("fmSideServer").checked = fm.sideGap < 0;
  $("fmRow").value = rowGap; $("fmRow").disabled = fm.rowGap < 0 || readOnly;
  $("fmSide").value = sideGap; $("fmSide").disabled = fm.sideGap < 0 || readOnly;
  $("fmRowVal").textContent = rowGap + (rowGap === 1 ? " block" : " blocks") + (fm.rowGap < 0 ? " (the server's)" : "");
  $("fmSideVal").textContent = sideGap + (sideGap === 1 ? " block" : " blocks") + (fm.sideGap < 0 ? " (the server's)" : "");
  // the one in use, as it is: with changes on screen, the button saves them instead
  const isInUse = saved && same(inUse, saved.name) && !fm.dirty;
  $("fmUse").textContent = isInUse ? "Back to plain rows" : fm.dirty || !saved ? "Save and use for marches" : "Use for marches";
  $("fmUse").disabled = readOnly || (!n && !isInUse);
  $("fmDelete").disabled = readOnly || !saved;
  $("fmSave").disabled = readOnly || !n;
  $("fmSource").disabled = readOnly;

  const list = $("fmList");
  const items = (d.layouts || []).map(l => {
    const b = el("button", { type: "button", class: "fm-item" + (same(l.name, fm.name) ? " on" : ""), onclick: () => fmOpen(l) },
      el("span", { class: "nm", text: l.name }),
      el("span", { class: "chip", text: (l.spots || []).length + " bots" }));
    if (same(l.name, inUse)) b.append(el("span", { class: "chip new", text: "In use" }));
    return b;
  });
  list.replaceChildren(...(items.length ? items : [el("p", { class: "ed-empty", style: "padding:6px 0", text: "None yet. Draw one and save it." })]));
}

function fmOpen(l) {
  if (fm.dirty && !confirm("The shape on screen isn't saved. Open " + l.name + " anyway?")) return;
  fm.name = l.name;
  fm.spots = fmNormalise(new Set((l.spots || []).map(p => fmKey(p[0], p[1]))));
  fm.rowGap = typeof l.rowGap === "number" ? l.rowGap : -1;
  fm.sideGap = typeof l.sideGap === "number" ? l.sideGap : -1;
  fm.dirty = false;
  $("fmName").value = l.name;
  fmDraw();
}

function fmFresh(template) {
  fm.name = "";
  fm.spots = fmNormalise(new Set((FM_TEMPLATES[template] || FM_TEMPLATES.Rows).map(p => fmKey(p[0], p[1]))));
  fm.rowGap = -1; fm.sideGap = -1;
  fm.dirty = true;
  $("fmName").value = "";
  fmDraw();
}

async function loadFormations() {
  if (!$("fmGrid").firstChild) busy($("fmGrid"), "Reading the shapes…");
  let d;
  try {
    d = await ed.request("layouts.list");
  } catch (e) {
    if (/doesn't know|up to date/i.test(e.message)) {
      $("fmOld").hidden = false;
      $("fmWrap").hidden = true;
      return;
    }
    throw e;
  }
  $("fmOld").hidden = true;
  $("fmWrap").hidden = false;
  fmTake(d);
  // the bots' own faces go on the grid, in the order they'd stand
  if (!botList.length) ed.listBots().then(b => { showBots(b); if (current === "formations") fmDraw(); }).catch(() => {});
  if (!fm.name && !fm.dirty) {
    const first = (d.layouts || []).find(l => same(l.name, d.inUse)) || (d.layouts || [])[0];
    if (first) fmOpen(first); else fmFresh("Rows");
  } else {
    fmDraw();
  }
}

function fmTake(d) {
  fm.data = d;
  // near: 2 from FightBot 6.4.11 on; an older one doesn't say, and wants bots touching
  if (d.limits) fm.limits = Object.assign({}, fm.limits, { near: 1 }, d.limits);
  $("fmTrayText").textContent = fmTrayHint();
}

// ---- dragging -------------------------------------------------------
/* Pointer events, so it works the same with a mouse, a pen or a finger. A
   press that doesn't move is a click: an empty square gets a bot, a full one
   loses it. */
let drag = null;   // { from: "tray" | "a,b", ghost, start: {x, y}, moved, allowed: Set, over }

function fmAllowed(from) {
  const out = new Set();
  const cells = $("fmGrid").querySelectorAll(".fm-cell");
  for (const c of cells) {
    const a = +c.dataset.a, b = +c.dataset.b, k = fmKey(a, b);
    if (from === "tray") {
      if (fm.spots.has(k)) continue;
      if (fm.spots.size && !fmTouches(fm.spots, a, b)) continue;
      const next = new Set(fm.spots); next.add(k);
      if (!fmFits(fmNormalise(next))) out.add(k);
    } else {
      if (k === from) { out.add(k); continue; }
      if (fm.spots.has(k)) continue;
      const next = new Set(fm.spots); next.delete(from); next.add(k);
      if (!fmCheck(next)) out.add(k);
    }
  }
  return out;
}

function fmStart(e, from) {
  if (readOnly || e.button > 0) return;
  e.preventDefault();
  drag = { from, start: { x: e.clientX, y: e.clientY }, moved: false, allowed: null, over: null, target: e.currentTarget };
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ }
}

function fmMove(e) {
  if (!drag) return;
  if (!drag.moved) {
    if (Math.hypot(e.clientX - drag.start.x, e.clientY - drag.start.y) < 6) return;
    drag.moved = true;
    drag.allowed = fmAllowed(drag.from);
    const g = el("div", { class: "fm-ghost" });
    if (drag.from !== "tray") {
      const tok = $("fmGrid").querySelector('.fm-cell[data-a="' + fmParse(drag.from)[0] + '"][data-b="' + fmParse(drag.from)[1] + '"]');
      if (tok) {
        tok.classList.add("lifted");
        const bot = tok.querySelector(".fm-bot.face");
        if (bot) { g.classList.add("face"); g.style.backgroundImage = bot.style.backgroundImage; }
      }
    }
    document.body.append(g);
    drag.ghost = g;
    for (const c of $("fmGrid").querySelectorAll(".fm-cell")) {
      const k = fmKey(c.dataset.a, c.dataset.b);
      c.classList.toggle("can", drag.allowed.has(k) && k !== drag.from);
      c.classList.toggle("no", !drag.allowed.has(k) && !fm.spots.has(k));
    }
    if (drag.from !== "tray") { $("fmTrayText").textContent = "Drop it here to take it out."; }
  }
  drag.ghost.style.left = e.clientX + "px";
  drag.ghost.style.top = e.clientY + "px";
  const under = document.elementFromPoint(e.clientX, e.clientY);
  const cell = under && under.closest(".fm-cell");
  const k = cell ? fmKey(cell.dataset.a, cell.dataset.b) : null;
  const overTray = !!(under && under.closest("#fmTray")) && drag.from !== "tray";
  if (drag.over && drag.over !== cell) drag.over.classList.remove("over");
  drag.over = cell && drag.allowed.has(k) ? cell : null;
  if (drag.over) drag.over.classList.add("over");
  $("fmTray").classList.toggle("bin", overTray);
  drag.ghost.classList.toggle("bin", overTray);
}

function fmEnd(e) {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.ghost) d.ghost.remove();
  $("fmTray").classList.remove("bin");
  $("fmTrayText").textContent = fmTrayHint();
  if (!d.moved) {
    // a click: the tray's bot goes in the first free spot behind the shape's middle
    if (d.from === "tray") fmClickAdd();
    else fmToggle(...fmParse(d.from));
    return;
  }
  const under = document.elementFromPoint(e.clientX, e.clientY);
  if (d.from !== "tray" && under && under.closest("#fmTray")) {
    fmRemove(...fmParse(d.from));
    return;
  }
  if (d.over) {
    const k = fmKey(d.over.dataset.a, d.over.dataset.b);
    const next = new Set(fm.spots);
    if (d.from !== "tray") { if (k === d.from) { fmDraw(); return; } next.delete(d.from); }
    next.add(k);
    const why = fmCheck(next);
    if (why) { toast(why, true); fmDraw(); return; }
    fmApply(next);
    return;
  }
  fmDraw();    // dropped nowhere useful: everything back where it was
}

function fmToggle(a, b) {
  if (readOnly) return;
  const k = fmKey(a, b);
  if (fm.spots.has(k)) { fmRemove(a, b); return; }
  if (fm.spots.size && !fmTouches(fm.spots, a, b)) {
    toast(fmNear() > 1 ? "That's too far out - a bot can have one empty square between it and the shape, not more." : "Bots have to touch another bot - pick a square next to the shape.", true);
    return;
  }
  const next = new Set(fm.spots); next.add(k);
  const why = fmCheck(next);
  if (why) { toast(why, true); return; }
  fmApply(next);
}

function fmRemove(a, b) {
  const next = new Set(fm.spots); next.delete(fmKey(a, b));
  if (!next.size) { fmApply(next); return; }
  const why = fmCheck(next);
  if (why) { toast("Taking that bot out would leave the others apart. Take out one at the edge.", true); fmDraw(); return; }
  fmApply(next);
}

const fmTrayHint = () => fmNear() > 1
  ? "Drag from here onto a lit square. A bot can touch another or have one empty square between them."
  : "Drag from here onto a lit square. Bots have to touch, side by side or corner to corner.";

/** Clicking the tray's bot: it goes in the nearest free spot that touches the shape, front and middle first. */
function fmClickAdd() {
  if (!fm.spots.size) { fmApply(new Set([fmKey(0, 0)])); return; }
  // touching the shape before a square with a gap, then front row first, the middle first
  const touching = ([a, b]) => { for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) if ((da || db) && fm.spots.has(fmKey(a + da, b + db))) return 0; return 1; };
  const free = [...fmAllowed("tray")].map(fmParse).sort((x, y) => x[1] - y[1] || touching(x) - touching(y) || Math.abs(x[0]) - Math.abs(y[0]) || x[0] - y[0]);
  const pick = free.find(p => p[1] >= 0) || free[0];
  if (!pick) { toast("There's no room for another bot.", true); return; }
  const next = new Set(fm.spots); next.add(fmKey(pick[0], pick[1]));
  fmApply(next);
}

$("fmSource").addEventListener("pointerdown", e => fmStart(e, "tray"));
$("fmSource").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!readOnly) fmClickAdd(); } });
$("fmGrid").addEventListener("pointerdown", e => {
  const c = e.target.closest(".fm-cell");
  if (!c) return;
  if (c.classList.contains("filled")) fmStart(Object.assign(e, {}), fmKey(c.dataset.a, c.dataset.b));
});
$("fmGrid").addEventListener("click", e => {
  // empty squares are clicked like buttons (a keyboard press lands here too)
  const c = e.target.closest(".fm-cell");
  if (!c || !c.isConnected || c.classList.contains("filled") && e.detail !== 0) return;
  if (!c.classList.contains("filled") || e.detail === 0) fmToggle(+c.dataset.a, +c.dataset.b);
});
for (const t of ["fmSource", "fmGrid"]) {
  $(t).addEventListener("pointermove", fmMove);
  $(t).addEventListener("pointerup", fmEnd);
  $(t).addEventListener("pointercancel", () => { if (drag) { if (drag.ghost) drag.ghost.remove(); drag = null; fmDraw(); } });
}
window.addEventListener("resize", () => { if (current === "formations" && fm.data) fmDraw(); });

for (const name of Object.keys(FM_TEMPLATES)) {
  $("fmStarts").append(el("button", { type: "button", class: "btn ghost tiny", text: name, onclick: () => {
    if (readOnly) return;
    if (fm.spots.size && fm.dirty && !confirm("Start again from " + name.toLowerCase() + "? The shape on screen goes.")) return;
    const keep = fm.name;
    fmFresh(name);
    fm.name = keep;
    $("fmName").value = keep;
    fmDraw();
  } }));
}
$("fmStarts").append(el("button", { type: "button", class: "btn ghost tiny", text: "Empty", onclick: () => {
  if (readOnly || !fm.spots.size) return;
  if (!confirm("Take every bot off the grid?")) return;
  fmApply(new Set());
} }));

$("fmNew").addEventListener("click", () => {
  if (fm.dirty && fm.spots.size && !confirm("The shape on screen isn't saved. Start a new one anyway?")) return;
  fmFresh("Rows");
  $("fmName").focus();
});
$("fmRow").addEventListener("input", () => { fm.rowGap = +$("fmRow").value; fm.dirty = true; fmDraw(); });
$("fmSide").addEventListener("input", () => { fm.sideGap = +$("fmSide").value; fm.dirty = true; fmDraw(); });
$("fmRowServer").addEventListener("change", () => {
  fm.rowGap = $("fmRowServer").checked ? -1 : fmGap(-1, (fm.data && fm.data.defaults || {}).rowGap);
  fm.dirty = true; fmDraw();
});
$("fmSideServer").addEventListener("change", () => {
  fm.sideGap = $("fmSideServer").checked ? -1 : fmGap(-1, (fm.data && fm.data.defaults || {}).sideGap);
  fm.dirty = true; fmDraw();
});
$("fmName").addEventListener("input", () => { fm.dirty = true; $("fmState").textContent = "not saved yet"; });

async function fmSave(use) {
  if (readOnly) return;
  const name = $("fmName").value.trim();
  if (!/^[A-Za-z0-9_-]{1,24}$/.test(name)) {
    toast("Give it a name first: 1 to 24 letters, numbers, - or _ (no spaces).", true);
    $("fmName").focus();
    return;
  }
  const exists = (fm.data && fm.data.layouts || []).find(l => same(l.name, name));
  if (exists && !same(name, fm.name) && !confirm("There's already a shape called " + exists.name + ". Replace it?")) return;
  const btn = $("fmSave");
  btn.disabled = true;
  try {
    const r = await ed.request("layouts.save", {
      name, spots: fmOrder(), rowGap: fm.rowGap, sideGap: fm.sideGap, use: !!use
    });
    fmTake(r);
    fm.name = r.saved || name;
    $("fmName").value = fm.name;
    fm.dirty = false;
    fmDraw();
    toast(use ? "Saved. Marches take " + fm.name + " now." : "Saved " + fm.name + "." + (r.note ? " " + r.note : ""));
  } catch (e) {
    toast(e.message, true);
  } finally {
    btn.disabled = readOnly || !fm.spots.size;
  }
}
$("fmSave").addEventListener("click", () => fmSave(false));
$("fmUse").addEventListener("click", async () => {
  if (readOnly || !fm.data) return;
  const inUse = fm.data.inUse || "";
  if (fm.name && same(inUse, fm.name) && !fm.dirty) {
    try { fmTake(await ed.request("layouts.use", { name: "" })); fmDraw(); toast("Marches are plain rows again."); }
    catch (e) { toast(e.message, true); }
    return;
  }
  const saved = (fm.data.layouts || []).find(l => same(l.name, fm.name));
  if (fm.dirty || !saved) { await fmSave(true); return; }
  try {
    fmTake(await ed.request("layouts.use", { name: saved.name }));
    fmDraw();
    toast("Marches take " + fm.name + " now.");
  } catch (e) { toast(e.message, true); }
});
$("fmDelete").addEventListener("click", async () => {
  if (readOnly || !fm.name) return;
  if (!confirm("Delete the shape " + fm.name + "? Marches using it go back to plain rows.")) return;
  try {
    const r = await ed.request("layouts.delete", { name: fm.name });
    fmTake(r);
    toast("Deleted " + fm.name + ".");
    fm.name = ""; fm.dirty = false;
    const first = (r.layouts || [])[0];
    if (first) fmOpen(first); else fmFresh("Rows");
  } catch (e) { toast(e.message, true); }
});

start();

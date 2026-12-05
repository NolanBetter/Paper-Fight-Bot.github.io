/* The Commands page (6.5.2): every command by topic, and one search box for
   commands and settings. No AI - plain matching:
   - typing a command ("/fb spawn 5 --") shows the commands it can be, what
     goes next and what that can be;
   - anything else ("make bots guard me") is matched word by word against each
     command's words, what it does, its examples and the everyday words people
     use for it, and against every setting in FightBot's config.yml. */
import { CATEGORIES, ARGS, SYNONYMS, STOP, SETTING_WORDS } from "./commands-data.js";

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "text") e.textContent = v;
    else if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
  return e;
};

// ---------------------------------------------------------------- the commands

const ALL = [];
for (const cat of CATEGORIES) for (const c of cat.cmds) ALL.push({ ...c, cat });

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** "/fb edit clone <bot> --name <name>" -> ["edit", "clone"]: the words up to the first thing to fill in. */
const head = c => {
  const out = [];
  for (const w of c.replace(/^\/(fb|fightbot)\s+/, "").replace(/^\//, "").split(/\s+/)) {
    if (/^[<[]/.test(w) || w.startsWith("--") || w.includes("|")) break;
    out.push(w.toLowerCase());
  }
  return out;
};
for (const c of ALL) {
  c.head = head(c.c);
  c.id = "cmd-" + slug(c.head.join(" ") + " " + c.c.split(/\s+/).slice(c.head.length + 1, c.head.length + 3).join(" "));
}

/** Words, lower case, without punctuation. */
const words = s => String(s).toLowerCase().replace(/[`'’]/g, "").replace(/[^a-z0-9\-]+/g, " ").split(/\s+/).filter(Boolean);
/** guards -> guard, walking -> walk, bots -> bot: near enough for matching. */
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w.replace(/s$/, "");

for (const c of ALL) {
  c.wHead = new Set(c.head);
  c.wSyntax = new Set(words(c.c.replace(/[<[][^>\]]*[>\]]/g, " ")));
  c.wKeys = new Set(words(c.k || "").map(stem));
  c.wWhat = new Set(words(c.w).map(stem));
  c.wEg = new Set(words((c.eg || []).join(" ")));
}

// ---------------------------------------------------------------- the settings

let SETTINGS = [];

/** FightBot's config.yml: each setting's full key, default and the words above and beside it. */
function readConfig(text) {
  const out = [];
  const stack = [];
  let notes = [], heading = "";
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) { notes = []; continue; }
    const indent = raw.length - raw.trimStart().length;
    if (line.startsWith("#")) {
      const c = line.replace(/^#+\s?/, "");
      const box = c.match(/^[─━═=\-]{2,}\s*(.*?)\s*[─━═=\-]*$/);
      if (box) { if (box[1]) heading = box[1]; notes = []; continue; }
      if (/^\d+\.\s+[A-Z]/.test(c.trim()) && indent === 0) { notes = []; continue; }   // "  12. THE SERVER"
      notes.push(c);
      continue;
    }
    if (line.startsWith("- ")) continue;
    const m = raw.match(/^(\s*)([A-Za-z0-9_.\-]+):(?:\s+(.*))?$/);
    if (!m) { notes = []; continue; }
    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
    let val = (m[3] || "").trim(), side = "";
    const hash = val.search(/\s+#/);
    if (val.startsWith("#")) { side = val.slice(1).trim(); val = ""; }
    else if (hash >= 0) { side = val.slice(hash).replace(/^\s+#\s?/, ""); val = val.slice(0, hash).trim(); }
    const key = [...stack.map(s => s.key), m[2]].join(".");
    if (val === "") {
      stack.push({ indent, key: m[2] });
      if (notes.length) out.push({ key, def: null, help: notes.join(" "), heading });
    } else {
      out.push({ key, def: val, help: [notes.join(" "), side].filter(Boolean).join(" "), heading });
    }
    notes = [];
  }
  for (const s of out) {
    s.wKey = new Set(words(s.key.replace(/\./g, " ")).map(stem));
    s.wHelp = new Set(words(s.help).map(stem));
    s.wHead = new Set(words(s.heading).map(stem));
  }
  return out;
}

fetch("assets/fightbot-config.yml").then(r => r.ok ? r.text() : "").then(t => {
  SETTINGS = t ? readConfig(t) : [];
  if ($("cxq").value.trim()) search();
}).catch(() => { /* commands still work */ });

// ---------------------------------------------------------------- matching what people say

/** The words of a question that mean something, each with the words it can stand for. */
function terms(q) {
  let w = words(q);
  const kept = w.filter(x => !STOP.has(x));
  if (kept.length) w = kept;
  return w.map(x => {
    const alts = new Set([x, stem(x)]);
    if (SYNONYMS[x]) alts.add(SYNONYMS[x]);
    if (SYNONYMS[stem(x)]) alts.add(SYNONYMS[stem(x)]);
    return { word: x, alts: [...alts] };
  });
}

const near = (set, a) => {
  if (set.has(a)) return 2;
  if (a.length >= 4) for (const s of set) if (s.startsWith(a) || (s.length >= 4 && a.startsWith(s))) return 1;
  return 0;
};

function scoreCommand(c, ts) {
  let total = 0, hit = 0;
  for (const t of ts) {
    let best = 0;
    for (const a of t.alts) {
      best = Math.max(best,
        c.wHead.has(a) ? 12 : 0,
        near(c.wSyntax, a) * 4,
        near(c.wKeys, a) * 3,
        near(c.wWhat, a) * 1.5,
        near(c.wEg, a));
    }
    if (best > 0) hit++;
    total += best;
  }
  return hit ? total * (hit / ts.length) * (hit / ts.length) : 0;
}

function scoreSetting(s, ts) {
  let total = 0, hit = 0;
  for (const t of ts) {
    let best = 0;
    for (const a of t.alts) best = Math.max(best, near(s.wKey, a) * 4, near(s.wHelp, a) * 1.2, near(s.wHead, a) * 1.5);
    if (best > 0) hit++;
    total += best;
  }
  return hit ? total * (hit / ts.length) * (hit / ts.length) : 0;
}

// ---------------------------------------------------------------- finishing a command

/** "/fb spawn [count|--name <name>] --location <x> <y> <z>" as tokens: words, flags and things to fill in. */
function tokens(c) {
  const s = c.replace(/^\/(fb|fightbot)\s+/, "");
  const out = [];
  let buf = "", depth = 0;
  for (const ch of s) {
    if (ch === "<" || ch === "[") depth++;
    if (ch === ">" || ch === "]") depth--;
    if (ch === " " && depth === 0) { if (buf) out.push(buf); buf = ""; continue; }
    buf += ch;
  }
  if (buf) out.push(buf);
  return out;
}

/** Can this typed word stand where this token is? */
function fits(tok, w) {
  const lw = w.toLowerCase();
  if (/^[<[]/.test(tok)) {
    if (lw.startsWith("--")) return tok.toLowerCase().includes(lw.split("=")[0]);
    return true;
  }
  if (tok.includes("|")) return tok.toLowerCase().split("|").some(x => x === lw);
  return tok.toLowerCase() === lw;
}

/**
 * Commands that what's typed could be the start of: how far it got, and the
 * token that comes next. The last word, still being typed, only has to be the
 * start of a token.
 */
function finishes(q) {
  let s = q.replace(/^\s*\//, "").replace(/^(fb|fightbot)\s+/i, "");
  const open = /\s$/.test(q);
  const typed = s.trim() ? s.trim().split(/\s+/) : [];
  const out = [];
  for (const c of ALL) {
    if (/^\/(kick|ban)/.test(c.c)) continue;
    const t = tokens(c.c);
    let i = 0, ok = true, literal = 0;
    for (let n = 0; n < typed.length; n++) {
      const w = typed[n], last = n === typed.length - 1 && !open;
      if (i >= t.length) {
        // past the end: a placeholder that takes several words (<words>, x y z) carries on
        if (t.length && /words|player\.\.\./.test(t[t.length - 1])) continue;
        ok = false; break;
      }
      // a flag typed early: skip ahead to where it's written
      if (w.startsWith("--") && !fits(t[i], w)) {
        const at = t.findIndex((x, k) => k > i && x.toLowerCase().includes(w.toLowerCase()));
        if (at > 0) { i = at; }
      }
      if (last) {
        const tok = t[i].toLowerCase();
        const plain = !/^[<[]/.test(tok);
        if (plain ? tok.split("|").some(x => x.startsWith(w.toLowerCase())) : true) { if (plain) literal++; i++; continue; }
        ok = false; break;
      }
      if (!fits(t[i], w)) { ok = false; break; }
      if (!/^[<[]/.test(t[i])) literal++;
      i++;
    }
    if (!ok || (typed.length && literal === 0)) continue;
    out.push({ c, t, at: open || !typed.length ? i : Math.max(0, i - 1), done: i, literal });
  }
  out.sort((a, b) => b.literal - a.literal || a.t.length - b.t.length);
  return out;
}

/** What goes in a token: its ARGS entry, matched on the first <...> in it. */
function argFor(tok) {
  const inner = tok.replace(/^\[|\]$/g, "");
  if (ARGS[inner]) return ARGS[inner];
  for (const k of Object.keys(ARGS)) if (inner.includes(k)) return ARGS[k];
  if (inner.includes("|") && !inner.includes("<")) return { say: "one of these:", opts: inner.split("|") };
  return null;
}

// ---------------------------------------------------------------- drawing

/** A command's syntax with what you fill in coloured; from "done" on it's brighter, the "next" token picked out. */
function syntax(c, done = -1, next = -1) {
  const t = tokens(c);
  const lead = c.match(/^\/(fb|fightbot)\s+/) ? "/fb " : "";
  const box = el("code", { class: "cx-syn" });
  if (lead) box.append(el("span", { class: done > 0 ? "cx-typed" : "", text: lead }));
  t.forEach((tok, i) => {
    const cls = ["cx-tok", /^[<[]/.test(tok) ? "cx-ph" : "", i < done ? "cx-typed" : "", i === next ? "cx-next" : ""].filter(Boolean).join(" ");
    box.append(el("span", { class: cls, text: tok }), i < t.length - 1 ? " " : "");
  });
  return box;
}

/** `code` in the descriptions, as code. */
function rich(text) {
  const p = el("p", { class: "cx-what" });
  String(text).split(/(`[^`]+`)/).forEach(part => {
    if (part.startsWith("`") && part.endsWith("`")) p.append(el("code", { text: part.slice(1, -1) }));
    else if (part) p.append(part);
  });
  return p;
}

function copyButton(text) {
  return el("button", { class: "cx-copy", type: "button", "aria-label": "Copy " + text, onclick: async ev => {
    const b = ev.currentTarget;
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
    catch (e) { b.textContent = "Select it"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1400);
  } }, "Copy");
}

function examples(c) {
  if (!c.eg || !c.eg.length) return null;
  return el("ul", { class: "cx-eg" }, c.eg.map(e => el("li", {}, el("code", { text: e }), copyButton(e))));
}

function card(c, extra) {
  return el("article", { class: "cx-card" },
    el("div", { class: "cx-card-top" }, syntax(c.c), el("a", { class: "cx-topic", href: "#" + c.cat.id, text: c.cat.title })),
    rich(c.w),
    extra || null,
    examples(c));
}

function settingCard(s) {
  return el("article", { class: "cx-card cx-set" },
    el("div", { class: "cx-card-top" },
      el("code", { class: "cx-syn" }, el("span", { class: "cx-key", text: s.key }), s.def != null ? el("span", { class: "cx-def", text: ": " + s.def }) : null),
      el("span", { class: "cx-topic", text: s.heading ? "Setting · " + s.heading : "Setting" })),
    rich(s.help.length > 320 ? s.help.slice(0, 317).replace(/\s+\S*$/, "") + "…" : s.help || "A setting in config.yml."),
    el("p", { class: "cx-where", text: "Change it in /fb settings, the web editor (/fb web), or config.yml then /fb reload." }));
}

function nextHelp(f) {
  const tok = f.t[f.at];
  if (!tok || f.at < f.done - 1) return null;
  const a = argFor(tok);
  const box = el("div", { class: "cx-nexthelp" },
    el("span", { class: "cx-nextlab", text: f.at >= f.t.length ? "That's all of it." : "Next: " }),
    f.at < f.t.length ? el("code", { text: tok }) : null,
    a && f.at < f.t.length ? el("span", { text: " " + a.say }) : null);
  if (a && a.opts && f.at < f.t.length) {
    const row = el("div", { class: "cx-opts" });
    for (const o of a.opts) row.append(el("button", { type: "button", class: "cx-opt", text: o, onclick: () => fill(o) }));
    box.append(row);
  }
  return box;
}

/** A chosen word goes on the end of what's typed. */
function fill(word) {
  const q = $("cxq");
  const v = q.value;
  q.value = (/\s$/.test(v) || !v ? v : v.replace(/\S+$/, (m) => m.startsWith("--") && !word.startsWith("--") ? m + " " : "")) + word + " ";
  q.focus();
  search();
}

function search() {
  const q = $("cxq").value;
  const out = $("cxOut");
  out.replaceChildren();
  const trimmed = q.trim();
  try { history.replaceState(null, "", trimmed ? "?q=" + encodeURIComponent(trimmed) : location.pathname); } catch (e) { /* fine */ }
  if (!trimmed) { out.hidden = true; return; }
  out.hidden = false;

  // typing a command: what it can be, and what comes next
  const first = trimmed.replace(/^\//, "").replace(/^(fb|fightbot)\s+/i, "").split(/\s+/)[0].toLowerCase();
  const looksTyped = /^\//.test(trimmed) || /^(fb|fightbot)\b/i.test(trimmed) || ALL.some(c => c.head[0] === first);
  if (looksTyped) {
    const f = finishes(q);
    if (f.length) {
      out.append(el("h2", { class: "cx-h", text: f.length === 1 ? "Finishing the command" : "Commands it could be" }));
      for (const x of f.slice(0, 4)) {
        const art = card(x.c);
        art.querySelector(".cx-syn").replaceWith(syntax(x.c.c, x.done, x.at));
        const help = nextHelp(x);
        if (help) art.insertBefore(help, art.querySelector(".cx-what").nextSibling);
        out.append(art);
      }
      if (f.length > 4) out.append(el("p", { class: "cx-more", text: "…and " + (f.length - 4) + " more. Type a little more to narrow it down." }));
      return;
    }
  }

  // anything else: commands and settings, by what they mean
  const ts = terms(trimmed);
  if (!ts.length) return;
  let cmds = ALL.map(c => ({ c, s: scoreCommand(c, ts) })).filter(x => x.s >= 2.5).sort((a, b) => b.s - a.s);
  let sets = SETTINGS.map(s => ({ s, v: scoreSetting(s, ts) })).filter(x => x.v >= 3).sort((a, b) => b.v - a.v);
  // only the ones close to the best: a weak match under a strong one is noise
  if (cmds.length) cmds = cmds.filter(x => x.s >= cmds[0].s * 0.35);
  if (sets.length) sets = sets.filter(x => x.v >= sets[0].v * 0.35);
  if (!cmds.length && !sets.length) {
    out.append(el("p", { class: "cx-none", text: "Nothing matches “" + trimmed + "”. Try other words, or look through the topics below." }));
    return;
  }
  const drawCmds = () => {
    if (!cmds.length) return;
    out.append(el("h2", { class: "cx-h", text: "Commands" }));
    for (const x of cmds.slice(0, 6)) out.append(card(x.c));
  };
  const drawSets = () => {
    if (!sets.length) return;
    out.append(el("h2", { class: "cx-h", text: "Settings" }));
    for (const x of sets.slice(0, cmds.length ? 4 : 6)) out.append(settingCard(x.s));
  };
  // "turn off pillaring": a setting is what they're after
  const wantsSetting = words(trimmed).some(w => SETTING_WORDS.has(w));
  if (wantsSetting || (sets.length && (!cmds.length || sets[0].v > cmds[0].s * 1.5))) { drawSets(); drawCmds(); }
  else { drawCmds(); drawSets(); }
}

// ---------------------------------------------------------------- every command, by topic

function drawAll() {
  const idx = $("cxIndex"), all = $("cxAll");
  for (const cat of CATEGORIES) {
    idx.append(el("a", { href: "#" + cat.id, text: cat.title }));
    const sec = el("section", { class: "cx-cat", id: cat.id, "aria-labelledby": cat.id + "-h" },
      el("h2", { id: cat.id + "-h", text: cat.title }),
      el("p", { class: "cx-about", text: cat.about }));
    const list = el("div", { class: "cx-list" });
    for (const c of cat.cmds) {
      list.append(el("div", { class: "cx-row", id: c.id },
        el("div", { class: "cx-row-cmd" }, syntax(c.c)),
        el("div", { class: "cx-row-body" }, rich(c.w), examples(c))));
    }
    sec.append(list);
    all.append(sec);
  }
}

drawAll();
const q = $("cxq");
let timer = 0;
q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 90); });
q.addEventListener("keydown", e => { if (e.key === "Escape") { q.value = ""; search(); } });
document.addEventListener("keydown", e => {
  if (e.key === "/" && document.activeElement !== q && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
    e.preventDefault();
    q.focus();
  }
});
const start = new URLSearchParams(location.search).get("q");
if (start) { q.value = start; search(); }

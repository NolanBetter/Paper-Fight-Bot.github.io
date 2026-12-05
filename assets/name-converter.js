/* FightBot name list converter: any name lists in, a botnames.yml out.
   Pure logic, no page - the Tools page draws it. */

// The header FightBot ships botnames.yml with
const DEFAULT_HEADER = [
  "# FightBot - Name Pool",
  "#",
  "# Names listed here are used when config.yml has identity.name-source: file",
  "# and you spawn with --random. Leave it empty to let FightBot make names up.",
  "#",
  "# Rules FightBot enforces for you:",
  "#   - 16 characters maximum (Minecraft's limit)",
  "#   - never a name that belongs to someone who has played on this server",
  "#   - never two bots with the same name",
  "# If every name here is unavailable, it falls back to a made-up one.",
  "#",
  "# Example:",
  "# names:",
  "#   - jake2011",
  "#   - SleepyPanda",
  ""
].join("\n");

// Blocked anywhere in the name. These almost never turn up inside a normal word.
const BLOCKED_ANYWHERE = [
  "nigg", "faggot", "fagot", "retard", "kkk", "cunt", "whore", "slut", "fuck", "shit",
  "bitch", "porn", "pussy", "dildo", "tranny", "wetback", "molest", "nutsack", "hitler",
  "suicide", "selfharm", "killyourself", "vagina", "twat"
];
// Blocked only as a whole word, because they hide inside normal names:
// Torpedo, Therapist, SkyStar, Crisis, Dickens, Nigeria, Grape, Raccoon, Peacock, Sussex.
// A word is a part between underscores, capital letters or numbers: Big_Dick, BigDick, Dick99.
const BLOCKED_WORDS = [
  "dick", "pedo", "rapist", "rape", "raping", "racist", "nazi", "kys", "kms", "isis", "jihad", "sexy",
  "chink", "beaner", "penis", "niger", "nig", "fuk", "fag", "cum", "sex", "cock", "anal",
  "coon", "wank"
];
const VALID = /^[A-Za-z0-9_]{3,16}$/;
const YAML_WORDS = { y: 1, n: 1, yes: 1, no: 1, true: 1, false: 1, on: 1, off: 1, null: 1, nil: 1, none: 1, "~": 1 };
const NAME_HEADER = /^(names?|users?|usernames?|ign|ingamenames?|players?|playernames?|minecraftnames?|mcnames?|gamertags?|nicks?|nicknames?|bots?|botnames?|accounts?)$/;

// Common number-for-letter swaps undone: 0=o 1=i 3=e 4=a 5=s 7=t 8=b 9=g
function unleet(s) {
  return s.toLowerCase()
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a")
    .replace(/5/g, "s").replace(/7/g, "t").replace(/8/g, "b").replace(/9/g, "g");
}

// The words in a name: split at underscores and capital letters.
function words(name) {
  const out = [];
  name.split("_").forEach(part => {
    part.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .split(" ").forEach(w => {
        if (!w) return;
        out.push(unleet(w));                                                    // D1ck -> dick
        w.split(/[0-9]+/).forEach(letters => { if (letters) out.push(letters.toLowerCase()); });   // Dick99 -> dick
      });
  });
  return out;
}

const sameWord = (w, bad) => w === bad || w === bad + "s";

// The blocked word in a name, or null. extra: words the user added, blocked anywhere.
function blockedWord(name, extra, builtIn) {
  const flat = name.toLowerCase().replace(/_/g, "");
  const flatLeet = unleet(name).replace(/_/g, "");
  const anywhere = (builtIn === false ? [] : BLOCKED_ANYWHERE).concat(extra || []);
  for (const a of anywhere) {
    const w = String(a).toLowerCase().replace(/[\s_]/g, "");
    if (!w) continue;
    if (flat.includes(w) || flatLeet.includes(unleet(w))) return a;
  }
  if (builtIn === false) return null;
  const ws = words(name);
  for (const bad of BLOCKED_WORDS) for (const w of ws) if (sameWord(w, bad)) return bad;
  return null;
}

function stripQuotes(s) {
  s = s.trim();
  if (s.length >= 2 && (s[0] === '"' || s[0] === "'") && s[s.length - 1] === s[0]) s = s.slice(1, -1);
  return s.trim();
}

function fromJson(v) {
  if (Array.isArray(v)) {
    const out = [];
    v.forEach(x => {
      if (typeof x === "string" || typeof x === "number") out.push(String(x));
      else if (x && typeof x === "object") {
        const n = x.name || x.username || x.Name || x.ign;
        if (n) out.push(String(n));
      }
    });
    return out;
  }
  if (v && typeof v === "object") {
    const keys = Object.keys(v);
    for (const k of keys) if (/^(names|namepool|name_pool|pool|bots|botnames)$/i.test(k) && Array.isArray(v[k])) return fromJson(v[k]);
    for (const k of keys) if (Array.isArray(v[k])) return fromJson(v[k]);
  }
  return [];
}

function fromYaml(text) {
  const out = [];
  let inList = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, "");
    if (/^\s*#/.test(line) || !line.trim()) continue;
    const m = line.match(/^\s*names\s*:\s*(.*)$/i);
    if (m) {
      const rest = m[1].trim();
      if (rest.charAt(0) === "[") {
        rest.replace(/^\[|\]$/g, "").split(",").forEach(t => { t = stripQuotes(t); if (t) out.push(t); });
        inList = false;
      } else inList = true;
      continue;
    }
    if (inList) {
      const item = line.match(/^\s*-\s*(.*)$/);
      if (item) { const t = stripQuotes(item[1]); if (t) out.push(t); }
      else if (/^\S/.test(line)) inList = false;
    }
  }
  return out;
}

function fromPlain(text) {
  const out = [];
  text.split(/[\r\n,;\t]+/).forEach(t => {
    t = t.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "");
    t = stripQuotes(t);
    if (t) out.push(t);
  });
  return out;
}

// A spreadsheet export (rows with columns): the names column, or null if it isn't one.
function fromTable(lines, fileName) {
  if (lines.length < 2) return null;
  for (const sep of ["\t", ";", ","]) {
    const rows = lines.map(l => l.split(sep).map(stripQuotes));
    const cols = rows[0].length;
    if (cols < 2) continue;
    const same = rows.filter(r => r.length === cols).length;
    if (same < rows.length * 0.9) continue;
    const head = rows[0].map(c => c.toLowerCase().replace(/[\s_-]/g, ""));
    for (let c = 0; c < cols; c++) {
      if (NAME_HEADER.test(head[c])) {
        return { names: rows.slice(1).map(r => r[c] || "").filter(Boolean), format: "table, '" + rows[0][c] + "' column" };
      }
    }
    if (!/\.(csv|tsv)$/i.test(fileName || "")) return null;
    // No header: the column with the most names in it, if the others aren't names
    const looks = [];
    for (let k = 0; k < cols; k++) looks.push(rows.filter(r => VALID.test(r[k] || "") && /[A-Za-z]/.test(r[k])).length);
    let best = 0;
    for (let b = 1; b < cols; b++) if (looks[b] > looks[best]) best = b;
    if (looks.every(n => n >= rows.length * 0.8)) return null;   // every column is names: read them all
    return { names: rows.map(r => r[best] || "").filter(Boolean), format: "table, column " + (best + 1) };
  }
  return null;
}

// Returns { names, format, header } for one file or paste.
function parse(text, fileName) {
  text = String(text || "").replace(/^﻿/, "");
  const trimmed = text.trim();
  if (!trimmed) return { names: [], format: "empty", header: null };
  if (trimmed[0] === "{" || trimmed[0] === "[") {
    try { return { names: fromJson(JSON.parse(trimmed)), format: "JSON", header: null }; } catch (e) { /* not JSON */ }
  }
  if (/^\s*names\s*:/im.test(text)) {
    let header = null;
    const hm = text.match(/^((?:[ \t]*#.*\r?\n|[ \t]*\r?\n)+)/);
    if (hm && /#/.test(hm[1])) header = hm[1].replace(/\r\n/g, "\n").replace(/\n*$/, "\n\n");
    return { names: fromYaml(text), format: "YAML", header };
  }
  let lines = text.split(/\r?\n/).filter(l => l.trim() && !/^\s*#/.test(l));
  const table = fromTable(lines, fileName);
  if (table) return { names: table.names, format: table.format, header: null };
  // A one-column export's heading ("Username") isn't a name
  if (lines.length > 1 && /^(names?|usernames?|ign|playernames?|minecraftnames?|botnames?)$/.test(lines[0].toLowerCase().replace(/[\s_-]/g, ""))) lines = lines.slice(1);
  return { names: fromPlain(lines.join("\n")), format: "list", header: null };
}

const quote = name => /^[0-9]/.test(name) || YAML_WORDS[name.toLowerCase()] ? "'" + name + "'" : name;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// sources: [{ name, text }]. options: { filter, extra: [], order: keep|az|shuffle }
// dropped reasons: long, short, symbols, blocked, duplicate
export function convert(sources, options = {}) {
  const seen = {}, kept = [], dropped = [], perSource = [];
  let header = null, total = 0, dupes = 0;
  for (const src of sources) {
    const p = parse(src.text, src.name);
    if (p.header && !header) header = p.header;
    perSource.push({ name: src.name, format: p.format, count: p.names.length });
    for (const raw of p.names) {
      total++;
      const n = raw.trim();
      let reason = null, word = null;
      if (n.length > 16) reason = "long";
      else if (n.length < 3) reason = "short";
      else if (!VALID.test(n)) reason = "symbols";
      else if ((word = blockedWord(n, options.extra, options.filter !== false))) reason = "blocked";
      if (reason) { dropped.push({ name: n, reason, word, source: src.name }); continue; }
      const key = n.toLowerCase();
      if (seen[key]) { dupes++; dropped.push({ name: n, reason: "duplicate", of: seen[key], source: src.name }); continue; }
      seen[key] = n;
      kept.push(n);
    }
  }
  if (options.order === "az") kept.sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0);
  else if (options.order === "shuffle") shuffle(kept);
  const yaml = (header || DEFAULT_HEADER + "\n")
    + (kept.length ? "names:\n" + kept.map(n => "  - " + quote(n)).join("\n") + "\n" : "names: []\n");
  return { yaml, kept, dropped, duplicates: dupes, total, sources: perSource };
}

export { parse, blockedWord as isBlocked, DEFAULT_HEADER };

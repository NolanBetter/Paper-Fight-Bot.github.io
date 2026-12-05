/* The Tools page: the name list converter and the AI lore maker. */
import { convert } from "./name-converter.js";
import { VOICES, PERSONALITIES, LENGTHS, buildFile, split, botNameOk, EXAMPLE } from "./lore-maker.js";
import { makeZip, saveFile } from "./zip.js";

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

const say = (id, text) => {
  const s = $(id);
  s.textContent = text;
  clearTimeout(s._t);
  s._t = setTimeout(() => { s.textContent = ""; }, 2600);
};

async function copy(text, sayId) {
  try { await navigator.clipboard.writeText(text); say(sayId, "Copied."); }
  catch (e) { say(sayId, "Your browser wouldn't copy it - select the text instead."); }
}

const download = (name, text) => saveFile(new Blob([text], { type: "text/plain" }), name);

// ---------------------------------------------------------------- picking a tool

function pick(which, focus) {
  for (const t of ["names", "lore"]) {
    const on = t === which;
    $("tab-" + t).setAttribute("aria-selected", on);
    $(t).hidden = !on;
  }
  if (focus) $("tab-" + which).focus();
  try { history.replaceState(null, "", "#" + which); } catch (e) { /* fine */ }
}
$("tab-names").addEventListener("click", () => pick("names"));
$("tab-lore").addEventListener("click", () => pick("lore"));
document.querySelector(".tl-pick").addEventListener("keydown", e => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  pick($("tab-names").getAttribute("aria-selected") === "true" ? "lore" : "names", true);
});
if (location.hash === "#lore") pick("lore");

// ---------------------------------------------------------------- name list converter

const ncFiles = [];   // { name, text }
let ncLast = null;

function ncAdd(list) {
  for (const f of list) f.text().then(text => { ncFiles.push({ name: f.name, text }); ncDraw(); });
}

const WHY = { long: "longer than 16 characters", short: "shorter than 3 characters", symbols: "has spaces or symbols" };
const PLURAL = { long: "too long", short: "too short", symbols: "with spaces or symbols", blocked: "blocked", duplicate: "duplicates" };

function ncDraw() {
  const sources = ncFiles.slice();
  if ($("ncPaste").value.trim()) sources.push({ name: "Pasted names", text: $("ncPaste").value });
  const extra = $("ncExtra").value.split(",").map(s => s.trim()).filter(Boolean);
  ncLast = convert(sources, { filter: $("ncFilter").checked, extra, order: $("ncOrder").value });

  $("ncFiles").replaceChildren(...ncFiles.map((f, i) => {
    const s = ncLast.sources[i] || { count: 0, format: "" };
    return el("li", {}, el("span", {}, el("b", { text: f.name }), " " + s.count + " names, " + s.format),
      el("button", { type: "button", class: "tl-link", text: "Remove", "aria-label": "Remove " + f.name,
        onclick: () => { ncFiles.splice(i, 1); ncDraw(); } }));
  }));

  const counts = {};
  for (const d of ncLast.dropped) counts[d.reason] = (counts[d.reason] || 0) + 1;
  const stat = (n, label, cls) => el("div", { class: "tl-stat " + (cls || "") }, el("b", { text: String(n) }), el("span", { text: label }));
  $("ncStats").replaceChildren(stat(ncLast.kept.length, "names kept", "good"), stat(ncLast.total, "read"),
    stat(ncLast.duplicates, "duplicates"), stat(ncLast.dropped.length - ncLast.duplicates, "left out"));

  if (ncLast.dropped.length) {
    $("ncDroppedBox").hidden = false;
    $("ncDroppedSum").textContent = "Names left out: " + ["blocked", "symbols", "long", "short", "duplicate"]
      .filter(k => counts[k]).map(k => counts[k] + " " + PLURAL[k]).join(", ");
    const order = { blocked: 0, symbols: 1, long: 2, short: 3, duplicate: 4 };
    $("ncDropped").replaceChildren(...ncLast.dropped.slice().sort((a, b) => order[a.reason] - order[b.reason]).slice(0, 500).map(d =>
      el("li", {}, el("code", { text: d.name }), " ",
        el("span", { text: d.reason === "duplicate" ? (d.of === d.name ? "listed twice" : "same name as " + d.of)
          : d.reason === "blocked" ? "blocked word: " + d.word : WHY[d.reason] }))));
  } else $("ncDroppedBox").hidden = true;

  $("ncOut").textContent = ncLast.yaml;
  $("ncDownload").disabled = $("ncCopy").disabled = !ncLast.kept.length;
}

const drop = $("ncDrop");
drop.addEventListener("click", () => $("ncFile").click());
drop.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("ncFile").click(); } });
drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); ncAdd(e.dataTransfer.files); });
$("ncFile").addEventListener("change", e => { ncAdd(e.target.files); e.target.value = ""; });
["ncPaste", "ncExtra"].forEach(id => $(id).addEventListener("input", ncDraw));
["ncFilter", "ncOrder"].forEach(id => $(id).addEventListener("change", ncDraw));
$("ncDownload").addEventListener("click", () => {
  if (!ncLast || !ncLast.kept.length) return;
  download("botnames.yml", ncLast.yaml);
  say("ncSaid", "Downloaded " + ncLast.kept.length + " names.");
});
$("ncCopy").addEventListener("click", () => ncLast && copy(ncLast.yaml, "ncSaid"));
$("ncClear").addEventListener("click", () => { ncFiles.length = 0; $("ncPaste").value = ""; ncDraw(); });
ncDraw();

// ---------------------------------------------------------------- AI lore: one bot

const option = (value, text) => el("option", { value, text });

function voices() {
  const keep = $("lmVoice").value;
  $("lmVoice").replaceChildren(option("", "Its own (from its name)"), ...VOICES[$("lmCompany").value].map(v => option(v, v)));
  if ([...$("lmVoice").options].some(o => o.value === keep)) $("lmVoice").value = keep;
}
$("lmPers").append(option("", "Its own (from its name)"), ...PERSONALITIES.map(([id, label]) => option(id, label)));
$("lmLength").append(option("", "The server's (ai.length)"), ...LENGTHS.map(([id, label]) => option(id, label)));
voices();

function lmDraw() {
  const name = $("lmName").value.trim() || "Bob123";
  const text = buildFile({ voice: $("lmVoice").value, personality: $("lmPers").value, length: $("lmLength").value,
    who: $("lmWho").value, act: $("lmAct").value, remember: $("lmRemember").value });
  $("lmPath").textContent = "ai-lore/bots/" + name + ".txt";
  $("lmOut").textContent = text || "Fill in the form, and the file shows here.";
  $("lmCount").textContent = text.length.toLocaleString() + " characters" + (text.length > 16000 ? " - more than ai.lore-limit sends" : "");
  const ok = botNameOk($("lmName").value.trim());
  $("lmPath").classList.toggle("bad", !!$("lmName").value.trim() && !ok);
  $("lmDownload").disabled = $("lmCopy").disabled = !text.trim();
  return { name, text, ok };
}
["lmName", "lmWho", "lmAct", "lmRemember"].forEach(id => $(id).addEventListener("input", lmDraw));
["lmVoice", "lmPers", "lmLength"].forEach(id => $(id).addEventListener("change", lmDraw));
$("lmCompany").addEventListener("change", () => { voices(); lmDraw(); });
$("lmDownload").addEventListener("click", () => {
  const r = lmDraw();
  if (!r.ok) return say("lmSaid", "A bot's name is 3 to 16 letters, numbers and _ - the file is named after it.");
  download(r.name + ".txt", r.text);
  say("lmSaid", "Downloaded " + r.name + ".txt - it goes in ai-lore/bots/.");
});
$("lmCopy").addEventListener("click", () => copy(lmDraw().text, "lmSaid"));
lmDraw();

// ---------------------------------------------------------------- AI lore: one long document

let lsLast = null;

function lsDraw() {
  lsLast = split($("lsText").value);
  const { files, problems, notes } = lsLast;
  $("lsProblems").replaceChildren(...problems.map(p => el("li", { class: "bad", text: p })), ...notes.map(n => el("li", { text: n })));
  $("lsCount").textContent = files.length ? files.length + (files.length === 1 ? " file" : " files") : "";
  $("lsFiles").replaceChildren(...files.map(f => el("details", { class: "tl-sfile" },
    el("summary", {}, el("span", { class: "tl-path", text: "ai-lore/" + f.path }), el("span", { class: "tl-count", text: f.text.length.toLocaleString() + " characters" })),
    el("pre", { class: "tl-out", text: f.text }),
    el("button", { type: "button", class: "tl-link", text: "Download this one", onclick: () => download(f.path.split("/").pop(), f.text) }))));
  if (!files.length && !problems.length) $("lsFiles").append(el("p", { class: "tl-empty", text: "Paste your story, and the files it makes show here." }));
  $("lsZip").disabled = !files.length;
}
$("lsText").addEventListener("input", lsDraw);
$("lsFile").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  if (!/\.(txt|md)$/i.test(f.name)) { say("lsSaid", "A .txt or .md file, please."); e.target.value = ""; return; }
  $("lsText").value = await f.text();
  lsDraw();
});
$("lsExample").addEventListener("click", () => { $("lsText").value = EXAMPLE; lsDraw(); });
$("lsZip").addEventListener("click", () => {
  if (!lsLast || !lsLast.files.length) return;
  const enc = new TextEncoder();
  saveFile(makeZip(lsLast.files.map(f => ({ name: "ai-lore/" + f.path, bytes: enc.encode(f.text) }))), "ai-lore.zip");
  say("lsSaid", "Downloaded ai-lore.zip - unzip it in plugins/FightBot/.");
});
for (const r of document.querySelectorAll('input[name="loreMode"]')) {
  r.addEventListener("change", () => {
    const one = document.querySelector('input[name="loreMode"]:checked').value === "one";
    $("loreOne").hidden = !one;
    $("loreSplit").hidden = one;
  });
}
lsDraw();

/* Extensions: the form for sharing a skin pack or config, and for changing
   its details later. One <dialog>, built here, used by both pages. */

import { el } from "./ui.js";
import { KINDS, LIMITS, makeIcon, readConfigFile, readSkin, droppedFiles } from "./ext-data.js";
import { read, looksLikeFightBot, scrub } from "./fbconfig.js";

let dialog = null;

/**
 * Open the form.
 * @param kind     "skins" or "configs"
 * @param project  its details now, to change them - or null for a new one
 * @param save     async (fields, say) => { ... } - throw to show an error; say(text) shows how it's going
 *                 fields: { title, summary, about, icon, version, fb, category, yaml?, blanked?, skins? }
 */
export function openForm(kind, project, save) {
  if (dialog) dialog.remove();
  const meta = KINDS[kind];
  const isNew = !project;
  const cfg = kind === "configs";
  let icon = project ? project.icon || "" : "";
  let yaml = null, blanked = [];

  const input = (id, max, place, value) => el("input", { id, className: "ed-input", maxLength: max, placeholder: place || "", value: value || "" });
  const title = input("fTitle", LIMITS.title[1], cfg ? "Practice arena" : "Robot army", project && project.title);
  title.required = true; title.minLength = LIMITS.title[0];
  const summary = input("fSummary", LIMITS.summary, cfg ? "Bots that hit hard and never give up" : "Forty shiny robots for your bots", project && project.summary);
  const cat = el("select", { id: "fCat" }, ...meta.cats.map(([v, l]) => el("option", { value: v, textContent: l })));
  cat.value = project ? project.category || "other" : meta.cats[0][0];
  const version = input("fVersion", LIMITS.version, "1.0", project && project.version);
  const fb = input("fFb", LIMITS.fb, "6.4.12", project && project.fb);
  const about = el("textarea", { id: "fAbout", className: "ed-input", rows: 5, maxLength: LIMITS.about, value: (project && project.about) || "" });
  const note = el("p", { className: "form-note", hidden: true });
  const say = (t, bad) => { note.textContent = t || ""; note.hidden = !t; note.classList.toggle("bad", !!bad); };

  // the icon: any picture, made into a small PNG here
  const iconBtn = el("button", { type: "button", className: "icon-btn", ariaLabel: "Pick an icon" });
  const iconFile = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", hidden: true });
  const iconClear = el("button", { type: "button", className: "dd-link", textContent: "Take the icon off", hidden: !icon });
  const showIcon = () => {
    iconBtn.replaceChildren(icon ? el("img", { src: icon, alt: "" }) : el("span", { textContent: "Add an icon" }));
    iconClear.hidden = !icon;
  };
  iconBtn.addEventListener("click", () => iconFile.click());
  iconFile.addEventListener("change", async () => {
    const f = iconFile.files[0];
    iconFile.value = "";
    if (!f) return;
    try { icon = await makeIcon(f); showIcon(); say(""); } catch (e) { say(e.message, true); }
  });
  iconClear.addEventListener("click", () => { icon = ""; showIcon(); });
  showIcon();

  // a config: the file, read and checked as soon as it's picked
  const file = el("input", { type: "file", id: "fFile", accept: ".yml,.yaml", className: "filepick" });
  const fileNote = el("p", { className: "hint", innerHTML: 'Found in <code class="cmd">plugins/FightBot/config.yml</code>. API keys and secrets in it are blanked before it\'s shared.' });
  file.addEventListener("change", async () => {
    yaml = null; blanked = [];
    const f = file.files[0];
    if (!f) return;
    try {
      const text = await readConfigFile(f);
      const r = read(text);
      if (!looksLikeFightBot(r)) throw new Error("That doesn't look like a FightBot config.yml.");
      const s = scrub(text);
      yaml = s.text; blanked = s.blanked;
      if (r.version && !fb.value) fb.value = r.version;
      fileNote.textContent = r.values.size + " settings read" + (r.version ? ", written by FightBot " + r.version : "") + "."
        + (blanked.length ? " Blanked so they stay yours: " + blanked.join(", ") + "." : "");
      fileNote.classList.remove("bad");
    } catch (e) {
      file.value = "";
      fileNote.textContent = e.message || "That file couldn't be read.";
      fileNote.classList.add("bad");
    }
  });

  // a new skin pack: its skins can go in right here (6.4.12), or later on its page
  let picked = [];
  const skinNote = el("p", { className: "hint", textContent: "Optional: add them now, or later on its page. 64×64 PNG skins only." });
  const skinPick = el("input", { type: "file", accept: ".png,image/png", multiple: true, hidden: true });
  const skinDir = el("input", { type: "file", multiple: true, hidden: true });
  skinDir.setAttribute("webkitdirectory", "");
  const skinFiles = el("button", { type: "button", className: "btn ghost sm", textContent: "Pick skins" });
  const skinFolder = el("button", { type: "button", className: "btn ghost sm", textContent: "Pick a folder" });
  const skinClear = el("button", { type: "button", className: "dd-link", textContent: "Start again", hidden: true });
  let reading = false;
  const takeSkins = async list => {
    if (reading) return;
    const files = [...list].filter(Boolean);
    if (!files.length) return;
    reading = true;
    skinNote.classList.remove("bad");
    skinNote.textContent = "Checking " + files.length + " file" + (files.length === 1 ? "" : "s") + "…";
    const bad = [];
    let notPng = 0, full = false;
    for (const f of files) {
      if (!/\.png$/i.test(f.name || "")) { notPng++; continue; }
      if (picked.length >= LIMITS.skins) { full = true; break; }
      const r = await readSkin(f);
      if (r.error) bad.push(r.name + " " + r.error); else picked.push(r);
    }
    reading = false;
    const parts = [(picked.length === 1 ? "1 skin" : picked.length + " skins") + " ready."];
    if (bad.length) parts.push(bad.length + " left out: " + bad.slice(0, 3).join("; ") + (bad.length > 3 ? "; and " + (bad.length - 3) + " more" : "") + ".");
    if (notPng) parts.push(notPng + " weren't PNGs.");
    if (full) parts.push("A pack holds " + LIMITS.skins + " skins at most.");
    skinNote.textContent = parts.join(" ");
    skinNote.classList.toggle("bad", !picked.length);
    skinClear.hidden = !picked.length;
  };
  skinFiles.addEventListener("click", () => skinPick.click());
  skinFolder.addEventListener("click", () => skinDir.click());
  skinPick.addEventListener("change", () => { takeSkins(skinPick.files); skinPick.value = ""; });
  skinDir.addEventListener("change", () => { takeSkins(skinDir.files); skinDir.value = ""; });
  skinClear.addEventListener("click", () => { picked = []; skinClear.hidden = true; skinNote.classList.remove("bad"); skinNote.textContent = "Optional: add them now, or later on its page. 64×64 PNG skins only."; });
  const skinZone = el("div", { className: "drop drop-sm", tabIndex: -1 },
    el("p", { className: "drop-big", textContent: "Drop skins here" }),
    el("div", { className: "row" }, skinFiles, skinFolder, skinClear), skinNote, skinPick, skinDir);
  skinZone.addEventListener("dragover", e => { e.preventDefault(); skinZone.classList.add("over"); });
  skinZone.addEventListener("dragleave", e => { if (!skinZone.contains(e.relatedTarget)) skinZone.classList.remove("over"); });
  skinZone.addEventListener("drop", async e => {
    e.preventDefault();
    skinZone.classList.remove("over");
    takeSkins(await droppedFiles(e.dataTransfer));
  });
  const skinPicker = el("div", { className: "cfg-file" }, el("span", { className: "lab", textContent: "Its skins" }), skinZone);

  // the rules: ticked before anything is shared or changed (the database checks it too)
  const agree = el("input", { type: "checkbox", id: "fAgree" });
  const agreeRow = el("label", { className: "agree" }, agree,
    el("span", { innerHTML: 'I\'ve read the <a href="rules.html" target="_blank" rel="noopener">Rules for sharing</a> and the '
      + '<a href="terms.html" target="_blank" rel="noopener">Terms of Use</a>, and I have the right to share this.' }));

  const go = el("button", { type: "submit", className: "btn", textContent: isNew ? "Share it" : "Save" });
  const cancel = el("button", { type: "button", className: "btn ghost", textContent: "Cancel" });
  const x = el("button", { type: "button", className: "x", ariaLabel: "Close", textContent: "×" });
  const lab = (text, ctl, extra) => el("label", {}, text, extra || null, ctl);
  const form = el("form", { className: "modal-in form-grid", noValidate: true },
    el("div", { className: "modal-head" }, el("h2", { textContent: isNew ? "Share a " + meta.one : "Change its details" }), x),
    el("div", { className: "icon-pick" }, iconBtn, iconFile,
      el("div", {}, el("p", { className: "hint", textContent: "An icon is optional. Any picture works: it's cropped square and made small." }), iconClear)),
    lab("Name", title),
    lab("One line about it", summary),
    el("div", { className: "two" },
      lab("Kind", el("span", { className: "sel" }, cat)),
      cfg ? lab("FightBot version it's for", fb) : lab("Version", version)),
    cfg && isNew ? el("div", { className: "cfg-file" }, lab("Your config.yml", file), fileNote) : null,
    !cfg && isNew ? skinPicker : null,
    cfg ? lab("Its own version", version, el("span", { className: "opt", textContent: " (optional)" })) : null,
    lab("More about it", about, el("span", { className: "opt", textContent: " (optional, Markdown works)" })),
    agreeRow,
    note,
    el("div", { className: "modal-foot" }, cancel, go));

  // This form's own box, not the shared "dialog": pressing Esc while it was
  // saving used to null that, and the save finishing then threw.
  const d = el("dialog", { className: "modal" }, form);
  dialog = d;
  document.body.append(d);
  const close = () => { if (d.open) d.close(); };
  x.addEventListener("click", close);
  cancel.addEventListener("click", () => { if (!go.disabled) close(); });
  d.addEventListener("close", () => { d.remove(); if (dialog === d) dialog = null; });
  d.addEventListener("click", e => { if (e.target === d && !go.disabled) close(); });   // a click outside the box
  d.addEventListener("cancel", e => { if (go.disabled) e.preventDefault(); });          // no Esc while it's saving

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const t = title.value.trim();
    if (t.length < LIMITS.title[0]) { say("Give it a name, three letters or more.", true); title.focus(); return; }
    if (cfg && isNew && !yaml) { say("Pick your config.yml.", true); file.focus(); return; }
    if (reading) { say("Still checking the skins - one moment.", true); return; }
    if (!agree.checked) { say("Tick the box to agree to the rules first.", true); agree.focus(); return; }
    go.disabled = true;
    say(isNew ? "Sharing it…" : "Saving…");
    try {
      await save({ title: t, summary: summary.value, about: about.value, icon, version: version.value, fb: fb.value,
        category: cat.value, yaml, blanked, skins: picked }, text => say(text));
      go.disabled = false;
      close();
    } catch (err) {
      console.error(err);
      say(err.code === "permission-denied" ? "That wasn't allowed. Sign in again, and check everything fits." : (err.message || "That didn't save."), true);
      go.disabled = false;
    }
  });

  d.showModal();
  setTimeout(() => title.focus(), 30);
}

/** A small "are you sure / why" box: resolves to the text typed (or "" if none was asked), or null. */
export function ask({ title, text, field, confirm, danger, min = 0, max = 500, value = "" }) {
  return new Promise(done => {
    const box = field ? el("textarea", { className: "ed-input", rows: 4, maxLength: max, placeholder: field, value }) : null;
    const note = el("p", { className: "form-note bad", hidden: true });
    const ok = el("button", { type: "submit", className: "btn" + (danger ? " danger" : ""), textContent: confirm || "OK" });
    const no = el("button", { type: "button", className: "btn ghost", textContent: "Cancel" });
    const form = el("form", { className: "modal-in form-grid sm", noValidate: true },
      el("div", { className: "modal-head" }, el("h2", { textContent: title })),
      text ? el("p", { className: "hint", style: "font-size:16.5px", textContent: text }) : null,
      box, note, el("div", { className: "modal-foot" }, no, ok));
    const d = el("dialog", { className: "modal" }, form);
    document.body.append(d);
    let answer = null;
    no.addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { d.remove(); done(answer); });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = box ? box.value.trim() : "";
      if (box && v.length < min) { note.textContent = "Say why, so they know what to fix."; note.hidden = false; box.focus(); return; }
      answer = v;
      d.close();
    });
    d.showModal();
    setTimeout(() => (box || ok).focus(), 30);
  });
}

/**
 * Pick which rule something breaks, with a note: for reporting a pack, taking
 * one down, or blocking an account. Resolves to { rule, note } or null.
 * rule is "1" to "10" (see RULES in ext-data.js) or "other".
 */
export function pickRule({ title, text, confirm, danger, rules, noteLabel, needNote }) {
  return new Promise(done => {
    const sel = el("select", { className: "ed-input" },
      el("option", { value: "", textContent: "Pick the rule it breaks" }),
      ...rules.map(([n, t]) => el("option", { value: n, textContent: "Rule " + n + ": " + t })),
      el("option", { value: "other", textContent: "Something else" }));
    const box = el("textarea", { className: "ed-input", rows: 3, maxLength: 400, placeholder: noteLabel || "Anything that helps (optional)" });
    const note = el("p", { className: "form-note bad", hidden: true });
    const ok = el("button", { type: "submit", className: "btn" + (danger ? " danger" : ""), textContent: confirm || "OK" });
    const no = el("button", { type: "button", className: "btn ghost", textContent: "Cancel" });
    const form = el("form", { className: "modal-in form-grid sm", noValidate: true },
      el("div", { className: "modal-head" }, el("h2", { textContent: title })),
      text ? el("p", { className: "hint", style: "font-size:16.5px", textContent: text }) : null,
      el("label", {}, "Which rule", el("span", { className: "sel" }, sel)),
      el("label", {}, "Details", box),
      el("p", { className: "hint", innerHTML: 'The rules: <a href="rules.html" target="_blank" rel="noopener">Rules for sharing</a>' }),
      note, el("div", { className: "modal-foot" }, no, ok));
    const d = el("dialog", { className: "modal" }, form);
    document.body.append(d);
    let answer = null;
    no.addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { d.remove(); done(answer); });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!sel.value) { note.textContent = "Pick a rule."; note.hidden = false; sel.focus(); return; }
      const v = box.value.trim();
      if ((needNote || sel.value === "other") && v.length < 3) {
        note.textContent = sel.value === "other" ? "Say what's wrong with it." : "Add a few words about it.";
        note.hidden = false; box.focus(); return;
      }
      answer = { rule: sel.value, note: v };
      d.close();
    });
    d.showModal();
    setTimeout(() => sel.focus(), 30);
  });
}

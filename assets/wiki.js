/* The wiki: Simple or Advanced, the search box, and where old links go.

   Loaded in the head, before anything is drawn, so a page never flashes the
   other version first. Both versions are in every page; which one shows is
   one attribute on <html>, and style.css does the rest. The text itself is
   written by src/build.py - nothing here fetches it or can change it. */
(function () {
  "use strict";
  const root = document.documentElement;
  const KEY = "pfbWiki";
  const onList = /\/(wiki(\.html)?)?$/.test(location.pathname) && !/\/$/.test(location.pathname);

  function saved() {
    try { return localStorage.getItem(KEY) === "advanced" ? "advanced" : "simple"; }
    catch (e) { return "simple"; }
  }
  function show(level) {
    root.setAttribute("data-wiki", level);
    document.querySelectorAll(".wiki-level [data-level]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.level === level)));
  }
  show(saved());

  const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ""; } };

  // The wiki was one long page until 6.6.3: wiki.html#kits and so on still work.
  if (onList && hash() && hash() !== "main" && hash() !== "advanced") {
    fetch("assets/wiki-where.json").then(r => r.json()).then(where => {
      const to = Object.prototype.hasOwnProperty.call(where, hash()) ? where[hash()] : null;
      if (to) location.replace(to);
    }).catch(() => {});
  }

  /** A link to something only the Advanced version has shows that version,
      on this page only: what you picked yourself stays picked. */
  function followHash() {
    const id = hash();
    if (!id) return;
    if (id === "advanced") { show("advanced"); return; }
    const el = document.getElementById(id);
    if (!el) return;
    const wrap = el.closest(".lv");
    if (wrap) show(wrap.classList.contains("lv-a") ? "advanced" : "simple");
    el.scrollIntoView({ behavior: "instant" });
    if (el.tagName === "TR") {
      document.querySelectorAll("tr.found").forEach(r => r.classList.remove("found"));
      el.classList.add("found");
    }
  }

  function start() {
    show(root.getAttribute("data-wiki"));
    followHash();
    addEventListener("hashchange", followHash);

    document.addEventListener("click", e => {
      const b = e.target.closest("[data-level]");
      if (!b) return;
      const level = b.dataset.level;
      try { localStorage.setItem(KEY, level); } catch (err) { /* private window: this page only */ }
      show(level);
      if (b.classList.contains("linkish")) {
        const top = document.querySelector(".wiki-tools");
        if (top) top.scrollIntoView({ block: "center" });
        const btn = document.querySelector('.wiki-level [data-level="' + level + '"]');
        if (btn) btn.focus({ preventScroll: true });
      }
    });

    // the topic you're on, in sight in the list down the side
    const nav = document.querySelector(".wiki-nav[data-pages]");
    const here = nav && nav.querySelector("a.on");
    if (here) {
      nav.scrollTop = here.offsetTop - nav.clientHeight / 2;
      nav.scrollLeft = here.offsetLeft - nav.clientWidth / 2 + here.offsetWidth / 2;
    }
    search();
  }

  // ------------------------------------------------------------- the search
  function search() {
    const box = document.getElementById("wikiFind"), list = document.getElementById("wikiHits");
    if (!box || !list) return;
    let index = null, loading = null, at = -1;

    const load = () => loading || (loading = fetch("assets/wiki-index.json")
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(j => {
        index = j.map(e => Object.assign(e, {
          lt: e.t.toLowerCase(), lh: (e.h || "").toLowerCase(), ld: (e.d || "").toLowerCase(), lx: e.x.toLowerCase() }));
      })
      .catch(() => { loading = null; index = null; }));

    // "how do i spawn a bot" looks for "spawn bot"
    const SMALL = new Set("a an the to of in on for and or is are be do does did can could i my me it its how what why when where with you your they them their this that there not dont".split(" "));
    const words = q => {
      const all = q.toLowerCase().replace(/[?!,"']/g, "").split(/\s+/).filter(Boolean).slice(0, 10);
      const kept = all.filter(w => !SMALL.has(w));
      return kept.length ? kept : all;
    };

    /** How well an entry fits, and how many of the words it has. */
    function score(e, ws, whole) {
      let s = 0, found = 0;
      for (const w of ws) {
        const h = e.lh.indexOf(w), t = e.lt.indexOf(w), d = e.ld.indexOf(w), x = e.lx.indexOf(w);
        if (h < 0 && t < 0 && d < 0 && x < 0) continue;
        found++;
        if (h >= 0) s += h === 0 || /[\s.\-(]/.test(e.lh[h - 1]) ? 14 : 6;
        if (t >= 0) s += t === 0 || e.lt[t - 1] === " " ? 10 : 4;
        if (d >= 0) s += d === 0 || e.ld[d - 1] === " " ? 10 : 3;
        if (x >= 0) s += x === 0 || !/[a-z0-9]/.test(e.lx[x - 1]) ? 3 : 1;
      }
      if (!found) return { s: 0, all: false };
      if (whole && (e.lh === whole || (!e.h && e.lt === whole))) s += 40;
      else if (whole && ws.length > 1 && e.lx.includes(whole)) s += 8;
      // the version you're reading first, when both say it
      if (!e.a) s += root.getAttribute("data-wiki") === "simple" ? 14 : 4;
      return { s, all: found === ws.length, half: found * 2 >= ws.length };
    }

    function marked(text, ws, into) {
      const low = text.toLowerCase();
      let i = 0;
      while (i < text.length) {
        let best = -1, len = 0;
        for (const w of ws) {
          const k = low.indexOf(w, i);
          if (k >= 0 && (best < 0 || k < best)) { best = k; len = w.length; }
        }
        if (best < 0) break;
        into.append(text.slice(i, best));
        const m = document.createElement("mark");
        m.textContent = text.slice(best, best + len);
        into.append(m);
        i = best + len;
      }
      into.append(text.slice(i));
    }

    function bit(e, ws) {
      let k = -1;
      for (const w of ws) { const f = e.lx.indexOf(w); if (f >= 0 && (k < 0 || f < k)) k = f; }
      if (k < 0) k = 0;
      let from = Math.max(0, k - 50);
      if (from) from = e.x.indexOf(" ", from) + 1;
      let to = Math.min(e.x.length, from + 150);
      if (to < e.x.length) to = Math.max(e.x.lastIndexOf(" ", to), from + 60);
      return (from ? "… " : "") + e.x.slice(from, to).trim() + (to < e.x.length ? " …" : "");
    }

    function close() { list.hidden = true; box.setAttribute("aria-expanded", "false"); box.removeAttribute("aria-activedescendant"); at = -1; }

    function say(text) {
      list.replaceChildren(Object.assign(document.createElement("p"), { className: "none", textContent: text }));
      list.hidden = false;
      box.setAttribute("aria-expanded", "true");
      at = -1;
    }

    async function run() {
      const q = box.value.trim();
      if (q.length < 2) { close(); return; }
      if (!index) await load();
      if (box.value.trim() !== q) return;
      if (!index) { say("The search didn't load. Check your connection and type again."); return; }
      const ws = words(q);
      const found = index.map(e => Object.assign({ e }, score(e, ws, q.toLowerCase()))).filter(h => h.s > 0)
        .sort((a, b) => b.s - a.s);
      const hits = found.filter(h => h.all);
      // few pages have every word: then the ones with at least half of them, after those
      if (hits.length < 4) hits.push(...found.filter(h => !h.all && h.half));
      // no more than three from one page, so one long page can't fill the list
      const per = {}, top = [];
      for (const h of hits) {
        per[h.e.p] = (per[h.e.p] || 0) + 1;
        if (per[h.e.p] <= 3) top.push(h.e);
        if (top.length === 10) break;
      }
      if (!top.length) { say("Nothing in the wiki matches that. Try fewer words, or a setting's name."); return; }
      list.replaceChildren(...top.map((e, n) => {
        const a = document.createElement("a");
        a.href = e.p + (e.i ? "#" + e.i : e.a ? "#advanced" : "");
        a.id = "wikiHit" + n;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        const head = document.createElement("b"), text = document.createElement("span");
        marked(e.h ? e.t + ": " + e.h : e.t, ws, head);
        if (e.a) head.append(Object.assign(document.createElement("i"), { textContent: "Advanced" }));
        marked(bit(e, ws), ws, text);
        a.append(head, text);
        return a;
      }));
      list.hidden = false;
      list.scrollTop = 0;
      box.setAttribute("aria-expanded", "true");
      at = -1;
    }

    function pick(n) {
      const all = list.querySelectorAll("a");
      if (list.hidden || !all.length) return;
      at = (n + all.length) % all.length;
      all.forEach((a, i) => { a.classList.toggle("on", i === at); a.setAttribute("aria-selected", String(i === at)); });
      box.setAttribute("aria-activedescendant", all[at].id);
      all[at].scrollIntoView({ block: "nearest" });
    }

    box.addEventListener("focus", () => { load(); if (box.value.trim().length > 1) run(); });
    box.addEventListener("input", run);
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); pick(at + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); pick(at < 0 ? -1 : at - 1); }
      else if (e.key === "Escape") { close(); }
      else if (e.key === "Enter") {
        const a = list.hidden ? null : list.querySelectorAll("a")[Math.max(at, 0)];
        if (a) { e.preventDefault(); a.click(); }
      }
    });
    list.addEventListener("click", e => { if (e.target.closest("a")) close(); });
    document.addEventListener("click", e => { if (!e.target.closest(".wiki-find")) close(); });
    document.addEventListener("focusin", e => { if (!e.target.closest(".wiki-find")) close(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

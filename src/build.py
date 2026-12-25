#!/usr/bin/env python3
"""Build the wiki, FAQ and troubleshooting pages.

    python3 src/build.py

Reads
    src/wiki-simple.md      the Simple wiki: every topic, in order, in groups
    src/wiki-source.md      the Advanced wiki: one "## " section per topic
    assets/fightbot-config.yml  FightBot's config.yml, for the "Every setting" page
    src/faq.md              the FAQ, one question per "## " heading
    src/troubleshooting.md  the troubleshooting page, by topic, one problem per "## " heading
Writes
    wiki.html               the list of topics
    wiki-<topic>.html       a page per topic, with both versions in it (assets/wiki.js switches)
    assets/wiki-index.json  what the search box looks through
    assets/wiki-where.json  where links to the old one-page wiki go now
    faq.html, troubleshooting.html

Nothing is edited on the site itself any more (6.6.3): the pages are what
these files say. Change a file, run this, push.
"""
import zipfile
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
SITE = HERE.parent

slug = lambda t: re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

# ---------------------------------------------------------------- the wiki
# Corrections to the file the plugin chat sends. They live here so the next
# one gets them too, and each has to still match or this stops: when the
# plugin chat fixes one upstream, the line below goes.
FIXES = [
    # (6.6.0: the AI key lines are right in the wiki itself now - FightBot
    # refuses the key from either editor - so their corrections went)
]


def read_wiki():
    """The wiki, as a list of {id, title, body}.

    The page prints each section's title as its own <h2> and lists them down
    the side, so the file's own "# FightBot Wiki" title goes and the
    paragraphs above the first "## " move into the first section. Only those
    top level sections get an id on the page, so a link to one is kept and a
    link to a sub heading is flattened to its own words.
    """
    md = (HERE / "wiki-source.md").read_text()
    md = re.sub(r"\A#\s+[^\n]*\n+", "", md)
    head, _, rest = md.partition("\n## ")
    intro, rest = head.strip(), "## " + rest

    for a, b in FIXES:
        if a not in rest:
            sys.exit("this correction no longer matches, so take it out of FIXES:\n  " + a[:110])
        rest = rest.replace(a, b)

    parts = re.split(r"^## ", rest, flags=re.M)[1:]
    titles = [p.partition("\n")[0].strip() for p in parts]
    # every heading gets an id on the page, sub-headings included, so a link
    # to any of them is a link that works
    known = {slug(t) for t in titles} | {slug(t) for t in re.findall(r"^#{3,6} (.+)$", rest, re.M)}

    def links(text):
        def one(m):
            label, anchor = m.group(1), m.group(2)
            return "[%s](#%s)" % (label, anchor) if anchor in known else label
        return re.sub(r"\[([^\]]+)\]\(#([a-z0-9-]+)\)", one, text)

    out = []
    for i, part in enumerate(parts):
        title, _, body = part.partition("\n")
        body = body.strip()
        if i == 0 and intro:
            body = intro + "\n\n" + body
        out.append({"id": slug(title.strip()), "title": title.strip(), "body": links(body)})
    return out


# ----------------------------------------------------------------- the FAQ
def read_faq():
    """The FAQ, as a list of {id, q, a}. Ids come from the comment above each
    heading, so the links people have already shared keep working."""
    md = (HERE / "faq.md").read_text()
    out = []
    for chunk in re.split(r"^<!-- id: ([a-z0-9-]+) -->\s*$", md, flags=re.M)[1:]:
        if not out or "q" in out[-1]:
            out.append({"id": chunk.strip()})
            continue
        title, _, body = chunk.strip().partition("\n")
        out[-1]["q"] = title.removeprefix("## ").strip()
        out[-1]["a"] = body.strip()
    missing = [f for f in out if "q" not in f]
    if missing:
        sys.exit("an id comment with no question after it: " + missing[0]["id"])
    return out


# ------------------------------------------------------- troubleshooting
def read_trouble():
    """The troubleshooting page, as a list of topics: {id, title, items:[{id, q, a}]}.
    A topic comment starts each group; each problem has an id comment, as in the FAQ."""
    md = (HERE / "troubleshooting.md").read_text()
    topics, item = [], None
    for line in md.split("\n"):
        t = re.match(r"^<!-- topic: ([a-z0-9-]+) \| (.+?) -->\s*$", line)
        i = re.match(r"^<!-- id: ([a-z0-9-]+) -->\s*$", line)
        if t:
            topics.append({"id": t.group(1), "title": t.group(2), "items": []}); item = None
        elif i:
            if not topics:
                sys.exit("troubleshooting.md: a problem before the first topic: " + i.group(1))
            item = {"id": i.group(1), "q": None, "a": []}; topics[-1]["items"].append(item)
        elif item is not None and item["q"] is None and line.startswith("## "):
            item["q"] = line[3:].strip()
        elif item is not None and item["q"] is not None:
            item["a"].append(line)
    for tp in topics:
        for it in tp["items"]:
            if it["q"] is None:
                sys.exit("troubleshooting.md: an id comment with no problem after it: " + it["id"])
            it["a"] = "\n".join(it["a"]).strip()
    return topics


def write_trouble(topics):
    between("troubleshooting.html", "trouble-nav", "\n".join(
        '          <a href="#%s">%s</a>' % (tp["id"], esc_text(tp["title"])) for tp in topics))
    between("troubleshooting.html", "trouble-body", "\n".join(
        '        <h2 id="%s">%s</h2>\n        <div class="qa">%s</div>' % (tp["id"], esc_text(tp["title"]), "".join(
            '\n      <details id="%s">\n        <summary>%s</summary>\n        %s\n      </details>'
            % (it["id"], esc_text(it["q"]), md_to_html(it["a"])) for it in tp["items"])) for tp in topics))


# ------------------------------------------- the same text, in the pages
def esc_text(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def source_of(path):
    """Every file in one of the example zips, each folded up under its name: what's
    on the page is always what the download holds."""
    files = []
    with zipfile.ZipFile(SITE / path) as z:
        for n in z.namelist():
            if not n.endswith("/"):
                files.append((n.split("/", 1)[1], z.read(n).decode("utf-8")))
    main = re.search(r"^main:\s*(\S+)", next(t for n, t in files if n.endswith((".yml"))), re.M).group(1).split(".")[-1]
    files.sort(key=lambda f: (0 if f[0].endswith("/" + main + ".java") else 1 if f[0].endswith(".yml") else 2 if f[0].endswith(".java") else 3, f[0]))
    esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return "\n".join('<details class="code-file"%s><summary>%s</summary><pre>%s</pre></details>' % (
        " open" if k == 0 else "", esc(n.split("/")[-1]), esc(t.rstrip("\n"))) for k, (n, t) in enumerate(files))


def md_to_html(md, shift=1, resolve=None):
    """The small Markdown the site uses, matching assets/md.js: headings,
    tables, lists, quotes, code fences, and bold/italic/code/links."""
    esc = lambda t: (t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))

    def inline(t):
        t = esc(t)
        t = re.sub(r"`([^`]+)`", lambda m: '<code class="cmd">%s</code>' % m.group(1), t)
        t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
        t = re.sub(r"(?<![*\w])\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", t)
        # the same rule as safeUrl() in assets/md.js
        def link(m):
            label, url = m.group(1), m.group(2).strip()
            if resolve and url.startswith("#"):
                url = resolve(url[1:])
            if not re.match(r"^(https?://|mailto:)", url, re.I) and (
                    re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I) or url.startswith("//")):
                url = "#"
            return '<a href="%s" rel="noopener">%s</a>' % (url, label)
        t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, t)
        return t

    def cells(line):
        HELD = "\u0000"
        line = line.strip().strip("|")
        return [c.strip().replace(HELD, "|")
                for c in line.replace(r"\|", HELD).split("|")]

    html, lines, i = [], md.split("\n"), 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            body = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                body.append(esc(lines[i])); i += 1
            html.append("<pre>%s</pre>" % "\n".join(body))
        elif re.match(r"^\{\{source (\S+)\}\}$", line):
            html.append(source_of(re.match(r"^\{\{source (\S+)\}\}$", line).group(1)))
        elif re.match(r"^\s*\|.*\|\s*$", line) and i + 1 < len(lines) \
                and re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[i + 1]):
            head = cells(line); i += 2
            rows = []
            while i < len(lines) and re.match(r"^\s*\|.*\|\s*$", lines[i]):
                rows.append(cells(lines[i])); i += 1
            i -= 1
            html.append('<div class="tw"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (
                "".join("<th>%s</th>" % inline(c) for c in head),
                "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in r) for r in rows)))
        elif re.match(r"^#{3,6} ", line):
            n = len(line) - len(line.lstrip("#"))
            level = max(2, min(4, n + shift))
            title = line[n:].strip()
            html.append('<h%d id="%s">%s</h%d>' % (level, slug(title), inline(title), level))
        elif re.match(r"^\s*[-*] ", line) or re.match(r"^\s*\d+\. ", line):
            ordered = bool(re.match(r"^\s*\d+\. ", line))
            items = []
            while i < len(lines) and (re.match(r"^\s*[-*] ", lines[i]) or re.match(r"^\s*\d+\. ", lines[i])):
                items.append(inline(re.sub(r"^\s*(?:[-*]|\d+\.) ", "", lines[i]))); i += 1
            i -= 1
            tag = "ol" if ordered else "ul"
            html.append("<%s>%s</%s>" % (tag, "".join("<li>%s</li>" % t for t in items), tag))
        elif line.startswith(">"):
            quote = []
            while i < len(lines) and lines[i].startswith(">"):
                quote.append(lines[i].lstrip("> ")); i += 1
            i -= 1
            html.append("<blockquote>%s</blockquote>" % inline(" ".join(quote)))
        elif line.strip():
            para = [line]
            while i + 1 < len(lines) and lines[i + 1].strip() \
                    and not re.match(r"^(#{1,6} |\s*[-*] |\s*\d+\. |>|```|\s*\|)", lines[i + 1]):
                i += 1; para.append(lines[i])
            html.append("<p>%s</p>" % inline(" ".join(para)))
        i += 1
    return "\n".join(html)


def between(path, name, new):
    """Replace what is between <!-- name:start --> and <!-- name:end -->."""
    p = SITE / path
    s = p.read_text()
    a, b = "<!-- %s:start -->" % name, "<!-- %s:end -->" % name
    if a not in s or b not in s:
        sys.exit("%s has no %s markers" % (path, name))
    before, _, rest = s.partition(a)
    _, _, after = rest.partition(b)
    p.write_text(before + a + "\n" + new + "\n        " + b + after)


# --------------------------------------------------------------- the wiki
# Short file names for the long section names. Anything not here is its own id.
FILES = {
    "requirements": "requirements", "which-one-should-i-use": "which-command",
    "spawning-and-managing-bots": "spawning", "the-bot-settings-menu": "bot-menu",
    "the-settings-screens": "settings", "roaming-and-patrolling": "roaming",
    "voice-lines-simple-voice-chat": "voice-chat", "ai-voice-chat": "ai",
    "emotes-and-player-models": "emotes-and-models", "the-web-editor": "web-editor",
    "networks-velocity-and-bungeecord": "networks", "reloading-fightbot-plugmanx-reload": "reloading",
    "the-config": "config", "problems-and-answers": "problems",
    "the-plugin-api": "plugin-api", "making-an-extension": "making-an-extension",
}
# Topics only the Advanced wiki has, in order: {id: (title, one line about it)}.
ADVANCED = {
    "the-config": ("The config file", "How config.yml works, the settings most servers change, and performance."),
    "every-setting": ("Every setting", "Every setting in config.yml, with its default and what it does."),
    "networks-velocity-and-bungeecord": ("Networks: Velocity and BungeeCord", "Bots across several servers, and moving them between servers."),
    "reloading-fightbot-plugmanx-reload": ("Reloading FightBot", "PlugManX, /reload, and what bots do meanwhile."),
    "for-developers": ("For developers", "Plugin or extension, telling a bot from a player, and what a bot is underneath."),
    "the-plugin-api": ("The plugin API", "Control bots from your own plugin: their items, moving, fighting and events, with a full example."),
    "making-an-extension": ("Making an extension", "How extensions work, every tool they can use, and the complete example."),
}


def page_of(topic):
    return "wiki-%s.html" % FILES.get(topic, topic)


def read_simple():
    """The Simple wiki: [{group, id, title, body}], in the order they're listed."""
    out, group = [], ""
    md = (HERE / "wiki-simple.md").read_text()
    for chunk in re.split(r"^(?=<!-- (?:group|topic): )", md, flags=re.M):
        g = re.match(r"<!-- group: (.+?) -->", chunk)
        t = re.match(r"<!-- topic: ([a-z0-9-]+) -->\s*\n<!-- about: (.+?) -->\s*\n## ([^\n]+)\n(.*)", chunk, re.S)
        if g:
            group = g.group(1)
        elif t:
            out.append({"group": group, "id": t.group(1), "about": t.group(2), "title": t.group(3).strip(), "body": t.group(4).strip()})
        elif "topic:" in chunk:
            sys.exit("a Simple topic needs its about line and a ## title: " + chunk[:80])
    return out


def every_setting():
    """A page of every setting, read out of config.yml: its key, default and comment."""
    lines = (SITE / "assets" / "fightbot-config.yml").read_text().split("\n")
    out, path, notes, last, count = [], [], [], None, 0
    i = 0
    cell = lambda t: t.replace("|", "\\|").replace("\n", " ").strip()
    out.append("Every setting in `config.yml`, with the default a new server gets. Change them in `/fb settings`, the web editor, or the file itself followed by `/fb reload`. A dot means it's inside: `mace.enabled` is `enabled` under `mace:`.")
    rows = []

    def flush():
        if rows:
            out.append("| Setting | Default | What it does |\n|---|---|---|\n" + "\n".join(rows))
            rows.clear()

    while i < len(lines):
        line = lines[i]; i += 1
        # a part of the file: the big boxes with a number in them
        m = re.match(r"^#\s+(\d+)\. ([A-Z][A-Z ,'&-]+)$", line)
        if m:
            flush()
            words = m.group(2).strip()
            out.append("### " + words[0] + words[1:].lower().replace("pvp", "PvP").replace(" ai", " AI").replace("bots, and the player cannon", "bots, and the Player Cannon"))
            notes = []
            continue
        if re.match(r"^\s*#", line):
            text = re.sub(r"^\s*#\s?", "", line)
            if re.match(r"^[─═]+", text) or re.search(r"[─═]{4,}", text):
                notes = []
            elif rows and not notes and re.match(r"^\s{12,}#", line):
                rows[-1] = rows[-1][:-2] + " " + cell(text) + " |"     # the comment beside a setting, carried on
            else:
                notes.append(text.strip())
            continue
        if not line.strip():
            notes = []
            continue
        m = re.match(r"^(\s*)([A-Za-z0-9_.'-]+):\s*(.*)$", line)
        if not m:
            continue      # a list's own lines
        depth = len(m.group(1)) // 2
        path[depth:] = [m.group(2).strip("'")]
        rest = m.group(3)
        v = re.match(r"""^("(?:[^"\\\\]|\\\\.)*"|'[^']*'|\[[^\]]*\]|[^#]*?)\s*(?:#\s*(.*))?$""", rest)
        value, side = (v.group(1).strip(), v.group(2)) if v else (rest, None)
        nxt = next((l for l in lines[i:] if l.strip() and not l.strip().startswith("#")), "")
        if not value and len(nxt) - len(nxt.lstrip()) > len(m.group(1)) and not nxt.strip().startswith("- "):
            continue      # it only holds others: its notes belong to the first of them
        if side and notes and not re.search(r"[.:!?,]$", side):
            side += "."
        about = " ".join(n for n in ([side] if side else []) + notes if n)
        if not about and path[:-1] == last and rows:
            about = "Goes with the one above."
        last = path[:-1]
        if re.match(r"[a-z]", about) and not re.match(r"(true|false)\b|[a-z-]+: ?|[a-z-]+ - ", about):
            about = about[0].upper() + about[1:]
        shown = value if value else ("a list" if nxt.strip().startswith("- ") else "empty")
        rows.append("| `%s` | %s | %s |" % (".".join(path), "`%s`" % cell(shown) if value else shown, cell(about)))
        notes = []
        count += 1
    flush()
    return "\n\n".join(out), count


def simple_ids(html):
    """The Simple version's headings get their own ids: the Advanced one has the plain ones."""
    return re.sub(r'<h(\d) id="', r'<h\1 id="s-', html)


def strip_tags(html):
    html = re.sub(r'<details class="code-file".*?</details>', "", html, flags=re.S)   # (the search needn't know every line of the examples)
    t = re.sub(r"</(?:td|th|p|li|h\d)>", " ", html)
    t = re.sub(r"<[^>]+>", "", t)
    for a, b in (("&lt;", "<"), ("&gt;", ">"), ("&amp;", "&")):
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


def shell(title, about, url, main):
    """A wiki page: wiki.html's own head, menu and footer round this."""
    s = (HERE / "wiki-shell.html").read_text()
    for k, v in (("{{title}}", esc_text(title)), ("{{about}}", esc_text(about).replace('"', "&quot;")), ("{{url}}", url)):
        s = s.replace(k, v)
    return s.replace("{{main}}", main)


TOOLS = """<div class="wiki-tools">
      <div class="wiki-find">
        <label class="sr" for="wikiFind">Search the wiki</label>
        <input id="wikiFind" type="search" placeholder="Search the wiki" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="wikiHits">
        <div id="wikiHits" class="wiki-hits" role="listbox" aria-label="Search results" hidden></div>
      </div>
      <div class="wiki-level" role="group" aria-label="How much detail">
        <button type="button" data-level="simple" aria-pressed="true">Simple</button>
        <button type="button" data-level="advanced" aria-pressed="false">Advanced</button>
      </div>
    </div>"""


def write_wiki(sections):
    adv = {w["id"]: w for w in sections}
    simple = read_simple()
    text, count = every_setting()
    adv["every-setting"] = {"id": "every-setting", "title": "Every setting", "body": text}
    topics = [dict(t, adv=adv.get(t["id"])) for t in simple]
    missing = [t["id"] for t in topics if not t["adv"]]
    left = [k for k in adv if k not in {t["id"] for t in topics} and k not in ADVANCED]
    if missing or left:
        sys.exit("wiki topics that don't match up: simple only %s, advanced only %s" % (missing, left))
    for k, (title, about) in ADVANCED.items():
        topics.append({"group": "Advanced", "id": k, "title": title, "about": about, "body": None, "adv": adv[k]})
    for t in topics:
        t["page"] = page_of(t["id"])

    # where every heading is
    where = {}
    for t in topics:
        where.setdefault(t["id"], (t["page"], ""))
        for h in re.findall(r'<h[2-6] id="([^"]+)"', md_to_html(t["adv"]["body"])):
            where.setdefault(h, (t["page"], h))

    def resolver(page):
        def one(anchor):
            if anchor not in where:
                sys.exit("%s links to a heading that isn't there: #%s" % (page, anchor))
            p, h = where[anchor]
            return ("#" + h if h else p) if p == page else p + ("#" + h if h else "")
        return one

    entries = []
    for n, t in enumerate(topics):
        nav, last = [], None
        for o in topics:
            if o["group"] != last:
                last = o["group"]
                nav.append('          <span class="wiki-group%s">%s</span>' % (" adv-only" if last == "Advanced" else "", esc_text(last)))
            cls = " ".join(c for c in ("on" if o is t else "", "adv-only" if not o["body"] else "") if c)
            nav.append('          <a href="%s"%s%s>%s</a>' % (o["page"], ' class="%s"' % cls if cls else "",
                                                               ' aria-current="page"' if o is t else "", esc_text(o["title"])))
        res = resolver(t["page"])
        a = md_to_html(t["adv"]["body"], shift=-1, resolve=res)
        if t["id"] == "every-setting":
            a = '<div class="wiki-settings">\n' + re.sub(
                r'<tr><td><code class="cmd">([^<]+)</code>',
                lambda m: '<tr id="set-%s"><td><code class="cmd">%s</code>' % (m.group(1), m.group(1)), a) + "\n</div>"
        heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', a)
        toc = ""
        if len(heads) >= 4:
            toc = '<nav class="wiki-toc" aria-label="On this page"><b>On this page</b>%s</nav>\n' % "".join(
                '<a href="#%s">%s</a>' % (h, re.sub(r"<[^>]+>", "", x)) for h, x in heads)
        body = ""
        if t["body"]:
            body += '<div class="lv lv-s">\n%s\n<p class="wiki-more">Want the details? <button type="button" class="linkish" data-level="advanced">Show the Advanced version</button></p>\n</div>\n' % simple_ids(md_to_html(t["body"], resolve=res))
        else:
            pass      # only in the Advanced wiki: this page shows it whichever version is picked
        body += '<div class="%s">\n%s%s\n</div>' % ("lv lv-a" if t["body"] else "lv-only", toc, a)

        def step(d, word):
            k = n + d
            if not 0 <= k < len(topics):
                return "<span></span>"
            o = topics[k]
            return '<a class="%s%s" href="%s"><small>%s</small>%s</a>' % (word.lower(), " adv-only" if not o["body"] else "", o["page"], word, esc_text(o["title"]))
        main = """<div class="phead wiki-head">
  <div class="wrap">
    <p class="wiki-back"><a href="wiki.html">Wiki</a></p>
    <h1>%s</h1>
  </div>
</div>

<section class="tight">
  <div class="wrap">
    %s

    <div class="wiki">
      <nav class="wiki-nav" data-pages aria-label="Wiki topics">
%s
      </nav>

      <div class="wiki-body" id="wikiBody">
%s
        <nav class="wiki-step" aria-label="Previous and next topic">%s%s</nav>
      </div>
    </div>
  </div>
</section>""" % (esc_text(t["title"]), TOOLS, "\n".join(nav), body, step(-1, "Previous"), step(1, "Next"))
        # two columns stack on a phone, where the second one would be off the screen
        main = re.sub(r'<table>(?=<thead><tr><th>[^\n]*?</th><th>[^\n]*?</th></tr></thead>)(?!<thead><tr>(?:<th>(?:(?!</th>).)*</th>){3})',
                      '<table class="two">', main)
        if not t["body"]:      # ...and nothing on it is hidden in Simple
            main = main.replace(' class="adv-only"', "").replace(" adv-only", "").replace("adv-only ", "")
        (SITE / t["page"]).write_text(shell(t["title"], t["about"], t["page"], main))

        # for the search box
        if t["body"]:
            entries.append({"p": t["page"], "t": t["title"], "d": t["about"], "x": strip_tags(md_to_html(t["body"]))})
        # The Advanced text, a piece per heading
        if t["id"] == "every-setting":
            for key, d, x in re.findall(r'<tr id="set-([^"]+)"><td>.*?</td><td>(.*?)</td><td>(.*?)</td></tr>', a):
                entries.append({"p": t["page"], "t": "Setting", "h": key, "i": "set-" + key, "a": 1,
                                "x": strip_tags(x) + " Default: " + strip_tags(d) + "."})
            continue
        bits = re.split(r'(?=<h[23] id=")', a)
        for b in bits:
            h = re.match(r'<h[23] id="([^"]+)">(.*?)</h[23]>', b)
            x = strip_tags(b[h.end():] if h else b)
            if not x and not h:
                continue
            entries.append({"p": t["page"], "t": t["title"], "h": strip_tags(h.group(2)) if h else "", "i": h.group(1) if h else "", "a": 1, "x": x})

    # the list of topics
    groups, last = [], None
    for t in topics:
        if t["group"] != last:
            last = t["group"]
            groups.append((last, []))
        groups[-1][1].append(t)
    listing = "\n".join('      <section class="wiki-set%s">\n        <h2>%s</h2>\n        <ul>%s</ul>\n      </section>' % (
        " adv-only" if g == "Advanced" else "", esc_text(g), "".join(
            '\n          <li><a href="%s"><b>%s</b><span>%s</span></a></li>' % (t["page"], esc_text(t["title"]), esc_text(t["about"])) for t in ts))
        for g, ts in groups)
    main = """<div class="phead">
  <div class="wrap">
    <h1>Wiki</h1>
    <p class="lede">How to use FightBot, one topic at a time. Simple keeps it short. Advanced has everything: every setting, how bots work inside, and a page for developers.</p>
  </div>
</div>

<section class="tight">
  <div class="wrap">
    %s

    <div class="wiki-list" id="wikiList">
%s
      <p class="wiki-more only-simple">There's more for server owners and developers. <button type="button" class="linkish" data-level="advanced">Switch to Advanced</button></p>
    </div>

    <p class="hint wiki-for">This is the wiki for <span data-version>6.6.3</span> and for FightBot for Spigot, which has the same features and the same config.</p>
  </div>
</section>""" % (TOOLS, listing)
    (SITE / "wiki.html").write_text(shell("Wiki", "How to use Paper Fight Bot, one topic at a time: a Simple version, and an Advanced one with every setting.", "wiki.html", main))
    # links from before the wiki was split up: wiki.html#kits and the like
    old_links = {k: p + ("#" + h if h else "") for k, (p, h) in sorted(where.items())}
    old_links["trouble"] = page_of("problems-and-answers")
    for name, data in (("wiki-index.json", entries), ("wiki-where.json", old_links)):
        (SITE / "assets" / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    old = {p.name for p in SITE.glob("wiki-*.html")} - {t["page"] for t in topics}
    for name in old:
        (SITE / name).unlink()
    return topics, where, count


def write_faq(faq, where):
    def res(anchor):
        if anchor not in where:
            sys.exit("the FAQ links to a heading that isn't there: #" + anchor)
        p, h = where[anchor]
        return p + ("#" + h if h else "")
    items = "".join('\n      <details>\n        <summary>%s</summary>\n        %s\n      </details>'
                    % (esc_text(f["q"]), md_to_html(f["a"], resolve=res)) for f in faq)
    between("faq.html", "faq", '        <div class="qa">' + items + "</div>")


if __name__ == "__main__":
    faq = read_faq()
    topics, where, count = write_wiki(read_wiki())
    write_faq(faq, where)
    trouble = read_trouble()
    write_trouble(trouble)
    print("%d wiki pages, %d settings, %d questions, %d troubleshooting topics" % (len(topics), count, len(faq), len(trouble)))

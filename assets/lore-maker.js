/* AI lore files for FightBot 6.5.2 (plugins/FightBot/ai-lore/): one bot's
   file from a form, or one long document split into a file for each bot,
   group and the server. Pure logic - the Tools page draws it. */

export const VOICES = {
  groq: ["autumn", "diana", "hannah", "austin", "daniel", "troy"],
  openai: ["alloy", "ash", "ballad", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer", "verse", "marin", "cedar"],
  gemini: ["Zephyr", "Puck", "Charon", "Kore", "Fenrir", "Leda", "Orus", "Aoede", "Callirrhoe", "Autonoe", "Enceladus", "Iapetus",
    "Umbriel", "Algieba", "Despina", "Erinome", "Algenib", "Rasalgethi", "Laomedeia", "Achernar", "Alnilam", "Schedar", "Gacrux",
    "Pulcherrima", "Achird", "Zubenelgenubi", "Sadachbia", "Sadaltager", "Vindemiatrix", "Sulafat"]
};

export const PERSONALITIES = [
  ["friendly", "Friendly and easygoing"], ["cocky", "Confident and a bit cocky"], ["chill", "Laid-back and relaxed"],
  ["shy", "A bit shy"], ["grumpy", "Grumpy and impatient"], ["funny", "Jokes around"], ["tryhard", "Competitive, all about PvP"],
  ["polite", "Polite and well-spoken"], ["hyper", "Excited, full of energy"], ["mysterious", "Calm and mysterious"],
  ["sarcastic", "Dry and sarcastic"], ["none", "None - only the lore says"]
];

export const LENGTHS = [["short", "A few words"], ["medium", "A sentence or two"], ["long", "As long as the answer needs"]];

/** A bot's name the way Minecraft takes them: 3 to 16 letters, numbers and _. */
export const botNameOk = n => /^[A-Za-z0-9_]{3,16}$/.test(n);
/** A group's name, as FightBot keeps lore for it. */
export const fileNameOk = n => /^[A-Za-z0-9_-]{1,40}$/.test(n);

/** One bot's file: its settings first (only the ones chosen), then the lore. */
export function buildFile({ voice, personality, length, who, act, remember }) {
  const head = [];
  if (voice) head.push("voice: " + voice);
  if (personality) head.push("personality: " + personality);
  if (length) head.push("length: " + length);
  const parts = [];
  if (who && who.trim()) parts.push(who.trim());
  if (act && act.trim()) parts.push("How they act and talk: " + act.trim());
  if (remember && remember.trim()) parts.push("What they remember: " + remember.trim());
  return (head.length ? head.join("\n") + "\n---\n" : "") + parts.join("\n\n") + (parts.length ? "\n" : "");
}

const HEADING = /^\s{0,3}(?:#{1,6}\s+(.+?)\s*#*|={2,}\s*(.+?)\s*={2,})\s*$/;
const SERVER = /^(server|the server|everyone|every bot|all bots|world|the world|setting|lore|story)$/i;

/** Where a heading's section goes: { kind: server|groups|bots, name } - or a reason it can't. */
export function placeOf(label) {
  const l = label.trim().replace(/[*_`]/g, "");
  if (SERVER.test(l)) return { kind: "server", name: "server" };
  let m = l.match(/^(?:group|team|faction|side|ally)\s*[:\-–]\s*(.+)$/i);
  if (m) {
    const name = m[1].trim().replace(/\s+/g, "_");
    return fileNameOk(name) ? { kind: "groups", name } : { error: "“" + label + "” - a group's name is letters, numbers, - and _" };
  }
  m = l.match(/^(?:bot|character|npc|player)\s*[:\-–]\s*(.+)$/i);
  const raw = (m ? m[1] : l).trim();
  // "The Great Wizard" -> The_Great_Wizard if that's a name Minecraft takes, or else its first word
  const joined = raw.replace(/\s+/g, "_");
  const name = botNameOk(joined) ? joined : raw.split(/[\s,(–-]/)[0];
  if (botNameOk(name)) return { kind: "bots", name, note: name !== raw ? "“" + label + "” went to " + name + ".txt - spawn the bot with that name" : null };
  return { error: "“" + label + "” isn't a bot's name (3 to 16 letters, numbers and _). Write # Group: name for a group, or # Server for everyone." };
}

/**
 * One long document into files. Headings (# Name, ## Name or === Name ===)
 * start each part: # Server for everyone, # Group: red for a group, anything
 * else is a bot's name. What's above the first heading is for every bot.
 * Returns { files: [{ path, text }], notes: [], problems: [] }.
 */
export function split(doc) {
  const lines = String(doc || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  const parts = new Map();   // path -> [text]
  const notes = [], problems = [];
  let path = "server.txt", buf = [];
  const flush = () => {
    const t = buf.join("\n").trim();
    if (t) {
      if (!parts.has(path)) parts.set(path, []);
      parts.get(path).push(t);
    }
    buf = [];
  };
  for (const line of lines) {
    const h = line.match(HEADING);
    if (!h) { buf.push(line); continue; }
    flush();
    const where = placeOf(h[1] || h[2]);
    if (where.error) { problems.push(where.error); path = null; continue; }
    if (where.note) notes.push(where.note);
    path = where.kind === "server" ? "server.txt" : where.kind + "/" + where.name + ".txt";
  }
  flush();
  parts.delete(null);
  const files = [];
  for (const [p, texts] of parts) {
    // settings lines ("voice: troy") stay at the very top of the file
    const head = [], rest = [];
    texts.forEach((t, i) => {
      const ls = t.split("\n");
      let k = 0;
      while (k < ls.length && /^\s*(voice|personality|length)\s*[:=]\s*\S/i.test(ls[k])) { if (i === 0 || !head.length) head.push(ls[k].trim()); k++; }
      if (k < ls.length && /^-{3,}\s*$/.test(ls[k])) k++;
      rest.push(ls.slice(k).join("\n").trim());
    });
    const body = rest.filter(Boolean).join("\n\n");
    files.push({ path: p, text: (head.length ? head.join("\n") + "\n---\n" : "") + body + "\n" });
  }
  files.sort((a, b) => (a.path === "server.txt" ? -1 : b.path === "server.txt" ? 1 : a.path.localeCompare(b.path)));
  return { files, notes, problems };
}

export const EXAMPLE = `The Riverlands is a survival world split between the river villages and the raiders of the north.
Last month the raiders burned the old mill, and the villages have been at war since.

# Group: raiders
personality: cocky
The raiders live in the frozen north. They take what they want and laugh about it.
They follow Grak, and they never talk to villagers unless it's to make a threat.

# Bob123
voice: troy
personality: grumpy
length: medium
Bob123 is the miller. The raiders burned his mill and stole his diamond sword.
He remembers every one of their faces and wants his sword back.

# Grak
personality: mysterious
Grak leads the raiders. He speaks slowly, gives little away and never says where the camp is.
`;

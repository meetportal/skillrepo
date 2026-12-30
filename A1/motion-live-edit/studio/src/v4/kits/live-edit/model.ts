/** The text model. A film is data; compile() plays all edits once and keeps every state of the text, frame by frame drawing only looks things up. */
import { chance } from "./ease";

export type Words = string;
export type Place = { after?: Words; before?: Words; line?: string; nth?: number };
export type Person = {
  /** on the flag; "" for none */
  name: string; color: string;
  /** quick 1.7, calm 2.7, slow 3.6 frames a key, or a number */
  hand?: "quick" | "calm" | "slow" | number;
  /** when the name is shown: "active" while something is done and a moment after (default), "always", "never", or spans of frames */
  flag?: "active" | "always" | "never" | [number, number][];
  /** where the flag stands. Default: the kit looks for the side that covers nothing */
  side?: "right" | "over" | "under" | "over left" | "under left";
  /** edge the pointer comes from and leaves to */
  edge?: "l" | "r";
  /** sound of the keys: pitch and level */
  note?: string; db?: number;
  /** ink on the flag and the notes. Default: the ground */
  on?: string;
  /** writes and puts without a caret or a name: a machine, a result, the world */
  ghost?: boolean;
  /** frames until this person's letters are ink; Infinity: they keep the colour. Default: look.dry */
  dry?: number;
};
export type Para = { id: string; say: string; size?: number; wght?: number; font?: string; italic?: boolean; align?: "l" | "c" | "r"; tone?: "ink" | "pale" | "color"; by?: string; gap?: number; lead?: number; track?: number; /** its own column width, counted from look.x */ width?: number };
export type Look = {
  ground: string; ink: string; pale: string; font: string; size: number; wght: number;
  /** line distance as a share of the size, 1.16 to 1.4 */
  lead?: number; track?: number; pairs?: Record<string, number>;
  x?: number; width?: number; align?: "l" | "c" | "r";
  /** space between paragraphs as a share of the size */
  gap?: number;
  noteSize?: number;
  /** frames until typed letters have dried from the writer's colour to ink. Default 40, 0 for none */
  dry?: number;
  /** highlighter; default: a tint of the person's colour */
  mark?: string;
  /** selection; default: a tint of the person's colour */
  sel?: string;
};
export type Act = Place & {
  at: number; by?: string;
  type?: string; pace?: number; end?: number; words?: number[]; seed?: number;
  erase?: number | Words; cut?: Words; put?: string; select?: Words | null; len?: number;
  open?: string; split?: string; join?: string; drop?: string;
  /** the words fly off to the edge and are gone after len (14) */
  send?: Words;
  /** all places where these words stand glide onto one spot, so that they read once, and part again at until */
  meet?: Words; until?: number;
  /** false: the name is not shown for this edit */
  tag?: boolean;
  /** put only: it comes in from this edge and knocks against its place */
  from?: "l" | "r";
  drag?: Words;
  strike?: Words; mark?: Words; blot?: Words; pale?: Words; hide?: Words; light?: Words; tint?: Words; clear?: Words; keep?: Words; how?: "blot" | "pale" | "hide";
  /** frame for each word of a light, pale or blot, from the voice */
  ats?: number[];
  note?: string; on?: Words; out?: number; id?: string; add?: string; to?: string; under?: boolean; x?: number;
  /** drop and cut: gone on the frame, as if by a key, instead of fading */
  crisp?: boolean;
  undo?: number; click?: Words; goto?: [number, number]; enter?: true; leave?: true;
  /** look of a paragraph made by open or split */
  size?: number; wght?: number; font?: string; italic?: boolean; align?: "l" | "c" | "r"; tone?: "ink" | "pale" | "color"; gap?: number; lead?: number; track?: number; width?: number;
};
export type View = { at: number; /** frame on which the words are looked up and measured; default: when the camera arrives */ when?: number; to?: "all" | Words | [number, number]; follow?: string; zoom?: number; len?: number; y?: number; nth?: number; line?: string; curve?: "glide" | "cut" };
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number };
/** Another hour: from frame `at` new flat colours come in behind one straight edge (from below, or `from`), and every letter it crosses changes with it, so the text stays readable. `cast` gives people another colour. */
export type Hour = { at: number; len?: number; from?: "b" | "t" | "l" | "r"; ground: string; ink: string; pale: string; mark?: string; sel?: string; cast?: Record<string, string> };
export type Film = {
  hours?: Hour[];
  id: string; frames: number; rest_from: number; look: Look; cast: Record<string, Person>;
  text: Para[]; edits: Act[]; view?: View[]; sounds?: Sound[]; bed?: unknown[]; fx_db?: number; bed_db?: number; voice?: boolean;
};

export type Snap = { f: number; paras: { id: string; ids: number[] }[]; kind: "start" | "key" | "bulk"; crisp?: boolean; len: number; rest: Map<number, { word: string; all: string }>; rooms: { id: number; px: string }[]; carry?: { ids: Set<number>; len: number } };
export type Mark = { kind: "strike" | "mark" | "blot" | "pale" | "hide" | "light" | "tint"; ids: number[]; starts: number[]; by?: string; to: number; act: number };
export type Sel = { by: string; ids: number[]; from: number; len: number; to: number };
export type CaretKey = { f: number; para: string; left: number | null; jump: boolean; /** set by the pointer: nobody writes there yet */ quiet?: boolean };
export type NoteKey = { f: number; say: string };
export type NoteData = { id: string; by: string; on: number[]; from: number; to: number; keys: NoteKey[]; full: string; under: boolean; x?: number };
export type Point = { f: number; until: number; kind: "at" | "sweep" | "carry" | "free"; ids: number[]; xy?: [number, number]; end?: boolean; tag?: boolean };
export type Flight = { ids: Set<number>; f: number; len: number; side: 1 | -1; out: boolean };
export type Meet = { ids: number[][]; f: number; until: number; len: number };
export type Done = { act: number; at: number; end: number; by?: string; what: string; said: string; ids: number[]; stand: string };
export type Play = {
  film: Film; chars: { ch: string; by?: string; act: number; key: number; quiet?: boolean }[]; paras: Record<string, Para>; snaps: Snap[]; marks: Mark[]; sels: Sel[];
  carets: Record<string, CaretKey[]>; points: Record<string, Point[]>; notes: NoteData[]; flights: Flight[]; meets: Meet[]; auto: Sound[]; done: Done[]; seen: Record<string, [number, number][]>; busy: Record<string, [number, number][]>; /** at work without the name */ quietly: Record<string, [number, number][]>;
};

const PACE = { quick: 1.7, calm: 2.7, slow: 3.6 };
export const paceOf = (p?: Person) => (typeof p?.hand === "number" ? p.hand : PACE[p?.hand ?? "calm"]);
/** Human typing as frames. "<" is one backspace, "|" a thinking pause of 9 frames, a word starts slower than it runs, a stop is followed by a breath. */
export const typing = (text: string, at: number, o: { pace?: number; end?: number; words?: number[]; seed?: number } = {}): { f: number; ch: string }[] => {
  const pace = o.pace ?? 2.7, seed = o.seed ?? 3, all = [...text], out: { f: number; ch: string }[] = [];
  let t = 0, word = 0;
  all.forEach((ch, i) => {
    const prev = all[i - 1] ?? "";
    if (ch === "|") { t += 9; return; }
    const first = i > 0 && /[ \n]/.test(prev) && !/[ \n<]/.test(ch);
    if (first || i === 0) { if (i > 0) word++; const w = o.words?.[word]; if (w !== undefined) t = Math.max(t, w - at); }
    out.push({ f: t, ch });
    if (ch === "<") t += pace * (all[i + 1] === "<" ? 0.75 : 1.9);
    else if (all[i + 1] === "<" && prev !== "<") t += pace * 2.6;
    else t += pace * (0.72 + 0.62 * chance(i, seed)) + (ch === " " ? pace * 0.55 : /[.,?!:]/.test(ch) && all[i + 1] ? pace * 2.4 : 0);
  });
  const last = out[out.length - 1]?.f ?? 0, k = o.end !== undefined && last > 0 ? (o.end - at) / last : 1;
  return out.map((q) => ({ ch: q.ch, f: at + q.f * k }));
};

const plays = new WeakMap<Film, Play>();
export const compile = (film: Film): Play => {
  const had = plays.get(film);
  if (had) return had;
  const chars: Play["chars"] = [], paras: Play["paras"] = {}, snaps: Snap[] = [], marks: Mark[] = [], sels: Sel[] = [], notes: NoteData[] = [], flights: Flight[] = [], meets: Meet[] = [], auto: Sound[] = [], done: Done[] = [];
  const carets: Play["carets"] = {}, points: Play["points"] = {}, seen: Play["seen"] = {}, busy: Play["busy"] = {}, quietly: Play["busy"] = {};
  for (const who of Object.keys(film.cast)) { carets[who] = []; points[who] = []; seen[who] = []; busy[who] = []; quietly[who] = []; }
  let now: { id: string; ids: number[] }[] = [];
  const add = (say: string, by: string | undefined, act: number, key = -1) => [...say].map((ch) => chars.push({ ch, by, act, key }) - 1);
  for (const p of film.text) { if (paras[p.id]) throw new Error(`two paragraphs are called "${p.id}"`); paras[p.id] = p; now.push({ id: p.id, ids: add(p.say, undefined, -1) }); }
  const rest: Snap["rest"] = new Map();
  let rooms: Snap["rooms"] = [];
  const copy = () => now.map((p) => ({ id: p.id, ids: [...p.ids] }));
  const snap = (f: number, kind: Snap["kind"], len: number, carry?: Snap["carry"]) => { snaps.push({ f, paras: copy(), kind, len, rest: new Map(rest), rooms: [...rooms], carry }); };
  snap(-1e4, "start", 1);
  const str = (ids: number[]) => ids.map((i) => chars[i]!.ch).join("");
  const flat = (t: string) => t.replace(/\n/g, " ");
  const stand = () => now.map((p) => flat(str(p.ids))).join(" / ");
  const pos: Record<string, { para: string; left: number | null } | undefined> = {}, held: Record<string, Sel | undefined> = {};
  const before: { act: number; now: typeof now; marks: number }[] = [];
  const find = (said: Words, a: Act, frame: number) => {
    const words = flat(said); let nth = a.nth ?? 1;
    if (words.startsWith("#")) { const p = now.find((q) => q.id === words.slice(1)); if (p) return { para: p, i: 0, ids: [...p.ids] }; }
    for (const p of now) {
      if (a.line && p.id !== a.line) continue;
      const s = flat(str(p.ids));
      for (let i = s.indexOf(words); i >= 0; i = s.indexOf(words, i + 1)) if (--nth === 0) return { para: p, i, ids: p.ids.slice(i, i + [...words].length) };
    }
    throw new Error(`edit at ${a.at}: "${words}"${a.nth ? ` (number ${a.nth})` : ""}${a.line ? ` in line "${a.line}"` : ""} is not in the text at frame ${Math.round(frame)}. The text: ${stand()}`);
  };
  const line = (id: string, a: Act) => { const p = now.find((q) => q.id === id); if (!p) throw new Error(`edit at ${a.at}: there is no line "${id}" now, only ${now.map((q) => q.id).join(", ")}`); return p; };
  const caretTo = (who: string, para: string, left: number | null, f: number, jump = false) => { pos[who] = { para, left }; carets[who]!.push({ f, para, left, jump }); };
  /** letters leave the text; carets that stood behind them step back */
  const remove = (gone: number[], f: number) => {
    const g = new Set(gone);
    for (const who of Object.keys(pos)) {
      const p = pos[who]; if (!p || p.left === null || !g.has(p.left)) continue;
      const ids = now.find((q) => q.id === p.para)!.ids; let i = ids.indexOf(p.left);
      while (i >= 0 && g.has(ids[i]!)) i--;
      caretTo(who, p.para, i < 0 ? null : ids[i]!, f);
    }
    for (const p of now) p.ids = p.ids.filter((i) => !g.has(i));
  };
  const place = (a: Act, who: string, f: number): { para: string; left: number | null } => {
    if (a.after !== undefined) { const r = find(a.after, a, f); return { para: r.para.id, left: r.ids[r.ids.length - 1]! }; }
    if (a.before !== undefined) { const r = find(a.before, a, f); return { para: r.para.id, left: r.i > 0 ? r.para.ids[r.i - 1]! : null }; }
    if (a.line !== undefined) { const p = line(a.line, a); return { para: p.id, left: p.ids[p.ids.length - 1] ?? null }; }
    const p = pos[who];
    if (!p) { const q = now[now.length - 1]; if (!q) throw new Error(`edit at ${a.at}: no line to write in`); return { para: q.id, left: q.ids[q.ids.length - 1] ?? null }; }
    return p;
  };
  const insert = (p: { para: string; left: number | null }, ids: number[]) => { const q = now.find((v) => v.id === p.para)!; q.ids.splice(p.left === null ? 0 : q.ids.indexOf(p.left) + 1, 0, ...ids); };
  /** somebody who rests at the end of a line stays at its end when another one adds to it */
  const append = (who: string, p: { para: string; left: number | null }, last: number, f: number) => {
    const ids = now.find((v) => v.id === p.para)!.ids; if (ids[ids.length - 1] !== last) return;
    for (const w of Object.keys(pos)) { const q = pos[w]!; if (w !== who && q.para === p.para && q.left === p.left && ![...busy[w]!, ...quietly[w]!].some(([a, b]) => f >= a && f <= b)) caretTo(w, p.para, last, f, true); }
  };
  const writing: Record<string, number> = {};
  const letGo = (who: string, f: number) => { const s = held[who]; if (s) { s.to = f; held[who] = undefined; } };

  type Op = { f: number; n: number; run: () => void };
  const ops: Op[] = [];
  let n = 0;
  const on = (f: number, run: () => void) => ops.push({ f, n: n++, run });
  const need = (a: Act) => { if (!a.by || !film.cast[a.by]) throw new Error(`edit at ${a.at}: "by" must be one of ${Object.keys(film.cast).join(", ")}`); return a.by; };
  const key = (f: number, who: string, soft = 0, i = 0) => auto.push({ f: Math.round(f), s: "key", note: film.cast[who]!.note ?? "D4", db: Math.round(((film.cast[who]!.db ?? -29) + soft + 3 * chance(i, 5)) * 10) / 10 });

  film.edits.forEach((a, act) => {
    const verbs = (["type", "erase", "cut", "send", "put", "select", "open", "split", "join", "drop", "drag", "strike", "mark", "blot", "pale", "hide", "light", "tint", "clear", "keep", "meet", "note", "add", "undo", "click", "goto", "enter", "leave"] as const).filter((v) => a[v] !== undefined);
    const main = verbs.filter((v) => !(v === "type" && (verbs.includes("open") || verbs.includes("split"))));
    if (main.length !== 1) throw new Error(`edit at ${a.at}: exactly one thing per edit, found ${verbs.join(", ") || "none"}`);
    const verb = main[0]!, entry: Done = { act, at: a.at, end: a.at, by: a.by, what: verb, said: "", ids: [], stand: "" };
    done.push(entry);
    if (a.by && ["type", "erase", "cut", "put", "select", "open", "split", "drag", "click", "enter"].includes(verb)) on(a.at, () => { writing[a.by!] = act; });
    const save = () => before.push({ act, now: copy(), marks: marks.length });
    const finish = (f: number) => { entry.end = Math.max(entry.end, f); entry.stand = stand(); };
    const typeAt = (who: string, text: string, from = a.at) => {
      const ks = typing(text, from, { pace: a.pace ?? paceOf(film.cast[who]), end: a.end, words: a.words, seed: a.seed ?? act + 3 }), all = ks.map((k) => k.ch);
      const spent: number[] = [];
      (a.tag === false ? quietly : busy)[who]!.push([from, ks[ks.length - 1]?.f ?? from]);
      entry.said = text;
      ks.forEach((k, i) => on(k.f, () => {
        if (i === 0) {
          const s = held[who];
          if (s) { const l = s.ids[0]!, p = now.find((q) => q.ids.includes(l)); if (p) { const j = p.ids.indexOf(l); const left = j > 0 ? p.ids[j - 1]! : null; remove(s.ids, k.f); caretTo(who, p.id, left, k.f); } letGo(who, k.f); }
        }
        if (writing[who] !== act) throw new Error(`${who} is still typing "${text}" (from ${from} to ${Math.ceil(ks[ks.length - 1]!.f)}) when the edit at ${film.edits[writing[who]!]!.at} begins`);
        const p = pos[who]!;
        if (k.ch === "<") {
          if (p.left === null) throw new Error(`edit at ${a.at}: a backspace with nothing before the caret`);
          rest.clear(); remove([p.left], k.f); spent.pop(); entry.ids = entry.ids.filter((q) => q !== p.left);
        } else {
          const [id] = add(k.ch, who, act, i);
          insert(p, [id!]); append(who, p, id!, k.f); entry.ids.push(id!); spent.push(id!);
          rest.clear();
          let r = ""; for (let j = i + 1; j < all.length && !/[ \n<]/.test(all[j]!); j++) r += all[j];
          let whole = ""; for (let j = i + 1; j < all.length; j++) whole = all[j] === "<" ? whole.slice(0, -1) : whole + all[j];
          if (whole) rest.set(id!, { word: /[ \n]/.test(k.ch) ? "" : r, all: whole.split("\n")[0]! });
          caretTo(who, p.para, id!, k.f);
        }
        key(k.f, who, k.ch === "<" ? 2 : k.ch === " " ? -3 : 0, i);
        snap(k.f, "key", 6);
        if (i === ks.length - 1) finish(k.f);
      }));
    };
    const show = (who: string, p: Point) => { const l = points[who]!; l.push(a.tag === false ? { ...p, tag: false } : p); };

    if (verb === "type") { const who = need(a); on(a.at, () => { save(); if (!held[who]) { const p = place(a, who, a.at); caretTo(who, p.para, p.left, a.at - 0.01, true); } else if (!pos[who]) caretTo(who, now[0]!.id, null, a.at - 0.01, true); }); typeAt(who, a.type!); }
    else if (verb === "open" || verb === "split") {
      const who = a.by, id = a[verb]!;
      if (paras[id]) throw new Error(`edit at ${a.at}: a line called "${id}" exists already`);
      const { size, wght, font, italic, align, tone, gap, lead, track, width } = a;
      on(a.at, () => {
        save();
        let from: Para | undefined;
        if (verb === "split") {
          const r = a.after !== undefined ? find(a.after, a, a.at) : find(a.before!, a, a.at), k = r.i + (a.after !== undefined ? r.ids.length : 0), at = now.indexOf(r.para);
          from = paras[r.para.id]; const tail = r.para.ids.splice(k); while (tail.length && chars[tail[0]!]!.ch === " ") tail.shift(); while (r.para.ids.length && chars[r.para.ids[r.para.ids.length - 1]!]!.ch === " ") { const gone = r.para.ids[r.para.ids.length - 1]!; remove([gone], a.at); }
          now.splice(at + 1, 0, { id, ids: tail }); entry.ids = tail;
          for (const w of Object.keys(pos)) { const q = pos[w]!; if (q.left !== null && tail.includes(q.left)) { q.para = id; const l = carets[w]!; l.push({ ...l[l.length - 1]!, f: a.at, para: id, jump: true }); } }
          if (who) caretTo(who, id, null, a.at, true);
        } else {
          const at = a.before !== undefined ? now.indexOf(line(a.before, a)) : a.after !== undefined ? now.indexOf(line(a.after, a)) + 1 : now.length;
          now.splice(at, 0, { id, ids: [] });
          if (who) { letGo(who, a.at); caretTo(who, id, null, a.at, true); }
        }
        paras[id] = { ...from, id, say: "", by: who, ...Object.fromEntries(Object.entries({ size, wght, font, italic, align, tone, gap, lead, track, width }).filter(([, v]) => v !== undefined)) };
        if (who) key(a.at, who, 1);
        snap(a.at, "bulk", a.len ?? 18); finish(a.at);
      });
      if (a.type !== undefined) typeAt(need(a), a.type, a.at + 7);
    }
    else if (verb === "join") on(a.at, () => { save(); const p = line(a.join!, a), i = now.indexOf(p); if (i < 1) throw new Error(`edit at ${a.at}: nothing before "${a.join}" to join it to`); const q = now[i - 1]!; const s = add(" ", a.by, act); const left = q.ids[q.ids.length - 1] ?? null; q.ids.push(...(q.ids.length && p.ids.length ? s : []), ...p.ids); now.splice(i, 1); for (const w of Object.keys(pos)) if (pos[w]!.para === p.id) caretTo(w, q.id, pos[w]!.left ?? left, a.at); if (a.by) key(a.at, a.by, 1); snap(a.at, "bulk", a.len ?? 18); finish(a.at); });
    else if (verb === "drop") on(a.at, () => { save(); const p = line(a.drop!, a); const i = now.indexOf(p); for (const w of Object.keys(pos)) if (pos[w]!.para === p.id) { const q = now[i - 1] ?? now[i + 1]!; caretTo(w, q.id, q.ids[q.ids.length - 1] ?? null, a.at); } now.splice(i, 1); if (a.by) key(a.at, a.by, 1); snap(a.at, "bulk", a.len ?? 20); snaps[snaps.length - 1]!.crisp = a.crisp; finish(a.at); });
    else if (verb === "erase") {
      const who = need(a), pace = a.pace ?? paceOf(film.cast[who]) * 0.62;
      const many = typeof a.erase === "number" ? a.erase : [...a.erase!].length;
      entry.said = String(a.erase); (a.tag === false ? quietly : busy)[who]!.push([a.at, a.end ?? a.at + pace * many]);
      let stop: number | null = null;
      on(a.at, () => { save(); letGo(who, a.at); if (!pos[who]) { const p = place(a, who, a.at); caretTo(who, p.para, p.left, a.at - 0.01, true); } if (typeof a.erase === "string") { const r = find(a.erase, a, a.at); caretTo(who, r.para.id, r.ids[r.ids.length - 1]!, a.at - 0.01, true); stop = r.i; } });
      const step = a.end !== undefined ? (a.end - a.at) / Math.max(1, many - 1) : pace;
      for (let i = 0; i < many; i++) on(a.at + 1 + i * step + (a.end ? -1 : 0), () => {
        const p = pos[who]!; if (!p || p.left === null) throw new Error(`edit at ${a.at}: erase ${a.erase} goes past the start of the line`);
        const f = a.at + 1 + i * step + (a.end ? -1 : 0); rest.clear(); entry.ids.push(p.left); remove([p.left], f); key(f, who, -2, i); snap(f, "key", 6); if (i === many - 1) finish(f);
      });
    }
    else if (verb === "cut") on(a.at, () => { save(); const r = find(a.cut!, a, a.at); const left = r.i > 0 ? r.para.ids[r.i - 1]! : null; entry.ids = r.ids; if (a.by) { letGo(a.by, a.at); } remove(r.ids, a.at);
      const p = r.para.ids, at = left === null ? 0 : p.indexOf(left) + 1; if ((at === 0 || chars[p[at - 1]!]!.ch === " ") && (at >= p.length || /[ .,]/.test(chars[p[at]!]!.ch)) && p.length) { const sp = at < p.length && chars[p[at]!]!.ch === " " ? p[at]! : at > 0 ? p[at - 1]! : undefined; if (sp !== undefined && chars[sp]!.ch === " ") remove([sp], a.at); }
      if (a.by) { const i = left === null ? -1 : r.para.ids.indexOf(left); caretTo(a.by, r.para.id, i >= 0 ? left : r.para.ids[Math.min(at, r.para.ids.length) - 2] ?? null, a.at, true); key(a.at, a.by, 1); }
      if (r.para.ids.every((i) => /[ \n]/.test(chars[i]!.ch))) remove(r.para.ids, a.at); entry.said = a.cut!; snap(a.at, "bulk", a.len ?? 16); snaps[snaps.length - 1]!.crisp = a.crisp; finish(a.at); });
    else if (verb === "meet") on(a.at, () => { const ids: number[][] = []; for (let k = 1; ; k++) { try { ids.push(find(a.meet!, { at: a.at, nth: k }, a.at).ids); } catch { break; } } if (ids.length < 2) throw new Error(`edit at ${a.at}: "${a.meet}" must stand in the text twice to meet`); const len = a.len ?? 20; meets.push({ ids, f: a.at, until: a.until ?? Infinity, len }); entry.said = a.meet!; auto.push({ f: a.at + Math.round(len * 0.45), s: "tap", note: "D4", db: -22 }); finish(a.at + len); });
    else if (verb === "send") { const len = a.len ?? 14; on(a.at, () => { save(); const r = find(a.send!, a, a.at); entry.ids = r.ids; entry.said = a.send!; flights.push({ ids: new Set(r.ids), f: a.at, len, side: a.from === "l" ? -1 : 1, out: true }); auto.push({ f: a.at + 2, s: "air", len: 12, db: -30 }); on(a.at + len, () => { remove(r.ids, a.at + len); snap(a.at + len, "bulk", 14); finish(a.at + len); }); ops.sort((x, y) => x.f - y.f || x.n - y.n); }); }
    else if (verb === "put") { const who = need(a); on(a.at, () => { save(); const s = held[who]; let p: { para: string; left: number | null }; if (s && a.after === undefined && a.before === undefined) { const q = now.find((v) => v.ids.includes(s.ids[0]!))!, j = q.ids.indexOf(s.ids[0]!); p = { para: q.id, left: j > 0 ? q.ids[j - 1]! : null }; remove(s.ids, a.at); } else p = place(a, who, a.at); letGo(who, a.at); const ids = add(a.put!, who, act); insert(p, ids); append(who, p, ids[ids.length - 1]!, a.at); entry.ids = ids; entry.said = a.put!; caretTo(who, p.para, ids[ids.length - 1]!, a.at, true); if (a.from) carets[who]![carets[who]!.length - 1]!.quiet = true; if (a.from) flights.push({ ids: new Set(ids), f: a.at, len: 18, side: a.from === "l" ? -1 : 1, out: false }); auto.push({ f: a.at + (a.from ? 7 : 0), s: a.from ? "thud" : "tap", note: film.cast[who]!.note ?? "D4", db: a.from ? -20 : -24 }); snap(a.at, "bulk", a.len ?? 14); finish(a.at); }); }
    else if (verb === "select") { const who = need(a); on(a.at, () => { letGo(who, a.at); if (a.select === null) { finish(a.at); return; } const r = find(a.select!, a, a.at), len = a.len ?? Math.round(Math.min(20, 8 + r.ids.length * 0.5)); const s: Sel = { by: who, ids: r.ids, from: a.at, len, to: Infinity }; sels.push(s); held[who] = s; entry.ids = r.ids; entry.said = a.select!; show(who, { f: a.at, until: a.at + len, kind: "sweep", ids: r.ids }); caretTo(who, r.para.id, r.ids[r.ids.length - 1]!, a.at + len, true); auto.push({ f: a.at, s: "click", db: -29 }, { f: a.at + 1, s: "drag", len, db: -37 }); finish(a.at + len); }); }
    else if (verb === "drag") { const who = need(a); on(a.at, () => { save(); const r = find(a.drag!, { at: a.at, nth: a.nth }, a.at), len = a.len ?? 22; letGo(who, a.at + len);
      const home = now.find((q) => q.id === r.para.id)!, g = new Set(r.ids);
      const j = r.i, sp = home.ids[j + r.ids.length] !== undefined && chars[home.ids[j + r.ids.length]!]!.ch === " " ? home.ids[j + r.ids.length]! : j > 0 && chars[home.ids[j - 1]!]!.ch === " " ? home.ids[j - 1]! : undefined;
      for (const p of now) p.ids = p.ids.filter((i) => !g.has(i) && i !== sp);
      const to = place({ ...a, nth: undefined }, who, a.at); const space = sp ?? add(" ", who, act)[0]!; const q = now.find((v) => v.id === to.para)!;
      const at = to.left === null ? 0 : q.ids.indexOf(to.left) + 1, prev = at > 0 ? chars[q.ids[at - 1]!]!.ch : " ";
      const alone = q.ids.length === 0; q.ids.splice(at, 0, ...(alone ? r.ids : prev === " " ? [...r.ids, space] : [space, ...r.ids]));
      entry.ids = r.ids; entry.said = a.drag!; show(who, { f: a.at, until: a.at + len, kind: "carry", ids: r.ids }); caretTo(who, q.id, r.ids[r.ids.length - 1]!, a.at, true); carets[who]![carets[who]!.length - 1]!.quiet = true; auto.push({ f: a.at, s: "click", db: -28 }, { f: a.at + len, s: "tap", note: film.cast[who]!.note ?? "D4", db: -23 }); snap(a.at, "bulk", len, { ids: g, len }); finish(a.at + len); }); }
    else if (["strike", "mark", "blot", "pale", "hide", "light", "tint", "keep"].includes(verb)) on(a.at, () => {
      save();
      const kind = (verb === "keep" ? a.how ?? "blot" : verb) as Mark["kind"], said = (a as Record<string, unknown>)[verb] as string;
      let ids: number[];
      if (verb === "keep") { const g = new Set(said.split("|").flatMap((w) => find(w.trim(), a, a.at).ids)); ids = now.filter((p) => !a.line || p.id === a.line).flatMap((p) => p.ids).filter((i) => !g.has(i)); }
      else ids = said === "*" ? now.flatMap((p) => p.ids) : find(said, a, a.at).ids;
      const len = a.len ?? (kind === "strike" || kind === "mark" ? Math.round(Math.min(18, 8 + ids.length * 0.4)) : kind === "tint" ? 1 : 24);
      let starts: number[];
      if (kind === "strike" || kind === "mark" || kind === "tint") starts = ids.map((_, i) => a.at + (len * i) / ids.length);
      else { const para = new Map(now.flatMap((p) => p.ids.map((i) => [i, p.id] as const))); let w = -1, prev = " ", last = "", lastId = -2; const word = ids.map((i) => { const ch = chars[i]!.ch, pid = para.get(i)!; if (!/[ \n]/.test(ch) && (/[ \n]/.test(prev) || pid !== last || (kind === "blot" && i !== lastId && !ids.includes(lastId)))) w++; prev = ch; last = pid; lastId = i; return Math.max(0, w); }); starts = word.map((v) => a.ats ? a.ats[Math.min(v, a.ats.length - 1)]! : a.at + (len * v) / Math.max(1, w)); }
      marks.push({ kind, ids, starts, by: a.by, to: Infinity, act });
      entry.ids = ids; entry.said = said; const end = Math.max(...starts);
      if (a.by && (verb === "strike" || verb === "mark")) show(a.by, { f: a.at, until: a.at + len, kind: "sweep", ids });
      if (kind === "strike" || kind === "mark") auto.push({ f: a.at, s: "drag", len: Math.max(6, len), db: -31 });
      if (kind === "blot") [...new Set(starts)].forEach((s, i) => auto.push({ f: Math.round(s), s: "thud", note: ["D3", "A2", "F3"][i % 3]!, db: -32 }));
      finish(end);
    });
    else if (verb === "clear") on(a.at, () => { const ids = a.clear === "*" ? null : new Set(find(a.clear!, a, a.at).ids); for (const m of marks) if (m.to === Infinity && (!ids || m.ids.some((i) => ids.has(i)))) m.to = a.at; entry.said = a.clear!; finish(a.at); });
    else if (verb === "note" || verb === "add") {
      const who = need(a), text = (a.note ?? a.add)!, ks = typing(text, a.at + (verb === "note" ? 7 : 0), { pace: a.pace ?? paceOf(film.cast[who]), end: a.end, words: a.words, seed: a.seed ?? act + 3 });
      entry.said = text; (a.tag === false ? quietly : busy)[who]!.push([a.at, ks[ks.length - 1]!.f]);
      on(a.at, () => {
        let q: NoteData;
        if (verb === "note") {
          const r = a.on ? find(a.on, a, a.at) : null; if (!r) throw new Error(`edit at ${a.at}: a note needs on: "words"`);
          q = { id: a.id ?? `note${act}`, by: who, on: r.ids, from: a.at, to: a.out ?? Infinity, keys: [], full: "", under: a.under !== false, x: a.x };
          notes.push(q); rooms = [...rooms, { id: r.ids[r.ids.length - 1]!, px: q.id }]; show(who, { f: a.at, until: a.at + 1, kind: "at", ids: r.ids, end: true });
          auto.push({ f: a.at, s: "pop", note: film.cast[who]!.note ?? "D4", db: -25 });
          if (q.to !== Infinity) { const o = q; on(o.to, () => { rooms = rooms.filter((v) => v.px !== o.id); snap(o.to, "bulk", 18); }); ops.sort((x, y) => x.f - y.f || x.n - y.n); }
        } else { const l = a.to ? notes.find((v) => v.id === a.to) : notes[notes.length - 1]; if (!l) throw new Error(`edit at ${a.at}: no note "${a.to}"`); q = l; if (a.out !== undefined && q.to === Infinity) { q.to = a.out; const o = q; on(o.to, () => { rooms = rooms.filter((v) => v.px !== o.id); snap(o.to, "bulk", 18); }); ops.sort((x, y) => x.f - y.f || x.n - y.n); } }
        let s = q.full;
        for (const k of ks) { s = k.ch === "<" ? s.slice(0, -1) : s + k.ch; q.keys.push({ f: k.f, say: s }); key(k.f, who, -2, q.keys.length); }
        q.full = s; snap(a.at, "bulk", 16); finish(ks[ks.length - 1]!.f);
      });
    }
    else if (verb === "undo") on(a.at, () => { const k = before[before.length - a.undo!]; if (!k) throw new Error(`edit at ${a.at}: there are not ${a.undo} edits to undo`); before.length = before.length - a.undo!; now = k.now.map((p) => ({ id: p.id, ids: [...p.ids] })); rest.clear(); for (const m of marks) if (m.act >= k.act && m.to === Infinity) m.to = a.at; for (const w of Object.keys(pos)) { letGo(w, a.at); const p = pos[w]!, q = now.find((v) => v.id === p.para); if (!q || (p.left !== null && !q.ids.includes(p.left))) { const h = q ?? now[now.length - 1]!; caretTo(w, h.id, h.ids[h.ids.length - 1] ?? null, a.at, true); } } entry.said = String(a.undo); auto.push({ f: a.at, s: "click", db: -26 }); snap(a.at, "bulk", a.len ?? 16); finish(a.at); });
    else if (verb === "click") { const who = need(a); on(a.at, () => { letGo(who, a.at); const r = find(a.click!, a, a.at); show(who, { f: a.at, until: a.at + 2, kind: "at", ids: r.ids, end: true }); caretTo(who, r.para.id, r.ids[r.ids.length - 1]!, a.at, true); auto.push({ f: a.at, s: "click", db: -26 }); entry.said = a.click!; finish(a.at); }); }
    else if (verb === "goto") { const who = need(a); on(a.at, () => { show(who, { f: a.at, until: a.at + (a.len ?? 0), kind: "free", ids: [], xy: a.goto }); finish(a.at); }); }
    else if (verb === "enter") { const who = need(a); on(a.at, () => { letGo(who, a.at); if (a.after !== undefined || a.before !== undefined || a.line !== undefined || !pos[who]) { const p = place(a, who, a.at); caretTo(who, p.para, p.left, a.at, true); } (a.tag === false ? quietly : busy)[who]!.push([a.at, a.at + 10]); finish(a.at); }); }
    else if (verb === "leave") { const who = need(a); on(a.at, () => { letGo(who, a.at); finish(a.at); }); }
    // whoever comes back only to point has no caret in the text
    if (a.by && ["note", "add", "strike", "mark"].includes(verb)) { const l = seen[a.by]!, last = l[l.length - 1], who = a.by; if (!last || last[1] <= a.at) on(a.at, () => { const c = carets[who]!, k = c[c.length - 1]; if (k) c.push({ ...k, f: a.at, jump: true, quiet: true }); }); }
    // who is in the room
    if (a.by && verb !== "drop" && verb !== "join") { const l = seen[a.by]!; if (verb === "leave") { const last = l[l.length - 1]; if (last) last[1] = a.at; } else if (!["pale", "hide", "light", "tint", "blot", "keep"].includes(verb)) { const last = l[l.length - 1]; if (!last || last[1] <= a.at) l.push([film.edits[act]!.at, Infinity]); } }
  });
  ops.sort((x, y) => x.f - y.f || x.n - y.n);
  // ops may add ops of later frames (a note that closes), so the list is walked by index
  for (let i = 0; i < ops.length; i++) ops[i]!.run();
  for (const who of Object.keys(points)) points[who]!.sort((p, q) => p.f - q.f);
  const play: Play = { film, chars, paras, snaps, marks, sels, carets, points, notes, flights, meets, auto, done, seen, busy, quietly };
  plays.set(film, play);
  return play;
};

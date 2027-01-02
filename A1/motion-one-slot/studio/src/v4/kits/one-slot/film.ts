import { clamp, Curve, CURVES, fall, hand, leave, lin, mix, soft, tint } from "./ease";
import { faceOf, fitSize, Glyph, setWord } from "./type";

export const HOWS = ["roll", "lift", "push", "drop", "wheel", "keep", "refuse", "add", "empty", "size", "cut"] as const;
export type How = (typeof HOWS)[number];
export type Fill = {
  at: number; how: How; len?: number;
  /** The new word; \n makes several lines. */ word?: string;
  /** Size times that of the sentence, or a width in px the word is fitted to. */ size?: number; fit?: number;
  /** roll, lift: 1 upwards (default), -1 downwards. push: 1 from the left, -1 from the right. */ dir?: 1 | -1;
  /** Frames from letter to letter (0.5). */ step?: number; /** roll, lift, two lines: they come out of the seam between them, one up, one down. */ apart?: boolean; /** keep: so many frames the new letters have the slot colour before they take the ink. */ mark?: number; ink?: string;
  /** empty: px that stay open; line: a rule marks the blank. */ gap?: number; line?: boolean;
  /** wheel: the words, where it stops ([frame, number of the word from 0]), how many neighbours are seen, when it closes. */
  list?: string[]; stops?: [number, number, number?][]; above?: number; below?: number; close?: number; start?: number;
  /** refuse: where it comes from, how far it gets (0.15 to 0.9), frames it waits there. */ from?: "below" | "right" | "left"; depth?: number; hold?: number;
  sound?: false | { s: string; note?: string; db?: number };
};
export type Move = { at: number; len?: number; how?: "roll" | "drop" | "cut"; dir?: 1 | -1; /** slots that stay when the fixed words go */ keep?: string[] };
export type Place = { at: number; len?: number; x?: number; y?: number; size?: number; align?: "l" | "c" | "r"; v?: string; curve?: Curve };
export type Sentence = {
  id: string; text: string; x: number; y: number; size: number; align?: "l" | "c" | "r"; v?: string; leading?: number; face?: string; track?: number;
  ink?: string; slot?: string; plate?: string; in?: Move; out?: Move; place?: Place[]; slots?: Record<string, Fill[]>;
  /** Which slot has the accent. Without it: the last one in the text. "" for none. */ accent?: { at: number; slot: string; len?: number }[];
  /** Not checked: runs off the frame on purpose, from frame to frame. */ set?: [number, number][];
};
export type Flood = { at: number; len?: number; from: string; ink: string; out?: { at: number; len?: number } };
export type Back = { at: number; len: number; to: number };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: { ground: string; ink: string; slot: string; pale: string; face: string; track?: number };
  sentences: Sentence[]; floods?: Flood[]; back?: Back[]; rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[]; sounds?: Sound[]; clicks?: number | false; fx_db?: number; bed_db?: number;
};
export const LEN: Record<How, number> = { roll: 12, lift: 16, push: 12, drop: 9, wheel: 12, keep: 10, refuse: 22, add: 12, empty: 9, size: 16, cut: 1 };

// ---- the text of a sentence
type Part = { fixed: string } | { slot: string };
export type Row = Part[];
const parsed = new Map<string, { rows: Row[]; first: Record<string, string> }>();
export const parse = (text: string) => {
  const had = parsed.get(text); if (had) return had;
  const first: Record<string, string> = {}, rows: Row[] = [[]];
  for (const m of text.matchAll(/\{([a-z0-9_]+)(?::([^}]*))?\}|\n|[^{\n]+/gi)) {
    if (m[0] === "\n") rows.push([]);
    else if (m[1]) { first[m[1]] = m[2] ?? ""; rows[rows.length - 1]!.push({ slot: m[1] }); }
    else rows[rows.length - 1]!.push({ fixed: m[0] });
  }
  const r = { rows, first }; parsed.set(text, r); return r;
};

// ---- what stands in the slots after every event
/** One line in a slot. */
export type Item = { id: string; text: string; size?: number; fit?: number; ink?: string; gap?: number; line?: boolean; /** never wider than this, px */ max?: number };
type Contents = Record<string, Item[]>;
type Ev = { at: number; len: number; curve: (f: number, at: number, len?: number) => number; slots: Contents; pose: Pose };
type Pose = { x: number; y: number; size: number; align: "l" | "c" | "r"; v: string };
const items = (id: string, f: Fill): Item[] => (f.word ?? "").split("\n").filter(Boolean).map((text, i) => ({ id: `${id}.${i}`, text, size: f.size, fit: f.fit, ink: f.ink }));
const settle = (f: number, at: number, len = 12) => soft(f, at, len);

// ---- layout: where everything stands when nothing moves
export type Spot = { x: number; y: number; size: number };
export type Lay = { spots: Map<string, Spot>; rows: number };
const rowsGap = (prev: number, next: number, lead: number) => lead * (0.27 * prev + 0.73 * next);
const inkOf = (s: Sentence, film: Film) => ({ face: s.face ?? film.look.face, track: s.track ?? film.look.track ?? -0.02 });
export const sizeOf = (i: Item, pose: { size: number }, face: string, track: number, tail = "") => { const v = i.fit ? fitSize(i.text + tail, i.fit, face, track) : pose.size * (i.size ?? 1); return i.max ? Math.min(v, fitSize(i.text + tail, i.max, face, track)) : v; };
/** The signs that hang on a slot without a space, as the full stop does. */
const tailOf = (s: Sentence, k: string) => { for (const row of parse(s.text).rows) { const n = row.findIndex((p) => "slot" in p && p.slot === k), q = n < 0 ? undefined : row[n + 1]; if (q && "fixed" in q) return q.fixed.match(/^[^\s\p{L}]+/u)?.[0] ?? ""; } return ""; };
const PAD = 0.13, WIDE = 930;
const layout = (film: Film, s: Sentence, c: Contents, pose: Pose): Lay => {
  const { rows } = parse(s.text), { face, track } = inkOf(s, film), lead = s.leading ?? 1, space = faceOf(face).space / faceOf(face).upm + track;
  type Bit = { key: string; w: number; size: number; item?: string; text?: string }; const out: Bit[][] = [];
  // kerning also where a slot and a fixed sign meet
  const kern = (line: Bit[], t: string, size: number) => { const a = line[line.length - 1]?.text?.slice(-1), v = a && t ? faceOf(face).kern[a + t[0]] : 0; if (v) line.push({ key: "", w: (v / faceOf(face).upm) * size, size }); };
  rows.forEach((row, r) => {
    const open = row.some((p) => "fixed" in p ? /[\p{L}\p{N}]/u.test(p.fixed) : c[p.slot]!.length > 0);
    let line: Bit[] = open || !out.length ? [] : out.pop()!; const size0 = !open && line.length ? line[line.length - 1]!.size : undefined; out.push(line);
    row.forEach((p, n) => {
      const key = `${r}.${n}`;
      if ("fixed" in p) {
        const prev = row[n - 1], next = row[n + 1]; let t = p.fixed; const empty = (q?: Part) => !!q && "slot" in q && !c[q.slot]!.length;
        const bare = t.trimEnd(), tail = t.length - bare.length, start = t.trimStart(), lead0 = t.length - start.length, size = size0 ?? (prev && "slot" in prev && c[prev.slot]!.length && !/[\p{L}]/u.test(t) ? line[line.length - 1]!.size : pose.size);
        t = bare.trimStart();
        if (lead0 && !(empty(prev) && !row.slice(0, n - 1).length) && line.length) line.push({ key: "", w: space * size * lead0, size });
        kern(line, t, size); line.push({ key, w: setWord(t, face, track).w * size, size, text: t });
        if (tail && !(empty(next) && n + 2 >= row.length) && !(empty(next) && /^ /.test((row[n + 2] as { fixed?: string })?.fixed ?? ""))) line.push({ key: "", w: space * size * tail, size });
      } else c[p.slot]!.forEach((i, k) => {
        if (k) out.push((line = []));
        const size = i.gap !== undefined ? pose.size : sizeOf(i, pose, face, track, k === c[p.slot]!.length - 1 ? tailOf(s, p.slot) : ""), pad = s.plate ? PAD * size : 0;
        if (pad) line.push({ key: "", w: pad, size });
        kern(line, i.text, size); line.push({ key: i.id, w: i.gap ?? setWord(i.text, face, track).w * size, size, item: p.slot, text: i.text }); if (pad) line.push({ key: "", w: pad, size });
      });
    });
  });
  const cap = faceOf(face).cap / faceOf(face).upm, spots = new Map<string, Spot>(); let y = 0, prev = 0; const ys: number[] = [], big = out.map((l) => Math.max(1, ...l.filter((b) => b.key).map((b) => b.size)));
  out.forEach((_, i) => { if (i) y += rowsGap(prev, big[i]!, lead); prev = big[i]!; ys.push(y); });
  const dy = pose.v === "mid" ? pose.y - (y - cap * big[0]!) / 2 : pose.v === "end" ? pose.y - y : pose.y;
  out.forEach((line, i) => {
    const w = line.reduce((a, b) => a + b.w, 0); let x = pose.align === "l" ? pose.x : pose.align === "c" ? pose.x - w / 2 : pose.x - w;
    for (const b of line) { if (b.key) spots.set(b.key, { x, y: ys[i]! + dy, size: b.size }); x += b.w; }
  });
  if (pose.v.startsWith("slot:")) {
    const i = c[pose.v.slice(5)]?.[0], q = i && spots.get(i.id);
    if (q) { const w = (i!.gap ?? setWord(i!.text, face, track).w * q.size), ax = pose.align === "l" ? q.x : pose.align === "c" ? q.x + w / 2 : q.x + w, sx = pose.x - ax, sy = pose.y - q.y; for (const [k, v] of spots) spots.set(k, { ...v, x: v.x + sx, y: v.y + sy }); }
  }
  return { spots, rows: out.length };
};

// ---- time: the film can run back
export const timeOf = (film: Film, f: number) => {
  const gone: [number, number][] = []; let g = f;
  for (const b of film.back ?? []) {
    if (f < b.at) break;
    if (f < b.at + b.len) { const t = lin(f, b.at, b.at + b.len); g = mix(b.at - 1, b.to, t < 0.5 ? 2.2 * t * t : 1 - (1 - t) ** 1.7 * 1.46); break; }
    gone.push([b.to, b.at]);
  }
  return { g, alive: (at: number) => !gone.some(([a, b]) => at > a && at < b) };
};

// ---- one sentence at one frame
/** One letter on its way to the canvas. `clip` x0 y0 x1 y1 in px; `sy` squeezes it round `cy`. */
export type Ink = { g: Glyph; x: number; y: number; size: number; ink: string; clip?: [number, number, number, number]; sy?: number; who: string; still: boolean };
export type Plate = { x: number; y: number; w: number; h: number; ink: string };
export type Live = { id: string; inks: Ink[]; plates: Plate[]; stop?: { x: number; y: number; r: number; g: Glyph; size: number }; slots: Record<string, { x: number; y: number; w: number; h: number; text: string }>; says: string; moving: boolean };

const common = (a: string, b: string) => { let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++; return { p, s }; };
type Plan = { evs: Ev[]; fills: { slot: string; n: number; f: Fill; old: Item[]; now: Item[]; stops?: { at: number; len: number; to: number }[]; from?: number }[] };

const planOf = (film: Film, s: Sentence, alive: (at: number) => boolean): Plan => {
  const { first } = parse(s.text), c: Contents = {}, pose: Pose = { x: s.x, y: s.y, size: s.size, align: s.align ?? "l", v: s.v ?? "top" }, evs: Ev[] = [], fills: Plan["fills"] = [];
  for (const [k, w] of Object.entries(first)) c[k] = w ? items(`${k}:0`, { at: 0, how: "cut", word: w }) : [];
  evs.push({ at: -1e6, len: 1, curve: CURVES.cut, slots: { ...c }, pose: { ...pose } });
  type Any = { at: number; do: () => void }; const list: Any[] = [];
  for (const [k, fs] of Object.entries(s.slots ?? {})) fs.forEach((f, n) => {
    if (!alive(f.at)) return;
    const len = f.len ?? LEN[f.how], id = `${k}:${n + 1}`;
    list.push({ at: f.at, do: () => {
      const old = c[k]!, push = (at: number, l: number, now: Item[], curve = settle) => { c[k] = now; evs.push({ at, len: l, curve, slots: { ...c }, pose: { ...pose } }); };
      if (f.how === "refuse") { fills.push({ slot: k, n, f, old, now: old }); return; }
      if (f.how === "wheel") {
        const from = f.start ?? f.list!.indexOf(old[0]?.text ?? ""), stops = f.stops!.map(([at, to, l]) => ({ at, to, len: l ?? 12 }));
        fills.push({ slot: k, n, f, old, now: old, stops, from });
        return;
      }
      const now = f.how === "empty" ? (f.gap ? [{ id: `${id}.g`, text: "", gap: f.gap, line: f.line }] : []) : f.how === "size" ? old.map((i) => ({ ...i, size: f.size, fit: f.fit })) : f.how === "add" ? [...old, ...items(id, f)] : items(id, f);
      fills.push({ slot: k, n, f, old, now });
      const at = f.how === "lift" ? f.at + len * 0.35 : f.at; push(at, f.how === "lift" ? len * 0.65 : len, now, f.how === "size" || f.how === "empty" ? CURVES.glide : f.how === "cut" || f.how === "push" ? CURVES.cut : settle);
    } });
    if (f.how === "wheel") f.stops!.forEach(([at, to, l], i) => list.push({ at, do: () => { const now = [{ id: `${id}.${i}`, text: f.list![to]!, size: f.size, fit: f.fit, ink: f.ink, max: WIDE }]; c[k] = now; evs.push({ at, len: l ?? 12, curve: CURVES.hand, slots: { ...c }, pose: { ...pose } }); const q = fills.find((x) => x.slot === k && x.n === n); if (q) q.now = now; } }));
  });
  for (const p of s.place ?? []) if (alive(p.at)) list.push({ at: p.at, do: () => { for (const k of ["x", "y", "size", "align", "v"] as const) if (p[k] !== undefined) (pose as Record<string, unknown>)[k] = p[k]; evs.push({ at: p.at, len: p.len ?? 22, curve: CURVES[p.curve ?? "glide"], slots: { ...c }, pose: { ...pose } }); } });
  for (const e of list.map((e, i) => ({ ...e, i })).sort((a, b) => a.at - b.at || a.i - b.i)) e.do();
  // what happens on one frame is one change: the steps between would pull the words through places where they never stand
  for (let i = evs.length - 2; i > 0; i--) if (evs[i]!.at === evs[i + 1]!.at) { evs[i + 1]!.len = Math.max(evs[i]!.len, evs[i + 1]!.len); evs.splice(i, 1); }
  return { evs, fills };
};
const plans = new WeakMap<Film, Map<string, { plan: Plan; lays: Lay[] }>>();
const planned = (film: Film, s: Sentence, alive: (at: number) => boolean, tag: string) => {
  let m = plans.get(film); if (!m) plans.set(film, (m = new Map())); const k = `${s.id}|${tag}`; let p = m.get(k);
  if (!p) { const plan = planOf(film, s, alive); m.set(k, (p = { plan, lays: plan.evs.map((e) => layout(film, s, e.slots, e.pose)) })); } return p;
};

export const sentenceAt = (film: Film, s: Sentence, f0: number): Live | undefined => {
  const { g: f, alive } = timeOf(film, f0), tag = (film.back ?? []).map((b) => (f0 >= b.at + b.len ? 1 : 0)).join("");
  const enter = s.in, exit = s.out && alive(s.out.at) ? s.out : undefined; if (enter && (f < enter.at || !alive(enter.at))) return;
  const exitLen = exit?.len ?? 9, over = exit && f >= exit.at + exitLen + 6; if (over && !exit.keep?.length) return;
  const { plan, lays } = planned(film, s, alive, tag), { face, track } = inkOf(s, film), F = faceOf(face), U = F.upm, asc = Math.max(F.asc, F.cap) / U + 0.045, desc = F.desc / U + 0.045;
  // where everything stands: every event pulls it from where it is to where it will rest, so nothing can jump
  let moving = false; const live = new Set<string>(); let cur: Contents = plan.evs[0]!.slots; for (const e of plan.evs) if (f >= e.at) cur = e.slots;
  const order0 = (c: Contents) => parse(s.text).rows.flatMap((w, r) => w.flatMap((q, n) => ("fixed" in q ? (/[\p{L}]/u.test(q.fixed) ? [`${r}.${n}`] : []) : c[q.slot]!.map((i) => i.id))));
  // a word goes with the first word that stays: both move and change their size as one
  const along_ = (p: Spot, A: Map<string, Spot>, B: Map<string, Spot>, keys: string[], not = ""): Spot => { const k = keys.find((q) => q !== not && A.has(q) && B.has(q)); if (!k) return p; const a = A.get(k)!, b = B.get(k)!, z = b.size / a.size; return { x: b.x + (p.x - a.x) * z, y: b.y + (p.y - a.y) * z, size: p.size * z }; };
  const where = (g: number, mark = false) => {
    const pos = new Map<string, Spot>();
    plan.evs.forEach((e, i) => {
      if (g < e.at) return; const t = i ? clamp(e.curve(g, e.at, e.len)) : 1; if (t < 1 && mark) moving = true; const was = new Map(pos);
      for (const [k, q] of lays[i]!.spots) { const p = was.get(k) ?? (i ? along_(q, lays[i]!.spots, was, order0(e.slots), k) : q); pos.set(k, { x: mix(p.x, q.x, t), y: mix(p.y, q.y, t), size: mix(p.size, q.size, t) }); }
    });
    return pos;
  }, pos = where(f, true);
  const ride = (p: Spot, at: number): Spot => along_(p, where(at - 0.01), pos, order0(cur));
  // words that have left keep the place they left from
  for (const l of Object.values(cur)) for (const i of l) live.add(i.id);
  // a heavy word gives the line a knock, a refused one pushes it
  let kx = 0, ky = 0; const shove: Record<string, [number, number]> = {};
  const refuseAt = (q: Fill) => { const L = q.len ?? LEN.refuse, a = q.at, in_ = Math.round(L * 0.4), h = q.hold ?? 2; return { a, hit: a + in_, off: a + in_ + h, end: a + L + h }; };
  for (const q of plan.fills) {
    if (q.f.how === "drop") { const hit = q.f.at + (q.f.len ?? LEN.drop) * 0.72, t = f - hit; if (t >= 0 && t < 14) ky += s.size * 0.045 * Math.exp(-t / 2.6) * Math.cos(t * 0.62); }
    if (q.f.how === "refuse") { const r = refuseAt(q.f); if (f >= r.a && f < r.end) moving = true; const t = f - r.hit, v = t < 0 ? 0 : f < r.off ? soft(f, r.hit - 1, 4) : Math.exp(-(f - r.off) / 2.4) * Math.cos((f - r.off) * 0.6), p = (pos.get((cur[q.slot] ?? [])[0]?.id ?? "")?.size ?? s.size) * 0.075 * v; if (t >= 0 && f < r.off + 16) shove[q.slot] = q.f.from === "right" ? [-p, 0] : q.f.from === "left" ? [p, 0] : [0, -p]; }
  }
  // what stands in the same line is pushed with it
  for (const line of parse(s.text).rows) { const hit = line.map((q) => ("slot" in q ? shove[q.slot] : undefined)).find(Boolean); if (hit) for (const q of line) if ("slot" in q) shove[q.slot] = hit; }
  const inks: Ink[] = [], plates: Plate[] = [], slots: Live["slots"] = {}, ink0 = s.ink ?? film.look.ink, acc0 = s.slot ?? film.look.slot;
  const names = parse(s.text).rows.flat().filter((p): p is { slot: string } => "slot" in p).map((p) => p.slot), accents = (s.accent ?? [{ at: -1e5, slot: names[names.length - 1] ?? "" }]).filter((a) => alive(a.at));
  const accent = (k: string) => { let v = 0; for (const a of accents) if (f >= a.at) v = mix(v, a.slot === k ? 1 : 0, lin(f, a.at, a.at + (a.len ?? 4))); return v; };
  const put = (text: string, p: Spot, ink: string, who: string, o: { dx?: (i: number) => number; dy?: (i: number) => number; sz?: (i: number) => number; clip?: [number, number]; still?: boolean; sx?: number } = {}) => {
    const row: [number, number, number, number] | undefined = o.clip ? [-4000, o.clip[0], 4000, o.clip[1]] : undefined;
    setWord(text, face, track).glyphs.forEach((g, i) => inks.push({ g, x: p.x + g.x * p.size + (o.dx?.(i) ?? 0), y: p.y + (o.dy?.(i) ?? 0), size: p.size * (o.sz?.(i) ?? 1), ink, clip: row, who, still: o.still ?? true }));
  };
  // what falls in comes as one block and pushes out what stands there as one block
  const blockOf = (now: Item[], p: Spot) => { const q = now.map((i) => pos.get(i.id)).filter((v): v is Spot => !!v), a = q.length ? q : [p], y0 = Math.min(...a.map((v) => v.y - asc * v.size)), y1 = Math.max(...a.map((v) => v.y + desc * v.size)); return { y0, y1, h: y1 - y0 }; };
  const row = (p: Spot): [number, number] => [p.y - asc * p.size, p.y + desc * p.size], high = (p: Spot) => (asc + desc) * p.size;
  // in and out of the fixed words: one after another, each out of its own line
  let order = 0; const wholeIn = (p: Spot, n: number) => { let y = 0, hit = false; if (enter && f < enter.at + (enter.len ?? 12) + n * 2 + 2) { const t = enter.how === "cut" ? 1 : soft(f, enter.at + n * 2, enter.len ?? 12); y += (enter.dir ?? 1) * (1 - t) * high(p); hit = t < 1; } if (exit && f >= exit.at) { const t = exit.how === "cut" ? 1 : leave(f, exit.at + n, exitLen); y -= (exit.dir ?? 1) * t * high(p); hit = true; } return { y, hit }; };
  const gone = (k?: string) => !!over && !(k && exit?.keep?.includes(k));
  let stop: Live["stop"], says = "";
  parse(s.text).rows.forEach((line, r) => { says += " "; line.forEach((p, n) => {
    if ("fixed" in p) {
      const q = pos.get(`${r}.${n}`); if (!q || gone()) return; says += p.fixed;
      const w = wholeIn(q, order++); if (w.hit) moving = true; const pr = line[n - 1], sh: [number, number] = (pr && "slot" in pr && shove[pr.slot]) || [0, 0], text = p.fixed.trim(), pushed = pr && "slot" in pr ? plan.fills.find((z) => z.slot === pr.slot && z.f.how === "push" && f >= z.f.at && f < z.f.at + (z.f.len ?? LEN.push)) : undefined, along = pushed && pos.get(pushed.now[0]?.id ?? "") ? -(pushed.f.dir ?? 1) * pushRun(pushed.f.dir ?? 1, setWord(pushed.now[0]!.text, face, track).w * pos.get(pushed.now[0]!.id)!.size, pos.get(pushed.now[0]!.id)!) * (1 - soft(f, pushed.f.at, pushed.f.len ?? LEN.push)) : 0, at = { ...q, x: q.x + kx + along + sh[0], y: q.y + ky + sh[1] };
      put(text, at, ink0, "fixed", { dy: () => w.y, clip: w.hit ? row(at) : undefined });
      const word = setWord(text, face, track), last = word.glyphs.find((g) => g.c === "."); if (last) stop = { x: at.x + ((last.box[0] + last.box[2]) / 2) * at.size, y: at.y + ((last.box[1] + last.box[3]) / 2) * at.size, r: ((last.box[2] - last.box[0]) / 2) * at.size, g: last, size: at.size };
      return;
    }
    const k = p.slot; if (gone(k)) return; const a = accent(k), colour = (i: Item) => i.ink ?? tint(ink0, acc0, a), sh = shove[k] ?? [0, 0], keep = exit?.keep?.includes(k), w0 = (q: Spot) => (keep && f >= (exit?.at ?? 1e9) ? { y: 0, hit: false } : wholeIn(q, order)); order++;
    const mine = plan.fills.filter((q) => q.slot === k), wheel = mine.find((q) => q.f.how === "wheel" && f >= q.f.at && f < (q.f.close ?? q.stops!.at(-1)!.at + q.stops!.at(-1)!.len + 4) + 8);
    const arriving = new Map<string, { q: (typeof mine)[number]; i: number }>(), leaving: { q: (typeof mine)[number]; item: Item }[] = [];
    for (const q of mine) { if (f < q.f.at || q.f.how === "wheel" || q.f.how === "refuse" || q.f.how === "size") continue; const L = q.f.len ?? LEN[q.f.how], long = L + 16 + (q.f.step ?? 0.5) * 20 + (q.f.mark ?? 0); const had = new Set(q.old.map((i) => i.id)); if (f < q.f.at + long) { q.now.forEach((i, n) => { if (!had.has(i.id)) arriving.set(i.id, { q, i: n }); }); const now = new Set(q.now.map((i) => i.id)); for (const i of q.old) if (!now.has(i.id)) leaving.push({ q, item: i }); } }
    const clash = (q: (typeof mine)[number]) => mine.some((o) => o !== q && o.f.at > q.f.at && f >= o.f.at && o.f.how !== "refuse" && o.f.how !== "size" && o.f.how !== "add");
    if (!wheel) for (const { q, item } of leaving) {
      const at = pos.get(item.id); if (!at || item.gap !== undefined || clash(q) || f >= q.f.at + leaveLen(q.f, item.text.length)) continue;
      const L = q.f.len ?? LEN[q.f.how], st = q.f.step ?? 0.5, d = q.f.dir ?? 1, H = high(at), went = ride(at, q.f.at), base = { ...went, y: went.y + ky }; let off = true;
      const text = item.text + (q.f.how === "push" ? tailOf(s, k) : ""), go = (dy: (i: number) => number, clip: boolean, dx?: (i: number) => number, only?: (i: number) => boolean) => { const before = inks.length; put(text, base, colour(item), `${k}-`, { dy, dx, clip: clip ? row(base) : undefined, still: false }); const extra = [...text].length - [...item.text].length; if (extra > 0) inks.slice(-extra).forEach((g) => (g.ink = ink0)); if (only) { const mineInks = inks.splice(before); mineInks.forEach((x, i) => only(i) && inks.push(x)); } };
      if (q.f.how === "roll") go((i) => -d * soft(f, q.f.at + i * st, L) * H, true);
      else if (q.f.how === "lift") go((i) => -d * leave(f, q.f.at + i * st * 0.6, L * 0.4) * H, true);
      else if (q.f.how === "empty") go((i) => -d * leave(f, q.f.at + i * st * 0.6, L) * H, true);
      else if (q.f.how === "push") { const nw = Math.max(...q.now.map((i) => setWord(i.text, face, track).w * (lays.at(-1)!.spots.get(i.id)?.size ?? pos.get(i.id)?.size ?? at.size)), 0), run_ = pushRun(d, nw, pos.get(q.now[0]?.id ?? "") ?? at), t = soft(f, q.f.at, L); const gap = at.size * 0.5; const head = d > 0 ? (pos.get(q.now[0]?.id ?? "")?.x ?? at.x) + nw - run_ * (1 - t) + gap : 0; const throw_ = d * leave(f, q.f.at + L * 0.3, L * 0.7) * (d > 0 ? 1120 - at.x : at.x + setWord(text, face, track).w * at.size + 40); go(() => 0, false, () => throw_ + (d > 0 ? Math.max(0, head - at.x) : Math.min(0, (pos.get(q.now[0]?.id ?? "")?.x ?? at.x) + run_ * (1 - t) - gap - (at.x + setWord(text, face, track).w * at.size)))); }
      else if (q.f.how === "drop") { const n = L * 0.72, hit = q.f.at + n, B = blockOf(q.now, at), u = Math.max(0, f - hit); go(() => B.h * (fall(f, q.f.at, n) + (2.1 * u) / n + 0.02 * u * u), false); }
      else if (q.f.how === "keep") { const c = common(text, q.now[0]?.text ?? ""), N = [...text].filter((x) => x !== " ").length, sp = (i: number) => i; go((i) => -d * soft(f, q.f.at, L) * H, true, undefined, (i) => sp(i) >= c.p && sp(i) < N - c.s); }
      else off = false;
      if (off && !(q.f.how === "drop" && f > q.f.at + L)) moving = true;
    }
    const nowItems = wheel ? [] : cur[k] ?? [];
    nowItems.forEach((item, n) => {
      const at = pos.get(item.id)!; if (!at || leaving.some((l) => l.item.id === item.id && !clash(l.q))) return; const w = w0(at); if (w.hit) moving = true; const arr = arriving.get(item.id), base = { ...at, x: at.x + sh[0], y: at.y + ky + sh[1] };
      if (item.gap !== undefined) { if (s.plate) plates.push({ x: at.x - PAD * at.size, y: at.y - (F.cap / U) * at.size - PAD * 1.5 * at.size, w: item.gap + 2 * PAD * at.size, h: (F.cap / U) * at.size + 3 * PAD * at.size, ink: s.plate }); if (item.line) plates.push({ x: at.x, y: at.y + 0.06 * at.size, w: item.gap * (arr ? settle(f, arr.q.f.at, 9) : 1), h: Math.max(6, at.size * 0.07), ink: acc0 }); return; }
      if (n === 0) slots[k] = { x: at.x, y: at.y, w: setWord(item.text, face, track).w * at.size, h: high(at), text: nowItems.map((i) => i.text).join(" ") };
      if (!arr) { put(item.text, base, colour(item), k, { dy: () => w.y, clip: w.hit ? row(base) : undefined }); return; }
      const q = arr.q, L = q.f.len ?? LEN[q.f.how], st = q.f.step ?? 0.5, d = q.f.dir ?? 1, H = high(at), N = setWord(item.text, face, track).glyphs.length, t0 = q.f.at + (q.f.apart ? 0 : arr.i * 3); let sz: ((i: number) => number) | undefined, dx: ((i: number) => number) | undefined, dy: ((i: number) => number) | undefined, clip = true, done = f >= t0 + L + N * st;
      if (q.f.how === "roll" || q.f.how === "add") dy = (i) => (q.f.apart && arr.i % 2 ? -d : d) * (1 - soft(f, t0 + i * st, L)) * H;
      else if (q.f.how === "lift") dy = (i) => (q.f.apart && arr.i % 2 ? -d : d) * (1 - soft(f, t0 + L * 0.45 + i * st, L * 0.7)) * H;
      else if (q.f.how === "push") { const run_ = pushRun(d, setWord(item.text, face, track).w * at.size, at); dx = () => -d * run_ * (1 - soft(f, t0, L)); clip = false; done = f >= t0 + L; }
      else if (q.f.how === "drop") { const B = blockOf(q.now, at); dy = () => -(1 - fall(f, q.f.at, L * 0.72)) * B.h; done = f >= q.f.at + L; if (!done) { put(item.text, base, colour(item), k, { dy, clip: [B.y0 + ky, B.y1 + ky], still: false }); moving = true; return; } }
      else if (q.f.how === "keep") { const o = q.old[0], ow = o && setWord(o.text, face, track), op = o && pos.get(o.id), c = common(o?.text.replace(/ /g, "") ?? "", item.text.replace(/ /g, "")), me = setWord(item.text, face, track), from = (i: number) => (i < c.p ? i : i >= N - c.s ? ow!.glyphs.length - (N - i) : -1); dx = (i) => { const j = from(i); if (j < 0 || !op) return 0; return (1 - soft(f, t0, L)) * (op.x + ow!.glyphs[j]!.x * op.size - (at.x + me.glyphs[i]!.x * at.size)); }; sz = (i) => (from(i) >= 0 && op ? mix(op.size / at.size, 1, soft(f, t0, L)) : 1); dy = (i) => (from(i) >= 0 ? (op ? (1 - soft(f, t0, L)) * (op.y - at.y) : 0) : d * (1 - soft(f, t0 + 1, L)) * H); }
      else done = true;
      if (!done) moving = true; const begin = inks.length; put(item.text, base, colour(item), k, { dx, dy, sz, clip: clip && !done ? row(base) : undefined, still: done });
      const m = q.f.how === "keep" ? q.f.mark ?? 0 : 0; if (m && f < q.f.at + m + 10) { const c = common(q.old[0]?.text.replace(/ /g, "") ?? "", item.text.replace(/ /g, "")); inks.slice(begin).forEach((g, i) => { if (i >= c.p && i < N - c.s) g.ink = tint(acc0, colour(item), lin(f, q.f.at + m, q.f.at + m + 10)); }); }
    });
    if (wheel) {
      const q = wheel, fl = q.f, list = fl.list!, sizes = { size: fl.size, fit: undefined }, poseSize = pos.get(`${r}.0`)?.size ?? s.size, size = (fl.fit ? fitSize(list[q.stops!.at(-1)!.to]! + tailOf(s, k), fl.fit, face, track) : poseNow(plan, f).size * (sizes.size ?? 1)) || poseSize, pitch = size * 1.06;
      let v = q.from!; for (const z of q.stops!) if (f >= z.at) v = mix(v, z.to, (z.len <= 6 ? soft : hand)(f, z.at, z.len));
      const close = fl.close ?? q.stops!.at(-1)!.at + q.stops!.at(-1)!.len + 4, o = soft(f, fl.at, 9) * (1 - soft(f, close, 8)), up = fl.above ?? 0, dn = fl.below ?? 2, last = plan.evs.filter((e) => e.slots[k]?.length && lays[plan.evs.indexOf(e)]!.spots.has(e.slots[k]![0]!.id)).find((e) => e.slots[k]![0]!.id.startsWith(`${k}:${q.n + 1}.`)) , ref = (last && lays[plan.evs.indexOf(last)]!.spots.get(last.slots[k]![0]!.id)) ?? pos.get(q.old[0]?.id ?? "") ?? { x: s.x, y: s.y, size };
      const y = ref.y + ky, top = y - asc * size - o * up * pitch, bottom = y + desc * size + o * dn * pitch, R = pitch * Math.max(up, dn, 1) * 1.35, al = poseNow(plan, f).align; moving = moving || f < close + 8;
      list.forEach((t, j) => {
        const d = (j - v) * pitch; if (Math.abs(d) > R * 1.5) return; const th = d / R, yy = R * Math.sin(th), sy = Math.cos(th), near = clamp(1 - Math.abs(j - v) * 1.15); if (yy < -(up + 1) * pitch || yy > (dn + 1) * pitch || sy < 0.1) return;
        const wd = setWord(t, face, track), sz = Math.min(size, fitSize(t + tailOf(s, k), WIDE, face, track)), x = al === "l" ? ref.x : al === "c" ? (pos.get(cur[k]?.[0]?.id ?? "") ? s0x(plan, f) : ref.x) - (wd.w * sz) / 2 : s0x(plan, f) - wd.w * sz;
        for (const g of wd.glyphs) inks.push({ g, x: x + g.x * sz, y: y + yy, size: sz, sy, ink: tint(film.look.pale, fl.ink ?? tint(ink0, acc0, a), near), clip: [-4000, top, 4000, bottom], who: near > 0.99 ? k : `${k}~`, still: near > 0.99 });
      });
      const c0 = cur[k]?.[0]; if (c0) { const at = pos.get(c0.id); if (at) slots[k] = { x: at.x, y: at.y, w: setWord(c0.text, face, track).w * at.size, h: high(at), text: c0.text }; }
    }
    for (const q of mine) if (q.f.how === "refuse") {
      const z = refuseAt(q.f); if (f < z.a || f >= z.end) continue;
      const held = cur[k] ?? [], first = held[0] && pos.get(held[0].id), lastItem = held.at(-1), at = first ?? emptySpot(plan, lays, pos, line, r, n) ?? { x: s.x, y: s.y, size: s.size }, size = q.f.fit ? fitSize(q.f.word!, q.f.fit, face, track) : at.size * (q.f.size ?? 1), wd = setWord(q.f.word!, face, track), dep = q.f.depth ?? 0.5, side = q.f.from ?? "below";
      const top = -Math.min(...wd.glyphs.map((g) => g.box[1])), low = (t: string) => Math.max(...setWord(t, face, track).glyphs.map((g) => g.box[3]), 0), la = lastItem ? pos.get(lastItem.id)! : at, rest = held.length ? { x: side === "right" ? la.x + setWord(lastItem!.text, face, track).w * la.size + 0.34 * at.size : side === "left" ? at.x - wd.w * size - 0.1 * at.size : at.x, y: side === "below" ? la.y + low(lastItem!.text) * la.size + top * size + 0.06 * at.size : la.y } : { x: side === "below" ? at.x : at.x + (1 - dep) * (side === "right" ? 1 : -1) * wd.w * size, y: side === "below" ? at.y + (1 - dep) * size : at.y };
      const far = side === "below" ? 1960 + asc * size - rest.y : side === "right" ? 1120 - rest.x : -(rest.x + wd.w * size + 40), t = f < z.hit ? soft(f, z.a, z.hit - z.a) : f < z.off ? 1 : 1 - fall(f, z.off, z.end - z.off), give = (shove[k] ?? [0, 0]);
      put(q.f.word!, { x: rest.x + (side === "below" ? 0 : (1 - t) * far) + (f < z.off ? give[0] : 0), y: rest.y + (side === "below" ? (1 - t) * far : 0) + (f < z.off ? give[1] : 0), size }, q.f.ink ?? s.plate ?? acc0, `${k}!`, { still: false });
    }
    if (s.plate && slots[k] && a > 0.5) { const b = slots[k]!, m = PAD * (pos.get((cur[k] ?? [])[0]?.id ?? "")?.size ?? s.size), pid = (cur[k] ?? [])[0]?.id ?? "", sp = pos.get(pid)!, capH = (F.cap / U) * sp.size; const e = mine.filter((q) => f >= q.f.at && q.f.how !== "refuse").at(-1), ow = e && e.old[0] && !wheel ? e.old[0].gap ?? setWord(e.old[0].text, face, track).w * (pos.get(e.old[0].id)?.size ?? sp.size) : b.w, t = e ? settle(f, e.f.at, e.f.len ?? LEN[e.f.how]) : 1; plates.push({ x: b.x - m, y: sp.y - capH - m * 1.5, w: mix(ow, b.w, t) + 2 * m, h: capH + m * 3, ink: s.plate }); }
    says += (cur[k] ?? []).map((i) => i.text).join(" ");
  }); });
  return { id: s.id, inks, plates, stop, slots, says: says.replace(/\s+/g, " ").replace(/ ([.,!?])/g, "$1").trim(), moving };
};
/** Frames until a word has left its slot. */
const leaveLen = (q: Fill, letters: number) => { const L = q.len ?? LEN[q.how], st = (q.step ?? 0.5) * letters; return q.how === "drop" ? L * 0.72 + 22 : q.how === "cut" || q.how === "add" || q.how === "size" ? 0 : q.how === "push" ? L : q.how === "lift" ? L * 0.4 + st * 0.6 : L + st; };
const pushRun = (d: number, w: number, at: Spot) => (d > 0 ? at.x + w + at.size * 0.3 + 40 : 1120 - at.x);
const poseNow = (p: Plan, f: number) => { let q = p.evs[0]!.pose; for (const e of p.evs) if (f >= e.at) q = e.pose; return q; };
const s0x = (p: Plan, f: number) => { let x = p.evs[0]!.pose.x; for (const e of p.evs) if (f >= e.at) x = mix(x, e.pose.x, clamp(e.curve(f, e.at, e.len))); return x; };
// where a word would stand in an empty slot: the place of the first word that is ever in it
const emptySpot = (p: Plan, lays: Lay[], _: Map<string, Spot>, line: Row, r: number, n: number): Spot | undefined => { const k = (line[n] as { slot: string }).slot; for (let i = 0; i < lays.length; i++) { const it = p.evs[i]!.slots[k]?.[0]; const q = it && lays[i]!.spots.get(it.id); if (q && it!.gap === undefined) return q; } return undefined; };

// ---- the whole picture
export type FloodNow = { ink: string; full: boolean; stop?: NonNullable<Live["stop"]>; k?: number; rect?: [number, number, number, number]; at: number };
export type Picture = { ground: string; under: Live[]; floods: FloodNow[]; over: Live[] };
export const pictureAt = (film: Film, f0: number): Picture => {
  const { g: f, alive } = timeOf(film, f0), floods: FloodNow[] = []; let ground = film.look.ground, since = -1e9;
  for (const w of film.floods ?? []) {
    if (!alive(w.at) || f < w.at) continue; const len = w.len ?? 22, t = CURVES.hand(f, w.at, len) * (w.out && alive(w.out.at) ? 1 - CURVES.hand(f, w.out.at, w.out.len ?? 20) : 1); if (t <= 0) continue;
    if (t >= 1) { ground = w.ink; since = w.at; floods.length = 0; continue; }
    const [id, what] = w.from.split("."), s = film.sentences.find((q) => q.id === id)!; let live: Live | undefined; for (let b = 0; !live && b < 40; b++) live = sentenceAt(film, s, Math.min(f0, film.frames) - b);
    if (!live) continue;
    if (what === "stop") { if (!live.stop) continue; const r = Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([x, y]) => Math.hypot(x! - live!.stop!.x, y! - live!.stop!.y))); floods.push({ ink: w.ink, full: false, stop: live.stop, k: Math.exp(Math.log((r * 1.45) / live.stop.r) * t), at: w.at }); }
    else { const b = live.slots[what!]; if (!b) continue; const a = [b.x, b.y - b.h * 0.75, b.x + b.w, b.y + b.h * 0.25], z = [0, 0, 1080, 1920]; floods.push({ ink: w.ink, full: false, rect: a.map((v, i) => mix(v, z[i]!, t)) as [number, number, number, number], at: w.at }); }
  }
  const last = Math.max(since, ...floods.map((w) => w.at)), all = film.sentences.map((s) => ({ s, live: sentenceAt(film, s, f0) })).filter((q): q is { s: Sentence; live: Live } => !!q.live), above = (s: Sentence) => (s.in?.at ?? -1e9) >= last;
  return { ground, under: all.filter((q) => !above(q.s) && !(since > -1e9 && (q.s.in?.at ?? -1e9) < since)).map((q) => q.live), floods, over: all.filter((q) => above(q.s)).map((q) => q.live) };
};
/** Place of a slot on the screen: x, y (base line), w, h and what stands in it. `who` as "a.pick". */
export const slotBox = (film: Film, f: number, who: string) => { const [id, k] = who.split("."); return sentenceAt(film, film.sentences.find((s) => s.id === id)!, f)?.slots[k!]; };

// ---- helpers for a film file
/** A run of changes: `steps` are the frames each word stands. run(60, ["a", "b", "c"], brake(3, 4, 14)) */
export const run = (at: number, words: string[], steps: number[], more: Partial<Fill> = {}): Fill[] => { let f = at; return words.map((word, i) => { const n = steps[i] ?? steps[steps.length - 1]!, q: Fill = { at: f, word, how: n < 5 ? "cut" : "roll", len: Math.min(10, n), step: 0.2, ...more }; f += n; return q; }); };
/** n steps from a to b frames, slower and slower (or quicker, if b is smaller). */
export const brake = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => Math.round(mix(a, b, (i / Math.max(1, n - 1)) ** 1.6)));
/** The frame on which a change is seen to touch: for your own sounds. */
export const contact = (q: Fill) => { const L = q.len ?? LEN[q.how]; return Math.round(q.how === "drop" ? q.at + L * 0.72 : q.how === "refuse" ? q.at + Math.round(L * 0.4) : q.how === "lift" ? q.at + L * 0.55 : q.how === "push" ? q.at + L * 0.4 : q.how === "wheel" ? q.stops![0]![0] : q.at + 2); };
const VOICE: Record<How, [string, string, number]> = { roll: ["slip", "D4", -31], lift: ["slip", "D4", -31], push: ["drag", "D3", -29], drop: ["thud", "D3", -20], wheel: ["key", "A3", -26], keep: ["tick", "D4", -30], refuse: ["pat", "A3", -21], add: ["tap", "A3", -26], empty: ["lift", "D4", -28], size: ["air", "D3", -33], cut: ["tick", "D4", -30] };
/** The small sounds the changes make by themselves. */
export const soundsOf = (film: Film): Sound[] => {
  if (film.clicks === false) return []; const up = (film.clicks ?? 0) as number, out: Sound[] = [];
  for (const s of film.sentences) for (const fs of Object.values(s.slots ?? {})) for (const q of fs) { if (q.sound === false) continue; const [n, note, db] = VOICE[q.how], v = { s: q.sound?.s ?? n, note: q.sound?.note ?? note, db: (q.sound?.db ?? db) + up, len: 8 }; if (q.how === "wheel") { const st = q.stops!; let was = q.start ?? 0; st.forEach(([at, to, l = 12], i) => { const steps = Math.max(1, Math.abs(to - was)); for (let j = 1; j <= steps; j++) out.push({ ...v, f: Math.round(at + (l * (j - 0.5)) / steps), db: v.db + (i === st.length - 1 && j === steps ? 4 : 0) }); was = to; }); } else out.push({ ...v, f: contact(q) }); }
  for (const w of film.floods ?? []) out.push({ f: w.at, s: "air", note: "D2", len: w.len ?? 22, db: -25 + up });
  for (const b of film.back ?? []) { const old = out.filter((q) => q.f > b.to && q.f < b.at); for (const q of old) { let f = b.at; while (f < b.at + b.len && timeOf(film, f).g > q.f) f++; if (f < b.at + b.len) out.push({ ...q, f, s: q.s === "thud" ? "key" : "tick", db: -29 + up }); } }
  return out.filter((q) => q.f >= 0 && q.f < film.frames).sort((a, b) => a.f - b.f);
};

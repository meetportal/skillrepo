import { CURVES, Curve, clamp, glide, lin, mix, soft, tint } from "./ease";
import { Form, N, P2, blendForm, flat } from "./forms";
import { FACE_NAMES, Line, Placed, layout, startX } from "./type";

/** What tools/voice_data.py writes. */
export type Voice = { fps: number; per: number; frames: number; words: { t: string; f: number; to: number; line: number; who: string }[]; tracks: Record<string, { loud: number[]; low: number[]; mid: number[]; high: number[]; pitch: number[]; voiced: number[]; onsets: number[] }> };
export type Look = { ground: string; below?: string; ink: string; font?: string; wght?: number; track?: number; [name: string]: string | number | undefined };

/** Every value may be left out: only what is named changes, from the value it has at that moment. */
export type Key = {
  at: number;
  /** frames, default 18; the first key of a line has none */
  len?: number;
  curve?: Curve;
  form?: Form;
  /** px the voice moves the line, each way. 0 silent, 30 quiet, 90 speaking, 160 loud */
  amp?: number;
  /** 0 a line, 1 a row of upright bars */
  bars?: number;
  /** px the line gets thicker with the voice */
  swell?: number;
  /** thickness at rest */
  w?: number;
  /** extra solid px above and below the line; 1900 floods the frame */
  up?: number;
  down?: number;
  /** 1: up and down open like an eye round the mouth, 0: evenly along the line. For a flood go from 1 to 0 */
  lens?: number;
  /** 0..1 along the line: where the voice leaves it */
  mouth?: number;
  /** how far the voice carries before it dies, in px */
  reach?: number;
  /** px a frame at which the voice runs along the line, 13 normal; 26 so that a short shout fills the width */
  speed?: number;
  /** 1 as recorded, 2 to 3 slower and rounder, for a whisper or a yawn */
  calm?: number;
  /** wave length, 1 normal, 2 long and slow */
  wave?: number;
  /** 0..1, the drawn part of the line */
  from?: number;
  to?: number;
  /** name of a colour in look, or hex */
  color?: string;
  /** colour of the field under the line; "none" for no field */
  field?: string;
  /** 0..1 visibility of the line; use only to hide it while it lies under another */
  op?: number;
};
/** Another colour where it lies in the field under a line: `under: { line: "him", color: "pale" }`. The edge of the field cuts it, with the voice in it. */
export type Under = { line: string; color: string };
export type VoiceLineDef = {
  /** colour of the parts that dip into the field of another line */
  under?: Under;
  /** speaker in voice.json, default the first */
  who?: string;
  keys: Key[];
  /** 0..1, shifts the wave against another line on the same form, so that two voices braid */
  phase?: number;
  /** bends away from another line while that one speaks */
  gives?: { to: string; px: number }[];
  /** small authored push without the voice. x 0..1 along the line, `beats` pushes in `len` frames, `run` px it travels. Smooth as it is; a cricket: beats 2, wide 56, wave 54 */
  ripples?: { at: number; x: number; amp?: number; len?: number; beats?: number; wide?: number; wave?: number; run?: number }[];
  /** bars: distance and width */
  pitch?: number;
  bar?: number;
  /** bars grow both ways (default), only up from the line, or hang down from it */
  grow?: "both" | "up" | "down";
};
export type How = "bars" | "rise" | "inline" | "ride" | "along" | "spoken" | "cut";
export type Say = {
  say: string;
  x: number;
  /** baseline of the first line */
  y: number;
  size: number;
  align?: "c" | "l" | "r";
  /** line distance as a multiple of size */
  lead?: number;
  in: number;
  out: number;
  how?: How;
  /** the line it comes out of; default the first */
  line?: string;
  /** other lines that open for it too (bars, inline) */
  also?: string[];
  /** frames it takes to come; bars 14, others 10 */
  len?: number;
  /** "back" (default, not for along and cut): it sinks into its line, from above or below. "down": each row sinks behind its own baseline, for a text under a word in the line. "cut": it is simply gone */
  bye?: "back" | "down" | "cut";
  byeLen?: number;
  color?: string;
  wght?: number;
  track?: number;
  font?: string;
  pairs?: Record<string, number>;
  /** frame of each word, for spoken, rise and bars; `heard(voice, ...)` gives them */
  starts?: number[];
  /** ride: frames over which the letters calm down [from, length]; along: 0..1 place on the line, moved by `run` */
  calm?: [number, number];
  u?: number;
  run?: { at: number; len: number; u: number; curve?: Curve }[];
  /** px between line and baseline for ride and along, default 26 */
  off?: number;
  /** later places and sizes */
  moves?: { at: number; len?: number; x?: number; y?: number; size?: number; color?: string; curve?: Curve }[];
  /** 0 to 1: letters that stand on the line are lifted by a ripple that runs under them, not by the voice (rise, spoken, cut) */
  hop?: number;
  /** set piece: may be cut or tiny, not checked */
  set?: boolean;
  /** bars, inline: the line stays closed under the word */
  keep?: boolean;
  /** last frame a word of it is spoken, for the reading time */
  last?: number;
  /** what it stands on, for the contrast check, if not the ground */
  on?: string;
  /** two colours, changed at the edge of a line's field */
  under?: Under;
  /** the line may run through it on purpose */
  over?: boolean;
};
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number; syl?: string; who?: string };
export type Film = {
  id: string; frames: number; look: Look; voice?: Voice; lines: Record<string, VoiceLineDef>; says: Say[];
  /** [colour, frame] */
  grounds?: [string, number, number?][];
  rest_from: number; bed: Record<string, unknown>[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
};

/** Keys of a line that lies hidden on another form and leaves it at `at`: one becomes two. More keys may follow: `keys: [...splitOff(flat(850), 330, flat(530), { color: "her" }), { at: 390, amp: 80 }]`. */
export const splitOff = (on: Form, at: number, form: Form, rest: Omit<Key, "at" | "form" | "len" | "curve" | "op"> & { len?: number } = {}): Key[] => { const { len = 15, ...o } = rest; return [{ at: 0, form: on, ...o, op: 0 }, { at, op: 1, curve: "cut" }, { at, len, form }]; };

// ---------------------------------------------------------------- the voice
const FLAT0 = flat(900);
const seen = new WeakSet<object>();
/** What stands in the last frame stays there: it does not start to leave. */
export const ready = (film: Film) => { if (!seen.has(film)) { seen.add(film); for (const s of film.says) if (s.out >= film.frames) s.bye ??= "cut"; } return film; };
const START = { amp: 0, bars: 0, swell: 0, w: 10, up: 0, down: 0, lens: 0, mouth: 0.5, reach: 900, calm: 1, wave: 1, speed: 13, from: 0, to: 1, op: 1 };
const NUMS = Object.keys(START) as (keyof typeof START)[];
const KEYS = ["at", "len", "curve", "form", "color", "field", ...NUMS];
const near = (word: string, list: string[]) => { const score = (a: string) => [...a].filter((c) => word.includes(c)).length / Math.max(a.length, word.length); return [...list].sort((a, b) => score(b) - score(a))[0]; };
export const colorOf = (look: Look, c: string | undefined, or = "ink"): string => { const v = c ?? or; if (v.startsWith("#")) return v; const q = look[v]; if (typeof q !== "string") throw new Error(`no colour called "${v}" in look; there are ${Object.keys(look).filter((k) => String(look[k]).startsWith("#")).join(", ")}`); return q; };
export const whoOf = (film: Film, name: string) => { const l = film.lines[name]; if (!l) throw new Error(`no line called "${name}"; there are ${Object.keys(film.lines).join(", ")}`); return l.who ?? Object.keys(film.voice?.tracks ?? { a: 0 })[0]!; };

const smooth = new WeakMap<object, Map<string, Float64Array>>();
/** One band of the voice, 0..1, with a quick attack and a longer release so that it breathes. t in frames, also between them. */
export const hear = (voice: Voice | undefined, who: string, band: "loud" | "low" | "mid" | "high", t: number, calm = 1): number => {
  const track = voice?.tracks[who];
  if (!voice) return 0;
  if (!track) return 0; // tools/line_check.ts says so
  let m = smooth.get(track); if (!m) smooth.set(track, (m = new Map()));
  const read = (q: number) => {
    const key = `${band}${q}`; let v = m!.get(key);
    if (!v) {
      const src = track[band], up = 1 - Math.exp(-1 / (2.6 * q)), down = 1 - Math.exp(-1 / (9 * q)); v = new Float64Array(src.length);
      let e = 0; for (let i = 0; i < src.length; i++) { const x = src[i]! / 99; e += (x - e) * (x > e ? up : down); v[i] = e; }
      for (let i = 1; i < v.length - 1; i++) v[i] = (v[i - 1]! + v[i]! * 2 + v[i + 1]!) / 4;
      m!.set(key, v);
    }
    const s = t * voice.per, i = Math.floor(s); return i < 0 || i >= v.length - 1 ? 0 : mix(v[i]!, v[i + 1]!, s - i);
  };
  const lo = Math.max(1, Math.floor(calm)); return calm <= 1 ? read(1) : mix(read(lo), read(lo + 1), calm - lo);
};
/** Frame in which a word is said. `heard(voice, "nobody")`, the second time: `heard(voice, "domain", 2)`. */
export const heard = (voice: Voice, word: string, nth = 1): number => {
  const bare = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}']/gu, ""), hits = voice.words.filter((w) => bare(w.t) === bare(word));
  if (!hits[nth - 1]) throw new Error(`"${word}" (${nth}) is not said; the words are ${voice.words.map((w) => w.t).join(" ")}`);
  return hits[nth - 1]!.f;
};

// ---------------------------------------------------------------- a line at a frame
export type LineState = typeof START & { form: Form; color: string; field: string | null; fieldOp: number };
const stateCache = new WeakMap<object, Map<number, LineState>>();
export const stateOf = (film: Film, name: string, f: number): LineState => {
  const def = film.lines[name]; if (!def) { whoOf(film, name); throw 0; }
  let m = stateCache.get(def); if (!m) stateCache.set(def, (m = new Map()));
  const hit = m.get(f); if (hit) return hit;
  const s: LineState = { ...START, form: FLAT0, color: colorOf(film.look, "ink"), field: null, fieldOp: 0 };
  def.keys.forEach((k, i) => {
    for (const q of Object.keys(k)) if (!KEYS.includes(q)) throw new Error(`line "${name}", key at ${k.at}: there is no value "${q}"; did you mean "${near(q, KEYS)}"?`);
    if (i && f < k.at) return;
    const t = i === 0 ? 1 : CURVES[k.curve ?? "glide"](f + (k.curve === "cut" ? 0 : 1), k.at, k.len ?? 18);
    for (const q of NUMS) if (k[q] !== undefined) { if (typeof k[q] !== "number" || !Number.isFinite(k[q])) throw new Error(`line "${name}", key at ${k.at}: ${q} must be a number`); s[q] = mix(s[q], k[q]!, t); }
    if (k.form) { if (!k.form.pts) throw new Error(`line "${name}", key at ${k.at}: form must come from flat(), ring(), hill() ...`); s.form = blendForm(s.form, k.form, t); }
    if (k.color) s.color = tint(s.color, colorOf(film.look, k.color), t);
    if (k.field) { if (k.field === "none") s.fieldOp *= 1 - t; else { const c = colorOf(film.look, k.field); s.field = s.field && s.fieldOp > 0 ? tint(s.field, c, t) : c; s.fieldOp = mix(s.fieldOp, 1, t); } }
  });
  m.set(f, s); return s;
};
export type Point = { x: number; y: number; bx: number; by: number; nx: number; ny: number; s: number; h: number; push: number; rip: number };
export type Solved = LineState & { pts: Point[]; length: number };
const solveCache = new WeakMap<object, Map<number, Solved>>();
/** Where every point of a line is in frame f, with the voice in it. */
export const lineAt = (film: Film, name: string, f: number): Solved => {
  const def = film.lines[name] ?? (whoOf(film, name), null)!;
  let m = solveCache.get(def); if (!m) solveCache.set(def, (m = new Map()));
  const hit = m.get(f); if (hit) return hit;
  const s = stateOf(film, name, f), who = whoOf(film, name), p = s.form.pts, len = [0];
  for (let i = 1; i < N; i++) len.push(len[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]));
  const all = len[N - 1]!, mouth = s.mouth * all, SPEED = s.speed * Math.sqrt(s.wave), out: Point[] = [], tremble: number[] = [];
  const within = (q: P2) => q[0] > 0 && q[0] < 1080 && q[1] > 0 && q[1] < 1920;
  const pin0 = !s.form.closed && within(p[0]!), pin1 = !s.form.closed && within(p[N - 1]!);
  for (let i = 0; i < N; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(N - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    let d = Math.abs(len[i]! - mouth); if (s.form.closed) d = Math.min(d, all - d);
    const soft_ = Math.sqrt(d * d + 900) - 30, when = f - soft_ / SPEED, fade = Math.exp(-Math.pow(soft_ / s.reach, 2)) * (pin0 ? clamp(len[i]! / 90) : 1) * (pin1 ? clamp((all - len[i]!) / 90) : 1);
    // the two sides differ a little, or the wave would look like a mirror
    const side = len[i]! < mouth && !s.form.closed ? 1.16 : 1, k = (px: number) => (2 * Math.PI) * (soft_ / (px * side * s.wave * (s.speed / 13)) - (f * 13 * Math.sqrt(s.wave)) / (px * s.wave) + (def.phase ?? 0));
    let push = 0, h = 0, rip = 0;
    if (film.voice && (s.amp > 0.01 || s.swell > 0.01) && fade > 0.002) {
      const lo = hear(film.voice, who, "low", when, s.calm), mi = hear(film.voice, who, "mid", when, s.calm), hi = hear(film.voice, who, "high", when, s.calm), al = hear(film.voice, who, "loud", when, s.calm);
      push = s.amp * fade * (0.62 * lo * Math.sin(k(310)) + 0.42 * mi * Math.sin(k(167) + 1.1) + 0.16 * hi * Math.sin(k(96) + 2.3)) * (0.35 + 0.65 * al);
      h = al * fade;
    }
    for (const r of def.ripples ?? []) {
      const L = r.len ?? 18, t = (f - r.at) / L; if (t < 0 || t >= 1) continue;
      const c = r.x * all + (r.run ?? 0) * t, q = (len[i]! - c) / (r.wide ?? 74), beats = r.beats ?? 1;
      rip += (r.amp ?? 16) * Math.exp(-q * q) * Math.cos((2 * Math.PI * (len[i]! - c)) / (r.wave ?? 190)) * Math.pow(Math.sin(Math.PI * ((t * beats) % 1)), 1.5) * (r.run ? 1 - t * t : 1);
    }
    let bx = p[i]![0], by = p[i]![1]; tremble.push(rip);
    for (const g of def.gives ?? []) { const o = stateOf(film, g.to, f), e = hear(film.voice, whoOf(film, g.to), "loud", f, 6), op = o.form.pts[Math.round(o.mouth * (N - 1))]!; by += Math.sign(by - op[1] || 1) * g.px * e * Math.exp(-Math.pow((bx - op[0]) / 330, 2)); }
    out.push({ bx, by, x: bx, y: by, nx, ny, s: len[i]!, h, push, rip });
  }
  // a string cannot have corners: the push is rounded over some 24 px to each side
  const reach = Math.min(40, Math.floor((24 * Math.sqrt(s.wave)) / Math.max(1, all / (N - 1))));
  { const raw = out.map((q) => q.push), at = (i: number) => raw[s.form.closed ? (i + N - 1) % (N - 1) : clamp(i, 0, N - 1)]!; out.forEach((q, i) => { let v = 0, w = 0; for (let j = -reach; j <= reach; j++) { const k = reach + 1 - Math.abs(j); v += at(i + j) * k; w += k; } q.push = v / w + tremble[i]!; q.x = q.bx + q.nx * q.push * (1 - s.bars); q.y = q.by + q.ny * q.push * (1 - s.bars); }); }
  const r = { ...s, pts: out, length: all }; m.set(f, r); return r;
};
/** Height of a line above x, for lines that run left to right. */
export const yAt = (l: Solved, x: number): number => { const p = l.pts; let k = -1; for (let i = 1; i < p.length; i++) if ((p[i - 1]!.x - x) * (p[i]!.x - x) <= 0) { k = i; break; } if (k < 0) return Math.abs(p[0]!.x - x) < Math.abs(p[N - 1]!.x - x) ? p[0]!.y : p[N - 1]!.y; const a = p[k - 1]!, b = p[k]!; return mix(a.y, b.y, clamp((x - a.x) / (b.x - a.x || 1))); };

// ---------------------------------------------------------------- words
export type Glyph = Placed & { gx: number; gy: number; word: number };
export type Block = { x: number; y: number; size: number; color: string; lines: Line[]; glyphs: Glyph[]; box: [number, number, number, number]; words: number };
const blockCache = new WeakMap<object, Map<string, Block>>();
export const blockOf = (film: Film, s: Say, f: number): Block => {
  let { x, y, size } = s, color = colorOf(film.look, s.color);
  for (const m of s.moves ?? []) { const t = f < m.at ? 0 : CURVES[m.curve ?? "glide"](f + 1, m.at, m.len ?? 18); x = mix(x, m.x ?? x, t); y = mix(y, m.y ?? y, t); size = mix(size, m.size ?? size, t); if (m.color) color = tint(color, colorOf(film.look, m.color), t); }
  const key = [x, y, size, color].join(); let c = blockCache.get(s); if (!c) blockCache.set(s, (c = new Map())); const hit = c.get(key); if (hit) return hit;
  const font = s.font ?? film.look.font; if (font && !FACE_NAMES().includes(font)) throw new Error(`no typeface called "${font}"; there are ${FACE_NAMES().join(", ")}`);
  // set at its largest size and scaled, so that letters do not shiver while the size changes
  const base = Math.max(s.size, ...(s.moves ?? []).map((m) => m.size ?? 0)), k = size / base, style = { size: base, font, wght: s.wght ?? film.look.wght ?? 650, track: s.track ?? film.look.track ?? (base > 110 ? -0.03 : -0.015), pairs: s.pairs };
  const rows = s.say.split("\n"), lines = rows.map((r) => layout(r, style)); let word = 0;
  const glyphs = lines.flatMap((l, r) => { const left = x + (startX(l, 0, s.align ?? "c")) * k; let last = -1; const w0 = word; const g = l.glyphs.map((q) => { const w = rows[r]!.slice(0, q.i).split(/\s+/).filter(Boolean).length - (rows[r]![q.i - 1] && rows[r]![q.i - 1] !== " " ? 1 : 0); last = w; return { ...q, gx: left + q.x * k, gy: y + r * (s.lead ?? 1) * size, word: w0 + w }; }); word = w0 + last + 1; return g; });
  const box: Block["box"] = [Math.min(...glyphs.map((g) => g.gx + (g.x0 - g.x) * k)), Math.min(...glyphs.map((g) => g.gy + g.y0 * k)), Math.max(...glyphs.map((g) => g.gx + (g.x1 - g.x) * k)), Math.max(...glyphs.map((g) => g.gy + g.y1 * k))];
  const b: Block = { x, y, size, color, lines, glyphs, box, words: word }; (b as Block & { k: number }).k = k; c.set(key, b); return b;
};
/** Where each letter of an `along` text stands on its line: middle, turn. null: not on the line (yet). */
export const alongAt = (film: Film, s: Say, f: number, b: Block): ({ x: number; y: number; a: number } | null)[] => {
  const l = lineAt(film, lineOf(film, s), f), k = scaleOf(b), off = s.off ?? 26, from = b.glyphs[0]!.gx; let u = s.u ?? 0;
  for (const r of s.run ?? []) if (f >= r.at) u = mix(u, r.u, CURVES[r.curve ?? "glide"](f + 1, r.at, r.len));
  return b.glyphs.map((g) => { const at = u * l.length + (g.gx - from) + (g.adv * k) / 2; if (at < 0 || at > l.length) return null; let j = 1; while (j < N - 1 && l.pts[j]!.s < at) j++; const p0 = l.pts[j - 1]!, p1 = l.pts[j]!, t = clamp((at - p0.s) / (p1.s - p0.s || 1)), i0 = l.pts[Math.max(0, j - 6)]!, i1 = l.pts[Math.min(N - 1, j + 6)]!, a = Math.atan2(i1.by - i0.by, i1.bx - i0.bx); return { x: mix(p0.bx, p1.bx, t) + Math.sin(a) * (off + l.w / 2), y: mix(p0.by, p1.by, t) - Math.cos(a) * (off + l.w / 2), a }; });
};
export const scaleOf = (b: Block) => (b as Block & { k: number }).k;
export const lineOf = (film: Film, s: Say) => s.line ?? Object.keys(film.lines)[0]!;
const BACK: How[] = ["bars", "rise", "inline", "spoken", "ride"];
export const lenOf = (s: Say) => s.len ?? (s.how === "bars" ? 14 : 10);
export const byeOf = (s: Say) => (s.bye === "cut" || (!s.bye && !BACK.includes(s.how ?? "cut")) ? 0 : s.byeLen ?? (s.how === "bars" ? 9 : 7));
/** 0 not there, 1 whole, for one word of a say. Words with `starts` come one by one. */
export const hereAt = (s: Say, f: number, word = 0, lag = 0): number => {
  if (f < s.in || f >= s.out) return 0;
  const a = (s.starts?.[word] ?? s.in) + lag, n = lenOf(s), b = byeOf(s), come = s.how === "cut" || !s.how ? (f >= a ? 1 : 0) : s.how === "bars" ? glide(f + 1, a, n) : soft(f + 1, a, n), go = b ? Math.pow(lin(f + 1, s.out - b, s.out), 1.8) : 0;
  return come * (1 - go);
};
/** The first frame in which the whole say stands. */
export const wholeAt = (s: Say) => Math.max(s.in, ...(s.starts ?? [])) + (s.how === "cut" || !s.how ? 0 : Math.round(lenOf(s) * (s.how === "bars" ? 1.25 : 0.7)));
/** Openings of a line for the words that stand in it, as [x0, x1, y0, y1]. */
export const gapsOf = (film: Film, name: string, f: number): [number, number, number, number][] => film.says.flatMap((s) => {
  ready(film); if ((lineOf(film, s) !== name && !s.also?.includes(name)) || s.keep || !(s.how === "inline" || s.how === "bars") || f < s.in || f >= s.out) return [];
  const b = blockOf(film, s, f), [x0, , x1] = b.box, pad = b.size * 0.16, mid = (x0 + x1) / 2;
  const rows = s.how === "bars" ? Math.max(...b.glyphs.map((g) => hereAt(s, f, g.word))) : hereAt(s, f), t = s.how === "bars" ? 1 : rows, open = s.how === "bars" ? 2 + pad * rows : pad;
  if (t < 0.004) return [];
  return [[mix(mid, x0 - open, t), mix(mid, x1 + open, t), b.box[1] - b.size, b.box[3] + b.size] as [number, number, number, number]];
});
export const groundAt = (film: Film, f: number) => (film.grounds ?? [[film.look.ground, 0]]).reduce((c, [col, at, len = 0]) => (f < at ? c : len ? tint(c, colorOf(film.look, col), glide(f + 1, at, len)) : colorOf(film.look, col)), film.look.ground);

import { clamp, ease, lin, mix, soft, tint, CURVES, type Curve } from "./ease";
import { signs } from "./type";
import { boxOf, findIn, layoutPage, type Block, type Box, type Laid, type Look, type Override, type PageSpec, type Tone, type Word } from "./page";

export type On = string | string[];
export type Shot = {
  at: number;
  /** frames of the move (24). The first shot needs none. */
  len?: number;
  /** what the camera looks at: "body/only matter", "head", "*page" for the whole page. Without it the last target stays. */
  on?: On;
  /** wished width of these words on the screen, in screen pixels */
  w?: number;
  /** wished height, from the top of the first capitals to the last baseline */
  h?: number;
  /** or the zoom itself: 1 page pixel is z screen pixels */
  z?: number;
  /** where their centre lands (540, 820) */
  x?: number; y?: number;
  /** or where an edge lands: left ink edge, right ink edge, top of the capitals, last baseline */
  left?: number; right?: number; top?: number; base?: number;
  curve?: Curve;
  /** pulls back on the way: 0.6 shows about twice as much in the middle of the trip */
  dip?: number;
  /** goes on after arrival, in per cent of size per second: 1.5 is just felt */
  creep?: number;
  /** what must be read here, for the check: ["note/sent from"] */
  read?: On;
  /** a picture that may cut words on purpose: the check stays silent about them */
  crop?: boolean;
};
type Base = { at: number; on: On; len?: number };
export type Act =
  | (Base & { do: "set"; how?: "words" | "letters" | "lines" | "rise" | "slide" | "cut"; /** slide: page pixels from the right (minus: from the left) */ from?: number; /** frames of the single words, for a voice */ frames?: number[]; /** frames between words, letters or lines */ each?: number })
  | (Base & { do: "ink"; frames?: number[]; each?: number; to?: Tone })
  | (Base & { do: "rule" | "strike" | "field" | "box"; tone?: Tone; weight?: number; each?: number })
  | (Base & { do: "draw"; curve?: Curve })
  | (Base & { do: "off"; /** words (default) or the line drawn at them */ what?: "words" | "rule" | "strike" | "field" | "box"; each?: number; how?: "cut" | "lines" | "fade" })
  | { at: number; do: "reset"; on: string; text: string; /** fade (default): old words go, new ones come; lines: each line rolls up behind its baseline and the new one follows in its place */ how?: "fade" | "lines"; len?: number; each?: number; tone?: Tone; curve?: Curve }
  | { at: number; do: "move"; to: Override; how?: "fade" | "lines"; len?: number; each?: number; curve?: Curve; /** words that leave one block and stand in another one afterwards travel there, matched from top to bottom, the lowest first; without it they go and come. A list names the blocks that take part: ["brick", "own"] */ carry?: boolean | string[]; /** colour of the carried words while they travel: inside and outside of a band, changed on its edge */ edge?: { band: string; inside: Tone; outside: Tone } }
  | { at: number; do: "follow"; on: string; /** may be another sign: a footnote mark that lands as a full stop */ to: string; len: number; /** place on the screen while it travels, and size of the sign there */ x?: number; y?: number; size?: number; tone?: Tone; /** colour when it lands */ toTone?: Tone; lift?: number; land?: number; /** the sign also stays where it was */ keep?: boolean };
export type Sound = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number };
export type Film = {
  id: string; frames: number; look: Look; page: PageSpec; blocks: Block[]; shots: Shot[]; acts: Act[];
  /** frame when the last information is there */
  rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[];
  sounds?: Sound[]; fx_db?: number; bed_db?: number;
};
export type Cam = { cx: number; cy: number; z: number };
export type WordPose = { /** name of the word through all states of the page */ key: string; word: Word; x: number; y: number; k: number; color: string; alpha: number; /** 0 to 1: how far a rising line is up; above 1 it leaves at the top */ rise?: number; /** frames since the first letter, for letter by letter */ letters?: { t: number; each: number } };
type Track = { rolls: boolean; reset: boolean; at: number; end: number; each: number; curve: Curve; from: Laid; to: Laid; pairs: { a?: Word; b?: Word; key: string }[]; tone?: Tone; edge?: { band: string; inside: Tone; outside: Tone } };
type Setting = { at: number; how: string; len: number; each: number; from?: number };
type Ready = {
  laid: Laid; tracks: Track[]; keyOf: Map<Laid, Map<string, string>>; states: { at: number; laid: Laid }[];
  set: Map<string, Setting[]>; tones: Map<string, { at: number; len: number; to: Tone }[]>; off: Map<string, { at: number; len: number; how: string }[]>;
  lines: { kind: string; on: string; keys: string[]; at: number; len: number; each: number; tone: Tone; weight?: number; off: number }[];
  inks: Map<string, { at: number; len: number; to: Tone }[]>; draw: Map<string, { at: number; len: number; curve?: Curve }>; cams: Map<string, Cam>; follow: { act: Extract<Act, { do: "follow" }>; a: string; b: string }[]; first: Word[];
};
const ready = new WeakMap<Film, Ready>();
const list = (o: On) => (Array.isArray(o) ? o : [o]);
export const toneOf = (l: Look, t: Tone): string => { const c = (l as unknown as Record<string, string>)[t] ?? t; if (!/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`"${t}" is no colour: use ink, pale, accent, paper or "#RRGGBB"`); return c; };
const DO = ["set", "ink", "rule", "strike", "field", "box", "draw", "off", "reset", "move", "follow"];

/** Lays the page out in every state it goes through and gives each word one name for the whole film. */
export const prepare = (film: Film): Ready => {
  const old = ready.get(film); if (old) return old;
  const laid = layoutPage(film.page, film.look, film.blocks);
  const keyOf = new Map<Laid, Map<string, string>>([[laid, new Map(laid.words.map((w) => [w.uid, w.uid]))]]);
  const r: Ready = { laid, tracks: [], keyOf, states: [{ at: -1e9, laid }], set: new Map(), tones: new Map(), off: new Map(), lines: [], inks: new Map(), draw: new Map(), cams: new Map(), follow: [], first: laid.words };
  let over: Override = {};
  const acts = [...film.acts].sort((a, b) => a.at - b.at);
  for (const a of acts) {
    if (!DO.includes(a.do)) throw new Error(`act at ${a.at}: do: "${a.do}" does not exist; there are ${DO.join(", ")}`);
    if (a.do !== "reset" && a.do !== "move") continue;
    const from = r.states[r.states.length - 1]!.laid, last = r.tracks[r.tracks.length - 1];
    if (last && a.at < last.end && a.at !== last.at) throw new Error(`the page is still being reset until ${last.end}, the next reset or move starts at ${a.at}`);
    if (last && a.at === last.at) throw new Error(`two resets or moves at ${a.at}: put them into one move ({ to: { a: {...}, b: { text: "..." } } })`);
    over = { ...over };
    const change: Override = a.do === "reset" ? { [a.on]: { text: a.text } } : a.to;
    for (const [id, o] of Object.entries(change)) over[id] = { ...over[id], ...o };
    const to = layoutPage(film.page, film.look, film.blocks, over), names = keyOf.get(from)!, mine = new Map<string, string>();
    const pairs: Track["pairs"] = [];
    const blocks = new Set([...from.order, ...to.order]);
    for (const id of blocks) {
      const A = from.words.filter((w) => w.block === id), B = to.words.filter((w) => w.block === id);
      // longest common run of words, so that what stays is recognised
      const L = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
      for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i]![j] = A[i]!.key === B[j]!.key ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
      let i = 0, j = 0;
      while (i < A.length || j < B.length) {
        if (i < A.length && j < B.length && A[i]!.key === B[j]!.key) { const key = names.get(A[i]!.uid)!; mine.set(B[j]!.uid, key); pairs.push({ a: A[i], b: B[j], key }); i++; j++; }
        else if (j < B.length && (i >= A.length || L[i]![j + 1]! >= L[i + 1]![j]!)) { const key = `${B[j]!.uid}@${a.at}`; mine.set(B[j]!.uid, key); pairs.push({ b: B[j], key }); j++; }
        else { pairs.push({ a: A[i], key: names.get(A[i]!.uid)! }); i++; }
      }
    }
    if (a.do === "move" && a.carry) {
      const part = (id: string) => a.carry === true || (a.carry as string[]).includes(id), read = (w: Word) => w.y * 10 + w.x;
      if (Array.isArray(a.carry)) for (const id of a.carry) if (!blocks.has(id)) throw new Error(`move at ${a.at}, carry: there is no block "${id}"; there are ${[...blocks].join(", ")}`);
      const come = pairs.filter((p) => !p.a && part(p.b!.block)).sort((p, q) => read(p.b!) - read(q.b!)), left = new Set<(typeof pairs)[number]>();
      for (const p of pairs.filter((q) => !q.b && part(q.a!.block)).sort((p, q) => read(p.a!) - read(q.a!))) { const q = come.find((c) => !left.has(c) && c.b!.key === p.a!.key); if (!q) continue; left.add(q); p.b = q.b; mine.set(q.b!.uid, p.key); }
      // inside one line of the new place nobody crosses: what came from the left stands left
      const rows = new Map<number, typeof pairs>(); for (const p of pairs) if (p.a && p.b && p.a.block !== p.b.block) rows.set(p.b.y, [...(rows.get(p.b.y) ?? []), p]);
      const side = (w: Word) => Math.round(w.x / 60) * 1e5 + w.y;
      for (const row of rows.values()) {
        const first = [...row].sort((u, v) => u.b!.x - v.b!.x)[0]!.b!.key, lead = row.filter((p) => p.b!.key === first).map((p) => p.a!).sort((u, v) => side(u) - side(v));
        // the words of a phrase stay together: each follows the first word it stood behind
        const place = (w: Word) => { const k = lead.findIndex((q) => q.block === w.block && w.n >= q.n && w.n - q.n < 6 && !lead.some((o) => o !== q && o.n > q.n && o.n <= w.n)); return k < 0 ? side(w) + 1e3 : k; };
        for (const key of new Set(row.map((p) => p.b!.key))) { const same = row.filter((p) => p.b!.key === key), to2 = same.map((p) => p.b!).sort((u, v) => u.x - v.x); same.sort((u, v) => place(u.a!) - place(v.a!)).forEach((p, i) => { p.b = to2[i]!; mine.set(to2[i]!.uid, p.key); }); }
      }
      for (const q of left) pairs.splice(pairs.indexOf(q), 1);
    }
    keyOf.set(to, mine);
    const each = a.each ?? 0, len = a.len ?? 22;
    r.tracks.push({ rolls: a.how === "lines", reset: a.do === "reset", at: a.at, each, end: a.at + len + each * 12 + (a.how === "lines" ? 24 : 0), curve: a.curve ?? "glide", from, to, pairs, tone: a.do === "reset" ? a.tone : undefined, edge: a.do === "move" ? a.edge : undefined });
    r.states.push({ at: a.at, laid: to });
  }
  const keys = (on: On, at: number) => { const s = stateAt(r, at); return list(on).flatMap((q) => findIn(s, q).map((u) => keyOf.get(s)!.get(u)!)); };
  const add = <T,>(m: Map<string, T[]>, k: string, v: T) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
  for (const a of acts) {
    const frames = (n: number, f: number[] | undefined, each: number, what: string) => { if (f && f.length !== n) throw new Error(`act at ${a.at} (${what}): ${f.length} frames for ${n} words`); return (i: number) => f?.[i] ?? a.at + i * each; };
    if (a.do === "set") {
      const s = stateAt(r, a.at), how = a.how ?? "words", k = keys(a.on, a.at);
      if (!["words", "letters", "lines", "rise", "slide", "cut"].includes(how)) throw new Error(`act at ${a.at}: how: "${how}" does not exist; there are words, letters, lines, rise, slide, cut`);
      if (!k.length) { for (const id of list(a.on)) for (const q of s.order.filter((v) => v === id || v.startsWith(id + "."))) r.draw.set(q, { at: a.at, len: a.len ?? 14 }); continue; }
      const back = new Map([...keyOf.get(s)!].map(([u, q]) => [q, s.words.find((w) => w.uid === u)!]));
      if (how === "lines") {
        const rows: string[] = []; k.forEach((q) => { const w = back.get(q)!, id = `${w.block}|${w.line}`; if (!rows.includes(id)) rows.push(id); });
        const at = frames(rows.length, a.frames, a.each ?? 4, "lines, one for each line");
        k.forEach((q) => { const w = back.get(q)!; add(r.set, q, { at: at(rows.indexOf(`${w.block}|${w.line}`)), how, len: a.len ?? 13, each: 0 }); });
      } else if (how === "letters") { let t = a.at; const at = a.frames ? frames(k.length, a.frames, 0, "letters") : null; k.forEach((q, i) => { const w = back.get(q)!, each = a.each ?? 1; const f = at ? at(i) : t; add(r.set, q, { at: f, how, len: a.len ?? 7, each }); t = f + (w.full.length + 1) * each; }); }
      else { const at = frames(k.length, a.frames, how === "rise" || how === "cut" || how === "slide" ? 0 : a.each ?? 3, how); k.forEach((q, i) => add(r.set, q, { at: at(i), how, len: a.len ?? (how === "rise" ? 14 : how === "slide" ? 16 : 9), each: 0, from: a.from })); }
      for (const id of list(a.on)) for (const q of s.order.filter((v) => (v === id || v.startsWith(id + ".")) && s.forms.some((f) => f.block === v))) if (!r.draw.has(q)) r.draw.set(q, { at: a.at, len: 14 });
    } else if (a.do === "ink") { const s = stateAt(r, a.at), k = keys(a.on, a.at), at = frames(k.length, a.frames, a.each ?? 0, "ink"), fs = list(a.on).filter((q) => !q.includes("/")).flatMap((q) => s.forms.filter((v) => v.block === q).map((v) => v.block)); if (!k.length && !fs.length) throw new Error(`act at ${a.at}: nothing to ink at ${list(a.on).join(", ")}`); fs.forEach((q) => add(r.inks, q, { at: a.at, len: a.len ?? 6, to: a.to ?? "ink" })); k.forEach((q, i) => add(r.tones, q, { at: at(i), len: a.len ?? 6, to: a.to ?? "ink" })); }
    else if (a.do === "off") {
      if (a.what && a.what !== "words") { const l = r.lines.filter((q) => q.kind === a.what && q.on === list(a.on).join("|") && q.off > a.at).pop(); if (!l) throw new Error(`act at ${a.at}: no ${a.what} stands at these words`); l.off = a.at; }
      else keys(a.on, a.at).forEach((q, i) => add(r.off, q, { at: a.at + i * (a.each ?? 0), len: a.len ?? 6, how: a.how ?? "fade" }));
    } else if (a.do === "draw") { const s = stateAt(r, a.at); for (const id of list(a.on)) { const f = s.forms.filter((q) => q.block === id || q.block.startsWith(id + ".")); if (!f.length) throw new Error(`act at ${a.at}: "${id}" has no line or form to draw`); f.forEach((q) => r.draw.set(q.block, { at: a.at, len: a.len ?? 20, curve: a.curve })); } }
    else if (a.do === "rule" || a.do === "strike" || a.do === "field" || a.do === "box") r.lines.push({ kind: a.do, on: list(a.on).join("|"), keys: keys(a.on, a.at), at: a.at, len: a.len ?? 12, each: a.each ?? 6, tone: a.tone ?? "accent", weight: a.weight, off: 1e9 });
    else if (a.do === "follow") { const s1 = stateAt(r, a.at), s2 = stateAt(r, a.at + a.len); r.follow.push({ act: a, a: keyOf.get(s1)!.get(findIn(s1, a.on)[0]!)!, b: keyOf.get(s2)!.get(findIn(s2, a.to)[0]!)! }); }
  }
  // new words of a reset are as much read as those they replace; a landed sign keeps its colour
  for (const t of r.tracks) if (t.reset) for (const p of t.pairs) if (p.b && !p.a) { const gone = t.pairs.find((q) => q.a && !q.b && q.a.block === p.b!.block); if (gone) (r.tones.get(gone.key) ?? []).filter((q) => q.at <= t.at).forEach((q) => add(r.tones, p.key, { ...q })); }
  for (const { act, b } of r.follow) if (act.toTone) add(r.tones, b, { at: act.at + act.len, len: 0, to: act.toTone });
  for (const l of r.set.values()) l.sort((a, b) => a.at - b.at);
  for (const l of r.tones.values()) l.sort((a, b) => a.at - b.at);
  film.shots.forEach((s, i) => { if (i && s.at < film.shots[i - 1]!.at) throw new Error(`shots are not in order at ${s.at}`); if (s.curve && !CURVES[s.curve]) throw new Error(`shot at ${s.at}: curve "${s.curve}" does not exist; there are ${Object.keys(CURVES).join(", ")}`); });
  if (!film.shots.length) throw new Error("a film needs at least one shot");
  ready.set(film, r);
  return r;
};
export const stateAt = (r: { states: { at: number; laid: Laid }[] }, f: number): Laid => { let s = r.states[0]!.laid; for (const q of r.states) if (q.at <= f) s = q.laid; return s; };
/** Ink box of words or blocks on the page. */
export const boxFor = (laid: Laid, on: On): Box => {
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const q of list(on)) {
    if (q === "*page") { const all = laid.order.map((id) => laid.boxes[id]!); b.x0 = Math.min(b.x0, ...all.map((v) => Math.max(0, v.x0))); b.x1 = Math.max(b.x1, ...all.map((v) => v.x1)); b.y0 = Math.min(b.y0, ...all.map((v) => v.y0)); b.y1 = Math.max(b.y1, ...all.map((v) => v.y1)); continue; }
    const ids = q.includes("/") ? new Set(findIn(laid, q)) : null;
    if (!ids) { const v = boxOf(laid, q); b.x0 = Math.min(b.x0, v.x0); b.x1 = Math.max(b.x1, v.x1); b.y0 = Math.min(b.y0, v.y0); b.y1 = Math.max(b.y1, v.y1); continue; }
    for (const w of laid.words) if (ids.has(w.uid)) {
      if (w.upside) { b.x0 = Math.min(b.x0, w.x - w.x1 * w.k); b.x1 = Math.max(b.x1, w.x - w.x0 * w.k); b.y0 = Math.min(b.y0, w.y); b.y1 = Math.max(b.y1, w.y + w.cap * w.k); continue; }
       b.x0 = Math.min(b.x0, w.x + w.x0 * w.k); b.x1 = Math.max(b.x1, w.x + w.x1 * w.k); b.y0 = Math.min(b.y0, w.key === "*" || w.key === "†" ? w.y + w.y0 * w.k : w.y - w.cap * w.k); b.y1 = Math.max(b.y1, w.key === "*" || w.key === "†" ? w.y + w.y1 * w.k : w.y); }
  }
  return b;
};
type Aim = Cam & { fx: number; fy: number };
const aimOf = (film: Film, r: Ready, i: number): Aim => {
  const s = film.shots[i]!, laid = stateAt(r, s.at + (i ? s.len ?? 24 : 0));
  let on = s.on; for (let k = i; on === undefined && k >= 0; k--) on = film.shots[k]!.on;
  if (on === undefined) throw new Error("the first shot needs `on`");
  let b: Box; try { b = boxFor(laid, on); } catch (e) { throw new Error(`shot at ${s.at}: ${(e as Error).message}`); }
  const w = b.x1 - b.x0, h = b.y1 - b.y0;
  const z = s.z ?? (s.w || s.h ? Math.min(s.w ? s.w / w : Infinity, s.h ? s.h / h : Infinity) : i ? aimOf(film, r, i - 1).z : 1);
  let sx = s.x ?? 540, sy = s.y ?? 820;
  if (s.left !== undefined) sx = s.left + (w * z) / 2; if (s.right !== undefined) sx = s.right - (w * z) / 2;
  if (s.top !== undefined) sy = s.top + (h * z) / 2; if (s.base !== undefined) sy = s.base - (h * z) / 2;
  const fx = (b.x0 + b.x1) / 2, fy = (b.y0 + b.y1) / 2;
  return { z, cx: fx - (sx - 540) / z, cy: fy - (sy - 960) / z, fx, fy };
};
const camUpTo = (film: Film, r: Ready, i: number, f: number): Cam => {
  const key = `${i}|${f}`, hit = r.cams.get(key); if (hit) return hit;
  const s = film.shots[i]!, B = aimOf(film, r, i), len = i ? s.len ?? 24 : 0;
  let c: Cam;
  const t = i ? ease(s.curve ?? "glide", f, s.at, len) : 1;
  if (t >= 1) c = { cx: B.cx, cy: B.cy, z: B.z };
  else {
    const A = camUpTo(film, r, i - 1, s.at), fA = aimOf(film, r, i - 1);
    let z = Math.exp(mix(Math.log(A.z), Math.log(B.z), t));
    if (s.dip) { z *= Math.exp(-s.dip * Math.pow(Math.sin(Math.PI * t), 2)); c = { cx: mix(A.cx, B.cx, t), cy: mix(A.cy, B.cy, t), z }; }
    else {
      // the point of interest goes straight across the screen while the size changes evenly
      const F = B.z >= A.z ? B : fA, sax = (F.fx - A.cx) * A.z, say = (F.fy - A.cy) * A.z, sbx = (F.fx - B.cx) * B.z, sby = (F.fy - B.cy) * B.z;
      c = { z, cx: F.fx - mix(sax, sbx, t) / z, cy: F.fy - mix(say, sby, t) / z };
    }
  }
  if (s.creep) { const from = s.at + len * 0.6, g = Math.max(0, f - from), n = g < 30 ? (g * g) / 60 : g - 15; const m = Math.exp((s.creep / 100) * (n / 30)); c = { z: c.z * m, cx: B.fx - (B.fx - c.cx) / m, cy: B.fy - (B.fy - c.cy) / m }; }
  r.cams.set(key, c);
  return c;
};
export const camera = (film: Film, f: number): Cam => { const r = prepare(film); let i = 0; film.shots.forEach((s, k) => { if (k && s.at <= f) i = k; }); return camUpTo(film, r, i, f); };
/** Page point to screen point. */
export const toScreen = (c: Cam, x: number, y: number): [number, number] => [540 + (x - c.cx) * c.z, 960 + (y - c.cy) * c.z];
export const layerShift = (film: Film, f: number, block: string): number => { const l = prepare(film).laid.layers[block]; return l ? -(l.speed - 1) * (camera(film, f).cy - camera(film, l.meet).cy) : 0; };

const track = (r: Ready, f: number) => { let t: Track | null = null; for (const q of r.tracks) if (q.at <= f) t = q; return t; };
/** Where every word is, in which colour, at frame f. */
export const poses = (film: Film, f: number): WordPose[] => {
  const r = prepare(film), t = track(r, f), out: WordPose[] = [];
  const colour = (key: string, own: Tone) => { let c = toneOf(film.look, own); for (const q of r.tones.get(key) ?? []) if (f >= q.at) c = tint(c, toneOf(film.look, q.to), lin(f, q.at, q.at + q.len)); return c; };
  const push = (key: string, w: Word, x: number, y: number, k: number, alpha: number, tone?: Tone, rise?: number, now?: string) => {
    const p: WordPose = { key, word: w, x, y: y + layerShift(film, f, w.block), k, alpha, color: now ?? colour(key, tone ?? w.tone), ...(rise !== undefined && rise !== 1 ? { rise } : {}) };
    const sets = r.set.get(key), s = sets && (sets.filter((q) => q.at <= f).pop() ?? sets[0]);
    if (s) {
      const g = f - s.at; const again = sets!.length > 1 && s !== sets![0];
      if (g < 0 && !again) return;
      if (s.how === "words") { const e = soft(g / s.len); p.x += (1 - e) * w.size * k * 0.42; p.alpha *= clamp((g + 1) / 3); }
      else if (s.how === "lines") p.rise = soft((g + 0.5) / s.len);
      else if (s.how === "letters") p.letters = { t: g, each: s.each };
      else if (s.how === "slide") p.x += (1 - soft(g / s.len)) * (s.from ?? 900);
      else if (s.how === "rise") { const e = soft(g / s.len); p.y += (1 - e) * w.size * k * 0.5; p.alpha *= clamp((g + 1) / 4); }
    }
    for (const o of r.off.get(key) ?? []) if (f >= o.at && !(sets?.some((q) => q.at > o.at && q.at <= f))) { if (o.how === "lines") p.rise = 1 - Math.pow(lin(f, o.at, o.at + o.len), 2); else p.alpha *= o.how === "cut" ? 0 : 1 - lin(f, o.at, o.at + o.len); }
    for (const q of r.follow) { const a = q.act; if (key === q.a && !a.keep && f >= a.at && f < (r.tracks.find((v) => v.at >= a.at && v.to.words.length !== v.from.words.length)?.at ?? 1e9)) p.alpha = 0; if (key === q.b) p.alpha = f >= a.at + a.len ? 1 : 0; }
    if (p.alpha > 0.002 && p.rise !== 0 && !(p.rise !== undefined && p.rise >= 2)) out.push(p);
  };
  if (!t || f >= t.end) { const s = stateAt(r, f), names = r.keyOf.get(s)!; for (const w of s.words) push(names.get(w.uid)!, w, w.x, w.y, w.k, 1, t?.tone && !r.keyOf.get(t.from)!.has(w.uid) ? undefined : undefined); return out; }
  const len = t.end - t.at - t.each * 12 - (t.rolls ? 24 : 0);
  const order = new Map<string, number>(); let n = 0; t.pairs.forEach((p) => { if (!p.a || !p.b || Math.abs(p.a.x - p.b.x) + Math.abs(p.a.y - p.b.y) + Math.abs(p.a.k - p.b.k) > 0.01) order.set(p.key, n++); });
  // words carried to one height go as one group, the lowest group first, so that nobody runs into the one before
  const flock = t.pairs.filter((p) => p.a && p.b && p.a.block !== p.b.block), of = (p: Track["pairs"][number]) => `${Math.round(p.b!.y)}`;
  if (flock.length) {
    const low = new Map<string, number>(); for (const p of flock) low.set(of(p), Math.max(low.get(of(p)) ?? -Infinity, p.a!.y * 100 + p.a!.x));
    const rank = [...low.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k); order.clear(); n = Math.max(2, rank.length);
    for (const p of flock) order.set(p.key, rank.indexOf(of(p)));
  }
  for (const p of t.pairs) {
    const late = t.each * 12 * (n > 1 ? (order.get(p.key) ?? 0) / (n - 1) : 0), at = t.at + late, e = CURVES[t.curve](lin(f, at, at + len));
    if (p.a && p.b) {
      const far = p.a.block === p.b.block && p.a.line !== p.b.line && p.a.k === p.b.k && Math.abs(p.a.y - p.b.y) > 1 && Math.abs(p.a.y - p.b.y) < p.a.size * 3 && t.from.boxes[p.a.block]!.x0 === t.to.boxes[p.b.block]!.x0;
      // a word that changes its line does not cross the text: it leaves on one side and comes in on the other
      if (far) { const h = lin(f, at, at + len * 0.4), g = lin(f, at + len * 0.35, at + len * 0.8); if (h < 1) push(p.key, p.a, p.a.x, p.a.y, p.a.k, 1 - h); if (g > 0) push(p.key, p.b, p.b.x + (1 - soft(g)) * p.b.size * 0.4, p.b.y, p.b.k, clamp(g * 3)); }
      else if (t.edge && p.a.block !== p.b.block) {
        const g = boxOf(t.to, t.edge.band), ex = ease("glide", f, at, len * 0.62) /* first into the lane, then down */, kk = Math.exp(mix(Math.log(p.a.k * p.a.size), Math.log(p.b.k * p.b.size), ex)), y = mix(p.a.y, p.b.y, e), mid = y - (p.b.cap * kk) / p.b.size / 2, deep = Math.min(mid - g.y0, g.y1 - mid) / kk;
        push(p.key, p.b, mix(p.a.x, p.b.x, ex), y, kk / p.b.size, 1, undefined, undefined, tint(toneOf(film.look, t.edge.outside), toneOf(film.look, t.edge.inside), lin(deep, -0.35, 0.35)));
      }
      else { const kk = Math.exp(mix(Math.log(p.a.k * p.a.size), Math.log(p.b.k * p.b.size), e)); push(p.key, p.b, mix(p.a.x, p.b.x, e), mix(p.a.y, p.b.y, e), kk / p.b.size, 1, p.a.tone === p.b.tone ? undefined : tint(toneOf(film.look, p.a.tone), toneOf(film.look, p.b.tone), lin(e, 0.15, 0.6))); }
    } else if (t.rolls) {
      const w = (p.a ?? p.b)!, from = t.at + Math.min(w.line, 6) * (t.to.boxes[w.block] ? 3 : 1);
      if (p.a) { const g = lin(f, from, from + len * 0.4); if (g < 1) push(p.key, w, w.x, w.y, w.k, 1, undefined, 1 + Math.pow(g, 1.7)); }
      else if (f >= from + len * 0.6) push(p.key, w, w.x, w.y, w.k, 1, undefined, Math.max(0.001, soft(lin(f, from + len * 0.6, from + len * 1.3))));
    } else if (p.a) push(p.key, p.a, p.a.x, p.a.y, p.a.k, 1 - lin(f, at, at + len * 0.35));
    else if (p.b) { const g = lin(f, at + len * 0.45, at + len * 0.95); if (g > 0) push(p.key, p.b, p.b.x + (1 - soft(g)) * p.b.size * p.b.k * 0.42, p.b.y, p.b.k, clamp(g * 4)); }
  }
  return out;
};
export type FormPose = { kind: string; x: number; y: number; w: number; h: number; color: string; d?: string; s?: number; line?: number; up?: boolean; turns?: string; drawn: number; step?: number; runs?: { x0: number; x1: number; y: number }[] };
export const forms = (film: Film, f: number): FormPose[] => {
  const r = prepare(film), t = track(r, f), now = stateAt(r, f), e = t && f < t.end ? CURVES[t.curve](lin(f, t.at, t.at + (t.end - t.at) * 0.8)) : 1;
  return now.forms.map((q) => {
    const was = e < 1 && t ? t.from.forms.find((v) => v.block === q.block) : undefined, d = r.draw.get(q.block), sh = layerShift(film, f, q.block);
    const g = (k: "x" | "y" | "w" | "h") => (was ? mix(was[k], q[k], e) : q[k]);
    return { kind: q.kind, x: g("x"), y: g("y") + sh, w: g("w"), h: g("h"), color: (r.inks.get(q.block) ?? []).reduce((c, v) => (f >= v.at ? tint(c, toneOf(film.look, v.to), lin(f, v.at, v.at + v.len)) : c), toneOf(film.look, q.tone)), d: q.d, s: was?.s ? mix(was.s, q.s!, e) : q.s, line: q.line, up: q.up, turns: q.turns ? toneOf(film.look, q.turns) : undefined, step: q.step, runs: q.runs?.map((v) => ({ ...v, y: v.y + sh + (was ? g("y") - q.y : 0) })), drawn: d ? (q.kind === "rule" ? soft(lin(f, d.at, d.at + d.len)) : CURVES[d.curve ?? (q.kind === "dots" ? "run" : "hand")](lin(f, d.at, d.at + d.len))) : 1 };
  });
};
export type LinePose = { kind: string; x: number; y: number; w: number; h: number; color: string; alpha: number; stroke?: number };
/** Rules, strikes, fields and boxes at words: they follow the words when the page is set anew. */
export const lines = (film: Film, f: number, ps: WordPose[]): LinePose[] => {
  const r = prepare(film), out: LinePose[] = [];
  const byKey = new Map(ps.map((p) => [p.key, p]));
  for (const l of r.lines) {
    if (f < l.at || f >= l.off + 7) continue;
    const rows = new Map<number, WordPose[]>();
    for (const k of l.keys) { const p = byKey.get(k); if (p) { const y = Math.round(p.y * 4); rows.set(y, [...(rows.get(y) ?? []), p]); } }
    [...rows.values()].forEach((row, i) => {
      const x0 = Math.min(...row.map((p) => p.x + p.word.x0 * p.k)), x1 = Math.max(...row.map((p) => p.x + p.word.x1 * p.k)), p = row[0]!, size = p.word.size * p.k, y = p.y;
      const e = soft(lin(f, l.at + i * l.each, l.at + i * l.each + l.len)), g = Math.pow(lin(f, l.off, l.off + 7), 1.6), a = x0 + (x1 - x0) * g, b = x0 + (x1 - x0) * e, wt = l.weight ?? size * (l.kind === "box" ? 0.035 : 0.055), color = toneOf(film.look, l.tone), alpha = Math.min(...row.map((q) => q.alpha));
      if (b <= a) return;
      const cap = p.word.cap * p.k;
      if (l.kind === "rule") {
        // the line leaves room for tails that come down through it
        const top = size * 0.15, tails = row.flatMap((q) => q.word.pieces.flatMap((c) => signs(c.text, c.style).signs.filter((g) => (g.y1 + c.dy) * q.k > top * 0.8).map((g) => [q.x + (c.dx + g.x0) * q.k - size * 0.035, q.x + (c.dx + g.x1) * q.k + size * 0.035] as const))).sort((m, n) => m[0] - n[0]);
        let from = a; for (const [m, n] of [...tails, [b, b] as const]) { const end = Math.min(m, b); if (end - from > size * 0.05) out.push({ kind: "rule", x: from, y: y + top, w: end - from, h: wt, color, alpha }); from = Math.max(from, n); }
      }
      else if (l.kind === "strike") out.push({ kind: "strike", x: a - size * 0.06, y: y - cap * 0.36 - wt / 2, w: b - a + size * 0.12, h: wt, color, alpha });
      else if (l.kind === "field") out.push({ kind: "field", x: a - size * 0.12, y: y - cap - size * 0.16, w: b - a + size * 0.24, h: cap + size * 0.36, color, alpha });
      else out.push({ kind: "box", x: x0 - size * 0.22, y: y - cap - size * 0.26, w: (x1 - x0 + size * 0.44), h: cap + size * 0.52, color, alpha, stroke: wt });
    });
  }
  return out;
};
/** A sign that travels: screen place, size on the screen and colour. */
export const travellers = (film: Film, f: number) => {
  const r = prepare(film);
  return r.follow.flatMap(({ act: a, a: ka, b: kb }) => {
    if (f < a.at || f >= a.at + a.len) return [];
    const find = (key: string, at: number) => { const s = stateAt(r, at), n = r.keyOf.get(s)!; return s.words.find((w) => n.get(w.uid) === key)!; };
    const A = find(ka, a.at), B = find(kb, a.at + a.len), c = camera(film, f);
    const cEnd = camera(film, a.at + a.len), mid = (w: Word, l: number, c: Cam) => { const [x, y] = toScreen(c, w.x + ((w.x0 + w.x1) / 2) * w.k, w.y + ((w.y0 + w.y1) / 2) * w.k + l); return { x, y, s: (w.y1 - w.y0) * w.k * c.z }; };
    const pa = mid(A, layerShift(film, f, A.block), c), live = mid(B, layerShift(film, f, B.block), c), rest = mid(B, layerShift(film, a.at + a.len, B.block), cEnd), lift = a.lift ?? 16, land = a.land ?? 16;
    const u = CURVES.glide(lin(f, a.at, a.at + lift)), v = CURVES.hand(lin(f, a.at + a.len - land, a.at + a.len));
    // it waits on the screen until its place comes along: aimed at where the place will stand, joined to the page only at the end
    const near = CURVES.hand(lin(f, a.at + a.len - 4, a.at + a.len)), pb = { x: mix(rest.x, live.x, near), y: mix(rest.y, live.y, near), s: mix(rest.s, live.s, near) };
    const hold = { x: a.x ?? 540, y: a.y ?? 760, s: (a.size ?? 300) * ((A.y1 - A.y0) / A.pieces[0]!.style.size) };
    const m = (k: "x" | "y") => mix(mix(pa[k], hold[k], u), pb[k], v), size = Math.exp(mix(mix(Math.log(pa.s), Math.log(hold.s), u), Math.log(pb.s), v));
    return [{ x: m("x"), y: m("y"), size, word: A.key !== B.key && v < 0.86 ? A : B, color: tint(toneOf(film.look, a.tone ?? "accent"), toneOf(film.look, a.toTone ?? a.tone ?? "accent"), v) }];
  });
};

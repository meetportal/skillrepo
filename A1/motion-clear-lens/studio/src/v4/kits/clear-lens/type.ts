import { clamp } from "./ease";
import instrument from "./instrument.json";
import serif from "./serif.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = { serif, instrument } as unknown as Record<string, Face>;
/** Add a face made by tools/type_outlines.py under a name of its own. */
export const addFace = (name: string, face: unknown) => { FACES[name] = face as Face; };
export const faceNames = () => Object.keys(FACES);

export type Style = { size: number; wght?: number; /** em */ track?: number; face?: string; /** em, by eye: { "rd": -0.01 } */ pairs?: Record<string, number> };
/** One closed outline as x, y, x, y ... */
export type Ring = Float64Array;
/** A thing that can be drawn plain or bent: outlines round its own 0,0, y down, in px of the page. */
export type Form = { key: string; x0: number; x1: number; y0: number; y1: number; rings: (step: number) => Ring[] };
export type Sign = Form & { ch: string; i: number; x: number };
export type Line = { signs: Sign[]; width: number; x0: number; x1: number; cap: number; xh: number; size: number };

type Seg = number[]; // 2 line, 4 quadratic, 6 cubic: points after the start
type Outline = { start: [number, number]; segs: Seg[] }[];
/** Cut every outline into pieces not longer than `step` px, so that a lens can bend also a straight stem. */
const cutUp = (o: Outline, step: number): Ring[] => o.map(({ start, segs }) => {
  const out = [start[0], start[1]];
  let [x, y] = start;
  for (const s of segs) {
    const ex = s[s.length - 2]!, ey = s[s.length - 1]!;
    let len = 0, px = x, py = y;
    for (let i = 0; i < s.length; i += 2) { len += Math.hypot(s[i]! - px, s[i + 1]! - py); px = s[i]!; py = s[i + 1]!; }
    const n = Math.max(s.length > 2 ? 6 : 1, Math.min(60, Math.ceil(len / step)));
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t;
      if (s.length === 2) out.push(x + (ex - x) * t, y + (ey - y) * t);
      else if (s.length === 4) out.push(u * u * x + 2 * u * t * s[0]! + t * t * ex, u * u * y + 2 * u * t * s[1]! + t * t * ey);
      else out.push(u ** 3 * x + 3 * u * u * t * s[0]! + 3 * u * t * t * s[2]! + t ** 3 * ex, u ** 3 * y + 3 * u * u * t * s[1]! + 3 * u * t * t * s[3]! + t ** 3 * ey);
    }
    x = ex; y = ey;
  }
  return Float64Array.from(out);
});
/** Pieces are kept in steps of two to one: the same outline is used again in every frame. */
const ringsOf = (o: Outline) => {
  const kept = new Map<number, Ring[]>();
  return (step: number) => {
    const k = Math.floor(Math.log2(Math.max(0.05, step)));
    if (!kept.has(k)) kept.set(k, cutUp(o, 2 ** k));
    return kept.get(k)!;
  };
};
export const makeForm = (key: string, o: Outline): Form => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const r of cutUp(o, 1e9)) for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]!); x1 = Math.max(x1, r[i]!); y0 = Math.min(y0, r[i + 1]!); y1 = Math.max(y1, r[i + 1]!); }
  return { key, x0, x1, y0, y1, rings: ringsOf(o) };
};
/** Corners to one closed straight outline. */
export const corners = (pts: [number, number][]): Outline[number] => ({ start: pts[0]!, segs: [...pts.slice(1), pts[0]!].map((p) => [...p]) });
/** A circle; `inside` turns it the other way, to cut a hole. */
export const circle = (x: number, y: number, r: number, inside = false): Outline[number] => {
  const c = 0.5523 * r, d = inside ? -1 : 1, p = (a: number, b: number) => [x + a, y + b * d];
  return { start: [x + r, y], segs: [[...p(r, c), ...p(c, r), ...p(0, r)], [...p(-c, r), ...p(-r, c), ...p(-r, 0)], [...p(-r, -c), ...p(-c, -r), ...p(0, -r)], [...p(c, -r), ...p(r, -c), ...p(r, 0)]] };
};

const forms = new Map<string, { form: Form; adv: number } | null>();
const sign = (ch: string, s: Required<Omit<Style, "pairs">>) => {
  const key = `${s.face}|${s.wght}|${s.size}|${ch}`;
  if (forms.has(key)) return forms.get(key)!;
  const face = FACES[s.face]!, g = face.glyphs[ch];
  if (!g) { forms.set(key, null); return null; }
  const w = clamp((s.wght - face.wght[0]!) / (face.wght[1]! - face.wght[0]!)), u = s.size / face.upm;
  let n = 0;
  const num = () => { const v = g.p[0]![n]! * (1 - w) + g.p[1]![n]! * w; n++; return v; };
  const pt = (): [number, number] => { const x = num() * u, y = -num() * u; return [x, y]; };
  const o: Outline = [];
  for (const op of g.o) {
    if (op === "M") o.push({ start: pt(), segs: [] });
    else if (op === "Z") { const c = o[o.length - 1]!; c.segs.push([...c.start]); }
    else o[o.length - 1]!.segs.push(op === "L" ? pt() : op === "Q" ? [...pt(), ...pt()] : [...pt(), ...pt(), ...pt()]);
  }
  const out = { form: makeForm(key, o), adv: (g.a[0]! * (1 - w) + g.a[1]! * w) * u };
  forms.set(key, out);
  return out;
};

const lines = new Map<string, Line>();
/** Exact outlines of one line. x runs from 0, the base line is y 0, up is negative. */
export const layout = (text: string, st: Style): Line => {
  const key = text + JSON.stringify(st), hit = lines.get(key);
  if (hit) return hit;
  const s = { face: "instrument", wght: 500, track: 0, ...st };
  const face = FACES[s.face];
  if (!face) throw new Error(`no face "${s.face}"; there are ${faceNames().join(", ")}. A new one: tools/type_outlines.py, then addFace`);
  if (!(s.size > 0)) throw new Error(`size of "${text}" must be a number of px, it is ${s.size}`);
  if (!text.trim()) throw new Error("a line of text is empty");
  const w = clamp((s.wght - face.wght[0]!) / (face.wght[1]! - face.wght[0]!)), u = s.size / face.upm, at = (v: number[]) => (v[0]! * (1 - w) + v[1]! * w) * u;
  const signs: Sign[] = [], all = [...text];
  let x = 0;
  all.forEach((ch, i) => {
    const pair = ch + (all[i + 1] ?? ""), gap = (s.track + (s.pairs?.[pair] ?? 0)) * s.size;
    if (ch === " ") { x += at(face.space) + gap; return; }
    const g = sign(ch, { size: s.size, wght: s.wght, track: 0, face: s.face });
    if (!g) throw new Error(`no outline for "${ch}" in "${text}"; add it to CHARS in tools/type_outlines.py and make the face again`);
    signs.push({ ...g.form, ch, i, x });
    x += g.adv + (face.kern[pair] ? at(face.kern[pair]!) : 0) + gap;
  });
  const line: Line = { signs, width: x, size: s.size, cap: face.cap * u, xh: face.xh * u, x0: signs[0]!.x + signs[0]!.x0, x1: Math.max(...signs.map((g) => g.x + g.x1)) };
  lines.set(key, line);
  return line;
};
/** The size at which a text is `width` px wide. */
export const fit = (text: string, width: number, style: Omit<Style, "size"> = {}) => { const l = layout(text, { ...style, size: 100 }); return (100 * width) / (l.x1 - l.x0); };

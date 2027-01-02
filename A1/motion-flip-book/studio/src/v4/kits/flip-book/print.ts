import { FONTS } from "./fonts";

/** Everything that is printed on a page is outlines in page px (0,0 top left as the reader sees the page), so that it can bend with the paper. */
export type Pt = [number, number];
/** A colour name of the look ("ink", "second", "paper", "cover", "pale") or "#rrggbb". */
export type Ink = string;
export type Print = { kind: "print"; polys: Float32Array[]; ink: Ink; rule?: "evenodd"; say?: string; size?: number; box?: [number, number, number, number]; set?: boolean };
export type Fill = { kind: "fill"; ink: Ink };
export type Item = Print | Fill | Item[];
export type Form = { strokes?: { p: Pt[]; closed?: boolean; w?: number }[]; areas?: Pt[][]; /** outline that hides what was printed before */ body?: Pt[]; name?: string };
type Face = { upm: number; cap: number; space: number; glyphs: Record<string, { o: string; p: number[]; a: number }>; kern: Record<string, number> };

export const face = (name: string): Face => { const f = FONTS[name]; if (!f) throw new Error(`font "${name}" is not in the kit. There are: ${Object.keys(FONTS).join(", ")}. Add one with tools/font_outline.py`); return f as Face; };
let house = Object.keys(FONTS)[0]!;
/** The font of texts that name none. Call it once at the top of film.ts. */
export const setFont = (name: string) => { face(name); house = name; };

/** Cuts long edges so that they can bend, and gives back a flat list. */
const fine = (p: Pt[], step = 9) => {
  const o: number[] = [];
  for (let i = 0; i < p.length; i++) { const [a, b] = p[i]!, [c, d] = p[(i + 1) % p.length]!, n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / step)); for (let k = 0; k < n; k++) o.push(a + ((c - a) * k) / n, b + ((d - b) * k) / n); }
  return Float32Array.from(o);
};
export const poly = fine;

const advance = (f: Face, s: string, track: number) => { let w = 0; for (let i = 0; i < s.length; i++) { const c = s[i]!; if (c === " ") { w += f.space; continue; } const g = f.glyphs[c]; if (!g) throw new Error(`the font has no "${c}" (in "${s}")`); w += g.a + (f.kern[c + (s[i + 1] ?? "")] ?? 0) + (i < s.length - 1 ? track : 0); } return w; };
/** Width of a text in page px. */
export const widthOf = (say: string, size: number, font = house, track = 0) => (Math.max(...say.split("\n").map((l) => advance(face(font), l, track))) * size) / face(font).upm;
/** The size at which a text is this wide. */
export const fit = (say: string, width: number, font = house, track = 0) => (100 * width) / widthOf(say, 100, font, track);

export type TextOpt = { x: number; /** base line of the first line */ y: number; /** as in CSS, px */ size: number; align?: "c" | "l" | "r"; font?: string; ink?: Ink; /** thousandths of the size between letters */ track?: number; /** line distance in sizes */ lead?: number; rot?: number; /** not checked: a set piece */ set?: boolean };
const TEXT = new Set("x y size align font ink track lead rot set".split(" "));
export const text = (say: string, o: TextOpt): Print => {
  for (const k of Object.keys(o)) if (!TEXT.has(k)) throw new Error(`text "${say}": "${k}" is not known. Use ${[...TEXT].join(", ")}`);
  for (const k of ["x", "y", "size"] as const) if (typeof o[k] !== "number" || Number.isNaN(o[k])) throw new Error(`text "${say}": ${k} must be a number`);
  if (o.align && !["c", "l", "r"].includes(o.align)) throw new Error(`text "${say}": align is "c", "l" or "r"`);
  const f = face(o.font ?? house), k = o.size / f.upm, tr = ((o.track ?? 0) * f.upm) / 1000, polys: Float32Array[] = [], a = ((o.rot ?? 0) * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  let box: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9];
  const put = (x: number, y: number): Pt => [o.x + x * co - y * si, o.y + x * si + y * co];
  say.split("\n").forEach((line, n) => {
    const w = advance(f, line, tr) * k, dy = n * (o.lead ?? 1.05) * o.size;
    let x = o.align === "l" ? 0 : o.align === "r" ? -w : -w / 2;
    for (let i = 0; i < line.length; i++) {
      const c = line[i]!; if (c === " ") { x += f.space * k; continue; }
      const g = f.glyphs[c]!; let q = 0, cur: Pt = [0, 0], pts: Pt[] = [];
      const P = () => { const v: Pt = [x + g.p[q]! * k, dy - g.p[q + 1]! * k]; q += 2; return v; };
      const seg = (l: number) => Math.max(3, Math.min(14, Math.ceil(l / 5)));
      for (const op of g.o) {
        if (op === "M") { pts = [(cur = P())]; } else if (op === "L") pts.push((cur = P()));
        else if (op === "Q") { const b = P(), e = P(), m = seg(Math.hypot(e[0] - cur[0], e[1] - cur[1])); for (let j = 1; j <= m; j++) { const t = j / m, u = 1 - t; pts.push([u * u * cur[0] + 2 * u * t * b[0] + t * t * e[0], u * u * cur[1] + 2 * u * t * b[1] + t * t * e[1]]); } cur = e; }
        else if (op === "C") { const b = P(), d = P(), e = P(), m = seg(Math.hypot(e[0] - cur[0], e[1] - cur[1])); for (let j = 1; j <= m; j++) { const t = j / m, u = 1 - t; pts.push([0, 1].map((h) => u ** 3 * cur[h]! + 3 * u * u * t * b[h]! + 3 * u * t * t * d[h]! + t ** 3 * e[h]!) as Pt); } cur = e; }
        else { const r = pts.map(([X, Y]) => put(X, Y)); for (const [X, Y] of r) box = [Math.min(box[0], X), Math.min(box[1], Y), Math.max(box[2], X), Math.max(box[3], Y)]; polys.push(fine(r)); }
      }
      x += (g.a + (f.kern[c + (line[i + 1] ?? "")] ?? 0) + tr) * k;
    }
  });
  return { kind: "print", polys, ink: o.ink ?? "ink", say: say.replace(/\n/g, " "), size: o.size, box, set: o.set };
};

/** The whole side of a leaf in one colour. Bring the camera close and it is the next ground. */
export const fill = (ink: Ink): Fill => ({ kind: "fill", ink });

const turned = (p: Pt[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x, y] = p[i]!, [X, Y] = p[(i + 1) % p.length]!; a += x * Y - X * y; } return a < 0 ? [...p].reverse() : p; };
const stroke = (p: Pt[], w: number, closed = false) => {
  const out: Float32Array[] = [], r = w / 2, n = p.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b] = p[i]!, [c, d] = p[(i + 1) % n]!, l = Math.hypot(c - a, d - b); if (l < 1e-6) continue; const nx = (-(d - b) / l) * r, ny = ((c - a) / l) * r; out.push(fine(turned([[a + nx, b + ny], [c + nx, d + ny], [c - nx, d - ny], [a - nx, b - ny]]))); }
  p.forEach(([x, y], i) => { const a = p[i - 1] ?? (closed ? p[n - 1] : undefined), b = p[i + 1] ?? (closed ? p[0] : undefined); if (a && b) { const t = Math.atan2(b[1] - y, b[0] - x) - Math.atan2(y - a[1], x - a[0]); if (Math.abs(Math.sin(t)) < 0.004 && Math.cos(t) > 0) return; } const m = 14; out.push(Float32Array.from(Array.from({ length: m * 2 }, (_, j) => { const u = (Math.floor(j / 2) / m) * 2 * Math.PI; return j % 2 ? y + r * Math.sin(u) : x + r * Math.cos(u); }))); });
  return out;
};
export type DrawOpt = { x: number; y: number; s?: number; rot?: number; ink?: Ink; /** px of the line, 9 */ weight?: number; /** what is inside the outline: nothing, or a colour that hides what lies behind */ inside?: Ink };
const DRAW = new Set("x y s rot ink weight inside".split(" "));
/** Prints a form. x, y is where its own 0,0 lies, s its scale (the line keeps its weight), rot in degrees. */
export const draw = (form: Form, o: DrawOpt): Item => {
  for (const k of Object.keys(o)) if (!DRAW.has(k)) throw new Error(`draw(${form.name ?? "form"}): "${k}" is not known. Use ${[...DRAW].join(", ")}`);
  if (![o.x, o.y].every(Number.isFinite)) throw new Error(`draw(${form.name ?? "form"}): x and y must be numbers`);
  const a = ((o.rot ?? 0) * Math.PI) / 180, s = o.s ?? 1, m = (p: Pt[]) => p.map(([x, y]) => [o.x + s * (x * Math.cos(a) - y * Math.sin(a)), o.y + s * (x * Math.sin(a) + y * Math.cos(a))] as Pt), ink = o.ink ?? "ink", out: Item[] = [];
  if (o.inside && form.body) out.push({ kind: "print", polys: [fine(m(form.body))], ink: o.inside });
  const polys = [...(form.areas ?? []).map((p) => fine(turned(m(p)))), ...(form.strokes ?? []).flatMap((l) => stroke(m(l.p), l.w ?? o.weight ?? 9, l.closed))];
  if (polys.length) out.push({ kind: "print", polys, ink });
  return out;
};

// forms: middle at 0,0 unless said otherwise
const rect = (w: number, h: number): Pt[] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const arc = (r: number, a0: number, a1: number, rx = r, n = 40): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [rx * Math.cos(a), r * Math.sin(a)]; });
/** A closed envelope seen from behind; flap 0 to 1: how deep the flap comes down; negative: it stands open. */
export const envelope = (w = 200, h = 130, flap = 0.58): Form => ({ name: "envelope", body: flap < 0 ? [[-w / 2, -h / 2], [0, -h / 2 + flap * h], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] : rect(w, h), strokes: [{ p: rect(w, h), closed: true }, { p: [[-w / 2, -h / 2], [0, -h / 2 + flap * h], [w / 2, -h / 2]] }] });
/** A sheet with lines of writing on it, each a share of the width. */
export const letter = (w = 150, h = 180, lines: number[] = [0.7, 0.7, 0.4]): Form => ({ name: "letter", body: rect(w, h), strokes: [{ p: rect(w, h), closed: true }, ...lines.map((l, i) => ({ p: [[-w * 0.36, -h / 2 + (h * (i + 1)) / (lines.length + 1)], [-w * 0.36 + w * 0.72 * l, -h / 2 + (h * (i + 1)) / (lines.length + 1)]] as Pt[] }))] });
/** A plain house on the ground: 0,0 is the middle of its foot. door: with a door. */
export const house_ = (w = 200, h = 210, door = true): Form => ({ name: "houseForm", body: [[-w / 2, 0], [-w / 2, -h * 0.58], [0, -h], [w / 2, -h * 0.58], [w / 2, 0]], strokes: [{ p: [[-w / 2, 0], [-w / 2, -h * 0.58], [0, -h], [w / 2, -h * 0.58], [w / 2, 0]], closed: true }, ...(door ? [{ p: [[-w * 0.13, 0], [-w * 0.13, -h * 0.34], [w * 0.13, -h * 0.34], [w * 0.13, 0]] as Pt[] }] : [])] });
export const houseForm = house_;
export const box = (w: number, h = w): Form => ({ name: "box", body: rect(w, h), strokes: [{ p: rect(w, h), closed: true }] });
/** A full rectangle; 0,0 is its middle. */
export const slab = (w: number, h: number): Form => ({ name: "slab", areas: [rect(w, h)] });
export const circle = (r: number): Form => ({ name: "circle", body: arc(r, 0, 360).slice(0, -1), strokes: [{ p: arc(r, 0, 360).slice(0, -1), closed: true }] });
export const dot = (r: number): Form => ({ name: "dot", areas: [arc(r, 0, 360).slice(0, -1)] });
export const line = (...p: Pt[]): Form => ({ name: "line", strokes: [{ p }] });
/** A smooth way through points. */
export const curve = (...p: Pt[]): Form => { const o: Pt[] = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] ?? p[i]!, b = p[i]!, c = p[i + 1]!, d = p[i + 2] ?? c; for (let k = 0; k < 14; k++) { const t = k / 14; o.push([0, 1].map((h) => 0.5 * (2 * b[h]! + (c[h]! - a[h]!) * t + (2 * a[h]! - 5 * b[h]! + 4 * c[h]! - d[h]!) * t * t + (3 * b[h]! - a[h]! - 3 * c[h]! + d[h]!) * t ** 3)) as Pt); } } return { name: "curve", strokes: [{ p: [...o, p[p.length - 1]!] }] }; };
/** Dashes along points: a way that was flown. */
export const trail = (p: Pt[], dash = 16, gap = 16): Form => { const s: { p: Pt[] }[] = []; let d = 0, on: Pt[] = [p[0]!]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1]!, [c, e] = p[i]!, l = Math.hypot(c - a, e - b), n = Math.ceil(l / 2); for (let k = 1; k <= n; k++) { const was = d % (dash + gap) < dash; d += l / n; const is = d % (dash + gap) < dash, q: Pt = [a + ((c - a) * k) / n, b + ((e - b) * k) / n]; if (is) on.push(q); if (was && !is) { s.push({ p: [on[0]!, on[on.length - 1]!] }); on = []; } } } if (on.length > 1) s.push({ p: [on[0]!, on[on.length - 1]!] }); return { name: "trail", strokes: s }; };
/** Points to the right, 0,0 is its tip. */
export const arrow = (l = 160, head = 40): Form => ({ name: "arrow", strokes: [{ p: [[-l, 0], [0, 0]] }, { p: [[-head, -head], [0, 0], [-head, head]] }] });
export const tick = (w = 100): Form => ({ name: "tick", strokes: [{ p: [[-w / 2, 0], [-w * 0.12, w * 0.34], [w / 2, -w * 0.38]] }] });
export const cross = (w = 100): Form => ({ name: "cross", strokes: [{ p: [[-w / 2, -w / 2], [w / 2, w / 2]] }, { p: [[w / 2, -w / 2], [-w / 2, w / 2]] }] });
/** n even bars, heights as shares of h; 0,0 is the left foot. */
export const bars = (heights: number[], w = 300, h = 200, gap = 0.35): Form => { const s = w / heights.length; return { name: "bars", areas: heights.map((v, i) => [[i * s, 0], [i * s, -h * v], [(i + 1 - gap) * s, -h * v], [(i + 1 - gap) * s, 0]]) }; };
/** Sun, clock, wheel: a ring with n rays outside. */
export const sun = (r = 60, n = 10): Form => ({ name: "sun", body: arc(r, 0, 360).slice(0, -1), strokes: [{ p: arc(r, 0, 360).slice(0, -1), closed: true }, ...Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return { p: [[1.35 * r * Math.cos(a), 1.35 * r * Math.sin(a)], [1.75 * r * Math.cos(a), 1.75 * r * Math.sin(a)]] as Pt[] }; })] });
/** Any outline of your own. area: filled. */
export const shape = (p: Pt[], area = false): Form => ({ name: "shape", body: p, ...(area ? { areas: [p] } : { strokes: [{ p, closed: true }] }) });
export const flat = (items: Item[]): (Print | Fill)[] => items.flatMap((i) => (Array.isArray(i) ? flat(i) : [i]));

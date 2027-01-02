import gabarito from "./type/gabarito.json";
import rubik from "./type/rubik.json";
import onest from "./type/onest.json";
import bricolage from "./type/bricolage.json";

type Face = { upm: number; cap: number; xh: number; space: number; glyphs: Record<string, { o: string; p: number[]; a: number; b: number[] }>; kern: Record<string, number> };
/** One line per face. Make the file with tools/type_outlines.py. */
const read = (file: { face: string }) => JSON.parse(file.face) as Face;
export const FONTS = { gabarito: read(gabarito), rubik: read(rubik), onest: read(onest), bricolage: read(bricolage) };
export type FontName = keyof typeof FONTS;
export type Pt = [number, number];
/** A drawing as closed lines of points round its own middle. */
export type Shape = { loops: Pt[][]; w: number; h: number; x0: number; y0: number; /** each sign of a text with the middle and size of its ink */ signs?: { c: string; x: number; y: number; w: number; h: number }[] };

const face = (font: FontName) => { const f = FONTS[font]; if (!f) throw new Error(`font "${font}": known are ${Object.keys(FONTS).join(", ")}`); return f; };
const memo = new Map<string, Shape>();
/** Words as points, in the middle of 0,0. Lines are broken with \n. The height used for the middle is that of the capitals, so a g or y does not push a word up. */
export const typed = (text: string, font: FontName, size: number, { track = 0, leading = 1.04, align = "c" as "c" | "l" | "r" } = {}): Shape => {
  const key = [text, font, size, track, leading, align].join("|"), had = memo.get(key); if (had) return had;
  const f = face(font), k = size / f.upm, lines = text.split("\n"), cap = f.cap * k, step = size * leading, loops: Pt[][] = [], signs: NonNullable<Shape["signs"]> = [], n = 7;
  const wide = lines.map((l) => { let x = 0; for (let i = 0; i < l.length; i++) { const c = l[i]!; if (c === " ") x += f.space; else { const g = f.glyphs[c]; if (!g) throw new Error(`the sign "${c}" in "${text}" is not in ${font}`); x += g.a; } x += (f.kern[c + (l[i + 1] ?? "")] ?? 0) + (i < l.length - 1 ? track * f.upm : 0); } return x * k; });
  const w = Math.max(...wide), h = cap + step * (lines.length - 1);
  let ax = Infinity, bx = -Infinity;
  lines.forEach((l, row) => {
    let x = align === "l" ? -w / 2 : align === "r" ? w / 2 - wide[row]! : -wide[row]! / 2; const y = -h / 2 + cap + row * step;
    // optical edges: the ink, not the advance width, stands in the middle
    for (let i = 0; i < l.length; i++) {
      const c = l[i]!;
      if (c !== " ") {
        const g = f.glyphs[c]!; let q = 0, loop: Pt[] = [], px = 0, py = 0;
        const P = (a: number, b: number): Pt => [x + a * k, y - b * k];
        signs.push({ c, x: x + ((g.b[0]! + g.b[2]!) / 2) * k, y: y - ((g.b[1]! + g.b[3]!) / 2) * k, w: (g.b[2]! - g.b[0]!) * k, h: (g.b[3]! - g.b[1]!) * k });
        ax = Math.min(ax, x + g.b[0]! * k); bx = Math.max(bx, x + g.b[2]! * k);
        for (const o of g.o) {
          const p = g.p;
          if (o === "M") { loop = [P(p[q]!, p[q + 1]!)]; px = p[q]!; py = p[q + 1]!; q += 2; }
          else if (o === "L") { loop.push(P(p[q]!, p[q + 1]!)); px = p[q]!; py = p[q + 1]!; q += 2; }
          else if (o === "Q") { const [a, b, c2, d] = p.slice(q, q + 4) as [number, number, number, number]; for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; loop.push(P(u * u * px + 2 * u * t * a + t * t * c2, u * u * py + 2 * u * t * b + t * t * d)); } px = c2; py = d; q += 4; }
          else if (o === "C") { const [a, b, c2, d, e, g2] = p.slice(q, q + 6) as [number, number, number, number, number, number]; for (let j = 1; j <= n * 2; j++) { const t = j / n / 2, u = 1 - t; loop.push(P(u * u * u * px + 3 * u * u * t * a + 3 * u * t * t * c2 + t * t * t * e, u * u * u * py + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * g2)); } px = e; py = g2; q += 6; }
          else if (loop.length) { loops.push(loop); loop = []; }
        }
        if (loop.length) loops.push(loop);
        x += g.a * k;
      } else x += f.space * k;
      x += ((f.kern[c + (l[i + 1] ?? "")] ?? 0) + track * f.upm) * k;
    }
  });
  const dx = align === "c" && ax < bx ? -(ax + bx) / 2 : 0;
  if (dx) for (const l of loops) for (const p of l) p[0] += dx;
  if (dx) for (const q of signs) q.x += dx;
  const out = { loops, w: ax < bx ? bx - ax : w, h, x0: -w / 2, y0: -h / 2, signs };
  memo.set(key, out); return out;
};
/** The size at which a text is `w` wide. */
export const fit = (text: string, w: number, font: FontName, o: { track?: number } = {}) => (100 * w) / typed(text, font, 100, o).w;

/** Where one sign of a text stands, from the middle of the text: signAt("Mailinfra.co", ".", "hanken", 158) gives x, y, w, h. For a round card that lands as the full stop. */
export const signAt = (text: string, sign: string, font: FontName, size: number, o: { track?: number; nth?: number } = {}) => { const s = typed(text, font, size, { track: o.track }).signs!.filter((q) => q.c === sign)[o.nth ?? 0]; if (!s) throw new Error(`there is no "${sign}" in "${text}"`); return s; };

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 48): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const bar = (x0: number, y0: number, x1: number, y1: number, t: number): Pt[] => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = ((y1 - y0) / l) * t / 2, ny = (-(x1 - x0) / l) * t / 2; return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]; };
/** Plain forms, all in a square of 1 round 0,0. Add one here and it is known everywhere. */
export const FORMS = {
  dot: () => [arc(0, 0, 0.5, 0, 360)],
  ring: () => [arc(0, 0, 0.5, 0, 360), arc(0, 0, 0.33, 360, 0)],
  half: () => [arc(0, 0.25, 0.5, 180, 360)],
  quarter: () => [[[-0.5, 0.5] as Pt, ...arc(-0.5, 0.5, 1, 270, 360)]],
  square: () => [[[-0.44, -0.44], [0.44, -0.44], [0.44, 0.44], [-0.44, 0.44]] as Pt[]],
  triangle: () => [[[0, -0.46], [0.5, 0.42], [-0.5, 0.42]] as Pt[]],
  bar: () => [bar(-0.5, 0, 0.5, 0, 0.16)],
  bars: () => [bar(-0.5, -0.3, 0.5, -0.3, 0.14), bar(-0.5, 0, 0.5, 0, 0.14), bar(-0.5, 0.3, 0.1, 0.3, 0.14)],
  tick: () => [[[-0.5, 0.04], [-0.38, -0.09], [-0.14, 0.15], [0.38, -0.37], [0.5, -0.25], [-0.14, 0.39]] as Pt[]],
  cross: () => [[[-0.42, -0.3], [-0.3, -0.42], [0, -0.12], [0.3, -0.42], [0.42, -0.3], [0.12, 0], [0.42, 0.3], [0.3, 0.42], [0, 0.12], [-0.3, 0.42], [-0.42, 0.3], [-0.12, 0]] as Pt[]],
  /** the flap line of an envelope, for a label of 1.5 to 1 */
  flap: () => [[[-0.5, -0.33], [-0.455, -0.39], [0, -0.03], [0.455, -0.39], [0.5, -0.33], [0, 0.065]] as Pt[]],
  arrow: () => [[[-0.5, -0.08], [0.2, -0.08], [0.02, -0.28], [0.14, -0.4], [0.52, 0], [0.14, 0.4], [0.02, 0.28], [0.2, 0.08], [-0.5, 0.08]] as Pt[]],
} satisfies Record<string, () => Pt[][]>;
export type Form = keyof typeof FORMS;
export const formed = (name: Form, size: number): Shape => {
  const make = FORMS[name]; if (!make) throw new Error(`form "${name}": known are ${Object.keys(FORMS).join(", ")}`);
  const loops = (make() as Pt[][]).map((l) => l.map(([x, y]) => [x * size, y * size] as Pt)), xs = loops.flat().map((p) => p[0]), ys = loops.flat().map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  return { loops, w, h, x0: Math.min(...xs), y0: Math.min(...ys) };
};

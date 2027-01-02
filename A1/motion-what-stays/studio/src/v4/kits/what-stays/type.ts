import { FACES } from "./faces";

/** Sets one text as outlines with real word boxes: kerning, ligatures, best line breaks. The same numbers in the browser and in the check. */
export type Glyph = [adv: number, d: string, area: number, x0: number, y0: number, x1: number, y1: number];
export type Face = { name: string; upm: number; space: number; xh: number; cap: number; asc: number; desc: number; glyphs: Record<string, Glyph>; lig: Record<string, Glyph>; kern: Record<string, number> };
export type FaceName = keyof typeof FACES;
export const face = (name: string): Face => {
  const f = (FACES as unknown as Record<string, Face>)[name];
  if (!f) throw new Error(`there is no face "${name}". Faces: ${Object.keys(FACES).join(" ")}`);
  return f;
};
/** Straight quotes become printed ones, three dots one sign, a hyphen between spaces a dash. */
export const print = (s: string) => s.replace(/\.\.\./g, "…").replace(/ - /g, " – ").replace(/(^|[\s([{:—–“])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s([{:—–“])'/g, "$1‘").replace(/'/g, "’");

/** One letter (or ligature) of a word: first and last character it stands for, x and ink edges from the left edge of its run, in px at size 1. */
export type Sign = { i: number; n: number; d: string; x: number; x0: number; x1: number; w: number };
export type Word = { i: number; text: string; line: number; x: number; y: number; w: number; signs: Sign[] };
/** Letters of a run of text, from x = 0, size 1 px. `split`: no ligature across these places. */
export const signsOf = (text: string, F: Face, track = 0, split?: Set<number>, missing?: Set<string>) => {
  const out: Sign[] = [], u = 1 / F.upm; let x = 0, prev = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === " " || c === "~") { x += F.space * u + track; prev = ""; continue; }
    let g: Glyph | undefined, n = 1;
    if (!track) for (const m of [3, 2]) { const t = text.slice(i, i + m); if (t.length === m && F.lig[t] && ![...Array(m - 1)].some((_, q) => split?.has(i + q + 1))) { g = F.lig[t]; n = m; break; } }
    g ??= F.glyphs[c];
    if (!g) { missing?.add(c); g = F.glyphs["?"]!; }
    if (prev) x += (F.kern[prev + c] ?? 0) * u;
    out.push({ i, n, d: g[1], x, x0: x + g[3] * u, x1: x + g[5] * u, w: g[0] * u });
    x += g[0] * u + track; prev = text[i + n - 1]!; i += n - 1;
  }
  return { signs: out, w: x - (out.length ? track : 0) };
};
export type Setting = { text: string; face: string; size: number; width: number; leading: number; x: number; y: number; align: "l" | "c" | "r"; track: number };
/** Word texts as written: "~" glues two words into one. */
export const wordsOf = (text: string) => print(text).split(/\n/).map((l) => l.split(/ +/).filter(Boolean));

export const setText = (s: Setting, splits: Map<number, Set<number>>, missing: Set<string>): Word[] => {
  const F = face(s.face), space = (F.space / F.upm + s.track / 1000) * s.size, out: Word[] = []; let line = 0, wi = 0;
  for (const para of wordsOf(s.text)) {
    const ws = para.map((t) => { const i = wi++, r = signsOf(t.replace(/~/g, " "), F, s.track / 1000, splits.get(i), missing); return { i, text: t.replace(/~/g, " "), w: r.w * s.size, signs: r.signs }; });
    if (!ws.length) { line++; continue; }
    // breaks with the least sum of squared gaps
    const n = ws.length, cost = new Array<number>(n + 1).fill(Infinity), from = new Array<number>(n + 1).fill(0); cost[0] = 0;
    for (let j = 1; j <= n; j++) {
      let w = 0;
      for (let i = j - 1; i >= 0; i--) {
        w += ws[i]!.w + (i < j - 1 ? space : 0);
        const room = s.width - w;
        if (room < 0 && i < j - 1) break;
        const c = cost[i]! + (room < 0 ? 1e6 : j === n ? (j - i === 1 && n > 4 ? 0.3 : 0) : (room / s.width) ** 2);
        if (c < cost[j]!) { cost[j] = c; from[j] = i; }
      }
    }
    const rows: (typeof ws)[] = []; for (let j = n; j > 0; j = from[j]!) rows.unshift(ws.slice(from[j]!, j));
    for (const row of rows) {
      const free = s.width - row.reduce((a, w, q) => a + w.w + (q ? space : 0), 0);
      let x = s.x + (s.align === "c" ? free / 2 : s.align === "r" ? free : 0) - (s.align === "l" ? row[0]!.signs[0]!.x0 * s.size * 0.6 : 0);   // the left edge is hung by eye: most of the side bearing goes
      for (const w of row) { out.push({ ...w, line, x, y: s.y + line * s.leading * s.size }); x += w.w + space; }
      line++;
    }
  }
  return out;
};
/** Width in px of one line in a face at a size. */
export const widthOf = (text: string, name: FaceName, size: number) => { const r = signsOf(print(text), face(name)); return r.signs.length ? (r.signs[r.signs.length - 1]!.x1 - r.signs[0]!.x0) * size : 0; };
/** Size at which one line is so many px wide. */
export const fit = (text: string, width: number, name: FaceName) => (100 * width) / widthOf(text, name, 100);

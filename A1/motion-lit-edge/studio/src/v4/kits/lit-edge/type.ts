import opentype from "opentype.js";
import { flattenSvg, late, Path, Sub } from "./path";

const fonts = new Map<string, opentype.Font>();
/** Put a font's bytes in once; after that everything is synchronous. */
export const addFont = (file: string, data: ArrayBuffer) => { fonts.set(file, opentype.parse(data)); };
export const hasFont = (file: string) => fonts.has(file);
const get = (file: string) => { const f = fonts.get(file); if (!f) throw new Error(`font "${file}" is not loaded. It must lie in studio/public/fonts/ and be named in look.font or in the "font" of a word`); return f; };
export type Glyph = { ch: string; d: string; x0: number; x1: number; y0: number; y1: number; row: number };
export type Setting = { glyphs: Glyph[]; box: [number, number, number, number]; size: number };
const caps = new Map<string, number>();
/** Height of a capital as a share of the em. */
export const capOf = (file: string) => { let c = caps.get(file); if (!c) { const f = get(file), b = f.charToGlyph("H").getBoundingBox(); c = b.y2 / f.unitsPerEm; caps.set(file, c); } return c; };
const settings = new Map<string, Setting>();
/** Letters as outlines round 0,0: base line of the first row at y 0. size is the font size in px; track in thousandths of it. */
export const setText = (text: string, size: number, file: string, align: "l" | "c" | "r" = "c", track = 0, leading = 1.08): Setting => {
  const key = [text, size, file, align, track, leading].join("|"), had = settings.get(key); if (had) return had;
  const font = get(file), k = size / font.unitsPerEm, glyphs: Glyph[] = [];
  text.split("\n").forEach((row, r) => {
    const gs = font.stringToGlyphs(row), xs: number[] = []; let x = 0;
    gs.forEach((g, i) => { xs.push(x); x += (g.advanceWidth ?? 0) * k + (i < gs.length - 1 ? font.getKerningValue(g, gs[i + 1]!) * k + (track / 1000) * size : 0); });
    // aligned on the black of the letters, not on their side bearings
    const first = gs[0]?.getBoundingBox(), last = gs[gs.length - 1], lb = last?.getBoundingBox(), left = first ? first.x1 * k : 0, right = last && lb ? xs[xs.length - 1]! + lb.x2 * k : x, dx = align === "l" ? -left : align === "r" ? -right : -(left + right) / 2, y = r * size * leading;
    gs.forEach((g, i) => { const p = g.getPath(xs[i]! + dx, y, size), b = g.getBoundingBox(); if (b.x1 === b.x2) return; glyphs.push({ ch: row[i] ?? "", d: p.toPathData(2), x0: xs[i]! + dx + b.x1 * k, x1: xs[i]! + dx + b.x2 * k, y0: y - b.y2 * k, y1: y - b.y1 * k, row: r }); });
  });
  if (!glyphs.length) throw new Error(`"${text}" has no letters to set`);
  const out: Setting = { glyphs, size, box: [Math.min(...glyphs.map((g) => g.x0)), Math.min(...glyphs.map((g) => g.y0)), Math.max(...glyphs.map((g) => g.x1)), Math.max(...glyphs.map((g) => g.y1))] };
  settings.set(key, out); return out;
};
export const lacks = (text: string, file: string) => { const f = get(file); return [...new Set([...text.replace(/\s/g, "")].filter((c) => f.charToGlyphIndex(c) === 0))]; };
/** The outline of a word as a way for the light: letter after letter. Same numbers as a word of the film. */
export const letters = (text: string, size: number, file: string, align: "l" | "c" | "r" = "c", track = 0): Path => late("letters", () => setText(text, size, file, align, track).glyphs.flatMap((g): Sub[] => flattenSvg(g.d)));
/** The size at which a text is `width` px wide. Only after the fonts are in: in a check or inside a component. */
export const fit = (text: string, width: number, file: string, track = 0) => { const b = setText(text, 100, file, "c", track).box; return (100 * width) / (b[2] - b[0]); };

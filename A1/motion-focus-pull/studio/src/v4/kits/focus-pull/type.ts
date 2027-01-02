import { FACES } from "./faces";

export type FaceName = keyof typeof FACES;
type Glyph = [number, string, [number, number, number, number]];
type Face = { family: string; cap: number; x: number; glyphs: Record<string, Glyph>; kern: Record<string, number> };
export const faceOf = (name: string): Face => {
  const f = (FACES as unknown as Record<string, Face>)[name];
  if (!f) throw new Error(`no face "${name}": there are ${Object.keys(FACES).join(", ")}; bake another one with tools/face.py`);
  return f;
};
/** One letter of a text: its outline, where it stands, its real bounds. Units: 1000 = the size. */
export type Letter = { c: string; x: number; y: number; d: string; box: [number, number, number, number] };
/** Sets a text. Lines are aligned on their ink, not on the empty sides of the letters. */
export const set = (text: string, face: string, { align = "c", track = 0, lead = 1 }: { align?: "c" | "l" | "r"; track?: number; lead?: number } = {}) => {
  const F = faceOf(face), all: Letter[] = [];
  text.split("\n").forEach((line, row) => {
    let x = 0; const out: Letter[] = [], cs = [...line];
    cs.forEach((c, i) => {
      const g = F.glyphs[c]; if (!g) throw new Error(`"${text}": the face ${face} has no letter "${c}"`);
      if (i) x += (F.kern[cs[i - 1]! + c] ?? 0) + track;
      if (c !== " ") out.push({ c, x, y: row * lead * 1000, d: g[1], box: [x + g[2][0], row * lead * 1000 + g[2][1], x + g[2][2], row * lead * 1000 + g[2][3]] });
      x += g[0];
    });
    if (!out.length) return;
    const a = Math.min(...out.map((l) => l.box[0])), b = Math.max(...out.map((l) => l.box[2])), dx = align === "l" ? -a : align === "r" ? -b : -(a + b) / 2;
    for (const l of out) all.push({ ...l, x: l.x + dx, box: [l.box[0] + dx, l.box[1], l.box[2] + dx, l.box[3]] });
  });
  return all;
};
export const boxOf = (ls: { box: [number, number, number, number] }[]): [number, number, number, number] => [Math.min(...ls.map((l) => l.box[0])), Math.min(...ls.map((l) => l.box[1])), Math.max(...ls.map((l) => l.box[2])), Math.max(...ls.map((l) => l.box[3]))];
/** The size at which a text is `wide` px from ink to ink. */
export const fit = (text: string, wide: number, face: string, track = 0) => { const b = boxOf(set(text, face, { track })); return (wide * 1000) / (b[2] - b[0]); };
/** Its width in px at a size. */
export const widthOf = (text: string, face: string, size: number, track = 0) => { const b = boxOf(set(text, face, { track })); return ((b[2] - b[0]) * size) / 1000; };
/** Where a letter stands, in px from the thing's x, y: middle and size of its ink, and for o, O, e the middle of the hole. n counts letters without spaces. */
export const letterAt = (text: string, n: number, face: string, size: number, o: { align?: "c" | "l" | "r"; track?: number; lead?: number } = {}) => { const l = set(text, face, o)[n]; if (!l) throw new Error(`"${text}" has no letter ${n}`); const [a, b, c, d] = l.box.map((v) => (v * size) / 1000) as [number, number, number, number]; return { x: (a + c) / 2, y: (b + d) / 2, w: c - a, h: d - b }; };

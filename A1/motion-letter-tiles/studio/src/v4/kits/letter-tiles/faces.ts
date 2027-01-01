import funnel from "./funnel.json";
import gothic from "./gothic.json";
import hanken from "./hanken.json";
import parkin from "./parkin.json";

type Glyph = { d: string; a: number; b: number[] };
export type Cut = { cap: number; xh: number; space: number; glyphs: Record<string, Glyph>; kern: Record<string, number> };
type Face = { tile: Cut; text: Cut };
/** One line for every face made with tools/type_outlines.py. */
export const FACES = { hanken: hanken as Face, gothic: gothic as Face, funnel: funnel as Face, parkin: parkin as Face };
export type FaceName = keyof typeof FACES;

const get = (cut: Cut, ch: string) => {
  const g = cut.glyphs[ch];
  if (!g) throw new Error(`the face has no sign "${ch}"`);
  return g;
};
/** A letter for a tile: middle of its ink across, cap height up and down; marks such as . and , stay on the base line. `cap` = height of a capital in px. */
export const letterPath = (face: FaceName, ch: string, cap: number) => {
  const cut = FACES[face].tile, g = get(cut, ch), k = cap / cut.cap;
  return { d: g.d, k, x: (-(g.b[0]! + g.b[2]!) / 2) * k, y: cap / 2, w: (g.b[2]! - g.b[0]!) * k };
};
/** A plain line with kerning. `size` = height of a capital in px. */
export const setLine = (face: FaceName, text: string, size: number) => {
  const cut = FACES[face].text, k = size / cut.cap;
  let x = 0, before = "";
  const signs: { d: string; x: number }[] = [];
  for (const ch of text) {
    if (ch === " ") { x += cut.space; before = ""; continue; }
    const g = get(cut, ch);
    x += cut.kern[before + ch] ?? 0;
    signs.push({ d: g.d, x: x * k });
    x += g.a; before = ch;
  }
  return { signs, k, w: x * k };
};

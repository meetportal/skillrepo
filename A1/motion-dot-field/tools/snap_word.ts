/** Set words so that their strokes fall on the columns and rows of a still grid: fewer half swollen dots, cleaner letters.
 *    cd studio && bun ../tools/snap_word.ts spam 430 74 780 20 [face] [weight]        word, size, left edge, y (middle), gap
 *  Tries small changes of size, weight and y, and moves every letter by less than half a gap onto its columns.
 *  Prints a Lettering with `pairs` to copy into film.ts. Two words that must share a size: "Mail:428,infra:770" as the word, any y. */
import { Lettering, setWord, textSource } from "../studio/src/v4/kits/dot-field/core";
const [text, size, left, y, g, font = "overpass", wt = "800"] = process.argv.slice(2);
if (!g) { console.error("usage: bun ../tools/snap_word.ts <word> <size> <left> <y> <gap> [face] [weight]"); process.exit(1); }
const G = +g, L = +left!, mid = (v: number) => Math.floor(v / G) * G + G / 2;
const words = text!.split(",").map((q) => { const [w, at] = q.split(":"); return [w!, at ? +at : +y!] as const; });
const grey = (ch: string, p: Lettering) => { // one letter alone: share of half swollen dots
  const { line, x, y: b } = setWord(ch, p), s = textSource(ch, { ...p, soft: G * 0.8 });
  let soft = 0, all = 1e-9;
  for (let u = mid(x + line.x0) - G; u < x + line.x1 + G; u += G) for (let v = mid(b + line.top) - G; v < b + line.bottom + G; v += G) { const q = s(u, v, 0); soft += Math.min(q, 1 - q); all += q; }
  return [soft, all] as const;
};
const step = 2;
const best: { v: number; say: string }[] = [];
for (let wght = +wt - 60; wght <= Math.min(900, +wt + 60); wght += 30) for (let sz = +size! - 14; sz <= +size! + 14; sz += 4) {
  let sum = 0, area = 0; const say: string[] = [];
  for (const [w, at] of words) {
    let top = { v: Infinity, a: 1, say: "" };
    for (let dy = -G / 2; dy < G / 2; dy += step) {
      const p: Lettering = { font, wght, size: sz, x: L, y: at + dy, align: "l" }, full = setWord(w, p), pairs: Record<string, number> = {};
      let v = 0, a = 0, moved = 0;
      full.line.glyphs.forEach((gl, i) => {
        let hit = { v: Infinity, a: 0, dx: 0 };
        for (let dx = -8; dx <= 8; dx += step) { // the letter alone, on the baseline of the word
          const lone = setWord(gl.ch, { ...p, y: 0 }), up = full.y - lone.y;
          const [q, r] = grey(gl.ch, { ...p, x: full.x + gl.x0 + dx, y: up });
          if (q + Math.abs(dx) * 0.02 < hit.v) hit = { v: q + Math.abs(dx) * 0.02, a: r, dx };
        }
        v += hit.v; a += hit.a;
        if (i) { const key = w[i - 1]! + gl.ch; pairs[key] = +((hit.dx - moved) / sz).toFixed(4); } else pairs.first = hit.dx;
        moved = hit.dx;
      });
      if (v < top.v) { const { first, ...rest } = pairs; top = { v, a, say: `{ font: "${font}", wght: ${wght}, size: ${sz}, x: ${L + first!}, y: ${at + dy}, align: "l", pairs: ${JSON.stringify(rest)} }   // ${w}` }; }
    }
    sum += top.v; area += top.a; say.push(top.say);
  }
  best.push({ v: sum / area, say: say.join("\n") });
}
best.sort((a, b) => a.v - b.v).slice(0, 2).forEach((b) => console.log(`${b.v.toFixed(3)}\n${b.say}`));

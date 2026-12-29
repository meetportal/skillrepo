// Which sizes can a word have and still fill the column by its width axis? Font size for fitRow, height of the l for standRow.
//   bun living_sizes.ts <face> <width> <stem px or 0> <word> [word ...]        faces: science roboto google
import { FaceName, shapeOf, sizeRange } from "./src/v4/kits/living-type/letters";
const [face, width, stem, ...words] = process.argv.slice(2);
if (!words.length) { console.error("usage: bun living_sizes.ts <face> <width> <stem px or 0> <word> [word ...]"); process.exit(1); }
const tall = -shapeOf("l", { face: face as FaceName, size: 1 * 1000 }).y0 / 1000;
for (const w of words) {
  const [a, b] = sizeRange(w, { face: face as FaceName, wght: 500, track: -0.012 }, Number(width), Number(stem) || undefined);
  console.log(`${w.padEnd(18)} size ${a} to ${b} px, height for standRow ${Math.round(a * tall)} to ${Math.round(b * tall)} px`);
}

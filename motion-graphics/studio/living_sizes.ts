// Which sizes can a word have and still fill the column by its width axis?
//   bun living_sizes.ts <face> <width> <stem px or 0> <word> [word ...]        faces: science roboto google
import { FaceName, sizeRange } from "./src/v4/kits/living-type/letters";
const [face, width, stem, ...words] = process.argv.slice(2);
if (!words.length) { console.error("usage: bun living_sizes.ts <face> <width> <stem px or 0> <word> [word ...]"); process.exit(1); }
for (const w of words) { const [a, b] = sizeRange(w, { face: face as FaceName, wght: 500, track: -0.012 }, Number(width), Number(stem) || undefined); console.log(`${w.padEnd(18)} ${a} to ${b} px`); }

/** Writes bed and sounds into film.json. bun studio/src/v4/reel247/sound.ts reels/247-english-shape-posters/film.json
 *  Beat 18 frames. Six notes, one for each word; they come back when the wall is seen and, changed, when the lights go on. */
import { readFileSync, writeFileSync } from "node:fs";
import { T } from "./film";
type S = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; room?: number };
const out: S[] = [], add = (f: number, s: string, note = "D4", db = -24, more: Partial<S> = {}) => { out.push({ f, s, note, db, ...more }); };
const MOTIF = ["D4", "A4", "E5", "B4", "F#4", "D5"], LAND = [9, 64, 102, 159, 191, 228], ROOT = ["D2", "A2", "E2", "G2", "A2", "D2"];
LAND.forEach((f, i) => { add(f, i ? "tom" : "thud", ROOT[i], i ? -20 : -15); add(f, "pluck", MOTIF[i], -21, { pan: [-0.2, 0.25, 0.1, 0.1, -0.25, -0.1][i], room: 0.24 }); });
// what the shapes do on the way
add(4, "air", "D4", -31, { len: 8, pan: -0.4 });
[57, 60, 63].forEach((f, i) => add(f, "tick", ["D4", "F#4", "A4"][i], -31, { pan: -0.3 + i * 0.3 }));
add(97, "draw", "A3", -31, { len: 16, to: "E3" });
add(153, "tap", "A3", -27);
[185, 188, 191, 194].forEach((f, i) => add(f, "tick", ["D5", "B4", "A4", "F#4"][i], -31, { pan: 0.3 - i * 0.15 }));
add(223, "tap", "D3", -26);
// the pulse: runs with the posters, stops when the wall is to be read
for (let f = 18; f < T.wall; f += 18) if (f % 36 === 18) add(f, "rim", "D4", -33, { pan: 0.15 }); else add(f, "hat", "D4", -39, { pan: -0.15 });
for (let f = 27; f < T.home; f += 18) add(f, "tick", "D4", -37);
add(252, "pluck", "A4", -28); add(288, "pluck", "B4", -28); add(324, "tom", "D2", -26);
// the wall
add(350, "air", "D4", -25, { len: 22 });
[...MOTIF].reverse().forEach((n, i) => add(345 + i * 4, "pluck", n, -26, { pan: 0.4 - i * 0.16, room: 0.3 }));
add(368, "deep", "D2", -22);
// one nail gives, the sheet swings, and goes
add(T.fall, "rim", "D4", -18, { pan: -0.4 });
add(T.fall + 6, "air", "D4", -28, { len: 12, pan: -0.5 }); add(T.fall + 19, "air", "D4", -33, { len: 12, pan: -0.4 });
add(T.fall + 32, "tick", "A4", -24, { pan: -0.4 }); add(T.fall + 43, "air", "D4", -25, { len: 16, pan: -0.4 }); add(T.fall + 52, "thud", "D2", -17, { pan: -0.35 });
// home moves away, the answer hung behind it
add(T.slide, "drag", "D4", -28, { len: 18, pan: 0.35 });
add(T.slide + 13, "tap", "D3", -21, { pan: 0.35 });
add(T.slide + 8, "glass", "F#5", -22, { pan: 0.35, room: 0.35 }); add(T.slide + 16, "glass", "A5", -25, { pan: 0.35, room: 0.35 });
add(T.into + 8, "air", "D4", -26, { len: 20 }); add(T.into + 15, "tom", "G2", -21);
for (let f = 594; f < T.off; f += 18) if (f % 36 === 18) add(f, "rim", "D4", -33, { pan: 0.15 }); else add(f, "hat", "D4", -39, { pan: -0.15 });
add(602, "pluck", "A4", -28); add(634, "pluck", "B4", -28);
// lights out, nothing for a second, then through the door
add(T.off + 1, "click", "D4", -17, { pan: 0.3 });
add(T.end + 7, "deep", "D2", -15); add(T.end + 5, "air", "D4", -27, { len: 14 });
add(T.end + 13, "pluck", "D4", -22, { room: 0.3 });
[18, 21, 24, 27].forEach((d, i) => add(T.end + d, "tap", ["D3", "A3", "B3", "D4"][i], -26, { pan: -0.4 + i * 0.27 }));
[["F#4", 774], ["A4", 792], ["D5", 819]].forEach(([n, f], i) => { add(f as number, "click", "D4", -29, { pan: 0.1 + i * 0.2 }); add((f as number) + 1, "glass", n as string, -20, { pan: 0.1 + i * 0.2, room: 0.35 }); });
const bed = [
  { from: 0, to: 150, chord: ["D2", "A2", "E3"], db: -36, bright: 0.28, fade: 14 },
  { from: 130, to: 232, chord: ["G2", "D3", "A3"], db: -36, bright: 0.28 },
  { from: 214, to: T.fall, chord: ["D2", "A2", "F#3"], db: -35, bright: 0.3, fall: 6 },
  { from: T.slide + 6, to: T.off, chord: ["G2", "D3", "B3"], db: -35, bright: 0.3, fade: 24, fall: 3 },
  { from: T.end + 4, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -34, bright: 0.32, fade: 20, fall: 24 },
];
const file = process.argv[2]!, film = JSON.parse(readFileSync(file, "utf8"));
writeFileSync(file, JSON.stringify({ ...film, bed, sounds: out.sort((a, b) => a.f - b.f) }, null, 1) + "\n");
console.log(out.length, "sounds");

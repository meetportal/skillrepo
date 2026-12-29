/** Writes bed and sounds into film.json. bun studio/src/v4/reel247/sound.ts reels/247-english-shape-posters/film.json
 *  Beat 18 frames. Six notes, one for each word; they come back when the wall is seen and, changed, when the lights go on. */
import { readFileSync, writeFileSync } from "node:fs";
import { T } from "./film";
import { HANGS, LANDS } from "./index";
type S = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; room?: number };
const out: S[] = [], add = (f: number, s: string, note = "D4", db = -24, more: Partial<S> = {}) => { out.push({ f, s, note, db, ...more }); };
const MOTIF = ["D4", "A4", "E5", "B4", "F#4", "D5"], LAND = [9, T.send + 11, T.cold + 13, T.mail + 15, T.from + 11, T.home + 17], ROOT = ["D2", "A2", "E2", "G2", "A2", "D2"];
LAND.forEach((f, i) => { add(f, i % 5 ? "tom" : "thud", ROOT[i], i % 5 ? -20 : -15); add(f, "pluck", MOTIF[i], -21, { pan: [-0.2, 0.25, 0.1, 0.1, -0.25, -0.1][i], room: 0.24 }); });
// what the shapes do on the way
add(4, "air", "D4", -31, { len: 8, pan: -0.4 });
["D4", "F#4", "A4"].forEach((n, i) => add(T.send + 6 + i * 2, "tick", n, -30, { pan: 0.3 - i * 0.3 })); add(T.send + 5, "air", "D4", -30, { len: 12 });
add(T.cold + 4, "draw", "A3", -31, { len: 16, to: "E3" });
add(T.mail + 6, "tap", "A3", -27);
["D5", "B4", "A4", "F#4"].forEach((n, i) => add(T.from + 9 + i * 2, "tick", n, -31, { pan: 0.3 - i * 0.15 }));
add(T.home + 3, "air", "D4", -28, { len: 10, pan: -0.3 }); add(T.home + 11, "tap", "D3", -24, { pan: -0.3 });
// the pulse: runs with the posters, stops when the wall is to be read
for (let f = 18; f < T.wall; f += 18) if (f % 36 === 18) add(f, "rim", "D4", -33, { pan: 0.15 }); else add(f, "hat", "D4", -39, { pan: -0.15 });
for (let f = 27; f < T.home; f += 18) add(f, "tick", "D4", -37);
add(T.home + 32, "pluck", "A4", -27); add(T.home + 58, "pluck", "B4", -27); add(T.home + 81, "tom", "D2", -26);
// the wall
add(T.wall + 7, "air", "D4", -25, { len: 22 });
[...MOTIF].reverse().forEach((n, i) => add(T.wall + 2 + i * 4, "pluck", n, -26, { pan: 0.4 - i * 0.16, room: 0.3 }));
add(T.wall + 25, "deep", "D2", -22);
// one nail gives, the sheet swings, goes, and hits the floor
add(T.fall, "rim", "D4", -18, { pan: -0.4 });
add(T.fall + 6, "air", "D4", -28, { len: 12, pan: -0.5 }); add(T.fall + 19, "air", "D4", -33, { len: 12, pan: -0.4 });
add(T.fall + HANGS, "tick", "A4", -24, { pan: -0.4 }); add(T.fall + HANGS + 8, "air", "D4", -26, { len: 12, pan: -0.4 });
add(T.fall + LANDS, "thud", "D2", -15, { pan: -0.35 }); add(T.fall + LANDS + 5, "tap", "A2", -26, { pan: -0.3 });
// home moves away, the answer hung behind it
add(T.slide, "drag", "D4", -28, { len: 18, pan: 0.35 });
add(T.slide + 13, "tap", "D3", -21, { pan: 0.35 });
add(T.slide + 7, "glass", "F#5", -22, { pan: 0.35, room: 0.35 }); add(T.slide + 15, "glass", "A5", -25, { pan: 0.35, room: 0.35 });
add(T.into + 7, "air", "D4", -26, { len: 20 }); add(T.into + 14, "tom", "G2", -21);
for (let f = 594; f < T.off; f += 18) if (f % 36 === 18) add(f, "rim", "D4", -33, { pan: 0.15 }); else add(f, "hat", "D4", -39, { pan: -0.15 });
add(T.into + 25, "pluck", "A4", -27); add(T.into + 52, "pluck", "B4", -27);
// the light: off, on, off. Nothing for a second, then in through the door
add(T.off + 1, "tick", "D4", -25, { pan: 0.35 }); add(T.off + 6, "tick", "F#4", -27, { pan: 0.35 }); add(T.off + 12, "click", "D4", -16, { pan: 0.35 });
add(T.end + 7, "deep", "D2", -15); add(T.end + 5, "air", "D4", -27, { len: 14 });
add(T.end + 11, "pluck", "D4", -22, { room: 0.3 });
["D3", "A3", "B3", "D4"].forEach((n, i) => add(T.end + 15 + i * 3, "tap", n, -26, { pan: -0.4 + i * 0.27 }));
([["F#4", 762], ["A4", 774], ["D5", 820]] as const).forEach(([n, f], i) => { add(f + 1, "click", "D4", -29, { pan: 0.1 + i * 0.2 }); add(f + 1, "glass", n, -20, { pan: 0.1 + i * 0.2, room: 0.35 }); });
const bed = [
  { from: 0, to: 165, chord: ["D2", "A2", "E3"], db: -36, bright: 0.28, fade: 14 },
  { from: 145, to: T.home + 20, chord: ["G2", "D3", "A3"], db: -36, bright: 0.28 },
  { from: T.home, to: T.fall, chord: ["D2", "A2", "F#3"], db: -35, bright: 0.3, fall: 6 },
  { from: T.slide + 6, to: T.off + 12, chord: ["G2", "D3", "B3"], db: -35, bright: 0.3, fade: 24, fall: 3 },
  { from: T.end + 4, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -34, bright: 0.32, fade: 20, fall: 24 },
];
const file = process.argv[2]!, film = JSON.parse(readFileSync(file, "utf8"));
writeFileSync(file, JSON.stringify({ ...film, bed, sounds: out.sort((a, b) => a.f - b.f) }, null, 1) + "\n");
console.log(out.length, "sounds");

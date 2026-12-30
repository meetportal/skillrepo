import { ball, closed, drift, Film, grid, lightSource, live, most, ripple, soft, swell, textSource, times, turnTo, waveSource, word } from "../kits/dot-field/core";

const face = "rethink", GAP = 32;
export const T = { drop: 14, rain: 62, field: 124, night: 150, calm: 214, flood: 226, day: 244, ball: 246, sleep: 306, stop: 324 };

/** The still grid: a drop falls on it, later a wave crosses it and becomes a word, then all dots swell until they close. */
const field = grid({ cols: 36, rows: 72, gap: GAP, kind: "offset", dot: 3.4 });
const quiet = live(field, (d) => ({ ...d, r: d.r * soft(d.y, 540, 120) }));                 // the field begins softly below the line: no box is cut into it
const rainy = swell(quiet, times((_, y) => soft(y, 540, 120), most(ripple({ at: T.drop, x: 540, y: 900 }), ripple({ at: T.drop + 20, x: 250, y: 1300 }), ripple({ at: T.drop + 32, x: 820, y: 620 }))), { max: 12 });
const NIGHT = { font: face, width: 900, y: 820, wght: 800 };
const night = swell(field, turnTo(waveSource({ angle: 90, length: 700, period: 70 }), textSource("hush", { ...NIGHT, soft: 30 }), T.night, 14), { min: 3.4, max: 14 });
const flooded = swell(field, lightSource({ x: 540, y: 820, r: (f) => Math.max(0, f - T.flood) ** 2 * 5.4, soft: 420 }), { max: closed(GAP) + 1 });
const RAIN = { font: face, width: 860, wght: 800, y: 820 }, SLEEP = { font: face, width: 800, wght: 800, y: 820 };

/** Rain at night, 12 seconds: every part of the kit once. Data only. */
export const film: Film = {
  id: "starter-dot-field", frames: 420, rest_from: 280, face, dots: 2600,
  look: { ground: "#20304F", dot: "#D9E4EA", accent: "#F08A24" },
  looks: [{ at: T.day, look: { ground: "#D9E4EA", dot: "#20304F", accent: "#C4501B" } }],
  start: rainy,
  turns: [
    { at: T.rain, to: live(word("Rain", { ...RAIN, gap: 15 }), drift(2)), len: 22, spread: 12, order: "down", bend: 0.08 },
    { at: T.field, to: night, len: 22, spread: 10, order: "up" },
    { at: T.calm, to: flooded, len: 12, spread: 0, own: true },
    { at: T.day, to: grid({ cols: 36, rows: 72, gap: GAP, kind: "offset", dot: 0.1 }), len: 0 },          // the closed field is the ground now: its dots start again, unseen
    { at: T.ball, to: ball({ n: 1500, r: 290, dot: 6.5 }), len: 24, spread: 12, order: "out" },
    { at: T.sleep, to: word("Sleep", { ...SLEEP, gap: 13 }), len: 24, spread: 12, order: "left" },
  ],
  star: [{ near: [540, 900], keys: [
    { at: 0, x: 540, y: -60, r: 26, c: "accent", len: 1 },
    { at: 1, y: 900, len: T.drop - 1, to: (f) => ({ y: -60 + 960 * Math.min(1, (f / T.drop) ** 2) }) },
    { at: T.rain, home: true, len: 12 },                                 // back into the mass, or it leaves a hole there
    { at: T.stop, x: 966, y: 922, r: 24, c: "accent", len: 14, curve: "land" },
  ] }],
  says: [
    { say: "One drop.", in: 0, out: T.rain, y: 490, size: 84, cut: true },
    { say: "All of it.", in: T.ball + 14, out: T.sleep, y: 490, size: 84 },
  ],
  reads: [
    { word: "Rain", p: RAIN, from: T.rain + 30, to: T.field },
    { word: "hush", p: NIGHT, from: T.night + 14, to: T.calm },
    { word: "Sleep", p: SLEEP, from: T.sleep + 32, to: 420 },
  ],
  bed: [{ from: 0, to: T.day, chord: ["D2", "A2", "F3"], db: -36, fade: 30 }, { from: T.day, to: 420, chord: ["D2", "A2", "F#3"], db: -35, fade: 24 }],
  sounds: [
    { f: T.drop, s: "pluck", note: "D5", db: -26 }, { f: T.drop + 20, s: "tick", note: "A4", db: -30 }, { f: T.drop + 32, s: "tick", note: "F4", db: -30 },
    { f: T.rain + 24, s: "tap", note: "D4", db: -22 }, { f: T.calm, s: "tick", note: "F4", db: -30 }, { f: T.night, s: "tap", note: "A3", db: -24 }, { f: T.flood + 12, s: "air", len: 26, db: -30 }, { f: T.day, s: "deep", note: "D2", db: -24 },
    { f: T.ball + 20, s: "tap", note: "F#4", db: -24 }, { f: T.sleep + 26, s: "tap", note: "A3", db: -22 }, { f: T.stop + 5, s: "pluck", note: "D5", db: -26 },
  ],
};

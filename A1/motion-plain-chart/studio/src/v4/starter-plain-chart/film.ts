import { Film, row } from "../kits/plain-chart/film";

/** A cup of tea, as one honest chart. No voice: the line is the clock. */
export const film: Film = {
  id: "starter-plain-chart", frames: 585,
  look: { ground: "#F3C64B", ink: "#2A1A3E", quiet: "#E3B23A", accent: "#AE2A17", pale: "#FBE9B7", font: "schibsted", wght: 700 },
  plot: [90, 600, 900, 620],
  views: [
    { at: 0, x: [0, 10], y: [0, 10] },
    { at: 96, x: [0, 24], len: 26 },
    { at: 350, x: [-0.6, 2.6], y: [0, 5], len: 0 },
  ],
  axis: { x: { words: [[0, "poured"], [19.5, "later"]] }, y: { rules: true, side: "high", words: [[9, "too hot"], [5, "just right"], [1, "cold"]] }, in: 4, out: 306 },
  ranges: [{ data: [[0, 4.2, 5.8], [24, 4.2, 5.8]], color: "pale", in: 40, out: 306 }],
  lines: [{
    name: "tea", data: [[0, 9.6], [5, 9.2], [12, 8.6], [15, 8.1], [16.6, 1.2], [24, 0.8]], curve: "smooth",
    draw: [{ at: 0, to: 2, len: 0 }, { at: 0, to: 6, len: 80 }, { at: 80, to: 15, len: 88 }, { at: 178, to: 16.6, len: 12, curve: "fall" }, { at: 190, to: 20.2, len: 60 }],
    area: "quiet", recent: 2.5, past: "ink", color: "accent", width: 14, head: 17, out: 442,
  }],
  bars: row("tea", [4.4, 0.5], { x0: 0, step: 1.5, w: 1.1, at: 352, every: 26, len: 20, colors: { 0: "quiet", 1: "accent" } }),
  turns: [{ at: 330, of: "tea", to: { rule: [90, 1220, 990, 1220] }, len: 18 }, { at: 436, of: "tea1", to: { box: [0, 0, 1080, 1920] }, len: 24 }],
  notes: [{ on: ["tea", 15.7], say: "There it was.", side: "left", reach: 120, size: 60, in: 204, out: 306 }],
  says: [
    { say: "Tea.", x: 90, y: 430, size: 190, align: "l", out: 92 },
    { say: "Still too hot.", x: 90, y: 430, size: 132, align: "l", in: 100, out: 172 },
    { say: "Phone.", x: 90, y: 430, size: 132, align: "l", in: 178, how: "cut", out: 306 },
    { say: "made", over: "tea0", size: 60, in: 362, out: 436 },
    { say: "drunk", over: "tea1", size: 60, in: 386, out: 436 },
    { say: "drawn from memory, not measured", x: 90, y: 510, size: 44, wght: 500, align: "l", in: 14, out: 306, note: true },
    { say: "Put the kettle on.", x: 540, y: 990, size: 92, color: "pale", in: 512 },
  ],
  counters: [{ values: ["Never mind.", "Next one."], at: [452, 488], x: 540, y: 850, size: 130, color: "pale" }],
  rest_from: 510,
  bed: [{ from: 0, to: 178, chord: ["D2", "A2", "F#3"], db: -46 }, { from: 200, to: 430, chord: ["B1", "F#2", "D3"], db: -47 }, { from: 436, to: 585, chord: ["D2", "A2", "F#3"], db: -45 }],
  sounds: [
    { f: 0, s: "trace", line: "tea", len: 168, low: "D3", high: "D4", db: -30 }, { f: 178, s: "trace", line: "tea", len: 14, low: "D3", high: "D4", db: -22 }, { f: 190, s: "deep", note: "D2", db: -16 },
    { f: 204, s: "tick", note: "A4", db: -26 }, { f: 330, s: "tick", note: "D4", db: -28 }, { f: 352, s: "tap", note: "D3", db: -20 }, { f: 378, s: "tap", note: "A3", db: -22 }, { f: 436, s: "air", len: 20, db: -28 }, { f: 452, s: "thud", note: "D2", db: -16 }, { f: 488, s: "click", db: -22 }, { f: 512, s: "pluck", note: "F#4", db: -22 }, { f: 546, s: "pluck", note: "D4", db: -26 },
  ],
};

import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Chart, Film, cut, feed, fit, pile, row, units } from ".";

/** Every part once, in small films of 160 frames. Copy a block into film.ts. */
const base = { id: "gallery", frames: 160, plot: [110, 560, 860, 700] as [number, number, number, number], rest_from: 120, bed: [], sounds: [] };
const look = { ground: "#E9E2D0", ink: "#1F2B4D", quiet: "#C9C2B4", accent: "#C8452B", font: "schibsted" as const, wght: 700 };
const title = (say: string) => ({ say, x: 110, y: 400, size: 84, align: "l" as const });
const few = row("p", [1.6, 1.6, 1.6, 1.6], { x0: 1.2, step: 1.2, w: 0.9, at: 4, every: 4 }).map((b, i) => ({ ...b, base: 0, color: i ? "quiet" : "accent" }));
const small = row("p", [1.2, 1.2, 1.2, 1.2, 1.2, 1.2], { x0: 0.6, step: 1.1, w: 0.9, at: 4, every: 3, colors: { 0: "accent" } });
const mad = { name: "mad", x: 2.5, v: 9, w: 1, color: "accent" };
export const FILMS: Film[] = [
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }, { at: 70, follow: "a", hold: [0.75, 0.5], span: [6, 10] }], axis: { x: { words: [[0, "then"], [9, "now"]] }, y: { words: [[2, "low"], [8, "high"]] } }, says: [title("line, follow")],
    lines: [{ name: "a", data: [[0, 4], [3, 5], [5, 4.6], [9, 7], [16, 8.6]], draw: [{ at: 0, to: 9, len: 80 }, { at: 80, to: 16, len: 70, curve: "soft" }], recent: 2, past: "quiet", color: "accent", width: 14, head: 18 }] },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], axis: { x: {} }, says: [title("area, along, flip"), { say: "slowly up", along: "a", from: 0.6, gap: 34, size: 90, in: 40 }, { say: "ground", x: 540, y: 1260, size: 170, flip: { by: "a", color: "ground" } }],
    lines: [{ name: "a", data: [[0, 1], [5, 2.2], [10, 5]], draw: [{ at: 0, to: 10, len: 60 }], area: "ink", width: 4 }] },
  { ...base, look, views: [{ at: 0, x: [0, 5], y: [0, 10] }], axis: { x: {} }, says: [title("cut, send on"), { say: "all at once", within: "mad", clip: true, rot: -90, x: 118, y: -40, align: "l", size: 100, color: "ground", out: 58 }],
    bars: cut({ ...mad, in: 4, len: 40, curve: "hand" }, 5, 60), turns: [0, 1, 2, 3, 4].map((i) => ({ at: 72, of: `mad-${i}`, to: { x: i + 0.5, base: 0, w: 0.8, v: 2.25 }, len: 24 })) },
  { ...base, look, views: [{ at: 0, x: [0, 6], y: [0, 10] }], axis: { x: {} }, says: [title("bar, door, ground"), { say: "Come in.", x: 540, y: 900, size: 150, color: "ground", in: 136 }],
    bars: [...row("b", [3, 4, 8, 3.4], { x0: 1.2, step: 1.2, w: 0.9, at: 4, every: 5, colors: { 2: "accent" } }).map((b, i) => ({ ...b, over: i === 2 })), { name: "leaf", x: 3.6, v: 8, w: 0.9, color: "ink", show: [40, 122], over: true }], turns: [{ at: 50, of: "leaf", to: { door: 0.8 }, len: 26 }, { at: 108, of: "b2", to: { box: [0, 0, 1080, 1920] }, len: 22 }] },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], axis: { x: { line: false }, y: { rules: true, words: [[8, "often"], [4, "at times"]] } }, says: [title("step, dots, note")],
    lines: [{ name: "a", curve: "step", data: [[0, 1], [2, 2.5], [5, 5], [8, 7], [10, 7]], draw: [{ at: 0, to: 10, len: 70 }], width: 10 }], dots: [{ on: "a", xs: [2, 5, 8], r: 24, frames: [16, 37, 58], over: true }], notes: [{ on: ["a", 5], say: "here", side: "down", reach: 190, in: 60 }] },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], axis: { x: {} }, says: [title("range, span, level")], ranges: [{ data: [[0, 2, 3], [5, 3, 5], [10, 4, 9]], draw: [{ at: 0, to: 10, len: 60 }], color: "quiet" }], marks: [{ kind: "span", x: [6, 7.4], color: "accent", in: 60 }, { kind: "level", y: 6, dash: 18, in: 30 }],
    lines: [{ name: "a", data: [[0, 2.4], [5, 4], [10, 6]], draw: [{ at: 0, to: 10, len: 60 }] }] },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], says: [title("line to path, rule"), { say: "a ring", x: 540, y: 940, size: 100, in: 72, out: 104 }], lines: [{ name: "a", data: [[0, 2], [4, 6], [6, 4], [10, 9]], width: 14, color: "accent" }],
    turns: [{ at: 30, of: "a", to: { path: Array.from({ length: 61 }, (_, i): [number, number] => [540 + 260 * Math.sin((i * Math.PI) / 30), 910 - 260 * Math.cos((i * Math.PI) / 30)]) }, len: 34 }, { at: 108, of: "a", to: { rule: [110, 1100, 970, 1100] }, len: 26 }] },
  { ...base, look, views: [{ at: 0, x: [0, 7], y: [0, 9] }], axis: { x: {} }, says: [title("pile")], bars: few, turns: pile(few, { x: 5.8, at: 70, every: 8 }) },
  { ...base, look, views: [{ at: 0, x: [0, 9], y: [0, 9] }, { at: 100, follow: "p0", only: "y", hold: [0.5, 0.6], len: 20 }], axis: { x: { line: false } }, says: [title("feed, follow a bar")], bars: small, turns: feed(small, { x: 7.8, at: 60, len: 30 }) },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], says: [title("counter, words, marks"), { say: "word by word", x: 110, y: 1180, size: fit("word by word", 860, 140, { font: "schibsted", wght: 700 }), align: "l", words: [40, 56, 72], hi: { by: "accent" } }], counters: [{ values: ["one", "a few", "enough"], at: [10, 50, 90], x: 110, y: 820, size: 220, align: "l" }], marks: [{ kind: "ring", x: 926, y: 690, r: 40, width: 16, color: "accent", in: 20, len: 60 }, { kind: "rule", from: [110, 950], to: [970, 950], in: 30 }] },
  { ...base, look, views: [{ at: 0, x: [0, 8], y: [0, 8] }], axis: { x: {} }, says: [title("units, one leaves")],
    bars: units("day", [1, 1, 2, 3, 4], { x0: 1, step: 1.4, size: [0.9, 0.8], gap: 0.4, at: 4, every: 12, rise: 4, color: "accent" }), turns: [{ at: 100, of: "day4-3", to: { box: [850, 480, 60, 60] }, len: 20 }]  },
  { ...base, look, views: [{ at: 0, x: [0, 10], y: [0, 10] }], axis: { x: {} }, says: [title("a block falls on it"), { say: "reply.", within: "r", y: 130, size: 120, color: "ground" }], marks: [{ kind: "rule", from: [110, 1330], to: [970, 1330], dash: 24, color: "accent", in: 90, len: 40 }],
    lines: [{ name: "a", data: [[0, 1], [5, 5, "straight"], [10, 5, "straight"]], area: "ink", width: 0 }], bars: [{ name: "r", x: 7.4, v: 2.6, base: 16, w: 4.6, color: "accent" }], turns: [{ at: 30, of: "r", to: { base: 5 }, len: 12, curve: "fall" }] },
];
export const PlainChartGallery: FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#777" }}>
      {FILMS.map((film, i) => <div key={i} style={{ position: "absolute", left: 4 + (i % 6) * 179, top: 560 + Math.floor(i / 6) * 340, width: 1080, height: 1920, transform: "scale(0.161)", transformOrigin: "0 0", overflow: "hidden" }}><Chart film={film} f={f} /></div>)}
    </AbsoluteFill>
  );
};

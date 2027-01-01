import type { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { type Act, type Film, ListFilm, type RowData } from ".";

/** Every event once. Frame 46 shows each at work, frame 90 what it leaves behind. */
const base: RowData[] = [{ id: "a", say: "Bread" }, { id: "b", say: "Good butter" }, { id: "c", say: "Salt" }];
const cell = (label: string, events: Act[], more: RowData[] = [], start = ["a", "b", "c"]): [string, Film] => [label, {
  id: "gallery", frames: 120, rest_from: 90, look: { ground: "#F4E9D8", ink: "#1C1A17", dim: "#B3A48F", accent: "#1F5FA8", font: "hanken", wght: 720 },
  lists: [{ id: "l", x: 250, y: 560, size: 150, rows: start }], rows: [...base, { id: "d", say: "Wine" }, ...more], events,
}];
export const cells: [string, Film][] = [
  cell("add, before", [{ at: 40, add: "d", before: "b" }]),
  cell("add, from below", [{ at: 36, add: "d", from: "below" }]),
  cell("tick", [{ at: 20, tick: "a" }, { at: 42, tick: "b" }]),
  cell("tick, thru", [{ at: 38, tick: "b", thru: true }]),
  cell("refuse", [{ at: 38, refuse: "b" }]),
  cell("untick", [{ at: 2, tick: "b" }, { at: 44, untick: "b" }]),
  cell("strike", [{ at: 42, strike: "b" }]),
  cell("unstrike", [{ at: 2, strike: "b" }, { at: 42, unstrike: "b" }]),
  cell("move, first", [{ at: 34, move: "c", first: true }]),
  cell("gap", [{ at: 36, gap: "c", by: 1 }]),
  cell("drop", [{ at: 36, drop: "b" }]),
  cell("out, keep", [{ at: 42, out: "b", keep: true }]),
  cell("rename", [{ at: 41, rename: "b", say: "Good oil" }]),
  cell("indent", [{ at: 38, indent: ["b", "c"], by: 1 }]),
  cell("fold, into", [{ at: 38, fold: ["b", "c"], into: "a" }]),
  cell("only", [{ at: 20, only: "b" }]),
  cell("tint", [{ at: 20, tint: "b", color: "accent" }]),
  cell("grow, lines", [{ at: 32, grow: "b", x: 300, y: 820, size: 260, lines: ["Good", "butter"] }]),
  cell("mark", [{ at: 10, mark: "a" }, { at: 41, mark: "c" }]),
  cell("remark", [{ at: 30, remark: "a", to: "box" }, { at: 30, remark: "b", to: "dash" }, { at: 30, remark: "c", to: "bar" }]),
  cell("hole", [{ at: 36, hole: "d", before: "b" }]),
  cell("sentence", [{ at: 26, sentence: ["b:0", "a:0"], x: 130, y: 760, size: 260, lines: [1, 1] }, { at: 26, out: "c" }]),
  cell("aside", [{ at: 20, aside: "a", say: "today" }, { at: 38, aside: "b", say: "the salty one", under: true }]),
  cell("grow, over", [{ at: 32, grow: "a", x: 120, y: 900, size: 320, over: true }]),
  cell("light, share", [{ at: 2, dim: ["a", "b", "c"] }, { at: 40, light: "b", share: 0.5 }]),
  cell("heave", [{ at: 30, heave: "b", by: 5, hold: 12 }]),
  cell("jolt", [{ at: 44, jolt: ["a", "b"] }]),
  cell("flood, from", [{ at: 30, tick: "b" }, { at: 40, flood: "#1F5FA8", from: "b", ink: "#F4E9D8", dim: "#8FB0D2", accent: "#F4E9D8" }]),
  cell("open (after fold)", [{ at: -30, fold: ["b", "c"], into: "a", len: 1 }, { at: 38, open: ["b", "c"] }]),
  cell("back (after grow)", [{ at: -30, grow: "b", x: 300, y: 820, size: 260, lines: ["Good", "butter"], len: 1 }, { at: 36, back: "b" }]),
  cell("resize", [{ at: 38, resize: "a", size: 230 }]),
  cell("place", [{ at: 36, place: "l", y: 1100, size: 110 }]),
  cell("dim, light", [{ at: 10, dim: ["a", "b", "c"] }, { at: 42, light: "c" }]),
  cell("hush, unmark", [{ at: -20, aside: "a", say: "today" }, { at: -20, mark: "b" }, { at: 43, hush: "a" }, { at: 43, unmark: true }]),
];
export const PlainListGallery: FC = () => {
  const f = useCurrentFrame(), W = 216, H = 320;
  return <AbsoluteFill style={{ backgroundColor: "#DCCFBA" }}>
    {cells.map(([label, film], i) => <div key={label} style={{ position: "absolute", left: (i % 5) * W + 2, top: Math.floor(i / 5) * H + 2, width: W - 4, height: H - 4, overflow: "hidden", backgroundColor: "#F4E9D8" }}>
      <div style={{ position: "absolute", width: 1080, height: 1920, transformOrigin: "0 0", transform: "translate(0px, -6px) scale(0.197)" }}><ListFilm film={film} f={f} id={`g${i}`} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, padding: "8px 12px", font: "600 18px sans-serif", color: "#1C1A17", backgroundColor: "#DCCFBA" }}>{label}</div>
    </div>)}
  </AbsoluteFill>;
};

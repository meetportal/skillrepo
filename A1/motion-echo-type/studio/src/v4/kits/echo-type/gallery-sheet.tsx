import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Echo, Film, outline, Stack } from "./index";

const S = (s: Partial<Stack>): Stack => ({ id: "a", say: "AGAIN", x: 540, y: 500, width: 860, step: 1.2, ...s }) as Stack;
// frame 30: the laws of a stack at rest; frame 45: things half way; frame 60: the three faces
const CELLS: [string, Stack[]][] = [
  ["rows: 8", [S({ rows: 8 })]], ["squeeze: 0.8", [S({ rows: 12, squeeze: 0.8 })]], ["taper: 0.8, fade: 0.2", [S({ rows: 8, taper: 0.8, fade: 0.2 })]],
  ["drift: 60", [S({ rows: 8, drift: 60, width: 620, x: 330 })]], ["dir: both", [S({ rows: 7, dir: "both", y: 960 })]], ["outline: 5", [S({ rows: 8, outline: 5 })]],
  ["step: 0.45, edge: 9", [S({ rows: 12, step: 0.45, edge: 9 })]], ["gate: { y: 300 }", [S({ rows: 8, y: 560, gate: { y: 300, reach: 420, flat: 0.03 } })]], ["odd: x, accent", [S({ rows: 8, odd: [{ row: 3, at: 0, len: 1, x: 300, ink: "accent" }] })]],
  ["odd: hide", [S({ rows: 8, odd: [{ row: 3, at: 0, hide: true }] })]], ["across, shift", [S({ rows: 11, width: 420, y: 160, across: { gap: 50, shift: 120 } })]], ["path, lag", [S({ rows: 9, width: 520, step: 0, lag: 3, edge: 8, path: [[300, 1700], [300, 1100], [760, 900], [600, 400]], keys: [{ at: 0, len: 60, go: 1, curve: "even" }] })]],
];
const MID: [string, Stack[]][] = [
  ["rows: 1 to 8", [S({ keys: [{ at: 40, len: 12, rows: 8 }] })]], ["change: blind", [S({ rows: 8, change: [{ at: 36, say: "STILL", each: 3, len: 12 }] })]], ["change: push", [S({ rows: 8, change: [{ at: 36, say: "STILL", how: "push", each: 3, len: 12 }] })]],
  ["change: cut", [S({ rows: 8, change: [{ at: 36, say: "STILL", how: "cut", each: 3 }] })]], ["still: true", [S({ rows: 8, keys: [{ at: 30, len: 20, x: 800 }], odd: [{ row: 3, at: 30, still: true, ink: "accent" }] })]], ["odd: each", [S({ rows: 8, odd: [{ row: "all", at: 30, each: 3, len: 20, x: 900, curve: "fall" }] })]],
  ["lag: 2", [S({ rows: 8, lag: 2, width: 620, x: 330, keys: [{ at: 34, len: 24, x: 750, curve: "glide" }] })]], ["rot", [S({ rows: 8, width: 620, rot: -12 })]], ["change: col 0", [S({ rows: 11, say: "SHH", width: 300, y: 160, across: { gap: 50 }, change: [{ row: 4, col: 0, at: 36, say: "HA", how: "push", ink: "accent" }] })]], ["lie, awake: 2", [S({ rows: 9, lie: [0.16, 16], awake: 0, keys: [{ at: 30, len: 12, awake: 2 }] })]], ["gate, past: free", [S({ rows: 7, y: 380, gate: { y: 900, reach: 300, flat: 0.03, side: "below", past: "free" } })]], ["step to 0", [S({ rows: 8, keys: [{ at: 36, len: 20, step: 0, curve: "glide" }] })]],
];
const FACE: [string, Stack[]][] = (["block", "tight", "round"] as const).flatMap((face) => [["AGAIN", 5], ["again", 5], ["Qugh, no.", 4]].map(([say, rows]) => [`face: "${face}"`, [S({ say: say as string, face, rows: rows as number, y: 400 })]] as [string, Stack[]]));
export const Gallery: FC = () => {
  const f = useCurrentFrame(), list = f < 40 ? CELLS : f < 55 ? MID : FACE, t = 0.24;
  return <AbsoluteFill style={{ background: "#F2C9B4" }}>{list.map(([name, stacks], i) => { const film: Film = { id: "g", frames: 90, look: { ground: "#F2C9B4", ink: "#4A1526", accent: "#B8360F", face: "block" }, stacks, rest_from: 0 }, label = outline(name, "block");
    return <div key={name + i} style={{ position: "absolute", left: 18 + (i % 3) * 354, top: 20 + Math.floor(i / 3) * 472, width: 336, height: 455, overflow: "hidden", borderBottom: "3px solid #4A1526" }}><div style={{ position: "absolute", left: 38, transform: `scale(${t})`, transformOrigin: "0 0", width: 1080, height: 1920 }}><Echo film={film} f={f} name={`g${i}`} /></div><div style={{ position: "absolute", left: 0, bottom: 0, width: 336, height: 48, background: "#F2C9B4" }}><svg width={336} height={48} viewBox="0 0 336 48"><path d={label.d} transform="translate(2 32) scale(17)" fill="#B8360F" /></svg></div></div>; })}</AbsoluteFill>;
};

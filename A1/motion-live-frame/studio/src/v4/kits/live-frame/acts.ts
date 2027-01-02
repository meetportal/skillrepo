// Small acts of a pane that take several keys. They return keys for `shape`, `move` and whole panes: spread them in.
import { Move, Pane, part, Rect, Shape } from "./film";
type Key = { at: number; len: number; d: number; curve: "soft" | "fall" };
const hop = (at: number, h: number, n: number): Key[] => ([{ at, len: 6, d: -h, curve: "soft" }, { at: at + 6, len: 6, d: 0, curve: "fall" }, { at: at + 13, len: 5, d: -h * 0.45, curve: "soft" }, { at: at + 18, len: 5, d: 0, curve: "fall" }] as Key[]).slice(0, n * 2);
/** A happy pane: it jumps twice, h px and then half of it, 23 frames. Lands at at + 12 and at + 23. n: 1 for a single jump. shape: [...hopBox(box, 74, 84)] */
export const hopBox = (b: Rect, at: number, h = 80, n: 1 | 2 = 2): Shape[] => hop(at, h, n).map((k) => ({ at: k.at, len: k.len, curve: k.curve, box: [b[0], b[1] + k.d, b[2], b[3]] }));
/** The same jump for what stands in it (pane with hold: "world") or on it. move: [...hopMove(886, 74, 84)], 886 is its y at rest */
export const hopMove = (y: number, at: number, h = 80, n: 1 | 2 = 2): Move[] => hop(at, h, n).map((k) => ({ at: k.at, len: k.len, curve: k.curve, y: y + k.d }));
/** A pane that cracks at `at` and flies apart at `go`, the picture on its pieces. `box` is the box of pane `from` at `at`. Gone at go + 15.
 *  panes: [a, ...burst("a", [14, 18, 1052, 1884], { at: 286, go: 295, cols: 3, rows: 4 }), next] */
export const burst = (from: string, box: Rect, o: { at: number; go: number; cols?: number; rows?: number; gap?: number }): Pane[] => {
  const { cols = 3, rows = 4, gap = 12 } = o, mx = box[0] + box[2] / 2, my = box[1] + box[3] / 2, out: Pane[] = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const b = part(part(box, c, cols, "columns"), r, rows, "rows"), dx = b[0] + b[2] / 2 - mx, dy = b[1] + b[3] / 2 - my;
    const x = (Math.abs(dx) < 2 ? (r % 2 ? 150 : -110) : dx) * 3.1, y = dy * 3 + Math.sign(dy) * (Math.abs(dy) < 300 ? 900 : 0);
    out.push({ id: `${from}-${c}${r}`, from, at: o.at, hold: "pane", box: b, out: o.go + 15, shape: [
      { at: o.at, len: 4, curve: "soft", box: [b[0] + (c - (cols - 1) / 2) * gap, b[1] + (r - (rows - 1) / 2) * gap, b[2], b[3]] },
      { at: o.go, len: 15, curve: "even", box: [b[0] + x, b[1] + y, b[2], b[3]] }] });
  }
  return out;
};

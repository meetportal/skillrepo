import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Board, Film, grid, loop, path, pattern, put, rect, tint, Tiles, word, Words } from ".";
import { FIGURES } from "./layout";
import { Kind, KINDS } from "./tiles";

/** Four sheets of 30 frames and one of motion: 0 kinds, 30 letters, 60 figures, 90 ways, 120 to 300 what tiles do. */
const palette = { ink: "#232733", paper: "#F2EDE2", clay: "#D9583B", sky: "#BCD3DC" };
const say = (text: string, board: string, cell: [number, number, number, number], at: number, out: number, size = 34): Words => ({ text, board, cell, size, fill: "ink", at, out, in: "cut", outBy: "cut", align: "c", valign: "b", pad: 6, set: true, wght: 600 });
const sheet = (id: string, n: number, cols: number, rows: number, size: number, tiles: Board["tiles"], more: Partial<Board> = {}): Board => ({ id, cols, rows, size, x: (1080 - cols * size) / 2, y: 80, ink: "ink", paper: "paper", tiles, from: n * 30, until: n * 30 + 30, ...more });
const kinds = grid(12, 20, ".", KINDS.map((k, i) => { const [c, r] = [(i % 6) * 2, Math.floor(i / 6) * 3]; return [...rect(c, r, 2, 2).map(([x, y], j): [number, number, string] => [x, y, `.:ink/${j % 3 ? "paper" : "sky"}`]), [c, r, `${k}0:ink/sky`] as [number, number, string], [c + 1, r, `${k}1`] as [number, number, string], [c, r + 1, `${k}2`] as [number, number, string], [c + 1, r + 1, `${k}3:ink/sky`] as [number, number, string]]; }));
const figures = Object.keys(FIGURES);
const shown: Kind[] = ["quarter", "bend", "twin", "ring", "tri"];
const acts: [string, Board["does"]][] = [
  ["turn", [{ at: 130, do: "turn", cells: [[1, 1]] }, { at: 190, do: "turn", cells: [[1, 1]], by: 2, len: 18 }]],
  ["over", [{ at: 130, do: "over", cells: [[2, 1]], to: "bend2:clay/paper" }, { at: 190, do: "over", cells: [[2, 1]], to: "bend2:ink/sky", axis: "y" }]],
  ["refuse", [{ at: 130, do: "refuse", cells: [[1, 2]] }, { at: 190, do: "refuse", cells: [[1, 2]], tries: 2, len: 30 }]],
  ["ratchet", [{ at: 130, do: "ratchet", cells: [[2, 2]], beats: [130, 150, 166, 178, 186, 192] }]],
  ["mess and solve", [{ at: 130, do: "mess", cells: "all", order: "ring", from: [1, 1] }, { at: 190, do: "solve", goal: loop(1, 1, 2, 2), rest: "twin0", order: "diagonal" }]],
  ["block", [{ at: 130, do: "turn", cells: [[1, 1]], block: 2, len: 16 }, { at: 190, do: "turn", cells: [[0, 0], [2, 0], [0, 2], [2, 2]], block: 2, step: 4, len: 16 }]],
];
const film: Film = {
  id: "gallery", frames: 300, palette, ground: "paper", rest_from: 0,
  boards: [
    sheet("kinds", 0, 12, 20, 84, kinds),
    sheet("letters", 1, 22, 34, 46, grid(22, 34, ".", ["ABCDEFGHIJ", "KLMNOPQR", "STUVWXYZ.!", "TURN ME."].flatMap((t, i) => [word(t, 0, i * 4)]).concat([word("TALL", 0, 17, { rows: 6, colours: (n) => (n % 2 ? "clay/sky" : "ink/paper") }), word("MAIL", 10, 17, { rows: 3 }), word("OK", 10, 21, { rows: 4 })])), { width: 0.48 }),
    sheet("figures", 2, 20, 40, 42, grid(20, 40, ".", figures.flatMap((g, i) => shown.map((k, j) => pattern(j * 4, i * 5, 4, 4, k, g, k === "quarter" ? (c, r) => ((c + r) % 2 ? "clay/sky" : "ink/paper") : "ink/paper"))))),
    sheet("ways", 3, 9, 15, 108, grid(9, 15, ".", [path([[0, 13, "S"], [0, 1], [3, 1], [3, 5], [1, 5], [1, 8], [6, 8], [6, 3], [8, 3, "E"]]), tint(loop(5, 10, 3, 4), "clay/sky"), path([[5, 1, "N"], [5, 5], [7, 5]], "ink/sky", "corner"), put(2, 10, "bridge0"), put(3, 12, "tee0")]), { width: 0.4 }),
    ...acts.map(([, does], i): Board => ({ id: `act${i}`, cols: 4, rows: 4, size: 116, x: i % 2 ? 556 : 60, y: 90 + Math.floor(i / 2) * 600, ink: "ink", paper: "paper", from: 120, width: 0.36, tiles: grid(4, 4, (c, r) => `twin${(c + r) % 2}`, [[[1, 1, "bend3"], [2, 1, "bend2"], [1, 2, "bend1"], [2, 2, "quarter1:clay/sky"]]]), does })),
  ],
  words: [
    ...KINDS.map((k, i) => say(k, "kinds", [(i % 6) * 2, Math.floor(i / 6) * 3 + 2, 2, 1], 0, 30)),
    ...figures.map((g, i) => say(g, "figures", [0, i * 5 + 4, 20, 1], 60, 90, 30)),
    ...acts.map(([name], i) => ({ ...say(name, `act${i}`, [0, 4, 4, 1], 120, 300, 44) })),
  ],
  runs: [{ id: "a", board: "ways", from: [0, 13, "S"], at: 60, speed: 40, r: 14, fill: "paper", trail: "clay", tail: 900 }],
};
export const Gallery: FC = () => <Tiles film={film} f={useCurrentFrame()} />;

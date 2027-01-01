import type { Board, Words } from "./film";
import { Kind, mod, Side, SIDES, Tile, tile } from "./tiles";
export type Cell = [number, number];
/** A tile with its place. Helpers return lists of these; `grid` lays them over each other, later ones win. */
export type Put = [c: number, r: number, token: string | Tile];

/** The start of a board: one tile everywhere, then lists laid over it. */
export const grid = (cols: number, rows: number, base: string | ((c: number, r: number) => string), lists: Put[][] = []): string[][] | Tile[][] => {
  const g: Tile[][] = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => tile(typeof base === "string" ? base : base(c, r))));
  for (const [c, r, t] of lists.flat()) {
    if (!Number.isInteger(c) || !Number.isInteger(r)) throw new Error(`grid: column ${c}, row ${r} are not whole numbers`);
    if (g[r]?.[c]) g[r]![c] = { ...tile(t) };
    else throw new Error(`grid: there is no tile at column ${c}, row ${r}; the board has ${cols} columns and ${rows} rows`);
  }
  return g;
};
export const put = (c: number, r: number, token: string): Put[] => [[c, r, token]];
export const rect = (c: number, r: number, w: number, h: number): Cell[] => Array.from({ length: w * h }, (_, i) => [c + (i % w), r + Math.floor(i / w)]);
/** the same tile on a field, or a rule for it */
export const field = (c: number, r: number, w: number, h: number, t: string | ((c: number, r: number) => string)): Put[] =>
  rect(c, r, w, h).map(([x, y]) => [x, y, typeof t === "string" ? t : t(x, y)]);
/** other colours for a list: tint(word("YES", 0, 2), "tomato/cream") or a rule (c, r) => "ink/paper" */
export const tint = (list: Put[], colours: string | ((c: number, r: number) => string)): Put[] => list.map(([c, r, t]) => {
  const [ink, paper] = (typeof colours === "string" ? colours : colours(c, r)).split("/");
  return [c, r, { ...tile(t), ...(ink ? { ink } : {}), ...(paper ? { paper } : {}) }];
});
/** every tile of the list a random quarter away from where it belongs, never right by chance */
export const scatter = (list: Put[], seed = 1): Put[] => list.map(([c, r, t]) => { const x = tile(t); return [c, r, { ...x, turn: mod(x.turn + 1 + Math.floor(rnd(seed, c, r) * 3)) }]; });
export const rnd = (seed: number, a: number, b: number) => { const v = Math.sin(seed * 127.1 + a * 311.7 + b * 74.7) * 43758.5453; return v - Math.floor(v); };

type Stop = [number, number] | [number, number, Side];
/** A way through the listed cells, in straight lines from one to the next. A side at the first or last one opens it there; without one it ends in the middle of the tile.
 *  Where it meets itself a bridge is laid. path([[0, 5, "S"], [0, 2], [3, 2, "E"]]) */
export const path = (stops: Stop[], colours = "", kind: "bend" | "corner" = "bend"): Put[] => {
  if (stops.length < 1) throw new Error("path: needs at least one stop");
  const cells: Cell[] = [[stops[0]![0], stops[0]![1]]];
  for (const [c, r] of stops.slice(1)) {
    let [x, y] = cells[cells.length - 1]!;
    if (x !== c && y !== r) throw new Error(`path: from ${x},${y} to ${c},${r} is not a straight line; add the corner as a stop of its own`);
    while (x !== c || y !== r) { x += Math.sign(c - x); y += Math.sign(r - y); cells.push([x, y]); }
  }
  const dir = (a: Cell, b: Cell) => (b[1] < a[1] ? 0 : b[0] > a[0] ? 1 : b[1] > a[1] ? 2 : 3);
  const closed = cells.length > 2 && cells[0]![0] === cells[cells.length - 1]![0] && cells[0]![1] === cells[cells.length - 1]![1];
  if (closed) cells.pop();
  const open: number[][] = cells.map((p, i) => {
    const q: number[] = [];
    const before = cells[i - 1] ?? (closed ? cells[cells.length - 1] : undefined), after = cells[i + 1] ?? (closed ? cells[0] : undefined);
    if (before) q.push(dir(p, before)); else if (stops[0]![2]) q.push(SIDES.indexOf(stops[0]![2]));
    if (after) q.push(dir(p, after)); else if (!closed && stops[stops.length - 1]![2]) q.push(SIDES.indexOf(stops[stops.length - 1]![2]!));
    return q;
  });
  const c = colours ? ":" + colours : "", seen = new Map<string, number>(), out: Put[] = [];
  cells.forEach(([x, y], i) => {
    const q = open[i]!, k = `${x},${y}`;
    if (seen.has(k)) { out[seen.get(k)!] = [x, y, (mod(q[0]! - q[1]!) === 2 ? "bridge" + (q.includes(0) ? 0 : 1) : "twin" + (q.includes(0) === q.includes(1) ? 0 : 1)) + c]; return; }
    seen.set(k, out.length);
    out.push([x, y, (q.length === 0 ? "dot" : q.length === 1 ? "end" + q[0] : mod(q[0]! - q[1]!) === 2 ? "bar" + (q.includes(0) ? 0 : 1) : kind + (mod(q[0]! + 1) === q[1] ? q[0] : q[1])) + c]);
  });
  return out;
};
/** a closed way round a field of w by h tiles */
export const loop = (c: number, r: number, w: number, h: number, colours = "", kind: "bend" | "corner" = "bend"): Put[] =>
  path([[c, r], [c + w - 1, r], [c + w - 1, r + h - 1], [c, r + h - 1], [c, r]], colours, kind);

/** How a field of one kind lies so that a figure appears. For quarter, ring, rings, tri, half, leaf and for bend and twin. */
export const FIGURES: Record<string, (c: number, r: number) => number> = {
  /** four tiles make one round */
  circles: (c, r) => [[3, 0], [2, 1]][mod(r, 2)]![mod(c, 2)]!,
  /** two make a dome, rows stand on each other */
  domes: (c) => [3, 0][mod(c, 2)]!,
  /** slanting lines that wave */
  waves: (c) => [3, 1][mod(c, 2)]!,
  /** upright lines that swing from side to side */
  swells: (c, r) => [[3, 1], [2, 0]][mod(r, 2)]![mod(c, 2)]!,
  /** level lines that go up and down */
  rolls: (c, r) => [[3, 1], [2, 0]][mod(-c, 2)]![mod(r, 2)]! + 1,
  mills: (c, r) => [[0, 1], [3, 2]][mod(r, 2)]![mod(c, 2)]!,
  same: () => 0,
  fins: (c, r) => mod(c + r, 2) * 2,
};
/** pattern(0, 0, 5, 8, "quarter", "domes", "ink/cream"); the colours may be a rule (c, r) => "ink/paper".
 *  `turn`: quarters for every tile (domes with turn 2 hang down), `shift`: the figure begins some columns and rows later. */
export const pattern = (c: number, r: number, w: number, h: number, kind: Kind, figure: string, colours: string | ((c: number, r: number) => string) = "", o: { turn?: number; shift?: [number, number] } = {}): Put[] => {
  if (/\d/.test(kind)) throw new Error(`pattern: "${kind}" has quarters in it; write the kind alone and { turn: ${kind.replace(/\D/g, "")} } at the end`);
  const [sc, sr] = o.shift ?? [0, 0];
  const law = FIGURES[figure];
  if (!law) throw new Error(`no figure "${figure}"; there are ${Object.keys(FIGURES).join(", ")}`);
  const off = kind === "bend" || kind === "twin" ? 2 : 0; // their round corner lies at the other end of the tile
  return field(c, r, w, h, (x, y) => `${kind}${mod(law(x - c + sc, y - r + sr) + off + (o.turn ?? 0))}${colours ? ":" + (typeof colours === "string" ? colours : colours(x, y)) : ""}`);
};

/* Letters. Three rows: top, middle, foot; b bend, c corner, i bar, t tee, f fork, e end, u spur, n slant, k nick and j nock the long diagonal of N, l tail, v vee, w vane, o stop, . flat */
const ALPHABET: Record<string, string> = {
  A: "b1 b2/t0 t2/e0 e0", B: "c1 b2/t0 f2/c0 b3", C: "b1 e3/i0 ./b0 e3", D: "c1 b2/i0 i0/c0 b3", E: "c1 e3/t0 e3/c0 e3", F: "c1 e3/t0 e3/e0 .",
  G: "b1 e3/i0 u0/b0 b3", H: "e2 e2/t0 t2/e0 e0", I: "e2/i0/e0", J: ". e2/. i0/e1 b3", K: "e2 e2/t0 f2/e0 e0", L: "e2 ./i0 ./c0 e3",
  M: "b1 t1 b2/i0 i0 i0/e0 e0 e0", N: "k0 e2/j0 j2/e0 k2", O: "b1 b2/i0 i0/b0 b3", P: "c1 b2/t0 b3/e0 .", Q: "b1 b2/i0 i0/b0 l0", R: "c1 b2/t0 f2/e0 e0",
  S: "b1 e3/b0 b2/e1 b3", T: "e1 t1 e3/. i0 ./. e0 .", U: "e2 e2/i0 i0/b0 b3", V: "e2 e2/i0 i0/v0 w0", W: "e2 e2 e2/i0 i0 i0/b0 t3 b3", X: "e2 e2/f0 f2/e0 e0",
  Y: "e2 e2/b0 t2/e1 b3", Z: "e1 c2/b1 b3/c0 e3", ".": "./ ./o0", "!": "e2/e0/o0", " ": "././.",
};
const SHORT: Record<string, string> = { b: "bend", c: "corner", i: "bar", t: "tee", f: "fork", e: "end", u: "spur", n: "slant", k: "nick", j: "nock", l: "tail", v: "vee", w: "vane", o: "stop", ".": "." };
const shape = (ch: string, rows = 3) => {
  const a = ch === "N" && rows > 3 ? "e2 e2/n0 n2/e0 e0" : ALPHABET[ch]; // a tall N has its diagonal in the middle only
  if (!a) throw new Error(`no tile letter "${ch}"; there are A to Z . ! and space. Write numbers as words, or use words in type`);
  return a.split("/").map((row) => row.trim().split(" ").map((q) => SHORT[q[0]!]! + q.slice(1)));
};
/** how many columns a word takes */
export const wordCols = (text: string) => [...text.toUpperCase()].reduce((n, ch) => n + shape(ch)[0]!.length, 0);
/** A word out of tube tiles, two columns a letter (I . ! and space one, M T W three). rows 3 or more: taller, narrower letters. Use board width 0.44 to 0.52. */
export const word = (text: string, c: number, r: number, o: { rows?: number; colours?: string | ((letter: number) => string) } = {}): Put[] => {
  const rows = o.rows ?? 3, out: Put[] = [];
  if (rows < 3) throw new Error(`word "${text}": a letter needs 3 rows or more`);
  let x = c;
  [...text.toUpperCase()].forEach((ch, n) => {
    const s = shape(ch, rows), low = Math.ceil((rows - 3) / 2), high = rows - 3 - low;
    const tall: string[][] = [];
    s.forEach((row, i) => {
      tall.push(row);
      const fill = row.map((q) => { const t = tile(q); return ({ bar: [0, 2], bend: [0, 1], corner: [0, 1], tee: [0, 1, 2], fork: [0, 1, 2], end: [0], spur: [2], slant: [0, 2], nick: [2], nock: [0, 2] } as Record<string, number[]>)[t.kind]?.some((p) => mod(p + t.turn) === 2) ? "bar0" : "."; });
      for (let k = 0; k < (i === 0 ? high : i === 1 ? low : 0); k++) tall.push(fill);
    });
    const col = typeof o.colours === "function" ? o.colours(n) : o.colours;
    tall.forEach((row, i) => row.forEach((q, j) => out.push([x + j, r + i, q + (col ? ":" + col : "")])));
    x += s[0]!.length;
  });
  return out;
};

/** From one picture of a board to another: cells and backs for an `over` that turns only what becomes something else, so that all others, and the runners on them, stay.
 *  { at: 360, do: "over", ...become(grid(9, 9, ".", [way]), grid(9, 9, ".", [word("JAM", 1, 2)])), order: "ring", from: [4, 4] }. `but`: cells left alone. */
export const become = (was: string[][] | Tile[][], is: string[][] | Tile[][], but: Cell[] = []) => {
  const text = (t: string | Tile) => { const q = tile(t); return `${q.kind === "flat" ? "." : q.kind + q.turn}${q.ink || q.paper ? `:${q.ink ?? ""}/${q.paper ?? ""}` : ""}${q.lid ? "!" : ""}`; };
  if (was.length !== is.length || was[0]?.length !== is[0]?.length) throw new Error("become: both pictures must have the same columns and rows");
  const cells = is.flatMap((row, r) => row.map((t, c): Cell | null => (text(t) === text(was[r]![c]!) || but.some((q) => q[0] === c && q[1] === r) ? null : [c, r]))).filter((q): q is Cell => q !== null);
  return { cells, to: (c: number, r: number) => text(is[r]![c]!) };
};
/** A line of type given as the picture shows it while the camera stands at `cam`: left edge x (right edge or middle with align), top of the capitals, size in px of the picture.
 *  onScreen(board, [405, 950, 6], "Domain.", 72, 300, 180, { at: 137, out: 227, fill: "ink" }) */
export const onScreen = (b: Pick<Board, "id" | "cols" | "rows" | "size" | "x" | "y">, [cx, cy, z]: [number, number, number], text: string, x: number, top: number, size: number, more: Partial<Words> & Pick<Words, "at" | "fill">): Words => {
  const edge = more.align === "r" ? b.x + b.cols * b.size : more.align === "c" ? b.x + (b.cols * b.size) / 2 : b.x;
  return { text, board: b.id, cell: [0, 0, b.cols, b.rows], size: size / z, valign: "t", pad: 0, track: -0.03, dx: cx + (x - 540) / z - edge, dy: cy + (top - 960) / z - b.y, ...more };
};

/** The film as data, and what it is at a given frame. No React here: tools/tile_check.ts reads the same code. */
import { clamp, glide, hand, lin, mix, soft } from "./ease";
import { Cell, Put, rnd } from "./layout";
import { mod, onWay, ports, SAME, Side, SIDES, Tile, tile, wayLength, WAYS } from "./tiles";
import { layout, startX } from "./type";

export type Order = "list" | "left" | "right" | "up" | "down" | "diagonal" | "ring" | "spiral" | "reading" | "random";
type When = {
  /** frame of the first tile */
  at: number;
  /** frames one tile takes; 12, a solve 12, over 12 */
  len?: number;
  /** frames from one tile to the next in the order (fractions allowed), 0 = together */
  step?: number;
  /** which goes first: left = starts at the left. `ring` and `spiral` start at `from` */
  order?: Order;
  from?: Cell;
  /** weight: small draw back, quick, a little over. soft: no overshoot, for waves. slow: starts and ends at rest. even */
  ease?: "weight" | "soft" | "slow" | "even";
  /** how much a tile draws in while it turns: 0 full size, 0.29 never touches its neighbours. default 0.06, in waves 0.2 */
  tuck?: number;
  /** what shows in the wedges: a colour, or "own" = the paper of the tile itself, so that only the marks turn. default: the bed of the board for one tile, "own" in waves */
  bed?: string;
  /** false: the check makes no sound for it */
  sound?: boolean;
};
type Cells = { cells: Cell[] | "all" };
export type Act =
  | (When & Cells & { do: "turn"; /** quarters, or a rule for each cell: (c) => c % 2 ? 1 : -1 */ by?: number | ((c: number, r: number) => number); /** n by n tiles turn as one square; `cells` names their left top tiles */ block?: number })
  | (When & Cells & { do: "mess"; seed?: number })
  | (When & { do: "solve"; goal: Put[]; /** tiles outside the goal: leave them (default) or turn them over to this */ rest?: string; /** open ends are meant */ loose?: boolean })
  | (When & Cells & { do: "over"; to: string | ((c: number, r: number) => string); axis?: "x" | "y" })
  | (When & Cells & { do: "refuse"; /** degrees, default 16 */ lean?: number; tries?: number; /** part of the time it stays leaning before it falls back, 0 to 0.97 */ hold?: number; /** frames at which something hits it while it is stuck: it trembles for 12 frames */ knocks?: number[] })
  | (When & Cells & { do: "ratchet"; by?: number; block?: number; /** frame of each click */ beats: number[]; /** each click is larger than the one before */ grow?: boolean })
  | (When & { do: "swap"; to: string; axis?: "x" | "y" });
export type Board = {
  id: string; cols: number; rows: number;
  /** side of a tile in px, a whole number; x, y the left top corner of the board */
  size: number; x: number; y: number;
  ink: string; paper: string;
  /** what lies behind and shows in the wedges while a square turns; default the ink */
  bed?: string;
  /** width of the tube as a part of the tile, 0.2 to 0.6, default 0.3 */
  width?: number;
  tiles: string[][] | Tile[][];
  does?: Act[];
  /** seen only from, until this frame */
  from?: number; until?: number;
};
export type Run = {
  id: string; board: string;
  /** tile and the edge it comes in by; "mid" starts in the middle of a tile with a way through it, leaving by `go` */
  from: [number, number, Side];
  at: number;
  /** px a frame; or [[frame, speed], ...]. 0: stands still where `start` puts it */
  speed?: number | [number, number][];
  /** radius in px */
  r: number; fill: string;
  /** starts at this part of the first tile's way, 0 to 1 */
  start?: number;
  /** which edge to take at a tee, fork or cross, in turn */
  go?: Side[];
  /** the tube behind it takes this colour; `tail` px long, else for good */
  trail?: string; tail?: number;
  /** the trail begins at this frame */
  trailFrom?: number;
  /** several, one after the other */
  count?: number; every?: number;
  /** a lying capsule instead of a disc: its length in px */
  long?: number;
  /** gone from this frame */
  until?: number;
  /** other colour from a frame on */
  turns?: [number, string][];
  sound?: boolean;
};
export type Words = {
  text: string;
  /** board and field of tiles the words stand on: column, row, columns, rows */
  board: string; cell: [number, number, number, number];
  size: number | "fit"; fill: string;
  /** frame it starts to arrive, or one a word */
  at: number | number[]; out?: number;
  /** over: turned over into place (default). turn: lies on its side and turns up. cut */
  in?: "over" | "turn" | "cut"; len?: number; outLen?: number; outBy?: "over" | "cut";
  align?: "l" | "c" | "r"; valign?: "t" | "m" | "b";
  /** px moved from the place in the field */
  dx?: number; dy?: number;
  /** px kept free inside the field, default a tenth of a tile */
  pad?: number;
  /** the field itself is a big tile in this colour that turns over with the words */
  plate?: string;
  /** what shows behind the plate while it turns over; default the bed of the board */
  bed?: string;
  /** printed on the tile of `cell` (or on a block of n by n tiles that turns as one: cell [c, r, n, n]): goes round with it. `lies`: quarters it is turned at the beginning */
  stuck?: boolean; lies?: number;
  wght?: number; track?: number; pairs?: Record<string, number>; face?: string;
  /** may run off or stand where it is not read */
  set?: boolean;
  /** stands on the picture, not in the world: [[frame, left edge, top of the capitals, size], ...] in px of the picture; the camera may move under it. Set `set: true` with it */
  screen?: [number, number, number, number][];
  /** frame of the last spoken word, for the check */
  last?: number;
};
export type CamKey = { at: number; v: [number, number, number]; len?: number; curve?: "hand" | "glide" | "soft" | "even" | "cut" };
export type Film = {
  id: string; frames: number; face?: string; palette: Record<string, string>; ground: string;
  boards: Board[]; runs?: Run[]; words?: Words[]; camera?: CamKey[];
  rest_from: number;
  /** the notes the tiles sound in, low to high, by row */
  scale?: string[]; tile_db?: number; roll_db?: number | false;
  bed?: unknown[]; sounds?: unknown[]; fx_db?: number; bed_db?: number;
};

export const colour = (film: Film, key: string): string => {
  const c = film.palette[key] ?? (/^#[0-9a-fA-F]{6}$/.test(key) ? key : undefined);
  if (!c) throw new Error(`no colour "${key}"; the palette has ${Object.keys(film.palette).join(", ")}`);
  return c;
};
export const boardOf = (film: Film, id: string): Board => {
  const b = film.boards.find((q) => q.id === id);
  if (!b) throw new Error(`no board "${id}"; there are ${film.boards.map((q) => q.id).join(", ")}`);
  return b;
};

/* ---- what each tile does, worked out once ---- */
/** One move of one tile. u: middle it turns about, in px of the board. */
export type Move = { at: number; len: number; how: "turn" | "over" | "refuse" | "ratchet" | "away" | "here"; a: Tile; b: Tile; by: number; u: [number, number]; n: number; ease: string; tuck: number; axis: "x" | "y"; beats?: number[]; tries?: number; hold?: number; knocks?: number[]; act: number; bed?: string; /** where the tile lies after its block has turned */ to?: Cell; /** share of the whole turn of each click */ part?: number[] };
export type Life = { first: Tile; moves: Move[] };
const LIVES = new WeakMap<Film, Map<string, Life[][]>>();

const byOrder = (cells: Cell[], o: Order | undefined, from: Cell | undefined, seed = 1): number[] => {
  const [fc, fr] = from ?? [Math.min(...cells.map((q) => q[0])), Math.min(...cells.map((q) => q[1]))];
  const maxC = Math.max(...cells.map((q) => q[0])), maxR = Math.max(...cells.map((q) => q[1])), minC = Math.min(...cells.map((q) => q[0])), minR = Math.min(...cells.map((q) => q[1]));
  const key = ([c, r]: Cell, i: number): number => {
    switch (o ?? "list") {
      case "list": return i;
      case "left": return c - minC;
      case "right": return maxC - c;
      case "up": return r - minR;
      case "down": return maxR - r;
      case "diagonal": return from ? Math.abs(c - fc) + Math.abs(r - fr) : c - minC + r - minR;
      case "ring": return Math.hypot(c - fc, r - fr);
      case "reading": return (r - minR) * (maxC - minC + 1) + c - minC;
      case "random": return rnd(seed + 9, c, r) * cells.length;
      case "spiral": { const d = Math.max(Math.abs(c - fc), Math.abs(r - fr)); return d === 0 ? 0 : (2 * d - 1) ** 2 + ((Math.atan2(r - fr, c - fc) / (2 * Math.PI) + 1.25) % 1) * 8 * d; }
      default: throw new Error(`no order "${o}"; there are list left right up down diagonal ring spiral reading random`);
    }
  };
  const k = cells.map(key);
  // these three go tile after tile: the place in the row counts, not the distance
  if (o === "spiral" || o === "reading" || o === "random") { const row = [...k].sort((a, b) => a - b); return k.map((v) => row.indexOf(v)); }
  return k;
};

export const lives = (film: Film, id: string): Life[][] => {
  let all = LIVES.get(film);
  if (!all) {
    all = new Map();
    LIVES.set(film, all);
    for (const b of film.boards) {
      if (b.tiles.length !== b.rows || b.tiles.some((row) => row.length !== b.cols)) throw new Error(`board "${b.id}": tiles are ${b.tiles[0]?.length} by ${b.tiles.length}, cols and rows say ${b.cols} by ${b.rows}`);
      all.set(b.id, b.tiles.map((row) => row.map((t) => ({ first: tile(t), moves: [] }))));
    }
    const acts = film.boards.flatMap((b) => (b.does ?? []).map((act, i) => ({ b, act, i }))).sort((p, q) => p.act.at - q.act.at);
    for (const { b, act, i } of acts) compile(film, all, b, act, i);
  }
  const got = all.get(id);
  if (!got) { boardOf(film, id); throw new Error(id); }
  return got;
};
/** the tile as it will be when all moves listed so far are over */
const latest = (l: Life) => (l.moves.length ? l.moves[l.moves.length - 1]!.b : l.first);
const turned = (t: Tile, by: number): Tile => ({ ...t, turn: mod(t.turn + by) });

const compile = (film: Film, all: Map<string, Life[][]>, b: Board, act: Act, index: number) => {
  const L = all.get(b.id)!, s = b.size;
  const where = `board "${b.id}", does[${index}] (${act.do} at ${act.at})`;
  const life = ([c, r]: Cell) => L[r]?.[c] ?? (() => { throw new Error(`${where}: no tile at column ${c}, row ${r}`); })();
  const mid = ([c, r]: Cell, n = 1): [number, number] => [(c + n / 2) * s, (r + n / 2) * s];
  const len = act.len ?? 12, step = act.step ?? (act.order ? 2 : 0), ease = act.ease ?? (act.order || act.do === "solve" ? "soft" : "weight");
  const base = { len, ease, axis: ("axis" in act && act.axis) || "x", act: index, by: 0, n: 1, bed: act.bed ?? (act.order || act.do === "solve" || act.do === "mess" || act.do === "swap" ? "own" : undefined) } as const;
  const every: Cell[] = L.flatMap((row, r) => row.map((_, c): Cell => [c, r]));
  const add = (cell: Cell, m: Omit<Move, "a">) => {
    const l = life(cell), last = l.moves[l.moves.length - 1];
    if (last && last.at + last.len > m.at + 0.01) throw new Error(`${where}: tile ${cell.join(",")} is still moving until frame ${Math.ceil(last.at + last.len)} and is told to move at ${Math.round(m.at)}`);
    const a = latest(l), plain = m.how === "over" && a.kind === "flat" && m.b.kind === "flat" && (a.paper ?? b.paper) === (m.b.paper ?? b.paper);
    if (!plain) l.moves.push({ ...m, a }); // a plain tile has nothing to show
  };
  const start = (cells: Cell[]) => { const k = byOrder(cells, act.order, act.from, act.at); return cells.map((_, i) => act.at + k[i]! * step); };
  const tuck = act.tuck ?? (step > 0 || act.do === "solve" || act.do === "mess" ? 0.2 : 0.06);
  if (act.do === "solve") {
    const goal = new Map(act.goal.map(([c, r, t]) => [`${c},${r}`, tile(t)]));
    const todo: [Cell, Tile][] = [];
    for (const cell of every) {
      const now = latest(life(cell));
      const want = goal.get(cell.join(",")) ?? (act.rest ? tile(act.rest) : undefined);
      if (!want) continue;
      const same = SAME[want.kind] ?? 4;
      const alike = now.kind === want.kind && (now.ink ?? b.ink) === (want.ink ?? now.ink ?? b.ink) && (now.paper ?? b.paper) === (want.paper ?? now.paper ?? b.paper) && !!now.lid === !!want.lid;
      if (alike && mod(want.turn - now.turn, same) === 0) continue;
      todo.push([cell, { ...want, ink: want.ink ?? (now.kind === want.kind ? now.ink : undefined), paper: want.paper ?? (now.kind === want.kind ? now.paper : undefined) }]);
    }
    for (const q of act.goal) life([q[0], q[1]]);
    const at = todo.length ? start(todo.map((q) => q[0])) : [];
    todo.forEach(([cell, want], i) => {
      const now = latest(life(cell)), same = SAME[want.kind] ?? 4;
      const turnOnly = now.kind === want.kind && now.ink === want.ink && now.paper === want.paper && !!now.lid === !!want.lid;
      let by = mod(want.turn - now.turn, same);
      if (by === 3) by = -1;
      if (by === 2 && mod(cell[0] + cell[1], 2)) by = -2;
      if (same === 2 && mod(cell[0], 2)) by = -1;
      add(cell, { ...base, tuck, at: at[i]!, how: turnOnly ? "turn" : "over", b: turnOnly ? turned(now, by) : want, by: turnOnly ? by : 0, u: mid(cell) });
    });
    return;
  }
  if (act.do === "swap") {
    const to = boardOf(film, act.to), T = all.get(act.to)!;
    const big = Math.max(s, to.size), small = Math.min(s, to.size);
    if (big % small || (to.x - b.x) % small || (to.y - b.y) % small) throw new Error(`${where}: the sizes ${s} and ${to.size} must go into each other and both boards must lie on the same steps`);
    const coarse = s === big ? b : to;
    const blocks: Cell[] = Array.from({ length: coarse.cols * coarse.rows }, (_, i) => [i % coarse.cols, Math.floor(i / coarse.cols)]);
    const at = start(blocks);
    blocks.forEach(([c, r], i) => {
      const x = coarse.x + (c + 0.5) * big, y = coarse.y + (r + 0.5) * big;
      const inBlock = (board: Board, lifeOf: Life[][]) => lifeOf.flatMap((row, rr) => row.filter((_, cc) => Math.abs(board.x + (cc + 0.5) * board.size - x) < big / 2 && Math.abs(board.y + (rr + 0.5) * board.size - y) < big / 2).map((l) => { const t = latest(l); return t.kind === "flat" ? t.paper ?? board.paper : ""; }));
      const faces = new Set([...inBlock(b, L), ...inBlock(to, T)]), plain = faces.size === 1 && !faces.has("");
      for (const [board, lifeOf, how] of [[b, L, "away"], [to, T, "here"]] as const)
        lifeOf.forEach((row, rr) => row.forEach((l, cc) => {
          const px = board.x + (cc + 0.5) * board.size, py = board.y + (rr + 0.5) * board.size;
          if (Math.abs(px - x) < big / 2 && Math.abs(py - y) < big / 2) l.moves.push({ ...base, len: plain ? 0.001 : len, tuck, at: at[i]!, how, a: latest(l), b: latest(l), u: [x - board.x, y - board.y] });
        }));
    });
    return;
  }
  const cells = act.cells === "all" ? every : act.cells;
  if (!Array.isArray(cells)) throw new Error(`${where}: cells must be "all" or a list like [[2, 3]]`);
  const at = start(cells);
  const ratchet = act.do === "ratchet";
  if (ratchet && !act.beats?.length) throw new Error(`${where}: ratchet needs beats, the frame of each click`);
  if (act.do === "turn" || act.do === "ratchet") {
    const law = act.by ?? 1, n = act.block ?? 1, beats = act.do === "ratchet" ? act.beats : undefined;
    const way = beats ? { how: "ratchet" as const, beats, part: beats.map((_, k) => (act.do === "ratchet" && act.grow ? (6 * (k + 1) ** 2) / (beats.length * (beats.length + 1) * (2 * beats.length + 1)) : 1 / beats.length)), tuck: act.tuck ?? 0, at: beats[0]!, len: beats[beats.length - 1]! - beats[0]! + 6 } : { how: "turn" as const };
    cells.forEach((cell, i) => {
      const by = typeof law === "function" ? law(...cell) : law;
      if (!Number.isInteger(by) || by === 0) throw new Error(`${where}: by must be a whole number of quarters, not ${by}`);
      if (n === 1) { add(cell, { ...base, tuck, at: at[i]!, ...way, b: turned(latest(life(cell)), by), by, u: mid(cell) }); return; }
      const now = Array.from({ length: n * n }, (_, k) => latest(life([cell[0] + (k % n), cell[1] + Math.floor(k / n)])));
      for (let k = 0; k < n * n; k++) {
        // the tile that comes to lie here after the block has turned
        let x = k % n, y = Math.floor(k / n);
        for (let q = 0; q < mod(by); q++) [x, y] = [y, n - 1 - x];
        let [tx, ty] = [k % n, Math.floor(k / n)];
        for (let q = 0; q < mod(by); q++) [tx, ty] = [n - 1 - ty, tx];
        add([cell[0] + (k % n), cell[1] + Math.floor(k / n)], { to: [cell[0] + tx, cell[1] + ty], ...base, tuck: act.tuck ?? 0.06, at: at[i]!, ...way, b: turned(now[y * n + x]!, by), by, u: mid(cell, n), n });
      }
    });
  } else if (act.do === "mess") {
    cells.forEach((cell, i) => {
      const now = latest(life(cell)), same = SAME[now.kind] ?? 4;
      if (same === 1) return;
      const by = same === 2 ? (rnd(act.seed ?? 1, ...cell) < 0.5 ? 1 : -1) : [1, 2, -1][Math.floor(rnd(act.seed ?? 1, ...cell) * 3)]!;
      add(cell, { ...base, tuck, at: at[i]!, how: "turn", b: turned(now, by), by, u: mid(cell) });
    });
  } else if (act.do === "over") {
    cells.forEach((cell, i) => add(cell, { ...base, tuck, at: at[i]!, how: "over", b: tile(typeof act.to === "function" ? act.to(...cell) : act.to), u: mid(cell) }));
  } else if (act.do === "refuse") {
    cells.forEach((cell, i) => add(cell, { ...base, tuck: act.tuck ?? 0.04, at: at[i]!, len: act.len ?? 16, how: "refuse", b: latest(life(cell)), by: act.lean ?? 16, tries: act.tries ?? 1, hold: act.hold ?? 0, knocks: act.knocks, u: mid(cell) }));
  } else throw new Error(`${where}: there is no "${(act as { do: string }).do}"; there are turn mess solve over refuse ratchet swap`);
};

/* ---- one tile at one frame ---- */
export const eased = (name: string, t: number): number => {
  t = clamp(t);
  if (name === "even") return t;
  if (name === "slow") return t * t * t * (t * (6 * t - 15) + 10);
  if (name === "soft") { const q = Math.pow(t, 1.25); return 1 - Math.pow(1 - q, 2.6); }
  if (name !== "weight") throw new Error(`no ease "${name}"; there are weight soft slow even`);
  if (t < 0.22) return -0.03 * Math.sin((Math.PI * t) / 0.44);
  const u = ((t - 0.22) / 0.78) ** 1.1, k = 1.05;
  return -0.03 * (1 - u) ** 3 + 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2;
};
export type Pose = { tile: Tile; rot: number; sx: number; sy: number; u: [number, number]; moving: boolean; hidden: boolean; n: number; move?: Move; t: number };
export const pose = (l: Life, c: number, r: number, s: number, f: number): Pose => {
  const rest: Pose = { tile: l.first, rot: 0, sx: 1, sy: 1, u: [(c + 0.5) * s, (r + 0.5) * s], moving: false, hidden: l.moves.find((m) => m.how === "here") !== undefined && f < l.moves.find((m) => m.how === "here")!.at, n: 1, t: 0 };
  let m: Move | undefined;
  for (const q of l.moves) { if (q.at <= f) m = q; else break; }
  if (!m) return rest;
  const t = (f - m.at) / m.len;
  if (t >= 1) return { ...rest, tile: m.b, hidden: m.how === "away" };
  const live = { ...rest, tile: m.a, u: m.u, moving: true, hidden: false, n: m.n, move: m, t };
  if (m.how === "turn") { const k = eased(m.ease, t), z = 1 - m.tuck * Math.sin(Math.PI * clamp(k)); return { ...live, rot: m.by * 90 * k, sx: z, sy: z }; }
  if (m.how === "ratchet") { const k = m.beats!.reduce((q, b, i) => q + soft(f, b, 6) * m.part![i]!, 0); return { ...live, rot: m.by * 90 * k }; }
  if (m.how === "refuse") { const k = t * m.tries!, n = Math.floor(k), q = k - n, up = 0.45 * (1 - m.hold!), down = 1 - up - m.hold!, shake = (m.knocks ?? []).reduce((v, a) => (f >= a && f < a + 12 ? v + 3.4 * Math.sin((f - a + 0.5) * 1.9) * (1 - (f - a) / 12) : v), 0); return { ...live, rot: shake + m.by * (1 - n * 0.3) * (q < up ? soft(q * 20, 0, 20 * up) : q < up + m.hold! ? 1 : 1 - ((q - up - m.hold!) / down) ** 2 * (1 + 0.15 * Math.sin(Math.PI * ((q - up - m.hold!) / down)))) }; }
  const k = eased(m.ease === "weight" ? "soft" : m.ease, t), o1 = Math.abs(Math.cos(Math.PI * k)), open = o1 > 0.985 ? 1 : o1, past = k >= 0.5;
  const show = m.how === "over" ? (past ? m.b : m.a) : m.a;
  return { ...live, tile: show, sx: m.axis === "y" ? open : 1, sy: m.axis === "y" ? 1 : open, hidden: m.how === "away" ? past : m.how === "here" ? !past : false };
};

/** Where the tile lies at frame f that lay at c, r in frame f0: blocks that turn as one carry their tiles along. */
export const placeAt = (film: Film, board: string, c: number, r: number, f0: number, f: number): Cell => {
  const L = lives(film, board);
  let at: Cell = [c, r], t = f0;
  for (;;) {
    const m = L[at[1]]![at[0]]!.moves.find((q) => q.to && q.at + q.len > t && q.at + q.len <= f);
    if (!m) return at;
    at = m.to!; t = m.at + m.len;
  }
};

/* ---- runners ---- */
/** L: length of the way through the tile */
export type Visit = { L: number; /** where it stood before its tile was turned over, px: it slides from there */ slip?: [number, number]; c: number; r: number; a: number; b: number; kind: Tile["kind"]; f0: number; f1: number; u: number[] };
export type Track = { run: Run; fill: string; at: number; visits: Visit[]; hits: { f: number; v: number; c: number; r: number }[]; waits: [number, number, string][]; end: number };
const TRACKS = new WeakMap<Film, Track[]>();
const speedAt = (run: Run, f: number) => (Array.isArray(run.speed) ? run.speed.reduce((v, [a, s]) => (f >= a ? s : v), run.speed[0]![1]) : run.speed ?? 14);
/** Every runner of the film from its first to its last frame. They keep their distance, wait at a shut tile and go on when it opens. */
export const tracks = (film: Film): Track[] => {
  const hit = TRACKS.get(film);
  if (hit) return hit;
  type Body = { t: Track; v: number; u: number; cur: Visit; done: boolean; go: number; waitFrom: number; L: number };
  const bodies: Body[] = [];
  for (const run of film.runs ?? []) {
    const b = boardOf(film, run.board);
    if (run.r * 2 > b.size) throw new Error(`run "${run.id}": r ${run.r} is wider than a tile of ${b.size}`);
    for (let n = 0; n < (run.count ?? 1); n++) {
      const t: Track = { run, fill: run.fill, at: run.at + n * (run.every ?? Math.ceil((run.r * 3) / (speedAt(run, run.at) || 1))), visits: [], hits: [], waits: [], end: film.frames };
      bodies.push({ t, v: speedAt(run, run.at), u: 0, cur: undefined as unknown as Visit, done: false, go: 0, waitFrom: -1, L: 0 });
    }
  }
  const seenAs = (p: Pose): Tile => (p.moving && p.t > 0.8 ? p.move!.b : p.tile); // while it is turned over p.tile is already the face that shows
  const enter = (q: Body, c: number, r: number, side: number, f: number): boolean => {
    const b = boardOf(film, q.t.run.board), l = lives(film, b.id)[r]?.[c];
    if (!l) return false;
    const p = pose(l, c, r, b.size, f), T = seenAs(p), local = mod(side - T.turn);
    const ways = (WAYS[T.kind] ?? []).filter((w) => w.includes(local)).map((w) => (w[0] === local ? w[1] : w[0]));
    let out = ways[0], kind = T.kind;
    if (T.kind === "end" && local === 0) { out = 2; kind = "bar"; }
    if (ways.length > 1) {
      const want = q.t.run.go?.[q.go];
      if (want) { out = ways.find((w) => mod(w + T.turn) === SIDES.indexOf(want)); q.go++; if (out === undefined) throw new Error(`run "${q.t.run.id}": at tile ${c},${r} it cannot leave to ${want}`); }
      else out = ways.find((w) => mod(w - local) === 2) ?? ways[0];
    }
    if (out === undefined) return false;
    if (q.cur) q.cur.f1 = f;
    q.cur = { c, r, a: local, b: out, kind, f0: f, f1: film.frames, u: [], L: 0 };
    q.t.visits.push(q.cur);
    q.L = T.kind === "end" ? b.size / 2 : wayLength(kind, local, out, b.size);
    q.cur.L = q.L;
    return true;
  };
  const settled = (p: Pose) => !p.moving || (p.move!.how === "refuse" && Math.abs(p.move!.by) < 5) || (p.move!.how !== "refuse" && p.move!.how !== "ratchet" && p.t > 0.8);
  for (let f = Math.min(0, ...bodies.map((q) => q.t.at)); f < film.frames; f++) for (const q of bodies) {
    if (q.done || f < q.t.at) continue;
    if (f >= (q.t.run.until ?? Infinity)) { if (q.cur) q.cur.f1 = f; q.done = true; q.t.end = f; continue; } // gone: nobody waits behind it
    const run = q.t.run, b = boardOf(film, run.board), s = b.size;
    if (!q.t.visits.length) {
      if (!enter(q, run.from[0], run.from[1], SIDES.indexOf(run.from[2]), f)) throw new Error(`run "${run.id}": tile ${run.from[0]},${run.from[1]} is not open at ${run.from[2]} in frame ${f}`);
      q.u = (run.start ?? 0) * q.L;
      q.cur.u.push(q.u);
      continue;
    }
    const [hc, hr] = placeAt(film, b.id, q.cur.c, q.cur.r, q.cur.f0, f);
    const here = pose(lives(film, b.id)[hr]![hc]!, hc, hr, s, f);
    // its tile was turned over while it waited in it: it goes on by the way on the new face, as far along as it was
    const flip = lives(film, b.id)[hr]![hc]!.moves.find((m) => m.how === "over" && m.at + m.len / 2 > f - 1 && m.at + m.len / 2 <= f && m.at > q.cur.f0);
    if (flip) {
      const was = q.cur, before = onWay(was.kind, was.a, was.b, q.u, s), t0 = (flip.a.turn * Math.PI) / 2, share = q.u / wayLength(was.kind, was.a, was.b, s), v = q.v;
      const spot = (p: { x: number; y: number }, t: number): [number, number] => [(p.x - s / 2) * Math.cos(t) - (p.y - s / 2) * Math.sin(t), (p.x - s / 2) * Math.sin(t) + (p.y - s / 2) * Math.cos(t)];
      const side = mod(was.a + flip.a.turn);
      // a back without a way at that side: it stays where it stands, on top of the new face
      if (enter(q, hc, hr, side, f)) {
      q.u = share * q.L; q.v = v;
      const now = spot(onWay(q.cur.kind, q.cur.a, q.cur.b, q.u, s), (flip.b.turn * Math.PI) / 2), old = spot(before, t0);
      q.cur.slip = [old[0] - now[0], old[1] - now[1]];
      q.cur.u.push(q.u);
      continue;
      }
    }
    const still = settled(here);
    const T = seenAs(here), exit = mod(q.cur.b + T.turn);
    const nc = hc + [0, 1, 0, -1][exit]!, nr = hr + [-1, 0, 1, 0][exit]!, off = nc < 0 || nr < 0 || nc >= b.cols || nr >= b.rows;
    let limit = Infinity, why = "";
    if (T.kind === "end") { limit = q.L; why = "end"; }
    else if (!still) { limit = q.L - run.r * (here.n > 1 ? 0 : 1); why = "its tile is turning"; }
    else if (!off) {
      const np = pose(lives(film, b.id)[nr]![nc]!, nc, nr, s, f);
      if (!settled(np) || !ports(seenAs(np)).includes(mod(exit + 2)) || np.hidden) {
        // a tile stuck askew reaches over its edge: stop at the tile, not under it
        const askew = np.moving && np.move!.how === "refuse" && (np.move!.hold ?? 0) > 0.5 ? (s / 2) * (Math.SQRT2 * Math.cos(((45 - (Math.abs(np.move!.by) % 90)) * Math.PI) / 180) - 1) : 0;
        limit = q.L - run.r - askew; why = `tile ${nc},${nr} is shut`;
      }
    }
    const half = (k: Run) => (k.long ? k.long / 2 : k.r);
    for (const o of bodies) {
      if (o === q || o.done || !o.cur || o.t.run.board !== run.board) continue;
      const gap = half(run) + half(o.t.run) + 4;
      if (o.cur.c === q.cur.c && o.cur.r === q.cur.r && o.cur.b === q.cur.b && o.u > q.u && o.u - gap < limit) { limit = o.u - gap; why = "queue"; }
      else if (!off && o.cur.c === nc && o.cur.r === nr && mod(o.cur.a + seenAs(pose(lives(film, b.id)[nr]![nc]!, nc, nr, s, f)).turn) === mod(exit + 2) && q.L + o.u - gap < limit) { limit = q.L + o.u - gap; why = "queue"; }
      // somebody comes the other way out of the next tile: nobody drives through anybody, both wait until a tile turns
      else if (!off && o.cur.c === nc && o.cur.r === nr && mod(o.cur.b + seenAs(pose(lives(film, b.id)[nr]![nc]!, nc, nr, s, f)).turn) === mod(exit + 2) && q.L - half(run) < limit) { limit = q.L - half(run); why = "head on"; }
    }
    const v0 = speedAt(run, f);
    if (v0 === 0 && q.v <= 0) { q.v = 0; q.cur.u.push(q.u); continue; } // speed 0: it stands where it was put, whatever comes near
    q.v += clamp(v0 - q.v, -v0 * 0.5 - 1, v0 * 0.16 + 0.2);
    let u = q.u + q.v;
    if (u >= limit) {
      if (q.v > 2.5 && q.u < limit - 0.5) { q.t.hits.push({ f, v: q.v, c: q.cur.c, r: q.cur.r }); q.v = why === "queue" ? 0 : -q.v * 0.34; }
      else q.v = 0;
      u = Math.max(Math.min(q.u, limit), Math.min(limit, u));
      if (q.waitFrom < 0) { q.waitFrom = f; q.t.waits.push([f, f, why]); }
      q.t.waits[q.t.waits.length - 1]![1] = f;
    } else if (q.v > v0 * 0.6) q.waitFrom = -1;
    else if (q.waitFrom >= 0) q.t.waits[q.t.waits.length - 1]![1] = f;
    if (u >= q.L && T.kind !== "end") {
      const over = u - q.L;
      if (off || !enter(q, nc, nr, mod(exit + 2), f)) { q.cur.f1 = f; q.done = true; q.t.end = f; continue; }
      q.u = over;
    } else q.u = Math.max(0, u);
    q.cur.u.push(q.u);
  }
  const out = bodies.map((q) => q.t);
  TRACKS.set(film, out);
  return out;
};
/** Where a runner is, in px of the world, or null. */
export const runnerAt = (film: Film, t: Track, f: number) => {
  if (f < t.at || f >= (t.run.until ?? Infinity) || f >= t.end) return null;
  const home = boardOf(film, t.run.board);
  if (f < (home.from ?? -Infinity) || f >= (home.until ?? Infinity)) return null;
  const v = t.visits.find((q) => f >= q.f0 && f < q.f1);
  if (!v) return null;
  const b = boardOf(film, t.run.board), i = clamp(f - v.f0, 0, v.u.length - 1), lo = Math.floor(i);
  const u = mix(v.u[lo]!, v.u[Math.min(lo + 1, v.u.length - 1)]!, i - lo), [c, r] = placeAt(film, b.id, v.c, v.r, v.f0, f), p = pose(lives(film, b.id)[r]![c]!, c, r, b.size, f);
  if (p.hidden) return null;
  const flat = p.move && p.move.how !== "turn" && p.move.how !== "ratchet" ? [p.sx, p.sy] as const : [1, 1] as const;
  const away = v.slip ? 1 - soft(f, v.f0, 10) : 0;
  const q = onWay(v.kind, v.a, v.b, u, b.size), t0 = (p.tile.turn * Math.PI) / 2, a = (p.rot * Math.PI) / 180;
  // first as it lies in its tile, then round the middle the tile (or its block) turns about
  const x = q.x - b.size / 2, y = q.y - b.size / 2, X = (c + 0.5) * b.size + x * Math.cos(t0) - y * Math.sin(t0) + away * (v.slip?.[0] ?? 0) - p.u[0], Y = (r + 0.5) * b.size + x * Math.sin(t0) + y * Math.cos(t0) + away * (v.slip?.[1] ?? 0) - p.u[1];
  return { x: b.x + p.u[0] + (X * Math.cos(a) - Y * Math.sin(a)) * flat[0], y: b.y + p.u[1] + (X * Math.sin(a) + Y * Math.cos(a)) * flat[1], sx: flat[0], sy: flat[1], rot: q.rot + ((a + t0) * 180) / Math.PI, c, r, lid: !!p.tile.lid, board: b.id };
};

/* ---- words ---- */
export const styleOf = (film: Film, w: Words) => ({ font: w.face ?? film.face ?? "parkinsans", wght: w.wght ?? 700, track: w.track ?? -0.02, pairs: w.pairs });
/** size, start and base line of a text, and its box, in px of the world */
export const setWords = (film: Film, w: Words) => {
  const b = boardOf(film, w.board), [c, r, n, m] = w.cell, pad = w.pad ?? b.size * 0.1, st = styleOf(film, w);
  const X = b.x + c * b.size, Y = b.y + r * b.size, W = n * b.size, H = m * b.size;
  let size = w.size as number;
  if (w.size === "fit") { const l = layout(w.text, { ...st, size: 100 }); size = Math.floor(Math.min(((W - 2 * pad) / (l.x1 - l.x0)) * 100, ((H - 2 * pad) / (l.bottom - l.top)) * 100)); }
  if (!(size > 0)) throw new Error(`words "${w.text}": size must be a number of px or "fit"`);
  const l = layout(w.text, { ...st, size }), al = w.align ?? "l", va = w.valign ?? "m";
  const x = startX(l, al === "l" ? X + pad : al === "r" ? X + W - pad : X + W / 2, al, al !== "l") + (w.dx ?? 0);
  const y = (va === "t" ? Y + pad + l.cap : va === "b" ? Y + H - pad : Y + H / 2 + l.cap / 2) + (w.dy ?? 0);
  return { l, size, x, y, box: [x + l.x0, y + l.top, x + l.x1, y + l.bottom] as [number, number, number, number], field: [X, Y, W, H] as [number, number, number, number], style: { ...st, size } };
};

export const camera = (film: Film, f: number): [number, number, number] => {
  const keys = film.camera ?? [{ at: 0, v: [540, 960, 1] as [number, number, number] }];
  let v = keys[0]!.v;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    const len = k.len ?? 22, t = k.curve === "cut" ? 1 : k.curve === "glide" ? glide(f, k.at, len) : k.curve === "soft" ? soft(f, k.at, len) : k.curve === "even" ? lin(f, k.at, k.at + len) : hand(f, k.at, k.at + len);
    const z = Math.exp(mix(Math.log(v[2]), Math.log(k.v[2]), t));
    // when the zoom changes, the place follows it, so that one point of the picture stands still
    const p = Math.abs(k.v[2] - v[2]) < 1e-6 ? t : (1 / z - 1 / v[2]) / (1 / k.v[2] - 1 / v[2]);
    v = [mix(v[0], k.v[0], p), mix(v[1], k.v[1], p), z];
  }
  return v;
};
/** words with `screen` at frame f as words of the world */
export const pinned = (film: Film, w: Words, f: number): Words => {
  if (!w.screen) return w;
  const b = boardOf(film, w.board), [cx, cy, z] = camera(film, f), k = w.screen;
  let [, x, top, size] = k[0]!;
  for (let i = 1; i < k.length; i++) { const t = hand(f, k[i - 1]![0], k[i]![0]); if (f >= k[i - 1]![0]) [x, top, size] = [1, 2, 3].map((q) => mix(k[i - 1]![q]!, k[i]![q]!, t)) as [number, number, number]; }
  return { ...w, cell: [0, 0, b.cols, b.rows], align: "l", valign: "t", pad: 0, size: size / z, dx: cx + (x - 540) / z - b.x, dy: cy + (top - 960) / z - b.y };
};
export const toScreen = (film: Film, f: number, x: number, y: number): [number, number] => { const [cx, cy, z] = camera(film, f); return [(x - cx) * z + 540, (y - cy) * z + 960]; };

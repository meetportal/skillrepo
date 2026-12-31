/** Layouts. A lay says where each thing lies. Grid lays use whole cells and one gap, so all gaps in the picture are equal to the pixel. */
import { chance } from "./ease";
export type Span = [number, number];
/** centre, size and angle in world px (1080 by 1920) */
export type Slot = { x: number; y: number; w: number; h: number; rot: number };
export type Grid = { cell?: number | [number, number]; gap?: number; /** where the middle of the lay stands */ x?: number; y?: number; /** or its upper edge */ top?: number };
export type Need = { id: string; size: (cell: [number, number], gap: number) => [number, number]; span: Span; turns: boolean };
export type Laid = { kind: "grid" | "row" | "heap" | "word"; slots: Record<string, Slot>; order: string[]; gap: number; cell: [number, number]; box: [number, number, number, number]; cells?: Record<string, [number, number, number, number]>; cols?: number; rows?: number };
/** what a lay function gets from the film */
export type Ctx = { need: (id: string) => Need; lay: (name: string) => Laid; grid: Grid };
export type Lay = (c: Ctx) => Laid;

const cellOf = (g: Grid, d: Grid) => { const c = g.cell ?? d.cell ?? 120; return { cell: (Array.isArray(c) ? c : [c, c]) as [number, number], gap: g.gap ?? d.gap ?? 20, x: g.x ?? d.x ?? 540, y: g.y ?? d.y ?? 820, top: g.top ?? (g.y === undefined ? d.top : undefined) }; };
type At = [number, number, number, number]; // col, row, cols, rows
const place = (cells: Record<string, At>, cols: number, rows: number, g: ReturnType<typeof cellOf>, order: string[], origin?: [number, number]): Laid => {
  const [cw, ch] = g.cell, W = cols * cw + (cols - 1) * g.gap, H = rows * ch + (rows - 1) * g.gap;
  const x0 = origin?.[0] ?? g.x - W / 2, y0 = origin?.[1] ?? g.top ?? g.y - H / 2, slots: Record<string, Slot> = {};
  for (const id of order) { const [c, r, a, b] = cells[id]!, w = a * cw + (a - 1) * g.gap, h = b * ch + (b - 1) * g.gap; slots[id] = { x: x0 + c * (cw + g.gap) + w / 2, y: y0 + r * (ch + g.gap) + h / 2, w, h, rot: 0 }; }
  return { kind: "grid", slots, order, gap: g.gap, cell: g.cell, box: [x0, y0, x0 + W, y0 + H], cells, cols, rows };
};

/** A picture of the layout in letters: `map(["TTTT", "eekk"], { T: "title", e: "env", k: "key" })`. One sign is one cell, "." stays empty. Each letter must fill a rectangle. */
export const map = (picture: string[], key: Record<string, string>, opt: Grid = {}): Lay => (c) => {
  const cols = Math.max(...picture.map((r) => r.length)), cells: Record<string, At> = {}, order: string[] = [];
  picture.forEach((r, j) => { if (r.length !== cols) throw new Error(`map: row ${j + 1} "${r}" has ${r.length} signs, the widest has ${cols}`); });
  picture.forEach((r, j) => [...r].forEach((s, i) => { if (s === "." || s === " ") return; const id = key[s]; if (!id) throw new Error(`map: the letter "${s}" stands for nothing; add it to the key`); c.need(id); const a = cells[id]; if (!a) { cells[id] = [i, j, 1, 1]; order.push(id); } else { a[2] = Math.max(a[2], i - a[0] + 1); a[3] = Math.max(a[3], j - a[1] + 1); if (i < a[0]) throw new Error(`map: "${s}" (${id}) is not a rectangle`); } }));
  for (const s of Object.keys(key)) if (!cells[key[s]!]) throw new Error(`map: "${s}" (${key[s]}) is in the key but not in the picture`);
  for (const [s, id] of Object.entries(key)) { const [x, y, w, h] = cells[id]!; let k = 0; picture.forEach((r) => [...r].forEach((q) => { if (q === s) k++; })); if (k !== w * h) throw new Error(`map: "${s}" (${id}) does not fill a rectangle: ${k} cells inside ${w} by ${h} at column ${x + 1}, row ${y + 1}`); }
  return place(cells, cols, picture.length, cellOf(opt, c.grid), order);
};

const spans = (q: Need): Span[] => (q.turns && q.span[0] !== q.span[1] ? [q.span, [q.span[1], q.span[0]]] : [q.span]);
/** Solved for you: fills `cols` columns from the upper left without holes if the things allow it, big ones first. Another `seed` gives another solution. */
export const pack = (ids: string[], opt: Grid & { cols: number; seed?: number; rows?: number }): Lay => (c) => {
  const need = ids.map(c.need), area = need.reduce((s, q) => s + q.span[0] * q.span[1], 0), cols = opt.cols, seed = opt.seed ?? 1;
  for (const q of need) if (Math.min(...spans(q).map((s) => s[0])) > cols) throw new Error(`pack: "${q.id}" is wider than ${cols} columns`);
  const sorted = need.map((q, i) => ({ q, i, k: q.span[0] * q.span[1] * (0.75 + 0.5 * chance(i + 1, seed)) })).sort((a, b) => b.k - a.k).map((v) => v.q);
  for (let rows = opt.rows ?? Math.ceil(area / cols); rows < 40; rows++) {
    const grid = new Uint8Array(cols * rows), got: Record<string, At> = {}; let holes = cols * rows - area, nodes = 0;
    const left = new Set(sorted);
    const go = (from: number): boolean => {
      if (!left.size) return true;
      if (++nodes > 60000) return false;
      let k = from; while (k < grid.length && grid[k]) k++;
      if (k >= grid.length) return false;
      const x = k % cols, y = (k - x) / cols;
      const tried = new Set<string>();
      for (const q of [...left]) for (const [w, h] of spans(q)) {
        if (tried.has(w + "x" + h)) continue;
        if (x + w > cols || y + h > rows) continue;
        let ok = true; for (let j = 0; ok && j < h; j++) for (let i = 0; i < w; i++) if (grid[k + j * cols + i]) { ok = false; break; }
        if (!ok) continue;
        tried.add(w + "x" + h);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[k + j * cols + i] = 1;
        left.delete(q); got[q.id] = [x, y, w, h];
        if (go(k + w)) return true;
        left.add(q); delete got[q.id];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid[k + j * cols + i] = 0;
      }
      if (holes > 0) { holes--; grid[k] = 1; if (go(k + 1)) return true; grid[k] = 0; holes++; }
      return false;
    };
    if (go(0)) return place(got, cols, rows, cellOf(opt, c.grid), ids);
    if (opt.rows) throw new Error(`pack: these things do not fit into ${cols} by ${rows} cells`);
  }
  throw new Error("pack: no solution");
};

/** Puts one thing into a grid lay at a cell; what lies there makes room and as little as possible moves. The grid stays where it is (`still: false` centres it again). Things in `hold` do not move. More rows are added only when nothing else helps. */
export const insert = (base: string, id: string, at: { col: number; row: number; span?: Span; cols?: number; still?: boolean; hold?: string[] }): Lay => (c) => {
  const b = c.lay(base); if (b.kind !== "grid") throw new Error(`insert: "${base}" is not a grid lay`);
  const q = c.need(id), sp = at.span ?? q.span, cols = Math.max(at.cols ?? b.cols!, at.col + sp[0]), fixed: At = [at.col, at.row, ...sp];
  const old = b.cells!, over = (p: At, r: At) => p[0] < r[0] + r[2] && r[0] < p[0] + p[2] && p[1] < r[1] + r[3] && r[1] < p[1] + p[3];
  if (old[id]) throw new Error(`insert: "${id}" is already in "${base}"`);
  const far = (k: string) => Math.hypot(old[k]![0] + old[k]![2] / 2 - at.col - sp[0] / 2, old[k]![1] + old[k]![3] / 2 - at.row - sp[1] / 2);
  const near = [...b.order].sort((x, y) => far(x) - far(y)), hit = near.filter((k) => over(old[k]!, fixed)), rest = near.filter((k) => !hit.includes(k) && !at.hold?.includes(k)), firm = near.filter((k) => !hit.includes(k) && at.hold?.includes(k));
  const stuck = hit.find((k) => at.hold?.includes(k)); if (stuck) throw new Error(`insert: "${stuck}" lies where "${id}" shall go, but it is in hold`);
  let best: { cost: number; cells: Record<string, At>; rows: number } | undefined;
  for (let rows = Math.max(b.rows!, at.row + sp[1]); rows < b.rows! + 8 && !best; rows++) for (let loose = 0; loose <= Math.min(rest.length, 6); loose++) {
    const free = [...hit, ...rest.slice(0, loose)].sort((x, y) => old[y]![2] * old[y]![3] - old[x]![2] * old[x]![3]), stay = [...firm, ...rest.slice(loose)], cells: Record<string, At> = { [id]: fixed }; for (const k of stay) cells[k] = old[k]!;
    if (stay.some((k) => old[k]![1] + old[k]![3] > rows)) continue;
    let nodes = 0;
    const go = (i: number, cost: number) => {
      if (best && cost >= best.cost) return; if (++nodes > 20000) return;
      if (i === free.length) { best = { cost, cells: { ...cells }, rows }; return; }
      const k = free[i]!, [ox, oy, w, h] = old[k]!, spots: [number, At][] = [];
      for (const [a, e] of w !== h && c.need(k).turns ? [[w, h], [h, w]] as Span[] : [[w, h]] as Span[]) for (let y = 0; y + e <= rows; y++) for (let x = 0; x + a <= cols; x++) { const p: At = [x, y, a, e]; if (!Object.values(cells).some((r) => over(p, r))) spots.push([Math.hypot(x - ox, y - oy) + (a !== w ? 0.8 : 0), p]); }
      spots.sort((x, y) => x[0] - y[0]);
      for (const [d, p] of spots.slice(0, 8)) { cells[k] = p; go(i + 1, cost + d); delete cells[k]; }
    };
    go(0, 0);
    if (best && loose >= 2) break;
  }
  if (!best) throw new Error(`insert: no room for "${id}" at column ${at.col}, row ${at.row}`);
  return place(best.cells, cols, best.rows, { cell: b.cell, gap: b.gap, x: (b.box[0] + b.box[2]) / 2, y: (b.box[1] + b.box[3]) / 2, top: undefined }, [...b.order, id], at.still === false ? undefined : [b.box[0], b.box[1]]);
};
/** The lay without these things. The others stay (`close: true` packs them again, `cols` as wide). */
export const without = (base: string, ids: string[], opt: { close?: boolean; cols?: number } & Grid = {}): Lay => (c) => {
  const b = c.lay(base), order = b.order.filter((k) => !ids.includes(k));
  for (const k of ids) if (!b.slots[k]) throw new Error(`without: "${k}" is not in "${base}"`);
  if (opt.close) return pack(order, { cell: b.cell, gap: b.gap, cols: opt.cols ?? b.cols!, x: opt.x ?? (b.box[0] + b.box[2]) / 2, ...(opt.y === undefined && opt.top === undefined ? { y: (b.box[1] + b.box[3]) / 2 } : opt), rows: undefined })(c);
  const pick = <T>(o: Record<string, T>) => Object.fromEntries(order.map((k) => [k, o[k]!])) as Record<string, T>;
  return { ...b, order, slots: pick(b.slots), cells: b.cells ? pick(b.cells) : undefined };
};
/** The same lay somewhere else: moved by dx, dy, or two lays side by side with `both`. */
export const shifted = (base: string, dx: number, dy = 0): Lay => (c) => { const b = c.lay(base); return { ...b, box: [b.box[0] + dx, b.box[1] + dy, b.box[2] + dx, b.box[3] + dy], slots: Object.fromEntries(Object.entries(b.slots).map(([k, s]) => [k, { ...s, x: s.x + dx, y: s.y + dy }])) }; };
/** Several lays as one picture, for example a heap here and a grid there. */
export const both = (...names: string[]): Lay => (c) => { const all = names.map(c.lay), ids = all.flatMap((l) => l.order); const twice = ids.find((k, i) => ids.indexOf(k) !== i); if (twice) throw new Error(`both: "${twice}" is in two of the lays ${names.join(", ")}`); return { ...all[0]!, kind: all.every((l) => l.kind === all[0]!.kind) ? all[0]!.kind : "heap", order: ids, slots: Object.assign({}, ...all.map((l) => l.slots)), cells: undefined, box: [Math.min(...all.map((l) => l.box[0])), Math.min(...all.map((l) => l.box[1])), Math.max(...all.map((l) => l.box[2])), Math.max(...all.map((l) => l.box[3]))] }; };
/** One line, own sizes, equal gaps, middles on one line. `down: true` for a column; `edge: "end"` stands them all on one line. */
export const row = (ids: string[], opt: Grid & { down?: boolean; edge?: "middle" | "start" | "end" } = {}): Lay => (c) => {
  const g = cellOf(opt, c.grid), sz = ids.map((k) => c.need(k).size(g.cell, g.gap)), a = opt.down ? 1 : 0, sum = sz.reduce((s, v) => s + v[a]!, 0) + g.gap * (ids.length - 1), thick = Math.max(...sz.map((v) => v[1 - a]!)), slots: Record<string, Slot> = {};
  let at = (a ? g.top ?? g.y - sum / 2 : g.x - sum / 2); const mid = a ? g.x : g.top !== undefined ? g.top + thick / 2 : g.y, y0 = a ? at : mid - thick / 2, x0 = a ? mid - thick / 2 : at;
  ids.forEach((k, i) => { const [w, h] = sz[i]!, off = opt.edge === "end" ? (thick - sz[i]![1 - a]!) / 2 : opt.edge === "start" ? -(thick - sz[i]![1 - a]!) / 2 : 0; slots[k] = a ? { x: mid + off, y: at + h / 2, w, h, rot: 0 } : { x: at + w / 2, y: mid + off, w, h, rot: 0 }; at += sz[i]![a]! + g.gap; });
  return { kind: "row", slots, order: ids, gap: g.gap, cell: g.cell, box: a ? [x0, y0, x0 + thick, y0 + sum] : [x0, y0, x0 + sum, y0 + thick] };
};
/** Disorder on purpose: things lie across each other inside w by h, evenly spread, every angle up to `turn` degrees. The last one lies on top. */
export const heap = (ids: string[], opt: Grid & { w?: number; h?: number; seed?: number; turn?: number; round?: boolean } = {}): Lay => (c) => {
  const g = cellOf(opt, c.grid), W = opt.w ?? 900, H = opt.h ?? 1200, s = opt.seed ?? 1, slots: Record<string, Slot> = {}, n = ids.length, y0 = g.top !== undefined ? g.top + H / 2 : g.y;
  const cols = Math.max(1, Math.round(Math.sqrt((n * W) / H))), rows = Math.ceil(n / cols), spots = Array.from({ length: cols * rows }, (_, i) => i).sort((a, b) => chance(a + 1, s) - chance(b + 1, s)).slice(0, n);
  ids.forEach((k, i) => { const [w, h] = c.need(k).size(g.cell, g.gap), q = spots[i]!, u = ((q % cols) + 0.5 + (chance(i + 1, s + 3) - 0.5) * 0.8) / cols - 0.5, v = (Math.floor(q / cols) + 0.5 + (chance(i + 1, s + 5) - 0.5) * 0.8) / rows - 0.5, m = opt.round ? Math.min(1, 0.5 / Math.max(0.01, Math.hypot(u, v))) : 1; slots[k] = { x: g.x + u * W * m, y: y0 + v * H * m, w, h, rot: (chance(i + 1, s + 7) * 2 - 1) * (opt.turn ?? 38) }; });
  return { kind: "heap", slots, order: ids, gap: 0, cell: g.cell, box: [g.x - W / 2, y0 - H / 2, g.x + W / 2, y0 + H / 2] };
};
/** All on one neat stack at x, y, each a little off. For things that are put away into a folder or box. */
export const stack = (ids: string[], opt: Grid & { off?: number; turn?: number; lie?: boolean } = {}): Lay => (c) => { const g = cellOf(opt, c.grid), o = opt.off ?? 4, slots: Record<string, Slot> = {}; ids.forEach((k, i) => { const [w, h] = c.need(k).size(g.cell, g.gap); slots[k] = { x: g.x + (chance(i, 4) - 0.5) * o * 4, y: g.y + (chance(i, 6) - 0.5) * o * 4, w, h, rot: (chance(i, 8) - 0.5) * 2 * (opt.turn ?? 2) }; }); return { kind: "heap", slots, order: ids, gap: 0, cell: g.cell, box: [g.x, g.y, g.x, g.y] }; };
/** The order after a knock at a point: things are pushed away from it, less with distance, and end crooked. The result is meant to look wrong. */
export const jolt = (base: string, at: [number, number], opt: { power?: number; reach?: number; turn?: number; seed?: number; keep?: string[] } = {}): Lay => (c) => {
  const b = c.lay(base), slots: Record<string, Slot> = {}, P = opt.power ?? 120, D = opt.reach ?? 700;
  b.order.forEach((k, i) => { const s = b.slots[k]!; if (opt.keep?.includes(k)) { slots[k] = s; return; } const dx = s.x - at[0], dy = s.y - at[1], d = Math.hypot(dx, dy) || 1, f = Math.pow(Math.max(0, 1 - d / D), 1.2), a = (chance(i + 1, (opt.seed ?? 1) + 2) - 0.5) * 0.7, m = 1 / Math.sqrt(Math.max(0.5, (s.w * s.h) / 40000)); slots[k] = { ...s, x: s.x + ((dx * Math.cos(a) - dy * Math.sin(a)) / d) * P * f * m, y: s.y + ((dx * Math.sin(a) + dy * Math.cos(a)) / d) * P * f * m, rot: s.rot + (chance(i + 1, opt.seed ?? 1) * 2 - 1) * (opt.turn ?? 26) * f * m }; });
  return { ...b, kind: "heap", slots, cells: undefined };
};

/** A lay with some things put elsewhere by hand, added to their place: `nudge("mess", { cup: { x: -120, y: 80, rot: 12 } })`. Unlike a move it stays when the next act comes. */
export const nudge = (base: string, by: Record<string, { x?: number; y?: number; rot?: number }>): Lay => (c) => { const b = c.lay(base); for (const k of Object.keys(by)) if (!b.slots[k]) throw new Error(`nudge: "${k}" is not in "${base}"`); return { ...b, kind: "heap", cells: undefined, slots: Object.fromEntries(Object.entries(b.slots).map(([k, s]) => { const q = by[k]; return [k, q ? { ...s, x: s.x + (q.x ?? 0), y: s.y + (q.y ?? 0), rot: s.rot + (q.rot ?? 0) } : s]; })) }; };

/* ---------- letters out of things: 5 cells high, strokes one cell wide ---------- */
const ABC: Record<string, string[]> = Object.fromEntries(`A 111 101 111 101 101|B 110 101 110 101 111|C 111 100 100 100 111|D 110 101 101 101 110|E 111 100 111 100 111|F 111 100 111 100 100|G 1111 1000 1011 1001 1111|H 101 101 111 101 101|I 1 1 1 1 1|J 001 001 001 101 111|K 101 101 110 101 101|L 100 100 100 100 111|M 11111 10101 10101 10101 10101|N 1111 1001 1001 1001 1001|O 111 101 101 101 111|P 111 101 111 100 100|Q 1110 1010 1010 1010 1111|R 111 101 110 101 101|S 111 100 111 001 111|T 111 010 010 010 010|U 101 101 101 101 111|V 101 101 101 101 010|W 10101 10101 10101 10101 11111|X 101 101 010 101 101|Y 101 101 111 010 010|Z 111 001 010 100 111|! 1 1 1 0 1|? 111 001 011 000 010|. 0 0 0 0 1|+ 000 010 111 010 000`.split("|").map((v) => { const [k, ...r] = v.split(" "); return [k!, r]; }));
/** Things gather into letters. Long things (a pencil, a ruler, a key) become the strokes, one cell things fill the corners. Up to four letters; `cell` is worked out from `w`. Things that are not needed stay out. */
export const spell = (text: string, ids: string[], opt: Grid & { w?: number } = {}): Lay => (c) => {
  const cols: string[] = []; const T = text.toUpperCase(), lit = [...T].map((k) => { const a = ABC[k]; if (!a) throw new Error(`spell: no letter "${k}" (A to Z, ! ? . +)`); return a; });
  const W = lit.reduce((s, a) => s + a[0]!.length, 0) + lit.length - 1, base = cellOf(opt, c.grid), rate = base.gap / base.cell[0], cell = (opt.w ?? 900) / (W + (W - 1) * rate), gap = cell * rate, on: boolean[][] = Array.from({ length: 5 }, () => Array(W).fill(false)); void cols;
  let x = 0; for (const a of lit) { a.forEach((r, j) => [...r].forEach((q, i) => { if (q === "1") on[j]![x + i] = true; })); x += a[0]!.length + 1; }
  const free = on.map((r) => [...r]), left = ids.map(c.need).sort((a, b) => Math.max(...b.span) - Math.max(...a.span)), cells: Record<string, At> = {}, order: string[] = [];
  const run = (i: number, j: number, dx: number, dy: number, k: number) => { for (let q = 0; q < k; q++) if (!free[j + dy * q]?.[i + dx * q]) return false; return true; };
  for (const q of left) { const k = Math.max(...q.span); if (Math.min(...q.span) !== 1) continue; if (k < 2) continue;
    let hit: [number, number, number, number, number] | undefined;
    for (let i = 0; i < W; i++) for (let j = 0; j < 5; j++) for (const [dx, dy] of [[0, 1], [1, 0]] as Span[]) { if (!run(i, j, dx, dy, k)) continue; const before = free[j - dy]?.[i - dx] ? 1 : 0, after = free[j + dy * k]?.[i + dx * k] ? 1 : 0, score = before + after; if (!hit || score < hit[4]) hit = [i, j, dx, dy, score]; }
    if (hit) { const [i, j, dx, dy] = hit; for (let s = 0; s < k; s++) free[j + dy * s]![i + dx * s] = false; cells[q.id] = [i, j, dx ? k : 1, dy ? k : 1]; order.push(q.id); } }
  const small = left.filter((q) => q.span[0] === 1 && q.span[1] === 1); let need = 0;
  free.forEach((r, j) => r.forEach((v, i) => { if (!v) return; const q = small.shift(); if (!q) { need++; return; } cells[q.id] = [i, j, 1, 1]; order.push(q.id); }));
  if (need) throw new Error(`spell "${text}": ${need} more things of one cell are needed`);
  return { ...place(cells, W, 5, { ...base, cell: [cell, cell], gap }, order), kind: "word" };
};

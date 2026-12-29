import type { Act, Exchange, Film, Poster } from "./film";
import { bake, COLS, Corners, cover, extent, Form, FRAME, inside, isDisc, mixForm, ROWS, Shape } from "./form";
import { run } from "./motion";

/** One piece on its way from poster to poster. `was` and `id` are the old and the new shape it belongs to. */
export type Move = { key: string; was?: string; id?: string; from: Form; to: Form; fill: string; fillTo: string; z0: number; z1: number; ground?: "grows" | "shrinks"; delay: number };
/** What is drawn in one frame, bottom first. `sweep` is a new colour crossing the shape. */
export type Item = { key: string; id?: string; was?: string; form: Form; fill: string; sweep?: { fill: string; t: number; angle: number }; /** a cut piece: px of its own colour round it, so that no seam shows */ seam?: number; /** an act is still moving it */ busy?: boolean };

const area = (f: Form) => Math.max(0.01, f.w * f.h);
const off = (f: Form, side: string): Form => {
  const e = extent(f);
  return side === "left" ? { ...f, x: f.x - e.x1 - 0.1 } : side === "right" ? { ...f, x: f.x + COLS - e.x0 + 0.1 }
    : side === "top" ? { ...f, y: f.y - e.y1 - 0.1 } : side === "bottom" ? { ...f, y: f.y + ROWS - e.y0 + 0.1 }
    : side === "stay" ? f : { ...f, w: 0, h: 0, r: [0, 0, 0, 0] };
};
/** Off the frame as one block: everything that goes the same way at the same time keeps its distances. */
const offTogether = (forms: Form[], side: string): Form[] => {
  const to = forms.map((f) => off(f, side));
  if (side === "point") return to;
  const x = side === "left" || side === "right", d = to.map((t, i) => (x ? t.x - forms[i]!.x : t.y - forms[i]!.y));
  // what already stands beyond that edge, or passes beside the frame, does not decide how far, or which way, the others go
  const out = forms.map((f) => { const e = extent(f); const beside = x ? e.y1 <= 0 || e.y0 >= ROWS : e.x1 <= 0 || e.x0 >= COLS;
    return beside || (side === "left" ? e.x1 <= 0 : side === "right" ? e.x0 >= COLS : side === "top" ? e.y1 <= 0 : e.y0 >= ROWS); });
  const far = d.filter((_, i) => !out[i]).reduce((p, q) => (Math.abs(q) > Math.abs(p) ? q : p), 0);
  return forms.map((f) => (x ? { ...f, x: f.x + far } : { ...f, y: f.y + far }));
};
const nearestEdge = (f: Form) => {
  const d: [string, number][] = [["left", f.x], ["right", COLS - f.x], ["top", f.y], ["bottom", ROWS - f.y]];
  return d.sort((a, b) => a[1] - b[1])[0]![0];
};

/** Cheapest pairing of rows with columns (Hungarian method). Returns the column of each row, or -1. */
export const assign = (cost: number[][]): number[] => {
  const n = cost.length, m = cost[0]?.length ?? 0;
  if (!n || !m) return cost.map(() => -1);
  if (n > m) {
    const back = assign(Array.from({ length: m }, (_, j) => cost.map((r) => r[j]!)));
    const out = Array<number>(n).fill(-1);
    back.forEach((i, j) => { if (i >= 0) out[i] = j; });
    return out;
  }
  const u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), p: number[] = Array(m + 1).fill(0), way: number[] = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const low = Array(m + 1).fill(Infinity), used = Array(m + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0]!;
      let d = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) if (!used[j]) {
        const c = cost[i0 - 1]![j - 1]! - u[i0] - v[j];
        if (c < low[j]) { low[j] = c; way[j] = j0; }
        if (low[j] < d) { d = low[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]!] += d; v[j] -= d; } else low[j] -= d;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]!; p[j0] = p[j1]!; j0 = j1; } while (j0);
  }
  const out = Array<number>(n).fill(-1);
  for (let j = 1; j <= m; j++) if (p[j]) out[p[j]! - 1] = j - 1;
  return out;
};

/** Cut a shape into n clean pieces, or null when its round corners do not allow it. Together the pieces are exactly the shape. */
export const cut = (whole: Form, cols: number, rows: number): Form[] | null => {
  const f = bake(whole);
  if (f.turn || (f.hole ?? 0) > 0.002) return null;
  const w = f.w / cols, h = f.h / rows;
  if (f.r.some((r) => r > w + 0.001 || r > h + 0.001)) return null;
  // two round corners in one piece must fit side by side
  if ((cols === 1 && (f.r[0] + f.r[1] > w + 0.001 || f.r[2] + f.r[3] > w + 0.001)) || (rows === 1 && (f.r[0] + f.r[3] > h + 0.001 || f.r[1] + f.r[2] > h + 0.001))) return null;
  return Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), L = c === 0, R = c === cols - 1, T = r === 0, B = r === rows - 1;
    return { x: f.x - f.w / 2 + (c + 0.5) * w, y: f.y - f.h / 2 + (r + 0.5) * h, w, h, turn: 0, hole: 0, r: [T && L ? f.r[0] : 0, T && R ? f.r[1] : 0, B && R ? f.r[2] : 0, B && L ? f.r[3] : 0] as Corners };
  });
};
/** Which piece of the whole belongs to which of the parts. Falls back to full copies lying on each other, which look the same. */
const pieces = (whole: Form, parts: Form[], melt = false): Form[] => {
  const n = parts.length;
  if (n === 1) return [whole];
  if (melt) return parts.map(() => ({ ...whole }));
  const xs = parts.map((p) => p.x), ys = parts.map((p) => p.y);
  const sx = Math.max(...xs) - Math.min(...xs) + 0.01, sy = Math.max(...ys) - Math.min(...ys) + 0.01;
  let best: Form[] | null = null, low = Infinity;
  const ex = extent(bake(whole)), goal = parts.map((p) => bake(p));
  for (let c = 1; c <= n; c++) {
    if (n % c) continue;
    const cells = cut(whole, c, n / c);
    if (!cells) continue;
    const mine = assign(parts.map((p) => cells.map((q) =>
      Math.hypot((p.x - Math.min(...xs)) / sx - (q.x - ex.x0) / (ex.x1 - ex.x0), (p.y - Math.min(...ys)) / sy - (q.y - ex.y0) / (ex.y1 - ex.y0))))).map((j) => cells[j]!);
    // pieces that already look like the parts need no turn: a disc for two upright halves is cut upright
    const alike = goal.reduce((sum, g, i) => sum + g.r.reduce((d, r, k) => d + Math.abs(r / Math.min(g.w, g.h) - mine[i]!.r[k]! / Math.min(mine[i]!.w, mine[i]!.h)), 0), 0) / n;
    const shape = Math.abs(Math.log((c / (n / c)) / (sx / sy))) + 0.6 * Math.abs(Math.log(cells[0]!.w / cells[0]!.h)) + 2 * alike;
    if (shape < low) { low = shape; best = mine; }
  }
  return best ?? parts.map(() => ({ ...whole }));
};

/** The target written in the frame of the start, so that a quarter becomes another quarter by turning and not by melting. */
const facing = (from: Form, to: Form, spin?: number): [Form, Form] => {
  const a = bake(from), b = bake(to);
  if (a.turn || b.turn) return [from, to];
  let best: Form = b, low = Infinity;
  // discs, squares and bars grow into their new measure; only shapes with a direction turn, unless spin asks for it
  const plain = (f: Form) => f.r.every((r) => Math.abs(r - f.r[0]!) < 0.01);
  for (const k of spin !== undefined ? [spin] : plain(a) || plain(b) ? [0] : [0, 1, -1, 2]) {
    const n = ((k % 4) + 4) % 4, w = n % 2 ? b.h : b.w, h = n % 2 ? b.w : b.h;
    const r = [0, 1, 2, 3].map((i) => b.r[(i + n) % 4]!) as Corners;
    const s = Math.min(w, h) || 1, q = Math.min(a.w, a.h) || 1;
    const c = r.reduce((sum, v, i) => sum + Math.abs(v / s - a.r[i]! / q), 0) + 0.8 * Math.abs(Math.log((w / h || 1) / (a.w / a.h || 1))) + 0.2 * Math.abs(k);
    if (c < low) { low = c; best = { ...b, w, h, r, turn: 90 * k }; }
  }
  return [a, best];
};

/** Shapes by id, in the order in which the ids are given; "x*" in the order of the poster's list. */
const pick = (shapes: Shape[], id: string | string[]) => [...new Set([id].flat().flatMap((q) => shapes.filter((s) => (q.endsWith("*") ? s.id.startsWith(q.slice(0, -1)) : q === s.id))))];

type Seen = { shape: Shape; sweep?: Item["sweep"]; busy: boolean };
/** The shapes of a poster in frame f with its acts, once it stands. */
export const standing = (p: Poster, f: number): Seen[] => {
  const now = new Map<string, Seen>(p.shapes.map((s) => [s.id, { shape: s, busy: false }]));
  for (const a of [...(p.acts ?? [])].sort((m, n) => m.at - n.at)) {
    pick(p.shapes, a.id).forEach((s, i) => {
      const at = a.at + i * (a.step ?? 0), len = a.len ?? 14;
      if (f <= at) return;
      const cur = now.get(s.id)!;
      const { r: round, ...rest } = (typeof a.to === "function" ? a.to(cur.shape, i) : a.to) ?? {};
      const target: Shape = { ...cur.shape, ...rest };
      if (typeof round === "number") { target.r = [round, round, round, round]; if (isDisc(cur.shape)) target.w = target.h = 2 * round; }
      else if (round) target.r = round;
      const t = run(a.ease, f, at, len), done = f >= at + len;
      if (a.tip) {
        const [px, py] = a.tip.over, w = ((a.tip.turn * t) / 180) * Math.PI, dx = cur.shape.x - px, dy = cur.shape.y - py;
        now.set(s.id, { shape: { ...cur.shape, x: px + dx * Math.cos(w) - dy * Math.sin(w), y: py + dx * Math.sin(w) + dy * Math.cos(w), turn: cur.shape.turn + a.tip.turn * t }, busy: !done });
        return;
      }
      const turned = target.fill !== cur.shape.fill;
      now.set(s.id, {
        shape: { ...target, ...(done ? {} : mixForm(cur.shape, target, t)), fill: done ? target.fill : cur.shape.fill },
        sweep: turned && !done ? { fill: target.fill, t, angle: (Math.atan2(target.y - cur.shape.y, target.x - cur.shape.x) * 180) / Math.PI } : undefined,
        busy: !done,
      });
    });
  }
  return p.shapes.map((s) => now.get(s.id)!);
};
const swapped = (s: Shape, all: Shape[], x?: Exchange) => {
  const region = x && all.find((q) => q.id === x.region);
  return region && s.id !== region.id && all.indexOf(s) > all.indexOf(region) && inside(region, s.x, s.y) ? x.swap[s.fill] ?? s.fill : s.fill;
};

const EDGES = ["left", "right", "top", "bottom", "point"];
/** Everything that has to move to turn poster a (as it stands) into poster b. */
export const solve = (a: Poster, b: Poster): Move[] => {
  const A = standing(a, b.at).map((s) => s.shape), B = b.shapes;
  const keep = !!a.exchange && a.exchange.region === b.exchange?.region;
  const fillA = new Map(A.map((s) => [s.id, keep ? s.fill : swapped(s, A, a.exchange)]));
  const fillB = new Map(B.map((s) => [s.id, keep ? s.fill : swapped(s, B, b.exchange)]));
  const byId = new Map(A.map((s) => [s.id, s]));
  const kids = new Map<string, Shape[]>(), merges = new Map<string, Shape[]>(), moves: Move[] = [];
  const usedA = new Set<string>(b.groundFrom && !EDGES.includes(b.groundFrom) ? [b.groundFrom] : []), usedB = new Set<string>();
  const link = (s: Shape, t: Shape) => {
    kids.set(s.id, [...(kids.get(s.id) ?? []), t]);
    merges.set(t.id, [...(merges.get(t.id) ?? []), s]);
    usedA.add(s.id); usedB.add(t.id);
  };
  const push = (m: Omit<Move, "key" | "delay" | "from" | "to"> & { from: Form; to: Form; spin?: number }) => {
    const [from, to] = m.ground ? [m.from, m.to] : facing(m.from, m.to, m.spin);
    moves.push({ ...m, key: `${m.was ?? "new"}>${m.id ?? "out"}`, from, to, delay: 0 });
  };
  B.forEach((t, z) => {
    if (t.shift) { push({ id: t.id, from: { ...t, x: t.x + t.shift[0], y: t.y + t.shift[1] }, to: t, fill: fillB.get(t.id)!, fillTo: fillB.get(t.id)!, z0: z, z1: z }); usedB.add(t.id); return; }
    if (t.from === undefined) return;
    for (const q of Array.isArray(t.from) ? t.from : [t.from]) {
      if (q === "ground") push({ id: t.id, from: FRAME, to: t, fill: a.ground, fillTo: fillB.get(t.id)!, z0: -1, z1: z, ground: "shrinks" });
      else if (EDGES.includes(q)) push({ id: t.id, from: offTogether([t, ...B.filter((o) => o !== t && o.from === q && (o.delay ?? 0) === (t.delay ?? 0))], q)[0]!, to: t, fill: fillB.get(t.id)!, fillTo: fillB.get(t.id)!, z0: z, z1: z });
      else {
        const hit = pick(A, q);
        if (!hit.length) throw new Error(`poster "${b.name}": shape "${t.id}" comes from "${q}", which is not in poster "${a.name}"`);
        hit.forEach((s) => link(s, t));
      }
      usedB.add(t.id);
    }
  });
  if (b.groundFrom && !EDGES.includes(b.groundFrom) && !byId.has(b.groundFrom)) throw new Error(`poster "${b.name}": groundFrom "${b.groundFrom}" is not in poster "${a.name}"`);
  for (const side of new Set(Object.values(b.leave ?? {}))) {
    const go = [...new Set(Object.entries(b.leave!).filter((e) => e[1] === side).flatMap(([q]) => pick(A, q)))].filter((q) => !usedA.has(q.id));
    offTogether(go, side).forEach((to, i) => {
      const s = go[i]!, z = A.indexOf(s);
      push({ was: s.id, from: s, to, fill: fillA.get(s.id)!, fillTo: fillA.get(s.id)!, z0: z, z1: z });
      usedA.add(s.id);
    });
  }
  for (const t of B) { const s = byId.get(t.id); if (s && !usedA.has(s.id) && !usedB.has(t.id)) link(s, t); }
  const cost = (s: Shape, t: Shape) => Math.hypot(s.x - t.x, s.y - t.y) + 1.2 * Math.abs(Math.log(area(s) / area(t))) + (fillA.get(s.id) === fillB.get(t.id) ? 0 : 5) + (isDisc(s) === isDisc(t) ? 0 : 1.5);
  const restA = A.filter((s) => !usedA.has(s.id)), restB = B.filter((t) => !usedB.has(t.id));
  assign(restA.map((s) => restB.map((t) => cost(s, t)))).forEach((j, i) => { if (j >= 0) link(restA[i]!, restB[j]!); });
  for (const t of B) if (!usedB.has(t.id)) {
    const near = A.filter((s) => fillA.get(s.id) === fillB.get(t.id) && s.id !== b.groundFrom).sort((p, q) => cost(p, t) - cost(q, t))[0];
    if (near) link(near, t);
    else push({ id: t.id, from: off(t, nearestEdge(t)), to: t, fill: fillB.get(t.id)!, fillTo: fillB.get(t.id)!, z0: B.indexOf(t), z1: B.indexOf(t) });
  }
  for (const s of A) if (!usedA.has(s.id)) {
    const near = B.filter((t) => fillA.get(s.id) === fillB.get(t.id)).sort((p, q) => cost(s, p) - cost(s, q))[0];
    if (near) link(s, near);
    else push({ was: s.id, from: s, to: off(s, nearestEdge(s)), fill: fillA.get(s.id)!, fillTo: fillA.get(s.id)!, z0: A.indexOf(s), z1: A.indexOf(s) });
  }
  const starts = new Map<string, Form>(), ends = new Map<string, Form>();
  for (const [id, list] of kids) pieces(byId.get(id)!, list, list.some((t) => t.melt)).forEach((p, i) => starts.set(`${id}>${list[i]!.id}`, p));
  for (const [id, list] of merges) {
    const t = B.find((q) => q.id === id)!;
    pieces(t, list, t.melt).forEach((p, i) => ends.set(`${list[i]!.id}>${id}`, p));
  }
  for (const [id, list] of kids) for (const t of list) {
    const k = `${id}>${t.id}`;
    push({ was: id, id: t.id, from: starts.get(k)!, to: ends.get(k)!, fill: fillA.get(id)!, fillTo: fillB.get(t.id)!, z0: A.findIndex((s) => s.id === id), z1: B.indexOf(t), spin: t.spin });
  }
  if (b.groundFrom && !EDGES.includes(b.groundFrom)) {
    const s = byId.get(b.groundFrom)!;
    push({ was: s.id, from: s, to: cover(s), fill: fillA.get(s.id)!, fillTo: b.ground, z0: -0.5, z1: -0.5, ground: "grows" });
  } else if (a.ground !== b.ground && b.len !== 0 && !moves.some((m) => m.ground === "shrinks")) {
    const e = b.groundFrom ?? "bottom";
    push({ from: e === "left" || e === "right" ? { ...FRAME, x: e === "left" ? 0 : COLS, w: 0 } : e === "point" ? { ...FRAME, w: 0, h: 0 } : { ...FRAME, y: e === "top" ? 0 : ROWS, h: 0 }, to: FRAME, fill: b.ground, fillTo: b.ground, z0: -0.5, z1: -0.5, ground: "grows" });
  }
  // whoever comes or goes keeps its place between its neighbours: what lay under the floor sinks behind the floor
  const place = (z: number, now: "z0" | "z1", then: "z0" | "z1") => {
    const stay = moves.filter((m) => m.was && m.id && !m.ground).sort((p, q) => p[now] - q[now]);
    const under = stay.filter((m) => m[now] < z).pop(), over = stay.find((m) => m[now] > z);
    const low = under ? under[then] + 0.25 : -0.25;
    return over ? Math.min(low, over[then] - 0.25) : low;
  };
  for (const m of moves) if (!m.ground) { if (m.was && !m.id) m.z1 = place(m.z0, "z0", "z1"); else if (m.id && !m.was) m.z0 = place(m.z1, "z1", "z0"); }
  const c = (m: Move) => {
    const p = m.from, o = b.order ?? "list";
    return o === "left" ? p.x : o === "right" ? -p.x : o === "top" ? p.y : o === "bottom" ? -p.y : o === "diagonal" ? p.x + p.y
      : o === "near" ? Math.hypot(p.x - 4.5, p.y - 8) : o === "far" ? -Math.hypot(p.x - 4.5, p.y - 8) : moves.indexOf(m);
  };
  // what is never seen on the way does not use up a place in the stagger
  const away = (q: Form) => { const e = extent(q); return e.x1 <= 0 || e.x0 >= COLS || e.y1 <= 0 || e.y0 >= ROWS; };
  const free = moves.filter((m) => !m.ground && !(away(m.from) && away(m.to)));
  const ranks = [...new Set(free.map((m) => Math.round(c(m) * 20) / 20))].sort((p, q) => p - q);
  for (const m of free) m.delay = ranks.indexOf(Math.round(c(m) * 20) / 20) * (b.stagger ?? 0) + (B.find((t) => t.id === m.id)?.delay ?? 0);
  return moves;
};

const memo = new WeakMap<Poster, { a: Poster; moves: Move[]; total: number }>();
/** The moves into poster i and how long they take together. */
export const change = (film: Film, i: number) => {
  const b = film.posters[i]!, a = film.posters[i - 1];
  if (!a || b.len === 0) return { moves: [] as Move[], total: 0 };
  const hit = memo.get(b);
  if (hit && hit.a === a) return hit;
  const moves = solve(a, b), out = { a, moves, total: (b.len ?? 20) + Math.max(0, ...moves.map((m) => m.delay)) };
  memo.set(b, out);
  return out;
};
export type State = { i: number; poster: Poster; ground: string; items: Item[]; exchange?: Exchange; settled: boolean };
/** Everything on screen in frame f, bottom first. */
export const stateAt = (film: Film, f: number): State => {
  let i = 0;
  film.posters.forEach((p, k) => { if (f >= p.at) i = k; });
  const b = film.posters[i]!, { moves, total } = change(film, i);
  const rest = standing(b, f);
  const real = (s: Seen, k = s.shape.id): Item => ({ key: k, id: s.shape.id, form: s.shape, fill: s.shape.fill, sweep: s.sweep, busy: s.busy });
  if (!moves.length || f >= b.at + total) return { i, poster: b, ground: b.ground, items: rest.map((s) => real(s)), exchange: b.exchange, settled: true };
  const a = film.posters[i - 1]!, len = b.len ?? 20, keep = !!a.exchange && a.exchange.region === b.exchange?.region;
  const items = moves.map((m) => {
    const at = b.at + m.delay, t = run(b.ease, f, at, len), done = f >= at + len;
    const here = m.id && !m.ground ? rest.find((s) => s.shape.id === m.id) : undefined;
    const single = !!here && moves.filter((q) => q.id === m.id).length === 1;
    const one = done ? here : undefined, alone = one && single;
    // an act that starts while its shape is still on the way moves the goal, so the two run into each other without a jump
    const to = single && here && m.to.turn === 0 && here.shape.turn === 0 ? { ...m.to, x: here.shape.x, y: here.shape.y, w: here.shape.w, h: here.shape.h, r: here.shape.r, hole: here.shape.hole } : m.to;
    let form = mixForm(m.from, to, t), dx = to.x - m.from.x, dy = to.y - m.from.y;
    if (b.path === "grid" || b.path === "grid-y") {
      const first = run(b.ease, f, at, len * 0.62), last = run(b.ease, f, at + len * 0.38, len * 0.62);
      form = b.path === "grid" ? { ...form, x: m.from.x + dx * first, y: m.from.y + dy * last } : { ...form, x: m.from.x + dx * last, y: m.from.y + dy * first };
    } else if (b.path === "arc") {
      const s = Math.sin(Math.PI * t) * 0.22;
      form = { ...form, x: form.x - dy * s, y: form.y + dx * s };
    } else if (b.ease === "fall" && !m.ground) form = { ...form, x: m.from.x + dx * Math.sqrt(t) };
    const angle = b.shapes.find((s) => s.id === m.id)?.sweep ?? (Math.hypot(dx, dy) < 0.05 ? -90 : (Math.atan2(dy, dx) * 180) / Math.PI);
    const joins = (k: "was" | "id") => !!m[k] && moves.some((q) => q !== m && q[k] === m[k]);
    const seam = t < 0.3 && joins("was") ? 1.2 : t > 0.7 && joins("id") ? 1.2 + 40 * (1 - t) : undefined;
    const item: Item = alone ? { ...real(one!), key: m.key, was: m.was, fill: one!.busy || one!.shape.fill !== b.shapes.find((s) => s.id === m.id)!.fill ? one!.shape.fill : m.fillTo }
      : { key: m.key, id: m.id, was: m.was, form, seam, fill: t >= 1 ? m.fillTo : m.fill, sweep: m.fill !== m.fillTo && t < 1 ? { fill: m.fillTo, t, angle } : undefined };
    return { item, z: m.ground === "grows" ? (b.groundOver ? 500 : -0.5) : b.groundOver && !m.was ? 1000 + m.z1 : t < 0.5 ? m.z0 : m.z1 };
  });
  const under = moves.some((m) => m.ground === "shrinks");
  return { i, poster: b, ground: under ? b.ground : a.ground, items: items.sort((p, q) => p.z - q.z).map((q) => q.item), exchange: keep ? b.exchange : undefined, settled: false };
};
/** Contact frames of every change and act, for the sound list. */
export const events = (film: Film) => film.posters.flatMap((p, i) => {
  const { total } = change(film, i), out: { f: number; what: string; poster: string }[] = [];
  if (i) out.push({ f: p.at, what: "leaves", poster: p.name }, { f: p.at + Math.round(total * (p.ease === "fall" ? 1 : 0.6)), what: "lands", poster: p.name });
  for (const a of p.acts ?? ([] as Act[])) pick(p.shapes, a.id).forEach((s, k) => out.push({ f: Math.round(a.at + k * (a.step ?? 0) + (a.len ?? 14) * (a.ease === "fall" ? 1 : 0.6)), what: `act ${s.id}`, poster: p.name }));
  return out;
}).sort((a, b) => a.f - b.f);

/** The film as data, and everything that can be asked of it at a frame. No React in here: the check uses it too. */
import { chance, clamp, Curve, CURVES, lin, mix, tint } from "./ease";
import { at as on, CloseError, faceOf, Glyph, glyph, inked, nearest, Place, place, placesOf, Pt, Seg } from "./glyph";

export { CloseError };
/** "fine" a word, "fine:n" a letter, "fine:e2" its second e, "fine:#3" its third letter, "fine:n/joint" a place, "fine:n/0.2,0.7" a point in shares of the letter box. Or a spot of the world. */
export type Ref = string | { x: number; y: number; w: number; h?: number };
export type Ink = string;
export type Shot = {
  /** What the camera looks at. Two things: both, and what lies between. */
  see?: Ref | [Ref, Ref];
  /** Or from another shot: its screen point `at` comes to stand at `on`, `zoom` times as large. */
  of?: string; at?: Pt; zoom?: number;
  /** How many px wide it is on the screen. Or `high`: how many px high. */
  px?: number; high?: number;
  /** Where its middle stands on the screen; [540, 820]. */
  on?: Pt;
  /** Degrees the picture is turned, clockwise. Without it the thing that is seen stands level. */
  turn?: number;
};
export type Move = { at: number; len: number; x?: number; y?: number; s?: number; turn?: number; ink?: Ink; curve?: Curve };
export type Word = {
  id: string; text: string;
  /** Height of a capital in px. Or `wide`: width of the whole word in px. */
  size?: number; wide?: number;
  /** In the pixels of this shot. Without it: of the world, which is the screen at zoom 1. */
  shot?: string;
  x?: number; y?: number; align?: "c" | "l" | "r";
  /** Lay one of its own places on a place: ["o/counter", "spam:a/counter"]. Instead of x, y. */
  pin?: [string, Ref];
  /** Stand on the edge of a letter: a place with an edge (top foot left right) or a point near it. */
  sit?: string; gap?: number; bend?: boolean; hang?: boolean; side?: "out" | "in"; slide?: number;
  ink?: Ink; inks?: Record<string, Ink>; face?: string; track?: number; turn?: number;
  from?: number; until?: number;
  /** Arrives: starts x, y px beside its place (s times its size) and ends on it. */
  come?: { at: number; len: number; x?: number; y?: number; s?: number; turn?: number; curve?: Curve };
  /** Leaves its place: x, y px from it. Shots and words that refer to it mean the place, not the way. */
  move?: Move[];
  ride?: { lane: string; at: number; len: number; from?: number; to?: number; curve?: Curve; up?: number };
  /** A landscape or a pattern: the check does not ask whether it can be read. */
  set?: boolean;
};
export type Lane = { of?: string; from?: Pt; to?: Pt; way?: "short" | "long"; mid?: boolean; off?: number; through?: Ref[]; smooth?: number };
export type How = "dive" | "drop" | "pull" | "glide" | "hop" | "tip" | "follow" | "cut";
export type Key = {
  at: number; len?: number; to: string; how?: How; curve?: Curve;
  /** Zoom during the rest that follows, as a factor until the next key begins; slide: px in the same time. */
  drift?: number; slide?: Pt;
  /** follow */ along?: string; lean?: number; hold?: number; span?: Pt; ease?: number;
  /** hop: how far it lifts, 1 is natural */ lift?: number;
};
export type Queue = { lane: string; n: number; form?: string; size?: number; gap?: number; ink?: Ink; at?: number; speed?: number; stop?: number; go?: number; delay?: number; from?: number; until?: number; up?: boolean; loose?: number; face?: string };
/** One full stop that never gets smaller than `least` px: the thing one is looking for, seen from any height. A number or [[frame, px], ...]. `into`: the word it is; it goes when that word is big enough to be seen. */
export type Speck = { see: Ref; least: number | [number, number][]; ink?: Ink; into?: string; from?: number; until?: number };
export type Look = { ground: string; ink: string; accent?: string; second?: string; face?: string };
export type Film = {
  id: string; frames: number; look: Look; looks?: (Partial<Look> & { at: number })[];
  words: Word[]; shots: Record<string, Shot>; camera: Key[]; lanes?: Record<string, Lane>; queues?: Queue[]; specks?: Speck[];
  rest_from: number; bed?: unknown[]; sounds?: unknown[]; [more: string]: unknown;
};

const D = Math.PI / 180;
const rot = (x: number, y: number, a: number): Pt => { const c = Math.cos(a * D), s = Math.sin(a * D); return [x * c - y * s, x * s + y * c]; };
const near = (a: number, b: number) => b + Math.round((a - b) / 360) * 360;   // the same direction as b, nearest to a

/** World point a stands at screen point s; z px for one world unit; turn in degrees. */
export type Pose = { a: Pt; s: Pt; z: number; turn: number };
export const project = (p: Pose, x: number, y: number): Pt => { const r = rot(x - p.a[0], y - p.a[1], p.turn); return [p.s[0] + p.z * r[0], p.s[1] + p.z * r[1]]; };
export const unproject = (p: Pose, x: number, y: number): Pt => { const r = rot((x - p.s[0]) / p.z, (y - p.s[1]) / p.z, -p.turn); return [p.a[0] + r[0], p.a[1] + r[1]]; };
const WORLD: Pose = { a: [0, 0], s: [0, 0], z: 1, turn: 0 };

/** A letter in the world: its 0,0 (pen position on the base line), the height of a capital there, its direction. */
export type Set_ = { g: Glyph; x: number; y: number; s: number; a: number; i: number };
export type Placed = { def: Word; face: string; letters: Set_[]; box: { x: number; y: number; w: number; h: number; a: number }; unit: number; unitTurn: number };
export type LanePt = { x: number; y: number; w: number; a: number; d: number };
export type Item = { g: Glyph; x: number; y: number; s: number; a: number; ink: string; word: string };

/** Ink width and letter places of a text at capital height 1. */
export const setText = (text: string, face: string, track = 0) => {
  const f = faceOf(face), k = 1 / f.cap;
  let x = 0, prev = "";
  const letters: { g: Glyph; x: number; i: number }[] = [];
  [...text].forEach((ch, i) => {
    if (prev) x += (f.kern[prev + ch] ?? 0) * k + track;
    if (ch === " ") x += f.space * k; else { const g = glyph(face, ch); letters.push({ g, x, i }); x += g.adv; }
    prev = ch;
  });
  const l = Math.min(...letters.map((q) => q.x + q.g.box[0])), r = Math.max(...letters.map((q) => q.x + q.g.box[2]));
  const t = Math.min(...letters.map((q) => q.g.box[1])), b = Math.max(...letters.map((q) => q.g.box[3]));
  return { letters, l, r, t, b };
};
/** The size at which a text is so many px wide. */
export const fit = (text: string, px: number, face = "serif", track = 0) => { const q = setText(text, face, track); return px / (q.r - q.l); };

export const scene = (film: Film) => {
  const words = new Map(film.words.map((w) => [w.id, w])), placed = new Map<string, Placed>(), shots = new Map<string, Pose>(), lanes = new Map<string, LanePt[]>(), busy = new Set<string>();
  if (words.size < film.words.length) throw new CloseError("two words have the same id");
  const once = <T,>(key: string, map: Map<string, T>, id: string, make: () => T): T => {
    const hit = map.get(id);
    if (hit) return hit;
    if (busy.has(key)) throw new CloseError(`${key} depends on itself: a word is placed in a shot that looks at this word`);
    busy.add(key);
    const out = make();
    busy.delete(key); map.set(id, out);
    return out;
  };
  const names = (o: Iterable<string>) => [...o].join(", ");

  const letterOf = (ref: string) => {
    const k = ref.indexOf(":"), id = k < 0 ? ref : ref.slice(0, k), rest = k < 0 ? "" : ref.slice(k + 1), c = rest.length > 1 ? rest.indexOf("/", 1) : -1;
    const who = c < 0 ? rest : rest.slice(0, c), spot = c < 0 ? "" : rest.slice(c + 1), w = word(id);
    if (!who) return { w, l: undefined, spot };
    const m = /^#(\d+)$/.exec(who), m2 = /^(.)(\d*)$/u.exec(who);
    const l = m ? w.letters[Number(m[1]) - 1] : m2 ? w.letters.filter((q) => q.g.ch === m2[1])[Number(m2[2] || 1) - 1] : undefined;
    if (!l) throw new CloseError(`"${ref}": no such letter in "${w.def.text}" (n, e2 for the second e, #3 for the third letter)`);
    return { w, l, spot };
  };
  /** A place in the world; a is the direction in which it stands level. */
  const spotOf = (ref: Ref): { x: number; y: number; w: number; h: number; a: number; n?: Pt } => {
    if (typeof ref !== "string") return { h: ref.w, ...ref, a: 0 };
    const { w, l, spot } = letterOf(ref);
    if (!l) return { ...w.box };
    let p: Place | undefined;
    const uv = /^(-?[\d.]+),(-?[\d.]+)$/.exec(spot), b = l.g.box;
    if (uv) p = { x: mix(b[0], b[2], Number(uv[1])), y: mix(b[1], b[3], Number(uv[2])), w: b[2] - b[0], h: b[3] - b[1] };
    else p = place(l.g, w.face, spot || "mid");
    if (!p) throw new CloseError(`"${ref}": this letter has no "${spot}"; it has: ${placesOf(l.g, w.face).join(", ")}`);
    const r = rot(p.x * l.s, p.y * l.s, l.a), out = { x: l.x + r[0], y: l.y + r[1], w: p.w * l.s, h: p.h * l.s, a: l.a };
    return p.n ? { ...out, n: rot(p.n[0], p.n[1], l.a) } : out;
  };

  const shot = (id: string): Pose => once(`shot "${id}"`, shots, id, () => {
    const d = film.shots[id];
    if (!d) throw new CloseError(`there is no shot "${id}"; there are: ${names(Object.keys(film.shots))}`);
    if (d.of) { const p = shot(d.of), q = d.at ?? [540, 820]; return { a: unproject(p, q[0], q[1]), s: d.on ?? q, z: p.z * (d.zoom ?? 1), turn: p.turn + (d.turn ?? 0) }; }
    if (!d.see) throw new CloseError(`shot "${id}" needs see (a word or a place) or of (another shot)`);
    const two = Array.isArray(d.see), q = two ? (d.see as [Ref, Ref]).map(spotOf) : [spotOf(d.see as Ref)];
    const a = q[0]!.a, turn = d.turn ?? -a, loc = q.map((v) => ({ p: rot(v.x, v.y, -a), w: v.w / 2, h: v.h / 2 }));
    const l = Math.min(...loc.map((v) => v.p[0] - v.w)), r = Math.max(...loc.map((v) => v.p[0] + v.w)), t = Math.min(...loc.map((v) => v.p[1] - v.h)), b = Math.max(...loc.map((v) => v.p[1] + v.h));
    if (!d.px === !d.high) throw new CloseError(`shot "${id}" needs px (how wide the thing is on the screen) or high, one of them`);
    return { a: rot((l + r) / 2, (t + b) / 2, a), s: d.on ?? [540, 820], z: d.px ? d.px / (r - l) : d.high! / (b - t), turn };
  });

  const word = (id: string): Placed => once(`word "${id}"`, placed, id, () => {
    const d = words.get(id);
    if (!d) throw new CloseError(`there is no word "${id}"; there are: ${names(words.keys())}`);
    const face = d.face ?? film.look.face ?? "serif", q = setText(d.text, face, d.track ?? 0), pose = d.shot ? shot(d.shot) : WORLD, unit = 1 / pose.z;
    if (!d.size === !d.wide) throw new CloseError(`word "${id}" needs size (height of a capital) or wide (px of the whole word), one of them`);
    const s = (d.size ?? d.wide! / (q.r - q.l)) * unit, base = -pose.turn, done = (letters: Set_[], a: number, ox: number, oy: number): Placed => {
      // the box in the direction of the word
      const pts = letters.flatMap((l) => { const b = l.g.box; return [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => { const r = rot(x! * l.s, y! * l.s, l.a); return rot(l.x + r[0] - ox, l.y + r[1] - oy, -a); }); });
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = rot((x0 + x1) / 2, (y0 + y1) / 2, a);
      return { def: d, face, letters, box: { x: ox + m[0], y: oy + m[1], w: x1 - x0, h: y1 - y0, a }, unit, unitTurn: base };
    };
    const line = (ox: number, oy: number, a: number, shift: number) => done(q.letters.map((l) => { const r = rot((l.x + shift) * s, 0, a); return { g: l.g, x: ox + r[0], y: oy + r[1], s, a, i: l.i }; }), a, ox, oy);
    const shift = d.align === "l" ? -q.l : d.align === "r" ? -q.r : -(q.l + q.r) / 2;
    if (d.pin) {
      const t = spotOf(d.pin[1]), a = (d.turn ?? 0) + (d.shot ? base : t.a), own = line(0, 0, a, shift), k = d.pin[0].indexOf("/"), who = k < 0 ? d.pin[0] : d.pin[0].slice(0, k), m = /^#(\d+)$/.exec(who), m2 = /^(.)(\d*)$/u.exec(who);
      const l = m ? own.letters[Number(m[1]) - 1] : m2 ? own.letters.filter((v) => v.g.ch === m2[1])[Number(m2[2] || 1) - 1] : undefined, p = l && place(l.g, face, k < 0 ? "mid" : d.pin[0].slice(k + 1));
      if (!l || !p) throw new CloseError(`word "${id}": pin "${d.pin[0]}" is no place in "${d.text}"${l ? `; "${l.g.ch}" has: ${placesOf(l.g, face).join(", ")}` : ""}`);
      const r = rot(p.x * s, p.y * s, l.a);
      return line(t.x - l.x - r[0], t.y - l.y - r[1], a, shift);
    }
    if (d.sit) {
      const { w: host, l: L } = letterOf(d.sit);
      if (!L) throw new CloseError(`word "${id}": sit needs a letter: "${d.sit}:n/top"`);
      const sp = spotOf(d.sit), lp = rot((sp.x - L.x) / L.s, (sp.y - L.y) / L.s, -L.a), h = nearest(L.g, lp[0], lp[1]), ring = L.g.poly[h.c]!, N = ring.length, k = s / L.s, gap = ((d.gap ?? 0) * unit) / L.s;
      const acc = [0]; for (let i = 0; i < N; i++) { const a = ring[i]!, b = ring[(i + 1) % N]!; acc.push(acc[i]! + Math.hypot(b[0] - a[0], b[1] - a[1])); }
      const all = acc[N]!, at = (v: number): Pt => { v = ((v % all) + all) % all; let i = 0; while (acc[i + 1]! < v) i++; const a = ring[i]!, b = ring[(i + 1) % N]!, t = (v - acc[i]!) / (acc[i + 1]! - acc[i]! || 1); return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
      const v0 = acc[h.i]! + h.t * (acc[h.i + 1]! - acc[h.i]!), wide = (q.r - q.l) * k;
      const out = (v: number, r: number): { p: Pt; n: Pt } => { const a = at(v - r), b = at(v + r), p = at(v), m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n: Pt = [(b[1] - a[1]) / m, -(b[0] - a[0]) / m]; const e = Math.min(0.01, r); if (inked(L.g, p[0] + n[0] * e, p[1] + n[1] * e)) n = [-n[0], -n[1]]; return { p, n }; };
      const inside = d.side === "in", up = (n: Pt): Pt => ((inside ? !d.hang : !!d.hang) ? [-n[0], -n[1]] : n);      // where the top of the letters points
      const lift = d.hang ? -(gap + k) : gap, dirSign = (n: Pt, v: number) => { const u = up(n), r: Pt = [-u[1], u[0]], a = at(v), b = at(v + 1e-3); return (b[0] - a[0]) * r[0] + (b[1] - a[1]) * r[1] > 0 ? 1 : -1; };
      const world = (x: number, y: number): Pt => { const r = rot(x * L.s, y * L.s, L.a); return [L.x + r[0], L.y + r[1]]; }, mid = out(v0, d.bend ? 0.01 : Math.max(0.01, wide / 2)), sg = dirSign(mid.n, v0), sl = ((d.slide ?? 0) * unit) / L.s;
      const angle = (u: Pt) => Math.atan2(u[0], -u[1]) / D + L.a;
      if (!d.bend) {
        // straight, touching the highest point of the edge under it
        const u = up(mid.n), r: Pt = [-u[1], u[0]], o = at(v0 + sg * sl);
        let most = -Infinity; for (let i = 0; i <= 40; i++) { const e = at(v0 + sg * (sl + (i / 40 - 0.5) * wide)); most = Math.max(most, (e[0] - o[0]) * u[0] + (e[1] - o[1]) * u[1]); }
        if (d.hang) { let least = Infinity; for (let i = 0; i <= 40; i++) { const e = at(v0 + sg * (sl + (i / 40 - 0.5) * wide)); least = Math.min(least, (e[0] - o[0]) * u[0] + (e[1] - o[1]) * u[1]); } most = least; }
        const p = world(o[0] + u[0] * (most + lift), o[1] + u[1] * (most + lift));
        void r; void host;
        return line(p[0], p[1], angle(u), -(q.l + q.r) / 2);
      }
      const letters = q.letters.map((l) => {
        const c = (l.x + l.g.adv / 2 - (q.l + q.r) / 2) * k, e = out(v0 + sg * (sl + c), Math.max(0.01, (l.g.adv * k) / 2)), u = up(e.n), r: Pt = [-u[1], u[0]], p = world(e.p[0] + u[0] * lift - r[0] * (l.g.adv / 2) * k, e.p[1] + u[1] * lift - r[1] * (l.g.adv / 2) * k);
        return { g: l.g, x: p[0], y: p[1], s, a: angle(u), i: l.i };
      });
      const c = world(mid.p[0], mid.p[1]);
      return done(letters, angle(up(mid.n)), c[0], c[1]);
    }
    if (d.ride) return line(0, 0, 0, shift);
    if (d.x === undefined || d.y === undefined) throw new CloseError(`word "${id}" has no place: x and y (base line), or sit, or pin, or ride`);
    const o = unproject(pose, d.x, d.y);
    return line(o[0], o[1], base + (d.turn ?? 0), shift);
  });

  const lane = (id: string): LanePt[] => once(`lane "${id}"`, lanes, id, () => {
    const d = film.lanes?.[id];
    if (!d) throw new CloseError(`there is no lane "${id}"; there are: ${names(Object.keys(film.lanes ?? {})) || "none"}`);
    let pts: { p: Pt; w: number }[] = [];
    if (d.through) {
      const k = d.through.map(spotOf);
      if (k.length < 2) throw new CloseError(`lane "${id}": through needs two places or more`);
      for (let i = 0; i < k.length - 1; i++) {
        const [a, b, c, e] = [k[Math.max(0, i - 1)]!, k[i]!, k[i + 1]!, k[Math.min(k.length - 1, i + 2)]!];
        for (let j = 0; j < 40; j++) { const t = j / 40, h = (p0: number, p1: number, p2: number, p3: number) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); pts.push({ p: [h(a.x, b.x, c.x, e.x), h(a.y, b.y, c.y, e.y)], w: mix(Math.min(b.w, b.h), Math.min(c.w, c.h), t) }); }
      }
      const l = k[k.length - 1]!; pts.push({ p: [l.x, l.y], w: Math.min(l.w, l.h) });
    } else {
      if (!d.of || !d.from || !d.to) throw new CloseError(`lane "${id}" needs of, from and to (shares of the letter box), or through`);
      const { l: L } = letterOf(d.of);
      if (!L) throw new CloseError(`lane "${id}": of needs a letter, "word:n"`);
      const g = L.g, b = g.box, uv = (p: Pt): Pt => [mix(b[0], b[2], p[0]), mix(b[1], b[3], p[1])], A = nearest(g, ...uv(d.from)), B = nearest(g, ...uv(d.to), A.c), ring = g.poly[A.c]!, N = ring.length;
      const walk = (dir: 1 | -1) => { const out: Pt[] = [A.p]; let i = dir > 0 ? (A.i + 1) % N : A.i; const end = dir > 0 ? (B.i + 1) % N : B.i; for (let n = 0; i !== end && n <= N; n++) { out.push(ring[i]!); i = (i + dir + N) % N; } out.push(B.p); return out; };
      const len = (q: Pt[]) => q.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - q[i]![0], p[1] - q[i]![1]), 0), two = [walk(1), walk(-1)].sort((a, c) => len(a) - len(c)), q = d.way === "long" ? two[1]! : two[0]!;
      const total = len(q), even: Pt[] = []; let i = 0, run = 0;
      for (let n = 0; n <= 240; n++) { const v = (total * n) / 240; while (i < q.length - 2 && run + Math.hypot(q[i + 1]![0] - q[i]![0], q[i + 1]![1] - q[i]![1]) < v) { run += Math.hypot(q[i + 1]![0] - q[i]![0], q[i + 1]![1] - q[i]![1]); i++; } const m = Math.hypot(q[i + 1]![0] - q[i]![0], q[i + 1]![1] - q[i]![1]) || 1, t = clamp((v - run) / m); even.push([mix(q[i]![0], q[i + 1]![0], t), mix(q[i]![1], q[i + 1]![1], t)]); }
      pts = even.map((p, n) => {
        const a = even[Math.max(0, n - 2)]!, c = even[Math.min(240, n + 2)]!, m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; let nx = (c[1] - a[1]) / m, ny = -(c[0] - a[0]) / m;
        if (inked(g, p[0] + nx * 0.006, p[1] + ny * 0.006)) { nx = -nx; ny = -ny; }   // points out of the ink
        let w = 0.02; while (w < 3 && inked(g, p[0] - nx * w, p[1] - ny * w)) w += 0.01;
        const o = d.mid ? -w / 2 : (d.off ?? 0);
        const r = rot((p[0] + nx * o) * L.s, (p[1] + ny * o) * L.s, L.a);
        return { p: [L.x + r[0], L.y + r[1]] as Pt, w: w * L.s };
      });
    }
    // smooth, then even steps of way
    const R = Math.round((d.smooth ?? 1) * 7);
    const sm = pts.map((_, n) => { const r = Math.min(R, n, pts.length - 1 - n), q = pts.slice(n - r, n + r + 1); return { p: [q.reduce((a, v) => a + v.p[0], 0) / q.length, q.reduce((a, v) => a + v.p[1], 0) / q.length] as Pt, w: q.reduce((a, v) => a + v.w, 0) / q.length }; });
    let dd = 0; const acc = sm.map((v, i) => (i ? (dd += Math.hypot(v.p[0] - sm[i - 1]!.p[0], v.p[1] - sm[i - 1]!.p[1])) : 0)), out: LanePt[] = []; let i = 0;
    for (let n = 0; n <= 300; n++) { const v = (dd * n) / 300; while (i < sm.length - 2 && acc[i + 1]! < v) i++; const t = clamp((v - acc[i]!) / (acc[i + 1]! - acc[i]! || 1)), a = sm[i]!, b = sm[i + 1]!; out.push({ x: mix(a.p[0], b.p[0], t), y: mix(a.p[1], b.p[1], t), w: mix(a.w, b.w, t), a: 0, d: v }); }
    let last = 0;
    out.forEach((p, n) => { const a = out[Math.max(0, n - 4)]!, b = out[Math.min(300, n + 4)]!; const h = Math.atan2(b.y - a.y, b.x - a.x) / D; p.a = n ? near(last, h) : h; last = p.a; });
    return out;
  });
  const along = (pts: LanePt[], t: number): LanePt => { const v = clamp(t) * 300, i = Math.min(299, Math.floor(v)), k = v - i, a = pts[i]!, b = pts[i + 1]!; return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), a: mix(a.a, b.a, k), d: mix(a.d, b.d, k) }; };

  // ---- camera
  const keys = film.camera;
  if (!keys.length) throw new CloseError("camera needs at least one key");
  keys.forEach((k, i) => { if (i && k.at < keys[i - 1]!.at) throw new CloseError(`camera key at ${k.at} stands after the one at ${keys[i - 1]!.at}`); });
  const LEN: Record<How, number> = { dive: 30, drop: 22, pull: 30, glide: 24, hop: 30, tip: 20, follow: 80, cut: 0 };
  const howOf = (k: Key): How => k.how ?? "dive", lenOf = (k: Key) => (k.how === "cut" ? 0 : (k.len ?? LEN[howOf(k)]));
  const CURVE: Record<How, Curve> = { dive: "hand", drop: "drop", pull: "hand", glide: "glide", hop: "hand", tip: "hand", follow: "hand", cut: "cut" };
  const rest = (i: number, f: number): Pose => {
    const k = keys[i]!, p = shot(k.to), a = k.at + lenOf(k), b = keys[i + 1]?.at ?? film.frames, t = (f - a) / Math.max(1, b - a);
    if (!k.drift && !k.slide) return p;
    const s = k.slide ?? [0, 0];
    return { ...p, z: p.z * Math.exp(Math.log(k.drift ?? 1) * t), s: [p.s[0] + s[0] * t, p.s[1] + s[1] * t] };
  };
  const blend = (A: Pose, B: Pose, q: Pt, e: number, turn = near(A.turn, B.turn)): Pose => { const a = project(A, ...q), b = project(B, ...q); return { a: q, s: [mix(a[0], b[0], e), mix(a[1], b[1], e)], z: Math.exp(mix(Math.log(A.z), Math.log(B.z), e)), turn: mix(A.turn, turn, e) }; };
  const pose = (f: number): Pose => {
    let cur = rest(0, f);
    for (let i = 1; i < keys.length && f >= keys[i]!.at; i++) {
      const k = keys[i]!, B = rest(i, f), how = howOf(k), len = lenOf(k), e = len ? CURVES[k.curve ?? CURVE[how]](f, k.at, len) : 1;
      if (f >= k.at + len) { cur = { ...B, turn: near(cur.turn, B.turn) }; continue; }
      if (how === "follow") {
        if (!k.along) throw new CloseError(`camera at ${k.at}: follow needs along: the name of a lane`);
        const pts = lane(k.along), sp = k.span ?? [0, 1], p = along(pts, mix(sp[0], sp[1], e)), t = (f - k.at) / len, q: Pt = [p.x, p.y], ez = k.ease ?? 0.3, lean = k.lean ?? 1;
        const first = along(pts, sp[0]).a, mw = pts.map((v) => v.w).sort((u, v) => u - v)[150]!, z = k.hold ? k.hold / mw : Math.exp(mix(Math.log(cur.z), Math.log(B.z), e)), L: Pose = { a: q, s: [540, 860], z, turn: cur.turn - lean * (p.a - first) };
        const into = CURVES.hand(t, 0, ez), out = CURVES.hand(t, 1 - ez, ez);
        cur = blend(blend(cur, L, q, into, L.turn), B, q, out);
        continue;
      }
      if (how === "glide" || how === "hop") {
        const c = (p: Pose) => unproject(p, 540, 960), a = c(cur), b = c(B), way = Math.hypot(a[0] - b[0], a[1] - b[1]) * Math.sqrt(cur.z * B.z), lift = how === "hop" ? Math.log(1 + way / 1400) * (k.lift ?? 1) : 0;
        const z = Math.exp(mix(Math.log(cur.z), Math.log(B.z), e) - lift * Math.sin(Math.PI * e)), r = B.z / cur.z;
        const m = Math.abs(r - 1) < 1e-3 ? e : (Math.pow(r, -e) - 1) / (1 / r - 1);   // even speed on the screen although the height changes
        cur = { a: [mix(a[0], b[0], m), mix(a[1], b[1], m)], s: [540, 960], z, turn: mix(cur.turn, near(cur.turn, B.turn), e) };
        continue;
      }
      cur = blend(cur, B, B.z >= cur.z ? B.a : cur.a, e);
    }
    return cur;
  };

  // ---- colours
  const look = (f: number): Look => (film.looks ?? []).filter((l) => l.at <= f).sort((a, b) => a.at - b.at).reduce((a, { at: _, ...l }) => ({ ...a, ...l }), { ...film.look });
  const colour = (l: Look, name: string): string => {
    const c = name.startsWith("#") ? name : (l as Record<string, string | undefined>)[name];
    if (!c || !/^#[0-9a-fA-F]{6}$/.test(c)) throw new CloseError(`"${name}" is no colour: ink, ground, accent, second of the look, or "#rrggbb"`);
    return c;
  };

  const seen = (w: Word, f: number) => f >= (w.from ?? -1e9) && f < (w.until ?? 1e9);
  /** The letters of a word at a frame, where its moves have brought them. */
  const lettersAt = (id: string, f: number): Set_[] => {
    const p = word(id), d = p.def;
    let base = p.letters;
    if (d.ride) {
      const r = d.ride, q = along(lane(r.lane), mix(r.from ?? 0, r.to ?? 1, CURVES[r.curve ?? "even"](f, r.at, r.len))), up = (r.up ?? 0) * p.unit;
      base = base.map((l) => { const v = rot(l.x, l.y - up, q.a); return { ...l, x: q.x + v[0], y: q.y + v[1], a: l.a + q.a }; });
    }
    if (!d.move?.length && !d.come) return base;
    let x = 0, y = 0, s = 1, a = 0;
    if (d.come) { const m = d.come, e = CURVES[m.curve ?? "soft"](f, m.at, m.len); x = mix(m.x ?? 0, 0, e); y = mix(m.y ?? 0, 0, e); s = mix(m.s ?? 1, 1, e); a = mix(m.turn ?? 0, 0, e); }
    for (const m of d.move ?? []) { const e = CURVES[m.curve ?? "glide"](f, m.at, m.len); x = mix(x, m.x ?? x, e); y = mix(y, m.y ?? y, e); s = mix(s, m.s ?? s, e); a = mix(a, m.turn ?? a, e); }
    const o = d.ride ? { x: base[0]!.x, y: base[0]!.y } : p.box, t = rot(x * p.unit, y * p.unit, p.unitTurn);
    return base.map((l) => { const v = rot((l.x - o.x) * s, (l.y - o.y) * s, a); return { ...l, x: o.x + v[0] + t[0], y: o.y + v[1] + t[1], s: l.s * s, a: l.a + a }; });
  };
  /** `known`: as if it were still that frame for everything that comes, goes or is recoloured at once. */
  const items = (f: number, known = f): Item[] => {
    const l = look(known), out: Item[] = [];
    for (const d of film.words) {
      if (!seen(d, known)) continue;
      let c = colour(l, d.ink ?? "ink");
      for (const m of d.move ?? []) if (m.ink) c = tint(c, colour(l, m.ink), lin(f, m.at, m.at + m.len));
      for (const q of lettersAt(d.id, f)) { if (q.s <= 0) continue; const own = d.inks?.[`#${q.i + 1}`] ?? d.inks?.[q.g.ch]; out.push({ g: q.g, x: q.x, y: q.y, s: q.s, a: q.a, ink: own ? colour(l, own) : c, word: d.id }); }
    }
    for (const q of film.queues ?? []) {
      if (known < (q.from ?? -1e9) || known >= (q.until ?? 1e9)) continue;
      const pts = lane(q.lane), total = pts[300]!.d, w = pts[150]!.w, size = (q.size ?? 0.5) * w, form = q.form ?? ".", face = q.face ?? film.look.face ?? "serif", tx = setText(form, face), one = form === ".", cap = one ? size / (tx.r - tx.l) : size, step = ((tx.r - tx.l) * cap) * (1 + (q.gap ?? 0.35)), v = (q.speed ?? 0.12) * step, c = colour(l, q.ink ?? "accent");
      for (let i = 0; i < q.n; i++) {
        const spread = step * (1 + (q.loose ?? 1)), stop = (q.stop ?? 9) * total - i * step, free = (t: number) => -i * spread + v * (t - (q.at ?? 0)) + total * (q.stop === undefined ? 0 : 0);
        const jam = (t: number) => { const x = free(t), k = step * 0.5; return stop - x > k ? x : stop - k * Math.exp(-(x - stop + k) / k); };   // brakes softly behind the one before
        let d = jam(f);
        if (q.go !== undefined) { const g = q.go + i * (q.delay ?? 5); if (f > g) { const t = f - g; d = jam(g) + v * 1.6 * (t < 14 ? (t * t) / 28 : t - 7); } }
        d += (chance(i, 3) - 0.5) * 0;
        if (d < 0 || d > total) continue;
        const p = along(pts, d / total), a = q.up ? 0 : p.a, mid = one ? (tx.t + tx.b) / 2 : -0.5;
        for (const g of tx.letters) { const r = rot((g.x - (tx.l + tx.r) / 2) * cap, -mid * cap, a); out.push({ g: g.g, x: p.x + r[0], y: p.y + r[1], s: cap, a, ink: c, word: `queue ${q.lane}` }); }
      }
    }
    for (const q of film.specks ?? []) {
      if (known < (q.from ?? -1e9) || known >= (q.until ?? 1e9)) continue;
      const z = pose(f).z, at = spotOf(q.see), k = q.least; let px = typeof k === "number" ? k : k[0]![1];
      if (typeof k !== "number") for (let i = 1; i < k.length; i++) px = mix(px, k[i]![1], CURVES.hand(f, k[i - 1]![0], k[i]![0] - k[i - 1]![0]));
      if (q.into) px *= 1 - lin(word(q.into).box.w * z, 30, 110);
      if (px < 0.5) continue;
      const g = glyph(film.look.face ?? "serif", "."), b = g.box, s = px / (b[2] - b[0]) / z;
      out.push({ g, x: at.x - ((b[0] + b[2]) / 2) * s, y: at.y - ((b[1] + b[3]) / 2) * s, s, a: 0, ink: colour(l, q.ink ?? "accent"), word: "speck" });
    }
    return out;
  };
  /** Colour at a point of the screen. */
  const paint = (f: number, list = items(f), p = pose(f), known = f) => {
    const ground = colour(look(known), "ground"), on_ = list.map((i) => ({ i, m: project(p, i.x, i.y), k: p.z * i.s, a: -(i.a + p.turn) })).reverse();
    return (x: number, y: number) => { for (const { i, m, k, a } of on_) { const q = rot((x - m[0]) / k, (y - m[1]) / k, a); if (inked(i.g, q[0], q[1])) return i.ink; } return ground; };
  };
  return { word, shot, lane, along, spotOf, pose, look, colour, items, lettersAt, paint, seen, lenOf, howOf };
};
export type Scene = ReturnType<typeof scene>;

// ---- drawing: every outline is put on the screen in double precision first, and what lies outside is folded onto a border, so a letter may be a million px high
const M = 300, W = 1080, H = 1920;
export const outline = (g: Glyph, map: (x: number, y: number) => Pt): string => {
  const c = (v: number) => (Math.round(v * 100) / 100).toString(), fold = (p: Pt): Pt => [clamp(p[0], -M, W + M), clamp(p[1], -M, H + M)];
  const away = (q: Pt[]) => q.every((p) => p[0] < -M / 2) || q.every((p) => p[0] > W + M / 2) || q.every((p) => p[1] < -M / 2) || q.every((p) => p[1] > H + M / 2);
  let d = "";
  const piece = (s: Seg, depth: number) => {
    const q: Pt[] = []; for (let i = 0; i < s.p.length; i += 2) q.push([s.p[i]!, s.p[i + 1]!]);
    const end = q[q.length - 1]!;
    if (away(q)) { const a = fold(q[0]!), b = fold(end); d += `L${c(a[0])} ${c(a[1])}L${c(b[0])} ${c(b[1])}`; return; }
    const big = Math.max(...q.map((p) => Math.hypot(p[0] - q[0]![0], p[1] - q[0]![1])));
    if (big > 2600 && depth < 40) { const [a, b] = split(s); piece(a, depth + 1); piece(b, depth + 1); return; }
    d += s.o + s.p.slice(2).map(c).join(" ");
  };
  for (const ring of g.segs) {
    const first = ring[0]!, p0 = map(first.p[0]!, first.p[1]!);
    const segs = ring.map((s) => ({ o: s.o, p: s.p.flatMap((_, i) => (i % 2 ? [] : map(s.p[i]!, s.p[i + 1]!))) }));
    const f0 = fold(p0);
    d += `M${c(f0[0])} ${c(f0[1])}`;
    segs.forEach((s) => piece(s, 0));
    d += "Z";
  }
  return d;
};
const split = (s: Seg): [Seg, Seg] => {
  const p = s.p, h = (a: number, b: number) => (a + b) / 2, m = (i: number, j: number, q = p): Pt => [h(q[2 * i]!, q[2 * j]!), h(q[2 * i + 1]!, q[2 * j + 1]!)];
  if (s.o === "L") { const c = m(0, 1); return [{ o: "L", p: [p[0]!, p[1]!, ...c] }, { o: "L", p: [...c, p[2]!, p[3]!] }]; }
  if (s.o === "Q") { const a = m(0, 1), b = m(1, 2), c: Pt = [h(a[0], b[0]), h(a[1], b[1])]; return [{ o: "Q", p: [p[0]!, p[1]!, ...a, ...c] }, { o: "Q", p: [...c, ...b, p[4]!, p[5]!] }]; }
  const a = m(0, 1), b = m(1, 2), c = m(2, 3), e: Pt = [h(a[0], b[0]), h(a[1], b[1])], g: Pt = [h(b[0], c[0]), h(b[1], c[1])], k: Pt = [h(e[0], g[0]), h(e[1], g[1])];
  return [{ o: "C", p: [p[0]!, p[1]!, ...a, ...e, ...k] }, { o: "C", p: [...k, ...g, ...c, p[6]!, p[7]!] }];
};
void on;
/** All there is to draw at a frame: ground and filled paths, neighbours of one colour joined. */
export const draw = (sc: Scene, f: number) => {
  const p = sc.pose(f), paths: { d: string; fill: string; o: number }[] = [];
  for (const i of sc.items(f)) {
    const k = p.z * i.s;
    if (k < 0.8) continue;
    const a = (i.a + p.turn) * D, co = Math.cos(a) * k, si = Math.sin(a) * k, m = project(p, i.x, i.y), map = (x: number, y: number): Pt => [m[0] + x * co - y * si, m[1] + x * si + y * co], b = i.g.box;
    const q = [map(b[0], b[1]), map(b[2], b[1]), map(b[0], b[3]), map(b[2], b[3])];
    if (q.every((v) => v[0] < 0) || q.every((v) => v[0] > W) || q.every((v) => v[1] < 0) || q.every((v) => v[1] > H)) continue;
    const o = clamp((k - 0.8) / 2), last = paths[paths.length - 1], d = outline(i.g, map);
    if (last && last.fill === i.ink && last.o === o) last.d += d; else paths.push({ d, fill: i.ink, o });
  }
  return { ground: sc.colour(sc.look(f), "ground"), paths };
};

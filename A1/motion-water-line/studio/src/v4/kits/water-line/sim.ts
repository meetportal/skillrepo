import { clamp, CURVES, mix } from "./ease";
import { faultsOf, Film, insideOf, middleOf, P2, shapeOf, Vessel, Word } from "./film";

/** one vessel on one frame. y(x) = level - dome - waves */
export type Water = { x: number; y: number; tilt: number; level: number; share: number; x0: number; x1: number; a: number[]; over: number; ql: number; qr: number; lipL: P2; lipR: P2; volume: number; swell: number };
/** one piece of a word on one frame: middle of its base line, turn in degrees */
export type Piece = [number, number, number];
export type Hit = { f: number; kind: "drop" | "word" | "over" | "pour" | "floor"; id: string; into?: string; x: number; v: number };
export type Tide = { water: Record<string, Water[]>; pieces: Piece[][][]; pours: { start: number; fall: number; x: number; y0: number }[]; drops: { start: number; y: number }[]; hits: Hit[]; notes: string[]; lost: number };

const SUB = 4, WARM = 60, MODES = 15;
const area = (q: P2[], y: number) => {
  // area of a polygon under the line y (y runs down)
  let s = 0, n = q.length;
  const out: P2[] = [];
  for (let i = 0; i < n; i++) { const a = q[i]!, b = q[(i + 1) % n]!, ia = a[1] >= y, ib = b[1] >= y; if (ia) out.push(a); if (ia !== ib) { const t = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y]); } }
  for (let i = 0; i < out.length; i++) { const a = out[i]!, b = out[(i + 1) % out.length]!; s += a[0] * b[1] - b[0] * a[1]; }
  return Math.abs(s / 2);
};
const span = (q: P2[], y: number): [number, number] => { let a = Infinity, b = -Infinity; q.forEach((p, i) => { const r = q[(i + 1) % q.length]!; if (p[1] >= y !== r[1] >= y) { const x = p[0] + ((r[0] - p[0]) * (y - p[1])) / (r[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); } }); return a < b ? [a, b] : [0, 0]; };
const turned = (q: P2[], x: number, y: number, deg: number): P2[] => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return q.map((p) => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]); };
/** even in the middle, with a short beginning and end: what a stream brings */
const flow = (t: number) => { const u = clamp(t), e = 0.12, k = 1 / (1 - e); return u < e ? (k * u * u) / (2 * e) : u > 1 - e ? 1 - (k * (1 - u) * (1 - u)) / (2 * e) : k * (u - e / 2); };
export const surfaceY = (w: Water, x: number): number => {
  if (w.x1 <= w.x0) return w.level;
  const u = clamp((x - w.x0) / (w.x1 - w.x0));
  let h = 0;
  for (let n = 0; n < w.a.length; n++) h += w.a[n]! * Math.cos((n + 1) * Math.PI * u);
  if (w.over > 0 && Math.abs(w.tilt) > 3) { const e = w.tilt > 0 ? 1 - u : u; h += w.over * (1 - 0.55 * Math.exp(-e * 9)); }
  else if (w.over > 0) h += w.over * 1.45 * (1 - Math.pow(Math.abs(2 * u - 1), 5)) - w.over * 0.2;
  return w.level - h;
};
const slopeY = (w: Water, x: number, half: number) => { const a = Math.max(w.x0, x - half), b = Math.min(w.x1, x + half); return b - a < 2 ? 0 : (surfaceY(w, b) - surfaceY(w, a)) / (b - a); };

type State = { v: Vessel; poly: P2[]; V: number; a: number[]; s: number[]; over: boolean; swell: number; swellTo: number; px: number; pvx: number; ptilt: number; ends: Record<string, number>; table: number[] | null; cap0: number; L: number; x0: number; x1: number; extra: number; push: number[]; spill?: string };
const known = new WeakMap<Film, Tide>();
export const tideOf = (film: Film): Tide => { let t = known.get(film); if (!t) { const bad = faultsOf(film); if (bad.length) throw new Error("film.ts:\n" + bad.join("\n")); t = run(film); known.set(film, t); } return t; };

const run = (film: Film): Tide => {
  const G = film.gravity ?? 7, N = film.frames, vessels = film.vessels ?? [], words = film.words ?? [], hits: Hit[] = [], notes: string[] = [];
  const water: Tide["water"] = Object.fromEntries(vessels.map((v) => [v.id, []]));
  const pieces: Piece[][][] = words.map(() => []);
  const first = Math.min(0, ...vessels.flatMap((v) => (v.acts ?? []).map((a) => a.at)), ...(film.pours ?? []).map((p) => p.at - 40), ...words.flatMap((w) => [(w.in ?? 0), ...(w.acts ?? []).map((a) => a.at)])) - WARM;
  const st: Record<string, State> = {};
  for (const v of vessels) {
    const poly = insideOf(v), h = v.h ?? 1920, table = Array.from({ length: 401 }, (_, i) => area(poly, (-h * i) / 400 - 1e-6));
    const cap0 = table[400]!;
    st[v.id] = { v, poly, V: 0, a: Array(MODES).fill(0), s: Array(MODES).fill(0), over: false, swell: v.swell ?? 0, swellTo: v.swell ?? 0, px: v.x ?? 540, pvx: 0, ptilt: v.tilt ?? 0, ends: {}, table, cap0, L: 0, x0: 0, x1: 0, extra: 0, push: Array(MODES).fill(0), spill: v.spill };
    st[v.id]!.V = volumeAt(st[v.id]!, v.level ?? 0);
  }
  const poseAt = (v: Vessel, f: number): [number, number, number] => {
    let p: [number, number, number] = [v.x ?? 540, v.y ?? 1920, v.tilt ?? 0];
    for (const a of v.acts ?? []) if (f >= a.at && (a.x !== undefined || a.y !== undefined || a.tilt !== undefined)) { const u = CURVES[a.curve ?? "glide"](f, a.at, a.len ?? 24); p = [mix(p[0], a.x ?? p[0], u), mix(p[1], a.y ?? p[1], u), mix(p[2], a.tilt ?? p[2], u)]; }
    return p;
  };
  const queue: { at: number; into: string; dV: number; x: number }[] = [];
  // where streams begin: worked out when they are first needed, from the level at that moment
  const y0 = (p: { from?: number }) => p.from ?? -80;
  const pours = (film.pours ?? []).map((p) => ({ start: NaN, fall: 0, x: p.x ?? st[p.into]!.px, y0: y0(p), V0: NaN, V1: 0 }));
  const drops = (film.drops ?? []).map((d) => ({ start: NaN, y: d.y ?? 0, done: false }));
  const fallTime = (h: number) => { const v0 = 14; return (-v0 + Math.sqrt(v0 * v0 + 2 * G * Math.max(0, h))) / G; };
  // words
  type Bit = { x: number; y: number; r: number; vy: number; vr: number; w: number; cap: number; wet: boolean; down: boolean; was?: number };
  const wordState = words.map((w) => {
    const s = shapeOf(film, w), mx = middleOf(film, w), ride = w.be === "ride" || !!w.acts?.some((a) => a.be === "ride");
    const bits: Bit[] = ride ? s.letters.map((g) => ({ x: (g.x0 + g.x1) / 2, y: w.y, r: 0, vy: 0, vr: 0, w: g.x1 - g.x0, cap: s.cap, wet: false, down: true })) : [{ x: 0, y: w.y, r: 0, vy: 0, vr: 0, w: s.w, cap: s.cap, wet: false, down: true }];
    return { mx, bits, ink: s.letters.reduce((q, g) => q + (g.x1 - g.x0) * s.cap * 0.55, 0), sub: 0, started: false, lastX: mx, hold: null as null | number[] };
  });
  const active = (w: Word, f: number) => { let be = w.be ?? "still", up = w.up ?? 0.5, weight = w.weight ?? 1.5, tip = w.tip ?? 0; for (const a of w.acts ?? []) if (f >= a.at) { be = a.be ?? be; if (a.up !== undefined) up = mix(up, a.up, CURVES[a.curve ?? "hand"](f, a.at, a.len ?? 20)); weight = a.weight ?? weight; if (a.tip !== undefined) tip = a.tip; } return { be, up, weight, tip }; };
  const placeX = (w: Word, f: number, mx: number) => { let x = mx; for (const a of w.acts ?? []) if (f >= a.at && a.x !== undefined) x = mix(x, a.x, CURVES[a.curve ?? "glide"](f, a.at, a.len ?? 24)); return x; };
  const carry = (w: Word, f: number): [number, number, number] => { const v = w.with ? st[w.with]!.v : null; if (!v) return [0, 0, 0]; const p = poseAt(v, f); return [p[0] - (v.x ?? 540), p[1] - (v.y ?? 1920), p[2] - (v.tilt ?? 0)]; };
  const carried = (w: Word, q: Piece, f: number): Piece => { const v = w.with ? st[w.with]!.v : null; if (!v) return q; const c = carry(w, f), g = turned([[q[0] - c[0] - (v.x ?? 540), q[1] - (v.y ?? 1920)]], (v.x ?? 540) + c[0], (v.y ?? 1920) + c[1], c[2])[0]!; return [g[0], g[1], q[2] + c[2]]; };
  const placeY = (w: Word, f: number, y: number) => { for (const a of w.acts ?? []) if (f >= a.at && a.y !== undefined) y = mix(y, a.y, CURVES[a.curve ?? "glide"](f, a.at, a.len ?? 24)); return y; };
  const now: Record<string, Water> = {};
  const push = (id: string, x: number, wide: number, j: number) => { const s = st[id]!, W = s.x1 - s.x0; if (W < 4) return; for (let n = 1; n <= MODES; n++) s.s[n - 1]! += (-j * 2 * wide / W) * Math.cos((n * Math.PI * (x - s.x0)) / W) * Math.exp(-Math.pow((n * Math.PI * wide) / W, 2) / 6) * (W / n < 46 ? 0 : 1); };
  let lost = 0;

  for (let f = first; f < N; f++) {
    for (let k = 0; k < SUB; k++) {
      const t = f + k / SUB, dt = 1 / SUB, tt = t + dt;
      for (const v of vessels) {
        const s = st[v.id]!, [x, y, tilt] = poseAt(v, tt), W0 = Math.max(4, s.x1 - s.x0);
        let busy = false, qin = 0;
        v.acts?.forEach((a, i) => {
          if (a.level !== undefined && tt > a.at && t < a.at + (a.len ?? 40)) {
            const key = "l" + i;
            if (!(key in s.ends)) s.ends[key] = s.V;
            const c = CURVES[a.curve ?? "hand"], len = a.len ?? 40, d = (volumeAt(s, a.level) - s.ends[key]!) * (c(tt, a.at, len) - c(t, a.at, len));
            s.V += d; busy = true;
          }
          if (a.slosh !== undefined && t <= a.at && tt > a.at) for (let n = 1; n <= 3; n += 2) s.s[n - 1]! += (a.slosh / (n * n)) * omega(G, n, W0, depth(s)) * 1;
          if (a.swell !== undefined && t <= a.at && tt > a.at) s.swellTo = a.swell;
          if (a.spill !== undefined && tt > a.at) s.spill = a.spill;
        });
        s.swell += (s.swellTo - s.swell) * 0.045 * dt * 1.6;
        film.pours?.forEach((p, i) => {
          if (p.into !== v.id) return;
          const q = pours[i]!, top = now[v.id] ? surfaceY(now[v.id]!, q.x) : y;
          if (Number.isNaN(q.start)) { const T = fallTime(top - q.y0); if (tt >= p.at - T) { q.start = p.at - T; q.fall = T; } }
          if (tt > p.at && t < p.at + p.len) {
            if (Number.isNaN(q.V0)) { q.V0 = s.V; q.V1 = volumeAt(s, p.to); hits.push({ f: p.at, kind: "pour", id: "pour" + i, into: v.id, x: q.x, v: p.w ?? 50 }); if (q.V1 <= s.V) notes.push(`FAULT pour into "${v.id}" at ${p.at}: it already stands at ${shareOf(s, s.V).toFixed(2)}, "to" must be more than that`); }
            const d = Math.max(0, q.V1 - q.V0) * (flow((tt - p.at) / p.len) - flow((t - p.at) / p.len));
            s.V += d; qin += d; busy = true;
            const wide = p.w ?? 50;
            push(v.id, q.x + Math.sin(tt * 0.9) * wide * 0.25, wide, 1.6 * dt * (1 + 0.5 * Math.sin(tt * 1.7)) * Math.min(1, 90 / wide) * Math.min(1, W0 / 300));
          }
        });
        for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]!; if (q.into === v.id && q.at <= tt) { if (!busy) s.V += q.dV; push(v.id, q.x, 60, 0.00035 * q.dV); queue.splice(i, 1); } }
        // the liquid that words push aside
        let D = 0;
        words.forEach((w, i) => { if (w.bulk && w.water === v.id) D += wordState[i]!.ink * w.bulk * wordState[i]!.sub; });
        const world = tilt ? turned(s.poly, x, y, tilt) : null, h = v.h ?? 1920, m = (s.poly.length - 1) / 2;
        const rimL = tilt ? world![0]! : ([x + s.poly[0]![0], y + s.poly[0]![1]] as P2), rimR = tilt ? world![world!.length - 1]! : ([x + s.poly[2 * m]![0], y + s.poly[2 * m]![1]] as P2);
        const cap = tilt ? area(world!, Math.max(rimL[1], rimR[1])) : s.cap0;
        let all = s.V + D, ql = 0, qr = 0;
        const wide = W0, bead = Math.abs(tilt) > 3 ? 0 : 15 * wide, e = all - cap;
        if (e > 0 && v.form !== "frame") {
          if (!s.over && e > bead) { s.over = true; hits.push({ f: tt, kind: "over", id: v.id, x, v: wide }); }
          if (s.over) {
            const q = Math.min(e, (e * 0.16 + 2) * dt), side = Math.abs(tilt) > 3 ? (rimL[1] > rimR[1] ? "l" : "r") : v.over ?? "both";
            ql = side === "r" ? 0 : side === "l" ? q : q / 2; qr = q - ql; s.V -= q; all -= q;
            const to = s.spill;
            for (const [qq, lip] of [[ql, rimL], [qr, rimR]] as [number, P2][]) if (qq > 0) { const y1 = to ? now[to]?.level ?? (st[to]!.v.y ?? 1920) : y + 2500; if (to) queue.push({ at: tt + fallTime(y1 - lip[1]), into: to, dV: qq, x: lip[0] }); else lost += qq; }
            if (e < 0.6) s.over = false;
          }
        } else if (e <= 0) s.over = false;
        // level
        const over = v.form === "frame" ? 0 : Math.max(0, all - cap) / wide;
        let L: number, inside = Math.max(0, Math.min(all, cap));
        if (!tilt) L = y - h * inv(s.table!, inside);
        else { let lo = Math.min(...world!.map((p) => p[1])), hi = Math.max(...world!.map((p) => p[1])); for (let i = 0; i < 24; i++) { const c = (lo + hi) / 2; if (area(world!, c) > inside) lo = c; else hi = c; } L = (lo + hi) / 2; }
        if (v.form === "frame" && all > cap) L = y - h - (all - cap) / wide;
        const rel = tilt ? span(world!, L) : (() => { const q = span(s.poly, Math.min(-0.01, L - y)); return [q[0] + x, q[1] + x] as [number, number]; })();
        if (rel[0] < rel[1]) { s.x0 = rel[0]; s.x1 = rel[1]; } else if (v.form === "frame") { s.x0 = x + s.poly[0]![0]; s.x1 = x + s.poly[2 * m]![0]; }
        s.L = L; s.extra = over;
        // waves between the walls: each standing wave with its own right speed
        const W = Math.max(4, s.x1 - s.x0), deep = Math.max(6, all / W), vx = (x - s.px) / dt, ax = (vx - s.pvx) / dt, vt = tilt - s.ptilt;
        s.px = x; s.pvx = vx; s.ptilt = tilt;
        const slope = clamp(-ax / G, -0.4, 0.4) - clamp(vt / dt, -4, 4) * 0.05, soft = (v.calm ?? 1);
        for (let n = 1; n <= MODES; n++) {
          if (W / n < 46) { s.a[n - 1] = 0; s.s[n - 1] = 0; continue; }
          const o = omega(G, n, W, deep), want = n % 2 ? slope * ((4 * W) / (Math.PI * Math.PI * n * n)) * (n > 7 ? 0 : 1) : 0;
          s.s[n - 1]! += (o * o * (want - s.a[n - 1]!) - 2 * (0.034 + 0.007 * n) * soft * s.s[n - 1]!) * dt;
          s.a[n - 1]! += s.s[n - 1]! * dt;
        }
        const room = Math.max(1, Math.min(deep * 0.8, W * 0.16)), sum = s.a.reduce((q, c) => q + Math.abs(c), 0);
        if (sum > room) { const g = room / sum; for (let n = 0; n < MODES; n++) { s.a[n]! *= 1 - (1 - g) * 0.5; s.s[n]! *= 0.96; } }
        const a = s.a.slice();
        if (s.swell > 0.2 || s.swellTo) for (const [n, sp, am, ph] of [[2, 0.052, 1, 0], [3, 0.071, 0.62, 1.7], [5, 0.093, 0.3, 4.1]] as [number, number, number, number][]) a[n - 1]! += s.swell * am * Math.sin(tt * sp * 1.25 + ph);
        now[v.id] = { x, y, tilt, level: L, share: shareOf(s, all), x0: s.x0, x1: s.x1, a, over, ql: ql / dt, qr: qr / dt, lipL: rimL, lipR: rimR, volume: all, swell: s.swell };
      }
      film.pipes?.forEach((p) => {
        if (tt < p.at) return;
        const A = now[p.a]!, B = now[p.b]!, wa = Math.max(20, A.x1 - A.x0), wb = Math.max(20, B.x1 - B.x0), y = p.y ?? Math.min(A.y, B.y) - 60, la = Math.min(y, A.level), lb = Math.min(y, B.level);
        const q = (lb - la) * ((wa * wb) / (wa + wb)) * (3.2 / (p.len ?? 60)) * dt * clamp((tt - p.at) / 6);
        st[p.a]!.V = Math.max(0, st[p.a]!.V - q); st[p.b]!.V = Math.max(0, st[p.b]!.V + q);
      });
      film.drops?.forEach((d, i) => {
        const q = drops[i]!;
        if (q.done) return;
        const y = d.into ? surfaceY(now[d.into]!, d.x) : d.y!, T = fallTime(y - (d.from ?? -80));
        if (Number.isNaN(q.start) && tt >= d.at - T) { q.start = d.at - T; }
        q.y = y;
        if (tt >= d.at) { q.done = true; const r = d.r ?? 14; if (d.into) { st[d.into]!.V += Math.PI * r * r; push(d.into, d.x, Math.max(40, r * 2.4), r * 0.62 * Math.min(1, (now[d.into]!.x1 - now[d.into]!.x0) / 420 + 0.25)); } hits.push({ f: d.at, kind: "drop", id: "drop" + i, into: d.into, x: d.x, v: r }); }
      });
      words.forEach((w, i) => {
        const q = wordState[i]!, s = shapeOf(film, w), a = active(w, tt), W = w.water ? now[w.water]! : null, inn = w.in ?? -1e9, mx = placeX(w, tt, q.mx) + carry(w, tt)[0], lx = placeX(w, t, q.mx) + carry(w, t)[0];
        const foot = w.floor ?? (w.arrive === "drop" || w.arrive === "surface" ? (W ? W.y - 14 : w.y) : w.y);
        let sub = 0;
        q.bits.forEach((b, j) => {
          const px = mx + b.x, ys = W ? surfaceY(W, px) - Math.max(0, a.up - 0.9) * (a.be === "still" ? 0 : 0.45) * b.cap : 1e9;
          const sinks = w.acts?.some((c) => c.be === "sink" && tt >= c.at), own = w.acts?.filter((c) => c.floor !== undefined && tt >= c.at).pop()?.floor, ground = own ?? (sinks || a.be === "sink" ? (w.floor ?? (W ? W.y - 14 : w.y)) : foot);
          if (!q.started) {
            if (w.arrive === "drop" && tt < inn) { const T = 15, tau = clamp(tt - (inn - T), 0, T), goal = w.be === "still" || !w.be ? w.y : Math.min(ys, ground); b.y = goal - (G / 2) * (T * T - tau * tau); b.vy = G * tau; b.r = a.tip * (1 - tau / T); return; }
            if (w.arrive === "surface" && tt < inn) { b.y = w.be === "still" || !w.be ? w.y : ys + (w.deep ?? 260) + b.cap; b.vy = 0; return; }
          }
          if (a.be === "still") { const y = placeY(w, tt, w.y); b.vy = 0; if (q.hold === null && w.acts?.some((c) => c.be === "still" && tt >= c.at)) q.hold = q.bits.map((c) => c.y); const from = q.hold?.[j]; if (from !== undefined && !w.acts?.some((c) => c.y !== undefined)) b.y = from; else b.y = y; b.r += (0 - b.r) * 0.2 * dt; b.vr = 0; if (W) sub += clamp((b.y - ys) / b.cap); return; }
          const wet = clamp((b.y - ys) / b.cap);
          sub += wet;
          if (wet > 0 && !b.wet && tt > inn) { b.wet = true; if (b.vy > 6) { push(w.water!, px, b.w * 0.5, Math.min(70, b.vy) * 0.16 * Math.sqrt(Math.min(1, b.w / 300))); if (j === 0) hits.push({ f: tt, kind: "word", id: w.say, into: w.water, x: px, v: b.vy * Math.sqrt(s.size / 100) }); } }
          const float = a.be !== "sink", want = 1 - a.up, lift = float ? (wet / Math.max(0.015, want)) : wet / a.weight;
          b.vy += G * 0.8 * (1 - Math.min(lift, float ? 2.2 : 1 / a.weight)) * dt;
          const drag = wet > 0 ? a.be === "ride" ? 0.42 + 0.035 * Math.abs(b.vy) : float ? 0.17 + 0.035 * Math.abs(b.vy) : 0.05 + 0.01 * Math.abs(b.vy) : 0.002;
          // the liquid carries it: what slows it down is the difference to the surface round it
          const vs = W && float && wet > 0 && b.was !== undefined ? clamp((ys - b.was) / dt, -60, 60) : 0;
          b.was = W ? ys : undefined;
          b.vy = vs + (b.vy - vs) / (1 + drag * dt);
          b.y += b.vy * dt;
          if (b.y >= ground) { if (b.vy > 5 && !b.down && tt > inn) hits.push({ f: tt, kind: "floor", id: w.say, into: w.water, x: px, v: b.vy }); b.y = ground; b.vy = 0; b.down = true; } else if (b.y < ground - 2) b.down = false;
          const lean = b.down ? 0 : wet > 0 && W ? (Math.atan(slopeY(W, px, b.w / 2)) * 180) / Math.PI * (float ? 0.9 : 0) + a.tip : a.tip;
          const stiff = b.down ? 0.5 : a.be === "ride" ? 0.5 : 0.075;
          b.vr += (stiff * (lean - b.r) - (b.down ? 0.9 : a.be === "ride" ? 0.9 : 0.24) * b.vr) * dt;
          b.r += b.vr * dt;
        });
        if (W && Math.abs(mx - lx) > 0.5 && sub > 0 && a.be !== "still") push(w.water!, mx + Math.sign(mx - lx) * s.w * 0.4, 50, -0.02 * Math.abs(mx - lx));
        q.sub = sub / q.bits.length;
        if (tt >= inn) q.started = true;
      });
    }
    if (f >= -1 && f < N) {
      const g = f + 1; // the state after this frame belongs to the next one
      if (g >= 0 && g < N) { vessels.forEach((v) => water[v.id]!.push({ ...now[v.id]! })); words.forEach((w, i) => { const q: Piece[] = wordState[i]!.bits.map((b): Piece => [placeX(w, g, wordState[i]!.mx) + carry(w, g)[0] + b.x, b.y, b.r]); pieces[i]!.push(active(w, g).be === "still" ? q.map((p) => carried(w, p, g)) : q); }); }
    }
  }
  return { water, pieces, pours: pours.map(({ start, fall, x, y0 }) => ({ start, fall, x, y0 })), drops: drops.map(({ start, y }) => ({ start, y })), hits: hits.sort((a, b) => a.f - b.f), notes: [...new Set(notes)], lost };
};
const inv = (t: number[], V: number) => { let a = 0, b = t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t[m]! <= V) a = m; else b = m; } return (a + clamp((V - t[a]!) / Math.max(1e-9, t[b]! - t[a]!))) / (t.length - 1); };
const volumeAt = (s: State, share: number) => { if (share >= 1) return s.cap0 * share; const k = share * 400, i = Math.min(399, Math.floor(k)); return mix(s.table![i]!, s.table![i + 1]!, k - i); };
const shareOf = (s: State, V: number) => (V >= s.cap0 ? V / s.cap0 : inv(s.table!, V));
const depth = (s: State) => Math.max(6, s.V / Math.max(4, s.x1 - s.x0));
const omega = (G: number, n: number, W: number, d: number) => Math.sqrt((G * n * Math.PI) / W * Math.tanh((n * Math.PI * d) / W));

const at = (film: Film, id: string, f: number) => { const w = tideOf(film).water[id]; if (!w) throw new Error(`no vessel called "${id}"`); return w[Math.min(w.length - 1, Math.max(0, Math.round(f)))]!; };
/** the whole state of a vessel on frame f */
export const waterAt = at;
/** level on frame f as a share of the vessel, 0 to 1 */
export const levelAt = (film: Film, id: string, f: number) => at(film, id, f).share;
/** world y of the surface at world x on frame f, with its waves */
export const surfaceAt = (film: Film, id: string, f: number, x: number) => surfaceY(at(film, id, f), x);
/** world y of a level (a share) in a vessel that stands upright */
export const yOf = (film: Film, id: string, share: number, f = 0) => { const v = film.vessels?.find((q) => q.id === id); if (!v) throw new Error(`no vessel called "${id}"`); return at(film, id, f).y - share * (v.h ?? 1920); };
/** middle of the base line and turn in degrees of a word (its `id` or its `say`) on frame f */
export const poseOf = (film: Film, id: string, f: number): Piece => { const i = (film.words ?? []).findIndex((w) => w.id === id || (!w.id && w.say === id)); if (i < 0) throw new Error(`no word with the id "${id}"`); const q = tideOf(film).pieces[i]!, p = q[Math.min(q.length - 1, Math.max(0, Math.round(f)))]!; return [p.reduce((s, b) => s + b[0], 0) / p.length, p.reduce((s, b) => s + b[1], 0) / p.length, p.length > 1 ? 0 : p[0]![2]]; };

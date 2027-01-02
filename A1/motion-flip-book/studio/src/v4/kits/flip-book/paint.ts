import { Bent, Film, plan, project, Row, SAMPLES, scene } from "./book";
import { chance, clamp, lin, mix, tint } from "./ease";
import { flat, Item, poly, Pt } from "./print";

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** A colour in the shade: darker and a little warmer, never grey. */
const shade = (c: string, b: number) => { const d = clamp(1 - b), w = [0.56, 0.44, 0.38], l = Math.max(0, b - 1); return "rgb(" + rgb(c).map((v, i) => Math.round(clamp(mix(v, v * w[i]!, d * 1.55) + (255 - v) * l, 0, 255))).join(",") + ")"; };
export const colour = (film: Film, ink: string): string => { const l = film.look as Record<string, unknown>, c = ink.startsWith("#") ? ink : l[ink]; if (typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`colour "${ink}" does not exist. Use one of ink, second, pale, paper, cover, ground (and give it in look) or "#rrggbb"`); return c; };

const rounded = (len: number, B: number, e: number, r: number): Float32Array => {
  // page outline in (s, b): square at the spine, rounded at the free corners
  const p: Pt[] = [[0, -B / 2 - e]], q = (cx: number, cy: number, a0: number) => { for (let k = 0; k <= 6; k++) { const a = a0 + (k / 6) * (Math.PI / 2); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  q(len - r, -B / 2 - e + r, -Math.PI / 2); q(len - r, B / 2 + e - r, 0); p.push([0, B / 2 + e]); return poly(p, 12);
};
type Piece = { lo: number[]; hi: number[]; back: boolean; side: -1 | 1 };

/** Draws one frame. The canvas is 1080 x 1920 times k. */
export const paint = (ctx: CanvasRenderingContext2D, film: Film, f: number, k: number) => {
  const sc = scene(film, f), pro = project(film, sc.cam), { A, B, E, n } = sc, top = film.book.bound === "top", look = film.look, zoom = sc.cam.zoom, dark = look.shadow ?? 1;
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.filter = "none"; ctx.globalAlpha = 1;
  let ground = look.ground; for (const g of film.grounds ?? []) if (f >= g.at) ground = tint(ground, colour(film, g.ink), lin(f, g.at, g.at + (g.len ?? 1)));
  ctx.fillStyle = ground; ctx.fillRect(0, 0, 1080, 1920);

  const isCover = (i: number) => i === 0 || i === n - 1, lenOf = (i: number) => (isCover(i) ? A + E : A + (chance(i, 3) - 0.5) * 1.6), edgeOf = (i: number) => (isCover(i) ? E : (chance(i, 9) - 0.5) * 1);
  const at = (b: Bent, s: number, v: number): [number, number, number, number] => {
    const m = b.rows.length, y = clamp(v / B + 0.5) * (m - 1), r = m > 1 ? Math.min(m - 2, Math.floor(y)) : 0, w = m > 1 ? y - r : 0, q = clamp(s / b.len) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(q)), u = q - i, R = b.rows[r]!, Q = b.rows[m > 1 ? r + 1 : 0]!;
    const g = (o: Row, key: "a" | "z" | "th") => o[key][i]! + (o[key][i + 1]! - o[key][i]!) * u;
    return [mix(g(R, "a"), g(Q, "a"), w), v, mix(g(R, "z"), g(Q, "z"), w), mix(g(R, "th"), g(Q, "th"), w)];
  };
  const perRow = (l: number[], v: number) => { const m = l.length; if (m === 1) return l[0]!; const y = clamp(v / B + 0.5) * (m - 1), r = Math.min(m - 2, Math.floor(y)); return mix(l[r]!, l[r + 1]!, y - r); };
  /** Puts an outline given in (s, b) on the screen, kept inside one piece of the leaf. down: moved off the surface. */
  const lay = (polys: Float32Array[], b: Bent, pc: Piece, down = 0) => {
    const path = new Path2D();
    for (const q of polys) { for (let i = 0; i < q.length; i += 2) { const v = q[i + 1]!, s = clamp(q[i]!, perRow(pc.lo, v), perRow(pc.hi, v)), [a, , z, th] = at(b, s, v), [x, y] = pro(a + down * Math.sin(th), v, z - down * Math.cos(th)); if (i) path.lineTo(x, y); else path.moveTo(x, y); } path.closePath(); }
    return path;
  };
  const light = (th: number, back: boolean) => { const c = back ? 0.33 * Math.cos(Math.PI - Math.abs(Math.PI - th) - Math.PI / 2) * -1 + -Math.cos(th) : 0.33 * Math.sin(th) + Math.cos(th); return 1 - 0.15 * (1 - clamp(c, -0.2, 1.06)); };
  /** One colour as it looks along the leaf: a gradient across it, one stop a sample. */
  const wash = (c: string, b: Bent, pc: Piece, gutter: number) => {
    const m = Math.floor(b.rows.length / 2), lo = pc.lo[Math.min(m, pc.lo.length - 1)]!, hi = pc.hi[Math.min(m, pc.hi.length - 1)]!, v = b.rows.length > 1 ? (m / (b.rows.length - 1) - 0.5) * B : 0;
    const pt = (s: number, q = v) => { const [a, , z] = at(b, s, q); return pro(a, q, z); }, mid = (lo + hi) / 2, [ux, uy] = pt(mid, -B / 2), [vx, vy] = pt(mid, B / 2), l = Math.hypot(vx - ux, vy - uy) || 1, nx = -(vy - uy) / l, ny = (vx - ux) / l, [x0, y0] = pt(lo), [x1, y1] = pt(hi);
    const d = (x1 - x0) * nx + (y1 - y0) * ny, bright = (s: number) => light(at(b, s, v)[3], pc.back) - gutter * Math.exp(-s / (0.055 * A));
    if (Math.abs(d) < 2) return shade(c, bright(mid));
    const g = ctx.createLinearGradient(x0, y0, x0 + nx * d, y0 + ny * d); let was = 0;
    for (let i = 0; i <= 9; i++) { const s = mix(lo, hi, Math.pow(i / 9, lo === 0 ? 1.7 : 1)), [x, y] = pt(s), q = clamp(((x - x0) * nx + (y - y0) * ny) / d); was = Math.max(was, q); g.addColorStop(was, shade(c, bright(s))); }
    return g;
  };
  /** From page px to (s, b): the back is read from the other side. */
    const place = (q: Float32Array, i: number, back: boolean, play: number) => {
    const dx = play * (chance(i, 21) - 0.5) * 2, dy = play * (chance(i, 22) - 0.5) * 2, r = (play * 0.16 * (chance(i, 23) - 0.5) * 2 * Math.PI) / 180, o = new Float32Array(q.length), { w, h } = film.book;
    for (let j = 0; j < q.length; j += 2) { const X = q[j]! - w / 2, Y = q[j + 1]! - h / 2, x = w / 2 + X - Y * r + dx, y = h / 2 + Y + X * r + dy; o[j] = top ? (back ? h - y : y) : back ? w - x : x; o[j + 1] = top ? x - w / 2 : y - h / 2; }
    return o;
  };
  const sideItems = (i: number, back: boolean): { items: Item[]; play: number } => {
    const c = film.cover ?? {}; if (i === 0) return { items: (back ? c.inside : c.front) ?? [], play: 0 }; if (i === n - 1) return { items: (back ? c.back : c.backInside) ?? [], play: 0 };
    const l = film.leaves[i - 1]; return { items: (back ? l?.back : l?.front) ?? [], play: l?.play ?? 0 };
  };
  const face = (i: number, b: Bent, pc: Piece, gutter: number, outline: Float32Array) => {
    const { items, play } = sideItems(i, pc.back), base = isCover(i) ? look.cover : look.paper;
    const bodyFill = flat(items).filter((x) => x.kind === "fill").pop(), body = lay([outline], b, pc);
    const thick = isCover(i) ? 5 : 1.5, rim = lay([outline], b, pc, pc.back ? -thick : thick);
    ctx.fillStyle = shade(isCover(i) ? look.cover : look.paper, 0.72); ctx.fill(rim);
    ctx.fillStyle = wash(bodyFill && bodyFill.kind === "fill" ? colour(film, bodyFill.ink) : base, b, pc, gutter); ctx.fill(body);
    ctx.save(); ctx.clip(body);
    for (const x of flat(items)) if (x.kind === "print") { ctx.fillStyle = wash(colour(film, x.ink), b, pc, gutter); ctx.fill(lay(x.polys.map((q) => place(q, i, pc.back, play)), b, pc), x.rule ?? "nonzero"); }
    ctx.restore();
    return body;
  };
  const whole = (b: Bent, back: boolean): Piece => ({ lo: b.rows.map(() => 0), hi: b.rows.map(() => b.len), back, side: back ? -1 : 1 });

  // flying leaves in pieces: cut where the paper turns its other side to us and where it crosses the plane of the spine
  type Fly = { i: number; b: Bent; pc: Piece; order: number; outline: Float32Array };
  const fly: Fly[] = [], [ox, oy] = pro(0, 0, 0), [px, py] = pro(100, 0, 0), ax = (px - ox) / Math.hypot(px - ox, py - oy), ay = (py - oy) / Math.hypot(px - ox, py - oy);
  for (const i of sc.flying) {
    const len = lenOf(i), b = sc.curve(i, len), m = b.rows.length, outline = rounded(len, B, edgeOf(i), isCover(i) ? 12 : 4);
    // a stretch of paper shows its front while it runs away from the spine on the screen, its back while it runs towards it
    const way = b.rows.map((_, r) => { const v = (r / (m - 1) - 0.5) * B, q: number[] = []; for (let j = 0; j <= SAMPLES; j++) { const R = b.rows[r]!, [x, y] = pro(R.a[j]!, v, R.z[j]!); q.push((x - 540) * ax + (y - 960) * ay); } return q.map((_, j) => (j ? q[j]! - q[j - 1]! : q[1]! - q[0]!)); });
    const backFirst = way[m >> 1]![2]! < 0, folds = way.map((d) => { if (d[2]! < 0 !== backFirst) return 0; for (let j = 3; j <= SAMPLES; j++) if (d[j]! < 0 !== backFirst) { const o = Math.abs(d[j - 1]!), q = Math.abs(d[j]!); return ((j - 1.5 + o / (o + q + 1e-9)) / SAMPLES) * len; } return len; }), mid = b.rows[m >> 1]!;
    const signs = b.rows.map((R) => { for (let j = 2; j <= SAMPLES; j++) if (R.a[j]! >= 0 !== R.a[1]! >= 0) { const o = R.a[j - 1]!, q = R.a[j]!; return ((j - 1 + clamp(o / (o - q))) / SAMPLES) * len; } return len; });
    const zero = b.rows.map(() => 0), full = b.rows.map(() => len), sideFirst: -1 | 1 = mid.a[1]! >= 0 ? 1 : -1, some = (l: number[]) => l.some((v) => v < len - 1) && l.some((v) => v > 1);
    const list: Piece[] = [];
    if (some(folds)) { list.push({ lo: zero, hi: folds, back: backFirst, side: sideFirst }); const over = some(signs); if (over) { const s2 = signs.map((v, r) => Math.max(v, folds[r]!)); list.push({ lo: folds, hi: s2, back: !backFirst, side: sideFirst }, { lo: s2, hi: full, back: !backFirst, side: -sideFirst as -1 | 1 }); } else list.push({ lo: folds, hi: full, back: !backFirst, side: sideFirst }); }
    else { const bk = folds.every((v) => v <= 1) ? !backFirst : backFirst; if (some(signs)) list.push({ lo: zero, hi: signs, back: bk, side: sideFirst }, { lo: signs, hi: full, back: bk, side: -sideFirst as -1 | 1 }); else list.push({ lo: zero, hi: full, back: bk, side: sideFirst }); }
    list.forEach((pc, j) => fly.push({ i, b, pc, outline, order: (pc.side > 0 ? 1000 + sc.t[i]! * 100 : -sc.t[i]! * 100) + j * 0.001 }));
  }
  fly.sort((x, y) => x.order - y.order);

  /** The shadow a piece throws on a level: every point goes along the light until it meets it. */
  const cast = (o: Fly | { b: Bent; pc: Piece; outline: Float32Array }, level: number, onto: Path2D | null, strength: number) => {
    const path = new Path2D(); let high = 0, c = 0;
    for (let i = 0; i < o.outline.length; i += 2) { const v = o.outline[i + 1]!, s = clamp(o.outline[i]!, perRow(o.pc.lo, v), perRow(o.pc.hi, v)), [a, , z] = at(o.b, s, v), d = Math.max(0, z - level), la = top ? 0.42 : 0.3, lb = top ? 0.3 : 0.42, [x, y] = pro(a + la * d, v + lb * d, level); high += d; c++; if (i) path.lineTo(x, y); else path.moveTo(x, y); }
    path.closePath(); const d = high / c;
    ctx.save(); if (onto) ctx.clip(onto);
    ctx.filter = `blur(${((2 + 0.13 * d) * zoom * k).toFixed(2)}px)`; ctx.fillStyle = `rgba(58,34,22,${(dark * strength * mix(1, 0.45, clamp(d / 260))).toFixed(3)})`; ctx.fill(path); ctx.restore();
  };

  // 1. shadow on the ground
  const stack = (i: number, side: 0 | 1) => { const len = lenOf(i), b: Bent = { rows: [sc.rest(i, side, len)], len }; if (side === 1) { const r = b.rows[0]!; for (let j = 0; j <= SAMPLES; j++) { r.a[j] = -r.a[j]!; r.th[j] = Math.PI - r.th[j]!; } } return { b, pc: whole(b, side === 1), outline: rounded(len, B, edgeOf(i), isCover(i) ? 12 : 4) }; };
  const R = sc.right.map((i) => ({ i, ...stack(i, 0) })), L = sc.left.map((i) => ({ i, ...stack(i, 1) }));
  for (const s of [L, R]) { const q = s[s.length - 1]; if (q) { const lift: Bent = { len: q.b.len, rows: q.b.rows.map((r) => ({ ...r, z: r.z.map((z) => z * 1.0 + 6) as Float32Array })) }; cast({ ...q, b: lift }, 0, null, 0.3); cast({ ...s[0]!, b: { len: s[0]!.b.len, rows: s[0]!.b.rows.map((r) => ({ ...r, z: r.z.map(() => 5) as Float32Array })) } }, 0, null, 0.3); } }
  for (const o of fly) if (isCover(o.i)) cast(o, 0, null, 0.2);
  // 2. the back of the book between the covers
  const spine = (a0: number, a1: number, z: number, b: number) => { const q = [[a0, -B / 2 - E], [a1, -B / 2 - E], [a1, B / 2 + E], [a0, B / 2 + E]].map(([x, y]) => pro(x!, y!, z)); ctx.fillStyle = shade(look.cover, b); ctx.beginPath(); q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  spine(-8, 8, 3, 0.8);
  // 3. both stacks, leaf by leaf, only the uppermost with its print
  const gutter = 0.2 * clamp(Math.min(sc.HL, sc.HR) / (0.2 * sc.total)) + 0.05;
  let onRight: Path2D | null = null, onLeft: Path2D | null = null, zr = 0, zl = 0;
  for (const s of [L, R]) s.forEach((q, j) => {
    const last = j === s.length - 1; let path: Path2D;
    if (last || isCover(q.i)) path = face(q.i, q.b, q.pc, isCover(q.i) ? 0 : gutter, q.outline);
    else { path = lay([q.outline], q.b, q.pc); ctx.fillStyle = shade(look.paper, q.i % 2 ? 0.93 : 0.8); ctx.fill(path); }
    if (!last && isCover(q.i)) cast(s[s.length - 1]!, 6, path, 0.3);
    if (last) { const z = q.b.rows[0]!.z[SAMPLES >> 1]!; if (s === L) { onLeft = path; zl = z; } else { onRight = path; zr = z; } }
  });
  // 4. what is in the air, the lowest first; each throws its shadow on what lies under it
  const lastOn: Record<string, { path: Path2D | null; z: number }> = { "-1": { path: onLeft, z: zl }, "1": { path: onRight, z: zr } };
  for (const o of fly) { const u = lastOn[o.pc.side]!; if (u.path) cast(o, u.z, u.path, isCover(o.i) ? 0.24 : plan(film).segs[o.i]!.some((q) => q.kind === "flick") ? 0.15 : 0.24); const path = face(o.i, o.b, o.pc, isCover(o.i) ? 0 : 0.08, o.outline); const first = fly.filter((q) => q.pc.side === o.pc.side && q.i !== o.i).length === 0; if (!first) u.path = path; }
};

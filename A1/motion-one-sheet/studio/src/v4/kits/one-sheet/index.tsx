import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { chance, clamp, fall, glide, hand, lin, soft, tint } from "./ease";
import { Film, Ink, Panel, Pose, Solved, actAt, inkAt, inkOf, lensAt, modelAt, solve, styleOf, trace, trackOf } from "./film";
import { P2, area } from "./paper";
import { layout, startX } from "./type";
export * from "./ease";
export * from "./film";
export * from "./paper";
export * from "./type";
export * from "./stamper";

const line = (q: P2[]) => "M" + q.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L") + "Z";
/** outlines that all turn the same way, so that overlaps do not become holes */
const joined = (list: P2[][]) => list.map((q) => line(area(q) < 0 ? [...q].reverse() : q)).join("");
export const colorOf = (film: Film, c: string | undefined, side: "front" | "back") => { const k = film.look; return !c ? (side === "front" ? k.ink : k.onBack ?? k.paper) : c.startsWith("#") ? c : ((k as unknown as Record<string, string>)[c] ?? k.ink); };
export const groundAt = (film: Film, f: number) => { let g = film.grounds[0]![0]; film.grounds.forEach(([c, at], i) => { if (i && f >= at) g = tint(g, c, hand(f, at, 18)); }); return g; };

/** Ground and camera. Everything on it is in world pixels, 1080 by 1920. */
export const Scene: FC<{ film: Film; f: number; lens?: [number, number, number]; ground?: string; children: ReactNode }> = ({ film, f, lens, ground, children }) => {
  const [x, y, z] = lens ?? lensAt(film, f);
  return (
    <AbsoluteFill style={{ backgroundColor: ground ?? groundAt(film, f) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={`translate(540 820) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

const Shade: FC<{ id: string; d: string; box: P2[]; blur: number; o: number; color: string; clip?: string }> = ({ id, d, box, blur, o, color, clip }) => {
  const xs = box.map((p) => p[0]), ys = box.map((p) => p[1]), m = blur * 3 + 4, x = Math.min(...xs) - m, y = Math.min(...ys) - m;
  return (
    <g clipPath={clip ? `url(#${id}c)` : undefined}>
      {clip ? <clipPath id={id + "c"}><path d={clip} /></clipPath> : null}
      <filter id={id} filterUnits="userSpaceOnUse" x={x} y={y} width={Math.max(...xs) + m - x} height={Math.max(...ys) + m - y}><feGaussianBlur stdDeviation={blur} /></filter>
      <path d={d} fill={color} opacity={o} filter={`url(#${id})`} />
    </g>
  );
};

/** Small gaps of a stamp: the paper shows through the ink. Drawn in paper colour, so they are seen on ink only. */
const gaps = (ink: Ink, seed: number): Ink["segs"] => {
  const [x0, y0, x1, y1] = ink.box, w = x1 - x0, h = y1 - y0, out: Ink["segs"] = [], n = Math.min(260, Math.round(((w * h) / 900) * (ink.print.wear ?? 1)));
  for (let i = 0; i < n; i++) {
    const u = chance(i, seed), v = chance(i, seed + 1), thin = Math.pow(clamp(0.25 + 0.75 * (0.5 + 0.5 * Math.sin(u * 5 + seed) * Math.cos(v * 4 + seed * 2))), 2);
    const r = (0.6 + 2.6 * chance(i, seed + 2)) * thin + 0.3, x = x0 + u * w, y = y0 + v * h, e = 0.6 + chance(i, seed + 3);
    out.push("M", x - r, y, "Q", x - r, y - r * e, x, y - r, "Q", x + r * e, y - r, x + r, y, "Q", x + r, y + r, x, y + r * e, "Q", x - r, y + r, x - r, y, "Z");
  }
  return out;
};
/** a hair larger than the panel at its creases, so that ink runs on without a seam; outer edges and holes stay exact */
const wider = (q: P2[], edge: number[], by = 1.1): P2[] => { const c = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length], k = (v: number) => Math.max(-1, Math.min(1, v / 4)); return q.map((p, i) => (edge[i] === -1 && edge[(i + q.length - 1) % q.length] === -1 ? p : [p[0] + k(p[0] - c[0]!) * by, p[1] + k(p[1] - c[1]!) * by])); };
/** the inner edges of a panel, to close the hairline between two panels */
const seams = (q: P2[], edge: number[]) => q.map((a, i) => { const b = q[(i + 1) % q.length]!; return edge[i] === -1 ? "" : `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`; }).join("");
/** what is stamped later lies over what is there; marks of the same frame lie under its words */
const later = (p: { how?: string; in?: number }) => (p.how === "stamp" ? p.in ?? 0 : -1);
const meets = (a: number[], b: number[]) => a[0]! < b[2]! && b[0]! < a[2]! && a[1]! < b[3]! && b[1]! < a[3]!;
const span = (q: P2[]) => [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))];

/** One sheet of paper with all that is printed on it. */
export const Sheet: FC<{
  film: Film; f: number;
  /** a sheet of film.more; without it the main one */
  name?: string;
  /** values that win over film.poses, for a flight or a tear */
  pose?: Partial<Pose>;
  /** something in the pocket: drawn above the lowest layer and below the part that `fold` lays over it */
  between?: { fold: string; node: ReactNode };
  /** 0 to 1; the shadow on the ground, 0 for a sheet inside another */
  shadow?: number;
  /** drawn on top, gets the solved sheet: `view([x, y, height])` gives the place on screen */
  children?: (s: Solved) => ReactNode;
}> = ({ film, f, name, pose: over, between, shadow = 1, children }) => {
  const track = trackOf(film, name), s = solve(track, f, over), look = film.look, id = "sh" + useId().replace(/[^a-z0-9]/gi, "");
  if (track.show && (f < track.show[0] || f >= track.show[1])) return null;
  const prints = [...(film.marks ?? []), ...film.says].filter((p) => p.within === name && inkAt(p, f) > 0).sort((a, b) => later(a) - later(b)).map((p) => inkOf(film, p));
  const ground = tint(groundAt(film, f), "#000000", 0.78), act = actAt(track, f);
  // creases that have ever been used stay
  const used = s.model.folds.map((q, k) => s.t[k]! > 0.005 || track.moves.some((m) => m.at <= f && (m.fold === q.name || (Array.isArray(m.fold) && m.fold.includes(q.name))) && m.at >= (act ? track.acts[act]!.at : -1e9) && m.to > 0));
  const old = track.acts.slice(0, act).flatMap((_, i) => { const m = modelAt(track, i); return m.facets.flatMap((q) => q.poly.flatMap((p, j) => (q.edge[j]! >= 0 && track.moves.some((v) => [v.fold].flat().includes(m.folds[q.edge[j]!]!.name) && v.at < track.acts[i + 1]!.at) ? [[p, q.poly[(j + 1) % q.poly.length]!]] : []))); });
  const panel = (p: Panel, i: number) => {
    const side = p.back ? "back" : "front", base = p.back ? look.back : look.paper;
    const dark = clamp((1 - p.tone) * 0.62, 0, 0.42), light = clamp((p.tone - 1) * 0.35, 0, 0.14);
    const fill = light > 0 ? tint(base, "#ffffff", light) : tint(base, p.back ? tint(look.back, "#000000", 0.75) : tint(look.paper, tint(look.ground, look.ink, 0.55), 0.85), dark);
    const d = line(p.poly), box = span(p.q.poly), cid = `${id}p${i}`;
    if (Math.abs(area(p.poly)) < 0.5) return null;
    const here = prints.filter((k) => k.side === side && meets(k.box, box));
    const crease = tint(fill, p.back ? "#000000" : look.ink, 0.2);
    return (
      <g key={i}>
        <path d={d} fill={fill} />
        <path d={seams(p.poly, p.q.edge)} stroke={fill} strokeWidth={0.9} strokeLinecap="round" />
        {here.length || old.length ? <clipPath id={cid}><path d={line(wider(p.poly, p.q.edge))} /></clipPath> : null}
        <g clipPath={here.length || old.length ? `url(#${cid})` : undefined}>
          {old.map(([a, b], j) => <path key={j} d={`M${p.at(a!).join(" ")}L${p.at(b!).join(" ")}`} stroke={crease} opacity={look.crease ?? 1} strokeWidth={1.4} />)}
          {here.map((k, j) => {
            const c = colorOf(film, k.print.color, side), o = inkAt(k.print, f), stamp = k.print.how === "stamp";
            if (k.print.how === "write" && k.glyphs) return <g key={j} fill={c} opacity={o}>{k.glyphs.map((g, n) => { const a = k.print.in! + n * 1.5; return f < a ? null : <path key={n} d={trace(g.segs, p.at)} opacity={lin(f, a - 1, a + 2)} />; })}</g>;
            return <g key={j} opacity={o}><path d={trace(k.segs, p.at)} fill={c} fillRule="nonzero" opacity={stamp ? 1 - 0.07 * (k.print.wear ?? 1) : 1} />{stamp ? <path d={trace(gaps(k, k.print.in ?? 3), p.at)} fill={fill} opacity={0.72} /> : null}</g>;
          })}
        </g>
        {p.q.poly.map((_, j) => { const k = p.q.edge[j]!; if (k < 0 || !used[k] || s.model.folds[k]!.quiet) return null; const a = p.poly[j]!, b = p.poly[(j + 1) % p.poly.length]!; return <path key={"e" + j} d={`M${a.join(" ")}L${b.join(" ")}`} stroke={crease} opacity={look.crease ?? 1} strokeWidth={1.4} strokeLinecap="round" />; })}
      </g>
    );
  };
  const up = s.pose.lift;
  const cast = (k: number, dx: number, dy: number) => s.panels.map((p) => p.space.map((v): P2 => { const q = s.view(v), z = Math.max(0, s.tilt(v)[2]) + up; return [q[0] + dx + Math.min(z, 700) * 0.26 * k, q[1] + dy + Math.min(z, 700) * 0.42 * k]; }));
  const main = cast(1, 5, 12), near = cast(0.25, 1, 4);
  let slot = between ? s.layers.findIndex((l) => "shadow" in l && s.model.folds[l.fold]!.name === between.fold) : -1;
  if (between && slot < 0) slot = s.layers.length;
  const tops = s.layers.map((l, i) => (
    "panel" in l ? panel(l.panel, i)
      : <Shade key={i} id={`${id}s${i}`} d={joined(l.shadow)} box={l.shadow.flat()} clip={joined(l.onto)} blur={5 + l.height * 0.055} o={0.34 * clamp((l.angle - 8) / 50) * (1 - 0.5 * clamp(l.height / 420))} color={ground} />
  ));
  return (
    <g>
      {shadow ? <><Shade id={id + "m"} d={joined(main)} box={main.flat()} blur={(13 + Math.min(up, 700) * 0.075) * Math.max(0.35, s.pose.s)} o={0.3 * shadow * (1 - 0.55 * clamp(up / 600))} color={ground} />
        {up < 40 ? <Shade id={id + "n"} d={joined(near)} box={near.flat()} blur={3} o={0.2 * shadow * (1 - up / 40)} color={ground} /> : null}</> : null}
      {slot >= 0 ? <>{tops.slice(0, slot)}{between!.node}{tops.slice(slot)}</> : tops}
      {children?.(s)}

    </g>
  );
};

/** Height of a stamp in px around its contact. Falls 5, lies `hold`, is lifted 6. */
export const stampAt = (f: number, at: number, hold = 6, high = 420) => (f < at ? high * (1 - fall(f, at - 5, 5)) : f <= at + hold ? 0 : high * Math.pow(lin(f, at + hold, at + hold + 6), 1.5));
/** The stamp itself: a plain block with a round grip, seen from straight above. It comes in from `from` (px away, world), waits a moment above the place, falls, and leaves the same way. x, y, w, h, rot in sheet pixels, on whatever side is up; draw it inside `<Sheet ..>{(s) => <Stamp s={s} .. />}</Sheet>`. The print is a say or mark with `how: "stamp", in: at`. */
export const Stamp: FC<{ film: Film; s: Solved; f: number; at: number; x: number; y: number; w: number; h: number; rot?: number; r?: number; hold?: number; from?: P2 }> = ({ film, s, f, at, x, y, w, h, rot = 0, r = 10, hold = 6, from = [420, 1500] }) => {
  const id = "st" + useId().replace(/[^a-z0-9]/gi, "");
  if (f < at - 17 || f > at + hold + 13) return null;
  const z = stampAt(f, at, hold), a = (rot * Math.PI) / 180, look = film.look, body = look.tool ?? tint(look.ink, look.ground, 0.25), dark = look.toolDark ?? tint(body, "#000000", 0.35);
  const away = f < at ? 1 - glide(f, at - 17, 13) : Math.pow(lin(f, at + hold + 2, at + hold + 13), 2), up = s.pose.turn % 360 > 90 || Math.abs(s.pose.tip % 360) > 90 ? -1 : 1, back = up < 0;
  const poly = (dx = 0, dy = 0) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([u, v]): P2 => { const px = u! * Math.cos(a) - v! * Math.sin(a), p = s.view([x + (back ? -px : px), y + u! * Math.sin(a) + v! * Math.cos(a), z * up]); return [p[0] + dx + from[0] * away, p[1] + dy + from[1] * away]; });
  const base = poly(), side = poly(0, 14), sh = poly(8 + z * 0.26, 14 + z * 0.42), c = s.view([x, y, (z + 60) * up]), R = Math.min(w, h) * 0.3 * (1 + z / 2400) * s.pose.s;
  c[0] += from[0] * away; c[1] += from[1] * away;
  return (
    <g>
      <Shade id={id} d={line(sh)} box={sh} blur={6 + z * 0.06} o={0.42 - 0.2 * lin(z, 0, 400)} color={tint(look.ground, "#000000", 0.78)} />
      <path d={line(side)} fill={dark} stroke={dark} strokeWidth={r} strokeLinejoin="round" />
      <path d={line(base)} fill={body} stroke={body} strokeWidth={r} strokeLinejoin="round" />
      <circle cx={c[0] + 5} cy={c[1] + 9} r={R} fill={dark} />
      <circle cx={c[0]} cy={c[1]} r={R} fill={tint(body, "#ffffff", 0.12)} />
    </g>
  );
};

/** Loose words on the ground, y is the baseline. Only for the brand end; everything else is printed on the sheet. Words rise one after the other from `at`. */
export const Words: FC<{ film: Film; f: number; text: string; x?: number; y: number; size: number; at: number | number[]; out?: number; color?: string; align?: "l" | "c" | "r"; wght?: number }> = ({ film, f, text, x = 540, y, size, at, out, color, align = "c", wght }) => {
  const st = styleOf(film, { say: text, x, y, size, wght }), l = layout(text, st), left = startX(l, x, align);
  const word = (i: number) => (text.slice(0, i).match(/ /g) ?? []).length;
  if (out !== undefined && f >= out + 6) return null;
  return <g transform={`translate(${left} ${y})`} fill={colorOf(film, color ?? "paper", "front")} opacity={out === undefined ? 1 : 1 - lin(f, out, out + 6)}>{l.glyphs.map((g) => { const a = Array.isArray(at) ? at[Math.min(word(g.i), at.length - 1)]! : at + word(g.i) * 3; return f < a ? null : <path key={g.i} d={g.d} opacity={lin(f, a - 1, a + 4)} transform={`translate(${g.x} ${(1 - soft(f, a, 12)) * size * 0.28})`} />; })}</g>;
};

/* ---------- motions that are not folds ---------- */
/** A pose along a curve through the points, nose first. Points are world pixels, `turn` is a slow roll in degrees at each point. For the plane form: `<Sheet pose={flight(points, f, at, len)} />` */
export const flight = (points: { x: number; y: number; s?: number; roll?: number; lift?: number }[], f: number, at: number, len: number, nose = -90): Partial<Pose> => {
  const u0 = lin(f, at, at + len), n = points.length - 1;
  const one = (u: number) => {
    const i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, p = (k: number) => points[clamp(k, 0, n)]!;
    const c = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
    const g = (k: "x" | "y" | "s" | "roll" | "lift", d: number) => c(p(i - 1)[k] ?? d, p(i)[k] ?? d, p(i + 1)[k] ?? d, p(i + 2)[k] ?? d);
    return { x: g("x", 0), y: g("y", 0), s: g("s", 1), roll: g("roll", 60), lift: g("lift", 260) };
  };
  const q = one(u0), a = one(Math.max(0, u0 - 0.004)), b = one(Math.min(1, u0 + 0.004));
  return { x: q.x, y: q.y, s: q.s, turn: q.roll, tip: 0, lift: q.lift, rot: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - nose };
};
/** The lower half of a ticket is torn off: `at` is the first hole that gives, five frames later it is free and falls. `corner` is the sheet point it hangs on last, `mid` the middle of the half; add to its resting pose: `pose={tearOff(f, at, rest, corner)}`. */
export const tearOff = (f: number, at: number, rest: Pose, corner: P2, o: { way?: 1 | -1; len?: number; hold?: number; to?: P2 } = {}): Partial<Pose> => {
  const way = o.way ?? 1, free = at + 7 + (o.hold ?? 0), open = 9 * hand(f, at, 7), drop = Math.pow(Math.max(0, f - free) / (o.len ?? 16), 2);
  const deg = way * (open + drop * 26), r = ((rest.rot + deg) * Math.PI) / 180, r0 = (rest.rot * Math.PI) / 180;
  const v = [(corner[0] - rest.on[0]) * rest.s, (corner[1] - rest.on[1]) * rest.s];
  const hx = rest.x + v[0]! * Math.cos(r0) - v[1]! * Math.sin(r0), hy = rest.y + v[0]! * Math.sin(r0) + v[1]! * Math.cos(r0);
  return { on: corner, x: hx + drop * (o.to?.[0] ?? -way * 60), y: hy + 5 * hand(f, at, 7) + drop * (o.to?.[1] ?? 900), rot: rest.rot + deg, lift: 40 * lin(f, at, free) };
};
/** A sheet that is let go: it falls and sways out to both sides, slower and slower. Add to a pose: `{ ...pose, ...drift(f, at, len, pose) }` ends exactly on the pose. */
export const drift = (f: number, at: number, len: number, to: Pose, high = 1300): Partial<Pose> => {
  const t = lin(f, at, at + len), left = Math.pow(1 - t, 1.5), sway = Math.sin(t * Math.PI * 2.5) * left;
  return { x: to.x + sway * 170, y: to.y - high * left, rot: to.rot + Math.cos(t * Math.PI * 2.5) * 13 * left, tip: to.tip + sway * 28, lift: to.lift + 420 * left };
};
/** A tap of a finger that is not shown: the sheet gives and comes back. Returns the height to add. */
export const tap = (f: number, at: number, px = 26) => (f < at - 2 || f > at + 12 ? 0 : px * Math.sin(Math.PI * lin(f, at - 2, at + 12)));
/** World place of a sheet point on frame f, for a camera that follows it. */
export const spotOf = (film: Film, f: number, p: P2, name?: string): P2 => { const s = solve(trackOf(film, name), f), q = s.panels.find((k) => k.q.poly.length && area(k.q.poly) !== 0 && within(k.q.poly, p)); return q ? q.at(p) : s.view([p[0], p[1], 0]); };
const within = (q: P2[], p: P2) => { let c = false; q.forEach((a, i) => { const b = q[(i + 1) % q.length]!; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };

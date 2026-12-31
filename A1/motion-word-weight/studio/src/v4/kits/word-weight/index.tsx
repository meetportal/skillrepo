import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { CURVES, hand, lin, mix, soft, tint } from "./ease";
import { Bin, Body, Bowl, Cord, Film, Motion, P2, Pool, Pose, Support, Text, expand, footAt, footOf, homes, keyOfFilm, lidAt, lineOf, shapeOf, styleOf, tieAt, turn } from "./film";
import { layout, startX } from "./type";
export * from "./ease";
export * from "./film";
export * from "./type";

/** a name of look, or hex */
export const colorOf = (film: Film, c: string | undefined, other: string) => { const k = film.look as unknown as Record<string, string>; return !c ? other : c.startsWith("#") ? c : k[c] ?? other; };
export const groundAt = (film: Film, f: number) => { const hex = (c: string) => colorOf(film, c, c); let g = hex(film.grounds[0]![0]); film.grounds.forEach(([c, at, len], i) => { if (i && f >= at) g = tint(g, hex(c), len === 1 ? 1 : hand(f, at, len ?? 18)); }); return g; };

const known = new WeakMap<Film, { bodies: Body[]; home: Record<string, Pose> }>();
const allOf = (film: Film) => { let k = known.get(film); if (!k) { const bodies = expand(film); k = { bodies, home: homes(film, bodies) }; known.set(film, k); } return k; };

/** Where the middle of a body or support is on frame f (f may lie between frames): x, y in world pixels, rot in degrees. */
export const poseOf = (motion: Motion, id: string, f: number): Pose => {
  const t = motion.tracks[id];
  if (!t) throw new Error(`nothing called "${id}" in motion.json; run tools/weigh.ts again`);
  const n = t.p.length / 3, k = Math.min(n - 1, Math.max(0, f - t.a - (t.still ?? 0))), i = Math.floor(k), u = k - i, j = Math.min(n - 1, i + 1);
  return [0, 1, 2].map((c) => mix(t.p[i * 3 + c]!, t.p[j * 3 + c]!, u)) as Pose;
};
/** Is it there on frame f? */
export const isThere = (motion: Motion, id: string, f: number) => { const t = motion.tracks[id]; return !!t && f >= t.a && f < (t.end ?? 1e9); };

export const lensAt = (film: Film, motion: Motion, f: number): [number, number, number] => {
  const keys = film.lens ?? [];
  const want = (i: number, g: number, had: [number, number, number]): [number, number, number] => {
    const k = keys[i]!;
    if (!k.follow) return k.v ?? had;
    let x = 0, y = 0, w = 0;
    for (let d = -6; d <= 6; d++) { const p = poseOf(motion, k.follow, Math.max(0, Math.min(film.frames, g + d))), q = Math.exp(-d * d / 14); x += p[0] * q; y += p[1] * q; w += q; }
    const o = k.off ?? [0, 0], axis = k.axis ?? "xy";
    return [axis === "y" ? k.v?.[0] ?? had[0] : x / w + o[0], axis === "x" ? k.v?.[1] ?? had[1] : y / w + o[1], k.zoom ?? had[2]];
  };
  let v: [number, number, number] = [540, 820, 1];
  keys.forEach((k, i) => {
    if (f < k.at) return;
    const to = want(i, f, v), u = i === 0 && k.at <= 0 && !k.len ? 1 : CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 24);
    v = [mix(v[0], to[0], u), mix(v[1], to[1], u), v[2] * Math.pow(to[2] / v[2], u)];
  });
  return v;
};

/** Ground and camera. Everything on it is in world pixels; the world may be larger than the frame. `over` lies on top and does not move with the camera. */
export const Scene: FC<{ film: Film; motion: Motion; f: number; children: ReactNode; over?: ReactNode }> = ({ film, motion, f, children, over }) => {
  if (motion.key !== keyOfFilm(film)) throw new Error("motion.json is older than film.ts: run  bun ../tools/weigh.ts <film.ts>");
  const [x, y, z] = lensAt(film, motion, f);
  return (
    <AbsoluteFill style={{ backgroundColor: groundAt(film, f) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={`translate(540 820) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
        {over}
      </svg>
    </AbsoluteFill>
  );
};

const put = (p: Pose) => `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${p[2].toFixed(3)})`;
export const bodyColor = (film: Film, b: Body, f: number) => { let c = colorOf(film, b.color, film.look.ink); b.acts?.forEach((a) => { if (a.color && f >= a.at) c = tint(c, colorOf(film, a.color, c), lin(f, a.at, a.at + (a.len ?? 6))); }); return c; };
const supportColor = (film: Film, s: Support) => colorOf(film, s.color, s.kind === "pool" ? film.look.ink : film.look.support);

/** level of a pool on frame f */
export const levelOf = (p: Pool, f: number) => { let y = p.y; p.acts?.forEach((a) => { if (a.level !== undefined) y += (a.level - y) * hand(f, a.at, a.len ?? 40); }); return y; };
/** the surface as points: every plunge sends one wave to both sides, which is gone after about 45 frames */
export const surfaceOf = (film: Film, motion: Motion, p: Pool, f: number): P2[] => {
  const y = levelOf(p, f), w = p.w ?? 6000, x0 = (p.x ?? 540) - w / 2, n = p.w ? Math.ceil(w / 14) : 420, own = motion.hits.filter((h) => h.b === p.id && f > h.f && f < h.f + 70);
  return Array.from({ length: n + 1 }, (_, i): P2 => {
    const x = x0 + (w * i) / n;
    let d = 0;
    for (const h of own) { const t = f - h.f, r = Math.abs(x - h.x), front = t * 26, amp = Math.min(34, 9 * Math.pow(h.j, 0.42)) * Math.exp(-t / 17) * Math.min(1, t / 3); d += amp * Math.cos((r - front) / 62) * Math.exp(-Math.pow((r - front * 0.55) / (150 + t * 16), 2)); }
    return [x, y - d];
  });
};
const lines = (q: P2[]) => q.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");

/** everything with weight, its supports, and the shadows where two things touch. `under` is drawn behind, `skip` leaves things out that you draw yourself. */
export const World: FC<{ film: Film; motion: Motion; f: number; skip?: string[]; shadows?: boolean }> = ({ film, motion, f, skip = [], shadows = true }) => {
  const id = "w" + useId().replace(/[^a-z0-9]/gi, ""), { bodies } = allOf(film), there = (q: string) => isThere(motion, q, f) && !skip.includes(q);
  const solid = film.supports.filter((s) => s.kind !== "cord" && s.kind !== "pool" && there(s.id)), pools = film.supports.filter((s): s is Pool => s.kind === "pool" && f >= (s.in ?? 0) && !skip.includes(s.id)), cords = film.supports.filter((s): s is Cord => s.kind === "cord" && !skip.includes(s.id));
  const def = (q: string) => bodies.find((b) => b.id === q) ?? film.supports.find((s) => s.id === q)!;
  const form = (d: Body | Support, fill: string) => {
    if ("kind" in d && (d.kind === "bowl" || d.kind === "bin")) { const l = d.line ?? 14; return <><path d={"M" + lines(lineOf(d, 160))} fill="none" stroke={fill} strokeWidth={l} strokeLinecap="round" strokeLinejoin="round" />{d.kind === "bin" && d.lid ? <Lid bin={d} f={f} color={fill} /> : null}</>; }
    return <path d={shapeOf(film, d).d} fill={fill} />;
  };
  const colour = (d: Body | Support) => ("kind" in d ? supportColor(film, d) : bodyColor(film, d, f));
  const shade = shadows ? motion.touch.filter(([a, b, x, y]) => f >= x && f <= y + 3 && there(a) && there(b)).map(([a, b, x, y], i) => {
    const pa = poseOf(motion, a, f), pb = poseOf(motion, b, f), bodyA = !("kind" in def(a)), up = !bodyA ? b : "kind" in def(b) ? a : pa[1] < pb[1] ? a : b, low = up === a ? b : a, dl = def(low), pu = up === a ? pa : pb, pl = up === a ? pb : pa;
    if ("kind" in dl && (dl.kind === "bowl" || dl.kind === "bin")) return null;
    const o = lin(f, x - 1, x + 2) * (1 - lin(f, y, y + 3)), s = shapeOf(film, def(up)), rad = Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / 2 + 40, c = colour(dl);
    return (
      <g key={i} clipPath={`url(#${id}c${i})`}>
        <clipPath id={`${id}c${i}`}><path d={shapeOf(film, dl).d} transform={put(pl)} /></clipPath>
        <filter id={`${id}f${i}`} filterUnits="userSpaceOnUse" x={-rad} y={-rad} width={2 * rad} height={2 * rad}><feGaussianBlur stdDeviation={3.2} /></filter>
        <g transform="translate(0 9)"><g transform={put(pu)}><path d={s.d} fill={tint(c, "#000000", 0.6)} opacity={0.6 * o} filter={`url(#${id}f${i})`} /></g></g>
      </g>
    );
  }) : null;
  const inside = bodies.filter((b) => there(b.id));
  return (
    <g>
      {solid.map((s) => s.kind === "beam" && s.foot ? <Foot key={s.id} film={film} s={s} home={allOf(film).home} /> : s.kind === "ledge" && s.leg ? <LedgeLeg key={s.id} film={film} s={s} p={poseOf(motion, s.id, f)} /> : null)}
      {cords.map((c) => <CordLine key={c.id} film={film} motion={motion} c={c} f={f} />)}
      {solid.map((s) => <g key={s.id} transform={put(poseOf(motion, s.id, f))}>{form(s, supportColor(film, s))}</g>)}
      {inside.map((b) => <g key={b.id} transform={put(poseOf(motion, b.id, f))}>{form(b, bodyColor(film, b, f))}</g>)}
      {shade}
      {solid.map((d) => (d.kind === "bin" && d.front ? <g key={"f" + d.id} transform={put(poseOf(motion, d.id, f))}><path d={"M" + lines(lineOf(d)) + "Z"} fill={colorOf(film, d.front, film.look.ground)} />{form(d, supportColor(film, d))}</g> : null))}
      {pools.map((p) => {
        const top = surfaceOf(film, motion, p, f), bottom = p.y + (p.h ?? 4000), x0 = top[0]![0], x1 = top[top.length - 1]![0], d = `M${lines(top)}L${x1} ${bottom}L${x0} ${bottom}Z`, col = supportColor(film, p);
        return <g key={p.id}><path d={d} fill={col} />{p.under ? <g clipPath={`url(#${id}${p.id})`}><clipPath id={id + p.id}><path d={d} /></clipPath>{inside.map((b) => <g key={b.id} transform={put(poseOf(motion, b.id, f))}><path d={shapeOf(film, b).d} fill={p.under === "tint" ? tint(bodyColor(film, b, f), col, 0.72) : colorOf(film, p.under, col)} /></g>)}</g> : null}</g>;
      })}
    </g>
  );
};
const LedgeLeg: FC<{ film: Film; s: Extract<Support, { kind: "ledge" }>; p: Pose }> = ({ film, s, p }) => <rect x={p[0] - (s.legW ?? s.h) / 2} y={p[1]} width={s.legW ?? s.h} height={Math.max(0, s.leg! - p[1])} fill={supportColor(film, s)} />;
const Foot: FC<{ film: Film; s: Extract<Support, { kind: "beam" }>; home: Record<string, Pose> }> = ({ film, s, home }) => {
  const q = shapeOf(film, s), x = s.x + (s.pivot ?? 0), y = s.y + q.cap, k = s.foot!, h = footOf(film, s, home) + (s.foot!.on ? 2 : 0), w = k.w ?? h * 0.9, c = colorOf(film, k.color, film.look.support);
  if (k.kind === "post") return <rect x={x - w / 2} y={y} width={w} height={h} fill={c} />;
  if (k.kind === "dot") return <circle cx={x} cy={y + h / 2} r={h / 2} fill={c} />;
  return <path d={`M${x} ${y}L${x + w / 2} ${y + h}L${x - w / 2} ${y + h}Z`} fill={c} />;
};
const Lid: FC<{ bin: Bin; f: number; color: string }> = ({ bin, f, color }) => { const l = bin.line ?? 14; return <g transform={`translate(${-bin.w / 2} ${-bin.h / 2 - l * 1.3}) rotate(${-lidAt(bin, f)})`}><path d={`M${-l} 0H${bin.w + l}`} stroke={color} strokeWidth={l} strokeLinecap="round" /></g>; };
const CordLine: FC<{ film: Film; motion: Motion; c: Cord; f: number }> = ({ film, motion, c, f }) => {
  const t = motion.tracks[c.id], all = allOf(film).bodies, b = all.find((q) => q.id === c.body) ?? film.supports.find((q) => q.id === c.body)!;
  if (!t || f < (c.in ?? 0)) return null;
  const from: P2 = Array.isArray(c.from) || "above" in c.from ? [poseOf(motion, c.id, f)[0], poseOf(motion, c.id, f)[1]] : (() => { const q = c.from, d = all.find((k) => k.id === q.body) ?? film.supports.find((k) => k.id === q.body)!, p = poseOf(motion, q.body, f), r = turn(footAt(film, d, q.at), p[2]); return [p[0] + r[0], p[1] + r[1]] as P2; })();
  const cut = t.end ?? Infinity, g = Math.min(f, cut), p = poseOf(motion, c.body, g), k = turn(tieAt(film, b, c.at), p[2]), to: P2 = [p[0] + k[0], p[1] + k[1]], line = c.line ?? 5, col = supportColor(film, c);
  if (f >= cut + 10) return null;
  // loose between two things that lie on each other: nothing to see
  if (!Array.isArray(c.from) && "body" in c.from && Math.hypot(to[0] - from[0], to[1] - from[1]) < 14) return null;
  if (f >= cut) { const u = soft(f, cut, 9); return <path d={`M${from.join(" ")}L${mix(to[0], from[0], u)} ${mix(to[1], from[1], u)}`} stroke={col} strokeWidth={line} strokeLinecap="round" />; }
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]), slack = Math.max(0, poseOf(motion, c.id, f)[2] - far);
  const sag = Math.sqrt(slack * far) * 0.6;
  return <path d={`M${from.join(" ")}Q${(from[0] + to[0]) / 2 + sag * 0.5} ${(from[1] + to[1]) / 2 + sag} ${to.join(" ")}`} fill="none" stroke={col} strokeWidth={line} strokeLinecap="round" />;
};

/** Words without weight: small lines, offer. y is the baseline of the first line. They come word by word; `at` gives a frame for each word. */
export const Texts: FC<{ film: Film; f: number; motion?: Motion }> = ({ film, f, motion }) => <>{(film.texts ?? []).map((t, i) => <g key={i} transform={rideOf(film, motion, t, f)}><Words film={film} f={f} t={t} /></g>)}</>;
const rideOf = (film: Film, motion: Motion | undefined, t: Text, f: number) => {
  if (!t.with) return undefined;
  const p = film.supports.find((s): s is Pool => s.id === t.with && s.kind === "pool");
  if (p) return `translate(0 ${(levelOf(p, f) - p.y).toFixed(2)})`;
  if (!motion) throw new Error(`"${t.say}" goes with "${t.with}": <Texts> needs motion={motion}`);
  const a = poseOf(motion, t.with, 0), b = poseOf(motion, t.with, f);
  return `translate(${b[0]} ${b[1]}) rotate(${b[2] - a[2]}) translate(${-a[0]} ${-a[1]})`;
};
export const Words: FC<{ film: Film; f: number; t: Text }> = ({ film, f, t }) => {
  if (f < t.in || (t.out !== undefined && f >= t.out + (t.how === "cut" ? 0 : 5))) return null;
  const st = styleOf(film, t), l = layout(t.say, st), left = startX(l, t.x, t.align ?? "c"), word = (i: number) => (t.say.slice(0, i).match(/ /g) ?? []).length;
  return <g transform={`translate(${left} ${t.y})`} fill={colorOf(film, t.color, film.look.ink)} opacity={t.out === undefined ? 1 : 1 - lin(f, t.out, t.out + 5)}>{l.glyphs.map((g) => { const a = t.at ? t.at[Math.min(word(g.i), t.at.length - 1)]! : t.in <= 0 ? t.in : t.in + word(g.i) * 3; return f < a ? null : <path key={g.i} d={g.d} opacity={t.how === "cut" || a <= 0 ? 1 : lin(f, a - 1, a + 3)} transform={`translate(${g.x} ${t.how === "cut" || a <= 0 ? 0 : (1 - soft(f, a, 10)) * t.size * 0.22})`} />; })}</g>;
};

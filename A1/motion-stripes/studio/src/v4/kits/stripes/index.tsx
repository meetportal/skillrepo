import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, leave, mix, soft } from "./ease";
import { FH, FW, Film, Mark, PlacedSay, Region, Say, State, actFor, colorOf, lensAt, onRail, place, showing, slatAt, solve, track } from "./film";
import { stems, layout } from "./type";
import { styleOf } from "./film";
export * from "./ease";
export * from "./film";
export * from "./type";

const Glyphs: FC<{ film: Film; p: PlacedSay; f: number; ink: string; id: string; name: (c: string) => string }> = ({ film, p, f, ink: main, id, name }) => {
  const q = p.say, how = q.how ?? (q.on || q.fill ? "edge" : "rise"), out = q.out ?? Infinity, bye = q.leave ?? (how === "rise" || how === "drop" ? how : "cut");
  const parts: ReactNode[] = [], defs: ReactNode[] = [];
  const gone = bye === "cut" ? 0 : leave(f, out - 6, 6);
  p.lines.forEach((l, li) => l.words.forEach((w, wi) => {
    if (f < w.at && how !== "edge") return;
    const S = l.line.size, list = l.line.glyphs.filter((g) => g.i >= w.from && g.i < w.to), t = soft(f, w.at, 11);
    if (!list.length) return;
    const x0 = l.x + list[0]!.x0 - S * 0.03, x1 = l.x + list[list.length - 1]!.x1 + S * 0.03, top = l.y - S * 0.95, end = l.y + S * 0.27, h = end - top;
    let dy = 0, clip = false, cx0 = x0, cx1 = x1;
    if (how === "rise" && t < 0.999) { dy += (1 - t) * h; clip = true; }
    if (how === "drop" && t < 0.999) { dy -= (1 - t) * h; clip = true; }
    if (how === "wipe" && t < 0.999) { cx1 = mix(x0, x1, t); clip = true; }
    if (gone > 0) { clip = true; if (bye === "rise") dy -= gone * h; if (bye === "drop") dy += gone * h; if (bye === "wipe") cx0 = mix(x0, x1, gone); }
    const key = `${id}-${li}-${wi}`;
    const body = list.map((g, k) => {
      const ink = q.inks?.[g.ch] ? colorOf(film, name(q.inks[g.ch]!)) : main;
      if (how !== "stems") return <path key={k} d={g.d} transform={`translate(${(l.x + g.x).toFixed(3)} ${l.y})`} fill={ink} />;
      // a letter grows sideways out of its upright stroke
      const s = stems(g.ch === " " ? "l" : g.ch, styleOf(film, q, p.size / p.scale), 0, 0)[0], off = layout(g.ch, styleOf(film, q, p.size / p.scale)).x0;
      const a = l.x + g.x0, b = l.x + g.x1, m0 = s ? l.x + g.x + s.x + off : a, m1 = s ? m0 + s.w : a, u = soft(f, w.at + k, 12), cid = `${key}-${k}`;
      defs.push(<clipPath key={cid} id={cid}><rect x={mix(m0, a - 1, u)} y={top} width={mix(m1, b + 1, u) - mix(m0, a - 1, u)} height={h} /></clipPath>);
      return <g key={k} clipPath={`url(#${cid})`}><path d={g.d} transform={`translate(${l.x + g.x} ${l.y})`} fill={ink} /></g>;
    });
    if (clip) defs.push(<clipPath key={key} id={key}><rect x={cx0} y={top} width={Math.max(0, cx1 - cx0)} height={h} /></clipPath>);
    parts.push(<g key={key} clipPath={clip ? `url(#${key})` : undefined}><g transform={dy ? `translate(0 ${dy.toFixed(3)})` : undefined}>{body}</g></g>);
  }));
  return <>{defs.length ? <defs>{defs}</defs> : null}{parts}</>;
};

/** One say in one ink, wherever it stands. */
const SayIn: FC<{ film: Film; p: PlacedSay; f: number; ink: string; id: string; name: (c: string) => string }> = ({ film, p, f, ink, id, name }) => {
  const q = p.say, plate = p.plate, r = q.plate?.r ?? 0;
  if (plate) ink = q.color ? name(q.color) : name(film.look.on[q.plate!.color]!);
  if (p.ride) {
    // letter by letter along the run, also round its corners
    const { rail, s } = p.ride, l = p.lines[0]!, mid = (l.x + l.line.x0 + l.x + l.line.x1) / 2, cap = l.line.cap / 2;
    // in a bend the inner side is shorter: letters move apart by as much as they would run into each other
    const way = (d: number) => { const step = 6 * Math.sign(d); let o = s; for (let q = 0; Math.abs(q) < Math.abs(d); q += step) { const a = onRail(rail, o - 8).dir, b = onRail(rail, o + 8).dir, bend = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) / 16, part = Math.min(6, Math.abs(d - q)); o += Math.sign(d) * part * p.scale * (1 + bend * cap * p.scale * 0.65); } return (o - s) / p.scale; };
    const set = (d0: number) => { const d = way(d0); const { p: o, dir } = onRail(rail, s + d * p.scale); return `translate(${o[0].toFixed(3)} ${o[1].toFixed(3)}) rotate(${((Math.atan2(dir[1], dir[0]) * 180) / Math.PI).toFixed(4)}) scale(${p.scale})`; };
    let shape: ReactNode = null;
    if (plate) { const h = (plate[3] - plate[1]) / 2 * p.scale, w = (plate[2] - plate[0]) / 2 * p.scale, a: string[] = [], b: string[] = []; for (let k = 0; k <= 60; k++) { const { p: o, dir } = onRail(rail, s - w + (2 * w * k) / 60); a.push(`${o[0] + dir[1] * h} ${o[1] - dir[0] * h}`); b.unshift(`${o[0] - dir[1] * h} ${o[1] + dir[0] * h}`); } shape = <path d={`M${[...a, ...b].join("L")}Z`} fill={colorOf(film, name(q.plate!.color))} />; }
    return <>{shape}{l.line.glyphs.map((g, k) => { const c = (g.x0 + g.x1) / 2; return <g key={k} transform={set(l.x + c - mid)}><path d={g.d} transform={`translate(${g.x - c} ${cap})`} fill={colorOf(film, ink)} /></g>; })}</>;
  }
  return (
    <g transform={`translate(${p.at[0].toFixed(3)} ${p.at[1].toFixed(3)})${p.rot ? ` rotate(${p.rot.toFixed(4)})` : ""}${p.scale !== 1 || p.press !== 1 ? ` scale(${p.scale * p.press} ${p.scale})` : ""}`}>
      {plate ? <rect x={plate[0]} y={plate[1]} width={plate[2] - plate[0]} height={plate[3] - plate[1]} rx={r} fill={colorOf(film, name(q.plate!.color))} /> : null}
      <Glyphs film={film} p={p} f={f} ink={colorOf(film, ink)} id={id} name={name} />
    </g>
  );
};

const MarkIn: FC<{ film: Film; m: Mark; f: number; ink: string; st: State; name: (c: string) => string }> = ({ film, m, f, ink, st, name }) => {
  const v = (k: "x" | "y" | "w" | "h" | "r" | "rot", d: number) => track(m.keys, k, d, f), b = m.on ? st.bands.find((q) => q.id === m.on) : undefined, side = m.side ?? "start";
  const p = b ? (side === "start" ? b.a : side === "end" ? b.b : b.mid) : 0, level = st.act.axis === "h";
  const x = v("x", m.x) + (level ? 0 : p), y = v("y", m.y) + (level ? p : 0), fill = colorOf(film, m.color ? name(m.color) : ink);
  if (m.kind === "disc") return <circle cx={x} cy={y} r={Math.max(0, v("r", m.r ?? 40))} fill={fill} />;
  const w = v("w", m.w ?? 100), h = v("h", m.h ?? 100), rot = v("rot", m.rot ?? 0);
  return <rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={m.r} fill={fill} transform={rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : undefined} />;
};

/** One act at one frame: fills, then words and marks cut by every region. */
const ActView: FC<{ film: Film; name: string; f: number; uid: string }> = ({ film, name, f, uid }) => {
  const st = solve(film, name, f), key = uid + name;
  const live = (q: Say | Mark) => f >= (q.in ?? 0) && f < (q.out ?? Infinity) && (q.act === "*" ? stands(film, q, name) : actFor(film, q) === name);
  const says = (film.says ?? []).filter(live).map((q) => place(film, q.act === "*" ? { ...q, act: name } : q, f)), marks = (film.marks ?? []).filter(live);
  const inside = (r: Region, on: string | undefined, below: boolean | undefined) => (on ? r.id === on : r.kind === "run" || (r.kind === "sheet" && !below));
  // what stands on the frame is drawn once for each ink, cut by all bands of that ink together: no seam inside a letter
  // with an ink of its own a word is drawn whole, there is nothing to cut
  const free = (ink: string | null, tag: string, map: (c: string) => string) => <>
    {marks.filter((m) => !m.on && !m.color === (ink !== null)).map((m, i) => <MarkIn key={"m" + i} film={film} m={m} f={f} ink={ink ?? ""} st={st} name={map} />)}
    {says.filter((p) => !(p.say.fill ?? p.say.on) && !(p.say.color || p.say.plate) === (ink !== null)).map((p, i) => <SayIn key={"s" + i} film={film} p={p} f={f} ink={p.say.color ? map(p.say.color) : ink ?? ""} id={`${tag}-${i}`} name={map} />)}
  </>;
  const words = (r: Region, tag: string, map: (c: string) => string) => <>
    {marks.filter((m) => inside(r, m.on, m.below)).map((m, i) => <MarkIn key={"m" + i} film={film} m={m} f={f} ink={map(r.ink)} st={st} name={map} />)}
    {says.filter((p) => inside(r, p.say.fill ?? p.say.on, p.say.below) && (r.kind === "run" || hits(p, r))).map((p, i) => <SayIn key={"s" + i} film={film} p={p} f={f} ink={map(p.say.color ?? r.ink)} id={`${tag}-${i}`} name={map} />)}
  </>;
  const flat = (tag: string, map: (c: string) => string) => <>
    {st.fills.map((q, i) => <g key={"f" + i}>{q.blend ? <><defs><linearGradient id={`${tag}-g${i}`} gradientUnits="userSpaceOnUse" x1={q.blend.p0[0]} y1={q.blend.p0[1]} x2={q.blend.p1[0]} y2={q.blend.p1[1]} spreadMethod="pad">{q.blend.colors.map((c, k, a) => <stop key={k} offset={k / Math.max(1, a.length - 1)} stopColor={c} />)}</linearGradient></defs><path d={q.path} fill={`url(#${tag}-g${i})`} /></> : <path d={q.path} fill={colorOf(film, map(q.color))} />}</g>)}
    {shared(st).map(({ ink, path }, i) => <g key={"k" + i}><clipPath id={`${tag}-k${i}`}><path d={path} /></clipPath><g clipPath={`url(#${tag}-k${i})`}>{free(map(ink), `${tag}-f${i}`, map)}</g></g>)}
    {free(null, `${tag}-w`, map)}
    {st.regions.filter((r) => r.kind !== "sheet").map((r, i) => <g key={"r" + i}><clipPath id={`${tag}-c${i}`}><path d={r.path} /></clipPath>{r.kind === "run" ? <path d={r.path} fill={colorOf(film, map(r.color))} /> : null}<g clipPath={`url(#${tag}-c${i})`}>{words(r, `${tag}-${i}`, map)}</g></g>)}
  </>;
  return <>
    {flat(key, (c) => c)}
    {st.regions.filter((r) => r.kind === "sheet").map((r, i) => <g key={"t" + i}><clipPath id={`${key}-t${i}`}><path d={r.path} /></clipPath><g clipPath={`url(#${key}-t${i})`}>
      {r.swap ? flat(`${key}-w${i}`, (c) => r.swap![c] ?? c) : <path d={r.path} fill={colorOf(film, r.color)} />}
      {r.swap ? null : words(r, `${key}-u${i}`, (c) => c)}
    </g></g>)}
  </>;
};
/** act "*": in every act that has the band the word belongs to */
const stands = (film: Film, q: Say | Mark, name: string) => { const id = (q as Say).fill ?? q.on; return !id || film.acts.find((a) => a.name === name)!.bands.some((b) => b.id === id); };
const shared = (st: State) => { const m = new Map<string, string>(); for (const r of st.regions) if (r.kind === "band" || r.kind === "under") m.set(r.ink, (m.get(r.ink) ?? "") + r.path); return [...m].map(([ink, path]) => ({ ink, path })); };
const hits = (p: PlacedSay, r: Region) => { const m = p.size * 1.3 + (p.plate ? Math.hypot(p.plate[2] - p.plate[0], p.plate[3] - p.plate[1]) : 0); return p.box[0] - m < r.box[2] && p.box[2] + m > r.box[0] && p.box[1] - m < r.box[3] && p.box[3] + m > r.box[1]; };

/** The whole film out of its data. Children lie on top, in frame pixels. */
export const Stripes: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const uid = "z" + useId().replace(/[^a-zA-Z0-9]/g, ""), now = showing(film, f), [lx, ly, z] = lensAt(film, f);
  let body: ReactNode;
  if (!now.blind) body = <ActView film={film} name={now.act} f={f} uid={uid} />;
  else {
    const b = now.blind, level = b.axis === "h", W = level ? FH : FW, step = W / b.n, dark = colorOf(film, b.gap ?? film.look.gap ?? Object.keys(film.look.colors)[0]!), tone = colorOf(film, film.look.gap ?? Object.keys(film.look.colors)[0]!), deep = film.look.shade ?? 0.2;
    body = <>
      <rect width={FW} height={FH} fill={dark} />
      <defs><g id={uid + "A"}><ActView film={film} name={now.act} f={f} uid={uid + "a"} /></g><g id={uid + "B"}><ActView film={film} name={now.back!} f={f} uid={uid + "b"} /></g>
        {Array.from({ length: b.n }, (_, i) => <clipPath key={i} id={`${uid}s${i}`}>{level ? <rect x={0} y={i * step} width={FW} height={step} /> : <rect x={i * step} y={0} width={step} height={FH} />}</clipPath>)}</defs>
      {Array.from({ length: b.n }, (_, i) => {
        const t = b.slats && !b.slats.includes(i) ? 0 : slatAt(b, i, f), a = clamp(t) * Math.PI, c = Math.abs(Math.cos(a)), m = (i + 0.5) * step;
        if (c < 0.004) return null;
        // slats touch a little before they lie flat, as real ones do, and end on whole pixels: no seam, no fringe of the other side
        const half = (step * Math.min(1, c * 1.03)) / 2, e0 = Math.round(m - half), e1 = Math.round(m + half), k = (e1 - e0) / step, o = e0 - i * step * k;
        if (e1 <= e0) return null;
        return <g key={i} transform={level ? `translate(0 ${o}) scale(1 ${k})` : `translate(${o} 0) scale(${k} 1)`}>
          <g clipPath={`url(#${uid}s${i})`}><use href={`#${uid}${t < 0.5 ? "A" : "B"}`} /><rect width={FW} height={FH} fill={tone} opacity={deep * Math.sin(a) * (t < 0.5 ? 1 : 0.7)} /></g>
        </g>;
      })}
    </>;
  }
  return (
    <AbsoluteFill>
      <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`} style={{ display: "block" }}>
        <g transform={z !== 1 || lx !== FW / 2 || ly !== FH / 2 ? `translate(${FW / 2} ${FH / 2}) scale(${z}) translate(${-lx} ${-ly})` : undefined}>{body}{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

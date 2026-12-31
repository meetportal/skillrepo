import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { CURVES, clamp, leave, mix, soft, tint } from "./ease";
import { Axis as AxisData, Bar, Counter, Dots as DotsData, Film, Line, Mark, Note, Say, SetLine, XY, alongOf, barAt, colorOf, erasedTo, drawnTo, groundAt, inkBox, lensAt, lifeOf, lineAt, lineOf, noteAt, scaleAt, setLines, spotOf, styleOf, tintAt, valueOf } from "./film";
import { layout, startX } from "./type";
export * from "./ease";
export * from "./film";
export * from "./type";

const n2 = (v: number) => v.toFixed(2);
export const pathOf = (p: XY[]) => (p.length ? "M" + p.map((q) => `${n2(q[0])} ${n2(q[1])}`).join("L") : "");
type P = { film: Film; f: number };

/** Ground and camera. Everything on it is in pixels, 1080 by 1920. */
export const Scene: FC<P & { children: ReactNode; fixed?: ReactNode }> = ({ film, f, children, fixed }) => {
  const [x, y, z] = lensAt(film, f);
  return (
    <AbsoluteFill style={{ backgroundColor: groundAt(film, f) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
        {fixed}
      </svg>
    </AbsoluteFill>
  );
};

/** Outline of the area under a line, for fills and for words that change colour on it. */
export const areaPath = (film: Film, f: number, name: string) => {
  const p = lineAt(film, f, name), l = lineOf(film, name); if (p.length < 2) return "";
  const y = l.floor === "frame" || l.floor === undefined ? 2400 : l.floor === "base" ? scaleAt(film, f).py(scaleAt(film, f).y[0]) : scaleAt(film, f).py(l.floor);
  return `${pathOf(p)}L${n2(p[p.length - 1]![0])} ${n2(y)}L${n2(p[0]![0])} ${n2(y)}Z`;
};
const barPath = (film: Film, f: number, name: string) => {
  const { box: [x, y, w, h], door } = barAt(film, f, name);
  if (door <= 0) return `M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}Z`;
  const a = door * 1.32, ww = w * Math.cos(a), d = Math.min(h * 0.16, w * 0.4) * Math.sin(a); // the leaf turns about its left edge, towards us
  return `M${n2(x)} ${n2(y)}L${n2(x + ww)} ${n2(y - d)}L${n2(x + ww)} ${n2(y + h + d)}L${n2(x)} ${n2(y + h)}Z`;
};

export const Areas: FC<P> = ({ film, f }) => <>{(film.lines ?? []).filter((l) => l.area).map((l) => <path key={l.name} d={areaPath(film, f, l.name)} fill={colorOf(film, l.area)} />)}</>;

const OneLine: FC<P & { l: Line }> = ({ film, f, l }) => {
  const w = l.width ?? 11, ink = tintAt(film, l, f), end = drawnTo(l, f), start = erasedTo(l, f);
  const gone = l.out === undefined ? 1 : 1 - leave(f, l.out, 8); if (end <= start || gone <= 0) return null;
  const head = !l.headOn ? 1 : Math.max(...l.headOn.map(([a, b]) => (a > 0 ? soft(f, a, 7) : 1) * (1 - leave(f, b - 5, 5))));
  const all = lineAt(film, f, l.name), tip = all[all.length - 1]!, base = { fill: "none", strokeWidth: w, strokeLinejoin: "round", strokeLinecap: l.dash ? "butt" : "round", strokeDasharray: l.dash ? `${l.dash} ${l.dash * 0.8}` : undefined } as const;
  const bright = l.recent === undefined ? null : (film.turns ?? []).some((t) => t.of === l.name && f >= t.at) ? all.slice(-Math.ceil((all.length * Math.min(l.recent, end - start)) / (end - start))) : lineAt(film, f, l.name, end - l.recent);
  return (
    <g opacity={gone}>
      {w > 0 ? <path d={pathOf(all)} {...base} stroke={bright ? colorOf(film, l.past, "quiet") : ink} /> : null}
      {w > 0 && bright && bright.length > 1 ? <path d={pathOf(bright)} {...base} stroke={ink} /> : null}
      {l.head && head > 0.02 ? <circle cx={tip[0]} cy={tip[1]} r={l.head * head} fill={ink} /> : null}
    </g>
  );
};
export const Lines: FC<P> = ({ film, f }) => <>{(film.lines ?? []).map((l) => <OneLine key={l.name} film={film} f={f} l={l} />)}</>;

const OneBar: FC<P & { b: Bar }> = ({ film, f, b }) => (barAt(film, f, b.name).seen ? <path d={barPath(film, f, b.name)} fill={tintAt(film, b, f, "quiet")} stroke={b.same && !(film.turns ?? []).some((t) => t.of === b.name && f >= t.at) ? tintAt(film, b, f, "quiet") : undefined} strokeWidth={1.2} /> : null);
export const Bars: FC<P & { over?: boolean }> = ({ film, f, over = false }) => <>{(film.bars ?? []).filter((b) => !!b.over === over).map((b) => <OneBar key={b.name} film={film} f={f} b={b} />)}</>;

export const Ranges: FC<P> = ({ film, f }) => {
  const s = scaleAt(film, f), id = useId().replace(/:/g, "");
  return <><clipPath id={id}><rect x={s.plot[0]} y={s.plot[1]} width={s.plot[2]} height={s.plot[3]} /></clipPath><g clipPath={`url(#${id})`}>{(film.ranges ?? []).map((r, i) => {
    const lo = { name: "", data: r.data.map((d): XY => [d[0], d[1]]), curve: r.curve ?? "smooth", draw: r.draw } as Line, hi = { ...lo, data: r.data.map((d): XY => [d[0], d[2]]) }, a = r.data[0]![0], b = drawnTo(lo, f), n = r.data.length * 16;
    if (b <= a || (r.in !== undefined && f < r.in)) return null;
    const xs = Array.from({ length: n + 1 }, (_, k) => mix(a, b, k / n)), open = r.in === undefined ? 1 : soft(f, r.in, 16);
    const at = (l: Line, x: number): XY => { const m = (valueOf(lo, x) + valueOf(hi, x)) / 2; return [s.px(x), s.py(mix(m, valueOf(l, x), open))]; };
    return <path key={i} d={pathOf([...xs.map((x) => at(hi, x)), ...xs.reverse().map((x) => at(lo, x))]) + "Z"} fill={tintAt(film, r, f, "quiet")} opacity={r.out === undefined ? 1 : 1 - leave(f, r.out, 8)} />;
  })}</g></>;
};

export const Dots: FC<P & { over?: boolean }> = ({ film, f, over = false }) => {
  const s = scaleAt(film, f);
  return <>{(film.dots ?? []).filter((d) => !!d.over === over).flatMap((d: DotsData, i) => {
    const pts: XY[] = d.on ? (d.xs ?? []).map((x) => [x, valueOf(lineOf(film, d.on!), x)]) : (d.data ?? []).map((q) => [q[0], q[1]]), c = tintAt(film, d, f, "accent"), gone = d.out === undefined ? 1 : 1 - leave(f, d.out, 7);
    return pts.map((q, k) => { const at = d.frames?.[k] ?? (d.in ?? -99) + k * (d.step ?? 3); let R = d.r ?? 16; for (const g of d.go ?? []) { const t = g.len === 0 ? (f >= g.at ? 1 : 0) : CURVES[g.curve ?? "glide"](f, g.at, g.len ?? 20); q = [mix(q[0], g.x ?? q[0], t), mix(q[1], g.y ?? q[1], t)]; R = mix(R, g.r ?? R, t); } const r = R * soft(f, at, 8) * gone; return r > 0.3 && f >= at ? <circle key={`${i}-${k}`} cx={s.px(q[0])} cy={s.py(q[1])} r={d.ring ? r - d.ring / 2 : r} fill={d.ring ? "none" : c} stroke={d.ring ? c : "none"} strokeWidth={d.ring} /> : null; });
  })}</>;
};

/** `part`: "back" the level rules and words, "front" the two axis lines. Bars stand between them. */
export const Axis: FC<P & { axis?: AxisData; part?: "back" | "front" }> = ({ film, f, axis = film.axis, part }) => {
  if (!axis) return null;
  const s = scaleAt(film, f), [x, y, w, h] = s.plot, c = colorOf(film, axis.color), sw = axis.width ?? 4, size = axis.size ?? 46, t = axis.in === undefined ? 1 : CURVES.glide(f, axis.in, 20), o = axis.out === undefined ? 1 : 1 - leave(f, axis.out, 8);
  if (t <= 0 || o <= 0) return null;
  const st = styleOf(film, { size, wght: axis.wght ?? 500 }), near = (v: number, a: number, b: number, free?: boolean) => (free ? 1 : clamp(1 - Math.max(a - v, v - b) / 40));
  const put = (word: string, px: number, py: number, align: "l" | "c" | "r", a: number, key: string) => { const l = layout(word, st), sx = startX(l, px, align); return a > 0 ? <g key={key} opacity={a}>{l.glyphs.map((g) => <path key={g.i} d={g.d} transform={`translate(${n2(sx + g.x)} ${n2(py)})`} fill={c} />)}</g> : null; };
  const show = (q?: XY) => (q ? soft(f, q[0], 10) * (1 - leave(f, q[1] - 6, 6)) : 1);
  const X = axis.x, Y = axis.y, yb = X?.side === "high" ? y : y + h, cap = layout("H", st).cap;
  return (
    <g opacity={o}>
      {part !== "back" && X && X.line !== false ? <path d={`M${x} ${yb}H${x + w * t}`} stroke={c} strokeWidth={sw} /> : null}
      {part !== "back" && Y && Y.line !== false && !Y.rules ? <path d={`M${x} ${y + h + (X ? sw / 2 : 0)}V${y + h - h * t}`} stroke={c} strokeWidth={sw} /> : null}
      {(part === "front" ? [] : X?.words ?? []).map(([v, word, life], k) => { const p = s.px(v), a = near(p, x, x + w, X!.free) * clamp(t * 3 - 1.4) * show(life), align = p < x + 60 ? "l" : p > x + w - 60 ? "r" : "c"; return a > 0 ? <g key={`x${k}`}><path d={`M${n2(p)} ${yb}v${X!.side === "high" ? -14 : 14}`} stroke={c} strokeWidth={sw} opacity={a} />{put(word, align === "c" ? p : align === "l" ? Math.max(p, x) : Math.min(p, x + w), X!.side === "high" ? yb - 30 : yb + 30 + cap, align, a, `w${k}`)}</g> : null; })}
      {(part === "front" ? [] : Y?.words ?? []).map(([v, word, life], k) => { const p = s.py(v), a = near(p, y, y + h, Y!.free) * clamp(t * 3 - 1.4) * show(life), high = Y!.side === "high"; return a > 0 ? <g key={`y${k}`}>{Y!.rules ? <path d={`M${Y!.from ?? x} ${n2(p)}H${Math.max(Y!.from ?? x, x + w * t)}`} stroke={c} strokeWidth={sw * 0.6} opacity={a * 0.45} /> : <path d={`M${high ? x + w : x} ${n2(p)}h${high ? -14 : 14}`} stroke={c} strokeWidth={sw} opacity={a} />}{put(word, high ? x + w - (Y!.rules ? 0 : 26) : x + (Y!.rules ? 0 : 26), Y!.rules ? p - 16 : p + cap / 2, high ? "r" : "l", a, `v${k}`)}</g> : null; })}
    </g>
  );
};

/** One set text. Every line stands in its own window, words rise into it. Fading is done in the fill: a see-through group over clip paths is drawn wrong now and then. */
export const Words: FC<P & { s: Say }> = ({ film, f, s }) => {
  const id = useId().replace(/:/g, ""); const life = lifeOf(s, f);
  const first = s.words ? Math.min(...s.words) : s.in; if ((first !== undefined && f < first) || life.out <= 0) return null;
  const body = (paint: (word: string) => string) => {
    if (s.along) return alongOf(film, f, s).map((q, k) => { const a = lifeOf({ in: s.in === undefined ? undefined : s.in + k * 0.7, how: "fade" }, f).in; return q.seen && a > 0 ? <path key={k} d={q.g.d} transform={`translate(${n2(q.x)} ${n2(q.y)}) rotate(${n2((q.r * 180) / Math.PI)}) translate(${n2(-q.g.adv / 2)} 0)`} fill={paint("")} fillOpacity={a * life.out} /> : null; });
    const p = spotOf(film, f, s); if (!p.seen) return null;
    let word = 0;
    const rows = setLines(film, s, p).map((r: SetLine, i) => {
      let before = " "; const chars = [...r.text];
      const parts: { w: number; name: string; glyphs: typeof r.line.glyphs }[] = [];
      for (const g of r.line.glyphs) { before = g.i === 0 ? " " : chars[g.i - 1]!; if (before === " ") { if (i || g.i) word++; let e = g.i; while (e < chars.length && chars[e] !== " ") e++; parts.push({ w: word, name: chars.slice(g.i, e).join(""), glyphs: [] }); } parts[parts.length - 1]!.glyphs.push(g); }
      const top = r.y + r.line.top - p.size * 0.06, high = r.line.bottom - r.line.top + p.size * 0.12, how = s.how ?? "rise";
      const wide = r.line.x1 - r.line.x0, wipe = how === "wipe" ? life.in : 1;
      return (
        <g key={i}>
          {how !== "fade" && how !== "cut" ? <clipPath id={`${id}${i}`}><rect x={r.x + r.line.x0 - p.size * 0.1} y={top} width={(wide + p.size * 0.2) * wipe} height={high} /></clipPath> : null}
          <g clipPath={how !== "fade" && how !== "cut" ? `url(#${id}${i})` : undefined}>
            {parts.map((q, k) => { const a = lifeOf({ ...s, in: s.in === undefined ? undefined : s.in + (how === "rise" && !s.words ? i * 3 : 0) }, f, q.w).in, dy = how === "rise" ? (1 - a) * high : how === "drop" ? -(1 - a) * high : 0; return a > 0 ? <g key={k}>{q.glyphs.map((g) => <path key={g.i} fillOpacity={(how === "fade" ? a : 1) * life.out} d={g.d} transform={`translate(${n2(r.x + g.x)} ${n2(r.y + dy)})`} fill={paint(q.name.replace(/[.,!?:;]+$/, ""))} />)}</g> : null; })}
          </g>
        </g>
      );
    });
    return <>{p.clip ? <clipPath id={`${id}b`}><rect x={p.clip[0]} y={p.clip[1]} width={p.clip[2]} height={p.clip[3]} /></clipPath> : null}<g clipPath={p.clip ? `url(#${id}b)` : undefined}><g transform={s.rot ? `rotate(${s.rot} ${n2(p.x)} ${n2(p.y)})` : undefined}>{rows}</g></g></>;
  };
  const c = tintAt(film, s, f), over = s.flip && ((film.lines ?? []).some((l) => l.name === s.flip!.by) ? areaPath(film, f, s.flip.by) : barAt(film, f, s.flip.by).seen ? barPath(film, f, s.flip.by) : "");
  const [ax, ay, bx, by] = over ? inkBox(film, f, s) : [0, 0, 0, 0];   // the shape is painted again only under the word itself
  return (
    <g>
      <g>{body((w) => (s.hi?.[w] ? colorOf(film, s.hi[w]) : c))}</g>
      {over ? <><clipPath id={`${id}g`}><rect x={ax - 3} y={ay - 3} width={bx - ax + 6} height={by - ay + 6} /></clipPath><clipPath id={`${id}f`}><path d={over} clipPath={`url(#${id}g)`} transform={`translate(0 ${s.flip!.skip ?? 0})`} /></clipPath><g clipPath={`url(#${id}f)`}><path d={over} fill={(film.lines ?? []).some((l) => l.name === s.flip!.by) ? colorOf(film, lineOf(film, s.flip!.by).area) : tintAt(film, (film.bars ?? []).find((b) => b.name === s.flip!.by)!, f, "quiet")} /><g>{body(() => colorOf(film, s.flip!.color))}</g></g></> : null}
    </g>
  );
};
export const Says: FC<P> = ({ film, f }) => <>{film.says.filter((s) => !s.fixed).map((s, i) => <Words key={i} film={film} f={f} s={s} />)}</>;

const OneNote: FC<P & { n: Note }> = ({ film, f, n }) => {
  const at = n.in ?? 0, t = n.in === undefined ? 1 : soft(f, at, 10), o = n.out === undefined ? 1 : 1 - leave(f, n.out - 6, 6); if (f < at || o <= 0) return null;
  const { a, b, say } = noteAt(film, f, n), c = colorOf(film, n.color);
  return <g><path strokeOpacity={o} d={`M${n2(a[0])} ${n2(a[1])}L${n2(mix(a[0], b[0], t))} ${n2(mix(a[1], b[1], t))}`} stroke={c} strokeWidth={4} /><Words film={film} f={f} s={say} /></g>;
};
export const Notes: FC<P> = ({ film, f }) => <>{(film.notes ?? []).map((n, i) => <OneNote key={i} film={film} f={f} n={n} />)}</>;

/** Words that roll upwards in a window, one after another. */
const OneCounter: FC<P & { c: Counter }> = ({ film, f, c }) => {
  const id = useId().replace(/:/g, ""), st = styleOf(film, c), l = c.values.map((v) => layout(v, st)), cap = l[0]!.cap, H = c.size * 1.24, o = c.out === undefined ? 1 : 1 - leave(f, c.out - 6, 6);
  const at = c.in ?? c.at[0]!; if (f < at || o <= 0) return null;
  const k = c.at.reduce((v, a, i) => (i ? v + CURVES.hand(f, a, c.len ?? 14) : v), 0), y0 = c.y - cap - (H - cap) / 2, xs = l.map((q) => startX(q, c.x, c.align ?? "c")), x0 = Math.min(...l.map((q, i) => xs[i]! + q.x0)) - 20, x1 = Math.max(...l.map((q, i) => xs[i]! + q.x1)) + 20;
  return <g><clipPath id={id}><rect x={x0} y={y0} width={x1 - x0} height={H} /></clipPath><g clipPath={`url(#${id})`}>{l.map((q, i) => (Math.abs(i - k) < 1 ? q.glyphs.map((g) => <path fillOpacity={o} key={`${i}-${g.i}`} d={g.d} transform={`translate(${n2(xs[i]! + g.x)} ${n2(c.y + (i - k) * H)})`} fill={colorOf(film, c.color)} />) : null))}</g></g>;
};
export const Counters: FC<P> = ({ film, f }) => <>{(film.counters ?? []).map((c, i) => <OneCounter key={i} film={film} f={f} c={c} />)}</>;

const OneMark: FC<P & { m: Mark }> = ({ film, f, m }) => {
  const s = scaleAt(film, f), t = m.in === undefined ? 1 : CURVES.glide(f, m.in, m.len ?? 16), o = m.out === undefined ? 1 : 1 - leave(f, m.out - 6, 6), c = colorOf(film, m.color, m.kind === "span" ? "quiet" : "ink"); if (t <= 0 || o <= 0) return null;
  const [px, py, pw, ph] = s.plot;
  return <g opacity={o}>{
    m.kind === "rule" ? <path d={`M${m.from[0]} ${m.from[1]}L${n2(mix(m.from[0], m.to[0], t))} ${n2(mix(m.from[1], m.to[1], t))}`} stroke={c} strokeWidth={m.width ?? 4} strokeDasharray={m.dash ? `${m.dash} ${m.dash}` : undefined} />
    : m.kind === "disc" ? <circle cx={m.x} cy={m.y} r={m.r * t} fill={c} />
    : m.kind === "ring" ? <circle cx={m.x} cy={m.y} r={m.r} fill="none" stroke={c} strokeWidth={m.width ?? 6} pathLength={100} strokeDasharray={`${100 * t} 200`} transform={`rotate(-90 ${m.x} ${m.y})`} />
    : m.kind === "box" ? <rect x={m.box[0]} y={m.box[1]} width={m.box[2] * t} height={m.box[3]} fill={c} />
    : m.kind === "span" ? <rect x={s.px(m.x[0])} y={m.full ? -400 : py + ph * (1 - t)} width={s.px(m.x[1]) - s.px(m.x[0])} height={m.full ? 2800 : ph * t} fill={c} />
    : <path d={`M${px} ${n2(s.py(m.y))}H${n2(px + pw * t)}`} stroke={c} strokeWidth={m.width ?? 4} strokeDasharray={m.dash ? `${m.dash} ${m.dash}` : undefined} />
  }</g>;
};
export const Marks: FC<P & { behind?: boolean }> = ({ film, f, behind = false }) => <>{(film.marks ?? []).filter((m) => (m.behind ?? m.kind === "span") === behind).map((m, i) => <OneMark key={i} film={film} f={f} m={m} />)}</>;

/** The whole chart, in the right order. Children stand between the chart and the words. */
export const Chart: FC<P & { children?: ReactNode; behind?: ReactNode }> = ({ film, f, children, behind }) => (
  <Scene film={film} f={f} fixed={film.says.filter((s) => s.fixed).map((s, i) => <Words key={i} film={film} f={f} s={s} />)}>
    {behind}
    <Marks film={film} f={f} behind />
    <Areas film={film} f={f} />
    <Ranges film={film} f={f} />
    <Axis film={film} f={f} part="back" />
    <Bars film={film} f={f} />
    <Axis film={film} f={f} part="front" />
    <Dots film={film} f={f} />
    <Lines film={film} f={f} />
    <Bars film={film} f={f} over />
    <Dots film={film} f={f} over />
    <Marks film={film} f={f} />
    {children}
    <Notes film={film} f={f} />
    <Says film={film} f={f} />
    <Counters film={film} f={f} />
  </Scene>
);
/** The quiet mix of two colours, for `past` and areas. */
export const between = tint;

import type { FC, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp, contrast, leave, lin, mix, settle, stroke, tint } from "./ease";
import { type FaceStyle, glyph, kern, measure, metrics } from "./face";
import { cameraAt, caretAt, flagAt, flagBox, flagStyle, lettersAt, notesAt, type NoteNow, pointerAt, rowsOf, selsAt, styleIn, toneOf, letterAt, sceneOf } from "./geometry";
import { compile, type Film, type Hour, type Mark } from "./model";
export * from "./ease";
export * from "./face";
export * from "./geometry";
export * from "./model";

/** A plain line of text as outlines, for your own additions. x is the left edge, "c" or "r"; y the baseline. */
export const Letters: FC<{ text: string; x: number; y: number; style: FaceStyle; fill: string; align?: "l" | "c" | "r"; o?: number }> = ({ text, x, y, style, fill, align = "l", o = 1 }) => {
  const m = measure(text, style), left = align === "l" ? x : align === "c" ? x - m.width / 2 : x - m.width;
  return <g fill={fill} opacity={o}>{[...text].map((ch, i) => (ch === " " ? null : <path key={i} d={glyph(ch, style).d} transform={`translate(${left + m.at[i]!} ${y})`} />))}</g>;
};
/** The writing mark: a bar with a small foot, as high as the letters. */
export const Caret: FC<{ x: number; y: number; size: number; color: string; o?: number }> = ({ x, y, size, color, o = 1 }) => {
  const w = Math.max(5, size * 0.052);
  return <rect x={x - w / 2 + size * 0.034} y={y - size * 0.79} width={w} height={size * 1.02} rx={w / 2} fill={color} opacity={o} />;
};
/** The hand: a leaf with its tip at x, y. It is pressed a little when it works. */
export const Pointer: FC<{ x: number; y: number; color: string; ground: string; o?: number; down?: number; s?: number }> = ({ x, y, color, ground, o = 1, down = 0, s = 1 }) =>
  <g transform={`translate(${x} ${y}) scale(${s * (1 - 0.1 * down)})`} opacity={o}><path d="M3 1L64 27Q69 30 64 33L40 41L31 66Q28 71 25 66L0 4Q-1 -1 3 1Z" fill={color} stroke={ground} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" /></g>;
/** A name on a small slab. `box` from flagBox, `t` 0 to 1 opens it from the caret, `foot` is the sharp corner. */
export const Flag: FC<{ box: [number, number, number, number]; text: string; style: FaceStyle; color: string; ink: string; t: number; foot?: "tl" | "tr" | "bl" | "br" }> = ({ box: [x0, y0, x1, y1], text, style, color, ink, t, foot }) => {
  if (t <= 0.01) return null;
  const c = metrics(style), fx = foot ? (foot[1] === "r" ? x1 : x0) : x0, fy = foot ? (foot[0] === "b" ? y1 : y0) : (y0 + y1) / 2;
  return <g transform={`translate(${fx} ${fy}) scale(${mix(0.7, 1, t)}) translate(${-fx} ${-fy})`} opacity={clamp(t * 1.6)}><path d={slab(x0, y0, x1 - x0, y1 - y0, style.size * 0.3, foot)} fill={color} /><Letters text={text} x={x0 + style.size * 0.4} y={(y0 + y1) / 2 + c.xh / 2 + style.size * 0.02} style={style} fill={ink} /></g>;
};
const slab = (x: number, y: number, w: number, h: number, r: number, sharp?: "tl" | "tr" | "bl" | "br") => {
  const q = (n: string) => (sharp === n ? r * 0.12 : r), [a, b, c, d] = [q("tl"), q("tr"), q("br"), q("bl")] as [number, number, number, number];
  return `M${x + a} ${y}H${x + w - b}Q${x + w} ${y} ${x + w} ${y + b}V${y + h - c}Q${x + w} ${y + h} ${x + w - c} ${y + h}H${x + d}Q${x} ${y + h} ${x} ${y + h - d}V${y + a}Q${x} ${y} ${x + a} ${y}Z`;
};
/** A comment: slab in the person's colour with a tail that points at the words. */
export const Note: FC<{ n: NoteNow; color: string; ink: string; caret?: boolean }> = ({ n, color, ink, caret }) => {
  const { x, y, w, h, tail, style: s } = n, up = !n.data.under, foot = up ? y + h : y, t = s.size * 0.3, dir = up ? 1 : -1, c = metrics(s);
  const last = n.lines[n.lines.length - 1]!, ly = (i: number) => y + n.pad[1] + s.size * (0.6 + 1.2 * i) + c.xh / 2;
  return <g transform={`translate(${tail} ${foot + t * dir}) scale(${mix(0.4, 1, n.grow)}) translate(${-tail} ${-(foot + t * dir)})`} opacity={n.o * clamp(n.grow * 2)}>
    <path d={slab(x, y, w, h, s.size * 0.42)} fill={color} /><path d={`M${tail - t} ${foot - dir}L${tail - t * 0.1} ${foot + t * dir}Q${tail} ${foot + t * 1.1 * dir} ${tail + t * 0.1} ${foot + t * dir}L${tail + t} ${foot - dir}Z`} fill={color} />
    {n.lines.map((l, i) => (l ? <Letters key={i} text={l} x={x + n.pad[0]} y={ly(i)} style={s} fill={ink} /> : null))}
    {caret ? <Caret x={x + n.pad[0] + (last ? measure(last, s).width : 0) + s.size * 0.05} y={ly(n.lines.length - 1)} size={s.size} color={ink} /> : null}
  </g>;
};
/** Highlighter, strike or cover over some letters, `t` 0 to 1 drawn. Follows the letters. */
export const Stroke: FC<{ film: Film; f: number; mark: Mark; kind: "strike" | "mark" | "blot" }> = ({ film, f, mark: m, kind }) => {
  const by = m.by ? film.cast[m.by]!.color : film.look.ink, one = letterAt(film, m.ids[0]!, f), gone = one ? toneOf(film, compile(film).marks, m.ids[0]!, compile(film).paras[sceneOf(film).spans[m.ids[0]!]![0]!.para]!.id, f).hide : 0;
  const o = (m.to === Infinity ? 1 : 1 - lin(f, m.to, m.to + 8)) * (1 - gone); if (o <= 0) return null;
  if (kind === "blot") {
    const words: number[][] = []; m.ids.forEach((id, i) => { if (compile(film).chars[id]!.ch === " ") return; const l = words[words.length - 1]; if (l && m.starts[i] === m.starts[i - 1] && m.ids[i - 1] === l[l.length - 1]) l.push(id); else words.push([id]); });
    const start = new Map(m.ids.map((id, i) => [id, m.starts[i]!]));
    return <g fill={film.look.ink} opacity={o}>{words.map((w, k) => { const t = settle(f, start.get(w[0]!)!, 9); return t <= 0 ? null : rowsOf(film, w, f).map((r, j) => { const h = r.size * 1.04, cx = r.size * 0.05; return <rect key={`${k}-${j}`} x={r.x0 - cx} y={r.y - r.size * 0.79} width={(r.x1 - r.x0 + cx * 2) * t} height={h} rx={r.size * 0.13} />; }); })}</g>;
  }
  const n = m.ids.length, t = lin(f, m.starts[0]!, m.starts[n - 1]! + 2), rows = t <= 0 ? [] : rowsOf(film, m.ids, f, Math.max(0.001, t));
  return <g opacity={o}>{rows.map((r, i) => kind === "strike"
    ? <rect key={i} x={r.x0 - r.size * 0.05} y={r.y - r.size * 0.27} width={r.x1 - r.x0 + r.size * 0.1 * t} height={Math.max(5, r.size * 0.058)} rx={r.size * 0.03} fill={by} />
    : <rect key={i} x={r.x0 - r.size * 0.07} y={r.y - r.size * 0.8} width={r.x1 - r.x0 + r.size * 0.14 * t} height={r.size * 1.05} rx={r.size * 0.07} fill={film.look.mark ?? tint(film.look.ground, by, 0.34)} />)}</g>;
};
export type Draw = { film: Film; f: number; z: number };
export type PageProps = { film: Film; f: number; under?: (q: Draw) => ReactNode; over?: (q: Draw) => ReactNode; hide?: (id: number, ch: string) => boolean; move?: (id: number) => { dx?: number; dy?: number; o?: number; fill?: string } | undefined };
/** The text and everybody who works on it, in the world of the text. */
export const Page: FC<PageProps> = ({ film, f, under, over, hide, move }) => {
  const play = compile(film), { look, cast } = film, cam = cameraAt(film, f), marks = play.marks, q = { film, f, z: cam.z }, letters = lettersAt(film, f), notes = notesAt(film, f), who = Object.keys(cast), small = 1 / Math.max(1, cam.z * 0.8);
  return <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
    {under?.(q)}
    {marks.map((m, i) => (m.kind === "mark" ? <Stroke key={i} film={film} f={f} mark={m} kind="mark" /> : null))}
    {selsAt(film, f).map((s, i) => { const c = cast[s.by]!.color; return <g key={i} opacity={s.o}>
      {s.rows.map((r, j) => <rect key={j} x={r.x0 - r.size * 0.03} y={r.y - r.size * 0.86} width={Math.max(0, r.x1 - r.x0 + r.size * 0.06)} height={r.size * 1.16} fill={look.sel ?? tint(look.ground, c, 0.3)} />)}
      {[s.rows[0], s.rows[s.rows.length - 1]].map((r, j) => (r ? <g key={`h${j}`} fill={c}><rect x={(j ? r.x1 + r.size * 0.03 : r.x0 - r.size * 0.03) - r.size * 0.02} y={r.y - r.size * 0.86} width={r.size * 0.04} height={r.size * 1.16} /><circle cx={j ? r.x1 + r.size * 0.03 : r.x0 - r.size * 0.03} cy={j ? r.y + r.size * 0.3 : r.y - r.size * 0.86} r={r.size * 0.075} /></g> : null))}
    </g>; })}
    {letters.map((l, i) => {
      if (hide?.(l.id, l.ch)) return null;
      const t = toneOf(film, marks, l.id, l.para, f), m = move?.(l.id); let fill = look.ink; if (t.tint) fill = tint(fill, t.tint, t.tintT); if (t.pale > 0) fill = tint(fill, look.pale, t.pale); if (t.hide > 0) fill = tint(fill, look.ground, t.hide); if (t.hide >= 0.99) return null;
      const o = l.o * (m?.o ?? 1); if (o <= 0.004) return null;
      return <path key={`${l.id}-${l.live ? 0 : i}`} d={l.glyph.d} fill={m?.fill ?? fill} opacity={o} transform={`translate(${l.x + (m?.dx ?? 0)} ${l.y + (m?.dy ?? 0)})${l.scale !== 1 ? ` scale(${l.scale})` : ""}`} />;
    })}
    {marks.map((m, i) => (m.kind === "strike" || m.kind === "blot" ? <Stroke key={i} film={film} f={f} mark={m} kind={m.kind} /> : null))}
    {notes.map((n) => { const p = cast[n.data.by]!, end = n.data.keys[n.data.keys.length - 1]!.f; return <Note key={n.data.id} n={n} color={p.color} ink={p.on ?? look.ground} caret={f < end + 14 && f < n.data.to} />; })}
    {over?.(q)}
    {who.map((w) => { if (cast[w]!.ghost) return null; const c = caretAt(film, w, f), p = cast[w]!, writing = notes.some((n) => n.data.by === w && f < n.data.keys[n.data.keys.length - 1]!.f + 14); if (!c || writing) return null; return <Caret key={w} x={c.x} y={c.y} size={c.size} color={p.color} o={c.o} />; })}
    {who.map((w) => {
      if (cast[w]!.ghost) return null;
      const p = cast[w]!, pt = pointerAt(film, w, f), c = caretAt(film, w, f), { t, side } = flagAt(film, w, f), st = flagStyle(film, cam.z), ink = p.on ?? look.ground;
      const writing = notes.some((n) => n.data.by === w && f < n.data.to), alone = !c || c.room < 0.5 || c.quiet || play.sels.some((v) => v.by === w && f >= v.from && f < v.to);
      const box = c && flagBox(film, w, c, cam.z, side), foot = c && box ? (side === "right" ? undefined : `${side.startsWith("over") ? "b" : "t"}${side.endsWith("left") ? "r" : "l"}` as "bl") : undefined;
      return <g key={w}>
        {box && t > 0 && !writing && !alone ? <Flag box={box} text={p.name} style={st} color={p.color} ink={ink} t={t * (1 - (pt?.o ?? 0) * 0.999)} foot={foot} /> : null}
        {pt ? <Pointer x={pt.x} y={pt.y} color={p.color} ground={look.ground} o={pt.o} down={pt.down} s={small * 1.15} /> : null}
        {pt && p.name && p.flag !== "never" && (!Array.isArray(p.flag) || p.flag.some(([a, b]) => f >= a && f <= b)) && pt.coming > 0.01 ? <Flag box={[pt.x + 46 * small, pt.y + 60 * small, pt.x + 46 * small + measure(p.name, st).width + st.size * 0.8, pt.y + 60 * small + st.size * 1.34]} text={p.name} style={st} color={p.color} ink={ink} t={pt.coming * pt.o} foot="tl" /> : null}
      </g>;
    })}
  </g>;
};
const dressed = new WeakMap<Film, Map<Hour, Film>>();
/** The same film in the colours of another hour. */
export const filmIn = (film: Film, h: Hour): Film => {
  let m = dressed.get(film); if (!m) dressed.set(film, (m = new Map()));
  let q = m.get(h);
  if (!q) m.set(h, (q = { ...film, hours: undefined, look: { ...film.look, ground: h.ground, ink: h.ink, pale: h.pale, mark: h.mark, sel: h.sel }, cast: Object.fromEntries(Object.entries(film.cast).map(([k, p]) => [k, { ...p, color: h.cast?.[k] ?? p.color }])) }));
  return q;
};
/** The part of the frame an hour has reached: x, y, width, height. */
export const hourAt = (h: Hour, f: number): [number, number, number, number] => {
  const t = stroke(f, h.at, h.at + (h.len ?? 34)), w = 1080 * t, k = 1920 * t;
  return h.from === "t" ? [0, 0, 1080, k] : h.from === "l" ? [0, 0, w, 1920] : h.from === "r" ? [1080 - w, 0, w, 1920] : [0, 1920 - k, 1080, k];
};
/** The whole film from its data. `front` is drawn in screen pixels over everything. */
export const LiveEdit: FC<Omit<PageProps, "f"> & { front?: (q: Draw) => ReactNode; ground?: string }> = ({ front, ground, ...p }) => {
  const f = useCurrentFrame(), hours = p.film.hours ?? [], full = hours.reduce((n, h, i) => (f >= h.at + (h.len ?? 34) ? i : n), -1), base = full < 0 ? p.film : filmIn(p.film, hours[full]!);
  return <AbsoluteFill style={{ backgroundColor: ground ?? base.look.ground }}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><Page {...p} film={base} f={f} />{hours.slice(full + 1).map((h, i) => { if (f < h.at) return null; const [x, y, w, k] = hourAt(h, f), id = `hour${i}`; return <g key={id}><clipPath id={id}><rect x={x} y={y} width={w} height={k} /></clipPath><g clipPath={`url(#${id})`}><rect width={1080} height={1920} fill={h.ground} /><Page {...p} film={filmIn(p.film, h)} f={f} /></g></g>; })}{front?.({ film: p.film, f, z: 1 })}</svg></AbsoluteFill>;
};
export { contrast, kern, leave };

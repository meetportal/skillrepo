import { Fragment, type FC, type ReactNode } from "react";
import { ease, lin, tint } from "./ease";
import { type Actor, blocksOf, cellsOf, type Dir, type Drawn, type Film, isOn, leftOf, PLATES, styleOf, viewAt, type Word, wordAt, wordOut, xfOf, actor, SPAN } from "./film";
import { block, disc, pathOf } from "./shape";
import { faceOf, line, widthOf } from "./type";

export * from "./ease"; export * from "./film"; export * from "./morph"; export * from "./shape"; export * from "./signs"; export * from "./type";

const colorOf = (film: Film, n: string): string => (n.startsWith("#") ? n : (film.look as unknown as Record<string, string>)[n] ?? film.look.ink);
/** The ground the signs are cut out of, at a frame. */
export const groundAt = (film: Film, f: number) => { let g = film.look.ground; for (const q of film.grounds ?? []) if (f >= q.at + (q.how && q.how !== "cut" ? (q.len ?? 14) / 2 : 0)) g = colorOf(film, q.color); return g; };
const inkAt = (film: Film, a: { ink?: string; do?: { at: number; len?: number; ink?: string }[] }, f: number, base: string) => { let c = colorOf(film, a.ink ?? base); for (const d of a.do ?? []) if (d.ink) c = tint(c, colorOf(film, d.ink), lin(f, d.at, d.len ?? 6)); return c; };
const Blocks: FC<{ q: Drawn[]; ink: string; film: Film; cut: string; halo?: number; slot?: Record<string, ReactNode> }> = ({ q, ink, film, cut, halo, slot }) => <>{q.map((b) => <Fragment key={b.key}>{slot?.[b.key]}<path d={pathOf(b.p, b.hole)} stroke={halo && b.ink !== "ground" ? cut : undefined} strokeWidth={2 * (halo ?? 0)} paintOrder="stroke" fill={b.ink === "ink" ? ink : b.ink === "ground" ? cut : colorOf(film, b.ink)} /></Fragment>)}</>;

const SignView: FC<{ film: Film; a: Actor; f: number; i: number }> = ({ film, a, f, i }) => {
  if (!isOn(a, f, i)) return null;
  const p = xfOf(film, a, f, i), b = blocksOf(a, f, i), pl = a.plate && PLATES[a.plate], id = `c-${a.id}-${i}`, g = groundAt(film, f);
  const plateInk = colorOf(film, a.plateInk ?? "ink"), ink = inkAt(film, a, f, pl ? "ground" : "ink"), cut = pl ? plateInk : g;
  const kids: Record<string, ReactNode> = {};
  if (i === 0) for (const c of film.signs) if (c.inside?.of === a.id) kids[c.inside.under] = <Fragment key={c.id}>{kids[c.inside.under]}<g transform={`scale(${32 / p.s}) rotate(${-p.rot}) translate(${-p.x} ${-p.y})`}><SignFull film={film} a={c} f={f} /></g></Fragment>;
  const W = pl ? pl.w : 16, H = pl ? pl.h : 16, k = pl ? pl.s : 1, sl = b.slide;
  const off = (d: Dir, t: number): [number, number] => (d === "left" ? [-2 * W * t, 0] : d === "right" ? [2 * W * t, 0] : d === "up" ? [0, -2 * H * t] : [0, 2 * H * t]);
  const one = (q: Drawn[], o: [number, number] = [0, 0], slot?: typeof kids) => <g transform={`translate(${o[0]} ${o[1]}) scale(${k})`}><Blocks q={q} ink={ink} film={film} cut={cut} halo={b.halo} slot={slot} /></g>;
  const flip = b.flip === undefined ? 1 : Math.max(0.02, Math.abs(b.flip));
  const plate = pl && pathOf((pl.r === 16 ? disc(0, 0, 16) : block(-W, -H, W, H, pl.r)).p);
  return <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${(p.s / 32) * flip} ${p.s / 32})`}>
    {plate ? <path d={plate} fill={plateInk} /> : null}
    {sl ? <><clipPath id={id}>{plate ? <path d={plate} /> : <rect x={-W} y={-H} width={2 * W} height={2 * H} />}</clipPath><g clipPath={`url(#${id})`}>{one(b.now, off(sl.dir, sl.t))}{one(b.next!, off(sl.dir, sl.t - 1))}</g></> : one(b.now, [0, 0], kids)}
  </g>;
};
const SignFull: FC<{ film: Film; a: Actor; f: number }> = ({ film, a, f }) => <>{Array.from({ length: cellsOf(a) }, (_, i) => <SignView key={i} film={film} a={a} f={f} i={i} />)}</>;

const shiftOf = (d: Dir, t: number, w: number, h: number): [number, number] => (d === "up" ? [0, h * t] : d === "down" ? [0, -h * t] : d === "left" ? [w * t, 0] : [-w * t, 0]);
/** in: "up" comes up from under its own line, "down" from above, "left" travels to the left, "right" to the right. */
const WordView: FC<{ film: Film; w: Word; f: number; n: number }> = ({ film, w, f, n }) => {
  const at = w.at ?? 0, out = wordOut(w), len = w.len ?? SPAN.word, how = w.in ?? "up";
  if (f < at || (out && f >= out.at + (out.how === "cut" ? 0 : out.len))) return null;
  const st = styleOf(film, w), q = wordAt(w, f), ink = inkAt(film, w, f, "ink"), { at: mul, face, cap } = faceOf(st);
  const up = cap * 1.32, down = 0.3, H = up + down, half = 0.05;
  const text = (say: string, o: [number, number], t: (i: number) => [number, number]) => { let i = 0; const x0 = leftOf(w, q.x, q.size, say, st) - q.x; return <g transform={`translate(${x0 + o[0] * q.size} ${o[1] * q.size})`}>{line(say, st).map((v, j) => { const s = t(i++); return <path key={j} d={v.d} transform={`translate(${(v.x + s[0]) * q.size} ${s[1] * q.size}) scale(${q.size / 1000})`} />; })}</g>; };
  void mul; void face;
  const wide = Math.max(widthOf(q.say, 1, st), q.next ? widthOf(q.next.say, 1, st) : 0), L = leftOf({ ...w }, 0, 1, q.say, st), L2 = q.next ? leftOf(w, 0, 1, q.next.say, st) : L;
  const inT = (i: number) => (how === "cut" ? (f >= (w.beats?.[i] ?? at) ? 1 : 0) : ease("soft", f, w.beats?.[i] ?? at + (w.by === "word" ? i * (w.gap ?? 4) : 0), len));
  const outT = out && out.how !== "cut" ? ease("leave", f, out.at, out.len) : 0, od = out?.how && out.how !== "cut" ? out.how : how === "cut" ? "up" : how;
  const id = `w-${n}`, moving = outT > 0 || q.next || f < at + len + 60;
  const body = <g transform={`translate(${q.x} ${q.y})${w.rot ? ` rotate(${w.rot})` : ""}`} fill={ink}>
    <clipPath id={id}><rect x={(Math.min(L, L2) - half) * q.size} y={-up * q.size} width={(wide + 2 * half) * q.size} height={H * q.size} /></clipPath>
    <g clipPath={moving ? `url(#${id})` : undefined}>
      {text(q.say, outT ? (shiftOf(od, -outT, wide + 0.1, H) as [number, number]) : q.next ? shiftOf(q.next.from === "down" ? "up" : q.next.from === "up" ? "down" : q.next.from === "left" ? "right" : "left", -q.next.t, wide + 0.1, H) : [0, 0], (i) => (how === "cut" ? [inT(i) ? 0 : 99, 0] : shiftOf(how, 1 - inT(i), wide + 0.1, H)))}
      {q.next ? text(q.next.say, shiftOf(q.next.from === "down" ? "up" : q.next.from === "up" ? "down" : q.next.from === "left" ? "right" : "left", 1 - q.next.t, wide + 0.1, H), () => [0, 0]) : null}
    </g></g>;
  if (!w.on) return body;
  const p = xfOf(film, actor(film, w.on), f);
  return <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.s / 32})`}>{body}</g>;
};
const Grounds: FC<{ film: Film; f: number }> = ({ film, f }) => <>{(film.grounds ?? []).map((g, i) => {
  if (f < g.at) return null;
  const c = colorOf(film, g.color), how = g.how ?? "cut", t = how === "cut" ? 1 : ease("hand", f, g.at, g.len ?? 14);
  if (how === "disc") { const [x, y] = g.from ?? [540, 820]; return <circle key={i} cx={x} cy={y} r={t * 2100} fill={c} />; }
  const s = how === "cut" ? [0, 0] : how === "up" ? [0, 1920 * (1 - t)] : how === "down" ? [0, -1920 * (1 - t)] : how === "left" ? [1080 * (1 - t), 0] : [-1080 * (1 - t), 0];
  return <rect key={i} x={s[0]} y={s[1]} width={1080} height={1920} fill={c} />;
})}</>;
/** The whole film. Children lie above it. */
export const SignFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const [x, y, z] = viewAt(film, f);
  return <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill={film.look.ground} /><Grounds film={film} f={f} />
    <g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>
      {film.signs.map((a) => (a.inside || a.over ? null : <SignFull key={a.id} film={film} a={a} f={f} />))}
      {film.words.map((w, i) => <WordView key={i} film={film} w={w} f={f} n={i} />)}
      {film.signs.map((a) => (a.over && !a.inside ? <SignFull key={a.id} film={film} a={a} f={f} /> : null))}
    </g>{children}
  </svg>;
};

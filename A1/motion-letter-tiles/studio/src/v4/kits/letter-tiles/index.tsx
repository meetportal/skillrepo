import { CSSProperties, FC, ReactNode } from "react";
import { ease } from "./ease";
import { letterPath, setLine } from "./faces";
import { cameraAt, fieldBox, Film, Line, linePlace, LookOf, State, states, stepOf, toScreen } from "./film";

export * from "./ease";
export * from "./faces";
export * from "./film";

const rgb = (h: string) => { const m = /^#([0-9a-f]{6})$/i.exec(h); if (!m) throw new Error(`colour "${h}" must look like #AABBCC`); const n = parseInt(m[1]!, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a: string, b: string, u: number) => { const p = rgb(a), q = rgb(b); return `#${p.map((v, i) => Math.round(v + (q[i]! - v) * u).toString(16).padStart(2, "0")).join("")}`; };
const lookOf = (film: Film, name: string): LookOf => {
  const l = film.look; if (name === "accent") return { tile: l.accent ?? l.ink, ink: l.accentInk ?? (l.tile === "none" ? l.ground : l.tile) };
  return l.looks?.[name] ?? { tile: l.tile, ink: l.ink };
};

/** One tile, `size` px, its middle at x, y. `ch` "_" is blank; `turn` 0 to 1 shows it on its way over. Only letters when `tile` is "none". */
export const Tile: FC<{ film: Film; ch: string; x: number; y: number; size: number; tile: string; ink: string; rot?: number; high?: number; turn?: number; axis?: "x" | "y" }> = ({ film, ch, x, y, size, tile, ink, rot = 0, high = 0, turn = 0, axis = "x" }) => {
  const k = size / stepOf(film), e = size - (film.look.gapPx ?? 7) * k, squash = turn ? Math.abs(Math.cos(Math.PI * turn)) : 1, none = tile === "none", cap = size * (film.look.letter ?? 0.56);
  const g = ch === "_" ? undefined : letterPath(film.look.face, ch, cap), big = 1 + 0.13 * high, dim = turn ? 0.16 * Math.sin(Math.PI * turn) : 0;
  const s: CSSProperties = { position: "absolute", left: x - e / 2, top: y - e / 2, width: e, height: e, transform: `rotate(${rot}deg) scale(${big * (axis === "y" ? Math.max(0.05, squash) : 1)}, ${big * (axis === "x" ? Math.max(0.05, squash) : 1)})` };
  return <div style={{ ...s, borderRadius: e * (film.look.radius ?? 0.085), background: none ? undefined : mix(tile, "#000000", dim), boxShadow: none ? undefined : `inset 0 ${-2.6 * k}px 0 ${mix(tile, "#000000", 0.13)}, inset 0 ${1.6 * k}px 0 ${mix(tile, "#FFFFFF", 0.3)}` }}>
    {g && <svg width={e} height={e} viewBox={`${-e / 2} ${-e / 2} ${e} ${e}`} style={{ position: "absolute", overflow: "visible", inset: 0 }}><path d={g.d} fill={ink} transform={`translate(${g.x} ${g.y}) scale(${g.k})`} /></svg>}
  </div>;
};

/** The tiles alone, all or some (`only` takes tile ids). */
export const Tiles: FC<{ film: Film; f: number; only?: string[] }> = ({ film, f, only }) => {
  const cam = cameraAt(film, f), before = cameraAt(film, f - 1), still = Math.abs(cam.zoom - before.zoom) + Math.abs(cam.c - before.c) + Math.abs(cam.r - before.r) + Math.abs(cam.y - before.y) < 1e-6;
  const size = stepOf(film) * cam.zoom, k = cam.zoom * stepOf(film) / 156, none = film.look.tile === "none", shade = film.look.shade ?? 1, dark = mix(film.look.ground, "#000000", 0.72);
  const list = states(film, f).filter((s) => s.shown && (!only || only.includes(s.id))).map((s) => { const [x, y] = toScreen(film, f, s.c, s.r), snap = still && !s.moving && !s.rot; return { s, x: snap ? Math.round(x) : x, y: snap ? Math.round(y) : y }; })
    .filter((q) => q.x > -size * 1.5 && q.x < 1080 + size * 1.5 && q.y > -size * 1.5 && q.y < 1920 + size * 1.5).sort((a, b) => a.s.h - b.s.h);
  const shadow = ({ s, x, y }: { s: State; x: number; y: number }) => {
    const e = size - (film.look.gapPx ?? 7) * k, h = Math.max(-0.1, s.h), sq = s.turn ? Math.max(0.05, Math.abs(Math.cos(Math.PI * s.turn))) : 1;
    const down = 1 + 0.13 * Math.min(0, s.h);   // a pressed tile gets smaller, its shadow with it
    return <div key={`s${s.id}`} style={{ position: "absolute", left: x - e / 2, top: y - e / 2, width: e, height: e, borderRadius: e * (film.look.radius ?? 0.085), transform: `rotate(${s.rot}deg) scale(${(s.axis === "y" ? sq : 1) * down}, ${(s.axis === "x" ? sq : 1) * down})`, opacity: shade,
      boxShadow: `0 ${(3 + 24 * h) * k}px ${(5 + 26 * h) * k}px ${(-1 - 3 * h) * k}px ${dark}${h > 0.02 ? "4d" : "59"}, 0 ${(7 + 30 * h) * k}px ${(18 + 30 * h) * k}px ${-3 * k}px ${dark}2e` }} />;
  };
  const face = ({ s, x, y }: { s: State; x: number; y: number }) => {
    const l = lookOf(film, s.look), o = s.tintFrom ? lookOf(film, s.tintFrom) : l, tile = l.tile === "none" || o.tile === "none" ? l.tile : mix(o.tile, l.tile, s.tint);
    return <Tile key={s.id} film={film} ch={s.ch} x={x} y={y} size={size} tile={none && s.look === "tile" ? "none" : tile} ink={mix(o.ink, l.ink, s.tint)} rot={s.rot} high={s.h} turn={s.turn} axis={s.axis} />;
  };
  const low = list.filter((q) => q.s.h <= 0.02), high = list.filter((q) => q.s.h > 0.02);
  return <>{!none && low.map(shadow)}{low.map(face)}{high.map((q) => <div key={q.s.id}>{!none && shadow(q)}{face(q)}</div>)}</>;
};

/** Words two texts share at the beginning and at the end: these stay when one becomes the other. */
const shared = (a: string, b: string) => {
  const p = a.split(" "), q = b.split(" "), n = Math.min(p.length, q.length); let h = 0, t = 0;
  while (h < n && p[h] === q[h]) h++;
  while (t < n - h && p[p.length - 1 - t] === q[q.length - 1 - t]) t++;
  const chars = (w: string[]) => w.join("").length;
  return { head: chars(p.slice(0, h)), oldTail: chars(p.slice(0, p.length - t)), newTail: chars(q.slice(0, q.length - t)) };
};
/** One plain line of text. `set` puts one letter after the other, `rise` brings it up from its base line, `cut` is there at once. With `becomes` only the words that differ are changed, the others stay or move up. */
export const PlainLine: FC<{ film: Film; line: Line; f: number }> = ({ film, line, f }) => {
  const out = line.out ?? film.frames + 99; if (f < line.at || f >= out + 7) return null;
  const steps = [{ at: line.at, text: line.text }, ...(line.becomes ?? [])], n0 = steps.filter((s) => s.at <= f).length - 1, now = steps[n0]!, was = n0 > 0 ? steps[n0 - 1] : undefined;
  const face = film.look.face, p = linePlace(film, { ...line, text: now.text }, f), { signs, k } = setLine(face, now.text, p.size), how = line.how ?? "set", n = signs.length, pace = Math.min(1, 14 / n);
  const fill = line.ink ?? film.look.text ?? film.look.ink, gone = Math.max(0, f - out + 1) / 7, up = how === "rise" ? (1 - ease("soft", (f - line.at + 1) / 11)) * p.size * 1.5 : 0, down = how === "rise" ? ease("fall", gone) * p.size * 1.5 : 0;
  const draw = (g: { d: string; x: number }, i: number | string, x: number) => <path key={i} d={g.d} transform={`translate(${x} 0) scale(${k})`} />;
  let body;
  if (was && f < now.at + 30) {
    const old = setLine(face, was.text, p.size).signs, c = shared(was.text, now.text), t = f - now.at, go = ease("glide", (t - 4) / 9), mid = c.newTail - c.head;
    body = [
      ...signs.slice(0, c.head).map((g, i) => draw(g, i, g.x)),
      ...old.slice(c.head, c.oldTail).map((g, i, all) => (i < all.length * (1 - t / 5) ? draw(g, `o${i}`, g.x) : null)),
      ...signs.slice(c.head, c.newTail).map((g, i) => (t >= 12 + i * Math.min(1, 10 / mid) ? draw(g, `m${i}`, g.x) : null)),
      ...signs.slice(c.newTail).map((g, i) => draw(g, `t${i}`, old[c.oldTail + i]!.x + (g.x - old[c.oldTail + i]!.x) * go)),
    ];
  } else body = signs.map((g, i) => how === "set" && ((n0 === 0 && f < line.at + i * pace) || i >= n * (1 - gone)) ? null : draw(g, i, g.x));
  return <svg style={{ position: "absolute", left: p.x - 20, top: p.y - p.size * 1.35, overflow: how === "rise" ? "hidden" : "visible" }} width={p.w + 40} height={p.size * 1.75}><g fill={fill} transform={`translate(20 ${p.size * 1.35 + up - down})`}>{how === "cut" && gone > 0 ? null : body}</g></svg>;
};

/** The whole film. Children lie above it. */
export const TilesFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) =>
  <div style={{ position: "absolute", inset: 0, background: film.look.ground, overflow: "hidden" }}>
    {film.fields?.map((g, i) => { const b = fieldBox(film, g, f), x0 = Math.max(-10, b[0]), y0 = Math.max(-10, b[1]), x1 = Math.min(1090, b[0] + b[2]), y1 = Math.min(1930, b[1] + b[3]); return x1 > x0 && y1 > y0 ? <div key={`g${i}`} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: g.color }} /> : null; })}
    {film.lines?.map((l, i) => <PlainLine key={i} film={film} line={l} f={f} />)}
    <Tiles film={film} f={f} />{children}
  </div>;

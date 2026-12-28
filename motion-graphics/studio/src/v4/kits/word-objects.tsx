/**
 * word-objects: words made from, and changed by, things.
 * All type is outlines on one 1080x1920 SVG plane, so a letter can be cut, swapped, bent or opened.
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import raw from "./word-objects.glyphs.json";

export const W = 1080, H = 1920, BEAT = 15;
export type Face = "grot" | "grotMid" | "grotWide" | "grotTight" | "serif" | "roman" | "bodoni" | "slab" | "pixel" | "cond" | "mono" | "brush";
type Glyph = { d: string; a: number; b: [number, number, number, number] };
type FaceData = { space: number; xh: number; cap: number; g: Record<string, Glyph>; k: Record<string, number> };
export const FACES = raw as unknown as Record<Face, FaceData>;

/* ---------- time ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 to 1. Most of the way in three frames, then a long quiet settle. */
export const soft = (f: number, at: number, n = 14) => (f <= at ? 0 : f >= at + n ? 1 : (1 - 0.71 ** (f - at)) / (1 - 0.71 ** n));
/** The same shape, slower. For cards, cameras and anything large. */
export const glide = (f: number, at: number, n = 22) => (f <= at ? 0 : f >= at + n ? 1 : (1 - 0.8 ** (f - at)) / (1 - 0.8 ** n));
/** 0 to 1, slow start and fast end. For things that go. */
export const leave = (f: number, at: number, n = 7) => clamp((f - at) / n) ** 3;
/** From rest to rest. */
export const move = (f: number, at: number, n: number) => { const t = clamp((f - at) / n); return t * t * t * (t * (t * 6 - 15) + 10); };
/** `soft` with one overshoot (0.05 = five percent) for things that have weight. Never for type. */
export const weigh = (f: number, at: number, n = 12, over = 0.05) => { const t = clamp((f - at) / n); return soft(f, at, n) + over * Math.sin(Math.PI * clamp((t - 0.3) / 0.7)) * (t > 0.3 ? 1 : 0); };
/** 0, down to 1 in 3 frames, back to 0 in 4: a press. */
export const press = (f: number, at: number, hold = 0) => clamp((f - at) / 3) * (1 - clamp((f - at - 3 - hold) / 4));

/** Something falls and lands on frame `land`: 1 above, 0 at rest, one low hop. Multiply by the height of the fall. */
export const drop = (f: number, land: number, n = 9, hop = 0.05) => (f <= land ? 1 - clamp((f - land + n) / n) ** 2 : f < land + 7 ? hop * Math.sin((Math.PI * (f - land)) / 7) : 0);

/* ---------- colour ---------- */
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i]!, clamp(t)))).join(",")})`; };

/* ---------- layout ---------- */
/** Pairs of the heavy grotesque that still touch when it is set tight, in 1/1000 em. Set by eye. */
const HOUSE: Record<string, number> = { rt: 26, st: 8, ta: 10, ar: 8, ra: 6, ff: 14, rf: 10, tt: 14, fr: 6, ry: 8, xt: 8, ct: 8, "f.": 6 };
export type Letter = { ch: string; i: number; x: number; y: number; k: number; face: Face; g: Glyph; a: number };
export type Word = { letters: Letter[]; box: { x0: number; y0: number; x1: number; y1: number }; w: number; h: number; size: number };
export type WordOpts = {
  size: number; face?: Face;
  /** one face per letter; letters are matched in height by `match` */
  faces?: Face[]; match?: "xh" | "cap";
  /** em, negative is tighter */ track?: number;
  /** extra space in em before letter i, set by eye */ kern?: Record<number, number>;
  /** replace letter i by a gap of this many em (an object goes there) */ gap?: Record<number, number>;
  /** size to this ink width instead */ fit?: number;
};
export const setWord = (text: string, o: WordOpts): Word => {
  const base = o.face ?? "grot", track = o.track ?? (base === "serif" || base === "roman" ? -0.01 : -0.024);
  const lay = (size: number): Word => {
    let pen = 0; const letters: Letter[] = []; const chars = [...text];
    chars.forEach((ch, i) => {
      const face = o.faces?.[i] ?? base, F = FACES[face];
      const k = (size / 1000) * (o.faces && face !== base ? FACES[base][o.match ?? "xh"] / F[o.match ?? "xh"] : 1);
      pen += (o.kern?.[i] ?? 0) * size;
      if (ch === " ") { pen += F.space * k * (base.startsWith("grot") ? 1.3 : 1) + track * size; return; }
      const g = F.g[ch]; if (!g) throw new Error(`no "${ch}" in ${face}`);
      const prev = chars[i - 1]; if (prev && (o.faces?.[i - 1] ?? base) === face) pen += ((F.k[prev + ch] ?? 0) + (face.startsWith("grot") ? HOUSE[prev + ch] ?? 0 : 0)) * k;
      const a = o.gap?.[i] !== undefined ? o.gap[i]! * size : g.a * k;
      letters.push({ ch, i, x: pen, y: 0, k, face, g, a });
      pen += a + track * size;
    });
    const xs = letters.map((l) => (o.gap?.[l.i] !== undefined ? [l.x, l.x + l.a] : [l.x + l.g.b[0] * l.k, l.x + l.g.b[2] * l.k]));
    const box = { x0: Math.min(...xs.map((x) => x[0]!)), x1: Math.max(...xs.map((x) => x[1]!)), y0: Math.min(...letters.map((l) => l.g.b[1] * l.k)), y1: Math.max(...letters.map((l) => l.g.b[3] * l.k)) };
    return { letters, box, w: box.x1 - box.x0, h: box.y1 - box.y0, size };
  };
  const w = lay(o.size);
  return o.fit ? lay((o.size * o.fit) / w.w) : w;
};
/** Pen origin that puts the ink (not the text box) where you want it. */
export const at = (w: Word, p: { cx?: number; left?: number; right?: number; base?: number; cy?: number }) => ({
  x: p.left !== undefined ? p.left - w.box.x0 : p.right !== undefined ? p.right - w.box.x1 : (p.cx ?? W / 2) - (w.box.x0 + w.box.x1) / 2,
  y: p.base ?? (p.cy ?? 800) - (w.box.y0 + w.box.y1) / 2,
});
/** Ink of one letter in frame coordinates. */
export const inkOf = (w: Word, i: number, o: { x: number; y: number }) => { const l = w.letters.find((q) => q.i === i)!; return { x0: o.x + l.x + l.g.b[0] * l.k, x1: o.x + l.x + l.g.b[2] * l.k, y0: o.y + l.g.b[1] * l.k, y1: o.y + l.g.b[3] * l.k }; };

/* ---------- drawing ---------- */
export type Pose = { x?: number; y?: number; r?: number; s?: number; sx?: number; sy?: number; o?: number; fill?: string; hide?: boolean; d?: string; /** turn point inside the letter: 0..1 of its ink box */ ox?: number; oy?: number };
export const Type: React.FC<{ word: Word; x: number; y: number; fill: string; pose?: (l: Letter, n: number) => Pose | void; blur?: [number, number] }> = ({ word, x, y, fill, pose, blur }) => {
  const id = React.useId().replace(/\W/g, "");
  const on = blur && (Math.abs(blur[0]) > 0.6 || Math.abs(blur[1]) > 0.6);
  return (
    <g transform={`translate(${x} ${y})`} filter={on ? `url(#${id})` : undefined}>
      {on ? <filter id={id} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={`${Math.abs(blur![0])} ${Math.abs(blur![1])}`} /></filter> : null}
      {word.letters.map((l, n) => {
        const p = pose?.(l, n) || {}; if (p.hide || p.o === 0) return null;
        const b = l.g.b, px = l.x + mix(b[0], b[2], p.ox ?? 0.5) * l.k, py = mix(b[1], b[3], p.oy ?? 0.5) * l.k;
        return <path key={l.i} d={p.d ?? l.g.d} fill={p.fill ?? fill} opacity={p.o}
          transform={`translate(${px + (p.x ?? 0)} ${py + (p.y ?? 0)}) rotate(${p.r ?? 0}) scale(${(p.s ?? 1) * (p.sx ?? 1)} ${(p.s ?? 1) * (p.sy ?? 1)}) translate(${l.x - px} ${-py}) scale(${l.k})`} />;
      })}
    </g>
  );
};
/** Letters come up from just below, one after another. */
export const rise = (f: number, from: number, step = 2, dist = 0.16) => (l: Letter, n: number): Pose => { const t = soft(f, from + n * step, 11); return { y: (1 - t) * dist * l.k * 1000, o: clamp((f - from - n * step) / 3) }; };
/** The whole word lands a little large and settles. */
export const settle = (f: number, from: number, big = 0.5) => 1 + big * (1 - soft(f, from, 12)) * (f >= from ? 1 : 0);

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>;
/** Cut holes into whatever is inside: `holes` is any black SVG shape in frame coordinates. For bites, notches, slits. */
export const Cut: React.FC<{ holes: React.ReactNode; children: React.ReactNode }> = ({ holes, children }) => { const id = React.useId().replace(/\W/g, ""); return <g mask={`url(#${id})`}><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect width={W} height={H} fill="#fff" />{holes}</mask>{children}</g>; };
/** Scale or turn a group round a point. */
export const About: React.FC<{ x: number; y: number; s?: number; r?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ x, y, s = 1, r = 0, dx = 0, dy = 0, children }) => <g transform={`translate(${x + dx} ${y + dy}) rotate(${r}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;
/** A prerendered object, placed by its centre. `w` is the width of the whole picture, shadow included. */
export const Obj: React.FC<{ src: string; cx: number; cy: number; w: number; ratio: number; r?: number; s?: number; o?: number; origin?: string; style?: React.CSSProperties }> = ({ src, cx, cy, w, ratio, r = 0, s = 1, o = 1, origin, style }) => (
  <Img src={staticFile(`word-objects/${src}`)} style={{ position: "absolute", left: cx - w / 2, top: cy - (w * ratio) / 2, width: w, height: w * ratio, transform: `rotate(${r}deg) scale(${s})`, transformOrigin: origin, opacity: o, ...style }} />
);

/* ---------- film ---------- */
export type CardData = { id: string; beats: number; ground: string; /** the words, as read */ say: string; /** frames inside the card at which something happens; picture, sound and check all read these */ on: Record<string, number>; /** something runs off the frame on purpose */ bleed?: boolean; /** one deliberately small card */ tiny?: boolean };
export type FilmData = { reel: string; colors: Record<string, string>; cards: CardData[] };
export type CardProps = { f: number; len: number };
export const timeline = (cards: CardData[]) => { let from = 0; return cards.map((c) => { const len = Math.round(c.beats * BEAT), r = { ...c, from, len }; from += len; return r; }); };
/** `E.card.event`: the frame inside a card at which something happens. Throws on a name that is not in film.json. */
export const eventsOf = (film: { cards: { id: string; on: object }[] }): Record<string, Record<string, number>> => { const strict = (o: any, w: string): any => new Proxy(o, { get: (t, k) => { if (typeof k === "string" && !(k in t)) throw new Error(`film.json has no ${w}${k}`); return t[k as string]; } }); return strict(Object.fromEntries(film.cards.map((c) => [c.id, strict(c.on, c.id + ".")])), ""); };
export const lengthOf = (cards: CardData[]) => cards.reduce((n, c) => n + Math.round(c.beats * BEAT), 0);
export const Film: React.FC<{ film: FilmData; views: Record<string, React.FC<CardProps>> }> = ({ film, views }) => {
  const frame = useCurrentFrame(); const all = timeline(film.cards);
  const c = all.find((q) => frame < q.from + q.len) ?? all[all.length - 1]!; const V = views[c.id];
  if (!V) throw new Error(`no view for card ${c.id}`);
  return <AbsoluteFill style={{ background: film.colors[c.ground], overflow: "hidden" }}><V key={c.from} f={frame - c.from} len={c.len} /></AbsoluteFill>;
};

/* ---------- desktop signs ---------- */
/** Text caret. Solid while typing, blinks at rest. */
export const Caret: React.FC<{ f: number; x: number; y0: number; y1: number; fill: string; w?: number; busyUntil?: number }> = ({ f, x, y0, y1, fill, w = 8, busyUntil = 0 }) => (f > busyUntil && Math.floor((f - busyUntil) / 15) % 2 === 1 ? null : <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill={fill} />);
/** Selection box with two handles that draws itself from the top left. */
export const Select: React.FC<{ f: number; at: number; x0: number; y0: number; x1: number; y1: number; color: string; n?: number }> = ({ f, at: t0, x0, y0, x1, y1, color, n = 8 }) => {
  if (f < t0) return null; const t = soft(f, t0, n), x = mix(x0, x1, t);
  return <g><rect x={x0} y={y0} width={x - x0} height={y1 - y0} fill={color} opacity={0.24} />{[[x0, y0], [x, y1]].map(([x_, y_], i) => <g key={i}><rect x={x_! - 3} y={y0} width={6} height={y1 - y0} fill={color} /><circle cx={x_} cy={y_} r={13} fill={color} /></g>)}</g>;
};
/** Mouse pointer; `x`,`y` is the tip. */
export const Cursor: React.FC<{ x: number; y: number; s?: number; down?: number; ink: string; edge: string }> = ({ x, y, s = 1, down = 0, ink, edge }) => <g transform={`translate(${x} ${y}) scale(${3 * s * (1 - 0.1 * down)})`}><path d="M0 0V26L6.2 20.4L10.3 30L15 28L10.9 18.6H19Z" fill={ink} stroke={edge} strokeWidth={2} strokeLinejoin="round" /></g>;

/* ---------- word objects ---------- */
/** Thin sound ring from a pressed bell. */
export const Ring: React.FC<{ f: number; at: number; x: number; y: number; r: number; color: string }> = ({ f, at: t0, x, y, r, color }) => { const t = glide(f, t0, 24); return f <= t0 || t >= 1 ? null : <circle cx={x} cy={y} r={r * (1 + 0.75 * t)} fill="none" stroke={color} strokeWidth={r * 0.05 * (1 - t)} />; };

/** Paper-blind type: the ground's own colour, seen only by its edges. `light` 0..1 is how low the light stands. */
export const Emboss: React.FC<{ word: Word; x: number; y: number; ground: string; light: number; depth?: number }> = ({ word, x, y, ground, light, depth = 7 }) => {
  const id = React.useId().replace(/\W/g, ""), d = depth * (0.35 + 0.65 * light);
  const draw = word.letters.map((l) => <path key={l.i} d={l.g.d} transform={`translate(${l.x} 0) scale(${l.k})`} />);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><filter id={`${id}s`} x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation={2 + 3 * light} /></filter><filter id={`${id}h`} x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation={1.4} /></filter></defs>
      <g transform={`translate(${d} ${d * 1.15})`} fill="#26382C" opacity={0.07 + 0.5 * light} filter={`url(#${id}s)`}>{draw}</g>
      <g transform={`translate(${-d * 0.6} ${-d * 0.7})`} fill="#FFFFFF" opacity={0.25 + 0.75 * light} filter={`url(#${id}h)`}>{draw}</g>
      <g fill={ground}>{draw}</g>
    </g>
  );
};

/** A letter d whose upright is a mailbox flag: an arm with a plate. `t` 0 lies on the bowl, 1 stands. */
export const FlagD: React.FC<{ letter: Letter; x: number; y: number; t: number; fill: string; flag: string; tall?: number; plate?: number }> = ({ letter, x, y, t, fill, flag, tall = 470, plate = 400 }) => {
  const id = React.useId().replace(/\W/g, ""), g = letter.g, cut = -FACES[letter.face].xh, x1 = g.b[2], arm = 104, x0 = x1 - arm;
  return (
    <g transform={`translate(${x + letter.x} ${y}) scale(${letter.k})`}>
      <clipPath id={id}><rect x={-50} y={cut} width={1200} height={1200} /></clipPath>
      <path d={g.d} fill={fill} clipPath={`url(#${id})`} />
      <g transform={`rotate(${-90 * (1 - t)} ${x0} ${cut})`}><path d={`M${x0} ${cut + 1}V${cut - tall}H${x0 + plate}V${cut - tall + 225}H${x1}V${cut + 1}Z`} fill={flag} /></g>
    </g>
  );
};

/** A door that opens inwards. `t` 0 shut, 1 wide open. Light falls out of the gap, away from the hinge. */
export const Door: React.FC<{ x: number; y0: number; y1: number; w: number; t: number; leaf: string; shade: string; light: string; hinge?: "left" | "right"; reach?: number; spread?: number }> = ({ x, y0, y1, w, t, leaf, shade, light, hinge = "right", reach = 900, spread = 0.62 }) => {
  const id = React.useId().replace(/\W/g, ""), a = (t * 78 * Math.PI) / 180, d = hinge === "left" ? 1 : -1, hx = d > 0 ? x : x + w, far = d > 0 ? x + w : x;
  const edge = hx + d * w * Math.cos(a), dip = (y1 - y0) * 0.07 * Math.sin(a), h = y1 - y0, th = d * w * 0.05 * Math.sin(a);
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1={y1} x2="0" y2={y1 + reach} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={light} stopOpacity={1} /><stop offset="0.45" stopColor={light} stopOpacity={0.82} /><stop offset="1" stopColor={light} stopOpacity={0} /></linearGradient></defs>
      {t > 0 ? <><polygon points={`${edge},${y1} ${far},${y1} ${far + d * reach * spread * t},${y1 + reach} ${edge - d * reach * 0.12 * t},${y1 + reach}`} fill={`url(#${id})`} /><rect x={x} y={y0} width={w} height={h} fill={light} /></> : null}
      <polygon points={`${hx},${y0} ${edge},${y0 + dip} ${edge},${y1 - dip} ${hx},${y1}`} fill={tint(leaf, shade, t * 0.7)} />
      {t > 0.02 ? <polygon points={`${edge},${y0 + dip} ${edge + th},${y0 + dip} ${edge + th},${y1 - dip} ${edge},${y1 - dip}`} fill={shade} /> : null}
    </g>
  );
};

/** Still, fine paper grain. */
export const Grain: React.FC<{ o?: number }> = ({ o = 0.05 }) => <AbsoluteFill style={{ opacity: o, mixBlendMode: "multiply", pointerEvents: "none" }}><Img src={staticFile("word-objects/grain.webp")} style={{ width: W, height: H }} /></AbsoluteFill>;

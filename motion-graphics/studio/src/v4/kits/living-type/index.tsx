import { createContext, FC, Fragment, ReactNode, useContext, useId, useLayoutEffect, useRef } from "react";
import { getInputProps } from "remotion";
import { clamp, glide, leave, lin, mix, soft } from "../gradient-flow/ease";
import type { Act } from "./acts";
import { Align, axisRange, BlockRow, flatten, Look, morphPath, packBlock, Per, Row, setRow, shapeOf, splitDot, startOf, stemOf } from "./letters";

export * from "../gradient-flow/ease";
export { Camera, Smear, Stage } from "../gradient-flow";
export * from "./letters";
export * from "./acts";
export * from "./parts";
export * from "./carry";
export * from "./moves";

export type WordProps = Omit<Look, "size"> & {
  /** not needed when `row` is given */
  size?: number;
  f: number;
  text: string;
  x: number;
  y: number;
  align?: Align;
  fill: string;
  /** axes, size or gap for single letters; the others make room */
  per?: Per;
  /** moves single letters after the word is set; nobody makes room */
  act?: (i: number, ch: string) => Act | undefined;
  /** another colour for single letters */
  ink?: (i: number, ch: string) => string | undefined;
  /** the dot of an i or j and the full stop as an actor: own colour, own move, o 0 hides it */
  dot?: (i: number, ch: string) => { fill?: string; dx?: number; dy?: number; o?: number } | undefined;
  /** letters that keep their place but are not drawn */
  hide?: number[];
  /** a row that is set already, from fitRow or setRow; then size and axes here are not used */
  row?: Row;
  /** set the row as if it said this (longer) text, so nothing moves when the rest arrives */
  as?: string;
  /** cut: whole words on their frames. type: letter after letter, solid. rise: letter after letter comes up solid from behind the baseline. word, letter: rise with a 4 frame fade, quiet lines only. fade: 4 frames.
   *  solid: full colour from the first frame: with `floor` and rise 1.2 letters come up from behind the baseline */
  in?: { at: number | number[]; kind?: "cut" | "type" | "rise" | "word" | "letter" | "fade"; step?: number; rise?: number; solid?: boolean };
  out?: { at: number; kind?: "cut" | "fade" | "up"; len?: number };
  /** hides everything under the baseline; a number is the distance of that edge below the baseline in px (descenders need 0.27 of the size) (round letters keep their overshoot), for ducking, sinking and rising letters; a number moves that edge */
  floor?: boolean | number;
  /** hides everything above the cap line */
  roof?: boolean;
  /** ink runs out of the letters by this many px on every side, past what the weight axis can do, until counters and gaps close; needs one `fill` */
  spread?: number;
  /** letters may touch here on purpose: the check does not complain */
  touch?: boolean;
  /** a picture, not a text to be read: the check does not ask for reading time or safe area */
  set?: boolean;
};

const Shift = createContext("");
/** Everything drawn inside belongs to one named scene; only for the report of the check. */
export const Scene: FC<{ name: string; children: ReactNode }> = ({ name, children }) => <Shift.Provider value={name}>{children}</Shift.Provider>;

/** In a probe render each word tells the check where its letters really are. */
const useProbe = (p: { f: number; text: string; fill: string; set?: boolean; touch?: boolean; letters: { ch: string; i: number; size: number; stem: number; key: string }[]; edge?: [number, number]; block?: string; loose?: number }) => {
  const ref = useRef<SVGGElement>(null), scene = useContext(Shift), on = Boolean((getInputProps() as { probe?: boolean }).probe);
  useLayoutEffect(() => {
    if (!on || !ref.current) return;
    const svg = ref.current.ownerSVGElement!, back = svg.getScreenCTM()!.inverse();
    const E = back.multiply((ref.current.parentNode as SVGGElement).getScreenCTM()!), edge = p.edge?.map((v) => Math.round((E.a * v + E.e) * 10) / 10);
    let o = 1;
    for (let e: Element | null = ref.current; e && e !== svg.parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    const seen = [...ref.current.querySelectorAll<SVGPathElement>("path[data-i]")].map((q) => {
      const m = back.multiply(q.getScreenCTM()!), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      const rings = flatten(q.getAttribute("d")!, 48).map((r) => r.map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] as [number, number]));
      // corners first: evenly spaced points miss the tip of a W
      const tips = [...q.getAttribute("d")!.matchAll(/[MLQC]([^MLQCZ]*)/g)].map((v) => { const n = v[1]!.trim().split(/[ ,]+/).map(Number), x = n[n.length - 2]!, y = n[n.length - 1]!; return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] as [number, number]; });
      const all = [...rings.flat(), ...tips], l = p.letters.find((v) => v.i === Number(q.dataset.i))!;
      return { l, k, rings, o: o * Number(getComputedStyle(q).opacity), b: [Math.min(...all.map((v) => v[0])), Math.min(...all.map((v) => v[1])), Math.max(...all.map((v) => v[0])), Math.max(...all.map((v) => v[1]))] };
    }).filter((q) => q.o > 0.02);
    if (!seen.length) return;
    const near = (A: [number, number][][], B: [number, number][][]) => { let m = Infinity; for (const a of A) for (const [x, y] of a) for (const b of B) for (const [u, v] of b) m = Math.min(m, (x - u) ** 2 + (y - v) ** 2); return Math.sqrt(m); };
    const stuck = seen.filter((q) => "ij!?".includes(q.l.ch) && q.rings.length > 1 && near([q.rings[0]!], q.rings.slice(1)) < Math.max(2, 0.012 * q.l.size * q.k)).map((q) => q.l.ch);
    const gaps = seen.slice(1).map((q, n) => {
      const a = seen[n]!;
      if (q.l.i !== a.l.i + 1) return null;
      if (q.b[0]! - a.b[2]! > 60) return Math.round(q.b[0]! - a.b[2]!);
      let best = Infinity;
      for (const r of a.rings) for (const [x, y] of r) for (const s of q.rings) for (const [u, v] of s) { const e = (x - u) ** 2 + (y - v) ** 2; if (e < best) best = e; }
      const inside = (x: number, y: number, rs: [number, number][][]) => { let n = 0; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[i]!, [bx, by] = r[j]!; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) n++; } return n % 2 === 1; };
      const hit = q.rings.some((r) => r.some(([x, y]) => inside(x, y, a.rings))) || a.rings.some((r) => r.some(([x, y]) => inside(x, y, q.rings)));
      return Math.round((hit ? -1 : 1) * Math.sqrt(best) * 10) / 10;
    });
    console.log("LT " + JSON.stringify({ f: p.f, text: p.text, scene, fill: p.fill, set: p.set, touch: p.touch, edge: p.edge && edge, block: p.block, loose: p.loose, stuck: stuck.length ? stuck : undefined, gaps, g: seen.map((q) => [q.l.ch, ...q.b.map((v) => Math.round(v * 10) / 10), Math.round(q.l.size * q.k), Math.round(q.l.stem * q.k * 10) / 10, Math.round(q.o * 100) / 100, q.l.i]) }));
  });
  return ref;
};

/** One word or line. Everything a letter does goes through `per` (redrawn, neighbours give way) or `act` (moved, neighbours stay). */
export const Word: FC<WordProps & { block?: string; edge?: [number, number]; loose?: number }> = (p) => {
  const { f, text, x, y } = p, id = useId();
  if (!p.row && !p.size) throw new Error(`Word "${text}" needs a size or a row`);
  const row = p.row ?? setRow(p.as ?? text, p as Look, p.per);
  const left = startOf(row, x, p.align ?? "c");
  const n = [...text].length;
  const ref = useProbe({ f, text, fill: p.fill, set: p.set, touch: p.touch, block: p.block, edge: p.edge, loose: p.loose ?? row.loose, letters: row.glyphs.map((g) => ({ ch: g.ch, i: g.i, size: g.look.size, stem: (getInputProps() as { probe?: boolean }).probe ? stemOf(g.look) : 0, key: "" })) });
  const outT = p.out ? (p.out.kind === "cut" || !p.out.kind ? (f >= p.out.at ? 1 : 0) : leave(f, p.out.at, p.out.len ?? 7)) : 0;
  if (outT >= 1) return null;
  const chars = [...text], wordNo = (i: number) => chars.slice(0, i).filter((c) => c === " ").length;
  const kind = p.in?.kind ?? "cut";
  const letters = kind === "letter" || kind === "type" || kind === "rise";
  const last = !p.in ? 0 : Array.isArray(p.in.at) ? Math.max(...p.in.at) : p.in.at + n * (p.in.step ?? 1.5), rising = kind === "rise" && f < last + 13;
  const clip = rising || (p.floor !== undefined && p.floor !== false), low = typeof p.floor === "number" ? p.floor : rising && !p.floor ? row.size * 0.27 : row.size * 0.016;
  const body = row.glyphs.map((g) => {
    if (g.i >= n || p.hide?.includes(g.i)) return null;
    let o = 1, dy = 0;
    if (p.in) {
      const w = wordNo(g.i), step = p.in.step ?? (letters ? 1.5 : 3);
      const at = (Array.isArray(p.in.at) ? p.in.at[Math.min(letters ? g.i : w, p.in.at.length - 1)]! : p.in.at + (letters ? g.i * step : kind === "word" ? w * step : 0));
      if (f < at) return null;
      if (kind !== "cut" && kind !== "type" && kind !== "rise" && !p.in.solid) o = lin(f, at - 1, at + 4);
      if (kind === "word" || kind === "letter" || kind === "rise") dy = (1 - soft(f, at, 12)) * (p.in.rise ?? (kind === "rise" ? 1.15 : 0.3)) * row.size;
    }
    const m = p.act?.(g.i, g.ch) ?? {}, a = o * (m.o ?? 1);
    if (a <= 0.004) return null;
    const px = mix(g.x0, g.x1, m.px ?? 0.5), py = mix(0, g.y0, m.py ?? 0);
    const pin = `translate(${px + (m.dx ?? 0)} ${py + dy + (m.dy ?? 0)}) rotate(${m.rot ?? 0}) scale(${m.s ?? 1}) translate(${g.x - px} ${-py})`, fill = p.ink?.(g.i, g.ch);
    const dot = "ij.!?:".includes(g.ch) ? p.dot?.(g.i, g.ch) : undefined;
    if (dot) {
      const part = splitDot(g.ch, g.d);
      return (
        <g key={g.i} opacity={a} transform={pin}>
          {part.rest && <path data-i={g.i} d={part.rest} fill={fill} />}
          {(dot.o ?? 1) > 0.004 && <path data-i={part.rest ? undefined : g.i} d={part.dot} fill={dot.fill ?? fill} opacity={dot.o ?? 1} transform={`translate(${dot.dx ?? 0} ${dot.dy ?? 0})`} />}
        </g>
      );
    }
    return <path key={g.i} data-i={g.i} d={g.d} fill={fill} opacity={a} transform={pin} />;
  });
  return (
    <g ref={ref} transform={`translate(${left} ${y - (p.out?.kind === "up" ? outT * row.size * 0.5 : 0)})`} fill={p.fill} {...(p.spread ? { stroke: p.fill, strokeWidth: 2 * p.spread, strokeLinejoin: "round" as const } : {})} opacity={1 - outT}>
      {(clip || p.roof) && <clipPath id={id}><rect x={-4000} y={p.roof ? -row.cap * 1.02 : -6000} width={9000} height={(p.roof ? row.cap * 1.02 : 6000) + (clip ? low : 4000)} /></clipPath>}
      <g clipPath={clip || p.roof ? `url(#${id})` : undefined}>{body}</g>
    </g>
  );
};

/** A full stop on its own, centred on x, y: for stops that travel. Same look as the word it comes from. */
export const Stop: FC<{ x: number; y: number; look: Look; fill: string; /** radius in px, as dotOf gives it; without it the size of the look counts */ r?: number; s?: number; rot?: number }> = ({ x, y, look, fill, r, s = 1, rot = 0 }) => {
  const g = shapeOf(".", look), k = r ? (2 * r) / Math.min(g.x1 - g.x0, g.y1 - g.y0) : s;
  return <path d={g.d} fill={fill} transform={`translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(${-(g.x0 + g.x1) / 2} ${-(g.y0 + g.y1) / 2})`} />;
};

/** Several rows with shared outer edges, from packBlock. Capitals only. `name` keeps the report readable. */
export const Block: FC<{ f: number; rows: BlockRow[]; box: { x: number; y: number; w: number; h: number }; look: Omit<Look, "size">; fill: string; gap?: number; stem?: number; act?: (row: number, i: number, ch: string) => Act | undefined; ink?: (row: number, i: number, ch: string) => string | undefined; name?: string; set?: boolean; spread?: number; touch?: boolean }> = (p) => (
  <>
    {packBlock(p.rows, p.box, p.look, { gap: p.gap, stem: p.stem }).map((r) => (
      <Word key={r.n} f={p.f} text={r.text} row={r.row} size={r.look.size} face={p.look.face} x={r.x} y={r.y} align="l" fill={r.fill ?? p.fill} act={p.act && ((i, ch) => p.act!(r.n, i, ch))} ink={p.ink && ((i, ch) => p.ink!(r.n, i, ch))} block={p.name ?? "block"} edge={p.act || p.touch ? undefined : [p.box.x, p.box.x + p.box.w]} loose={r.ok ? undefined : Math.round(((r.look.track ?? 0) - (p.look.track ?? 0)) * 1000) / 1000} set={p.set} spread={p.spread} touch={p.touch} />
    ))}
  </>
);

/** One letter flows into another. Both stand with their feet on y and their middle on x. `via: "stop"` shrinks to a full stop half way, which is cleaner between letters that share nothing. */
export const Morph: FC<{ f: number; from: string; to: string; t: number; x: number; y: number; a: Look; b?: Look; fill: string; via?: "stop"; rot?: number }> = ({ f, from, to, t, x, y, a, b = a, fill, via, rot = 0 }) => {
  const mid = (ch: string, l: Look) => { const r = setRow(ch, l); const g = r.glyphs[0]!; return { d: shiftPath(g.d, -(g.x0 + g.x1) / 2 + g.x), l }; };
  const A = mid(from, a), B = mid(to, b), S = via ? mid(".", { ...a, wght: 800 }) : null;
  const d = !S ? morphPath(A.d, B.d, t) : t < 0.5 ? morphPath(A.d, S.d, clamp(t * 2)) : morphPath(S.d, B.d, clamp(t * 2 - 1));
  const near = t < 0.5 ? from : to, l = t < 0.5 ? a : b;
  const ref = useProbe({ f, text: near, fill, set: true, letters: [{ ch: near, i: 0, size: l.size, stem: 0, key: "" }] });
  return <g ref={ref} transform={`translate(${x} ${y})`} fill={fill}><path data-i={0} d={d} transform={`rotate(${rot * Math.sin(Math.PI * clamp(t))})`} /></g>;
};
const shiftPath = (d: string, dx: number) => d.replace(/([MLQC])([^MLQCZ]*)/g, (_, op: string, v: string) => op + v.trim().split(/[ ,]+/).map((q, i) => (i % 2 ? q : (Number(q) + dx).toFixed(2))).join(" "));

/** The hole of a letter (o, d, e ...) as a loose shape in the frame, for a counter that lives on when its letter is gone. */
export const counterOf = (row: Row, i: number, x: number, y: number, align: Align = "c") => {
  const g = row.glyphs.find((q) => q.i === i)!, rings = g.d.split("Z").filter(Boolean).map((q) => q + "Z");
  const box = (q: string) => { const v = flatten(q, 48)[0]!, xs = v.map((n) => n[0]), ys = v.map((n) => n[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const all = rings.map((d) => ({ d, b: box(d) })).sort((a, b) => (b.b.x1 - b.b.x0) * (b.b.y1 - b.b.y0) - (a.b.x1 - a.b.x0) * (a.b.y1 - a.b.y0));
  const h = all[1];
  if (!h) throw new Error(`counterOf: "${g.ch}" has no counter`);
  const dx = startOf(row, x, align) + g.x;
  return { d: h.d, dx, dy: y, cx: dx + (h.b.x0 + h.b.x1) / 2, cy: y + (h.b.y0 + h.b.y1) / 2 };
};

/** Flat ground. Changes on the frame, no fade. */
export const Ground: FC<{ f: number; cuts: [number, string][] }> = ({ f, cuts }) => <div style={{ position: "absolute", inset: 0, background: cuts.filter(([at]) => f >= at).pop()?.[1] ?? cuts[0]![1] }} />;
/** A full stop, the hole of an o, any point grows until it is the next ground. Children stand on the new ground and are seen only through it. */
export const Flood: FC<{ f: number; at: number; x: number; y: number; r: number; color: string; len?: number; square?: boolean; children?: ReactNode }> = ({ f, at, x, y, r, color, len = 16, square, children }) => {
  const id = useId();
  const probe = Boolean((getInputProps() as { probe?: boolean }).probe) && f >= at;
  useLayoutEffect(() => { if (probe) console.log("LT " + JSON.stringify({ f, flood: true, scene: "", text: "", g: [["", x, y, x, y, 0, 0, 1, 0]] })); });
  if (f < at) return null;
  const far = Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y)) + 20, R = r + (far - r) * Math.pow(lin(f, at, at + len), 2.4);
  const shape = square ? <rect x={x - R} y={y - R} width={2 * R} height={2 * R} /> : <circle cx={x} cy={y} r={R} />;
  return (
    <Fragment>
      <clipPath id={id}>{shape}</clipPath>
      <g fill={color}>{shape}</g>
      <g clipPath={`url(#${id})`}>{children}</g>
    </Fragment>
  );
};
/** The view goes in to a point (or out of it): put the string on a g. s runs from `from` to `to` with an even feeling of speed. */
export const zoomTo = (t: number, x: number, y: number, from = 1, to = 1, X = x, Y = y) => {
  const s = from * Math.pow(to / from, t);
  return `translate(${mix(x, X, t)} ${mix(y, Y, t)}) scale(${s}) translate(${-x} ${-y})`;
};
export { axisRange, glide, shapeOf };

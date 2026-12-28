import { FC, ReactNode, useId, useMemo } from "react";
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import { clamp, hand, lin, mix, press, soft } from "./ease";
import { layout, startX, Style, Type } from "./type";

export * from "./ease";
export * from "./type";
export * from "./field";

/** The whole frame as one drawing. Put `Field` under it. */
export const Stage: FC<{ children: ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/** One continuous space. x, y is the world point in the middle of the frame, s the zoom. Fast moves blur along their own direction. */
export const Camera: FC<{ f: number; at: (f: number) => number[]; children: ReactNode; blur?: number }> = ({ f, at, children, blur = 0.2 }) => {
  const [x = 540, y = 960, s = 1] = at(f);
  const [x0 = 540, y0 = 960] = at(f - 1);
  const vx = Math.abs(x - x0) * s * blur, vy = Math.abs(y - y0) * s * blur;
  return <Smear x={vx} y={vy}><g transform={`translate(540 960) scale(${s}) translate(${-x} ${-y})`}>{children}</g></Smear>;
};

/** Motion blur along x and y, in pixels. Draws nothing extra when still. */
export const Smear: FC<{ x: number; y?: number; children: ReactNode }> = ({ x, y = 0, children }) => {
  const id = useId();
  const on = x > 1.2 || y > 1.2;
  return (
    <>
      {on && <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320}><feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} /></filter>}
      <g filter={on ? `url(#${id})` : undefined}>{children}</g>
    </>
  );
};

export type Step = { at: number; x: number; y: number; len?: number; arc?: number };
/** Where the pointer is. `at` is when it arrives; it leaves `len` frames earlier and swings by `arc` pixels off the straight line. */
export const pointer = (f: number, steps: Step[]) => {
  let p = { x: steps[0]!.x, y: steps[0]!.y };
  for (let i = 1; i < steps.length; i++) {
    const s = steps[i]!, len = s.len ?? 16;
    if (f <= s.at - len) break;
    const t = hand(f, s.at - len, s.at);
    const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1;
    const b = Math.sin(Math.PI * t) * (s.arc ?? 0);
    p = { x: p.x + dx * t - (dy / d) * b, y: p.y + dy * t + (dx / d) * b };
  }
  return p;
};
/** The hand of the film: arrow with its tip on x, y. Clicks press it down for three frames; hold [from, to] keeps it down during a drag. */
export const Cursor: FC<{ f: number; x: number; y: number; clicks?: number[]; hold?: [number, number]; ink: string; fill?: string; size?: number; o?: number }> = ({ f, x, y, clicks = [], hold, ink, fill = "#FFFFFF", size = 92, o = 1 }) => {
  const s = (size / 100) * (hold ? 1 - 0.1 * lin(f, hold[0] - 3, hold[0]) * (1 - lin(f, hold[1], hold[1] + 4)) : 1) * clicks.reduce((m, c) => m * press(f, c, 0.14), 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M4 7 L4 88 L25 69 L39 101 L55 94 L41 63 L69 62 Z" fill="#000" opacity={0.2} transform="translate(3 6)" />
      <path d="M0 0 L0 84 L21.5 65 L35.5 97.5 L52 90.5 L38 58.5 L66 57.5 Z" fill={fill} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
/** One ring that opens on a click and is gone after nine frames. */
export const Ripple: FC<{ f: number; at: number; x: number; y: number; r?: number; color: string }> = ({ f, at, x, y, r = 170, color }) => {
  if (f < at || f > at + 10) return null;
  const t = soft(f, at, 10);
  return <circle cx={x} cy={y} r={r * (0.1 + 0.9 * t)} fill="none" stroke={color} strokeWidth={10 * (1 - lin(f, at, at + 10))} opacity={0.85 * (1 - lin(f, at + 3, at + 10))} />;
};

export type Box = { x0: number; y0: number; x1: number; y1: number };
/** The box around a line of type, from its ink, with even air. */
export const boxOf = (text: string, s: Style, x: number, y: number, pad = 34, align: "c" | "l" | "r" = "c"): Box => {
  const l = layout(text, s), left = startX(l, x, align);
  return { x0: left + l.x0 - pad, x1: left + l.x1 + pad, y0: y - l.cap - pad, y1: y + Math.max(0, l.bottom) * 0.9 + pad };
};
export const mixBox = (a: Box, b: Box, t: number): Box => ({ x0: mix(a.x0, b.x0, t), y0: mix(a.y0, b.y0, t), x1: mix(a.x1, b.x1, t), y1: mix(a.y1, b.y1, t) });

/** Selection box with handles. `sag` bends the long edges, `handles` grows them from nothing. */
export const Select: FC<{ box: Box; color: string; fill?: string; handles?: number; sag?: number; o?: number; w?: number }> = ({ box: b, color, fill = "none", handles = 1, sag = 0, o = 1, w = 4 }) => {
  const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, h = 11 * handles;
  const pts = [[b.x0, b.y0], [mx, b.y0 + sag], [b.x1, b.y0], [b.x1, my], [b.x1, b.y1], [mx, b.y1 + sag], [b.x0, b.y1], [b.x0, my]] as const;
  return (
    <g opacity={o}>
      <path d={`M${b.x0} ${b.y0} Q${mx} ${b.y0 + 2 * sag} ${b.x1} ${b.y0} L${b.x1} ${b.y1} Q${mx} ${b.y1 + 2 * sag} ${b.x0} ${b.y1} Z`} fill={fill} stroke={color} strokeWidth={w} />
      {h > 0.5 && pts.map(([x, y], i) => <rect key={i} x={x - h} y={y - h} width={2 * h} height={2 * h} rx={2} fill={color} />)}
    </g>
  );
};

/** A word in a rounded pill. solid for a decision, glass for something light. x, y is the centre; the word sits on its optical middle. */
export const Pill: FC<{ f: number; text: string; x: number; y: number; w: number; h: number; type: Style; kind?: "solid" | "glass" | "slot"; fill?: string; ink?: string; s?: number; rot?: number; o?: number; children?: ReactNode; hide?: number[] }> = ({ f, text, x, y, w, h, type, kind = "solid", fill = "#FFFFFF", ink = "#000000", s = 1, rot = 0, o = 1, children, hide }) => {
  const id = useId();
  const l = text ? layout(text, type) : null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      {kind === "glass" && <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.26} /><stop offset="1" stopColor="#fff" stopOpacity={0.09} /></linearGradient></defs>}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={kind === "solid" ? fill : kind === "glass" ? `url(#${id})` : "none"} stroke={kind === "solid" ? "none" : fill} strokeOpacity={kind === "glass" ? 0.7 : 0.55} strokeWidth={kind === "glass" ? 2.5 : 4} strokeDasharray={kind === "slot" ? "4 16" : undefined} strokeLinecap="round" />
      {l && <Type f={f} text={text} x={0} y={(l.xh * 0.45 + l.cap * 0.55) / 2} {...type} fill={ink} hide={hide} />}
      {children}
    </g>
  );
};

/** A round glass badge for a small drawn sign. */
export const Badge: FC<{ x: number; y: number; r: number; s?: number; o?: number; children?: ReactNode }> = ({ x, y, r, s = 1, o = 1, children }) => {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.3} /><stop offset="1" stopColor="#fff" stopOpacity={0.08} /></linearGradient></defs>
      <circle r={r} fill={`url(#${id})`} stroke="#fff" strokeOpacity={0.7} strokeWidth={2.5} />
      {children}
    </g>
  );
};

/** The one line of the film. Drawn from `from` to `to` (0 to 1 of its length). */
export const FlowLine: FC<{ d: string; from?: number; to: number; color: string; w: number; cap?: "round" | "butt" }> = ({ d, from = 0, to, color, w, cap = "round" }) => {
  const len = useMemo(() => getLength(d), [d]);
  const a = clamp(from), b = clamp(to);
  if (b - a <= 0.0005) return null;
  const dash = b >= 0.9999 && a <= 0 ? undefined : a <= 0 ? evolvePath(b, d) : { strokeDasharray: `${(b - a) * len} ${len * 2}`, strokeDashoffset: -a * len };
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap={cap} strokeLinejoin="round" {...dash} />;
};
/** An at sign in one stroke, radius r, ready for `FlowLine`: outer ring from the lower right, round into the bowl. It ends at x + 0.427 r, y. */
export const atSign = (x: number, y: number, r: number) => {
  const p = (dx: number, dy: number) => `${x + dx * r} ${y + dy * r}`;
  return `M${p(0.5736, 0.8192)} A${r} ${r} 0 1 1 ${p(1, 0)} C${p(1, 0.633)} ${p(0.427, 0.583)} ${p(0.427, 0)} A${0.427 * r} ${0.427 * r} 0 1 0 ${p(-0.427, 0)} A${0.427 * r} ${0.427 * r} 0 1 0 ${p(0.427, 0)}`;
};
/** Point and direction on the line, for whatever travels on it. */
export const onLine = (d: string, t: number) => {
  const len = getLength(d), at = clamp(t) * len;
  const p = getPointAtLength(d, at)!, q = getTangentAtLength(d, Math.min(at, len - 0.01))!;
  return { x: p.x, y: p.y, a: (Math.atan2(q.y, q.x) * 180) / Math.PI };
};
/** How far along the line (0 to 1) it reaches x, for a line that runs to the right. */
export const reach = (d: string, x: number) => {
  const len = getLength(d);
  let a = 0, b = 1;
  for (let i = 0; i < 18; i++) {
    const m = (a + b) / 2;
    if (getPointAtLength(d, m * len)!.x < x) a = m; else b = m;
  }
  return a;
};

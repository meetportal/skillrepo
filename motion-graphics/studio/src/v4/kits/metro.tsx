import { AbsoluteFill } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const PAPER = "#F3EFE6";
export const INK = "#1B1F2A";
export const RED = "#E2413B";
export const BLUE = "#2870BC";
export const GREEN = "#2FA36B";
export const ORANGE = "#E88838";
export const AMBER = "#F2B230";
export const GREY = "#BDB7AC";
export const WATER = "#CFE2EC";
export const PARK = "#DCE7CC";
export const LINE_W = 30;

export type Pt = [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const lengthOf = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i] ?? p, p), 0);

export const pointAt = (pts: Pt[], p: number): Pt => {
  let d = clamp(p) * lengthOf(pts);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (!a || !b) break;
    const l = dist(a, b);
    if (d <= l || i === pts.length - 1) {
      const k = l ? Math.min(1, d / l) : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    d -= l;
  }
  return pts[0] ?? [0, 0];
};

export const roundedPath = (pts: Pt[], r = 70) => {
  const first = pts[0];
  if (!first) return "";
  let d = `M${first[0]},${first[1]}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[i - 1];
    const next = pts[i + 1];
    if (!p || !prev) continue;
    if (!next) {
      d += ` L${p[0]},${p[1]}`;
      continue;
    }
    const r1 = Math.min(r, dist(prev, p) / 2);
    const r2 = Math.min(r, dist(p, next) / 2);
    const a: Pt = [p[0] + ((prev[0] - p[0]) / dist(prev, p)) * r1, p[1] + ((prev[1] - p[1]) / dist(prev, p)) * r1];
    const b: Pt = [p[0] + ((next[0] - p[0]) / dist(p, next)) * r2, p[1] + ((next[1] - p[1]) / dist(p, next)) * r2];
    d += ` L${a[0]},${a[1]} Q${p[0]},${p[1]} ${b[0]},${b[1]}`;
  }
  return d;
};

const normal = (a: Pt, b: Pt): Pt => {
  const l = dist(a, b) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
};

export const offsetLine = (pts: Pt[], d: number): Pt[] =>
  pts.map((p, i) => {
    const prev = pts[i - 1];
    const next = pts[i + 1];
    if (prev && next) {
      const a = normal(prev, p);
      const b = normal(p, next);
      const bx = a[0] + b[0];
      const by = a[1] + b[1];
      const bl = Math.hypot(bx, by) || 1;
      const k = d / Math.sqrt((1 + a[0] * b[0] + a[1] * b[1]) / 2);
      return [p[0] + (bx / bl) * k, p[1] + (by / bl) * k];
    }
    const n = next ? normal(p, next) : prev ? normal(prev, p) : ([0, 0] as Pt);
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  });

export const MapPaper: React.FC<{ river?: string; parks?: [number, number, number, number][] }> = ({
  river = "M-60,1290 C220,1240 300,1420 560,1380 S900,1240 1140,1330",
  parks = [[620, 1180, 300, 150], [70, 1000, 230, 170]],
}) => (
  <div style={{ position: "absolute", left: -600, top: -600, width: 2280, height: 3120, background: PAPER }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(27,31,42,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(27,31,42,0.045) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 600, top: 600, overflow: "visible" }}>
      {parks.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={36} fill={PARK} />
      ))}
      <path d={river} stroke={WATER} strokeWidth={96} fill="none" strokeLinecap="round" />
    </svg>
  </div>
);

export const Route: React.FC<{ pts: Pt[]; color: string; f: number; at: number; dur?: number; width?: number; radius?: number; jam?: boolean; dim?: number }> = ({ pts, color, f, at, dur = 24, width = LINE_W, radius = 70, jam = false, dim = 0 }) => {
  const p = inOut(lin(f, at, at + dur));
  if (p <= 0) return null;
  const d = roundedPath(pts, radius);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} pathLength={1} stroke={PAPER} strokeWidth={width + 16} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <path d={d} pathLength={1} stroke={dim > 0 ? mix(color, GREY, dim) : color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {jam && p >= 1 && <path d={d} stroke={AMBER} strokeWidth={width * 0.42} fill="none" strokeDasharray="26 30" strokeDashoffset={-f * 2} opacity={0.55 + 0.45 * Math.abs(Math.sin(f / 4))} />}
    </svg>
  );
};

const mix = (a: string, b: string, k: number) => {
  const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * clamp(k))).join(",")})`;
};

export type StationKind = "stop" | "interchange" | "terminal" | "closed";

export const Station: React.FC<{ f: number; at: number; x: number; y: number; label?: string; side?: "left" | "right" | "above" | "below"; kind?: StationKind; color?: string; span?: number; rot?: number; size?: number; strikeAt?: number; labelColor?: string; fadeAt?: number }> = ({ f, at, x, y, label, side = "right", kind = "stop", color = INK, span = 150, rot = 0, size = 46, strikeAt = 1e9, labelColor = INK, fadeAt = 1e9 }) => {
  const s = f < at ? 0 : backOut(clamp((f - at) / 9));
  if (s <= 0) return null;
  const l = expoOut(lin(f, at + 3, at + 15));
  const fade = 1 - lin(f, fadeAt, fadeAt + 12) * 0.6;
  const strike = expoOut(lin(f, strikeAt, strikeAt + 8));
  const R = kind === "terminal" ? 42 : 25;
  const mark =
    kind === "interchange" ? (
      <div style={{ position: "absolute", left: -span / 2, top: -30, width: span, height: 60, borderRadius: 30, background: "#fff", border: `10px solid ${INK}`, boxSizing: "border-box", transform: `rotate(${rot}deg)` }} />
    ) : (
      <div style={{ position: "absolute", left: -R, top: -R, width: R * 2, height: R * 2, borderRadius: "50%", background: kind === "closed" ? RED : "#fff", border: `${kind === "terminal" ? 13 : 9}px solid ${kind === "closed" ? INK : color}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {kind === "closed" && (
          <svg width={R} height={R} viewBox="0 0 10 10">
            <path d="M2 2 L8 8 M8 2 L2 8" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
          </svg>
        )}
      </div>
    );
  const gap = (kind === "interchange" ? span / 2 : R) + 18;
  const pos: React.CSSProperties =
    side === "right" ? { left: gap, top: 0, transform: `translate(${(1 - l) * -14}px, -50%)` } : side === "left" ? { right: gap, top: 0, transform: `translate(${(1 - l) * 14}px, -50%)`, textAlign: "right" } : side === "above" ? { left: 0, bottom: gap, transform: `translate(-50%, ${(1 - l) * 14}px)`, textAlign: "center" } : { left: 0, top: gap, transform: `translate(-50%, ${(1 - l) * -14}px)`, textAlign: "center" };
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: fade }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${s})` }}>{mark}</div>
      {label && (
        <div style={{ position: "absolute", ...pos, opacity: l, whiteSpace: "pre", fontFamily: SANS, fontWeight: 800, fontSize: size, color: labelColor, letterSpacing: "-0.01em", lineHeight: 1.05, textShadow: `0 0 10px ${PAPER}, 0 0 4px ${PAPER}` }}>
          <span style={{ position: "relative" }}>
            {label}
            {strike > 0 && <span style={{ position: "absolute", left: -6, top: "52%", height: 9, width: `calc(${strike * 100}% + 12px)`, background: RED, borderRadius: 5 }} />}
          </span>
        </div>
      )}
    </div>
  );
};

export const Train: React.FC<{ pts: Pt[]; p: number; color: string; size?: number; hide?: boolean }> = ({ pts, p, color, size = 92, hide = false }) => {
  if (hide) return null;
  const [x, y] = pointAt(pts, p);
  const h = size * 0.66;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - h / 2, width: size, height: h, background: "#fff", border: `7px solid ${color}`, borderRadius: 12, boxSizing: "border-box", boxShadow: "0 8px 14px rgba(27,31,42,0.25)" }}>
      <svg width="100%" height="100%" viewBox="0 0 100 66" style={{ position: "absolute", inset: 0 }} preserveAspectRatio="none">
        <path d="M6 8 L50 40 L94 8" fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export type Status = { at: number; text: string; color: string };

export const StatusBoard: React.FC<{ f: number; items: Status[]; at: number; outAt?: number; y?: number; label?: string }> = ({ f, items, at, outAt = 1e9, y = 1500, label = "SERVICE" }) => {
  const enter = expoOut(lin(f, at, at + 12)) * (1 - expoOut(lin(f, outAt, outAt + 10)));
  if (enter <= 0) return null;
  const idx = items.findLastIndex((s) => f >= s.at);
  const cur = items[idx];
  if (!cur) return null;
  const k = expoOut(lin(f, cur.at, cur.at + 8));
  const prev = items[idx - 1];
  const line = (s: Status, y0: number, o: number) => (
    <div style={{ position: "absolute", left: 36, top: 58, display: "flex", alignItems: "center", gap: 20, transform: `translateY(${y0}px)`, opacity: o }}>
      <div style={{ width: 30, height: 30, borderRadius: "50%", background: s.color, opacity: s.color === RED || s.color === AMBER ? 0.55 + 0.45 * Math.abs(Math.sin(f / 5)) : 1 }} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", whiteSpace: "nowrap" }}>{s.text}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 60, top: y, width: 960, height: 136, borderRadius: 28, background: INK, transform: `translateY(${(1 - enter) * 60}px)`, opacity: enter, overflow: "hidden", boxShadow: "0 18px 30px rgba(27,31,42,0.3)" }}>
      <div style={{ position: "absolute", left: 36, top: 22, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.55)" }}>{label}</div>
      {prev && k < 1 && line(prev, -k * 34, 1 - k)}
      {line(cur, (1 - k) * 34, k)}
    </div>
  );
};

export const MapTitle: React.FC<{ f: number; at: number; text: string; colors: string[]; x?: number; y?: number }> = ({ f, at, text, colors, x = 70, y = 250 }) => {
  const k = expoOut(lin(f, at, at + 14));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 18, opacity: k, transform: `translateY(${(1 - k) * -20}px)` }}>
      <div style={{ display: "flex", gap: 6 }}>
        {colors.map((c) => (
          <div key={c} style={{ width: 14, height: 56, borderRadius: 7, background: c }} />
        ))}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: INK, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const Legend: React.FC<{ f: number; at: number; items: { color: string; label: string }[]; x?: number; y?: number; outAt?: number }> = ({ f, at, items, x = 60, y = 1470, outAt = 1e9 }) => {
  const k = expoOut(lin(f, at, at + 12)) * (1 - expoOut(lin(f, outAt, outAt + 10)));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 960, padding: "26px 36px", boxSizing: "border-box", borderRadius: 28, background: "#fff", border: `6px solid ${INK}`, opacity: k, transform: `translateY(${(1 - k) * 50}px)`, display: "flex", flexDirection: "column", gap: 14 }}>
      {items.map((it, i) => {
        const r = expoOut(lin(f, at + 4 + i * 4, at + 14 + i * 4));
        return (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 22, opacity: r }}>
            <div style={{ width: 110 * r, height: 22, borderRadius: 11, background: it.color }} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};

export type CamShot = { at: number; x: number; y: number; s: number };

export const mapCam = (f: number, shots: CamShot[], len = 20) => {
  const idx = Math.max(0, shots.findLastIndex((s) => f >= s.at));
  const cur = shots[idx];
  const prev = shots[idx - 1] ?? cur;
  if (!cur || !prev) return "none";
  const k = inOut(lin(f, cur.at, cur.at + len));
  const x = prev.x + (cur.x - prev.x) * k;
  const y = prev.y + (cur.y - prev.y) * k;
  const s = prev.s + (cur.s - prev.s) * k;
  return `translate(${540 - x * s}px, ${960 - y * s}px) scale(${s})`;
};

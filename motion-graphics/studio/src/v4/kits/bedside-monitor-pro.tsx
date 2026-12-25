import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { chunkWords, EASE, FONT, tween, type Word } from "./premium";

export const PH = {
  green: "#4DFF96",
  mint: "#7CFFD9",
  lime: "#C8FF72",
  cyan: "#66E4FF",
  amber: "#FFB547",
  red: "#FF4F5F",
  white: "#F0FFF6",
  glass: "#030A07",
  dim: "rgba(77,255,150,0.34)",
  faint: "rgba(77,255,150,0.12)",
};

export type Tint = { at: number; color: string };
export const tintAt = (t: number, tints: Tint[]) => {
  let c = tints[0]!.color;
  for (const x of tints) if (t >= x.at) c = x.color;
  return c;
};

export type Seg = { from: number; interval: number | [number, number]; amp?: number; skip?: number; wide?: number };
export type Beat = { at: number; amp: number; wide: number };
export type Rhythm = { beats: Beat[]; stutters: [number, number][]; flats: [number, number][] };

export const rhythm = (
  segs: Seg[],
  until: number,
  opts: { extra?: { at: number; amp: number; wide?: number }[]; flats?: [number, number][]; stutters?: [number, number][]; seed?: string } = {},
): Rhythm => {
  const seed = opts.seed ?? "r";
  const flats = opts.flats ?? [];
  const beats: Beat[] = (opts.extra ?? []).map((b) => ({ at: b.at, amp: b.amp, wide: b.wide ?? 1 }));
  let cur = -240;
  let n = 0;
  while (cur < until + 60) {
    const seg = [...segs].reverse().find((s) => cur >= s.from) ?? segs[0]!;
    const inFlat = flats.some(([a, b]) => cur >= a && cur < b);
    const clash = beats.some((b) => Math.abs(b.at - cur) < 6);
    const skipped = random(`${seed}-skip-${n}`) < (seg.skip ?? 0);
    if (!inFlat && !clash && !skipped) beats.push({ at: cur, amp: (seg.amp ?? 1) * (0.93 + random(`${seed}-a-${n}`) * 0.14), wide: seg.wide ?? 1 });
    const iv = Array.isArray(seg.interval) ? seg.interval[0] + random(`${seed}-i-${n}`) * (seg.interval[1] - seg.interval[0]) : seg.interval;
    cur += inFlat ? 2 : iv;
    n++;
  }
  beats.sort((a, b) => a.at - b.at);
  return { beats, stutters: opts.stutters ?? [], flats };
};

const g = (x: number, c: number, s: number) => Math.exp(-(((x - c) / s) ** 2));

export type Wave = "ecg" | "pleth" | "flow";

const SHAPES: Record<Wave, { lo: number; hi: number; fn: (d: number, wide: number) => number }> = {
  ecg: { lo: -9, hi: 13, fn: (d, wide) => 0.1 * g(d, -5.2, 1.4) - 0.15 * g(d, -1.1, 0.42 * wide) + g(d, 0, 0.44 * wide) - 0.32 * g(d, 1.15, 0.5 * wide) + 0.24 * g(d, 6.8, 2.1) },
  pleth: { lo: -1, hi: 26, fn: (d) => 0.9 * g(d, 6, 3.1) * (d < 6 ? 1 : 1) + 0.42 * g(d, 13.5, 3.4) + 0.12 * g(d, 19, 3) },
  flow: { lo: -1, hi: 20, fn: (d) => (d < 0 ? 0 : d < 3 ? (d / 3) ** 2 * 0.9 : d < 10 ? 0.9 + 0.1 * Math.sin(((d - 3) / 7) * Math.PI) : d < 15 ? 0.9 * (1 - (d - 10) / 5) ** 2 : 0) },
};

const sampleTime = (tau: number, r: Rhythm) => {
  for (const [a, b] of r.stutters) {
    if (tau >= a && tau < b) {
      const k = Math.floor((tau - a) / 3);
      const hold = a + k * 3;
      const jump = random(`st-${k}-${a}`) > 0.72 ? (random(`sj-${k}-${a}`) - 0.5) * 10 : 0;
      return { t: hold + jump, noise: (random(`sn-${Math.round(tau * 2)}`) - 0.5) * 0.16, drop: random(`sd-${k}-${a}`) > 0.82 };
    }
  }
  return { t: tau, noise: 0, drop: false };
};

export const signal = (tau: number, r: Rhythm, wave: Wave) => {
  const shape = SHAPES[wave];
  const s = sampleTime(tau, r);
  let v = 0;
  if (!s.drop) {
    for (const b of r.beats) {
      const d = s.t - b.at;
      if (d < shape.lo) break;
      if (d > shape.hi) continue;
      v += b.amp * shape.fn(d, b.wide);
    }
  }
  return v + s.noise + (random(`bn-${Math.round(tau * 5)}`) - 0.5) * 0.018;
};

export const lastBeat = (f: number, r: Rhythm) => {
  let m = -999;
  for (const b of r.beats) {
    if (b.at > f) break;
    m = b.at;
  }
  return m;
};

export const Sweep: React.FC<{
  f: number;
  id: string;
  rhythm: Rhythm;
  wave: Wave;
  x: number;
  y: number;
  w: number;
  h: number;
  tints: Tint[];
  window?: number;
  gain?: number;
  base?: number;
  phase?: number;
  stroke?: number;
  opacity?: number;
}> = ({ f, id, rhythm: r, wave, x, y, w, h, tints, window = 96, gain = 0.42, base = 0.62, phase = 0, stroke = 5, opacity = 1 }) => {
  const head = (((f + phase) % window) / window) * w;
  const gap = 40;
  const n = Math.round(w / 3.2);
  const chunks: { pts: string[]; color: string; age: number }[] = [];
  const per = Math.ceil(n / 12);
  let cur: { pts: string[]; color: string; age: number } | null = null;
  let prevX = head;
  for (let j = 0; j <= n; j++) {
    const back = (j / n) * (w - gap);
    let px = head - back;
    if (px < 0) px += w;
    const tau = f - (back / w) * window;
    const py = h * base - signal(tau, r, wave) * h * gain;
    const wrapped = px > prevX + 4;
    prevX = px;
    const pt = `${px.toFixed(1)},${py.toFixed(1)}`;
    if (!cur || j % per === 0 || wrapped) {
      if (cur && !wrapped) cur.pts.push(pt);
      cur = { pts: [pt], color: tintAt(tau, tints), age: back / w };
      chunks.push(cur);
    } else cur.pts.push(pt);
  }
  const headColor = tintAt(f, tints);
  const headY = h * base - signal(f, r, wave) * h * gain;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible", opacity }} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <radialGradient id={`head-${id}`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="22%" stopColor={headColor} stopOpacity={0.75} />
          <stop offset="100%" stopColor={headColor} stopOpacity={0} />
        </radialGradient>
      </defs>
      {chunks.map((c, i) => (c.pts.length > 1 ? <polyline key={`a${i}`} points={c.pts.join(" ")} fill="none" stroke={c.color} strokeWidth={stroke * 4.6} opacity={0.09 * (1 - c.age * 0.7)} strokeLinejoin="round" strokeLinecap="round" /> : null))}
      {chunks.map((c, i) => (c.pts.length > 1 ? <polyline key={`b${i}`} points={c.pts.join(" ")} fill="none" stroke={c.color} strokeWidth={stroke * 2.4} opacity={0.2 * (1 - c.age * 0.7)} strokeLinejoin="round" strokeLinecap="round" /> : null))}
      {chunks.map((c, i) => (c.pts.length > 1 ? <polyline key={i} points={c.pts.join(" ")} fill="none" stroke={c.color} strokeWidth={stroke} opacity={1 - c.age * 0.62} strokeLinejoin="round" strokeLinecap="round" /> : null))}
      {chunks.slice(0, 2).map((c, i) => (c.pts.length > 1 ? <polyline key={i} points={c.pts.join(" ")} fill="none" stroke="#F4FFF8" strokeWidth={stroke * 0.36} opacity={0.75 - i * 0.35} strokeLinejoin="round" strokeLinecap="round" /> : null))}
      <circle cx={head} cy={headY} r={stroke * 5} fill={`url(#head-${id})`} />
      <circle cx={head} cy={headY} r={stroke * 0.9} fill="#FFFFFF" />
    </svg>
  );
};

export const SpO2: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: size, color, letterSpacing: "0.02em" }}>
    SpO<span style={{ fontSize: size * 0.62, verticalAlign: "-0.18em" }}>2</span>
  </span>
);

export const Label: React.FC<{ x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, color, size = 40, children }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, color, letterSpacing: "0.04em", textShadow: `0 0 14px ${color}66` }}>{children}</div>
);

export const HeartGlyph: React.FC<{ f: number; beat: number; color: string; size: number }> = ({ f, beat, color, size }) => {
  const k = Math.max(0, 1 - (f - beat) / 7);
  return (
    <svg viewBox="0 0 100 90" width={size} height={size * 0.9} style={{ transform: `scale(${1 + 0.16 * k})`, filter: `drop-shadow(0 0 ${6 + 12 * k}px ${color})`, opacity: 0.55 + 0.45 * k }}>
      <path d="M50 84 C20 62 5 45 5 27 C5 12 17 4 30 4 C40 4 46 10 50 18 C54 10 60 4 70 4 C83 4 95 12 95 27 C95 45 80 62 50 84 Z" fill={color} />
    </svg>
  );
};

export const Ladder: React.FC<{ level: number; color: string; n?: number; w: number; h: number; dir?: "up" | "right" }> = ({ level, color, n = 8, w, h, dir = "right" }) => (
  <div style={{ display: "flex", flexDirection: dir === "up" ? "column-reverse" : "row", gap: 7, width: w, height: h }}>
    {Array.from({ length: n }, (_, i) => {
      const on = Math.max(0, Math.min(1, level * n - i));
      return <div key={i} style={{ flex: 1, borderRadius: 5, background: on > 0 ? color : "rgba(77,255,150,0.08)", opacity: on > 0 ? 0.35 + 0.65 * on : 1, boxShadow: on > 0.5 ? `0 0 12px ${color}88` : "none" }} />;
    })}
  </div>
);

export const Divider: React.FC<{ y: number; x?: number; w: number }> = ({ y, x = 0, w }) => <div style={{ position: "absolute", left: x, top: y, width: w, height: 2, background: "rgba(77,255,150,0.16)" }} />;

export const pulseK = (f: number, period = 36) => 0.5 + 0.5 * Math.cos(((f % period) / period) * Math.PI * 2);

export const Header: React.FC<{
  f: number;
  w: number;
  label: string;
  status?: { text: string; color: string; at: number } | null;
  alarm?: { text: string; color: string; at: number; since: number; ink: string } | null;
  logoAt?: number;
}> = ({ f, w, label, status, alarm, logoAt }) => {
  const sp = status ? tween(f, status.at, status.at + 8) : 0;
  const ap = alarm ? tween(f, alarm.since, alarm.since + 7) : 0;
  const swap = alarm ? tween(f, alarm.at, alarm.at + 9) : 1;
  const k = pulseK(f, 40);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 104 }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 26px", gap: 18, opacity: 1 - ap }}>
        <svg width={50} height={50} viewBox="0 0 50 50">
          <circle cx={25} cy={15} r={9} fill="none" stroke={PH.green} strokeWidth={4} />
          <path d="M7 45 C9 32 17 27 25 27 C33 27 41 32 43 45" fill="none" stroke={PH.green} strokeWidth={4} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 52, color: PH.green, letterSpacing: "0.03em", textShadow: `0 0 18px ${PH.green}77` }}>{label}</div>
        <div style={{ flex: 1 }} />
        {logoAt !== undefined && f >= logoAt ? <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 200, opacity: 0.85 * tween(f, logoAt, logoAt + 12) }} /> : null}
        {status && !(logoAt !== undefined && f >= logoAt) ? (
          <div style={{ padding: "6px 22px 8px", borderRadius: 14, border: `3px solid ${status.color}`, color: status.color, fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, letterSpacing: "0.05em", opacity: sp, transform: `translateY(${(1 - sp) * 10}px)`, textShadow: `0 0 14px ${status.color}88`, boxShadow: `0 0 18px ${status.color}33, inset 0 0 14px ${status.color}22` }}>{status.text}</div>
        ) : null}
      </div>
      {alarm && ap > 0 ? (
        <div style={{ position: "absolute", left: 10, right: 10, top: 6, bottom: 6, borderRadius: 16, background: alarm.color, opacity: ap * (0.8 + 0.2 * k), boxShadow: `0 0 ${30 + 20 * k}px ${alarm.color}99`, display: "flex", alignItems: "center", padding: "0 24px", gap: 18, transform: `translateY(${(1 - ap) * -16}px)` }}>
          <svg width={54} height={50} viewBox="0 0 54 50">
            <path d="M27 3 L52 47 H2 Z" fill={alarm.ink} />
            <rect x={24} y={16} width={6} height={17} rx={2} fill={alarm.color} />
            <rect x={24} y={37} width={6} height={6} rx={2} fill={alarm.color} />
          </svg>
          <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 60, color: alarm.ink, letterSpacing: "-0.01em", whiteSpace: "nowrap", transform: `scale(${1.08 - 0.08 * swap})`, transformOrigin: "0% 50%" }}>{alarm.text}</div>
          <div style={{ flex: 1 }} />
          <svg width={50} height={50} viewBox="0 0 44 44" style={{ opacity: 0.55 + 0.45 * k }}>
            <path d="M11 30 V20 C11 13 16 9 22 9 C28 9 33 13 33 20 V30 L36 33 H8 Z" fill={alarm.ink} />
            <path d="M18 37 C19 40 25 40 26 37" fill="none" stroke={alarm.ink} strokeWidth={4} strokeLinecap="round" />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

export const Pill: React.FC<{ text: string; color: string; solid?: boolean; size?: number; p?: number }> = ({ text, color, solid, size = 42, p = 1 }) => (
  <div
    style={{
      padding: `${size * 0.14}px ${size * 0.48}px ${size * 0.18}px`,
      borderRadius: size * 0.3,
      border: `3px solid ${color}`,
      background: solid ? color : "transparent",
      color: solid ? "#120406" : color,
      fontFamily: FONT.ui,
      fontWeight: 780,
      fontSize: size,
      letterSpacing: "0.04em",
      whiteSpace: "nowrap",
      opacity: p,
      transform: `scale(${0.85 + 0.15 * p})`,
      boxShadow: solid ? `0 0 26px ${color}88` : `0 0 14px ${color}33`,
      textShadow: solid ? "none" : `0 0 12px ${color}88`,
    }}
  >
    {text}
  </div>
);

export const DocIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 50 60">
    <path d="M6 3 H32 L45 16 V57 H6 Z" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
    <path d="M32 3 V16 H45" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
    <path d="M14 30 H37 M14 39 H37 M14 48 H28" stroke={color} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

export const StackIcon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size * 0.86} viewBox="0 0 58 50">
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 5} ${i * 6})`}>
        <rect x={2} y={2} width={42} height={28} rx={4} fill={PH.glass} stroke={color} strokeWidth={3.5} />
        <path d="M4 5 L23 19 L42 5" fill="none" stroke={color} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    ))}
  </svg>
);

export const EventRow: React.FC<{ f: number; at: number; w: number; icon: React.ReactNode; text: string; color: string; right?: React.ReactNode; out?: number; dx?: number }> = ({ f, at, w, icon, text, color, right, out, dx = 0 }) => {
  const p = tween(f, at, at + 10);
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (p <= 0 || o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 120, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", boxSizing: "border-box", borderRadius: 18, border: `3px solid ${color}55`, background: `${color}10`, opacity: p * (1 - o), transform: `translateX(${(1 - p) * 30 + o * 200 + dx}px)` }}>
      {icon}
      <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 48, color, letterSpacing: "0.02em", whiteSpace: "nowrap", textShadow: `0 0 14px ${color}66` }}>{text}</div>
      <div style={{ flex: 1 }} />
      {right}
    </div>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; out?: number; w: number; name: string; subject: string; body: string }> = ({ f, at, out, w, name, subject, body }) => {
  const p = tween(f, at, at + 12);
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (p <= 0 || o >= 1) return null;
  const ring = tween(f, at, at + 26);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, opacity: p * (1 - o), transform: `translateY(${(1 - p) * 60 - o * 40}px) scale(${1 - o * 0.06})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "relative", borderRadius: 26, border: `3px solid ${PH.green}`, background: "linear-gradient(180deg, rgba(10,40,26,0.97), rgba(4,20,12,0.97))", boxShadow: `0 0 40px ${PH.green}44, inset 0 0 30px ${PH.green}18`, padding: "26px 30px 30px" }}>
        <div style={{ position: "absolute", left: -3, top: -3, right: -3, bottom: -3, borderRadius: 28, border: `3px solid ${PH.green}`, opacity: (1 - ring) * 0.9, transform: `scale(${1 + ring * 0.06})` }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: PH.green, color: PH.glass, fontFamily: FONT.ui, fontWeight: 800, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 20px ${PH.green}88` }}>DR</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 54, color: PH.white }}>{name}</div>
          <div style={{ flex: 1 }} />
          <Pill text="REPLY" color={PH.green} solid size={40} />
        </div>
        <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: PH.green, opacity: 0.85, whiteSpace: "nowrap" }}>{subject}</div>
        <div style={{ marginTop: 20, fontFamily: FONT.ui, fontWeight: 600, fontSize: 54, lineHeight: 1.18, color: PH.white, letterSpacing: "-0.01em" }}>{body}</div>
      </div>
    </div>
  );
};

export const BrandPanel: React.FC<{ f: number; at: number; out?: number; w: number; rows: { name: string; state: string; color: string }[]; beat: (i: number) => number }> = ({ f, at, out, w, rows, beat }) => {
  const p = tween(f, at, at + 12);
  const o = out === undefined ? 0 : tween(f, out, out + 10, EASE.in);
  if (p <= 0 || o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, opacity: p * (1 - o), transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ borderRadius: 26, border: "3px solid rgba(77,255,150,0.5)", background: "rgba(5,22,14,0.96)", padding: "24px 30px 18px", boxShadow: "0 0 30px rgba(77,255,150,0.16)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 10 }}>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 250 }} />
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: PH.green, letterSpacing: "0.04em" }}>ALL STEADY</div>
        </div>
        {rows.map((r, i) => {
          const rp = tween(f, at + 6 + i * 4, at + 16 + i * 4);
          const k = Math.max(0, 1 - (f - beat(i)) / 8);
          return (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 18, height: 68, borderTop: "2px solid rgba(77,255,150,0.14)", opacity: rp, transform: `translateX(${(1 - rp) * 24}px)` }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: r.color, boxShadow: `0 0 ${8 + 14 * k}px ${r.color}`, transform: `scale(${1 + 0.3 * k})` }} />
              <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: PH.white }}>{r.name}</div>
              <div style={{ flex: 1 }} />
              <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, color: r.color, letterSpacing: "0.04em" }}>{r.state}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PhosphorText: React.FC<{ f: number; at: number; text: string; size: number; x: number; y: number; w: number; color?: string; dur?: number; weight?: number; tracking?: string }> = ({ f, at, text, size, x, y, w, color = PH.green, dur = 14, weight = 740, tracking = "-0.04em" }) => {
  if (f < at) return null;
  const p = tween(f, at, at + dur, EASE.inOut);
  const settleGlow = tween(f, at + dur, at + dur + 18);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: size * 1.25 }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`, fontFamily: FONT.display, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: tracking, color, whiteSpace: "nowrap", textShadow: `0 0 ${10 + 14 * (1 - settleGlow)}px ${color}, 0 0 ${36}px ${color}77` }}>{text}</div>
      {p < 1 ? <div style={{ position: "absolute", left: `${p * 100}%`, top: "4%", width: 10, height: "92%", borderRadius: 5, background: "#F4FFF8", boxShadow: `0 0 24px ${color}, 0 0 50px ${color}` }} /> : null}
    </div>
  );
};

export const MonitorCaptions: React.FC<{ f: number; words: Word[]; voAt: number; skip: number[]; y: number; x?: number; w?: number; size?: number; hideFrom?: number; pill?: boolean }> = ({ f, words, voAt, skip, y, x = 0, w = 920, size = 56, hideFrom = Infinity, pill = false }) => {
  if (f >= hideFrom) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 4);
  const k = chunks.findIndex((c, i) => t >= c.words[0]!.start - 0.08 && (i === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[i + 1]!.words[0]!.start - 0.08));
  const cur = chunks[k];
  if (!cur) return null;
  if (cur.words.every((_, j) => skip.includes(cur.i0 + j))) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: size, lineHeight: 1.2, letterSpacing: "-0.01em", textAlign: "center", maxWidth: w - 40, width: pill ? w - 40 : undefined, boxSizing: "border-box", padding: pill ? "12px 28px 14px" : 0, borderRadius: 20, background: pill ? "#070D0B" : "transparent", border: pill ? "2px solid rgba(77,255,150,0.28)" : "none", boxShadow: pill ? "0 10px 30px rgba(0,0,0,0.6)" : "none" }}>
        {cur.words.map((wd, j) => (
          <span key={j} style={{ color: t >= wd.start - 0.03 ? "#EEF8F2" : "rgba(238,248,242,0.32)" }}>
            {wd.text}
            {j < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const KeyIcon: React.FC<{ kind: string; color?: string }> = ({ kind, color = "#A8B1B6" }) => {
  const c = color;
  const s = { fill: "none", stroke: c, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "bell")
    return (
      <svg width={44} height={44} viewBox="0 0 44 44">
        <path d="M11 30 V20 C11 13 16 9 22 9 C28 9 33 13 33 20 V30 L36 33 H8 Z" {...s} />
        <path d="M18 37 C19 40 25 40 26 37" {...s} />
        <path d="M6 6 L38 38" {...s} />
      </svg>
    );
  if (kind === "pause")
    return (
      <svg width={44} height={44} viewBox="0 0 44 44">
        <path d="M15 10 V34 M29 10 V34" {...s} strokeWidth={6} />
      </svg>
    );
  if (kind === "home")
    return (
      <svg width={44} height={44} viewBox="0 0 44 44">
        <path d="M7 21 L22 8 L37 21 M12 18 V36 H32 V18" {...s} />
      </svg>
    );
  if (kind === "moon")
    return (
      <svg width={44} height={44} viewBox="0 0 44 44">
        <path d="M30 8 C21 9 15 16 15 24 C15 31 21 37 29 37 C33 37 36 35 38 33 C26 34 19 24 30 8 Z" {...s} />
      </svg>
    );
  return (
    <svg width={44} height={44} viewBox="0 0 44 44">
      <path d="M9 13 H35 M9 22 H35 M9 31 H35" {...s} />
    </svg>
  );
};

export const Housing: React.FC<{
  w: number;
  h: number;
  screen: { l: number; t: number; r: number; b: number };
  lamp?: { color: string; k: number };
  keys?: string[];
  knob?: boolean;
  spill?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}> = ({ w, h, screen, lamp, keys = [], knob = false, spill = PH.green, badge, children }) => {
  const sw = w - screen.l - screen.r;
  const sh = h - screen.t - screen.b;
  const lampW = w * 0.3;
  const lampOn = lamp && lamp.k > 0;
  const bezelTop = h - screen.b;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: 60, boxShadow: "30px 50px 90px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: (w - lampW) / 2, top: -20, width: lampW, height: 40, borderRadius: 20, background: lampOn ? lamp!.color : "linear-gradient(180deg, #3A3F44, #24282B)", opacity: lampOn ? 0.55 + 0.45 * lamp!.k : 1, boxShadow: lampOn ? `0 0 ${30 + 30 * lamp!.k}px ${lamp!.color}, 0 -10px ${60 + 40 * lamp!.k}px ${lamp!.color}88, inset 0 4px 6px rgba(255,255,255,0.4)` : "inset 0 3px 3px rgba(255,255,255,0.14), inset 0 -4px 6px rgba(0,0,0,0.5)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 60,
          background: "linear-gradient(158deg, #5B6166 0%, #43484C 22%, #2E3235 55%, #1E2124 100%)",
          boxShadow: "inset 3px 3px 0 rgba(255,255,255,0.16), inset 0 2px 18px rgba(255,236,214,0.08), inset -8px -14px 26px rgba(0,0,0,0.55)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: "radial-gradient(ellipse 60% 40% at 12% 0%, rgba(255,214,170,0.16), transparent 70%)" }} />
      <div style={{ position: "absolute", left: screen.l - 16, top: screen.t - 16, width: sw + 32, height: sh + 32, borderRadius: 34, background: "#0D0F10", boxShadow: `inset 0 3px 8px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.1), 0 0 60px ${spill}22` }} />
      <div style={{ position: "absolute", left: screen.l, top: screen.t, width: sw, height: sh, borderRadius: 22, overflow: "hidden", background: `radial-gradient(ellipse 90% 70% at 50% 45%, #06150E 0%, ${PH.glass} 75%)` }}>
        {children}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 4px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(122deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.025) 24%, rgba(255,255,255,0) 38%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 30% 14% at 14% 4%, rgba(255,232,206,0.09), transparent 100%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, boxShadow: "inset 0 0 90px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(255,255,255,0.04)", pointerEvents: "none" }} />
      </div>
      {keys.length ? (
        <div style={{ position: "absolute", left: screen.l, top: bezelTop + 34, width: sw - (knob ? 150 : 0), height: screen.b - 70, display: "flex", gap: 22, alignItems: "center" }}>
          {keys.map((k) => (
            <div key={k} style={{ flex: 1, height: "100%", maxHeight: 96, borderRadius: 22, background: "linear-gradient(170deg, #3A3F43, #222528)", boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.12), inset -3px -4px 8px rgba(0,0,0,0.5), 4px 8px 14px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <KeyIcon kind={k} />
            </div>
          ))}
        </div>
      ) : null}
      {knob ? (
        <div style={{ position: "absolute", left: w - screen.r - 118, top: bezelTop + 26, width: 112, height: 112, borderRadius: 56, background: "repeating-conic-gradient(#2E3236 0deg 6deg, #1C1F22 6deg 12deg)", boxShadow: "6px 10px 18px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(255,255,255,0.06)" }}>
          <div style={{ position: "absolute", left: 16, top: 16, right: 16, bottom: 16, borderRadius: 40, background: "radial-gradient(circle at 35% 30%, #50565B, #26292C 70%)", boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.14)" }} />
        </div>
      ) : null}
      {badge}
      <div style={{ position: "absolute", left: screen.l + 6, top: screen.t - 54, width: 12, height: 12, borderRadius: 6, background: "#3BE07A", boxShadow: "0 0 10px #3BE07A" }} />
    </div>
  );
};

export const Room: React.FC<{ f: number; alarm?: { color: string; k: number }; spill?: string }> = ({ f, alarm, spill = PH.green }) => {
  const drift = Math.sin(f / 90) * 6;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #10151C 0%, #0B0F14 55%, #080A0E 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 46% at 2% 0%, rgba(255,190,130,0.46), rgba(255,170,110,0.14) 45%, transparent 72%)" }} />
      <div style={{ position: "absolute", right: -40, top: -60, width: 360, height: 900, transform: `translateY(${drift}px) skewY(-8deg)`, background: "repeating-linear-gradient(180deg, rgba(160,190,240,0) 0px, rgba(160,190,240,0.2) 5px, rgba(160,190,240,0.2) 18px, rgba(160,190,240,0) 23px, rgba(160,190,240,0) 44px)", opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 18, top: 0, width: 14, height: 1920, background: "linear-gradient(90deg, #3A4048, #8A939C 45%, #2B3036)", opacity: 0.55, filter: "blur(1.5px)" }} />
      <div style={{ position: "absolute", left: -60, top: 40, width: 150, height: 230, borderRadius: 40, background: "linear-gradient(160deg, rgba(200,225,240,0.20), rgba(120,150,170,0.06))", filter: "blur(4px)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 50% 48%, ${spill}24, transparent 70%)` }} />
      {alarm && alarm.k > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 16% at 50% 4%, ${alarm.color}, transparent 80%)`, opacity: 0.22 + 0.22 * alarm.k }} /> : null}
      <div style={{ position: "absolute", left: -80, right: -80, bottom: -40, height: 260, borderRadius: "50% 50% 0 0 / 30% 30% 0 0", background: "linear-gradient(180deg, #2A3542 0%, #1A222B 40%, #10151B 100%)", boxShadow: "inset 0 10px 30px rgba(160,190,220,0.12)" }} />
      <div style={{ position: "absolute", left: 120, bottom: 120, width: 520, height: 30, borderRadius: 15, background: "rgba(170,200,230,0.07)", filter: "blur(10px)", transform: "rotate(-4deg)" }} />
    </AbsoluteFill>
  );
};

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const RatePanel: React.FC<{ f: number; x: number; y: number; w: number; beat: number; color: string; label: string; word: { text: string; at: number }; level: number }> = ({ f, x, y, w, beat, color, label, word, level }) => {
  const p = tween(f, word.at, word.at + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color, letterSpacing: "0.06em", textShadow: `0 0 12px ${color}66` }}>{label}</div>
        <div style={{ flex: 1 }} />
        <HeartGlyph f={f} beat={beat} color={color} size={64} />
      </div>
      <div style={{ marginTop: 18, fontFamily: FONT.display, fontWeight: 760, fontSize: 60, lineHeight: 1.05, letterSpacing: "-0.035em", color, opacity: 0.4 + 0.6 * p, transform: `translateY(${(1 - p) * 12}px)`, textShadow: `0 0 16px ${color}aa, 0 0 40px ${color}44`, whiteSpace: "nowrap" }}>{word.text}</div>
      <div style={{ marginTop: 24 }}>
        <Ladder level={level} color={color} w={w} h={34} n={8} />
      </div>
    </div>
  );
};

export const Satellite: React.FC<{ f: number; id: string; domain: string; rhythm: Rhythm; tints: Tint[]; tag: string; tagColor: string; warm: number; phase?: number; w?: number; h?: number }> = ({ f, id, domain, rhythm: r, tints, tag, tagColor, warm, phase = 0, w = 520, h = 860 }) => {
  const screen = { l: 26, t: 56, r: 26, b: 150 };
  const sw = w - screen.l - screen.r;
  const color = tintAt(f, tints);
  return (
    <Housing
      w={w}
      h={h}
      screen={screen}
      spill={color}
      badge={<Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: (w - 190) / 2, top: h - screen.b + 52, width: 190, opacity: 0.62 }} />}
    >
      <div style={{ position: "absolute", left: 20, top: 18, fontFamily: FONT.ui, fontWeight: 720, fontSize: 45, color, letterSpacing: "-0.005em", whiteSpace: "nowrap", textShadow: `0 0 14px ${color}77` }}>{domain}</div>
      <Divider y={90} x={16} w={sw - 32} />
      <div style={{ position: "absolute", left: 20, top: 110, width: sw - 40, display: "flex", alignItems: "center", gap: 16 }}>
        <Pill text={tag} color={tagColor} size={44} />
        <div style={{ flex: 1 }} />
        <HeartGlyph f={f} beat={lastBeat(f, r)} color={color} size={58} />
      </div>
      <Sweep f={f} id={id} rhythm={r} wave="ecg" x={14} y={210} w={sw - 28} h={300} tints={tints} window={120} gain={0.42} base={0.66} phase={phase} stroke={5} />
      <div style={{ position: "absolute", left: 20, top: 560, width: sw - 40 }}>
        <Ladder level={warm} color={tagColor} w={sw - 40} h={34} n={10} />
      </div>
    </Housing>
  );
};

export const ScreenTabs: React.FC<{ y: number; w: number; active?: number }> = ({ y, w, active = 0 }) => {
  const icons = ["bell", "home", "pause", "menu", "moon"];
  return (
    <div style={{ position: "absolute", left: 20, top: y, width: w - 40, height: 92, display: "flex", gap: 14 }}>
      {icons.map((k, i) => (
        <div key={k} style={{ flex: 1, borderRadius: 16, border: `2px solid rgba(77,255,150,${i === active ? 0.5 : 0.18})`, background: i === active ? "rgba(77,255,150,0.1)" : "rgba(77,255,150,0.03)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <KeyIcon kind={k} color={i === active ? PH.green : "rgba(77,255,150,0.55)"} />
        </div>
      ))}
    </div>
  );
};

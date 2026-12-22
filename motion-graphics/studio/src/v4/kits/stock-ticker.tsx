import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from "remotion";
import { C, SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const tickerFonts = delayRender("ticker fonts");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "TickerMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(tickerFonts));

export const MONO = "TickerMono";
export const BG = "#070B12";
export const PANEL = "#0E1520";
export const EDGE = "#1E2A3C";
export const GRID = "#172131";
export const TEXT = "#E8EEF6";
export const MUTED = "#6F7E96";
export const UP = C.success;
export const DOWN = "#F2475C";
export const AMBER = "#F4B740";
export const BLUE = "#4A8EDB";

export type Tone = "up" | "down" | "flat" | "brand";
export const toneColor = (t: Tone) => (t === "up" ? UP : t === "down" ? DOWN : t === "brand" ? BLUE : MUTED);

export const Terminal: React.FC<{ f: number; alarm?: number; calm?: number }> = ({ f, alarm = 0, calm = 0 }) => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`, backgroundSize: "60px 60px", opacity: 0.35, transform: `translateY(${(f * 0.4) % 60}px)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 40%, ${DOWN} 0%, transparent 70%)`, opacity: alarm * 0.28 }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 45%, ${UP} 0%, transparent 70%)`, opacity: calm * 0.16 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);

export const Panel: React.FC<{ x?: number; y: number; w?: number; h: number; label?: string; glow?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 70, y, w = 940, h, label, glow, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, background: `linear-gradient(180deg, #111A27, ${PANEL})`, boxShadow: `0 30px 60px rgba(0,0,0,0.5), inset 0 0 0 2px ${EDGE}${glow ? `, 0 0 60px ${glow}` : ""}`, overflow: "hidden", ...style }}>
    {label ? <div style={{ position: "absolute", left: 30, top: 20, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: MUTED }}>{label}</div> : null}
    {children}
  </div>
);

export type Candle = { at: number; o: number; c: number; h: number; l: number; v: number; dur?: number; wide?: number };

export const risingCandles = (seed: string, n: number, from: number, to: number, startAt: number, step: number, prefill = 0): Candle[] => {
  const out: Candle[] = [];
  let prev = from;
  for (let i = 0; i < n; i++) {
    const r = (k: number) => random(`${seed}-${i}-${k}`);
    const trend = from + ((to - from) * (i + 1)) / n;
    const down = r(1) < 0.28;
    const c = down ? prev - 0.01 - r(2) * 0.03 : trend + (r(3) - 0.3) * 0.04;
    const o = prev;
    out.push({ at: i < prefill ? -60 + i : startAt + (i - prefill) * step, o, c, h: Math.max(o, c) + r(4) * 0.03, l: Math.min(o, c) - r(5) * 0.03, v: 0.2 + (i / n) * 0.45 + r(6) * 0.12 });
    prev = c;
  }
  return out;
};

export const CandleChart: React.FC<{ f: number; candles: Candle[]; w: number; h: number; volH?: number; slots?: number; symbol?: string; limit?: { at: number; v: number }; fade?: number }> = ({ f, candles, w, h, volH = 170, slots = 26, symbol, limit, fade = 0 }) => {
  const top = 70;
  const chartH = h - volH - top - 30;
  const py = (v: number) => top + (1 - v) * chartH;
  const vy = h - 20;
  const shown = candles.filter((c) => f >= c.at);
  const growN = shown.reduce((acc, c) => acc + expoOut(lin(f, c.at, c.at + 10)), 0);
  const slotW = (w - 280) / Math.min(slots, Math.max(14, growN + 1));
  const last = shown[shown.length - 1];
  const lastP = last ? expoOut(lin(f, last.at, last.at + (last.dur ?? 8))) : 1;
  const lastClose = last ? last.o + (last.c - last.o) * lastP + (lastP >= 1 ? Math.sin(f / 4) * 0.004 : 0) : 0.5;
  const down = last ? last.c < last.o : false;
  const lineCol = down ? DOWN : UP;
  const pts = shown.map((c, i) => {
    const p = i === shown.length - 1 ? lastP : 1;
    return `${(i + 0.5) * slotW},${py(c.o + (c.c - c.o) * p)}`;
  });
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - fade }}>
      <defs>
        <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={lineCol} stopOpacity={0.28} />
          <stop offset="1" stopColor={lineCol} stopOpacity={0} />
        </linearGradient>
      </defs>
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={`g${i}`} x1={0} x2={w} y1={top + (i * chartH) / 5} y2={top + (i * chartH) / 5} stroke={GRID} strokeWidth={2} />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`gv${i}`} y1={top} y2={vy} x1={(i * w) / 6} x2={(i * w) / 6} stroke={GRID} strokeWidth={2} />
      ))}
      <line x1={0} x2={w} y1={h - volH - 10} y2={h - volH - 10} stroke={EDGE} strokeWidth={2} />
      {pts.length > 1 ? <polygon points={`${pts.join(" ")} ${(shown.length - 0.5) * slotW},${h - volH - 10} ${0.5 * slotW},${h - volH - 10}`} fill="url(#area-fill)" /> : null}
      {limit && f >= limit.at ? (
        <g opacity={clamp((f - limit.at) / 10)}>
          <rect x={0} y={vy - limit.v * (volH - 20)} width={w} height={limit.v * (volH - 20)} fill={UP} opacity={0.08} />
          <line x1={0} x2={w * lin(f, limit.at, limit.at + 14)} y1={vy - limit.v * (volH - 20)} y2={vy - limit.v * (volH - 20)} stroke={UP} strokeWidth={4} strokeDasharray="16 10" />
        </g>
      ) : null}
      {shown.map((c, i) => {
        const p = expoOut(lin(f, c.at, c.at + (c.dur ?? 8)));
        const close = c.o + (c.c - c.o) * p;
        const col = c.c >= c.o ? UP : DOWN;
        const x = (i + 0.5) * slotW;
        const bw = slotW * 0.62 * (c.wide ?? 1);
        const y0 = py(Math.max(c.o, close));
        const y1 = py(Math.min(c.o, close));
        const vh = c.v * (volH - 20) * expoOut(lin(f, c.at, c.at + 10));
        const over = limit && f >= limit.at && c.v > limit.v;
        return (
          <g key={i}>
            {c.wide ? <rect x={x - bw} y={y0 - 20} width={bw * 2} height={Math.max(4, y1 - y0) + 40} rx={bw} fill={col} opacity={0.25} style={{ filter: "blur(18px)" }} /> : null}
            <line x1={x} x2={x} y1={py(Math.max(c.o, close) + (c.h - Math.max(c.o, c.c)) * p)} y2={py(Math.min(c.o, close) - (Math.min(c.o, c.c) - c.l) * p)} stroke={col} strokeWidth={4} opacity={0.9} />
            <rect x={x - bw / 2} y={y0} width={bw} height={Math.max(4, y1 - y0)} rx={3} fill={col} />
            <rect x={x - bw / 2} y={vy - vh} width={bw} height={vh} rx={3} fill={over ? DOWN : col} opacity={0.55} />
          </g>
        );
      })}
      {last ? (
        <g>
          <line x1={0} x2={w} y1={py(lastClose)} y2={py(lastClose)} stroke={lineCol} strokeWidth={3} strokeDasharray="10 8" opacity={0.7} />
          <circle cx={(shown.length - 0.5) * slotW} cy={py(lastClose)} r={14 + Math.sin(f / 4) * 3} fill={lineCol} opacity={0.35} />
          <circle cx={(shown.length - 0.5) * slotW} cy={py(lastClose)} r={8} fill={lineCol} />
          {symbol ? (
            <g transform={`translate(${w - 20} ${py(lastClose)})`}>
              <rect x={-270} y={-34} width={270} height={68} rx={12} fill={lineCol} />
              <text x={-135} y={14} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={40} fill="#06101A">{`${down ? "▼" : "▲"} ${symbol}`}</text>
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
};

export const lineSeries = (seed: string, n: number, warm = 0.3) =>
  Array.from({ length: n }).map((_, i) => {
    const x = i / (n - 1);
    const ramp = x < warm ? (x / warm) * (x / warm) * 0.12 : 0.12 + ((x - warm) / (1 - warm)) * 0.52;
    return 0.14 + ramp + (random(`${seed}-${i}`) - 0.5) * 0.05;
  });

export const LineRow: React.FC<{ f: number; at: number; y: number; h: number; w?: number; name: string; series: number[]; drawFrom: number; drawTo: number; warmAt?: number; warm?: number; limitAt?: number; limit?: number; color?: string }> = ({ f, at, y, h, w = 940, name, series, drawFrom, drawTo, warmAt, warm = 0.3, limitAt, limit = 0.95, color = UP }) => {
  if (f < at) return null;
  const k = expoOut(lin(f, at, at + 14));
  const left = 340;
  const cw = w - left - 40;
  const draw = clamp(lin(f, drawFrom, drawTo));
  const n = Math.max(2, Math.ceil(draw * (series.length - 1)) + 1);
  const pts = series.slice(0, n).map((v, i) => {
    const x = left + (i / (series.length - 1)) * cw;
    return [Math.min(x, left + draw * cw), y + h - 16 - v * (h - 32)] as [number, number];
  });
  const tip = pts[pts.length - 1] ?? [left, y + h / 2];
  const warmK = warmAt === undefined ? 0 : clamp((f - warmAt) / 12);
  const limK = limitAt === undefined ? 0 : lin(f, limitAt, limitAt + 14);
  const limY = y + h - 16 - limit * (h - 32);
  return (
    <g opacity={clamp((f - at) / 6)} transform={`translate(${(1 - k) * 80} 0)`}>
      <line x1={30} x2={w - 30} y1={y + h} y2={y + h} stroke={EDGE} strokeWidth={2} />
      <text x={34} y={y + h / 2 + 4} fontFamily={MONO} fontWeight={800} fontSize={62} fill={TEXT}>{name}</text>
      <text x={34} y={y + h / 2 + 52} fontFamily={MONO} fontWeight={700} fontSize={40} fill={color}>▲ STEADY</text>
      {warmK > 0 ? <rect x={left} y={y + 10} width={cw * warm} height={(h - 20) * warmK} rx={10} fill={AMBER} opacity={0.22} /> : null}
      {limK > 0 ? <line x1={left} x2={left + cw * limK} y1={limY} y2={limY} stroke={AMBER} strokeWidth={4} strokeDasharray="14 10" opacity={0.85} /> : null}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <polygon points={`${pts.map((p) => p.join(",")).join(" ")} ${tip[0]},${y + h - 4} ${left},${y + h - 4}`} fill={color} opacity={0.1} />
      <circle cx={tip[0]} cy={tip[1]} r={16 + Math.sin(f / 5) * 3} fill={color} opacity={0.3} />
      <circle cx={tip[0]} cy={tip[1]} r={9} fill={color} />
    </g>
  );
};

export type TapeItem = { text: string; tone: Tone };

export const Tape: React.FC<{ f: number; sets: { at: number; items: TapeItem[] }[]; y: number; speed?: number }> = ({ f, sets, y, speed = 6 }) => {
  const idx = sets.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);
  const cur = sets[idx];
  const prev = idx > 0 ? sets[idx - 1] : undefined;
  const p = idx > 0 && cur ? inOut(lin(f, cur.at, cur.at + 10)) : 1;
  const row = (items: TapeItem[], off: number, op: number) => {
    const loop = [...items, ...items, ...items, ...items];
    return (
      <div style={{ position: "absolute", left: 0, top: 0, height: 110, display: "flex", alignItems: "center", whiteSpace: "nowrap", transform: `translate(${-((f * speed) % 1600)}px, ${off}px)`, opacity: op }}>
        {loop.map((it, i) => (
          <span key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 52, color: toneColor(it.tone), marginRight: 70 }}>{it.text}</span>
        ))}
      </div>
    );
  };
  const bad = cur?.items.every((i) => i.tone === "down") ?? false;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 110, background: bad ? "rgba(60,8,16,0.95)" : "#0B111B", borderTop: `3px solid ${bad ? DOWN : EDGE}`, borderBottom: `3px solid ${bad ? DOWN : EDGE}`, overflow: "hidden", zIndex: 20 }}>
      {prev && p < 1 ? row(prev.items, -110 * p, 1 - p) : null}
      {cur ? row(cur.items, 110 * (1 - p), p) : null}
    </div>
  );
};

export const Donut: React.FC<{ f: number; parts: { at: number; n: number; color: string }[]; size?: number }> = ({ f, parts, size = 120 }) => {
  const idx = parts.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);
  const cur = parts[idx] ?? { at: 0, n: 1, color: BLUE };
  const k = backOut(lin(f, cur.at, cur.at + 14));
  const r = 40;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0, transform: `rotate(-90deg) scale(${0.85 + 0.15 * k})` }}>
      <circle cx={50} cy={50} r={r} fill="none" stroke={EDGE} strokeWidth={16} />
      {Array.from({ length: cur.n }).map((_, i) => {
        const seg = circ / cur.n;
        const gap = cur.n > 1 ? 5 : 0;
        return <circle key={i} cx={50} cy={50} r={r} fill="none" stroke={cur.color} strokeWidth={16} strokeDasharray={`${Math.max(0, (seg - gap) * clamp(k))} ${circ}`} strokeDashoffset={-i * seg} opacity={1 - i * 0.1} />;
      })}
    </svg>
  );
};

export type Status = { at: number; title: string; sub: string; pill: string; tone: Tone; brand?: boolean };

export const Header: React.FC<{ f: number; items: Status[]; y?: number; h?: number; donut?: React.ReactNode }> = ({ f, items, y = 250, h = 210, donut }) => {
  const idx = items.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);
  const cur = items[idx] as Status;
  const p = idx > 0 ? expoOut(lin(f, cur.at, cur.at + 12)) : 1;
  const col = toneColor(cur.tone);
  return (
    <Panel y={y} h={h} glow={cur.tone === "down" ? "rgba(242,71,92,0.25)" : undefined}>
      <div style={{ position: "absolute", left: 30, top: 0, bottom: 0, right: 30, display: "flex", alignItems: "center", gap: 28 }}>
        {cur.brand ? (
          <div style={{ width: 120, height: 120, borderRadius: 30, background: C.brandBlue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 74, height: "auto" }} />
          </div>
        ) : (
          donut
        )}
        <div style={{ flex: 1, minWidth: 0, opacity: clamp(p * 1.4), transform: `translateY(${(1 - p) * 20}px)` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 72, color: TEXT, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{cur.title}</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: MUTED, whiteSpace: "nowrap" }}>{cur.sub}</div>
        </div>
        <div style={{ padding: "14px 26px", borderRadius: 16, background: `${col}22`, border: `3px solid ${col}`, color: col, fontFamily: MONO, fontWeight: 800, fontSize: 44, whiteSpace: "nowrap", transform: `scale(${idx > 0 ? 0.8 + 0.2 * backOut(lin(f, cur.at, cur.at + 12)) : 1})` }}>{cur.pill}</div>
      </div>
    </Panel>
  );
};

export const NewsBar: React.FC<{ f: number; items: { at: number; text: string; tone?: Tone }[]; y?: number; label?: string }> = ({ f, items, y = 1484, label = "NEWS" }) => {
  const idx = items.reduce((acc, s, i) => (f >= s.at ? i : acc), -1);
  const cur = idx >= 0 ? items[idx] : undefined;
  const prev = idx > 0 ? items[idx - 1] : undefined;
  const p = cur ? expoOut(lin(f, cur.at, cur.at + 12)) : 0;
  const line = (it: { text: string; tone?: Tone }, off: number, op: number) => (
    <div style={{ position: "absolute", left: 210, right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", transform: `translateY(${off}px)`, opacity: op, fontFamily: SANS, fontWeight: 800, fontSize: Math.max(56, Math.min(62, 700 / (it.text.length * 0.58))), letterSpacing: "-0.01em", color: it.tone ? toneColor(it.tone) : TEXT, whiteSpace: "nowrap" }}>{it.text}</div>
  );
  const tone = cur?.tone ?? "flat";
  return (
    <Panel y={y} h={170}>
      <div style={{ position: "absolute", left: 30, top: 48, width: 150, height: 74, borderRadius: 14, background: tone === "down" ? DOWN : tone === "up" ? UP : tone === "brand" ? BLUE : "#2A3548", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#06101A", letterSpacing: "0.08em" }}>{label}</div>
      {prev && p < 1 ? line(prev, -80 * p, 1 - p) : null}
      {cur ? line(cur, 80 * (1 - p), p) : null}
    </Panel>
  );
};

export const BigStamp: React.FC<{ f: number; at: number; text: string; x: number; y: number; color?: string; rot?: number; size?: number; outAt?: number }> = ({ f, at, text, x, y, color = DOWN, rot = -10, size = 170, outAt }) => {
  if (f < at || (outAt !== undefined && f >= outAt + 10)) return null;
  const p = expoOut(lin(f, at, at + 7));
  const out = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 30, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2 - p})`, opacity: clamp((f - at) / 3) * (1 - out) }}>
      <div style={{ border: `${size * 0.08}px solid ${color}`, borderRadius: size * 0.14, padding: `${size * 0.06}px ${size * 0.26}px`, fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", color, background: "rgba(40,4,10,0.55)", boxShadow: `0 0 60px ${color}66` }}>{text}</div>
    </div>
  );
};

export const Flash: React.FC<{ f: number; at: number; color?: string; dur?: number; max?: number }> = ({ f, at, color = DOWN, dur = 16, max = 0.5 }) => {
  if (f < at || f > at + dur) return null;
  return <AbsoluteFill style={{ background: color, opacity: (1 - (f - at) / dur) * max, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

export const Shake: React.FC<{ f: number; at: number; amount?: number; len?: number; children: React.ReactNode }> = ({ f, at, amount = 14, len = 12, children }) => {
  const k = f >= at && f < at + len ? (1 - (f - at) / len) * amount : 0;
  const dx = k ? (random(`stx${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`sty${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export type Shot = { at: number; s: number; x?: number; y?: number };

export const termCam = (f: number, shots: Shot[], len = 24) => {
  let cur = shots[0] ?? { at: 0, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const m = (a: number, b: number) => a + (b - a) * p;
  return `translate(540px, 960px) scale(${m(prev.s, cur.s)}) translate(${-m(prev.x ?? 540, cur.x ?? 540)}px, ${-m(prev.y ?? 960, cur.y ?? 960)}px)`;
};

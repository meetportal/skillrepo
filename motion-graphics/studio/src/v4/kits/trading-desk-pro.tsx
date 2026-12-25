import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from "remotion";
import { chunkWords, EASE, FONT, settle, snap, tween, type Word } from "./premium";

const deskFonts = delayRender("desk mono");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "DeskMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(deskFonts));

export const MONO = "DeskMono";

export const DESK = {
  glass: "#05080D",
  panel: "#0A1018",
  panelHi: "#111A26",
  edge: "rgba(150,180,220,0.14)",
  grid: "rgba(150,180,220,0.075)",
  text: "#EAF0F7",
  muted: "#7F8CA3",
  up: "#2EE58A",
  upDeep: "#0C7A45",
  down: "#FF3D52",
  downDeep: "#8E1220",
  amber: "#FFB547",
  brand: "#4C9BFF",
  ink: "#04110A",
};

export const SCREEN = { l: 12, r: 1068, top: 150, topMid: 180, bot: 1745, botMid: 1715, bezel: 26 };

const arc = (l: number, r: number, y: number, mid: number) => `${l},${y} Q ${(l + r) / 2},${2 * mid - y} ${r},${y}`;

export const screenPath = (grow = 0) => {
  const l = SCREEN.l - grow;
  const r = SCREEN.r + grow;
  const top = SCREEN.top - grow;
  const topMid = SCREEN.topMid - grow;
  const bot = SCREEN.bot + grow;
  const botMid = SCREEN.botMid + grow;
  return `M ${arc(l, r, top, topMid)} L ${r},${bot} Q ${(l + r) / 2},${2 * botMid - bot} ${l},${bot} Z`;
};

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", opacity: 0 }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const DeskRoom: React.FC<{ f: number; spill: string; alarm?: number }> = ({ f, spill, alarm = 0 }) => {
  const flick = 0.92 + 0.08 * Math.sin(f / 23) * Math.sin(f / 7.3);
  const bokeh = Array.from({ length: 16 }, (_, i) => ({
    x: 640 + random(`bx${i}`) * 820,
    y: -260 + random(`by${i}`) * 380,
    r: 18 + random(`br${i}`) * 42,
    c: ["255,196,120", "120,170,255", "255,120,110", "160,220,255"][i % 4]!,
    o: 0.18 + random(`bo${i}`) * 0.3,
  }));
  return (
    <div style={{ position: "absolute", left: -500, top: -500, width: 2080, height: 3100 }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0B0E14 0%, #090B10 50%, #07080B 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1500, height: 1300, background: "radial-gradient(ellipse 60% 55% at 22% 30%, rgba(255,178,110,0.34), rgba(255,160,100,0.10) 45%, transparent 75%)", opacity: flick }} />
      <div style={{ position: "absolute", left: 1150, top: 160, width: 1000, height: 560, borderRadius: 18, background: "linear-gradient(180deg, #0D1420, #0A0F18)", boxShadow: "inset 0 0 0 10px #12161D" }}>
        {bokeh.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x - 650 - b.r, top: b.y + 260 - b.r, width: b.r * 2, height: b.r * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${b.c},${b.o}) 0%, rgba(${b.c},${b.o * 0.5}) 45%, rgba(${b.c},0) 70%)` }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, height: 1900, background: `radial-gradient(ellipse 52% 46% at 50% 50%, ${spill}2E, transparent 72%)` }} />
      {alarm > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 2300, background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,40,60,${0.34 * alarm}), transparent 75%)` }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 2250, height: 900, background: "linear-gradient(180deg, #1A140F 0%, #120E0B 30%, #0A0807 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 2250, height: 900, background: "repeating-linear-gradient(90deg, rgba(255,220,180,0.025) 0 3px, transparent 3px 41px, rgba(0,0,0,0.05) 41px 44px, transparent 44px 97px)" }} />
      <div style={{ position: "absolute", left: 300, right: 300, top: 2252, height: 260, background: `radial-gradient(ellipse 50% 60% at 50% 0%, ${alarm > 0.5 ? "rgba(255,60,80,0.32)" : `${spill}40`}, transparent 80%)` }} />
    </div>
  );
};

export const DeskFront: React.FC<{ spill: string }> = ({ spill }) => (
  <>
    <div style={{ position: "absolute", left: 460, top: 1736, width: 160, height: 40, background: "linear-gradient(90deg, #15171B, #2A2E35 50%, #15171B)", borderRadius: 6 }} />
    <div style={{ position: "absolute", left: 110, top: 1796, width: 860, height: 220, borderRadius: 22, background: "linear-gradient(180deg, #1C1F25, #111317)", boxShadow: "0 30px 60px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.08)" }}>
      <div style={{ position: "absolute", left: 26, right: 26, top: 22, bottom: 22, borderRadius: 10, background: "repeating-linear-gradient(90deg, #23272E 0 52px, #121418 52px 60px)", WebkitMaskImage: "repeating-linear-gradient(180deg, #000 0 40px, transparent 40px 48px)" }} />
      <div style={{ position: "absolute", left: 26, right: 26, top: 22, bottom: 22, background: `linear-gradient(180deg, ${spill}22, transparent 60%)` }} />
    </div>
    <div style={{ position: "absolute", left: 910, top: 1740, width: 150, height: 190, borderRadius: "14px 14px 30px 30px", background: "linear-gradient(90deg, #2A1E18 0%, #4A3428 40%, #2B1F19 100%)", boxShadow: "20px 30px 40px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", left: 10, right: 10, top: 8, height: 22, borderRadius: "50%", background: "radial-gradient(ellipse, #120B07 50%, #3A2A20 70%)" }} />
      <div style={{ position: "absolute", left: 140, top: 50, width: 50, height: 80, borderRadius: "0 40px 40px 0", border: "14px solid #3A2A20", borderLeft: "none" }} />
    </div>
  </>
);

export const CurvedMonitor: React.FC<{ glow: string; alarm?: number; children: React.ReactNode }> = ({ glow, alarm = 0, children }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="td-bezel" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#2B3038" />
          <stop offset="35%" stopColor="#15181D" />
          <stop offset="100%" stopColor="#0B0D10" />
        </linearGradient>
      </defs>
      <path d={screenPath(SCREEN.bezel + 30)} fill="rgba(0,0,0,0.6)" transform="translate(24 40)" style={{ filter: "blur(18px)" }} />
      <path d={screenPath(SCREEN.bezel)} fill="url(#td-bezel)" />
      <path d={screenPath(SCREEN.bezel - 2)} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={2} />
      <path d={screenPath(3)} fill="#020305" />
      <rect x={470} y={SCREEN.bot + SCREEN.bezel - 30} width={140} height={110} fill="#14171C" />
      <circle cx={540} cy={SCREEN.botMid + 13} r={4} fill={glow} opacity={0.9} />
    </svg>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `path('${screenPath()}')`, background: `radial-gradient(ellipse 80% 60% at 50% 42%, #0A121C 0%, ${DESK.glass} 80%)` }}>
      {children}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 9%, rgba(0,0,0,0) 91%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(117deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.022) 26%, rgba(255,255,255,0) 40%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: -100, top: 60, width: 700, height: 300, background: "radial-gradient(ellipse 50% 40% at 40% 40%, rgba(255,214,170,0.07), transparent 100%)", pointerEvents: "none" }} />
      {alarm > 0 ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 62% 54% at 50% 46%, transparent 55%, rgba(255,40,60,0.55) 100%)", opacity: alarm, pointerEvents: "none" }} /> : null}
    </div>
  </>
);

export const TopBar: React.FC<{ f: number; tabs: string[]; active: number; live: string; y?: number; x?: number; w?: number }> = ({ f, tabs, active, live, y = 196, x = 60, w = 960 }) => (
  <div style={{ position: "absolute", left: x, width: w, top: y, height: 60, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: DESK.muted }}>
    {tabs.map((t, i) => (
      <div key={t} style={{ padding: "8px 18px", borderRadius: 10, background: i === active ? DESK.panelHi : "transparent", color: i === active ? DESK.text : DESK.muted, boxShadow: i === active ? `inset 0 -3px 0 ${live}` : "none" }}>
        {t}
      </div>
    ))}
    <div style={{ flex: 1 }} />
    <div style={{ width: 14, height: 14, borderRadius: 7, background: live, boxShadow: `0 0 12px ${live}`, opacity: 0.6 + 0.4 * Math.cos(f / 6) }} />
    <div style={{ color: live }}>LIVE</div>
  </div>
);

export const TickerHeader: React.FC<{
  f: number;
  symbol: string;
  name: string;
  label: string;
  price: string;
  change: string;
  tone: string;
  flashAt?: number[];
  y?: number;
  x?: number;
  w?: number;
}> = ({ f, symbol, name, label, price, change, tone, flashAt = [], y = 282, x = 60, w = 960 }) => {
  const flash = flashAt.reduce((m, a) => Math.max(m, f >= a && f < a + 16 ? 1 - (f - a) / 16 : 0), 0);
  return (
    <div style={{ position: "absolute", left: x, width: w, top: y, height: 176 }}>
      <div style={{ position: "absolute", left: 0, top: 0, display: "flex", alignItems: "baseline", gap: 18, whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 86, letterSpacing: "-0.04em", color: DESK.text }}>{symbol}</span>
        <span style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 50, color: DESK.muted }}>·</span>
        <span style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 50, letterSpacing: "-0.03em", color: DESK.text }}>{name}</span>
      </div>
      <div style={{ position: "absolute", left: 2, top: 108, fontFamily: MONO, fontWeight: 800, fontSize: 40, letterSpacing: "0.14em", color: DESK.amber }}>{label}</div>
      <div style={{ position: "absolute", right: 0, top: 4, textAlign: "right" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 76, letterSpacing: "-0.035em", color: tone, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${24 + 30 * flash}px ${tone}${flash > 0 ? "AA" : "55"}` }}>{price}</div>
        <div style={{ display: "inline-block", marginTop: 4, padding: "6px 18px", borderRadius: 12, background: tone, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 42, transform: `scale(${1 + 0.08 * flash})`, transformOrigin: "100% 50%" }}>{change}</div>
      </div>
    </div>
  );
};

export type Candle = { s: number; e: number; v: number; wide?: number };

export const candleGrid = (from: number, to: number, period: number, merges: { s: number; e: number; wide?: number }[], vol: (t: number) => number) => {
  const out: Candle[] = [];
  let t = from;
  while (t < to) {
    const m = merges.find((x) => x.s === t);
    if (m) {
      out.push({ s: m.s, e: m.e, v: vol(m.s), wide: m.wide });
      t = m.e;
    } else {
      out.push({ s: t, e: t + period, v: vol(t) });
      t += period;
    }
  }
  return out;
};

export type Flag = { t: number; at: number; text: string; color: string };
export type Pop = { at: number; t: number; text: string };

export const PriceChart: React.FC<{
  f: number;
  tc: number;
  x: number;
  y: number;
  w: number;
  h: number;
  price: (t: number) => number;
  candles: Candle[];
  lo: number;
  hi: number;
  step: number;
  decimals?: number;
  leadX: number;
  pxf: number;
  tone: string;
  flags?: Flag[];
  pops?: Pop[];
  halted?: boolean;
  volH?: number;
}> = ({ f, tc, x, y, w, h, price, candles, lo, hi, step, decimals = 1, leadX, pxf, tone, flags = [], pops = [], halted = false, volH = 92 }) => {
  const axisW = 132;
  const plotW = w - axisW;
  const top = 26;
  const plotH = h - volH - top - 18;
  const yOf = (p: number) => top + ((hi - p) / (hi - lo)) * plotH;
  const xOf = (t: number) => leadX - (tc - t) * pxf;
  const tStart = tc - leadX / pxf - 12;
  const pts: string[] = [];
  for (let t = tStart; t < tc; t += 2) pts.push(`${xOf(t).toFixed(1)},${yOf(price(t)).toFixed(1)}`);
  pts.push(`${leadX.toFixed(1)},${yOf(price(tc)).toFixed(1)}`);
  const line = `M ${pts.join(" L ")}`;
  const area = `${line} L ${leadX},${top + plotH} L ${xOf(tStart)},${top + plotH} Z`;
  const grid: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid.push(v);
  const leadY = yOf(price(tc));
  const ring = ((f % 30) / 30);
  const blink = halted ? 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(f / 5)) : 1;
  const slotW = 9 * pxf;
  const vMax = 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, overflow: "hidden", background: "linear-gradient(180deg, rgba(17,26,38,0.92), rgba(8,12,18,0.96))", boxShadow: `inset 0 0 0 2px ${DESK.edge}, inset 0 2px 0 rgba(255,255,255,0.05)` }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="td-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tone} stopOpacity={0.42} />
            <stop offset="70%" stopColor={tone} stopOpacity={0.06} />
            <stop offset="100%" stopColor={tone} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="td-halo">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
            <stop offset="25%" stopColor={tone} stopOpacity={0.7} />
            <stop offset="100%" stopColor={tone} stopOpacity={0} />
          </radialGradient>
          <clipPath id="td-plot">
            <rect x={0} y={top} width={plotW} height={plotH + 4} />
          </clipPath>
        </defs>
        {grid.map((v) => (
          <line key={v} x1={0} x2={plotW} y1={yOf(v)} y2={yOf(v)} stroke={DESK.grid} strokeWidth={2} />
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const t = Math.floor(tc / 60) * 60 - i * 60;
          const gx = xOf(t);
          return gx > 0 && gx < plotW ? <line key={i} x1={gx} x2={gx} y1={top} y2={h - 10} stroke={DESK.grid} strokeWidth={2} strokeDasharray="4 10" /> : null;
        })}
        <g clipPath="url(#td-plot)">
          <path d={area} fill="url(#td-area)" />
          {candles.map((c, i) => {
            if (c.s > tc || c.e < tStart) return null;
            const end = Math.min(c.e, tc);
            const o = price(c.s);
            const cl = price(end);
            let hh = Math.max(o, cl);
            let ll = Math.min(o, cl);
            for (let t = c.s; t <= end; t += 1) {
              const p = price(t);
              hh = Math.max(hh, p);
              ll = Math.min(ll, p);
            }
            const wick = (hi - lo) * 0.035;
            hh += random(`wh${c.s}`) * wick;
            ll -= random(`wl${c.s}`) * wick;
            const up = cl >= o;
            const col = up ? DESK.up : DESK.down;
            const cx = xOf((c.s + c.e) / 2);
            const bw = slotW * 0.58 * (c.wide ?? 1);
            const by = yOf(Math.max(o, cl));
            const bh = Math.max(3, yOf(Math.min(o, cl)) - by);
            return (
              <g key={i}>
                {c.wide ? <rect x={cx - bw / 2 - 14} y={by - 14} width={bw + 28} height={bh + 28} rx={12} fill={col} opacity={0.18} /> : null}
                {c.wide ? <rect x={cx - bw / 2 - 6} y={by - 6} width={bw + 12} height={bh + 12} rx={8} fill={col} opacity={0.3} /> : null}
                <line x1={cx} x2={cx} y1={yOf(hh)} y2={yOf(ll)} stroke={col} strokeWidth={c.wide ? 5 : 3} opacity={0.9} />
                <rect x={cx - bw / 2} y={by} width={bw} height={bh} rx={3} fill={col} opacity={c.wide ? 1 : 0.82} />
              </g>
            );
          })}
          <path d={line} fill="none" stroke={tone} strokeWidth={20} opacity={0.1} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line} fill="none" stroke={tone} strokeWidth={10} opacity={0.22} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line} fill="none" stroke={tone} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line} fill="none" stroke="#FFFFFF" strokeWidth={1.6} opacity={0.55} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        {candles.map((c, i) => {
          if (c.s > tc || c.e < tStart) return null;
          const cx = xOf((c.s + c.e) / 2);
          const bw = slotW * 0.58 * (c.wide ?? 1);
          const vh = (c.v / vMax) * (volH - 10) * Math.min(1, (tc - c.s + 1) / 6);
          const up = price(Math.min(c.e, tc)) >= price(c.s);
          return <rect key={`v${i}`} x={cx - bw / 2} y={h - 10 - vh} width={bw} height={vh} rx={2} fill={up ? DESK.up : DESK.down} opacity={c.wide ? 0.85 : 0.4} />;
        })}
        <line x1={leadX} x2={plotW} y1={leadY} y2={leadY} stroke={tone} strokeWidth={2} strokeDasharray="8 8" opacity={0.7} />
        <circle cx={leadX} cy={leadY} r={10 + ring * 34} fill="none" stroke={tone} strokeWidth={3} opacity={(1 - ring) * 0.6 * blink} />
        <circle cx={leadX} cy={leadY} r={34} fill="url(#td-halo)" opacity={blink} />
        <circle cx={leadX} cy={leadY} r={8} fill="#FFFFFF" opacity={blink} />
        <line x1={plotW} x2={plotW} y1={0} y2={h} stroke={DESK.edge} strokeWidth={2} />
      </svg>
      {grid.map((v) =>
        Math.abs(yOf(v) - leadY) > 40 && yOf(v) > top + 10 && yOf(v) < top + plotH ? (
          <div key={v} style={{ position: "absolute", left: plotW + 16, top: yOf(v) - 18, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: DESK.muted }}>
            {v.toFixed(decimals)}
          </div>
        ) : null,
      )}
      <div style={{ position: "absolute", left: plotW + 6, top: Math.max(top, Math.min(top + plotH - 30, leadY - 28)), width: axisW - 14, height: 56, borderRadius: 10, background: tone, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${tone}88` }}>
        {price(tc).toFixed(2)}
      </div>
      {flags.map((fl) => {
        if (f < fl.at) return null;
        const p = snap(f, fl.at);
        const fx = xOf(fl.t);
        const fy = yOf(price(fl.t));
        const boxY = top + 18;
        return (
          <React.Fragment key={fl.text}>
            <div style={{ position: "absolute", left: fx - 2, top: boxY + 70, width: 4, height: Math.max(0, (fy - boxY - 90) * Math.min(1, p)), background: `repeating-linear-gradient(180deg, ${fl.color} 0 10px, transparent 10px 18px)` }} />
            <div style={{ position: "absolute", left: Math.min(fx - 30, plotW - 380), top: boxY, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: "30px 70px", opacity: Math.min(1, p * 1.5), display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 14px", borderRadius: 14, background: fl.color, boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 30px ${fl.color}66` }}>
              <svg width={34} height={40} viewBox="0 0 34 40">
                <path d="M4 2 V38" stroke={DESK.ink} strokeWidth={5} strokeLinecap="round" />
                <path d="M6 4 H30 L24 13 L30 22 H6 Z" fill={DESK.ink} />
              </svg>
              <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 46, color: DESK.ink, letterSpacing: "0.02em" }}>{fl.text}</span>
            </div>
          </React.Fragment>
        );
      })}
      {pops.map((pp) => {
        if (f < pp.at || f > pp.at + 44) return null;
        const rise = tween(f, pp.at, pp.at + 36);
        const o = tween(f, pp.at, pp.at + 5) * (1 - tween(f, pp.at + 36, pp.at + 44, EASE.in));
        const px = xOf(pp.t);
        const py = yOf(price(pp.t));
        return (
          <div key={pp.at} style={{ position: "absolute", left: px - 90, top: py - 110 - rise * 60, width: 180, display: "flex", justifyContent: "center", opacity: o }}>
            <div style={{ padding: "6px 16px", borderRadius: 12, background: DESK.up, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 44, boxShadow: `0 0 26px ${DESK.up}99` }}>{pp.text}</div>
          </div>
        );
      })}
    </div>
  );
};

export const HaltBanner: React.FC<{ f: number; at: number; x: number; y: number; w: number; title: string; sub: string; size?: number }> = ({ f, at, x, y, w, title, sub, size = 150 }) => {
  if (f < at) return null;
  const p = snap(f, at);
  const breathe = 0.5 + 0.5 * Math.cos((f - at) / 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${1.3 - 0.3 * Math.min(1, p)})`, opacity: Math.min(1, p * 2), transformOrigin: "50% 50%" }}>
      <div style={{ borderRadius: 24, background: `linear-gradient(180deg, #FF4559, ${DESK.down} 45%, #D61E33)`, padding: "18px 0 22px", textAlign: "center", boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 ${50 + 40 * breathe}px rgba(255,50,70,${0.45 + 0.25 * breathe}), inset 0 3px 0 rgba(255,255,255,0.3)` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1, color: "#FFF6F6" }}>{title}</div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontWeight: 800, fontSize: 40, letterSpacing: "0.16em", color: "#FFE1E4" }}>{sub}</div>
      </div>
    </div>
  );
};

export const MiniLine: React.FC<{ w: number; h: number; values: number[]; color: string; id: string; stroke?: number }> = ({ w, h, values, color, id, stroke = 5 }) => {
  if (values.length < 2) return null;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * w).toFixed(1)},${(h - v * h).toFixed(1)}`);
  const line = `M ${pts.join(" L ")}`;
  const last = values[values.length - 1]!;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`ml-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.36} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L ${w},${h} L 0,${h} Z`} fill={`url(#ml-${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={stroke * 2.6} opacity={0.16} strokeLinejoin="round" strokeLinecap="round" />
      <path d={line} fill="none" stroke={color} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={w} cy={h - last * h} r={stroke * 1.8} fill="#FFFFFF" />
      <circle cx={w} cy={h - last * h} r={stroke * 4} fill={color} opacity={0.25} />
    </svg>
  );
};

export const SubChart: React.FC<{
  f: number;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  values: number[];
  hotAt: number;
  downAt: number;
}> = ({ f, x, y, w, h, label, values, hotAt, downAt }) => {
  const down = f >= downAt;
  const hot = f >= hotAt;
  const p = down ? snap(f, downAt) : 0;
  const color = down ? DESK.down : DESK.up;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 24, overflow: "hidden", background: down ? "linear-gradient(180deg, #2A0B12, #14070B)" : "linear-gradient(180deg, rgba(17,26,38,0.95), rgba(8,12,18,0.98))", boxShadow: `inset 0 0 0 ${down ? 3 : 2}px ${down ? DESK.down : hot ? "rgba(234,240,247,0.5)" : DESK.edge}${down ? "" : ""}, 0 0 ${down ? 40 : 0}px rgba(255,61,82,0.35)` }}>
      <div style={{ position: "absolute", left: 24, top: 20, fontFamily: FONT.display, fontWeight: 700, fontSize: 48, letterSpacing: "-0.02em", color: hot ? DESK.text : "#B5C0D0" }}>{label}</div>
      <div style={{ position: "absolute", left: 24, top: 100, width: w - 48, height: h - 200 }}>
        <MiniLine w={w - 48} h={h - 200} values={values} color={color} id={label} stroke={4} />
      </div>
      <div style={{ position: "absolute", left: 24, bottom: 18, display: "flex", alignItems: "center", gap: 12, transform: `scale(${down ? 0.7 + 0.3 * Math.min(1.1, p) : 1})`, transformOrigin: "0 50%" }}>
        <svg width={down ? 50 : 38} height={down ? 44 : 34} viewBox="0 0 50 44">
          <path d={down ? "M4 4 H46 L25 40 Z" : "M4 40 H46 L25 4 Z"} fill={color} />
        </svg>
        <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: down ? 58 : 42, letterSpacing: "-0.02em", color: down ? DESK.down : DESK.muted }}>{down ? "DOWN" : "STEADY"}</span>
      </div>
    </div>
  );
};

export const OrderTicket: React.FC<{
  f: number;
  at: number;
  outAt: number;
  x: number;
  y: number;
  w: number;
  title: string;
  rows: { at: number; k: string; v: string }[];
  button: string;
  rejectAt: number;
  reject: string;
}> = ({ f, at, outAt, x, y, w, title, rows, button, rejectAt, reject }) => {
  if (f < at || f >= outAt) return null;
  const p = settle(f, at);
  const rj = f >= rejectAt ? snap(f, rejectAt) : 0;
  const shake = f >= rejectAt && f < rejectAt + 10 ? Math.sin((f - rejectAt) * 2.4) * (1 - (f - rejectAt) / 10) * 10 : 0;
  return (
    <div style={{ position: "absolute", left: x + shake, top: y + (1 - p) * 60, width: w, opacity: Math.min(1, p * 1.6), borderRadius: 28, background: "linear-gradient(180deg, #131C29, #0B1119)", boxShadow: `0 40px 80px rgba(0,0,0,0.7), inset 0 0 0 ${rj > 0 ? 4 : 2}px ${rj > 0 ? DESK.down : "rgba(150,180,220,0.25)"}, inset 0 2px 0 rgba(255,255,255,0.07)`, padding: "30px 40px 36px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 38, letterSpacing: "0.1em", color: DESK.muted }}>
        <span>{title}</span>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: rj > 0 ? DESK.down : DESK.amber }} />
      </div>
      <div style={{ height: 2, background: DESK.edge, margin: "16px 0 6px" }} />
      {rows.map((r) => {
        const q = tween(f, r.at, r.at + 10);
        const lit = f >= r.at;
        return (
          <div key={r.k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0", borderBottom: `2px solid ${DESK.edge}`, opacity: 0.35 + 0.65 * q }}>
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: DESK.muted }}>{r.k}</span>
            <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 58, letterSpacing: "-0.03em", color: lit ? DESK.text : DESK.muted }}>{r.v}</span>
          </div>
        );
      })}
      <div style={{ marginTop: 22, height: 104, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", background: rj > 0 ? DESK.down : DESK.upDeep, transform: `scale(${rj > 0 ? 1.12 - 0.12 * Math.min(1, rj) : 1})`, boxShadow: rj > 0 ? "0 0 50px rgba(255,61,82,0.6)" : "none" }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: rj > 0 ? 76 : 60, letterSpacing: "-0.02em", color: "#FFFFFF" }}>{rj > 0 ? reject : button}</span>
      </div>
    </div>
  );
};

export type RowTag = { at: number; text: string; color: string };
export type RowMarker = { at: number; t: number; text: string };

export const PortfolioRow: React.FC<{
  f: number;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  value: (t: number) => number;
  t0: number;
  span: number;
  tc: number;
  tags: RowTag[];
  markers?: RowMarker[];
  quiet?: { from: number; to: number; at: number };
  enterAt?: number;
}> = ({ f, x, y, w, h, name, value, t0, span, tc: tcIn, tags, markers = [], quiet, enterAt = -999 }) => {
  const tc = Math.min(tcIn, t0 + span * 0.97);
  const plotW = w - 48;
  const plotH = h - 74;
  const xOf = (t: number) => ((t - t0) / span) * plotW;
  const yOf = (v: number) => plotH - v * plotH;
  const pts: string[] = [];
  for (let t = t0; t < tc; t += 2) pts.push(`${xOf(t).toFixed(1)},${yOf(value(t)).toFixed(1)}`);
  pts.push(`${xOf(tc).toFixed(1)},${yOf(value(tc)).toFixed(1)}`);
  const line = `M ${pts.join(" L ")}`;
  let tag = tags[0]!;
  for (const t of tags) if (f >= t.at) tag = t;
  const tagPop = f >= tag.at && tag.at > enterAt ? snap(f, tag.at) : 1;
  const enter = tween(f, enterAt, enterAt + 12);
  const lx = xOf(tc);
  const ly = yOf(value(tc));
  const color = tag.color === DESK.amber ? DESK.up : tag.color;
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - enter) * 40, width: w, height: h, opacity: 0.55 + 0.45 * enter, borderRadius: 24, background: "linear-gradient(180deg, rgba(17,26,38,0.95), rgba(8,12,18,0.98))", boxShadow: `inset 0 0 0 2px ${DESK.edge}` }}>
      <div style={{ position: "absolute", left: 24, top: 16, fontFamily: FONT.display, fontWeight: 680, fontSize: 52, letterSpacing: "-0.03em", color: DESK.text }}>{name}</div>
      <div style={{ position: "absolute", right: 24, top: 20, padding: "6px 18px", borderRadius: 12, background: tag.color, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 38, transform: `scale(${0.8 + 0.2 * Math.min(1.1, tagPop)})`, transformOrigin: "100% 50%" }}>{tag.text}</div>
      <div style={{ position: "absolute", left: 24, top: 56, width: plotW, height: plotH }}>
        <svg width={plotW} height={plotH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`pr-${name}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.32} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1={0} x2={plotW} y1={plotH * g} y2={plotH * g} stroke={DESK.grid} strokeWidth={2} />
          ))}
          {quiet && f >= quiet.at ? <rect x={xOf(quiet.from)} y={0} width={Math.max(0, Math.min(xOf(quiet.to), lx) - xOf(quiet.from))} height={plotH} fill="rgba(150,180,220,0.07)" /> : null}
          <path d={`${line} L ${lx},${plotH} L 0,${plotH} Z`} fill={`url(#pr-${name})`} />
          <path d={line} fill="none" stroke={color} strokeWidth={18} opacity={0.14} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={lx} cy={ly} r={26} fill={color} opacity={0.2} />
          <circle cx={lx} cy={ly} r={8} fill="#FFFFFF" />
        </svg>
        {quiet && f >= quiet.at ? <div style={{ position: "absolute", left: xOf(quiet.from) + 10, top: -4, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: DESK.muted, opacity: tween(f, quiet.at, quiet.at + 10) }}>quiet</div> : null}
        {markers.map((m) => {
          if (f < m.at) return null;
          const p = snap(f, m.at);
          const mx = xOf(m.t);
          const my = yOf(value(m.t));
          return (
            <React.Fragment key={m.at}>
              <div style={{ position: "absolute", left: mx - 30, top: my - 30, width: 60, height: 60, borderRadius: 30, background: DESK.up, transform: `scale(${Math.min(1.15, p)})`, boxShadow: `0 0 30px ${DESK.up}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={34} height={26} viewBox="0 0 34 26">
                  <rect x={2} y={2} width={30} height={22} rx={4} fill={DESK.ink} />
                  <path d="M4 5 L17 15 L30 5" stroke={DESK.up} strokeWidth={3} fill="none" />
                </svg>
              </div>
              <div style={{ position: "absolute", left: mx + 40 - (1 - Math.min(1, p)) * 20, top: my - 26, display: "flex", opacity: Math.min(1, p * 1.5) * (1 - tween(f, m.at + 66, m.at + 76, EASE.in)) }}>
                <span style={{ padding: "4px 16px", borderRadius: 10, background: DESK.up, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 38 }}>{m.text}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; outAt: number; x: number; y: number; w: number; initials: string; name: string; subject: string; body: string; size?: number }> = ({ f, at, outAt, x, y, w, initials, name, subject, body, size = 46 }) => {
  if (f < at || f >= outAt + 10) return null;
  const p = settle(f, at);
  const out = tween(f, outAt, outAt + 10, EASE.in);
  return (
    <div style={{ position: "absolute", left: x + (1 - p) * 120 + out * 140, top: y, width: w, opacity: Math.min(1, p * 1.5) * (1 - out), borderRadius: 30, background: "linear-gradient(180deg, #F7FAFD, #E9EFF5)", boxShadow: `0 40px 80px rgba(0,0,0,0.65), 0 0 0 4px ${DESK.up}, 0 0 50px ${DESK.up}55`, padding: "26px 34px 30px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: "linear-gradient(140deg, #3B7A5A, #1D5A3F)", color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 700, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>{initials}</div>
        <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 720, fontSize: 48, letterSpacing: "-0.02em", color: "#0D1117" }}>{name}</div>
        <div style={{ padding: "6px 16px", borderRadius: 12, background: DESK.up, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 34 }}>REPLY</div>
      </div>
      <div style={{ marginTop: 10, fontFamily: FONT.display, fontWeight: 520, fontSize: 36, color: "#5A6576" }}>{subject}</div>
      <div style={{ marginTop: 10, fontFamily: FONT.display, fontWeight: 600, fontSize: size, lineHeight: 1.16, letterSpacing: "-0.025em", color: "#0D1117" }}>{body}</div>
    </div>
  );
};

export type TapeItem = { text: string; tone: "up" | "down" | "flat" | "brand" };

const toneColor = (t: TapeItem["tone"]) => (t === "up" ? DESK.up : t === "down" ? DESK.down : t === "brand" ? DESK.brand : DESK.amber);

export const LedTape: React.FC<{ f: number; y: number; sets: { at: number; items: TapeItem[] }[]; speed?: number; size?: number }> = ({ f, y, sets, speed = 3.2, size = 52 }) => {
  let set = sets[0]!;
  for (const s of sets) if (f >= s.at) set = s;
  const gap = size * 1.6;
  const rowW = set.items.reduce((m, it) => m + it.text.length * size * 0.6 + gap, 0);
  const off = (f * speed) % rowW;
  const swap = tween(f, set.at, set.at + 8);
  return (
    <div style={{ position: "absolute", left: -40, width: 1160, top: y, height: size + 40, overflow: "hidden", background: "#030406", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -2px 0 rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1.6px, transparent 2.2px)", backgroundSize: "7px 7px" }} />
      <div style={{ position: "absolute", left: -off, top: 18, display: "flex", whiteSpace: "nowrap", opacity: set.at > 0 ? 0.3 + 0.7 * swap : 1, WebkitMaskImage: "radial-gradient(circle, #000 2.1px, transparent 2.7px)", WebkitMaskSize: "7px 7px" }}>
        {[0, 1, 2, 3].map((k) =>
          set.items.map((it, i) => (
            <span key={`${k}-${i}`} style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, lineHeight: 1, color: toneColor(it.tone), marginRight: gap, textShadow: `0 0 10px ${toneColor(it.tone)}` }}>
              {it.text}
            </span>
          )),
        )}
      </div>
    </div>
  );
};

export const HeroBanner: React.FC<{
  f: number;
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kicker: string;
  lines: { at: number; text: string; size: number; color: string; weight?: number; glow?: boolean }[];
}> = ({ f, at, x, y, w, h, kicker, lines }) => {
  if (f < at) return null;
  const p = settle(f, at);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 80, width: w, height: h, opacity: Math.min(1, p * 1.8), borderRadius: 32, overflow: "hidden", background: "linear-gradient(180deg, #0E1622 0%, #070B11 100%)", boxShadow: `0 40px 90px rgba(0,0,0,0.7), inset 0 0 0 3px ${DESK.up}66, inset 0 3px 0 rgba(255,255,255,0.08), 0 0 70px ${DESK.up}33` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 92, background: DESK.up, display: "flex", alignItems: "center", gap: 18, padding: "0 40px" }}>
        <svg width={40} height={34} viewBox="0 0 50 44">
          <path d="M4 40 H46 L25 4 Z" fill={DESK.ink} />
        </svg>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, letterSpacing: "0.08em", color: DESK.ink }}>{kicker}</span>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 170 }}>
        {lines.map((l) => {
          const q = settle(f, l.at);
          const vis = f >= l.at;
          return (
            <div key={l.text} style={{ overflow: "hidden", paddingBottom: l.size * 0.14, marginBottom: l.size * 0.18 }}>
              <div style={{ opacity: vis ? 1 : 0, transform: `translateY(${vis ? (1 - q) * 105 : 105}%)`, fontFamily: FONT.display, fontWeight: l.weight ?? 740, fontSize: l.size, lineHeight: 1.02, letterSpacing: "-0.045em", color: l.color, textShadow: l.glow ? `0 0 40px ${l.color}88` : "none", whiteSpace: "nowrap" }}>{l.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TermCaption: React.FC<{ f: number; words: Word[]; voAt: number; x: number; y: number; w: number; size?: number; hideFrom?: number; hide?: [number, number][]; accent: string }> = ({ f, words, voAt, x, y, w, size = 58, hideFrom = Infinity, hide = [], accent }) => {
  if (f >= hideFrom || hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 4);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "flex-start", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 28px 14px 22px", borderRadius: 18, background: "rgba(6,10,16,0.94)", boxShadow: `inset 0 0 0 2px ${DESK.edge}, inset 6px 0 0 ${accent}`, maxWidth: w }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.12, whiteSpace: "nowrap" }}>
          {cur.words.map((wd, k) => (
            <span key={k} style={{ color: t >= wd.start - 0.03 ? DESK.text : "rgba(234,240,247,0.32)" }}>
              {wd.text}
              {k < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

export const Shake = (f: number, at: number, amount: number, len: number) => {
  if (f < at || f >= at + len) return { x: 0, y: 0 };
  const k = 1 - (f - at) / len;
  return { x: (random(`shx${f}`) - 0.5) * 2 * amount * k, y: (random(`shy${f}`) - 0.5) * 2 * amount * k };
};

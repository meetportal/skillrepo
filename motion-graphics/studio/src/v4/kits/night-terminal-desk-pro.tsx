import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { continueRender, delayRender, Img, random, staticFile } from "remotion";
import { chunkWords, EASE, FONT, tween, type Word } from "./premium";

const monoHandle = delayRender("desk mono");
Promise.all(
  [
    ["Medium", "500"],
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "DeskMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(monoHandle));

export const MONO = "DeskMono";
export const ADV = 0.6;

export const ND = {
  fg: "#F1EADF",
  dim: "rgba(241,234,223,0.52)",
  faint: "rgba(241,234,223,0.26)",
  cmd: "#FFC66D",
  flag: "#C9A6FF",
  file: "#82B8FF",
  str: "#FFA472",
  comment: "#8F9A80",
  prompt: "#5EE6B8",
  green: "#4FE394",
  greenInk: "#04180D",
  red: "#FF5B52",
  redInk: "#220504",
  amber: "#FFB648",
  amberInk: "#231400",
  blue: "#7FB2FF",
  warm: "255,178,108",
  alarm: "255,66,52",
  lamp: "255,192,124",
};

export const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"] as const;

export const SCREEN = { x: -560, y: 60, w: 2200, h: 1375 };
export const BEZEL = 26;
export const WIN = { x: 30, y: 100, w: 1020, h: 1300, bar: 80 };
export const CONTENT = { x: WIN.x, y: WIN.y + WIN.bar, w: WIN.w, h: WIN.h - WIN.bar };
export const PAD = 64;
export const DESK_Y = 1640;

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const mix = (a: string, b: string, t: number) => {
  const pa = a.split(",").map(Number);
  const pb = b.split(",").map(Number);
  const k = Math.max(0, Math.min(1, t));
  return pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * k)).join(",");
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type Cam = { s: number; x: number; y: number };
export type CamKey = Cam & { at: number; dur: number };

export const camAt = (f: number, keys: CamKey[]): Cam => {
  let cur: Cam = { s: keys[0]!.s, x: keys[0]!.x, y: keys[0]!.y };
  for (const k of keys) {
    if (f < k.at) break;
    const p = EASE.inOut(Math.min(1, (f - k.at) / Math.max(1, k.dur)));
    cur = { s: cur.s + (k.s - cur.s) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
  }
  return cur;
};

export const layerStyle = (c: Cam, shake = { x: 0, y: 0 }, depth = 1, ref = 0.43): CSSProperties => {
  const s = depth >= 1 ? c.s : c.s * Math.pow(ref / c.s, 1 - depth);
  return {
    position: "absolute",
    left: 0,
    top: 0,
    width: 1080,
    height: 1920,
    transformOrigin: "0 0",
    transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) scale(${s}) translate(${-c.x}px, ${-c.y}px)`,
  };
};

export const Viewport: React.FC<{ c: Cam; depth?: number; ref?: number; margin?: number; children?: ReactNode }> = ({ c, depth = 1, ref = 0.43, margin = 40, children }) => {
  const s = depth >= 1 ? c.s : c.s * Math.pow(ref / c.s, 1 - depth);
  const vw = (1080 + margin * 2) / s;
  const vh = (1920 + margin * 2) / s;
  const vx = c.x - vw / 2;
  const vy = c.y - vh / 2;
  return (
    <div style={abs(vx, vy, vw, vh, { overflow: "hidden" })}>
      <div style={abs(-vx, -vy, 0, 0)}>{children}</div>
    </div>
  );
};

export const shakeAt = (f: number, t: number, amp: number, len = 16) => {
  if (f < t || f > t + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.1) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.6 * k };
};

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), "logos/mailinfra-logo-on-dark.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const typeSchedule = (text: string, at: number, framesPerChar = 2, seed = "k") => {
  const out: number[] = [];
  let t = at;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    let gap = framesPerChar * (0.55 + random(`${seed}-${i}`) * 0.9);
    if (ch === " ") gap *= 1.2;
    if (ch === "\n") gap += 3;
    if (text[i - 1] === "\n") gap += 1;
    t += gap;
    out.push(Math.round(t));
  }
  return out;
};

export const shownAt = (times: number[], f: number) => {
  let n = 0;
  while (n < times.length && times[n]! <= f) n++;
  return n;
};

const BOKEH = Array.from({ length: 74 }, (_, i) => {
  const street = random(`bs${i}`) > 0.45;
  const palette = ["255,184,96", "255,214,160", "255,122,82", "140,182,255", "255,240,220", "255,160,70"];
  return {
    x: -1380 + random(`bx${i}`) * 3840,
    y: street ? 300 + random(`by${i}`) * 560 : -1500 + random(`by${i}`) * 1900,
    r: street ? 46 + random(`br${i}`) * 70 : 18 + random(`br${i}`) * 46,
    c: palette[Math.floor(random(`bc${i}`) * palette.length)]!,
    a: 0.22 + random(`ba${i}`) * 0.42,
    tw: random(`bt${i}`) * 6.28,
    sp: 0.02 + random(`bv${i}`) * 0.05,
  };
});

const SUN_ORBS = Array.from({ length: 12 }, (_, i) => ({ x: -1250 + random(`ox${i}`) * 3550, y: -300 + random(`oy${i}`) * 1050, r: 60 + random(`or${i}`) * 130, a: 0.18 + random(`oa${i}`) * 0.3 }));

const TOWERS = Array.from({ length: 14 }, (_, i) => {
  const x = -1500 + i * 300 + random(`tx${i}`) * 120;
  return { x, w: 170 + random(`tw${i}`) * 170, h: 900 + random(`th${i}`) * 1500, tone: random(`tt${i}`) };
});

export const Room: React.FC<{ f: number; dawn: number; glow: string; glowAmt: number }> = ({ f, dawn, glow, glowAmt }) => {
  const wall = mix("15,12,14", "118,100,88", dawn);
  const wallLow = mix("9,8,10", "86,72,64", dawn);
  const frame = mix("24,20,22", "168,150,134", dawn);
  const skyTop = mix("5,8,20", "122,160,206", dawn);
  const skyMid = mix("16,18,40", "236,196,168", dawn);
  const skyLow = mix("40,26,44", "255,206,150", dawn);
  const tower = mix("12,14,28", "196,170,160", dawn);
  const lights = 1 - dawn;
  return (
    <>
      <div style={abs(-2000, -2600, 5100, 4600, { background: `linear-gradient(180deg, rgb(${wall}) 0%, rgb(${wallLow}) 100%)` })} />
      <div style={abs(-1500, -2100, 4080, 3100, { background: `linear-gradient(180deg, rgb(${skyTop}) 0%, rgb(${skyMid}) 62%, rgb(${skyLow}) 100%)` })} />
      {dawn > 0.01 ? <div style={abs(700, -400, 1880, 1400, { background: `radial-gradient(ellipse 60% 60% at 80% 100%, rgba(255,214,160,${0.75 * dawn}) 0%, rgba(255,200,140,0) 70%)` })} /> : null}
      {TOWERS.map((t, i) => {
        const x0 = Math.max(-1500, t.x);
        const x1 = Math.min(2580, t.x + t.w);
        if (x1 <= x0) return null;
        return <div key={i} style={abs(x0, 1000 - t.h, x1 - x0, t.h, { background: `linear-gradient(90deg, rgba(${tower},0) 0%, rgba(${tower},${(0.75 + t.tone * 0.2) * (1 - 0.4 * dawn)}) 22%, rgba(${tower},${(0.75 + t.tone * 0.2) * (1 - 0.4 * dawn)}) 78%, rgba(${tower},0) 100%)` })} />;
      })}
      {dawn > 0.01
        ? SUN_ORBS.map((o, i) => <div key={`o${i}`} style={abs(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,236,200,${o.a * dawn}) 0%, rgba(255,226,180,${o.a * 0.5 * dawn}) 50%, rgba(255,226,180,0) 72%)` })} />)
        : null}
      {lights > 0.12
        ? BOKEH.map((b, i) => {
            const tw = 0.8 + 0.2 * Math.sin(f * b.sp + b.tw);
            return <div key={i} style={abs(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, { borderRadius: "50%", background: `radial-gradient(circle, rgba(${b.c},${b.a * tw * lights}) 0%, rgba(${b.c},${b.a * 0.7 * tw * lights}) 52%, rgba(${b.c},0) 72%)` })} />;
          })
        : null}
      <div style={abs(-1500, -2100, 4080, 3100, { background: `linear-gradient(118deg, rgba(255,255,255,${0.04 + dawn * 0.05}) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 58%, rgba(255,255,255,${0.03 + dawn * 0.04}) 66%, rgba(255,255,255,0) 74%)` })} />
      {[-1540, -600, 1640, 2540].map((x, i) => (
        <div key={i} style={abs(x, -2140, i === 0 || i === 3 ? 80 : 44, 3180, { background: `rgb(${frame})`, boxShadow: "10px 0 24px rgba(0,0,0,0.4)" })} />
      ))}
      <div style={abs(-1540, -2160, 4160, 70, { background: `rgb(${frame})` })} />
      <div style={abs(-1540, -760, 4160, 36, { background: `rgb(${frame})` })} />
      <div style={abs(-1620, 990, 4320, 64, { background: `linear-gradient(180deg, rgb(${mix(frame, "255,255,255", 0.12)}) 0%, rgb(${frame}) 40%, rgb(${wallLow}) 100%)`, boxShadow: "0 18px 30px rgba(0,0,0,0.45)" })} />
      <div style={abs(-1500, -400, 2800, 2600, { background: `linear-gradient(125deg, rgba(255,224,180,${0.2 * dawn}) 0%, rgba(255,224,180,0) 55%)` })} />
      <div style={abs(540 - 1800, 760 - 1200, 3600, 2400, { background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${glow},${0.34 * glowAmt}) 0%, rgba(${glow},${0.12 * glowAmt}) 42%, rgba(${glow},0) 72%)` })} />
    </>
  );
};

export const Desk: React.FC<{ dawn: number; lamp: number; glow: string; glowAmt: number }> = ({ dawn, lamp, glow, glowAmt }) => {
  const top = mix("40,28,22", "150,110,78", dawn);
  const deep = mix("16,11,9", "98,70,50", dawn);
  return (
    <>
      <div style={abs(-2000, DESK_Y, 5100, 2400, { background: `linear-gradient(180deg, rgb(${top}) 0%, rgb(${deep}) 75%, rgb(${mix(deep, "0,0,0", 0.5)}) 100%)` })}>
        <div style={abs(0, 0, 5100, 2400, { background: "repeating-linear-gradient(178deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0) 14px, rgba(255,230,200,0.025) 30px, rgba(0,0,0,0) 46px)" })} />
        <div style={abs(0, 0, 5100, 12, { background: `rgba(255,236,210,${0.08 + dawn * 0.14})` })} />
        <div style={abs(2000 + 540 - 1700, -260, 3400, 1300, { background: `radial-gradient(ellipse 50% 50% at 50% 30%, rgba(${glow},${0.42 * glowAmt}) 0%, rgba(${glow},${0.12 * glowAmt}) 45%, rgba(${glow},0) 72%)` })} />
        <div style={abs(2000 - 1300, 0, 2400, 1300, { background: `radial-gradient(ellipse 50% 50% at 50% 40%, rgba(${ND.lamp},${0.5 * lamp}) 0%, rgba(${ND.lamp},${0.16 * lamp}) 45%, rgba(${ND.lamp},0) 72%)` })} />
        <div style={abs(0, 0, 5100, 2400, { background: `linear-gradient(120deg, rgba(255,226,186,${0.26 * dawn}) 0%, rgba(255,226,186,0) 55%)` })} />
        <div style={abs(0, 1300, 5100, 1100, { background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)" })} />
      </div>
    </>
  );
};

const WALLPAPER =
  "radial-gradient(ellipse 60% 55% at 18% 108%, rgba(140,62,70,0.55) 0%, rgba(140,62,70,0) 70%), radial-gradient(ellipse 55% 50% at 86% 100%, rgba(48,70,128,0.6) 0%, rgba(48,70,128,0) 70%), radial-gradient(ellipse 70% 40% at 50% 0%, rgba(70,48,90,0.45) 0%, rgba(70,48,90,0) 75%), linear-gradient(180deg, #0E0C16 0%, #171221 60%, #1D1420 100%)";

const CODE_BARS = Array.from({ length: 26 }, (_, i) => ({
  indent: [0, 1, 1, 2, 2, 1, 0, 1, 2, 3, 2, 1][i % 12]!,
  parts: Array.from({ length: 1 + Math.floor(random(`cb${i}`) * 3) }, (_, k) => ({
    w: 50 + random(`cw${i}-${k}`) * 150,
    c: ["#FFC66D", "#C9A6FF", "#82B8FF", "#FFA472", "#8F9A80", "#F1EADF"][Math.floor(random(`cc${i}-${k}`) * 6)]!,
  })),
}));

export const SideWindows: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={abs(-520, 170, 520, 1040, { borderRadius: 18, background: "rgba(20,18,26,0.92)", border: "1.5px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden" })}>
      <div style={abs(0, 0, 520, 60, { background: "rgba(40,36,44,0.95)" })} />
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => (
        <div key={c} style={abs(24 + i * 34, 20, 20, 20, { borderRadius: "50%", background: c, opacity: 0.7 })} />
      ))}
      {CODE_BARS.map((row, i) => (
        <div key={i} style={{ position: "absolute", left: 34 + row.indent * 36, top: 96 + i * 36, display: "flex", gap: 14 }}>
          {row.parts.map((p, k) => (
            <div key={k} style={{ width: p.w, height: 14, borderRadius: 7, background: p.c, opacity: 0.55 }} />
          ))}
        </div>
      ))}
    </div>
    <div style={abs(1090, 190, 500, 420, { borderRadius: 18, background: "rgba(20,18,26,0.9)", border: "1.5px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", overflow: "hidden" })}>
      <svg width={500} height={420} viewBox="0 0 500 420" style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={30} x2={470} y1={110 + i * 60} y2={110 + i * 60} stroke="rgba(255,255,255,0.06)" strokeWidth={2} />
        ))}
        <polyline
          fill="none"
          stroke="#5EE6B8"
          strokeWidth={5}
          strokeLinejoin="round"
          opacity={0.75}
          points={Array.from({ length: 23 }, (_, i) => `${30 + i * 20},${300 - 60 * Math.sin(i * 0.6 + f * 0.04) - random(`sp${i}`) * 50}`).join(" ")}
        />
      </svg>
      <div style={abs(30, 34, 160, 16, { borderRadius: 8, background: "rgba(241,234,223,0.4)" })} />
    </div>
  </>
);

export const Monitor: React.FC<{ dawn: number; lamp: number; glow: string; glowAmt: number; children?: ReactNode }> = ({ dawn, lamp, glow, glowAmt, children }) => {
  const metal = mix("38,36,40", "170,168,170", dawn);
  const metalHi = mix("70,66,70", "214,210,206", dawn);
  return (
    <>
      <div style={abs(130, DESK_Y + 10, 820, 110, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)" })} />
      <div style={abs(470, SCREEN.y + SCREEN.h + 10, 140, DESK_Y - SCREEN.y - SCREEN.h + 10, { background: `linear-gradient(90deg, rgb(${metal}) 0%, rgb(${metalHi}) 45%, rgb(${metal}) 100%)` })} />
      <div style={abs(330, DESK_Y - 4, 420, 54, { borderRadius: "10px 10px 18px 18px", background: `linear-gradient(180deg, rgb(${metalHi}) 0%, rgb(${metal}) 100%)`, boxShadow: `0 14px 26px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.12)` })} />
      <div style={abs(SCREEN.x - BEZEL, SCREEN.y - BEZEL, SCREEN.w + BEZEL * 2, SCREEN.h + BEZEL * 2, { borderRadius: 26, background: "#0A090B", boxShadow: `0 40px 90px rgba(0,0,0,0.7), 0 0 0 2px rgba(255,255,255,0.05), inset 0 2px 0 rgba(255,255,255,${0.08 + dawn * 0.12})` })} />
      <div style={abs(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, { overflow: "hidden", borderRadius: 6, background: WALLPAPER })}>
        <div style={abs(-SCREEN.x, -SCREEN.y, 0, 0)}>{children}</div>
        <div style={abs(0, 0, SCREEN.w, SCREEN.h, { background: `linear-gradient(122deg, rgba(255,236,210,${0.07 * lamp + 0.05 * dawn}) 0%, rgba(255,236,210,0) 26%, rgba(255,255,255,0) 70%, rgba(255,255,255,${0.025 + dawn * 0.03}) 84%, rgba(255,255,255,0) 92%)` })} />
      </div>
    </>
  );
};

export const TermWindow: React.FC<{ title: string; alarm?: number; children?: ReactNode }> = ({ title, alarm = 0, children }) => (
  <div style={abs(WIN.x, WIN.y, WIN.w, WIN.h, { borderRadius: 22, background: "rgba(23,18,21,0.86)", border: "1.5px solid rgba(255,240,224,0.12)", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", overflow: "hidden" })}>
    <div style={abs(0, 0, WIN.w, WIN.bar, { background: "linear-gradient(180deg, rgba(52,44,46,0.96) 0%, rgba(40,33,36,0.96) 100%)", borderBottom: "1.5px solid rgba(0,0,0,0.45)" })}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => (
        <div key={c} style={abs(30 + i * 42, 27, 26, 26, { borderRadius: "50%", background: c, boxShadow: "inset 0 -2px 3px rgba(0,0,0,0.2)" })} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: WIN.bar, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "rgba(241,234,223,0.72)", letterSpacing: "-0.01em" }}>{title}</div>
    </div>
    <div style={abs(0, WIN.bar, CONTENT.w, CONTENT.h, { overflow: "hidden" })}>
      <div style={abs(0, 0, CONTENT.w, CONTENT.h, { background: `radial-gradient(ellipse 80% 60% at 50% 60%, rgba(${ND.alarm},${0.16 * alarm}) 0%, rgba(${ND.alarm},0) 75%)` })} />
      {children}
    </div>
  </div>
);

export type Seg = { t: string; c?: string; w?: number; bg?: string; ink?: string };

export const segLen = (segs: Seg[]) => segs.reduce((a, s) => a + s.t.length, 0);

export const Chevron: React.FC<{ size: number; color?: string }> = ({ size, color = ND.prompt }) => (
  <svg width={size * 0.62} height={size * 0.8} viewBox="0 0 18 24" style={{ marginRight: size * 0.42, flex: "none" }}>
    <path d="M4 3 L14 12 L4 21" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Tick: React.FC<{ size: number; color?: string; p?: number }> = ({ size, color = ND.green, p = 1 }) => (
  <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24" style={{ marginRight: size * 0.38, flex: "none" }}>
    <path d="M4 12.5 L10 18.5 L20.5 6" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(p)} />
  </svg>
);

export const Cross: React.FC<{ size: number; color?: string; p?: number }> = ({ size, color = ND.red, p = 1 }) => (
  <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24" style={{ marginRight: size * 0.38, flex: "none", opacity: clamp01(p * 2) }}>
    <path d="M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" />
  </svg>
);

export const BlockCursor: React.FC<{ f: number; size: number; solid?: boolean; color?: string }> = ({ f, size, solid = false, color = ND.fg }) => (
  <span style={{ display: "inline-block", width: size * ADV, height: size * 1.12, marginLeft: 2, background: color, verticalAlign: "-0.24em", opacity: solid || Math.floor(f / 15) % 2 === 0 ? 1 : 0, boxShadow: `0 0 14px rgba(241,234,223,0.25)` }} />
);

export const MonoText: React.FC<{ segs: Seg[]; n?: number; size: number; weight?: number }> = ({ segs, n = Infinity, size, weight = 600 }) => {
  let left = n;
  return (
    <>
      {segs.map((s, i) => {
        if (left <= 0) return null;
        const vis = s.t.slice(0, Math.max(0, Math.min(s.t.length, left)));
        left -= s.t.length;
        if (s.bg) {
          return (
            <span key={i} style={{ background: s.bg, color: s.ink ?? "#000", fontWeight: s.w ?? 800, padding: `0.04em 0.28em`, margin: "0 0.12em", borderRadius: size * 0.16 }}>
              {vis}
            </span>
          );
        }
        return (
          <span key={i} style={{ color: s.c ?? ND.fg, fontWeight: s.w ?? weight }}>
            {vis}
          </span>
        );
      })}
    </>
  );
};

export const Line: React.FC<{
  f: number;
  y: number;
  segs: Seg[];
  x?: number;
  n?: number;
  size?: number;
  weight?: number;
  prompt?: boolean;
  icon?: "tick" | "cross";
  iconP?: number;
  iconColor?: string;
  cursor?: "solid" | "blink" | "none";
  cursorColor?: string;
  glow?: string;
  opacity?: number;
  appear?: number;
}> = ({ f, y, segs, x = PAD, n, size = 54, weight, prompt = false, icon, iconP = 1, iconColor, cursor = "none", cursorColor, glow, opacity = 1, appear }) => {
  const a = appear === undefined ? 1 : clamp01((f - appear + 1) / 3);
  if (appear !== undefined && f < appear) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", whiteSpace: "pre", fontFamily: MONO, fontSize: size, lineHeight: 1.2, opacity: opacity * a, textShadow: glow ? `0 0 18px ${glow}` : undefined, transform: `translateY(${(1 - a) * 8}px)` }}>
      {prompt ? <Chevron size={size} /> : null}
      {icon === "tick" ? <Tick size={size} p={iconP} color={iconColor} /> : null}
      {icon === "cross" ? <Cross size={size} p={iconP} color={iconColor} /> : null}
      <span>
        <MonoText segs={segs} n={n} size={size} weight={weight} />
        {cursor !== "none" ? <BlockCursor f={f} size={size} solid={cursor === "solid"} color={cursorColor} /> : null}
      </span>
    </div>
  );
};

export const BlockBar: React.FC<{ x: number; y: number; w: number; h: number; p: number; cells?: number; color?: string; head?: boolean; f?: number }> = ({ x, y, w, h, p, cells = 20, color = ND.green, head = false, f = 0 }) => {
  const gap = Math.max(4, w / cells / 7);
  const cw = (w - gap * (cells - 1)) / cells;
  const filled = p * cells;
  return (
    <div style={abs(x, y, w, h)}>
      {Array.from({ length: cells }, (_, i) => {
        const on = clamp01(filled - i);
        const isHead = head && i === Math.floor(filled) && on < 1;
        return <div key={i} style={abs(i * (cw + gap), 0, cw, h, { borderRadius: 4, background: on > 0 ? color : "rgba(241,234,223,0.08)", opacity: on > 0 ? 0.35 + on * 0.65 : 1, boxShadow: on >= 1 ? `0 0 12px ${color}55` : isHead && Math.floor(f / 4) % 2 ? `0 0 16px ${color}` : undefined })} />;
      })}
    </div>
  );
};

export const AsciiChart: React.FC<{ f: number; x: number; y: number; heights: number[]; at: number[]; rows: number; cell: number; colW: number; limitRow?: number; limitAt?: number; labels?: string[]; labelSize?: number }> = ({ f, x, y, heights, at, rows, cell, colW, limitRow, limitAt, labels, labelSize = 40 }) => {
  const step = cell + 6;
  const lineP = limitAt === undefined ? 0 : tween(f, limitAt, limitAt + 14, EASE.inOut);
  const width = heights.length * colW;
  return (
    <div style={abs(x, y, width, rows * step + 20 + labelSize * 1.3)}>
      {heights.map((h, i) => {
        const grow = clamp01((f - at[i]!) / 8);
        const shown = Math.round(h * EASE.out(grow) * 10) / 10;
        return Array.from({ length: rows }, (_, r) => {
          const on = clamp01(shown - r);
          const tone = r / Math.max(1, rows - 1);
          const color = tone < 0.5 ? ND.amber : ND.green;
          return <div key={`${i}-${r}`} style={abs(i * colW + 6, (rows - 1 - r) * step, colW - 12, cell, { borderRadius: 3, background: on > 0 ? color : "rgba(241,234,223,0.06)", opacity: on > 0 ? 0.3 + on * 0.7 : 1, boxShadow: on >= 1 ? `0 0 10px ${color}44` : undefined })} />;
        });
      })}
      {limitRow !== undefined && lineP > 0 ? (
        <div style={abs(-10, (rows - limitRow) * step - 9, (width + 20) * lineP, 6, { backgroundImage: `repeating-linear-gradient(90deg, ${ND.red} 0px, ${ND.red} 22px, rgba(0,0,0,0) 22px, rgba(0,0,0,0) 36px)`, boxShadow: `0 0 12px ${ND.red}66` })} />
      ) : null}
      {labels
        ? labels.map((l, i) => (
            <div key={i} style={{ position: "absolute", left: i * colW, width: colW, top: rows * step + 10, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: labelSize, color: f >= at[i]! ? ND.dim : ND.faint }}>
              {l}
            </div>
          ))
        : null}
    </div>
  );
};

const KEY_ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./", " "];

const keyPos = (ch: string): { r: number; c: number; w: number } | null => {
  const c = ch.toLowerCase();
  if (c === "\n") return { r: 2, c: 11.6, w: 1.8 };
  for (let r = 0; r < KEY_ROWS.length; r++) {
    const i = KEY_ROWS[r]!.indexOf(c);
    if (i >= 0) return r === 4 ? { r, c: 3.4, w: 6.4 } : { r, c: i + [0, 1.5, 1.8, 2.3][r]!, w: 1 };
  }
  const shifted: Record<string, string> = { "@": "2", ":": ";", '"': "'", _: "-", ">": ".", "?": "/", "|": "\\", "+": "=", "#": "3" };
  const base = shifted[c];
  return base ? keyPos(base) : null;
};

export type Press = { at: number; ch: string };

export const Keyboard: React.FC<{ f: number; presses: Press[]; dawn: number; x?: number; y?: number; w?: number; h?: number }> = ({ f, presses, dawn, x = 40, y = 1840, w = 1000, h = 300 }) => {
  const lit = new Map<string, number>();
  for (const p of presses) {
    if (p.at > f || p.at < f - 5) continue;
    const k = keyPos(p.ch);
    if (!k) continue;
    const id = `${k.r}-${k.c}`;
    lit.set(id, Math.max(lit.get(id) ?? 0, 1 - (f - p.at) / 6));
  }
  const units = 14.6;
  const rowsGeom = [
    { keys: 13, start: 0, extra: [{ c: 13, w: 1.6 }] },
    { keys: 13, start: 1.5, extra: [{ c: 0, w: 1.5 }] },
    { keys: 11, start: 1.8, extra: [{ c: 0, w: 1.8 }, { c: 12.8, w: 1.8 }] },
    { keys: 10, start: 2.3, extra: [{ c: 0, w: 2.3 }, { c: 12.3, w: 2.3 }] },
  ];
  const body = mix("18,17,20", "120,118,122", dawn);
  const cap = mix("30,29,33", "200,198,202", dawn);
  const backTop = 0.06;
  const proj = (u: number, v: number) => {
    const spread = 0.92 + 0.08 * v;
    return { px: w / 2 + (u - 0.5) * w * spread, py: v * h };
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) => {
    const a = proj(u0, v0);
    const b = proj(u1, v0);
    const c = proj(u1, v1);
    const d = proj(u0, v1);
    return `${a.px},${a.py} ${b.px},${b.py} ${c.px},${c.py} ${d.px},${d.py}`;
  };
  const keyQuad = (col: number, wid: number, row: number) => {
    const u0 = (0.3 + col) / units;
    const u1 = (0.3 + col + wid - 0.14) / units;
    const v0 = backTop + row * 0.182 + 0.02;
    const v1 = v0 + 0.15;
    return quad(u0, v0, u1, v1);
  };
  const keyEls: ReactNode[] = [];
  rowsGeom.forEach((g, r) => {
    for (let i = 0; i < g.keys; i++) {
      const col = g.start + i;
      const glow = lit.get(`${r}-${col}`) ?? 0;
      keyEls.push(<polygon key={`k${r}-${i}`} points={keyQuad(col, 1, r)} fill={glow > 0 ? `rgba(255,${190 + glow * 40},${130 + glow * 60},${0.4 + glow * 0.6})` : `rgb(${cap})`} />);
    }
    g.extra.forEach((e, k) => keyEls.push(<polygon key={`e${r}-${k}`} points={keyQuad(e.c, e.w, r)} fill={`rgb(${cap})`} />));
  });
  const spaceGlow = lit.get("4-3.4") ?? 0;
  keyEls.push(<polygon key="space" points={keyQuad(3.4, 6.4, 4)} fill={spaceGlow > 0 ? `rgba(255,220,170,${0.4 + spaceGlow * 0.6})` : `rgb(${cap})`} />);
  [0, 1.4, 2.6, 10, 11.4, 12.7].forEach((c, k) => keyEls.push(<polygon key={`m${k}`} points={keyQuad(c, c < 3 ? 1.2 : 1.2, 4)} fill={`rgb(${cap})`} />));
  const enterGlow = lit.get("2-11.6") ?? 0;
  if (enterGlow > 0) keyEls.push(<polygon key="enter" points={keyQuad(12.8, 1.8, 2)} fill={`rgba(255,220,170,${0.4 + enterGlow * 0.6})`} />);
  return (
    <div style={abs(x, y, w, h + 40)}>
      <div style={abs(-20, h - 6, w + 40, 60, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)" })} />
      <svg width={w} height={h + 20} viewBox={`0 0 ${w} ${h + 20}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <polygon points={quad(-0.01, 0, 1.01, 1)} fill={`rgb(${body})`} />
        <polygon points={`${proj(-0.01, 1).px},${h} ${proj(1.01, 1).px},${h} ${proj(1.01, 1).px},${h + 16} ${proj(-0.01, 1).px},${h + 16}`} fill={`rgb(${mix(body, "0,0,0", 0.5)})`} />
        <line x1={proj(0, 0).px} y1={1} x2={proj(1, 0).px} y2={1} stroke={`rgba(255,236,210,${0.18 + dawn * 0.2})`} strokeWidth={2} />
        {keyEls}
      </svg>
    </div>
  );
};

export const Mug: React.FC<{ f: number; x: number; y: number; dawn: number; lamp: number; steam?: number; scale?: number }> = ({ f, x, y, dawn, lamp, steam = 1, scale = 1 }) => {
  const body = mix("150,58,42", "196,92,66", dawn);
  const hi = `rgba(255,214,170,${0.22 + lamp * 0.3 + dawn * 0.2})`;
  return (
    <div style={abs(x, y - 360, 340, 640, { transform: `scale(${scale})`, transformOrigin: "140px 600px" })}>
      <div style={abs(-10, 560, 330, 70, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)" })} />
      <svg width={340} height={640} viewBox="0 0 340 640" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="ndmug" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={`rgb(${mix(body, "255,220,180", 0.25)})`} />
            <stop offset="0.35" stopColor={`rgb(${body})`} />
            <stop offset="1" stopColor={`rgb(${mix(body, "0,0,0", 0.6)})`} />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((i) => {
          const ph = f * 0.05 + i * 2.1;
          const dx = Math.sin(ph) * 18;
          return <path key={i} d={`M${100 + i * 34} 330 C ${80 + i * 34 + dx} 260, ${140 + i * 34 - dx} 200, ${110 + i * 34 + dx * 1.4} 110`} fill="none" stroke={`rgba(255,240,226,${(0.13 - i * 0.025) * steam})`} strokeWidth={16 - i * 3} strokeLinecap="round" />;
        })}
        <path d="M250 410 C 330 410, 330 520, 250 520" fill="none" stroke={`rgb(${mix(body, "0,0,0", 0.35)})`} strokeWidth={26} />
        <path d="M30 370 L30 560 Q30 600 140 600 Q250 600 250 560 L250 370 Z" fill="url(#ndmug)" />
        <ellipse cx={140} cy={370} rx={110} ry={30} fill={`rgb(${mix(body, "255,230,200", 0.3)})`} />
        <ellipse cx={140} cy={374} rx={94} ry={22} fill="#2A140C" />
        <path d="M48 392 L48 560" stroke={hi} strokeWidth={12} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const SEGS: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg" };

const segPoly = (s: string) => {
  const h = (y: number) => `8,${y} 14,${y - 6} 46,${y - 6} 52,${y} 46,${y + 6} 14,${y + 6}`;
  const v = (x: number, y1: number, y2: number) => `${x},${y1} ${x + 6},${y1 + 6} ${x + 6},${y2 - 6} ${x},${y2} ${x - 6},${y2 - 6} ${x - 6},${y1 + 6}`;
  return { a: h(6), g: h(50), d: h(94), f: v(6, 8, 48), b: v(54, 8, 48), e: v(6, 52, 92), c: v(54, 52, 92) }[s]!;
};

export const SevenSeg: React.FC<{ ch: string; size: number; color: string; off: string; glow: number }> = ({ ch, size, color, off, glow }) => {
  const on = SEGS[ch] ?? "";
  return (
    <svg width={size * 0.62} height={size} viewBox="0 0 62 100" style={{ overflow: "visible", opacity: 0.94 + 0.06 * glow }}>
      <g transform="skewX(-7) translate(8 0)">
        {"abcdefg".split("").map((s) => (
          <polygon key={s} points={segPoly(s)} fill={on.includes(s) ? color : off} />
        ))}
      </g>
    </svg>
  );
};

export const AlarmClock: React.FC<{ x: number; y: number; time: string; ampm: string; dawn: number; f: number }> = ({ x, y, time, ampm, dawn, f }) => {
  const body = mix("22,19,18", "150,140,130", dawn);
  const colonOn = Math.floor(f / 30) % 2 === 0;
  const lit = "#FF8F3A";
  const off = "rgba(255,143,58,0.07)";
  const glyphs = time.split("");
  const size = 150;
  return (
    <div style={abs(x, y, 520, 230)}>
      <div style={abs(-30, 200, 580, 70, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)" })} />
      <div style={abs(0, 0, 520, 230, { borderRadius: 36, background: `linear-gradient(180deg, rgb(${mix(body, "255,255,255", 0.1)}) 0%, rgb(${body}) 100%)`, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.08), 0 16px 30px rgba(0,0,0,0.5)" })} />
      <div style={abs(22, 22, 476, 186, { borderRadius: 22, background: "#0B0706", boxShadow: "inset 0 0 30px rgba(0,0,0,0.8)", overflow: "hidden" })}>
        <div style={abs(0, 0, 476, 186, { background: "radial-gradient(ellipse 70% 70% at 45% 50%, rgba(255,120,40,0.16) 0%, rgba(255,120,40,0) 70%)" })} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {glyphs.map((g, i) =>
            g === ":" ? (
              <div key={i} style={{ width: 26, height: size, position: "relative" }}>
                {[0.32, 0.68].map((t) => (
                  <div key={t} style={abs(6, size * t - 8, 14, 14, { borderRadius: 3, background: colonOn ? lit : off, boxShadow: colonOn ? `0 0 10px ${lit}` : undefined })} />
                ))}
              </div>
            ) : (
              <SevenSeg key={i} ch={g} size={size} color={lit} off={off} glow={1} />
            ),
          )}
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: lit, alignSelf: "flex-start", marginTop: 8, marginLeft: 8, textShadow: `0 0 10px ${lit}` }}>{ampm}</div>
        </div>
      </div>
      <div style={abs(0, 0, 520, 230, { borderRadius: 36, background: "linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%)" })} />
    </div>
  );
};

export const Notebook: React.FC<{ x: number; y: number; dawn: number }> = ({ x, y, dawn }) => {
  const cover = mix("28,32,40", "88,98,116", dawn);
  return (
    <div style={abs(x, y, 520, 300, { transform: "rotate(-8deg)" })}>
      <div style={abs(10, 26, 520, 300, { borderRadius: 18, background: "rgba(0,0,0,0.5)" })} />
      <div style={abs(0, 0, 520, 300, { borderRadius: 18, background: `linear-gradient(150deg, rgb(${mix(cover, "255,255,255", 0.1)}) 0%, rgb(${cover}) 60%)`, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.08)" })} />
      <div style={abs(400, 0, 26, 300, { background: "rgba(255,182,72,0.55)" })} />
      <div style={abs(-60, 330, 520, 22, { borderRadius: 11, transform: "rotate(-4deg)", background: `linear-gradient(180deg, rgb(${mix("220,200,170", "255,240,220", dawn)}) 0%, rgb(${mix("120,100,80", "180,160,140", dawn)}) 100%)` })} />
    </div>
  );
};

export const LAMP_SHIFT = 520;

export const DeskLamp: React.FC<{ on: number; dawn: number }> = ({ on, dawn }) => {
  const metal = mix("30,28,30", "120,118,120", dawn);
  const metalHi = mix("80,74,70", "200,196,190", dawn);
  return (
    <div style={abs(-1500 + LAMP_SHIFT, -200, 1600, 2300, { pointerEvents: "none" })}>
      <svg width={1600} height={2300} viewBox="-1500 -200 1600 2300" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="ndcone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`rgba(${ND.lamp},${0.2 * on})`} />
            <stop offset="1" stopColor={`rgba(${ND.lamp},0)`} />
          </linearGradient>
          <radialGradient id="ndbulb" cx="0.5" cy="0.3" r="0.7">
            <stop offset="0" stopColor={`rgba(255,246,226,${on})`} />
            <stop offset="1" stopColor={`rgba(255,200,130,${0.25 * on})`} />
          </radialGradient>
        </defs>
        <path d="M-700 420 L-260 1980 L-1420 1980 L-860 420 Z" fill="url(#ndcone)" />
        <ellipse cx={-1030} cy={1910} rx={240} ry={44} fill="rgba(0,0,0,0.55)" />
        <ellipse cx={-1030} cy={1876} rx={210} ry={46} fill={`rgb(${metal})`} />
        <ellipse cx={-1030} cy={1864} rx={210} ry={40} fill={`rgb(${mix(metal, metalHi, 0.4)})`} />
        <path d="M-1030 1860 L-1220 960 L-820 300" fill="none" stroke={`rgb(${metal})`} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-1030 1860 L-1220 960 L-820 300" fill="none" stroke={`rgba(255,220,170,${0.18 + on * 0.14})`} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" transform="translate(-9 -3)" />
        <circle cx={-1220} cy={960} r={34} fill={`rgb(${metal})`} />
        <circle cx={-820} cy={300} r={32} fill={`rgb(${metal})`} />
        <g transform="rotate(28 -780 330)">
          <path d="M-900 220 L-660 220 L-540 430 L-1020 430 Z" fill={`rgb(${metal})`} />
          <path d="M-900 220 L-660 220 L-640 256 L-918 256 Z" fill={`rgba(255,255,255,${0.06 + dawn * 0.1})`} />
          <ellipse cx={-780} cy={430} rx={240} ry={38} fill="url(#ndbulb)" />
        </g>
      </svg>
    </div>
  );
};

export const DeskCaption: React.FC<{ f: number; words: Word[]; voAt: number; y?: number; hide?: [number, number][] }> = ({ f, words, voAt, y = 1196, hide = [] }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 4);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.5 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 54, letterSpacing: "-0.01em", lineHeight: 1.18, padding: "14px 30px 16px", borderRadius: 24, background: "rgba(14,11,12,0.84)", border: "1.5px solid rgba(255,236,210,0.12)", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", maxWidth: 940, textAlign: "center" }}>
        {cur.words.map((w, k) => (
          <span key={k} style={{ color: t >= w.start - 0.03 ? ND.fg : "rgba(241,234,223,0.36)" }}>
            {w.text}
            {k < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const GLYPHS: Record<string, string[]> = {
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  a: ["....", "....", ".##.", "...#", ".###", "#..#", ".###"],
  i: ["#", ".", "#", "#", "#", "#", "#"],
  l: ["#.", "#.", "#.", "#.", "#.", "#.", ".#"],
  n: ["....", "....", "###.", "#..#", "#..#", "#..#", "#..#"],
  f: [".##", "#..", "###", "#..", "#..", "#..", "#.."],
  r: ["...", "...", "#.#", "##.", "#..", "#..", "#.."],
};

export const PixelWord: React.FC<{ text: string; x: number; y: number; cell: number; p: number; from?: string; to?: string }> = ({ text, x, y, cell, p, from = "#7FB2FF", to = "#4FE394" }) => {
  const cols: { c: number; r: number }[] = [];
  let cx = 0;
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (!g) continue;
    const w = g[0]!.length;
    g.forEach((row, r) => row.split("").forEach((v, c) => (v === "#" ? cols.push({ c: cx + c, r }) : null)));
    cx += w + 1;
  }
  const total = cx - 1;
  const lerp = (t: number) => {
    const a = from.match(/\w\w/g)!.map((h) => parseInt(h, 16));
    const b = to.match(/\w\w/g)!.map((h) => parseInt(h, 16));
    return `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(",")})`;
  };
  const gap = Math.max(2, cell * 0.1);
  return (
    <div style={abs(x, y, total * cell, 7 * cell)}>
      {cols.map(({ c, r }, i) => {
        const reveal = clamp01(p * (total + 6) - c);
        if (reveal <= 0) return null;
        return <div key={`s${i}`} style={abs(c * cell + cell * 0.22, r * cell + cell * 0.22, cell - gap, cell - gap, { borderRadius: cell * 0.16, background: "rgba(0,0,0,0.55)" })} />;
      })}
      {cols.map(({ c, r }, i) => {
        const reveal = clamp01(p * (total + 6) - c);
        if (reveal <= 0) return null;
        const color = lerp(c / Math.max(1, total));
        return <div key={i} style={abs(c * cell, r * cell, cell - gap, cell - gap, { borderRadius: cell * 0.16, background: color, opacity: 0.4 + reveal * 0.6, boxShadow: `0 0 ${cell * 0.6}px ${color}66` })} />;
      })}
    </div>
  );
};

export const pixelWidth = (text: string, cell: number) => {
  let cx = 0;
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (g) cx += g[0]!.length + 1;
  }
  return (cx - 1) * cell;
};

export const TimeTitle: React.FC<{ f: number; at: number; out: number; text: string; y?: number }> = ({ f, at, out, text, y = 330 }) => {
  const p = tween(f, at, at + 14);
  const o = tween(f, out, out + 10, EASE.in);
  if (f < at || o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p * (1 - o) }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 132, letterSpacing: "-0.045em", color: "#FFF8EE", textShadow: "0 10px 40px rgba(60,30,10,0.45)", transform: `translateY(${(1 - p) * 30 - o * 20}px)` }}>{text}</div>
    </div>
  );
};

import React from "react";
import { AbsoluteFill, Img, random, spring, staticFile } from "remotion";
import { chunkWords, EASE, FONT, type Word } from "./premium";

export type Tone = "cool" | "warm";
export type Cam = { s: number; m: number; oy: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number, ease = EASE.out) => ease(clamp01((f - a) / Math.max(1, b - a)));
export const pop = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 210, mass: 0.7 } }));
export const soft = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 200, stiffness: 140, mass: 1 } }));

export const SCREEN = { w: 496, h: 870, bar: 78, cx: 0, cy: 807 };
export const LID = { x: -260, y: 360, w: 520, h: 894 };
export const HORIZON = 300;
export const DECK = LID.y + LID.h;

export const UI = {
  bg: "#FAFBFC",
  bar: "#EEF1F4",
  ink: "#15171C",
  mute: "#6B7280",
  line: "#E1E5EA",
  blue: "#2870BC",
  red: "#D63B3B",
  redSoft: "#FDE6E4",
  green: "#1E9A5F",
  greenSoft: "#DDF3E6",
  amber: "#E88838",
  amberSoft: "#FCEBD9",
  gold: "#E9A93A",
};

export const TONE = {
  cool: {
    wall: "linear-gradient(180deg, #7D8996 0%, #AEB9C4 40%, #C9D2DA 100%)",
    desk: "linear-gradient(180deg, #66717D 0%, #7F8A96 22%, #75808C 60%, #4D5660 100%)",
    lip: "#3F4852",
    skin: "#E2CDBF",
    skinShade: "#B8A498",
    sleeve: "#465263",
    sleeveHi: "#6A788C",
    hair: "#25221F",
    rim: "rgba(225,238,255,0.75)",
    shadow: (d = 1) => `${7 * d}px ${10 * d}px 0 rgba(18,26,38,0.42)`,
    glow: "rgba(210,232,255,0.55)",
  },
  warm: {
    wall: "linear-gradient(180deg, #5E3518 0%, #A4682F 42%, #D49A5C 100%)",
    desk: "linear-gradient(180deg, #4E2B14 0%, #7E4B29 24%, #74421F 62%, #3E220F 100%)",
    lip: "#2E1A0B",
    skin: "#E0AE86",
    skinShade: "#B47E58",
    sleeve: "#C9A57A",
    sleeveHi: "#EBCB9C",
    hair: "#3A2416",
    rim: "rgba(255,206,140,0.85)",
    shadow: (d = 1) => `${8 * d}px ${14 * d}px ${22 * d}px rgba(40,18,4,0.45)`,
    glow: "rgba(255,214,160,0.5)",
  },
};

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), "logos/mailinfra-logo-color.svg", "logos/mailinfra-icon-white.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

const abs = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });

export const Room: React.FC<{ tone: Tone; level: number; f: number }> = ({ tone, level, f }) => {
  const t = TONE[tone];
  const lip = <div style={{ ...abs(-580, HORIZON - 6, 1160, 16), background: `linear-gradient(180deg, ${t.lip}, rgba(0,0,0,0))` }} />;
  if (tone === "cool") {
    const harsh = 0.5 + level * 0.12;
    return (
      <>
        <div
          style={{
            ...abs(-580, -40, 1160, HORIZON + 40),
            background: [
              `radial-gradient(ellipse 420px 300px at 580px 210px, rgba(236,246,255,${harsh}) 0%, rgba(236,246,255,${harsh * 0.6}) 50%, rgba(236,246,255,0) 100%)`,
              "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 62px, rgba(40,52,66,0.12) 62px 65px)",
              t.wall,
            ].join(", "),
          }}
        />
        <div style={{ ...abs(-250, 92, 500, 26), borderRadius: 6, background: "#F4F9FF", boxShadow: "0 0 40px 14px rgba(214,234,255,0.8)" }} />
        <div style={{ ...abs(-270, 76, 540, 18), borderRadius: 5, background: "#5D6875" }} />
        <div
          style={{
            ...abs(-580, HORIZON, 1160, 1700),
            background: [
              `radial-gradient(ellipse 560px 430px at 580px 520px, rgba(232,244,255,${0.42 + level * 0.08}) 0%, rgba(232,244,255,${0.36 + level * 0.08}) 64%, rgba(232,244,255,0) 68%)`,
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 3px, rgba(0,0,0,0.025) 3px 7px)",
              t.desk,
            ].join(", "),
          }}
        />
        {lip}
        <div style={{ ...abs(-226, LID.y + LID.h + 4, 520, 150), background: "rgba(14,20,30,0.42)", clipPath: "polygon(6% 0, 100% 0, 100% 70%, 92% 100%, 0 100%)" }} />
      </>
    );
  }
  const glow = 0.3 + level * 0.1;
  const drift = Math.sin(f / 70) * 6;
  return (
    <>
      <div
        style={{
          ...abs(-580, -40, 1160, HORIZON + 40),
          background: [
            `radial-gradient(ellipse 700px 520px at 360px 40px, rgba(255,196,112,${glow}) 0%, rgba(255,196,112,0) 100%)`,
            `repeating-linear-gradient(116deg, rgba(255,214,150,0) ${drift}px ${48 + drift}px, rgba(255,214,150,${0.14 + level * 0.04}) ${48 + drift}px ${92 + drift}px)`,
            t.wall,
          ].join(", "),
        }}
      />
      <div
        style={{
          ...abs(-580, HORIZON, 1160, 1700),
          background: [
            `radial-gradient(ellipse 760px 620px at 460px 280px, rgba(255,190,105,${0.22 + level * 0.07}) 0%, rgba(255,190,105,0) 100%)`,
            `repeating-linear-gradient(116deg, rgba(255,205,130,0) ${drift}px ${70 + drift}px, rgba(255,205,130,${0.08 + level * 0.03}) ${70 + drift}px ${140 + drift}px)`,
            "repeating-linear-gradient(178deg, rgba(30,14,4,0) 0 26px, rgba(30,14,4,0.16) 26px 28px, rgba(255,220,170,0.05) 28px 31px, rgba(30,14,4,0) 31px 47px)",
            t.desk,
          ].join(", "),
        }}
      />
      {lip}
      <div style={{ ...abs(-236, LID.y + LID.h - 6, 540, 170), borderRadius: "40%", background: "radial-gradient(ellipse at 50% 40%, rgba(30,12,2,0.45) 0%, rgba(30,12,2,0) 70%)" }} />
    </>
  );
};

const KEY_ROWS = 5;
const KEY_COLS = 12;

export const Laptop: React.FC<{ tone: Tone; f: number; keyTimes?: number[]; children?: React.ReactNode }> = ({ tone, f, keyTimes = [], children }) => {
  const lit = new Set<number>();
  keyTimes.forEach((t, i) => {
    if (f >= t && f < t + 3) lit.add(Math.floor(random(`key${i}`) * KEY_ROWS * KEY_COLS));
  });
  const deckTop = LID.y + LID.h;
  const metalA = tone === "cool" ? "#D5DBE3" : "#E3CDB0";
  const metalB = tone === "cool" ? "#8E97A3" : "#9C7E5E";
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < KEY_ROWS; r++) {
    const y0 = 16 + r * 17;
    const t0 = y0 / 128;
    const left = 56 - 46 * t0;
    const right = 564 + 46 * t0;
    const gap = 4;
    const kw = (right - left - gap * (KEY_COLS - 1)) / KEY_COLS;
    for (let c = 0; c < KEY_COLS; c++) {
      const id = r * KEY_COLS + c;
      keys.push(<rect key={id} x={left + c * (kw + gap)} y={y0} width={kw} height={13} rx={3} fill={lit.has(id) ? "#5B6472" : "#24272D"} />);
    }
  }
  return (
    <>
      <svg width={620} height={136} viewBox="0 0 620 136" style={{ position: "absolute", left: -310, top: deckTop - 4 }}>
        <defs>
          <linearGradient id={`deck-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={metalA} />
            <stop offset="1" stopColor={metalB} />
          </linearGradient>
        </defs>
        <polygon points="50,4 570,4 616,130 4,130" fill={`url(#deck-${tone})`} />
        <polygon points="4,130 616,130 614,136 6,136" fill={tone === "cool" ? "#59626E" : "#5E4630"} />
        <rect x={50} y={0} width={520} height={8} fill="#1A1B1F" />
        {keys}
        <rect x={238} y={104} width={144} height={22} rx={5} fill={tone === "cool" ? "#B6BEC8" : "#C9AE8C"} stroke="rgba(0,0,0,0.12)" />
      </svg>
      <div style={{ ...abs(LID.x, LID.y, LID.w, LID.h), borderRadius: 26, background: "linear-gradient(180deg, #2C2E33 0%, #17181B 100%)", boxShadow: tone === "cool" ? "8px 10px 0 rgba(14,20,30,0.35)" : "10px 16px 30px rgba(30,12,2,0.45)" }}>
        <div style={{ ...abs(LID.w / 2 - 4, 4, 8, 8), borderRadius: 4, background: "#3A3D44" }} />
        <div style={{ ...abs(12, 12, SCREEN.w, SCREEN.h), borderRadius: 10, overflow: "hidden", background: UI.bg }}>
          {children}
          <div
            style={{
              ...abs(0, 0, SCREEN.w, SCREEN.h),
              pointerEvents: "none",
              background:
                tone === "cool"
                  ? "linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(225,240,255,0.16) 38%, rgba(255,255,255,0) 47%), linear-gradient(180deg, rgba(200,225,255,0.06), rgba(200,225,255,0))"
                  : "linear-gradient(118deg, rgba(255,255,255,0) 52%, rgba(255,226,180,0.1) 60%, rgba(255,255,255,0) 68%), linear-gradient(180deg, rgba(255,214,160,0.06), rgba(255,214,160,0))",
            }}
          />
        </div>
      </div>
      <div style={{ ...abs(-300, deckTop + 120, 600, 120), background: `radial-gradient(ellipse 50% 50% at 50% 0%, ${TONE[tone].glow} 0%, rgba(0,0,0,0) 100%)`, opacity: 0.35 }} />
    </>
  );
};

const pressOf = (f: number, times: number[], hand: number, finger: number) => {
  let v = 0;
  times.forEach((t, i) => {
    if (i % 2 !== hand || (i * 7 + 3) % 4 !== finger) return;
    const d = Math.abs(f - t - 1);
    if (d < 3) v = Math.max(v, 1 - d / 3);
  });
  return v;
};

const Hand: React.FC<{ tone: Tone; side: 1 | -1; f: number; keyTimes: number[] }> = ({ tone, side, f, keyTimes }) => {
  const t = TONE[tone];
  const hand = side === -1 ? 0 : 1;
  const fingers = [
    { x: -33, len: 30, w: 16 },
    { x: -15, len: 40, w: 18 },
    { x: 4, len: 44, w: 18 },
    { x: 23, len: 40, w: 17 },
  ];
  return (
    <g transform={`scale(${side === -1 ? 1 : -1}, 1)`}>
      <g transform="rotate(-38, 30, 6)">
        <rect x={22} y={-2} width={21} height={48} rx={10.5} fill={t.skinShade} />
        <rect x={24} y={0} width={17} height={42} rx={8.5} fill={t.skin} />
        <rect x={27} y={32} width={11} height={10} rx={4} fill="rgba(255,236,224,0.55)" />
      </g>
      {fingers.map((g, k) => {
        const press = pressOf(f, keyTimes, hand, 3 - k);
        const len = g.len - press * 6;
        return (
          <g key={k} transform={`translate(${g.x}, ${-16 - press * 3})`}>
            <rect x={-g.w / 2} y={-len} width={g.w} height={len + 14} rx={g.w / 2} fill={t.skin} />
            <rect x={-g.w / 2} y={-len} width={g.w} height={len + 14} rx={g.w / 2} fill="none" stroke={t.skinShade} strokeWidth={1.6} opacity={0.7} />
            <path d={`M ${-g.w / 2 + 3} ${-len * 0.45} q ${g.w / 2 - 3} 4 ${g.w - 6} 0`} stroke={t.skinShade} strokeWidth={1.6} fill="none" opacity={0.8} />
            <rect x={-g.w / 2 + 3.5} y={-len + 2} width={g.w - 7} height={9} rx={4} fill="rgba(255,238,228,0.7)" />
          </g>
        );
      })}
      <path d="M -44 40 C -50 14 -50 -6 -42 -16 Q -12 -30 32 -20 C 42 -6 42 18 34 40 Z" fill={t.skin} />
      <path d="M -44 40 C -50 14 -50 -6 -42 -16 Q -40 10 -30 40 Z" fill={t.skinShade} opacity={0.55} />
      {fingers.map((g, k) => <ellipse key={k} cx={g.x} cy={-17} rx={g.w * 0.42} ry={5} fill="rgba(255,236,222,0.45)" />)}
      <path d="M -26 4 Q -6 10 18 2" stroke={t.skinShade} strokeWidth={2} fill="none" opacity={0.45} />
    </g>
  );
};

export const Founder: React.FC<{ tone: Tone; f: number; keyTimes?: number[]; lean?: number }> = ({ tone, f, keyTimes = [], lean = 0 }) => {
  const t = TONE[tone];
  const breathe = Math.sin(f / 26) * 3;
  const hx = 104;
  const hy = DECK + 128;
  const sy = hy + 640 + breathe;
  const arm = (side: 1 | -1) => {
    const wx = side * hx;
    const sx = lean + side * 250;
    return (
      <g key={side}>
        <path d={`M ${wx - side * 38} ${hy + 22} L ${wx + side * 34} ${hy + 22} L ${sx + side * 70} ${sy - 10} L ${sx + side * 70} 2000 L ${sx - side * 120} 2000 L ${sx - side * 110} ${sy + 10} Z`} fill={`url(#sleeve-${tone})`} />
        <path d={`M ${wx + side * 34} ${hy + 22} L ${sx + side * 70} ${sy - 10}`} stroke={t.rim} strokeWidth={4} opacity={0.55} />
        <rect x={wx - 42} y={hy + 12} width={84} height={26} rx={12} fill={t.sleeveHi} transform={`rotate(${side * -9}, ${wx}, ${hy + 24})`} />
      </g>
    );
  };
  return (
    <svg width={1000} height={720} viewBox={`-500 ${DECK - 60} 1000 720`} style={{ position: "absolute", left: -500, top: DECK - 60, overflow: "hidden" }}>
      <defs>
        <linearGradient id={`sleeve-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.sleeveHi} />
          <stop offset="0.5" stopColor={t.sleeve} />
          <stop offset="1" stopColor={tone === "cool" ? "#1E2530" : "#5C4126"} />
        </linearGradient>
        <radialGradient id={`hair-${tone}`} cx="0.42" cy="0.2" r="0.85">
          <stop offset="0" stopColor={tone === "cool" ? "#4A4D55" : "#6A4428"} />
          <stop offset="0.45" stopColor={t.hair} />
          <stop offset="1" stopColor="#0E0C0B" />
        </radialGradient>
        <linearGradient id={`back-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone === "cool" ? "#3A4554" : "#B08A60"} />
          <stop offset="1" stopColor={tone === "cool" ? "#151A21" : "#4A321C"} />
        </linearGradient>
      </defs>
      {arm(-1)}
      {arm(1)}
      <g transform={`translate(${-hx}, ${hy})`}>
        <Hand tone={tone} side={-1} f={f} keyTimes={keyTimes} />
      </g>
      <g transform={`translate(${hx}, ${hy})`}>
        <Hand tone={tone} side={1} f={f} keyTimes={keyTimes} />
      </g>
      <path d={`M ${lean - 460} 2100 L ${lean - 440} ${sy + 150} Q ${lean - 400} ${sy + 50} ${lean - 230} ${sy + 20} Q ${lean} ${sy - 10} ${lean + 230} ${sy + 20} Q ${lean + 400} ${sy + 50} ${lean + 440} ${sy + 150} L ${lean + 460} 2100 Z`} fill={`url(#back-${tone})`} />
      <path d={`M ${lean - 430} ${sy + 140} Q ${lean - 390} ${sy + 46} ${lean - 230} ${sy + 20} Q ${lean} ${sy - 10} ${lean + 230} ${sy + 20} Q ${lean + 390} ${sy + 46} ${lean + 430} ${sy + 140}`} stroke={t.rim} strokeWidth={5} fill="none" opacity={0.5} />
      {tone === "cool" ? (
        <path d={`M ${lean - 190} ${sy + 60} Q ${lean} ${sy + 180} ${lean + 190} ${sy + 60} Q ${lean + 150} ${sy - 10} ${lean} ${sy - 18} Q ${lean - 150} ${sy - 10} ${lean - 190} ${sy + 60} Z`} fill="#2A323D" />
      ) : (
        <path d={`M ${lean - 120} ${sy + 4} Q ${lean} ${sy + 50} ${lean + 120} ${sy + 4}`} stroke="#E9D2AE" strokeWidth={18} fill="none" strokeLinecap="round" />
      )}
      <ellipse cx={lean - 112} cy={sy - 70 + breathe * 0.3} rx={18} ry={30} fill={t.skinShade} />
      <ellipse cx={lean + 112} cy={sy - 70 + breathe * 0.3} rx={18} ry={30} fill={t.skinShade} />
      <ellipse cx={lean} cy={sy - 90 + breathe * 0.3} rx={118} ry={136} fill={`url(#hair-${tone})`} />
      <path d={`M ${lean - 96} ${sy - 170} Q ${lean - 20} ${sy - 236} ${lean + 70} ${sy - 196}`} stroke={t.rim} strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path key={k} d={`M ${lean - 70 + k * 26} ${sy - 196 + Math.abs(k - 2.5) * 10} Q ${lean - 56 + k * 24} ${sy - 120} ${lean - 80 + k * 32} ${sy - 30}`} stroke={tone === "cool" ? "rgba(120,130,145,0.22)" : "rgba(255,200,140,0.2)"} strokeWidth={4} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};

export const sideTint = (tone: Tone, level: number, f: number, flicker = false) => {
  if (tone === "warm") return `rgba(255,160,70,${0.03 + level * 0.02})`;
  const k = Math.floor(f / 2);
  const dip = flicker && random(`fl${k}`) > 0.8 ? 0.1 + random(`fa${k}`) * 0.06 : 0;
  return `rgba(${Math.round(40 - dip * 200)},${Math.round(70 - dip * 300)},${Math.round(120 - dip * 500)},${0.05 + level * 0.04 + dip})`;
};

export const StickyNote: React.FC<{ x: number; y: number; rot?: number; color?: string; text?: string; size?: number; tone: Tone; ink?: string; scale?: number }> = ({ x, y, rot = 0, color = "#F6D44A", text, size = 120, tone, ink = "#2B2A26", scale = 1 }) => (
  <div
    style={{
      ...abs(x - size / 2, y - size / 2, size, size),
      transform: `rotate(${rot}deg) scale(${scale})`,
      background: `linear-gradient(160deg, ${color} 0%, ${color} 70%, rgba(0,0,0,0.08) 100%), ${color}`,
      boxShadow: TONE[tone].shadow(0.6),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT.hand,
      fontWeight: 700,
      fontSize: Math.max(44, size * 0.36),
      color: ink,
      lineHeight: 1,
      textAlign: "center",
    }}
  >
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 18, background: "rgba(0,0,0,0.06)" }} />
    {text}
  </div>
);

export const Mug: React.FC<{ x: number; y: number; tone: Tone; f: number; full?: boolean; handle?: 1 | -1; color?: string; scale?: number }> = ({ x, y, tone, f, full = true, handle = 1, color = "#F2F2EE", scale = 1 }) => {
  const steam = full ? [0, 1, 2].map((k) => {
    const ph = (f / 40 + k / 3) % 1;
    return <path key={k} d={`M ${70 + (k - 1) * 18} ${30 - ph * 70} q 14 -18 0 -36 q -14 -18 0 -36`} stroke="rgba(255,240,220,0.5)" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI) * 0.8} />;
  }) : null;
  return (
    <svg width={160} height={230} viewBox="0 -80 160 230" style={{ position: "absolute", left: x - 80, top: y - 80 - 60, overflow: "visible", transform: `scale(${scale})` }}>
      <ellipse cx={86} cy={128} rx={66} ry={20} fill={tone === "cool" ? "rgba(12,18,28,0.45)" : "rgba(30,12,2,0.4)"} transform={tone === "cool" ? "translate(16, 6)" : "translate(10, 8)"} />
      <path d={handle === 1 ? "M 126 40 q 40 4 34 38 q -6 26 -36 22" : "M 34 40 q -40 4 -34 38 q 6 26 36 22"} stroke={color} strokeWidth={14} fill="none" />
      <path d="M 30 22 L 36 116 Q 80 140 124 116 L 130 22 Z" fill={color} />
      <path d="M 30 22 L 36 116 Q 50 124 62 126 L 58 26 Z" fill="rgba(0,0,0,0.08)" />
      {tone === "cool" ? <rect x={33} y={56} width={94} height={12} fill="#3C6FB0" /> : <rect x={33} y={56} width={94} height={12} fill="#B4552E" />}
      <ellipse cx={80} cy={22} rx={50} ry={16} fill={full ? "#3A1F0E" : "#D8D4CC"} stroke={color} strokeWidth={4} />
      {!full ? <ellipse cx={80} cy={26} rx={30} ry={8} fill="none" stroke="#8B6A4A" strokeWidth={3} opacity={0.6} /> : <ellipse cx={70} cy={18} rx={16} ry={4} fill="rgba(255,220,180,0.35)" />}
      {steam}
    </svg>
  );
};

export const PaperCup: React.FC<{ x: number; y: number; tone: Tone; tipped?: number }> = ({ x, y, tone, tipped = 0 }) => (
  <div style={{ ...abs(x - 60, y - 90, 120, 160) }}>
    {tipped > 0 ? <div style={{ ...abs(-40 + 60 * tipped, 110, 220 * tipped, 60 * tipped), borderRadius: "50%", background: "rgba(74,44,22,0.75)" }} /> : null}
    <svg width={120} height={160} viewBox="0 0 120 160" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `rotate(${tipped * 78}deg)`, transformOrigin: "60px 140px" }}>
      <ellipse cx={66} cy={146} rx={40} ry={11} fill="rgba(12,18,28,0.4)" transform="translate(12,4)" opacity={1 - tipped} />
      <path d="M 22 20 L 34 144 Q 60 154 86 144 L 98 20 Z" fill="#EDE6DA" />
      <rect x={26} y={62} width={68} height={40} fill={tone === "cool" ? "#7A8C9E" : "#B07A4A"} transform="skewY(0)" />
      <ellipse cx={60} cy={20} rx={40} ry={11} fill="#3B3F46" />
      <ellipse cx={60} cy={16} rx={34} ry={7} fill="#4C515A" />
    </svg>
  </div>
);

export const Crumple: React.FC<{ x: number; y: number; r?: number; tone: Tone }> = ({ x, y, r = 36, tone }) => (
  <svg width={r * 2 + 30} height={r * 2 + 30} viewBox={`${-r - 15} ${-r - 15} ${r * 2 + 30} ${r * 2 + 30}`} style={{ position: "absolute", left: x - r - 15, top: y - r - 15, overflow: "visible" }}>
    <circle cx={tone === "cool" ? 8 : 6} cy={tone === "cool" ? 10 : 10} r={r} fill="rgba(12,18,28,0.4)" />
    <path d={`M ${-r} 0 Q ${-r * 0.9} ${-r * 0.8} 0 ${-r} Q ${r * 0.9} ${-r * 0.9} ${r} 0 Q ${r * 0.85} ${r * 0.9} 0 ${r} Q ${-r * 0.9} ${r * 0.85} ${-r} 0 Z`} fill="#ECEDEA" />
    <path d={`M ${-r * 0.6} ${-r * 0.2} L ${-r * 0.1} ${r * 0.1} L ${r * 0.4} ${-r * 0.4} M ${-r * 0.2} ${r * 0.6} L ${r * 0.1} ${r * 0.05} L ${r * 0.6} ${r * 0.3}`} stroke="#A8ACB2" strokeWidth={3} fill="none" />
  </svg>
);

export const Paper: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; tone: Tone; stamp?: string; mark?: boolean; lines?: number }> = ({ x, y, w = 200, h = 250, rot = 0, tone, stamp, mark = false, lines = 6 }) => (
  <div style={{ ...abs(x - w / 2, y - h / 2, w, h), transform: `rotate(${rot}deg)`, background: tone === "cool" ? "#EEF1F3" : "#F4E9D8", boxShadow: TONE[tone].shadow(0.5) }}>
    {Array.from({ length: lines }, (_, i) => (
      <div key={i} style={{ ...abs(22, 30 + i * 28, (w - 44) * (i === 0 ? 0.6 : 0.8 + 0.2 * random(`pl${x}${i}`)), 8), borderRadius: 4, background: "rgba(40,44,52,0.22)" }} />
    ))}
    {stamp ? (
      <div style={{ ...abs(14, h * 0.45, w - 28), transform: "rotate(-12deg)", border: "5px solid #C93434", borderRadius: 8, color: "#C93434", fontFamily: FONT.display, fontWeight: 800, fontSize: 40, letterSpacing: "0.02em", textAlign: "center", lineHeight: 1.15 }}>{stamp}</div>
    ) : null}
    {mark ? (
      <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: "absolute", left: w / 2 - 55, top: h / 2 - 40, transform: "rotate(-10deg)" }}>
        <circle cx={55} cy={55} r={46} fill="none" stroke="#C93434" strokeWidth={8} />
        <path d="M 33 33 L 77 77 M 77 33 L 33 77" stroke="#C93434" strokeWidth={10} strokeLinecap="round" />
      </svg>
    ) : null}
  </div>
);

export const Notebook: React.FC<{ x: number; y: number; rot?: number; tone: Tone; open?: boolean }> = ({ x, y, rot = 0, tone, open = false }) => (
  <div style={{ ...abs(x - 120, y - 150, 240, 300), transform: `rotate(${rot}deg)` }}>
    <div style={{ ...abs(0, 0, 240, 300), borderRadius: 14, background: open ? "#F6EEDF" : "linear-gradient(160deg, #3D5A4A 0%, #2A4134 100%)", boxShadow: TONE[tone].shadow(0.7) }} />
    {open
      ? [0, 1, 2, 3].map((i) => (
          <div key={i} style={{ ...abs(30, 46 + i * 54, 180, 40), display: "flex", alignItems: "center", gap: 14 }}>
            <svg width={30} height={30} viewBox="0 0 24 24">
              <rect x={2} y={2} width={20} height={20} rx={4} fill="none" stroke="#3D5A4A" strokeWidth={2.4} />
              <path d="M6 12.5 L10.5 17 L18 8" stroke="#1E9A5F" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ height: 8, width: 120 - i * 14, borderRadius: 4, background: "rgba(40,44,52,0.25)" }} />
          </div>
        ))
      : <div style={{ ...abs(186, 0, 16, 300), background: "#1D2E25" }} />}
    <div style={{ ...abs(250, 20, 18, 250), borderRadius: 9, background: "linear-gradient(90deg, #1E1F22, #4A4D55 50%, #1E1F22)", boxShadow: TONE[tone].shadow(0.4) }} />
  </div>
);

export const Plant: React.FC<{ x: number; y: number; f: number; grow?: number; tone?: Tone }> = ({ x, y, f, grow = 1, tone = "warm" }) => {
  const sway = Math.sin(f / 45) * 2;
  const leaves = [
    [-60, -150, -30],
    [50, -170, 28],
    [-20, -210, -8],
    [80, -110, 50],
    [-90, -90, -55],
    [20, -250, 6],
  ];
  return (
    <svg width={300} height={360} viewBox="-150 -300 300 360" style={{ position: "absolute", left: x - 150, top: y - 300, overflow: "visible" }}>
      <ellipse cx={14} cy={56} rx={80} ry={14} fill={tone === "cool" ? "rgba(12,18,28,0.4)" : "rgba(30,12,2,0.35)"} />
      {leaves.map(([lx, ly, r], i) => {
        const s = clamp01(grow * 1.2 - i * 0.12);
        if (s <= 0) return null;
        return (
          <g key={i} transform={`rotate(${(r ?? 0) + sway}, 0, -10) scale(${s})`}>
            <path d={`M 0 -10 Q ${(lx ?? 0) * 0.3} ${(ly ?? 0) * 0.5} ${lx} ${ly}`} stroke="#3E5A2A" strokeWidth={5} fill="none" />
            <ellipse cx={lx} cy={ly} rx={30} ry={62} fill={i % 2 ? "#5F8A3C" : "#4C7530"} transform={`rotate(${(r ?? 0) * 0.6}, ${lx}, ${ly})`} />
            <path d={`M ${lx} ${(ly ?? 0) + 50} L ${lx} ${(ly ?? 0) - 50}`} stroke="rgba(220,240,180,0.35)" strokeWidth={3} transform={`rotate(${(r ?? 0) * 0.6}, ${lx}, ${ly})`} />
          </g>
        );
      })}
      <path d="M -64 -10 L 64 -10 L 52 60 L -52 60 Z" fill="#C46A3E" />
      <rect x={-70} y={-22} width={140} height={20} rx={6} fill="#D9804F" />
    </svg>
  );
};

export const DayCard: React.FC<{ f: number; labels: string[]; flips: number[]; x: number; y: number; w?: number; h?: number; lift?: number }> = ({ f, labels, flips, x, y, w = 456, h = 136, lift = 0 }) => {
  let idx = 0;
  let p = 1;
  flips.forEach((at, i) => {
    if (f >= at) {
      idx = i + 1;
      p = clamp01((f - at) / 10);
    }
  });
  const cur = labels[Math.min(idx, labels.length - 1)]!;
  const prev = labels[Math.max(0, idx - 1)]!;
  const flipping = p < 1 && idx > 0;
  const half = h / 2;
  const face = (text: string, top: boolean, extra: React.CSSProperties = {}) => (
    <div style={{ position: "absolute", left: 0, top: top ? 0 : half + 2, width: w, height: half - 1, overflow: "hidden", borderRadius: top ? "18px 18px 4px 4px" : "4px 4px 18px 18px", background: top ? "linear-gradient(180deg, #2B2D33, #212328)" : "linear-gradient(180deg, #1B1C20, #24262B)", ...extra }}>
      <div style={{ position: "absolute", left: 0, width: w, top: top ? 0 : -half - 2, height: h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: text.length > 7 ? h * 0.5 : h * 0.56, letterSpacing: "-0.02em", color: "#F7F4EE" }}>{text}</div>
    </div>
  );
  const topFlap = flipping && p < 0.5 ? Math.cos(p * Math.PI) : 0;
  const botFlap = flipping && p >= 0.5 ? -Math.cos(p * Math.PI) : 0;
  return (
    <div style={{ ...abs(x - w / 2, y - lift, w, h + 20) }}>
      <div style={{ ...abs(-8, -8, w + 16, h + 16), borderRadius: 24, background: "#0F1012", boxShadow: "6px 12px 24px rgba(0,0,0,0.45)" }} />
      {face(flipping ? cur : cur, true)}
      {face(flipping ? prev : cur, false)}
      {flipping && p < 0.5 ? <div style={{ ...abs(0, 0, w, half), transform: `scaleY(${topFlap})`, transformOrigin: "50% 100%" }}>{face(prev, true, { filter: `brightness(${0.7 + topFlap * 0.3})` })}</div> : null}
      {flipping && p >= 0.5 ? <div style={{ ...abs(0, half + 2, w, half), transform: `scaleY(${botFlap})`, transformOrigin: "50% 0%" }}>{face(cur, false, { top: 0, filter: `brightness(${0.7 + botFlap * 0.3})` })}</div> : null}
      <div style={{ ...abs(0, half - 1, w, 3), background: "#0A0A0C" }} />
      <div style={{ ...abs(-14, half - 12, 12, 24), borderRadius: 4, background: "#3A3C42" }} />
      <div style={{ ...abs(w + 2, half - 12, 12, 24), borderRadius: 4, background: "#3A3C42" }} />
    </div>
  );
};

export const Divider: React.FC<{ x: number; speed?: number }> = ({ x, speed = 0 }) => {
  const wide = 1 + Math.min(1.5, Math.abs(speed) * 0.04);
  return (
    <>
      <div style={{ ...abs(x - 40 * wide, 0, 40 * wide, 1920), background: "linear-gradient(90deg, rgba(150,200,255,0) 0%, rgba(150,200,255,0.22) 100%)" }} />
      <div style={{ ...abs(x, 0, 40 * wide, 1920), background: "linear-gradient(90deg, rgba(255,196,110,0.26) 0%, rgba(255,196,110,0) 100%)" }} />
      <div style={{ ...abs(x - 4, 0, 8, 1920), background: "linear-gradient(90deg, #DDE6EE 0%, #FFFFFF 50%, #F6E6CC 100%)", boxShadow: "0 0 0 1px rgba(0,0,0,0.25)" }} />
    </>
  );
};

export const SideWindow: React.FC<{ x0: number; x1: number; cam: Cam; mirror: 1 | -1; dim?: number; tint?: string; children: React.ReactNode }> = ({ x0, x1, cam, mirror, dim = 0, tint, children }) => {
  const w = Math.max(0, x1 - x0);
  if (w < 1) return null;
  const cx = w / 2 + mirror * cam.m;
  return (
    <div style={{ ...abs(x0, 0, w, 1920), overflow: "hidden" }}>
      <div style={{ position: "absolute", left: cx, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(0px, ${SCREEN.cy + cam.oy}px) scale(${cam.s}) translate(0px, ${-SCREEN.cy}px)` }}>{children}</div>
      {tint || dim > 0.002 ? <div style={{ ...abs(0, 0, w, 1920), background: [tint ? `linear-gradient(${tint}, ${tint})` : null, dim > 0.002 ? `linear-gradient(rgba(6,8,12,${dim}), rgba(6,8,12,${dim}))` : null].filter(Boolean).join(", ") }} /> : null}
    </div>
  );
};

export const ScreenBar: React.FC<{ title: string; icon?: "mail" | "search" | "cal" | "chart" | "inbox"; right?: React.ReactNode; tint?: string }> = ({ title, icon = "mail", right, tint = UI.bar }) => (
  <div style={{ ...abs(0, 0, SCREEN.w, SCREEN.bar), background: tint, borderBottom: `2px solid ${UI.line}`, display: "flex", alignItems: "center", padding: "0 22px", gap: 14, boxSizing: "border-box" }}>
    <Glyph name={icon} size={44} color={UI.mute} />
    <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: 48, color: UI.ink, letterSpacing: "-0.025em", flex: 1, lineHeight: 1 }}>{title}</div>
    {right}
  </div>
);

export const Glyph: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 32, color = UI.ink }) => {
  const s = { stroke: color, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {name === "mail" || name === "inbox" ? (
        <>
          <rect x={3} y={5} width={18} height={14} rx={2.5} {...s} />
          <path d="M3.5 6.5 L12 12.5 L20.5 6.5" {...s} />
        </>
      ) : null}
      {name === "search" ? (
        <>
          <circle cx={10.5} cy={10.5} r={6.5} {...s} />
          <path d="M15.5 15.5 L21 21" {...s} />
        </>
      ) : null}
      {name === "cal" ? (
        <>
          <rect x={3} y={5} width={18} height={16} rx={2.5} {...s} />
          <path d="M3 10 H21 M8 3 V7 M16 3 V7" {...s} />
        </>
      ) : null}
      {name === "chart" ? <path d="M4 20 V4 M4 20 H20 M8 16 L12 11 L15 13 L20 6" {...s} /> : null}
      {name === "flame" ? <path d="M12 3 C14 7 18 9 18 14 A6 6 0 0 1 6 14 C6 11 8 9.5 9 8 C9.5 10 10.5 11 11.5 11 C11 8 11 5 12 3 Z" fill={color} stroke="none" /> : null}
      {name === "check" ? <path d="M5 12.5 L10 17.5 L19 7" {...s} strokeWidth={3} /> : null}
      {name === "shield" ? <path d="M12 3 L19.5 6 V11.5 C19.5 16 16.3 19.4 12 21 C7.7 19.4 4.5 16 4.5 11.5 V6 Z" {...s} /> : null}
      {name === "phone" ? <path d="M6.5 3.5 L9.5 3.5 L11 8 L9 9.5 C10 11.8 12.2 14 14.5 15 L16 13 L20.5 14.5 V17.5 C20.5 19 19.3 20.3 17.8 20.2 C10 19.6 4.4 14 3.8 6.2 C3.7 4.7 5 3.5 6.5 3.5 Z" fill={color} stroke="none" /> : null}
    </svg>
  );
};

export const MiniCursor: React.FC<{ x: number; y: number; press?: number }> = ({ x, y, press = 0 }) => (
  <svg width={50} height={66} viewBox="0 0 24 34" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.15})`, transformOrigin: "0 0", }}>
    <path d="M2 2 L2 27 L8.2 21.4 L12.4 31 L16.6 29.2 L12.5 19.8 L21 19.8 Z" fill="#111" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

export const Avatar: React.FC<{ letter: string; color: string; size?: number }> = ({ letter, color, size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: Math.max(40, size * 0.5), color: "#fff", flexShrink: 0 }}>{letter}</div>
);

export const NotifyCard: React.FC<{ name: string; text: string; letter: string; color: string; y: number; p?: number; hot?: number; h?: number }> = ({ name, text, letter, color, y, p = 1, hot = 0, h = 196 }) => (
  <div
    style={{
      ...abs(12, y, SCREEN.w - 24, h),
      borderRadius: 22,
      background: hot > 0 ? `rgba(221,243,230,${0.4 + hot * 0.6})` : "#FFFFFF",
      border: `3px solid ${hot > 0 ? "rgba(30,154,95,0.55)" : UI.line}`,
      boxShadow: "0 4px 12px rgba(20,24,32,0.1)",
      padding: "16px 18px",
      boxSizing: "border-box",
      opacity: clamp01(p * 1.6),
      transform: `translateY(${(1 - p) * -50}px)`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Avatar letter={letter} color={color} size={80} />
      <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 50, color: UI.ink, letterSpacing: "-0.03em", lineHeight: 1.05, whiteSpace: "nowrap" }}>{name}</div>
    </div>
    <div style={{ marginTop: 12, fontFamily: FONT.ui, fontWeight: 560, fontSize: 50, color: "#2F3540", letterSpacing: "-0.025em", lineHeight: 1.05, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

export const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 100, height: 58, borderRadius: 29, background: on > 0.5 ? UI.green : "#C9CED6", position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", top: 6, left: 6 + on * 42, width: 46, height: 46, borderRadius: 23, background: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
  </div>
);

export const SideCaption: React.FC<{ f: number; words: Word[]; voAt: number; cx: number; width: number; y?: number; max?: number; from?: number; to?: number; size?: number; linger?: number }> = ({ f, words, voAt, cx, width, y = 1268, max = 3, from = 0, to = 1e9, size = 54, linger = 0.45 }) => {
  if (f < from || f >= to) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, max);
  const k = chunks.findIndex((c, i) => {
    const start = c.words[0]!.start - 0.08;
    const next = chunks[i + 1];
    const end = Math.min(c.words[c.words.length - 1]!.end + linger, next ? next.words[0]!.start - 0.08 : 1e9);
    return t >= start && t < end;
  });
  const cur = chunks[k];
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const prevChunk = chunks[k - 1];
  const joined = prevChunk && cur.words[0]!.start - prevChunk.words[prevChunk.words.length - 1]!.end < linger + 0.1;
  const p = joined ? 1 : prog(f, startF, startF + 5);
  return (
    <div style={{ ...abs(cx - width / 2, y, width), display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: size, letterSpacing: "-0.015em", lineHeight: 1.16, padding: "12px 24px", borderRadius: 20, background: "rgba(12,13,16,0.9)", textAlign: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
        {cur.words.map((w, i) => (
          <span key={i} style={{ color: t >= w.start - 0.03 ? "#F7F5F0" : "rgba(247,245,240,0.38)" }}>
            {w.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#0C0D10", overflow: "hidden" }}>{children}</AbsoluteFill>;

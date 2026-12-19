import { AbsoluteFill, random } from "remotion";
import { clamp, lin } from "../craft";
import { PixelText } from "./pixel";

export const U = 10;
export const GROUND_Y = 1200;
export const HERO_SX = 240;
export const OUTLINE = "#1B1B2F";
export const SKY_TOP = "#5DB8F5";
export const SKY_BOTTOM = "#B4E6FF";
export const GRASS = "#3FBF4A";
export const GRASS_DARK = "#2A8E3A";
export const DIRT = "#9A6235";
export const DIRT_DARK = "#7A4A26";
export const GOLD = "#F6C04A";
export const RED = "#E8402F";
export const BLUE = "#4A8EDB";
export const WHITE = "#F6F6F2";
export const NIGHT = "#0E0B1E";

export type Palette = Record<string, string>;

export const HERO_PAL: Palette = { K: OUTLINE, W: WHITE, S: "#C8CEDE", R: RED, E: OUTLINE };

const BODY = [
  ".KKKKKKKKKKKK.",
  "KWWWWWWWWWWWWK",
  "KSKWWWWWWWWKSK",
  "KWWKWWWWWWKWWK",
  "KWWWKWWWWKWWWK",
  "KWWWWKKKKWWWWK",
  "KWWEWWWWWWEWWK",
  "KWWEWWWWWWEWWK",
  "KWWWWWRRWWWWWK",
  "KSSSSSSSSSSSSK",
  ".KKKKKKKKKKKK.",
];
export const HERO_RUN_A = [...BODY, "...KK....KK...", "..KK......KK.."];
export const HERO_RUN_B = [...BODY, "....KK..KK....", "....KK..KK...."];
export const HERO_JUMP = [...BODY, "..KK......KK..", ".KK........KK."];
export const HERO_W = 14 * U;
export const HERO_H = 13 * U;

export const HEART = [".RR.RR.", "RRRRRRR", "RRWRRRR", ".RRRRR.", "..RRR..", "...R..."];
export const HEART_EMPTY = [".KK.KK.", "K..K..K", "K.....K", ".K...K.", "..K.K..", "...K..."];
export const BOX = [
  "KKKKKKKKKKKK",
  "KGGGGGGGGGGK",
  "KGYGGGGGGYGK",
  "KGGGGWWGGGGK",
  "KGGGGWWGGGGK",
  "KGGWWWWWWGGK",
  "KGGWWWWWWGGK",
  "KGGGGWWGGGGK",
  "KGGGGWWGGGGK",
  "KGYGGGGGGYGK",
  "KGGGGGGGGGGK",
  "KKKKKKKKKKKK",
];
export const BOX_USED = BOX.map((r) => r.replace(/[GYW]/g, "D"));
export const BOX_PAL: Palette = { K: OUTLINE, G: GOLD, Y: "#FFE9A8", W: WHITE, D: "#8C7A5E" };
export const FLAG = ["KKKKK..", "KRRRRK.", "KRRRRRK", "KRRRRK.", "KKKKK..", "K......", "K......"];
export const STAR = ["...Y...", "...Y...", ".YYYYY.", "YYYWYYY", ".YYYYY.", ".Y...Y.", "Y.....Y"];

export const Sprite: React.FC<{ rows: string[]; pal: Palette; u?: number; x: number; y: number; flip?: boolean; style?: React.CSSProperties }> = ({ rows, pal, u = U, x, y, flip = false, style }) => {
  const w = rows[0]?.length ?? 0;
  const rects: React.ReactNode[] = [];
  rows.forEach((row, ry) => {
    let start = -1;
    for (let rx = 0; rx <= row.length; rx++) {
      const c = row[rx];
      const prev = row[start];
      if (start >= 0 && (c !== prev || rx === row.length)) {
        const color = prev ? pal[prev] : undefined;
        if (color) rects.push(<rect key={`${ry}-${start}`} x={start} y={ry} width={rx - start} height={1} fill={color} />);
        start = -1;
      }
      if (start < 0 && c && c !== "." && rx < row.length) start = rx;
    }
  });
  return (
    <svg width={w * u} height={rows.length * u} viewBox={`0 0 ${w} ${rows.length}`} shapeRendering="crispEdges" style={{ position: "absolute", left: x, top: y, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible", ...style }}>
      {rects}
    </svg>
  );
};

export const Text: React.FC<{ text: string; px: number; color: string; x?: number; y?: number; center?: boolean; shadow?: string; lineGap?: number }> = ({ text, px, color, x, y, center = false, shadow = OUTLINE, lineGap = 3 }) => (
  <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, transform: center ? "translateX(-50%)" : undefined, display: "flex", flexDirection: "column", alignItems: center ? "center" : "flex-start", gap: lineGap * px }}>
    {text.split("\n").map((line, i) => (
      <div key={i} style={{ filter: shadow ? `drop-shadow(${px}px ${px}px 0 ${shadow})` : undefined }}>
        <PixelText text={line} px={px} on={color} gap={0} />
      </div>
    ))}
  </div>
);

export const Sky: React.FC<{ camX: number; tint?: string }> = ({ camX, tint }) => {
  const bands = [SKY_TOP, "#6CC0F7", "#7CC8F9", "#8DD1FB", "#A0DBFD", SKY_BOTTOM];
  const hillsFar = Array.from({ length: 14 }).map((_, i) => ({ x: i * 260 - ((camX * 0.25) % 260), h: 200 + random(`hf${i}`) * 160 }));
  const hillsNear = Array.from({ length: 12 }).map((_, i) => ({ x: i * 330 - ((camX * 0.5) % 330), h: 120 + random(`hn${i}`) * 120 }));
  return (
    <AbsoluteFill>
      {bands.map((c, i) => (
        <div key={c} style={{ position: "absolute", left: 0, right: 0, top: (i * GROUND_Y) / bands.length, height: GROUND_Y / bands.length + 1, background: c }} />
      ))}
      {[0, 1, 2, 3].map((i) => {
        const x = ((i * 380 - camX * 0.12) % 1520 + 1520) % 1520 - 200;
        return <Sprite key={i} rows={["...WWWW....", ".WWWWWWWW..", "WWWWWWWWWWW", ".SSSSSSSSS."]} pal={{ W: "#FFFFFF", S: "#DCEFFC" }} u={U * 1.6} x={x} y={420 + (i % 2) * 140} />;
      })}
      {hillsFar.map((h, i) => (
        <div key={`f${i}`} style={{ position: "absolute", left: h.x - 60, top: GROUND_Y - h.h, width: 380, height: h.h, background: "#7FBF9A", clipPath: "polygon(0 100%, 15% 40%, 30% 40%, 30% 10%, 70% 10%, 70% 40%, 85% 40%, 100% 100%)" }} />
      ))}
      {hillsNear.map((h, i) => (
        <div key={`n${i}`} style={{ position: "absolute", left: h.x - 40, top: GROUND_Y - h.h, width: 300, height: h.h, background: "#4FA866", clipPath: "polygon(0 100%, 20% 30%, 40% 30%, 40% 0, 60% 0, 60% 30%, 80% 30%, 100% 100%)" }} />
      ))}
      {tint && <AbsoluteFill style={{ background: tint }} />}
    </AbsoluteFill>
  );
};

export const Ground: React.FC<{ camX: number; gaps?: [number, number][]; y?: number }> = ({ camX, gaps = [], y = GROUND_Y }) => {
  const xs: [number, number][] = [];
  let cur = camX - 200;
  const end = camX + 1300;
  for (const [g0, g1] of [...gaps].sort((a, b) => a[0] - b[0])) {
    if (g1 < cur || g0 > end) continue;
    if (g0 > cur) xs.push([cur, g0]);
    cur = Math.max(cur, g1);
  }
  if (cur < end) xs.push([cur, end]);
  return (
    <>
      {xs.map(([a, b]) => (
        <div key={a} style={{ position: "absolute", left: a - camX, top: y, width: b - a, bottom: 0, background: DIRT, backgroundImage: `linear-gradient(${GRASS} 0 ${3 * U}px, ${GRASS_DARK} ${3 * U}px ${4 * U}px, transparent ${4 * U}px), radial-gradient(${DIRT_DARK} 30%, transparent 32%)`, backgroundSize: `100% 100%, ${6 * U}px ${6 * U}px`, backgroundPosition: `0 0, ${-camX % (6 * U)}px ${5 * U}px`, borderLeft: `${U}px solid ${OUTLINE}`, borderRight: `${U}px solid ${OUTLINE}`, boxShadow: `inset 0 ${U}px 0 #7BE07F` }} />
      ))}
    </>
  );
};

export const Pit: React.FC<{ camX: number; x0: number; x1: number; label?: string }> = ({ camX, x0, x1, label }) => (
  <>
    <div style={{ position: "absolute", left: x0 - camX, top: GROUND_Y, width: x1 - x0, bottom: 0, background: `linear-gradient(${NIGHT}, #2A0F1C)` }} />
    {Array.from({ length: Math.floor((x1 - x0) / (3 * U)) }).map((_, i) => (
      <Sprite key={i} rows={["..R..", ".RRR.", "RRRRR"]} pal={{ R: "#B4232F" }} u={U} x={x0 - camX + i * 3 * U + 5} y={1610} />
    ))}
    {label && (
      <div style={{ position: "absolute", left: x1 - camX + 50, top: GROUND_Y - 190 }}>
        <div style={{ position: "absolute", left: 60, top: 90, width: U * 2, height: 110, background: DIRT_DARK, border: `${U * 0.6}px solid ${OUTLINE}` }} />
        <div style={{ position: "relative", background: RED, border: `${U}px solid ${OUTLINE}`, padding: `${U}px ${U * 1.6}px` }}>
          <Text text={label} px={9} color={WHITE} />
        </div>
      </div>
    )}
  </>
);

export const Sign: React.FC<{ camX: number; x: number; text: string; px?: number; color?: string; y?: number }> = ({ camX, x, text, px = 8, color = WHITE, y = GROUND_Y - 260 }) => (
  <div style={{ position: "absolute", left: x - camX, top: y }}>
    <div style={{ position: "absolute", left: "50%", marginLeft: -U, top: 60, width: U * 2, height: GROUND_Y - y - 60, background: DIRT_DARK, border: `${U * 0.6}px solid ${OUTLINE}` }} />
    <div style={{ position: "relative", background: DIRT, border: `${U}px solid ${OUTLINE}`, boxShadow: `inset 0 -${U}px 0 ${DIRT_DARK}`, padding: `${U * 1.4}px ${U * 2}px` }}>
      <Text text={text} px={px} color={color} />
    </div>
  </div>
);

export const Hero: React.FC<{ f: number; x: number; y: number; air?: boolean; hurt?: boolean; glow?: number }> = ({ f, x, y, air = false, hurt = false, glow = 0 }) => {
  const rows = air ? HERO_JUMP : Math.floor(f / 4) % 2 ? HERO_RUN_A : HERO_RUN_B;
  const blink = hurt && Math.floor(f / 2) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y + (air ? 0 : Math.floor(f / 4) % 2 ? 0 : -U) - HERO_H, opacity: blink ? 0.25 : 1 }}>
      {glow > 0 && <div style={{ position: "absolute", left: -3 * U, top: -3 * U, width: HERO_W + 6 * U, height: HERO_H + 6 * U, border: `${U}px solid ${GOLD}`, opacity: glow * (0.6 + 0.4 * Math.sin(f / 3)), clipPath: "polygon(20% 0, 80% 0, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0 80%, 0 20%)" }} />}
      <Sprite rows={rows} pal={hurt ? { ...HERO_PAL, W: "#FFB3A8" } : HERO_PAL} x={0} y={0} />
    </div>
  );
};

export const jumpY = (f: number, peaks: number[], height = 28 * U, half = 9) =>
  Math.min(0, ...peaks.map((p) => {
    const k = (f - (p - half)) / (half * 2);
    return k > 0 && k < 1 ? -Math.sin(k * Math.PI) * height : 0;
  }));

export const Hearts: React.FC<{ f: number; total: number; steps: { at: number; n: number }[]; x?: number; y?: number; label?: string }> = ({ f, total, steps, x = 60, y = 250, label = "REP" }) => {
  const idx = steps.findLastIndex((s) => f >= s.at);
  const cur = steps[idx];
  const n = cur?.n ?? total;
  const changed = cur ? f - cur.at < 10 : false;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 3 * U, padding: `${1.6 * U}px ${2.4 * U}px`, background: "rgba(14,11,30,0.82)", border: `${0.6 * U}px solid ${WHITE}` }}>
      <Text text={label} px={7} color={GOLD} />
      <div style={{ display: "flex", gap: U }}>
        {Array.from({ length: total }).map((_, i) => {
          const on = i < n;
          const pulse = changed && (i === n || i === n - 1) && Math.floor(f / 2) % 2 === 0;
          return (
            <div key={i} style={{ position: "relative", width: 7 * 8, height: 6 * 8, opacity: pulse ? 0.3 : 1 }}>
              <Sprite rows={on ? HEART : HEART_EMPTY} pal={{ R: RED, W: "#FFC2BA", K: "#7A7A90" }} u={8} x={0} y={0} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ItemBox: React.FC<{ f: number; camX: number; x: number; y: number; hitAt: number }> = ({ f, camX, x, y, hitAt }) => {
  const k = f - hitAt;
  const bump = k >= 0 && k < 8 ? -Math.sin((k / 8) * Math.PI) * 3 * U : 0;
  return <Sprite rows={k >= 0 ? BOX_USED : BOX} pal={BOX_PAL} x={x - camX} y={y + bump} />;
};

export const Pickup: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; outAt?: number }> = ({ f, at, x, y, text, color = GOLD, outAt = 1e9 }) => {
  if (f < at || f >= outAt) return null;
  const k = clamp((f - at) / 14);
  const rise = (1 - Math.pow(1 - k, 3)) * 16 * U;
  return (
    <div style={{ position: "absolute", left: x, top: y - rise }}>
      <Text text={text} px={8} color={color} center />
    </div>
  );
};

export const Burst: React.FC<{ f: number; at: number; x: number; y: number; color?: string; count?: number }> = ({ f, at, x, y, color = GOLD, count = 10 }) => {
  const k = f - at;
  if (k < 0 || k > 16) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const d = k * 1.6 * U;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d - U, top: y + Math.sin(a) * d - U, width: 2 * U, height: 2 * U, background: i % 2 ? color : WHITE, opacity: 1 - k / 16 }} />;
      })}
    </>
  );
};

export const Projectile: React.FC<{ f: number; hitAt: number; x: number; y: number; travel?: number }> = ({ f, hitAt, x, y, travel = 12 }) => {
  const k = (f - (hitAt - travel)) / travel;
  if (k < 0 || k > 1) return null;
  return <Sprite rows={FLAG} pal={{ K: OUTLINE, R: RED }} u={U} x={x + (1 - k) * 760} y={y - Math.sin(k * Math.PI) * 60} flip />;
};

export const Mailbox: React.FC<{ f: number; camX: number; x: number; raiseAt: number; label?: string }> = ({ f, camX, x, raiseAt, label = "INBOX" }) => {
  const up = clamp((f - raiseAt) / 8);
  return (
    <div style={{ position: "absolute", left: x - camX, top: GROUND_Y - 420 }}>
      <div style={{ position: "absolute", left: 72, top: 170, width: 2 * U, height: 250, background: DIRT_DARK, border: `${0.6 * U}px solid ${OUTLINE}` }} />
      <div style={{ position: "absolute", left: 0, top: 70, width: 180, height: 110, background: BLUE, border: `${U}px solid ${OUTLINE}`, borderRadius: `${5 * U}px ${5 * U}px 0 0` }} />
      <div style={{ position: "absolute", left: 186, top: 80 - up * 70, width: U * 1.4, height: 70 + up * 70, background: OUTLINE }} />
      <div style={{ position: "absolute", left: 200, top: 80 - up * 70, width: 70, height: 46, background: RED, border: `${0.6 * U}px solid ${OUTLINE}` }} />
      <div style={{ position: "absolute", left: 90, top: -20 }}>
        <Text text={label} px={9} color={WHITE} center />
      </div>
    </div>
  );
};

export const Dialog: React.FC<{ f: number; steps: { at: number; text: string; color?: string }[]; y?: number; outAt?: number }> = ({ f, steps, y = 1390, outAt = 1e9 }) => {
  const idx = steps.findLastIndex((s) => f >= s.at);
  const cur = steps[idx];
  if (!cur || f >= outAt) return null;
  const shown = cur.text.slice(0, Math.floor((f - cur.at) * 1.2));
  return (
    <div style={{ position: "absolute", left: 50, top: y, width: 980, height: 250, background: NIGHT, border: `${U}px solid ${WHITE}`, boxShadow: `0 0 0 ${U * 0.6}px ${OUTLINE}`, padding: `${3 * U}px ${4 * U}px`, boxSizing: "border-box" }}>
      <Text text={shown} px={7} color={cur.color ?? WHITE} shadow="" lineGap={4} />
      {shown.length === cur.text.length && Math.floor(f / 8) % 2 === 0 && <Sprite rows={["KKKKK", ".KKK.", "..K.."]} pal={{ K: GOLD }} u={U} x={900} y={180} />}
    </div>
  );
};

export const BigText: React.FC<{ f: number; at: number; text: string; px: number; color: string; y: number; outAt?: number }> = ({ f, at, text, px, color, y, outAt = 1e9 }) => {
  if (f < at || f >= outAt) return null;
  const k = clamp((f - at) / 6);
  const drop = (1 - k) * -120;
  return (
    <div style={{ position: "absolute", left: 540, top: y + Math.round(drop / U) * U }}>
      <Text text={text} px={px} color={color} center shadow={OUTLINE} />
    </div>
  );
};

export const Scanlines: React.FC<{ opacity?: number }> = ({ opacity = 0.12 }) => <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0 2px, transparent 2px 5px)", opacity, pointerEvents: "none" }} />;

export const fadeTo = (f: number, at: number, len = 10) => lin(f, at, at + len);

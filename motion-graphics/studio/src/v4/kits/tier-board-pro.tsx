import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const TB = {
  room: "#0B0B0D",
  table: "#151518",
  tableLit: "#2A2A2F",
  board: "#1F2026",
  boardDeep: "#16171B",
  boardEdge: "#0A0A0C",
  tray: "#18191E",
  print: "#F5F1E8",
  printDim: "rgba(245,241,232,0.10)",
  cream: "#F8F3E9",
  creamDeep: "#E9E0CF",
  ink: "#17171B",
  inkSoft: "#5C5C66",
  gold: "#F4C443",
  goldLight: "#FFF0B5",
  goldDeep: "#B57A14",
  red: "#E5483C",
  redDeep: "#8E1A14",
  green: "#1E9A5F",
  greenLight: "#3FCB82",
  navy: "#152038",
  navyDeep: "#0C1426",
  edge: "#CFC5B2",
};

export type Tier = { label: string; face: [string, string, string]; edge: string; glow: string; ink: string; lit: number };

export const TIERS: Tier[] = [
  { label: "S", face: ["#FFF0B0", "#F4C443", "#B87C12"], edge: "#7A4F08", glow: "255,200,70", ink: "#3A2604", lit: 1 },
  { label: "A", face: ["#FFD0A0", "#F49A4A", "#B9601F"], edge: "#7A3C10", glow: "244,154,74", ink: "#3A1A04", lit: 0.35 },
  { label: "B", face: ["#E2F5B0", "#A8D25A", "#6E9A2A"], edge: "#44641A", glow: "168,210,90", ink: "#1E2C06", lit: 0.3 },
  { label: "C", face: ["#C4F2EE", "#4CC2BA", "#22857E"], edge: "#135550", glow: "76,194,186", ink: "#062624", lit: 0.3 },
  { label: "D", face: ["#D4DAFF", "#7D8BE0", "#4A55A8"], edge: "#2C3472", glow: "125,139,224", ink: "#0E1236", lit: 0.3 },
  { label: "F", face: ["#FFB4A8", "#E5483C", "#9A2018"], edge: "#5E100C", glow: "229,72,60", ink: "#2E0604", lit: 1 },
];

export const GEO = {
  boardX: 40,
  boardY: 90,
  boardW: 1000,
  rowTop: 470,
  rowH: 350,
  stride: 364,
  blockX: 70,
  blockW: 170,
  trayX: 256,
  trayR: 1010,
  tileW: 280,
  footerTop: 2670,
  footerH: 540,
  boardBottom: 3230,
};

export const CARD = { w: 660, h: 780 };
export const TILE_S = GEO.tileW / CARD.w;

export const rowY = (i: number) => GEO.rowTop + i * GEO.stride;
export const rowCenter = (i: number) => rowY(i) + GEO.rowH / 2;
export const tileAt = (row: number, k = 0) => ({ x: GEO.trayX + 16 + GEO.tileW / 2 + k * (GEO.tileW + 16), y: rowCenter(row) });

export type Cam = { x: number; y: number; s: number };
export type CamKey = { at: number; dur?: number; x?: number; y?: number; s?: number; ease?: (t: number) => number };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: cur.x + ((k.x ?? cur.x) - cur.x) * p, y: cur.y + ((k.y ?? cur.y) - cur.y) * p, s: cur.s + ((k.s ?? cur.s) - cur.s) * p };
  }
  return cur;
};

export const HERO_DY = 230;
export const heroCam = (y: number, s = 1.1): Cam => ({ x: 540, y, s });
export const rowCam = (row: number, s = 1.4, screenY = 760): Cam => ({ x: GEO.blockX + 510 / s, y: rowCenter(row) + (960 - screenY) / s, s });
export const heroSpot = (cam: Cam) => ({ x: cam.x, y: cam.y - HERO_DY / cam.s });

export type Hit = { at: number; amp: number; len?: number };

export const shakeAt = (f: number, hits: Hit[]) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const h of hits) {
    const len = h.len ?? 14;
    if (f < h.at || f >= h.at + len) continue;
    const k = Math.pow(1 - (f - h.at) / len, 2);
    x += (random(`sx${h.at}-${f}`) - 0.5) * 2 * h.amp * k;
    y += (random(`sy${h.at}-${f}`) - 0.5) * 2 * h.amp * k;
    r += (random(`sr${h.at}-${f}`) - 0.5) * 0.08 * h.amp * k;
  }
  return { x, y, r };
};

export const rowWobble = (f: number, hits: { row: number; at: number; amp: number; len?: number }[], row: number) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    if (h.row !== row) continue;
    const len = h.len ?? 22;
    if (f < h.at || f >= h.at + len) continue;
    const t = f - h.at;
    const k = Math.pow(1 - t / len, 1.6);
    x += Math.sin(t * 1.9) * h.amp * k;
    y += Math.abs(Math.sin(t * 1.3)) * h.amp * 0.35 * k;
  }
  return { x, y };
};

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Stage: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; tilt?: number; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, tilt = 11, children }) => (
  <AbsoluteFill style={{ background: TB.room, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: "540px 960px" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(540px, 960px) rotateX(${tilt}deg) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{children}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const TextureWait: React.FC<{ files?: string[] }> = ({ files = [0, 1, 2, 3, 4, 5].map((i) => `r6/grain-${i}.png`) }) => (
  <>
    {files.map((file) => (
      <Img key={file} src={staticFile(file)} style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }} />
    ))}
  </>
);

export const Table: React.FC = () => (
  <>
    <div style={abs(-1600, -1400, 4300, 6200, { background: `radial-gradient(ellipse 1500px 1300px at 1400px 1500px, ${TB.tableLit} 0%, ${TB.table} 55%, ${TB.room} 100%)` })} />
    <div style={abs(-1600, -1400, 4300, 6200, { backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.012) 0 3px, transparent 3px 11px), repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 7px)" })} />
  </>
);

export const StudioLight: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 900px 700px at 180px 120px, rgba(255,246,228,${0.16 * strength}) 0%, rgba(255,246,228,0) 70%)`, mixBlendMode: "screen" }} />
);

export const TierBlock: React.FC<{ tier: Tier; flare?: number; glow?: number; w?: number; h?: number }> = ({ tier, flare = 0, glow = 0, w = GEO.blockW, h = GEO.rowH - 12 }) => {
  const lit = Math.min(1, tier.lit + glow);
  const halo = lit * 0.45 + flare * 0.7;
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `scale(${1 + 0.07 * flare})` }}>
      <div style={abs(-30, -30, w + 60, h + 60, { borderRadius: 60, background: `radial-gradient(ellipse at 50% 50%, rgba(${tier.glow},${0.5 * halo}) 0%, rgba(${tier.glow},0) 68%)` })} />
      <div style={abs(4, 18, w, h, { borderRadius: 28, background: tier.edge, boxShadow: `14px 26px 34px rgba(0,0,0,0.55)` })} />
      <div
        style={abs(0, 0, w, h, {
          borderRadius: 28,
          background: `linear-gradient(158deg, ${tier.face[0]} 0%, ${tier.face[1]} 46%, ${tier.face[2]} 100%)`,
          boxShadow: `inset 0 5px 0 rgba(255,255,255,0.55), inset 0 -14px 22px rgba(0,0,0,0.28), inset 0 0 ${30 + 50 * lit}px rgba(255,255,255,${0.12 + 0.25 * lit + 0.3 * flare})`,
          overflow: "hidden",
          filter: `brightness(${0.82 + 0.18 * lit + 0.25 * flare})`,
        })}
      >
        <div style={abs(-40, -60, w * 0.9, h * 0.55, { borderRadius: "50%", background: "radial-gradient(ellipse at 40% 40%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" })} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 820, fontSize: Math.min(h * 0.62, w * 1.12), letterSpacing: "-0.04em", color: tier.ink, textShadow: `0 2px 0 rgba(255,255,255,0.45), 0 0 ${24 * lit}px rgba(255,255,255,${0.5 * lit})` }}>{tier.label}</div>
      </div>
    </div>
  );
};

export type Flare = { row: number; at: number; power?: number };

const flareOf = (f: number, flares: Flare[], row: number) =>
  flares.reduce((m, fl) => (fl.row === row && f >= fl.at ? Math.max(m, (fl.power ?? 1) * Math.pow(1 - Math.min(1, (f - fl.at) / 18), 2)) : m), 0);

export type Glow = { row: number; at: number; color: string };

export const Board: React.FC<{
  f: number;
  cam: Cam;
  title: string[];
  flares?: Flare[];
  glows?: Glow[];
  wobbles?: { row: number; at: number; amp: number; len?: number }[];
  rows?: Partial<Record<number, ReactNode>>;
  header?: ReactNode;
  footer?: ReactNode;
}> = ({ f, cam, title, flares = [], glows = [], wobbles = [], rows = {}, header, footer }) => {
  const bw = GEO.boardW;
  const bh = GEO.boardBottom - GEO.boardY;
  const rx = cam.x - 330 / cam.s;
  const ry = cam.y - 760 / cam.s;
  return (
    <>
      <div style={abs(GEO.boardX + 10, GEO.boardY + 26, bw, bh, { borderRadius: 44, background: TB.boardEdge, boxShadow: "60px 90px 120px rgba(0,0,0,0.65), 20px 30px 40px rgba(0,0,0,0.5)" })} />
      <div style={abs(GEO.boardX, GEO.boardY, bw, bh, { borderRadius: 44, background: `linear-gradient(170deg, ${TB.board} 0%, ${TB.boardDeep} 100%)`, overflow: "hidden", boxShadow: "inset 0 3px 0 rgba(255,255,255,0.08), inset 0 0 0 2px rgba(255,255,255,0.04)" })}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.035) 1.5px, transparent 2px)", backgroundSize: "26px 26px" }} />
        <div style={abs(rx - GEO.boardX - 420, ry - GEO.boardY - 170, 840, 340, { borderRadius: 170, background: "radial-gradient(ellipse at 50% 50%, rgba(255,250,238,0.24) 0%, rgba(255,250,238,0.09) 45%, rgba(255,250,238,0) 70%)", transform: "rotate(-14deg)" })} />
        <div style={abs(rx - GEO.boardX - 900, ry - GEO.boardY + 200, 2400, 120, { background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0) 100%)", transform: "rotate(-24deg)" })} />
      </div>
      <div style={{ position: "absolute", left: GEO.boardX + 50, top: GEO.boardY + 52, fontFamily: FONT.display, fontWeight: 760, fontSize: 130, lineHeight: 1.0, letterSpacing: "-0.045em", color: TB.print, textShadow: "0 2px 0 rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
        {title.map((t, i) => (
          <div key={i}>{t}</div>
        ))}
      </div>
      {TIERS.map((tier, i) => {
        const y = rowY(i);
        const wob = rowWobble(f, wobbles, i);
        const fl = flareOf(f, flares, i);
        const glow = glows.find((g) => g.row === i && f >= g.at);
        const gp = glow ? tween(f, glow.at, glow.at + 16) : 0;
        const pulse = glow ? 0.8 + 0.2 * Math.sin((f - glow.at) / 6) : 0;
        return (
          <div key={tier.label} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${wob.x}px, ${wob.y}px)` }}>
            <div
              style={abs(GEO.trayX, y + 4, GEO.trayR - GEO.trayX, GEO.rowH - 8, {
                borderRadius: 26,
                background: TB.tray,
                boxShadow: `inset 0 10px 22px rgba(0,0,0,0.75), inset 0 -2px 0 rgba(255,255,255,0.06)${fl > 0 ? `, inset 0 0 0 ${7 * fl}px rgba(${tier.glow},${fl})` : ""}${glow ? `, inset 0 0 ${70 * gp}px rgba(${glow.color},${0.32 * gp * pulse})` : ""}`,
                backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0 2px, transparent 2px 64px)",
              })}
            />
            <div style={{ position: "absolute", left: GEO.blockX, top: y + 2 }}>
              <TierBlock tier={tier} flare={fl} glow={glow ? 0.6 * gp * pulse : 0} />
            </div>
            {rows[i]}
          </div>
        );
      })}
      <div style={abs(GEO.boardX + 30, GEO.footerTop, bw - 60, GEO.footerH, { borderRadius: 32, background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.12) 100%)", boxShadow: "inset 0 8px 20px rgba(0,0,0,0.55), inset 0 -2px 0 rgba(255,255,255,0.05)" })} />
      {footer}
      {header}
    </>
  );
};

export type LitLine = { text: ReactNode; at: number; x: number; y: number; size: number; font?: "display" | "serif"; color?: string; glow?: string; weight?: number };

export const LitPrint: React.FC<{ f: number; line: LitLine; ghost?: number }> = ({ f, line, ghost = 1 }) => {
  const p = tween(f, line.at, line.at + 12);
  const serif = line.font === "serif";
  const color = line.color ?? TB.print;
  const glow = line.glow ?? "255,240,200";
  const flick = p > 0 && p < 1 ? (random(`lp${line.at}-${f}`) > 0.6 ? 0.7 : 1) : 1;
  return (
    <div style={{ position: "absolute", left: line.x, top: line.y, fontFamily: serif ? FONT.serif : FONT.display, fontStyle: serif ? "italic" : "normal", fontWeight: serif ? 400 : (line.weight ?? 760), fontSize: line.size, lineHeight: 1.0, letterSpacing: serif ? "-0.01em" : "-0.045em", whiteSpace: "nowrap" }}>
      <div style={{ color: `rgba(255,255,255,${0.07 * ghost})`, textShadow: `0 -2px 0 rgba(0,0,0,${0.6 * ghost}), 0 2px 0 rgba(255,255,255,${0.05 * ghost})` }}>{line.text}</div>
      <div style={{ position: "absolute", left: 0, top: 0, color, opacity: p * flick, textShadow: `0 0 ${28 * p}px rgba(${glow},${0.55 * p}), 0 0 ${80 * p}px rgba(${glow},${0.25 * p})` }}>{line.text}</div>
    </div>
  );
};

export type Pose = { x: number; y: number; s: number; r: number; lift: number; flip: number };
export type PoseKey = { at: number; ease?: (t: number) => number } & Partial<Pose>;

export const poseAt = (f: number, start: Pose, list: PoseKey[]): Pose => {
  let cur = start;
  let t0 = list[0]?.at ?? 0;
  let from = start;
  for (const k of list) {
    if (f < t0) break;
    const target: Pose = { x: k.x ?? from.x, y: k.y ?? from.y, s: k.s ?? from.s, r: k.r ?? from.r, lift: k.lift ?? from.lift, flip: k.flip ?? from.flip };
    if (f >= k.at) {
      cur = target;
      from = target;
      t0 = k.at;
      continue;
    }
    const p = (k.ease ?? EASE.inOut)(Math.max(0, Math.min(1, (f - t0) / Math.max(1, k.at - t0))));
    cur = { x: from.x + (target.x - from.x) * p, y: from.y + (target.y - from.y) * p, s: from.s + (target.s - from.s) * p, r: from.r + (target.r - from.r) * p, lift: from.lift + (target.lift - from.lift) * p, flip: from.flip + (target.flip - from.flip) * p };
    return cur;
  }
  return cur;
};

export const squashAt = (f: number, land: number, power = 1) => {
  if (f < land || f > land + 14) return 0;
  const t = (f - land) / 14;
  return Math.sin(t * Math.PI * 2.2) * Math.pow(1 - t, 2) * 0.16 * power;
};

export const Chunky: React.FC<{
  pose: Pose;
  faces: ReactNode[];
  w?: number;
  h?: number;
  thick?: number;
  edge?: string;
  squash?: number;
  bend?: number;
  sway?: number;
  extra?: ReactNode;
  radius?: number;
}> = ({ pose, faces, w = CARD.w, h = CARD.h, thick = 16, edge = TB.edge, squash = 0, bend = 0, sway = 0, extra, radius = 40 }) => {
  const idx = Math.max(0, Math.min(faces.length - 1, Math.round(pose.flip)));
  const sx = Math.max(0.02, Math.abs(Math.cos(Math.PI * pose.flip)));
  const lift = pose.lift;
  const sh = 14 + 120 * lift;
  return (
    <div style={{ position: "absolute", left: pose.x, top: pose.y, width: 0, height: 0 }}>
      <div style={abs(-w / 2 + 30 * lift + 8, -h / 2 + 60 * lift + 14, w, h, { borderRadius: radius, background: `rgba(0,0,0,${0.62 - 0.22 * lift})`, filter: `blur(${sh * 0.35}px)`, transform: `rotate(${pose.r}deg) scale(${pose.s * sx * (1 + squash * 0.5)}, ${pose.s * (1 - squash)})`, transformOrigin: "50% 50%" })} />
      <div style={{ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, transform: `rotate(${pose.r}deg) scale(${pose.s})` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + squash * 0.5}, ${1 - squash}) scaleX(${sx}) perspective(1600px) rotateX(${bend}deg) rotateY(${sway}deg)`, transformOrigin: "50% 100%", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
          <div style={abs(5, thick, w - 4, h, { borderRadius: radius, background: `linear-gradient(180deg, ${edge} 0%, rgba(0,0,0,0.55) 140%)`, boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.25)" })} />
          <div style={abs(2, thick * 0.5, w - 2, h, { borderRadius: radius, background: edge, opacity: 0.85 })} />
          <div style={abs(0, 0, w, h, { borderRadius: radius, overflow: "hidden", boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.4)" })}>
            {faces[idx]}
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${118 + pose.r * 3 + sway * 4}deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 22%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 66%, rgba(255,255,255,0.14) 74%, rgba(255,255,255,0) 82%)`, pointerEvents: "none" }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${0.06 + bend * 0.01}) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,${0.1 + Math.abs(bend) * 0.012}) 100%)`, pointerEvents: "none" }} />
          </div>
          {extra}
        </div>
      </div>
    </div>
  );
};

export const CardFront: React.FC<{ accent: [string, string]; icon: ReactNode; title: string[]; size?: number; color?: string; face?: string }> = ({ accent, icon, title, size = 96, color = TB.ink, face = TB.cream }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(170deg, ${face} 0%, ${TB.creamDeep} 100%)` }}>
    <div style={abs(30, 30, CARD.w - 60, 450, { borderRadius: 28, background: `linear-gradient(150deg, ${accent[0]} 0%, ${accent[1]} 100%)`, boxShadow: "inset 0 4px 0 rgba(255,255,255,0.3), inset 0 -18px 30px rgba(0,0,0,0.22)", overflow: "hidden" })}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 2px, transparent 2.5px)", backgroundSize: "30px 30px" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    </div>
    <div style={{ position: "absolute", left: 46, right: 40, top: 498, bottom: 36, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: size, lineHeight: 0.98, letterSpacing: "-0.045em", color }}>
      {title.map((t, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {t}
        </div>
      ))}
    </div>
  </div>
);

export const CardBack: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${TB.navy} 0%, ${TB.navyDeep} 100%)` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(45deg, rgba(244,196,67,0.10) 0 3px, transparent 3px 44px), repeating-linear-gradient(-45deg, rgba(244,196,67,0.10) 0 3px, transparent 3px 44px)" }} />
    <div style={abs(30, 30, CARD.w - 60, CARD.h - 60, { borderRadius: 28, border: `6px solid ${TB.gold}`, boxSizing: "border-box", opacity: 0.85 })} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, ${TB.goldLight} 0%, ${TB.gold} 45%, ${TB.goldDeep} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 30px rgba(0,0,0,0.45), inset 0 -10px 0 rgba(0,0,0,0.18)" }}>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 250, lineHeight: 1, color: TB.navyDeep, marginTop: 20 }}>?</div>
      </div>
    </div>
  </div>
);

export const GoldFace: React.FC<{ glint?: number; icons: ReactNode[]; top?: string; word?: string }> = ({ glint = -1, icons, top = "The", word = "setup" }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(140deg, ${TB.goldLight} 0%, ${TB.gold} 28%, #D99A22 52%, #FFE38C 72%, ${TB.goldDeep} 100%)` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,0.10) 0 2px, transparent 2px 9px)" }} />
    <div style={abs(26, 26, CARD.w - 52, CARD.h - 52, { borderRadius: 30, border: "5px solid rgba(90,56,6,0.55)", boxSizing: "border-box" })} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 78, display: "flex", justifyContent: "center", gap: 30 }}>
      {icons.map((ic, i) => (
        <div key={i} style={{ width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFF6D6 0%, #F0C55A 60%, #B98318 100%)", boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.15), 0 10px 18px rgba(90,56,6,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {ic}
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 130, lineHeight: 1, color: "#4A3006" }}>{top}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 210, lineHeight: 1, letterSpacing: "-0.05em", color: "#2E1D03", textShadow: "0 3px 0 rgba(255,240,190,0.6)" }}>{word}</div>
    {glint >= 0 && glint <= 1 ? <div style={{ position: "absolute", top: -200, bottom: -200, left: -400 + glint * 1500, width: 220, background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)", transform: "rotate(18deg)" }} /> : null}
  </div>
);

export const ReplyFace: React.FC<{ name: string; initial: string; subject: string; body: string[]; tone?: [string, string] }> = ({ name, initial, subject, body, tone = ["#4CC2BA", "#22857E"] }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #FFFFFF 0%, #EEF2F4 100%)" }}>
    <div style={abs(0, 0, CARD.w, 200, { background: `linear-gradient(150deg, ${tone[0]} 0%, ${tone[1]} 100%)` })} />
    <div style={{ position: "absolute", left: 44, top: 44, display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ width: 120, height: 120, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 70, color: tone[1], boxShadow: "0 6px 12px rgba(0,0,0,0.18)" }}>{initial}</div>
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 58, letterSpacing: "-0.035em", color: "#FFFFFF", whiteSpace: "nowrap" }}>{name}</div>
    </div>
    <div style={{ position: "absolute", left: 46, top: 232, fontFamily: FONT.display, fontWeight: 560, fontSize: 44, letterSpacing: "-0.02em", color: TB.inkSoft, whiteSpace: "nowrap" }}>{subject}</div>
    <div style={{ position: "absolute", left: 46, right: 40, top: 312, fontFamily: FONT.display, fontWeight: 760, fontSize: 100, lineHeight: 1.0, letterSpacing: "-0.045em", color: TB.ink }}>
      {body.map((b, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {b}
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 46, bottom: 40, display: "flex", alignItems: "center", gap: 14, padding: "14px 30px 14px 22px", borderRadius: 999, background: TB.green, boxShadow: "0 6px 12px rgba(0,0,0,0.15)" }}>
      <svg width={46} height={46} viewBox="0 0 24 24">
        <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 46, color: "#FFFFFF", letterSpacing: "-0.02em" }}>Replied</div>
    </div>
  </div>
);

export const PanelFace: React.FC<{ f: number; at: number; domains: string[] }> = ({ f, at, domains }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(165deg, #1A2A4A 0%, ${TB.navyDeep} 100%)` }}>
    <div style={abs(24, 24, CARD.w - 48, CARD.h - 48, { borderRadius: 30, border: `4px solid ${TB.gold}`, boxSizing: "border-box", opacity: 0.7 })} />
    <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: 56, top: 64, width: 330 }} />
    <div style={{ position: "absolute", left: 56, right: 56, top: 170, height: 3, background: "rgba(255,255,255,0.14)" }} />
    {domains.map((d, i) => {
      const p = tween(f, at + 6 + i * 5, at + 16 + i * 5);
      return (
        <div key={d} style={{ position: "absolute", left: 56, right: 56, top: 200 + i * 104, height: 88, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: 0.3 + 0.7 * p, transform: `translateX(${(1 - p) * 20}px)` }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "#FFFFFF", letterSpacing: "-0.01em" }}>{d}</div>
          <div style={{ padding: "8px 20px", borderRadius: 999, background: TB.green, fontFamily: FONT.ui, fontWeight: 700, fontSize: 34, color: "#FFFFFF", transform: `scale(${0.8 + 0.2 * p})` }}>Healthy</div>
        </div>
      );
    })}
    {[
      ["Warm-up", "On"],
      ["Pace", "Safe"],
    ].map(([k, v], i) => {
      const p = tween(f, at + 22 + i * 5, at + 32 + i * 5);
      return (
        <div key={k} style={{ position: "absolute", left: 56, right: 56, top: 530 + i * 96, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: 0.3 + 0.7 * p }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,0.82)" }}>{k}</div>
          {i === 0 ? (
            <div style={{ width: 120, height: 64, borderRadius: 32, background: p > 0.5 ? TB.green : "#3A4660", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: 6 + 56 * p, width: 52, height: 52, borderRadius: "50%", background: "#FFFFFF" }} />
            </div>
          ) : (
            <div style={{ padding: "8px 22px", borderRadius: 999, background: "rgba(63,203,130,0.18)", border: `3px solid ${TB.greenLight}`, fontFamily: FONT.ui, fontWeight: 700, fontSize: 34, color: TB.greenLight }}>{v}</div>
          )}
        </div>
      );
    })}
  </div>
);

const INK = TB.ink;

export const IconSubject: React.FC<{ f: number }> = ({ f }) => (
  <svg width={560} height={400} viewBox="0 0 560 400">
    <g transform="translate(70 90)">
      <rect x={6} y={14} width={400} height={270} rx={30} fill="rgba(0,0,0,0.22)" />
      <rect x={0} y={0} width={400} height={270} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      <path d="M18 22 L200 150 L382 22" fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={40} y={178} width={320} height={70} rx={20} fill="#E4E7EE" />
      <text x={200} y={226} textAnchor="middle" fontFamily={FONT.display} fontWeight={640} fontSize={44} fill="#6B7385" letterSpacing={-1}>Hi there</text>
    </g>
    {[0, 1, 2].map((i) => {
      const t = ((f / 40 + i / 3) % 1 + 1) % 1;
      return (
        <text key={i} x={440 + i * 26 + t * 20} y={110 - i * 34 - t * 30} fontFamily={FONT.display} fontWeight={800} fontSize={44 + i * 14} fill="#FFFFFF" opacity={0.95 - t * 0.5}>
          z
        </text>
      );
    })}
  </svg>
);

export const IconMonday: React.FC = () => (
  <svg width={420} height={400} viewBox="0 0 420 400">
    <g transform="translate(60 40)">
      <rect x={10} y={20} width={300} height={320} rx={30} fill="rgba(0,0,0,0.22)" />
      <rect x={0} y={10} width={300} height={320} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      <path d="M6 40 Q6 16 30 16 H270 Q294 16 294 40 V110 H6 Z" fill={TB.red} />
      <path d="M0 110 H300" stroke={INK} strokeWidth={12} />
      <rect x={0} y={10} width={300} height={320} rx={30} fill="none" stroke={INK} strokeWidth={12} />
      <text x={150} y={84} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={58} fill="#FFFFFF" letterSpacing={-1}>MONDAY</text>
      <text x={150} y={262} textAnchor="middle" fontFamily={FONT.display} fontWeight={820} fontSize={140} fill={INK} letterSpacing={-6}>Mon</text>
      <rect x={62} y={-10} width={26} height={54} rx={13} fill="#2B2B33" />
      <rect x={212} y={-10} width={26} height={54} rx={13} fill="#2B2B33" />
    </g>
  </svg>
);

export const IconDomain: React.FC<{ f: number; label: string }> = ({ f, label }) => (
  <svg width={600} height={420} viewBox="0 0 600 420">
    <g transform="translate(300 170)">
      <circle cx={8} cy={12} r={124} fill="rgba(0,0,0,0.22)" />
      <circle r={124} fill="#DCE9FF" stroke={INK} strokeWidth={12} />
      <ellipse rx={56} ry={124} fill="none" stroke={INK} strokeWidth={9} />
      <path d="M-124 0 H124 M-108 -60 H108 M-108 60 H108" stroke={INK} strokeWidth={9} />
      <path d="M0 -124 V124" stroke={INK} strokeWidth={9} />
    </g>
    {[0, 1, 2, 3].map((i) => {
      const a = f / 26 + (i * Math.PI) / 2;
      const x = 300 + Math.cos(a) * 205;
      const y = 170 + Math.sin(a) * 70;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${Math.cos(a) * 12})`}>
          <rect x={-40} y={-27} width={80} height={54} rx={9} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
          <path d="M-34 -21 L0 4 L34 -21" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </g>
      );
    })}
    <g transform="translate(300 352)">
      <rect x={-200} y={-44} width={400} height={88} rx={44} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={52} fill={INK} letterSpacing={-1.5}>{label}</text>
    </g>
  </svg>
);

export const InvoiceSheet: React.FC<{ w?: number }> = ({ w = 250 }) => (
  <svg width={w} height={w * 1.26} viewBox="0 0 250 315">
    <rect x={10} y={14} width={232} height={295} rx={16} fill="rgba(0,0,0,0.28)" />
    <path d="M4 4 H176 L240 68 V302 H4 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M176 4 V68 H240" fill="#E9E0CF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={24} y={30} width={140} height={46} rx={8} fill="#2870BC" />
    <text x={94} y={64} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={30} fill="#FFFFFF" letterSpacing={0.5}>INVOICE</text>
    {[110, 146, 182].map((y) => (
      <path key={y} d={`M26 ${y} H214`} stroke="#C9C2B0" strokeWidth={12} strokeLinecap="round" />
    ))}
    <path d="M120 250 H214" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </svg>
);

export const IconSplit: React.FC<{ domains: string[]; f: number; at?: number }> = ({ domains, f, at = -100 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "stretch" }}>
    {domains.map((d, i) => {
      const p = tween(f, at + i * 5, at + 10 + i * 5);
      return (
        <div key={d} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 28px 16px 20px", borderRadius: 999, background: "#FFFFFF", border: `7px solid ${INK}`, boxShadow: "6px 10px 0 rgba(0,0,0,0.2)", transform: `translateX(${(1 - p) * 60}px)`, opacity: 0.2 + 0.8 * p }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: TB.greenLight, border: `5px solid ${INK}` }} />
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 46, letterSpacing: "-0.03em", color: INK, whiteSpace: "nowrap" }}>{d}</div>
        </div>
      );
    })}
  </div>
);

export const Flame: React.FC<{ size?: number; f?: number; stroke?: string }> = ({ size = 160, f = 0, stroke = INK }) => {
  const k = 1 + 0.04 * Math.sin(f / 3);
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      <g transform={`translate(50 116) scale(1 ${k}) translate(-50 -116)`}>
        <path d="M50 6 C62 30 86 44 86 76 C86 100 70 116 50 116 C30 116 14 100 14 76 C14 56 28 46 34 30 C40 44 44 48 50 50 C52 36 50 20 50 6 Z" fill="#FF8A2A" stroke={stroke} strokeWidth={6} strokeLinejoin="round" />
        <path d="M50 62 C58 74 68 80 68 94 C68 106 60 112 50 112 C40 112 32 106 32 94 C32 84 40 80 44 72 C46 78 48 80 50 80 Z" fill="#FFD84A" />
      </g>
    </svg>
  );
};

export const IconWarm: React.FC<{ f: number; fill: number }> = ({ f, fill }) => {
  const a0 = Math.PI;
  const a = a0 + Math.PI * fill;
  const r = 150;
  const arc = (from: number, to: number) => `M ${Math.cos(from) * r} ${Math.sin(from) * r} A ${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${Math.cos(to) * r} ${Math.sin(to) * r}`;
  return (
    <div style={{ position: "relative", width: 440, height: 340 }}>
      <svg width={440} height={340} viewBox="-220 -230 440 340" style={{ position: "absolute", inset: 0 }}>
        <path d={arc(a0, a0 + Math.PI - 0.001)} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={48} strokeLinecap="round" transform="translate(6 10)" />
        <path d={arc(a0, a0 + Math.PI - 0.001)} fill="none" stroke="#FFFFFF" strokeWidth={48} strokeLinecap="round" />
        <path d={arc(a0, Math.max(a0 + 0.01, a))} fill="none" stroke="#FFB23F" strokeWidth={30} strokeLinecap="round" />
        {Array.from({ length: 9 }, (_, i) => {
          const t = a0 + (Math.PI * i) / 8;
          return <path key={i} d={`M ${Math.cos(t) * 196} ${Math.sin(t) * 196} L ${Math.cos(t) * 214} ${Math.sin(t) * 214}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.85} />;
        })}
        <path d={arc(a0, a0 + Math.PI - 0.001)} fill="none" stroke={INK} strokeWidth={6} opacity={0} />
      </svg>
      <div style={{ position: "absolute", left: 220 - 70, top: 230 - 200, transform: `scale(${0.75 + 0.35 * fill})`, transformOrigin: "50% 100%" }}>
        <Flame size={140} f={f} />
      </div>
    </div>
  );
};

export const IconLimit: React.FC<{ fill: number }> = ({ fill }) => (
  <svg width={560} height={330} viewBox="0 0 560 330">
    <text x={428} y={74} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={46} fill="#FFFFFF" letterSpacing={-1}>limit</text>
    <rect x={46} y={136} width={470} height={110} rx={55} fill="rgba(0,0,0,0.25)" transform="translate(6 10)" />
    <rect x={46} y={136} width={470} height={110} rx={55} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
    <rect x={64} y={154} width={Math.max(74, 300 * fill)} height={74} rx={37} fill={TB.green} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M ${110 + i * 62} 270 V 292`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    ))}
    <path d="M428 96 V 288" stroke={TB.red} strokeWidth={14} strokeLinecap="round" />
    <path d="M428 96 V 288" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 16" opacity={0.6} />
  </svg>
);

export const MiniSplit: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 110 110">
    {[22, 55, 88].map((y) => (
      <g key={y}>
        <rect x={14} y={y - 12} width={82} height={24} rx={12} fill="#FFF6D6" stroke="#3A2604" strokeWidth={6} />
        <circle cx={28} cy={y} r={5} fill={TB.green} />
      </g>
    ))}
  </svg>
);

export const MiniFlame: React.FC = () => <Flame size={84} stroke="#3A2604" />;

export const MiniLimit: React.FC = () => (
  <svg width={116} height={80} viewBox="0 0 116 80">
    <rect x={6} y={24} width={104} height={36} rx={18} fill="#FFF6D6" stroke="#3A2604" strokeWidth={6} />
    <rect x={14} y={32} width={56} height={20} rx={10} fill={TB.green} />
    <path d="M88 10 V 74" stroke={TB.red} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

const fingerSet = (closed: number) => {
  const tops = [14, 6, 10, 22];
  const closedTops = [46, 42, 44, 50];
  return tops.map((t, i) => ({ x: 27 + i * 21, y: t + (closedTops[i]! - t) * closed, w: 19 }));
};

const HandShapes: React.FC<{ closed: number; fill: string; stroke?: string; sw?: number }> = ({ closed, fill, stroke, sw = 0 }) => {
  const fingers = fingerSet(closed);
  const thumbRot = -38 + 30 * closed;
  const thumbX = 8 + 8 * closed;
  const thumbY = 58 + 6 * closed;
  const common = { fill, stroke, strokeWidth: sw, strokeLinejoin: "round" as const };
  return (
    <g>
      {fingers.map((fi, i) => (
        <rect key={i} x={fi.x} y={fi.y} width={fi.w} height={92 - fi.y} rx={fi.w / 2} {...common} />
      ))}
      <rect x={thumbX} y={thumbY} width={24} height={50} rx={12} transform={`rotate(${thumbRot} ${thumbX + 12} ${thumbY + 40})`} {...common} />
      <rect x={24} y={56} width={89} height={66} rx={28} {...common} />
    </g>
  );
};

export const Hand: React.FC<{ x: number; y: number; s?: number; grip?: number; r?: number; opacity?: number }> = ({ x, y, s = 1, grip = 0, r = 0, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const fingers = fingerSet(grip);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity, zIndex: 50 }}>
      <svg width={300} height={310} viewBox="0 0 125 130" style={{ position: "absolute", left: -150, top: -250, transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: "150px 250px", overflow: "visible", filter: `drop-shadow(${18}px ${30}px ${14}px rgba(0,0,0,0.45))` }}>
        <defs>
          <linearGradient id="tbhand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#F1F2F6" />
            <stop offset="1" stopColor="#C9CCD6" />
          </linearGradient>
        </defs>
        <HandShapes closed={grip} fill="#16161A" stroke="#16161A" sw={8} />
        <HandShapes closed={grip} fill="url(#tbhand)" />
        {fingers.map((fi, i) => (
          <path key={i} d={`M ${fi.x + 5} ${fi.y + 8} Q ${fi.x + 9} ${fi.y + 4} ${fi.x + 13} ${fi.y + 7}`} stroke="rgba(255,255,255,0.9)" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        ))}
        {grip > 0.5
          ? [0, 1, 2].map((i) => <path key={i} d={`M ${46 + i * 21} ${56} V ${66}`} stroke="#16161A" strokeWidth={3} strokeLinecap="round" opacity={(grip - 0.5) * 2} />)
          : null}
      </svg>
    </div>
  );
};

export const Dust: React.FC<{ f: number; at: number; x: number; y: number; spread?: number; n?: number; color?: string }> = ({ f, at, x, y, spread = 200, n = 12, color = "220,214,200" }) => {
  if (f < at || f > at + 30) return null;
  const t = (f - at) / 30;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const sp = 0.5 + random(`d${at}-${i}`) * 0.8;
        const dx = side * (spread * 0.5 + spread * sp * EASE.out(t));
        const dy = -40 * sp * EASE.out(t) + random(`dy${at}-${i}`) * 30;
        const size = 30 + 60 * sp * (0.4 + t);
        return <div key={i} style={abs(x + dx - size / 2, y + dy - size / 2, size, size, { borderRadius: "50%", background: `radial-gradient(circle, rgba(${color},0.55) 0%, rgba(${color},0) 70%)`, opacity: 1 - t })} />;
      })}
    </>
  );
};

export const Sparks: React.FC<{ f: number; at: number; x: number; y: number; n?: number; spread?: number; colors?: string[] }> = ({ f, at, x, y, n = 26, spread = 420, colors = [TB.gold, TB.goldLight, "#FFFFFF"] }) => {
  if (f < at || f > at + 40) return null;
  const t = (f - at) / 40;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`sa${at}-${i}`) * Math.PI * 2;
        const v = 0.4 + random(`sv${at}-${i}`) * 0.6;
        const d = spread * v * EASE.out(t);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d * 0.8 + 260 * t * t;
        const sz = 10 + 16 * random(`ss${at}-${i}`);
        return <div key={i} style={abs(px - sz / 2, py - sz / 2, sz, sz * 0.55, { background: colors[i % colors.length], borderRadius: 3, transform: `rotate(${a * 57 + f * 14}deg)`, opacity: 1 - t * t, boxShadow: `0 0 10px ${colors[i % colors.length]}` })} />;
      })}
    </>
  );
};

export const Cracks: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 6);
  const paths = ["M0 0 L60 22 L104 14 L170 40 L230 30", "M0 0 L-40 30 L-64 70", "M10 0 L80 -40 L150 -48 L200 -90", "M0 0 L44 64 L110 90 L180 120 L230 210", "M-20 10 L-10 110 L-50 190 L-30 300", "M30 20 L90 150 L70 250 L120 360"];
  return (
    <svg width={520} height={360} viewBox="-120 -180 520 360" style={{ position: "absolute", left: x - 120, top: y - 180, overflow: "visible" }}>
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="rgba(0,0,0,0.8)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
          <path d={d} fill="none" stroke="rgba(229,72,60,0.65)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} transform="translate(-2 -3)" />
        </g>
      ))}
    </svg>
  );
};

export const MarkerNote: React.FC<{ f: number; at: number; lines: string[]; x: number; y: number; size?: number; color?: string; outAt?: number; rot?: number; speed?: number }> = ({ f, at, lines, x, y, size = 80, color = TB.print, outAt = Infinity, rot = -4, speed = 9 }) => {
  if (f < at) return null;
  const out = tween(f, outAt, outAt + 8);
  if (out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, opacity: 1 - out }}>
      {lines.map((l, i) => {
        const start = at + i * speed;
        const p = tween(f, start, start + speed + 2, EASE.inOut);
        return (
          <div key={i} style={{ fontFamily: FONT.hand, fontWeight: 700, fontSize: size, lineHeight: 0.95, color, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p * 100}% -20% -5%)`, textShadow: "0 3px 0 rgba(0,0,0,0.35)" }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

export const MarkerRing: React.FC<{ f: number; at: number; x: number; y: number; rx: number; ry: number; color?: string; outAt?: number }> = ({ f, at, x, y, rx, ry, color = TB.red, outAt = Infinity }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 12, EASE.inOut);
  const out = tween(f, outAt, outAt + 8);
  if (out >= 1) return null;
  const d = `M ${-rx * 0.2} ${-ry} C ${rx * 0.7} ${-ry * 1.05}, ${rx * 1.08} ${-ry * 0.4}, ${rx} ${ry * 0.1} C ${rx * 0.95} ${ry * 0.8}, ${rx * 0.2} ${ry * 1.05}, ${-rx * 0.4} ${ry * 0.95} C ${-rx * 1.05} ${ry * 0.7}, ${-rx * 1.06} ${-ry * 0.3}, ${-rx * 0.6} ${-ry * 0.85} C ${-rx * 0.3} ${-ry * 1.08}, ${rx * 0.25} ${-ry * 1.1}, ${rx * 0.45} ${-ry * 0.98}`;
  return (
    <svg width={rx * 2 + 80} height={ry * 2 + 80} viewBox={`${-rx - 40} ${-ry - 40} ${rx * 2 + 80} ${ry * 2 + 80}`} style={{ position: "absolute", left: x - rx - 40, top: y - ry - 40, overflow: "visible", opacity: 1 - out }}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} transform="translate(3 5)" />
      <path d={d} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};

export const Sticker: React.FC<{ f: number; at: number; x: number; y: number; size?: number; children: ReactNode; color?: [string, string]; rot?: number }> = ({ f, at, x, y, size = 250, children, color = [TB.goldLight, TB.gold], rot = 12 }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 7, EASE.in);
  const s = 1.9 - 0.9 * p;
  const settleK = f >= at + 7 ? Math.sin((f - at - 7) * 1.4) * Math.pow(Math.max(0, 1 - (f - at - 7) / 12), 2) * 0.05 : 0;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `rotate(${rot - 8 * (1 - p)}deg) scale(${s + settleK})`, opacity: Math.min(1, p * 3) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: `blur(${4 + 20 * (1 - p)}px)`, transform: `translate(${10 + 40 * (1 - p)}px, ${16 + 60 * (1 - p)}px)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, ${color[0]} 0%, ${color[1]} 70%)`, boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.18), inset 0 0 0 8px rgba(255,255,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 40%)" }} />
        {children}
      </div>
    </div>
  );
};

export type HandSeg = { from: number; grab: number; release: number; to: number; at: (f: number) => { x: number; y: number; s: number; r: number } };

export const handState = (f: number, segs: HandSeg[]) => {
  const seg = segs.find((s) => f >= s.from && f < s.to);
  if (!seg) return null;
  if (f < seg.grab) {
    const p = EASE.out(Math.min(1, (f - seg.from) / Math.max(1, seg.grab - seg.from)));
    const g = seg.at(seg.grab);
    return { x: g.x + (1 - p) * 420, y: g.y + (1 - p) * 700, s: g.s, r: g.r + (1 - p) * 14, grip: 0, opacity: Math.min(1, p * 2) };
  }
  if (f < seg.release) {
    const g = seg.at(f);
    return { ...g, grip: Math.min(1, (f - seg.grab) / 4), opacity: 1 };
  }
  const g = seg.at(seg.release);
  const p = EASE.inOut(Math.min(1, (f - seg.release) / Math.max(1, seg.to - seg.release)));
  return { x: g.x + p * 380, y: g.y - p * 260 + Math.sin(p * Math.PI) * -40, s: g.s, r: g.r + p * 18, grip: Math.max(0, 1 - (f - seg.release) / 4), opacity: 1 - Math.max(0, (p - 0.6) / 0.4) };
};

export const gripPoint = (pose: Pose) => {
  const dx = 150 * pose.s;
  const dy = (-CARD.h / 2 + 46) * pose.s;
  const a = (pose.r * Math.PI) / 180;
  return { x: pose.x + Math.cos(a) * dx - Math.sin(a) * dy, y: pose.y + Math.sin(a) * dx + Math.cos(a) * dy, s: pose.s, r: pose.r };
};

export const InkStamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; size?: number; color?: string; rot?: number; outAt?: number }> = ({ f, at, x, y, text, size = 150, color = TB.red, rot = -8, outAt = Infinity }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 6, EASE.in);
  const out = tween(f, outAt, outAt + 10);
  if (out >= 1) return null;
  const ink = "repeating-radial-gradient(circle at 30% 40%, #000 0 3px, rgba(0,0,0,0.55) 3px 4px, #000 4px 9px)";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.7 - 0.7 * p})`, opacity: Math.min(1, p * 2.5) * (1 - out) * 0.92 }}>
      <div style={{ padding: `${size * 0.06}px ${size * 0.3}px`, border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.18, fontFamily: FONT.display, fontWeight: 820, fontSize: size, lineHeight: 1.02, letterSpacing: "0.04em", color, whiteSpace: "nowrap", WebkitMaskImage: ink, maskImage: ink, boxShadow: `0 0 0 ${size * 0.02}px rgba(229,72,60,0.15)` }}>{text}</div>
    </div>
  );
};

import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const TG = {
  room: "#140C07",
  boardEdge: "#2A170B",
  maple: "#EBD3A6",
  mapleSide: "#C99D63",
  engrave: "#5A3516",
  grey: "#7A756D",
  yellow: "#D9A12C",
  green: "#2C8C55",
  red: "#B8372D",
  brass: "#C9A15A",
  brassHi: "#F6E2A6",
  brassLo: "#6E4F1F",
  paper: "#F5EDDC",
  ink: "#1E1612",
  cream: "#FFF3DA",
  lid: "#183A2B",
  lidHi: "#25553F",
  gold: "#E2BE6A",
};

export type Face = "maple" | "grey" | "yellow" | "green";

const FACE: Record<Face, string> = { maple: TG.maple, grey: TG.grey, yellow: TG.yellow, green: TG.green };

export const tex = (name: "table" | "board" | "maple") => `url(${staticFile(`tile-game/${name}.jpg`)})`;

export type TileCam = { x: number; y: number; s: number; tilt: number };

export const Z_K = Math.tan((24 * Math.PI) / 180);

export const zUp = (z: number) => `translateY(${(-z * Z_K).toFixed(2)}px)`;

export const hinge = (lean: number) => {
  const l = (lean * Math.PI) / 180;
  return Math.cos(l) + Math.sin(l) * Z_K;
};

export const mixCam = (a: TileCam, b: TileCam, k: number): TileCam => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: a.s + (b.s - a.s) * k, tilt: a.tilt + (b.tilt - a.tilt) * k });

export type CamKey = { at: number; dur?: number; cam: TileCam };

export const rig = (f: number, list: CamKey[]): TileCam => {
  let cur = list[0]!.cam;
  for (let i = 1; i < list.length; i++) {
    const k = list[i]!;
    if (f < k.at) break;
    const dur = k.dur ?? 45;
    cur = dur <= 0 ? k.cam : mixCam(cur, k.cam, EASE.inOut(Math.min(1, (f - k.at) / dur)));
  }
  return cur;
};

export const project = (cam: TileCam, x: number, y: number) => {
  const t = (cam.tilt * Math.PI) / 180;
  const dy = (y - cam.y) * cam.s;
  const dx = (x - cam.x) * cam.s;
  return { x: 540 + dx, y: 960 + dy * Math.cos(t), k: 1 };
};

export const shakeAt = (f: number, hits: [number, number][]) => {
  let x = 0;
  let y = 0;
  hits.forEach(([a, amp]) => {
    const k = f - a;
    if (k < 0 || k > 16) return;
    const e = amp * Math.exp(-k / 3);
    x += e * Math.sin(k * 2.4 + 0.7);
    y += e * Math.cos(k * 2.9);
  });
  return { x, y };
};

export const Stage: React.FC<{ cam: TileCam; shake?: { x: number; y: number }; children: React.ReactNode; lamp?: number }> = ({ cam, shake = { x: 0, y: 0 }, children, lamp = 1 }) => {
  const tiltCos = Math.cos((cam.tilt * Math.PI) / 180);
  const grainW = 1100 * cam.s;
  const grainH = 1100 * cam.s * tiltCos;
  return (
  <AbsoluteFill style={{ backgroundColor: TG.room, backgroundImage: tex("table"), backgroundSize: `${grainW}px ${grainH}px`, backgroundPosition: `${540 + shake.x - cam.x * cam.s}px ${960 + shake.y - cam.y * cam.s * tiltCos}px`, overflow: "hidden" }}>
    {(["table", "board", "maple"] as const).map((name) => (
      <Img key={name} src={staticFile(`tile-game/${name}.jpg`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }} />
    ))}
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) scale(${cam.s}, ${cam.s * tiltCos}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
    <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 95% 70% at 22% 20%, rgba(255,196,120,${0.2 * lamp}) 0%, rgba(255,170,90,0.05) 40%, rgba(10,5,2,0) 62%, rgba(6,3,1,${0.5 + 0.2 * (1 - lamp)}) 100%)` }} />
  </AbsoluteFill>
  );
};

export const Lamp: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <div style={{ position: "absolute", left: -210, top: -250, width: 640, height: 420, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 120, top: 330, width: 420, height: 130, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 30%, rgba(255,236,190,${0.95 * glow}) 0%, rgba(255,190,110,${0.5 * glow}) 40%, rgba(255,160,80,0) 75%)` }} />
    <svg width={640} height={420} viewBox="0 0 640 420" style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="tg-shade" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#1C3A2C" />
          <stop offset="0.55" stopColor="#2F5A45" />
          <stop offset="1" stopColor="#10241A" />
        </linearGradient>
        <linearGradient id="tg-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={TG.brassLo} />
          <stop offset="0.45" stopColor={TG.brassHi} />
          <stop offset="1" stopColor={TG.brassLo} />
        </linearGradient>
      </defs>
      <path d="M 150 40 L 500 40 Q 600 240 610 360 L 60 360 Q 70 240 150 40 Z" fill="url(#tg-shade)" />
      <path d="M 210 60 Q 190 200 150 330" stroke="rgba(255,255,255,0.18)" strokeWidth="18" fill="none" strokeLinecap="round" />
      <rect x="50" y="352" width="570" height="22" rx="11" fill="url(#tg-rim)" />
      <ellipse cx="335" cy="378" rx="250" ry="22" fill={`rgba(255,240,200,${0.9 * glow})`} />
    </svg>
  </div>
);

export type FlipState = { angle: number; lift: number };

export const flipAt = (f: number, at: number, dur = 16, height = 70): FlipState => {
  if (f < at) return { angle: 0, lift: 0 };
  const p = Math.min(1, (f - at) / dur);
  const e = EASE.inOut(p);
  const rock = f >= at + dur ? Math.exp(-(f - at - dur) / 3) * Math.sin((f - at - dur) * 1.7) * 7 : 0;
  const bounce = f >= at + dur ? Math.max(0, Math.sin((f - at - dur) * 0.9)) * Math.exp(-(f - at - dur) / 2.2) * 9 : 0;
  return { angle: 180 * e + rock, lift: Math.sin(Math.PI * Math.min(1, p * 1.05)) * height + bounce };
};

export type Pt = { x: number; y: number };

export const hopAt = (f: number, at: number, from: Pt, to: Pt, dur = 16, height = 240) => {
  const p = Math.max(0, Math.min(1, (f - at) / dur));
  const e = EASE.inOut(p);
  const land = f >= at + dur ? Math.max(0, Math.sin((f - at - dur) * 0.85)) * Math.exp(-(f - at - dur) / 2.4) * 12 : 0;
  return {
    x: from.x + (to.x - from.x) * e,
    y: from.y + (to.y - from.y) * e,
    lift: Math.sin(Math.PI * p) * height + land,
    spin: Math.sin(Math.PI * p) * 9 * (to.x > from.x ? 1 : -1),
    started: f >= at,
    landed: f >= at + dur,
    p,
  };
};

const engraveLight = "0 3px 1px rgba(255,246,222,0.8), 0 -2px 1px rgba(40,18,4,0.55)";
const engraveDark = "0 -3px 1px rgba(0,0,0,0.38), 0 3px 1px rgba(255,255,255,0.22)";

export const Tile3D: React.FC<{
  x: number;
  y: number;
  size: number;
  ch?: string;
  topCh?: string;
  top?: Face;
  face?: Face;
  angle?: number;
  lift?: number;
  base?: number;
  spin?: number;
  pitch?: number;
  dim?: number;
  shadow?: boolean;
  seed?: string;
  glow?: number;
  glowColor?: string;
}> = ({ x, y, size, ch, topCh, top = "maple", face = "maple", angle = 0, lift = 0, base = 0, spin = 0, pitch = 0, dim = 0, shadow = true, seed = "t", glow = 0, glowColor = "255,214,140" }) => {
  const d = size * 0.24;
  const r = size * 0.1;
  const a = ((angle + pitch) * Math.PI) / 180;
  const topDark = Math.min(0.6, 0.5 * (1 - Math.cos(a))) + dim;
  const botDark = Math.min(0.6, 0.5 * (1 + Math.cos(a))) + dim;
  const ox = Math.floor(random(`${seed}-x`) * 400);
  const oy = Math.floor(random(`${seed}-y`) * 400);
  const shown = topCh ?? ch;
  const letter = (c: string | undefined, painted: boolean) =>
    c ? (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: size * 0.6, letterSpacing: "-0.02em", lineHeight: 1, paddingBottom: size * 0.03, color: painted ? TG.cream : TG.engrave, textShadow: painted ? engraveDark : engraveLight }}>{c}</div>
    ) : null;
  const faceStyle = (kind: Face): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    width: size,
    borderRadius: r,
    backgroundColor: FACE[kind],
    backgroundImage: tex("maple"),
    backgroundSize: "512px 512px",
    backgroundPosition: `${-ox}px ${-oy}px`,
    backgroundBlendMode: kind === "maple" ? "normal" : "multiply",
    boxShadow: `inset 0 0 0 2px rgba(255,240,210,${kind === "maple" ? 0.4 : 0.18}), inset -7px -9px 14px rgba(60,30,8,0.32), inset 6px 6px 10px rgba(255,248,230,${kind === "maple" ? 0.45 : 0.2})${glow > 0 ? `, 0 0 ${50 * glow}px ${12 * glow}px rgba(${glowColor},${0.55 * glow})` : ""}`,
    overflow: "hidden",
  });
  const sh = lift + d * 0.4;
  const c = Math.cos(a);
  const up = c >= 0;
  const kind = up ? top : face;
  const sy = Math.max(0.04, Math.abs(c));
  const faceH = size * sy;
  const faceTop = (size - faceH) / 2;
  const thick = d * Z_K * sy + d * 0.8 * Math.abs(Math.sin(a));
  return (
    <>
      {shadow ? (
        <div
          style={{
            position: "absolute",
            left: x - size / 2 + 6 + sh * 0.3,
            top: y - size / 2 + 10 + sh * 0.45,
            width: size,
            height: size,
            borderRadius: r * 1.4,
            background: `rgba(10,4,1,${Math.max(0.18, 0.62 - lift / 500)})`,
            boxShadow: `0 0 ${6 + sh * 0.12}px ${3 + sh * 0.06}px rgba(10,4,1,${Math.max(0.12, 0.45 - lift / 600)})`,
            transform: `${zUp(base)} rotate(${spin}deg)`,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `${zUp(base + lift + d)} rotate(${spin}deg)` }}>
        <div style={{ position: "absolute", left: 0, top: size / 2, width: size, height: faceTop + faceH - size / 2 + thick, borderRadius: r, backgroundColor: TG.mapleSide, backgroundImage: `linear-gradient(rgba(30,14,4,${0.42 + dim}), rgba(30,14,4,${0.55 + dim})), ${tex("maple")}`, backgroundSize: "auto, 512px 512px", backgroundPosition: `0 0, ${-oy}px ${-ox}px` }} />
        <div style={{ ...faceStyle(kind), top: faceTop, height: faceH }}>
          <div style={{ position: "absolute", left: 0, top: (faceH - size) / 2, width: size, height: size, transform: `scaleY(${sy.toFixed(4)})` }}>{letter(up ? shown : ch, kind !== "maple")}</div>
          <div style={{ position: "absolute", inset: 0, background: `rgba(12,6,2,${Math.max(0, up ? topDark : botDark)})` }} />
        </div>
      </div>
    </>
  );
};

export type BoardSpec = { x: number; y: number; cols: number; rows: number; tile: number; gap: number; pad: number; header: number; footer: number };

export const boardSize = (b: BoardSpec) => ({ w: b.cols * b.tile + (b.cols - 1) * b.gap + b.pad * 2, h: b.header + b.rows * b.tile + (b.rows - 1) * b.gap + b.pad + b.footer });

export const slot = (b: BoardSpec, c: number, r: number): Pt => ({ x: b.x + b.pad + c * (b.tile + b.gap) + b.tile / 2, y: b.y + b.header + r * (b.tile + b.gap) + b.tile / 2 });

export const BOARD_Z = 26;

export const Board: React.FC<{ spec: BoardSpec; glints?: number[]; children?: React.ReactNode }> = ({ spec, glints = [], children }) => {
  const { w, h } = boardSize(spec);
  return (
    <>
      <div style={{ position: "absolute", left: spec.x + 24, top: spec.y + 40, width: w, height: h, borderRadius: 40, background: "rgba(6,2,0,0.7)", boxShadow: "0 0 26px 13px rgba(6,2,0,0.55)", }} />
      <div style={{ position: "absolute", left: spec.x, top: spec.y + h - 40, width: w, height: 40 + BOARD_Z * Z_K, borderRadius: "0 0 30px 30px", background: `linear-gradient(rgba(20,8,2,0.55), rgba(20,8,2,0.8)), ${tex("board")}`, backgroundSize: "auto, 900px 900px" }} />
      <div
        style={{
          position: "absolute",
          left: spec.x,
          top: spec.y,
          width: w,
          height: h,
          borderRadius: 30,
          transform: zUp(BOARD_Z),
          backgroundImage: tex("board"),
          backgroundSize: "900px 900px",
          boxShadow: "inset 0 0 0 12px #3A1F0E, inset 0 0 0 14px rgba(255,214,160,0.25), inset 10px 12px 30px rgba(255,220,170,0.18), inset -18px -22px 40px rgba(0,0,0,0.45)",
        }}
      >
        {Array.from({ length: spec.rows }).map((_, r) =>
          Array.from({ length: spec.cols }).map((__, c) => {
            const p = slot(spec, c, r);
            const g = glints[r * spec.cols + c] ?? 0;
            return (
              <div
                key={`${r}-${c}`}
                style={{
                  position: "absolute",
                  left: p.x - spec.x - spec.tile / 2 - 6,
                  top: p.y - spec.y - spec.tile / 2 - 6,
                  width: spec.tile + 12,
                  height: spec.tile + 12,
                  borderRadius: spec.tile * 0.13,
                  background: "rgba(24,10,3,0.5)",
                  boxShadow: `inset 8px 10px 16px rgba(0,0,0,0.6), inset -2px -3px 0 rgba(255,210,150,0.16), 0 0 0 ${3 + g * 3}px rgba(246,214,150,${0.08 + g * 0.75}), 0 0 ${g * 40}px rgba(255,200,120,${g * 0.6})`,
                }}
              />
            );
          }),
        )}
        {children}
      </div>
    </>
  );
};

export const Upright: React.FC<{ x: number; y: number; w: number; h: number; lean: number; z?: number; children: React.ReactNode }> = ({ x, y, w, h, lean, z = 0, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transformOrigin: "50% 100%", transform: `${zUp(z)} scaleY(${hinge(lean).toFixed(4)})` }}>{children}</div>
);

export const RACK_LEAN = 52;

export const Rack: React.FC<{ x: number; y: number; w: number; tile: number; gap?: number; tiles: ({ ch: string; dx?: number } | null)[] }> = ({ x, y, w, tile, gap = 12, tiles }) => {
  const count = tiles.length;
  const span = count * tile + (count - 1) * gap;
  return (
    <>
      <div style={{ position: "absolute", left: x - w / 2 + 14, top: y - 10, width: w, height: 70, borderRadius: 16, background: "rgba(6,2,0,0.75)", boxShadow: "0 0 16px 8px rgba(6,2,0,0.55)" }} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - 18, width: w, height: 58, borderRadius: 12, backgroundImage: `linear-gradient(rgba(255,220,170,0.14), rgba(0,0,0,0.25)), ${tex("board")}`, backgroundSize: "auto, 700px 700px", boxShadow: "inset 0 3px 0 rgba(255,220,170,0.3), inset 0 -10px 16px rgba(0,0,0,0.4)" }} />
      <Upright x={x} y={y + 40} w={w} h={64} lean={78}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 10, backgroundImage: `linear-gradient(rgba(255,226,180,0.25), rgba(30,12,3,0.55)), ${tex("board")}`, backgroundSize: "auto, 700px 700px", boxShadow: "inset 0 3px 0 rgba(255,226,180,0.4)" }} />
      </Upright>
      <Upright x={x} y={y} w={span + 40} h={tile + 20} lean={RACK_LEAN} z={2}>
        {tiles.map((t, i) => (t ? <Tile3D key={i} x={20 + i * (tile + gap) + tile / 2 + (t.dx ?? 0)} y={tile / 2 + 8} size={tile} ch={t.ch} topCh={t.ch} shadow={false} seed={`rack-${t.ch}-${i}`} /> : null))}
      </Upright>
    </>
  );
};

export const rackSlot = (x: number, y: number, tile: number, count: number, i: number, gap = 12): Pt => {
  const span = count * tile + (count - 1) * gap;
  const t = (RACK_LEAN * Math.PI) / 180;
  return { x: x - span / 2 + i * (tile + gap) + tile / 2, y: y - (tile / 2 + 12) * Math.cos(t) };
};

export const Bell: React.FC<{ x: number; y: number; f: number; strikes: number[]; size?: number; tilt: number }> = ({ x, y, f, strikes, size = 230, tilt }) => {
  const last = strikes.filter((s) => f >= s).pop();
  const k = last === undefined ? 99 : f - last;
  const press = k < 6 ? Math.sin((Math.PI * k) / 6) : 0;
  const wob = k < 40 ? Math.sin(k * 1.9) * Math.exp(-k / 9) * 3 : 0;
  const ring = k < 30 ? k / 30 : 1;
  const h = size * 0.95;
  return (
    <>
      <div style={{ position: "absolute", left: x - size * 0.48 + 16, top: y - size * 0.12 + 10, width: size * 0.96, height: size * 0.3, borderRadius: "50%", background: "rgba(6,2,0,0.7)", boxShadow: "0 0 12px 6px rgba(6,2,0,0.55)" }} />
      <Upright x={x} y={y + size * 0.05} w={size * 1.6} h={h} lean={tilt}>
        <svg width={size * 1.6} height={h} viewBox="-80 0 160 95" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id="tg-bell" cx="0.32" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFF4C8" />
              <stop offset="0.25" stopColor={TG.brassHi} />
              <stop offset="0.6" stopColor={TG.brass} />
              <stop offset="1" stopColor={TG.brassLo} />
            </radialGradient>
            <linearGradient id="tg-base" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3A1E0D" />
              <stop offset="1" stopColor="#1A0C04" />
            </linearGradient>
          </defs>
          {ring < 1 ? (
            <g opacity={1 - ring} stroke={TG.brassHi} strokeWidth={2.2} fill="none" strokeLinecap="round">
              <path d={`M ${-58 - ring * 18} ${40 - ring * 6} q ${-8} 12 0 24`} />
              <path d={`M ${-68 - ring * 26} ${34 - ring * 8} q ${-11} 18 0 36`} />
              <path d={`M ${58 + ring * 18} ${40 - ring * 6} q 8 12 0 24`} />
              <path d={`M ${68 + ring * 26} ${34 - ring * 8} q 11 18 0 36`} />
            </g>
          ) : null}
          <ellipse cx="0" cy="84" rx="46" ry="9" fill="url(#tg-base)" />
          <rect x="-46" y="76" width="92" height="8" fill="url(#tg-base)" />
          <ellipse cx="0" cy="76" rx="46" ry="9" fill="#5A3318" />
          <g transform={`rotate(${wob} 0 74)`}>
            <path d="M -38 74 Q -38 30 0 28 Q 38 30 38 74 Z" fill="url(#tg-bell)" />
            <ellipse cx="0" cy="74" rx="38" ry="6" fill={TG.brassLo} />
            <path d="M -24 60 Q -26 40 -8 34" stroke="rgba(255,255,240,0.75)" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="-3" y={16 + press * 8} width="6" height="14" rx="2" fill={TG.brass} />
            <ellipse cx="0" cy={16 + press * 8} rx="9" ry="4" fill={TG.brassHi} />
          </g>
        </svg>
      </Upright>
    </>
  );
};

export const SandTimer: React.FC<{ x: number; y: number; h?: number; rot: number; a: number; b: number; stream?: boolean; tilt: number; lift?: number }> = ({ x, y, h = 420, rot, a, b, stream = false, tilt, lift = 0 }) => {
  const w = h * 0.55;
  const r = ((rot % 360) + 360) % 360;
  const down = r < 90 || r > 270;
  const sand = "#E3A84E";
  const ha = 70 * Math.max(0, Math.min(1, a));
  const hb = 70 * Math.max(0, Math.min(1, b));
  const ya = down ? 104 - ha : 22;
  const yb = down ? 202 - hb : 120;
  return (
    <>
      <div style={{ position: "absolute", left: x - w * 0.5 + 20, top: y - 40, width: w, height: 70, borderRadius: "50%", background: "rgba(6,2,0,0.7)", boxShadow: "0 0 14px 7px rgba(6,2,0,0.55)" }} />
      <Upright x={x} y={y} w={w} h={h} lean={tilt} z={lift}>
        <svg width={w} height={h} viewBox="-64 -4 128 232" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
          <defs>
            <clipPath id="tg-bulbA">
              <path d="M -38 22 L 38 22 Q 40 70 4 104 L -4 104 Q -40 70 -38 22 Z" />
            </clipPath>
            <clipPath id="tg-bulbB">
              <path d="M -4 120 L 4 120 Q 40 150 38 202 L -38 202 Q -40 150 -4 120 Z" />
            </clipPath>
            <linearGradient id="tg-cap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3B1E0C" />
              <stop offset="0.35" stopColor="#9A5E2E" />
              <stop offset="1" stopColor="#2A1408" />
            </linearGradient>
          </defs>
          <path d="M -38 22 L 38 22 Q 40 70 4 104 L 4 120 Q 40 150 38 202 L -38 202 Q -40 150 -4 120 L -4 104 Q -40 70 -38 22 Z" fill="rgba(210,230,235,0.16)" stroke="rgba(240,250,255,0.55)" strokeWidth="2" />
          {ha > 0.5 ? <rect x={-60} y={ya} width={120} height={ha} fill={sand} clipPath="url(#tg-bulbA)" /> : null}
          {hb > 0.5 ? <rect x={-60} y={yb} width={120} height={hb} fill={sand} clipPath="url(#tg-bulbB)" /> : null}
          {stream ? (down ? <rect x={-1.6} y={104} width={3.2} height={Math.max(0, yb - 104)} fill={sand} /> : <rect x={-1.6} y={ya + ha} width={3.2} height={Math.max(0, 120 - ya - ha)} fill={sand} />) : null}
          <path d="M -28 34 Q -30 70 -6 96" stroke="rgba(255,255,255,0.5)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M -28 190 Q -30 160 -8 132" stroke="rgba(255,255,255,0.35)" strokeWidth="4" fill="none" strokeLinecap="round" />
          {[-50, 50].map((px) => (
            <rect key={px} x={px - 4} y={14} width={8} height={196} rx={4} fill="url(#tg-cap)" />
          ))}
          <rect x={-60} y={0} width={120} height={16} rx={6} fill="url(#tg-cap)" />
          <rect x={-60} y={208} width={120} height={16} rx={6} fill="url(#tg-cap)" />
          <rect x={-60} y={0} width={120} height={4} rx={2} fill="rgba(255,220,170,0.35)" />
        </svg>
      </Upright>
    </>
  );
};

export const PaperCard: React.FC<{ x: number; y: number; w: number; h: number; flip?: number; z?: number; front: React.ReactNode; back?: React.ReactNode; clip?: boolean }> = ({ x, y, w, h, flip = 0, z = 0, front, back, clip = true }) => {
  const a = flip * 180;
  const lift = Math.sin(Math.PI * flip) * 120;
  const cosA = Math.cos((a * Math.PI) / 180);
  const face: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 10, background: TG.paper, boxShadow: "inset 0 0 0 1px rgba(80,50,20,0.15), inset -10px -12px 24px rgba(120,80,30,0.12)", overflow: "hidden" };
  return (
    <>
      <div style={{ position: "absolute", left: x + 10 + lift * 0.3, top: y + 14 + lift * 0.45, width: w, height: h, borderRadius: 12, background: "rgba(10,4,1,0.55)", boxShadow: `0 0 ${8 + lift * 0.1}px 4px rgba(10,4,1,0.45)`, transform: zUp(z) }} />
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `${zUp(z + 1 + lift)} scaleY(${Math.max(0.02, Math.abs(cosA)).toFixed(4)})` }}>
        <div style={face}>{cosA >= 0 ? front : back}</div>
        {Math.abs(cosA) < 0.999 ? <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: `rgba(30,14,4,${0.35 * (1 - Math.abs(cosA))})` }} /> : null}
      </div>
      {clip ? (
        <div style={{ position: "absolute", left: x + w / 2 - 70, top: y - 22, width: 140, height: 44, borderRadius: 10, transform: zUp(z + 4), background: `linear-gradient(90deg, ${TG.brassLo}, ${TG.brassHi} 45%, ${TG.brass} 60%, ${TG.brassLo})`, boxShadow: "4px 8px 10px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.4)" }} />
      ) : null}
    </>
  );
};

export const SpamTag: React.FC<{ rot?: number }> = ({ rot = -8 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 18px", border: `5px solid ${TG.red}`, borderRadius: 10, color: TG.red, fontFamily: FONT.display, fontWeight: 800, fontSize: 42, letterSpacing: "0.06em", transform: `rotate(${rot}deg)`, opacity: 0.92 }}>
    <svg width={50} height={36} viewBox="0 0 50 36">
      <rect x="2.5" y="2.5" width="45" height="31" rx="4" fill="none" stroke={TG.red} strokeWidth="5" />
      <path d="M 4 5 L 25 21 L 46 5" fill="none" stroke={TG.red} strokeWidth="5" strokeLinejoin="round" />
    </svg>
    SPAM
  </div>
);

export const TileStand: React.FC<{
  x: number;
  y: number;
  tile: number;
  gap?: number;
  letters: string;
  flips: number[];
  f: number;
  lit: number;
  label: string;
  tilt: number;
  lean?: number;
}> = ({ x, y, tile, gap = 12, letters, flips, f, lit, label, tilt, lean = RACK_LEAN }) => {
  const n = letters.length;
  const span = n * tile + (n - 1) * gap;
  const dim = 0.55 * (1 - lit);
  return (
    <>
      <div style={{ position: "absolute", left: x - span / 2 - 30 + 14, top: y - 40, width: span + 60, height: 110, borderRadius: 18, background: "rgba(6,2,0,0.7)", boxShadow: "0 0 16px 8px rgba(6,2,0,0.55)" }} />
      <div style={{ position: "absolute", left: x - span / 2 - 30, top: y - 30, width: span + 60, height: 70, borderRadius: 12, backgroundImage: `linear-gradient(rgba(255,220,170,${0.05 + 0.12 * lit}), rgba(0,0,0,${0.3 + dim})), ${tex("board")}`, backgroundSize: "auto, 700px 700px", boxShadow: "inset 0 3px 0 rgba(255,220,170,0.3)" }} />
      <Upright x={x} y={y + 10} w={span + 40} h={tile + 16} lean={lean} z={2}>
        {letters.split("").map((c, i) => {
          const fl = flipAt(f, flips[i] ?? Infinity, 15, 46);
          return <Tile3D key={i} x={20 + i * (tile + gap) + tile / 2} y={tile / 2 + 6} size={tile} ch={c} topCh="" face="green" angle={fl.angle} lift={fl.lift} dim={dim} shadow={false} seed={`stand-${label}-${i}`} glow={0} />;
        })}
      </Upright>
      <div
        style={{
          position: "absolute",
          left: x - 300,
          top: y + 44,
          width: 600,
          height: 64,
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(90deg, ${TG.brassLo}, ${TG.brassHi} 40%, ${TG.brass} 65%, ${TG.brassLo})`,
          boxShadow: `5px 8px 12px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.45), 0 0 ${lit * 34}px rgba(255,210,130,${lit * 0.5})`,
          fontFamily: FONT.ui,
          fontWeight: 700,
          fontSize: 46,
          letterSpacing: "-0.01em",
          color: "#3A2508",
          textShadow: "0 1px 0 rgba(255,240,200,0.6)",
        }}
      >
        {label}
        <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: `rgba(10,5,1,${0.5 * (1 - lit)})` }} />
      </div>
    </>
  );
};

export const LitPool: React.FC<{ x: number; y: number; w: number; h: number; lit: number; z?: number }> = ({ x, y, w, h, lit, z = 0.8 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 50%, rgba(255,200,120,${0.28 * lit}) 0%, rgba(255,180,100,${0.1 * lit}) 45%, rgba(255,180,100,0) 70%)` }} />
);

export const ReplyCard: React.FC<{ x: number; y: number; w: number; name: string; initials: string; subject: string; text: string; z?: number; tilt?: number }> = ({ x, y, w, name, initials, subject, text, z = 8, tilt = -2 }) => (
  <>
    <div style={{ position: "absolute", left: x + 14, top: y + 20, width: w, height: 330, borderRadius: 18, background: "rgba(6,2,0,0.6)", boxShadow: "0 0 14px 7px rgba(6,2,0,0.55)", transform: `${zUp(z - 1)} rotate(${tilt}deg)` }} />
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        padding: "30px 36px 34px",
        borderRadius: 18,
        background: TG.paper,
        transform: `${zUp(z)} rotate(${tilt}deg)`,
        boxShadow: "inset 0 0 0 1px rgba(80,50,20,0.15), inset -12px -14px 26px rgba(120,80,30,0.12)",
        fontFamily: FONT.ui,
        color: TG.ink,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 92, height: 92, borderRadius: "50%", background: TG.green, color: TG.cream, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 750, fontSize: 40, flexShrink: 0 }}>{initials}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontWeight: 750, fontSize: 46, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontWeight: 520, fontSize: 36, color: "#6B5A48", letterSpacing: "-0.01em" }}>{subject}</div>
        </div>
      </div>
      <div style={{ marginTop: 22, fontWeight: 650, fontSize: 54, lineHeight: 1.16, letterSpacing: "-0.025em" }}>{text}</div>
    </div>
  </>
);

export const Lid: React.FC<{ x: number; y: number; w: number; h: number; z: number; children?: React.ReactNode }> = ({ x, y, w, h, z, children }) => (
  <>
    <div style={{ position: "absolute", left: x + 20 + z * 0.2, top: y + 30 + z * 0.3, width: w, height: h, borderRadius: 34, background: "rgba(4,1,0,0.65)", boxShadow: `0 0 ${18 + z * 0.08}px 9px rgba(4,1,0,0.55)`, transform: zUp(BOARD_Z + 1) }} />
    <div style={{ position: "absolute", left: x, top: y + h - 40, width: w, height: 40 + 40 * Z_K, borderRadius: "0 0 30px 30px", transform: zUp(z), background: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.55)), ${TG.lid}` }} />
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 30,
        transform: zUp(z),
        backgroundColor: TG.lid,
        backgroundImage: `radial-gradient(ellipse 90% 70% at 25% 15%, rgba(120,190,150,0.28) 0%, rgba(0,0,0,0) 60%), linear-gradient(rgba(0,0,0,0.0), rgba(0,0,0,0.25)), ${tex("board")}`,
        backgroundBlendMode: "normal, normal, soft-light",
        backgroundSize: "auto, auto, 900px 900px",
        boxShadow: `inset 0 0 0 18px ${TG.lid}, inset 0 0 0 22px ${TG.gold}, inset 0 0 0 30px ${TG.lid}, inset 0 0 0 32px rgba(226,190,106,0.6), inset 12px 14px 30px rgba(180,240,200,0.12), inset -20px -24px 40px rgba(0,0,0,0.4)`,
      }}
    >
      {children}
    </div>
  </>
);

export const Dust: React.FC<{ f: number; at: number; x: number; y: number; z?: number; seed: string; spread?: number }> = ({ f, at, x, y, z = 0, seed, spread = 110 }) => {
  const k = f - at;
  if (k < 0 || k > 22) return null;
  const p = k / 22;
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => {
        const ang = random(`${seed}-a${i}`) * Math.PI * 2;
        const dist = spread * (0.5 + random(`${seed}-d${i}`) * 0.6) * EASE.out(p);
        const s = 6 + random(`${seed}-s${i}`) * 8;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * dist - s / 2, top: y + Math.sin(ang) * dist * 0.8 - s / 2, width: s, height: s, borderRadius: "50%", background: `rgba(255,226,170,${0.55 * (1 - p)})`, transform: zUp(z + 3 + p * 20) }} />;
      })}
    </>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const TileCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number; hide?: [number, number][] }> = ({ f, lines, y = 1236, hide = [] }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "#120A05", borderRadius: 16, padding: "12px 30px 17px", fontFamily: FONT.display, fontWeight: 650, fontSize: 62, lineHeight: 1.14, letterSpacing: "-0.035em", whiteSpace: "nowrap", boxShadow: "8px 14px 30px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(226,190,106,0.35)" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? TG.cream : "rgba(255,243,218,0.36)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Logo: React.FC<{ width: number; variant?: "white" | "color" | "on-dark" }> = ({ width, variant = "white" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, display: "block" }} />;

export const TileGrain: React.FC<{ f: number; opacity?: number }> = ({ f, opacity = 0.05 }) => {
  const k = Math.floor(f / 2);
  const ox = Math.floor(random(`gx${k}`) * 512);
  const oy = Math.floor(random(`gy${k}`) * 512);
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: `url(${staticFile(`r6/grain-${k % 6}.png`)})`, backgroundSize: "512px 512px", backgroundPosition: `${ox}px ${oy}px`, opacity }} />;
};

import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { clamp } from "../craft";
import { arc, ball, blobBox, CLAY, clayMat, clayPrints, ContactShadow, gable, Letters, nudge, pop, pose, rod, V3 } from "./clay-stopmotion";

export const DIO = {
  grass: "#86A64F",
  grassDark: "#5E8A3E",
  soil: "#9A5B3C",
  soilDark: "#6E3F2B",
  wood: "#9C6B43",
  woodDark: "#6F4A2E",
  table: "#A88B6E",
  cold: "#9FB4C8",
  coldFlap: "#7F93A8",
  glow: "#FFB25C",
  smoke: "#EDE4D6",
  lock: CLAY.mustard,
  ok: CLAY.green,
};

const geo = new Map<string, THREE.BufferGeometry>();
const once = (key: string, make: () => THREE.BufferGeometry) => {
  const hit = geo.get(key);
  if (hit) return hit;
  const g = make();
  geo.set(key, g);
  return g;
};

const hex = (c: THREE.Color) => `#${c.getHexString()}`;
export const toneStep = (a: string, b: string, u: number, steps = 4) => hex(new THREE.Color(a).lerp(new THREE.Color(b), Math.round(clamp(u) * steps) / steps));

export const fallEase = (f: number, at: number, dur: number) => {
  const k = pose(f) - at;
  if (k <= 0) return 0;
  const u = k / dur;
  if (u < 1) return u * u;
  const j = k - dur;
  return 1 - 0.07 * Math.exp(-j / 3) * Math.abs(Math.sin(j * 0.8));
};

export const Island: React.FC<{ rx?: number; rz?: number; depth?: number; grass?: string; soil?: string; seed?: number }> = ({ rx = 1.7, rz = 1.6, depth = 0.5, grass = DIO.grass, soil = DIO.soil, seed = 300 }) => {
  const side = once(`island-side-${depth}`, () => new THREE.CylinderGeometry(1, 0.86, depth, 140, 18, true));
  const under = once(`island-under-${depth}`, () => new THREE.CylinderGeometry(0.86, 0.7, depth * 0.35, 120, 8, false));
  return (
    <group>
      <mesh geometry={side} scale={[rx, 1, rz]} position={[0, -depth / 2 - 0.01, 0]} material={clayMat(soil, { seed, lump: 0.035, boil: 0.004, freq: 2.6, prints: 0.9, repeat: 3 })} />
      <mesh geometry={under} scale={[rx, 1, rz]} position={[0, -depth - depth * 0.15, 0]} material={clayMat(DIO.soilDark, { seed: seed + 1, lump: 0.03, boil: 0.004, freq: 2.2, prints: 0.8, repeat: 3 })} />
      <mesh geometry={ball(1, 160, 48)} scale={[rx * 1.035, 0.045, rz * 1.035]} position={[0, -0.032, 0]} material={clayMat(grass, { seed: seed + 2, lump: 0.03, boil: 0.004, freq: 3.2, prints: 0.9, repeat: 5 })} />
    </group>
  );
};

export const Tree: React.FC<{ s?: number; leaf?: string; seed?: number }> = ({ s = 1, leaf = DIO.grassDark, seed = 330 }) => {
  const trunk = clayMat(DIO.wood, { seed, lump: 0.006, boil: 0.003, freq: 8 });
  const m = clayMat(leaf, { seed: seed + 1, lump: 0.05, boil: 0.008, freq: 2.4, prints: 0.8 });
  return (
    <group scale={s}>
      <mesh geometry={rod(0.035, 0.05, 0.32, 14)} position={[0, 0.16, 0]} material={trunk} />
      <mesh geometry={ball(0.2, 36, 24)} position={[0, 0.42, 0]} scale={[1, 1.05, 0.95]} material={m} />
      <mesh geometry={ball(0.14, 30, 20)} position={[0.1, 0.56, 0.02]} material={m} />
      <mesh geometry={ball(0.12, 30, 20)} position={[-0.1, 0.54, -0.02]} material={m} />
      <ContactShadow x={0} z={0.02} w={0.42} opacity={0.4} />
    </group>
  );
};

export const Bush: React.FC<{ s?: number; color?: string; seed?: number }> = ({ s = 1, color = DIO.grassDark, seed = 340 }) => {
  const m = clayMat(color, { seed, lump: 0.04, boil: 0.006, freq: 3, prints: 0.8 });
  return (
    <group scale={s}>
      <mesh geometry={ball(0.11, 28, 18)} position={[0, 0.07, 0]} scale={[1.2, 0.8, 1]} material={m} />
      <mesh geometry={ball(0.08, 24, 16)} position={[0.1, 0.05, 0.02]} material={m} />
      <mesh geometry={ball(0.07, 24, 16)} position={[-0.1, 0.05, 0.01]} material={m} />
    </group>
  );
};

export const Flower: React.FC<{ color: string; seed: number }> = ({ color, seed }) => (
  <group>
    <mesh geometry={rod(0.012, 0.015, 0.12, 8)} position={[0, 0.06, 0]} material={clayMat(CLAY.moss, { seed: seed + 9, lump: 0.002, boil: 0.002 })} />
    <group position={[0, 0.12, 0]}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return <mesh key={i} geometry={ball(0.032, 16, 10)} position={[Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04]} scale={[1, 0.45, 1]} material={clayMat(color, { seed: seed + i, lump: 0.004, boil: 0.003, freq: 12 })} />;
      })}
      <mesh geometry={ball(0.026, 14, 10)} position={[0, 0.012, 0]} scale={[1, 0.6, 1]} material={clayMat(CLAY.mustard, { seed, lump: 0.003, boil: 0.002, freq: 14 })} />
    </group>
  </group>
);

export type SignSeg = { text: string; color?: string; at?: number };
export type SignItem = { at: number; lines: SignSeg[][]; tilt?: number; crack?: boolean };

const shadeOf = (c: string, k = 0.55) => hex(new THREE.Color(c).multiplyScalar(k));

const useFont = () => {
  const [ready, setReady] = useState(() => document.fonts.check("900 120px Poppins"));
  const [handle] = useState(() => (ready ? null : delayRender("clay sign font")));
  useEffect(() => {
    if (ready) return;
    document.fonts.load("900 120px Poppins").then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [ready, handle]);
  return ready;
};

const signCache = new Map<string, THREE.CanvasTexture>();
const signTexture = (lines: SignSeg[][], shown: (s: SignSeg) => boolean, aspect: number, crack: boolean, ready: boolean) => {
  const key = `${JSON.stringify(lines.map((l) => l.map((s) => [s.text, s.color, shown(s)])))}|${aspect}|${crack}|${ready}`;
  const hit = signCache.get(key);
  if (hit) return hit;
  const cw = 1024;
  const ch = Math.round(cw / aspect);
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  const n = Math.max(1, lines.length);
  let size = Math.min(300, (ch * 0.86) / (n * 1.02));
  const widest = () => Math.max(...lines.map((l) => ctx.measureText(l.map((s) => s.text).join(" ")).width));
  ctx.font = `900 ${size}px Poppins`;
  while (widest() > cw * 0.9 && size > 40) {
    size -= 4;
    ctx.font = `900 ${size}px Poppins`;
  }
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  const gap = ctx.measureText(" ").width;
  const lh = size * 1.0;
  const y0 = ch / 2 - ((n - 1) * lh) / 2 + size * 0.04;
  lines.forEach((line, li) => {
    const total = line.reduce((a, s, i) => a + ctx.measureText(s.text).width + (i ? gap : 0), 0);
    let x = cw / 2 - total / 2;
    const y = y0 + li * lh;
    line.forEach((s, i) => {
      if (i) x += gap;
      const wdt = ctx.measureText(s.text).width;
      if (shown(s)) {
        const ink = s.color ?? CLAY.ink;
        ctx.fillStyle = shadeOf(ink);
        ctx.strokeStyle = shadeOf(ink);
        ctx.lineWidth = size * 0.07;
        ctx.strokeText(s.text, x, y + size * 0.06);
        ctx.fillText(s.text, x, y + size * 0.06);
        ctx.fillStyle = ink;
        ctx.strokeStyle = ink;
        ctx.lineWidth = size * 0.04;
        ctx.strokeText(s.text, x, y);
        ctx.fillText(s.text, x, y);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(s.text, x, y - size * 0.025);
        ctx.globalAlpha = 1;
      }
      x += wdt;
    });
  });
  if (crack) {
    ctx.strokeStyle = "rgba(60,30,25,0.85)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    const pts: [number, number][] = [[cw * 0.62, 0], [cw * 0.58, ch * 0.2], [cw * 0.66, ch * 0.38], [cw * 0.6, ch * 0.55], [cw * 0.68, ch * 0.74], [cw * 0.63, ch]];
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  signCache.set(key, tex);
  return tex;
};

const SignFace: React.FC<{ item: SignItem; f: number; w: number; h: number }> = ({ item, f, w, h }) => {
  const ready = useFont();
  const sf = pose(f);
  const tex = signTexture(item.lines, (s) => sf >= (s.at ?? item.at), w / h, Boolean(item.crack), ready);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.85, metalness: 0, normalMap: clayPrints(), normalScale: new THREE.Vector2(0.45, 0.45), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [tex]);
  return (
    <mesh material={mat} userData={{ noShadow: true }}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
};

export const Billboard: React.FC<{ f: number; items: SignItem[]; w?: number; h?: number; post?: number; board?: string; frame?: string; seed?: number; lean?: number }> = ({ f, items, w = 2.4, h = 1.0, post = 1.3, board = CLAY.cream, frame = CLAY.terracotta, seed = 360, lean = -0.12 }) => {
  const sf = pose(f);
  const live = [...items].reverse().find((i) => sf >= i.at);
  const woodM = clayMat(DIO.wood, { seed, lump: 0.01, boil: 0.003, freq: 5 });
  const frameM = clayMat(frame, { seed: seed + 1, lump: 0.012, boil: 0.004, freq: 4 });
  const boardM = clayMat(board, { seed: seed + 2, lump: 0.01, boil: 0.004, freq: 3, prints: 0.8 });
  const s = live ? pop(f, live.at, 10) : 0;
  const tilt = live?.tilt ?? 0;
  const tiltNow = tilt * Math.min(1, (sf - (live?.at ?? 0)) / 6);
  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh geometry={blobBox(0.09, post + h * 0.5, 0.09, 0.03, 40)} position={[sx * w * 0.36, (post + h * 0.5) / 2, -0.06]} material={woodM} />
          <ContactShadow x={sx * w * 0.36} z={0} w={0.3} opacity={0.45} />
        </group>
      ))}
      <group position={[0, post + h / 2, 0]} rotation={[lean, 0, tiltNow]}>
        <mesh geometry={blobBox(w + 0.16, h + 0.16, 0.09, 0.045, 40)} position={[0, 0, -0.02]} material={frameM} />
        <mesh geometry={blobBox(w, h, 0.07, 0.035, 40)} position={[0, 0, 0.03]} material={boardM} />
        {live ? (
          <group position={[0, 0, 0.075]} scale={[Math.min(1.1, 1 / Math.sqrt(Math.max(0.2, s))), Math.max(0.001, s), 1]}>
            <SignFace item={live} f={f} w={w * 0.96} h={h * 0.92} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

export const Plate: React.FC<{ text: string; w: number; ink?: string; plate?: string; seed?: number }> = ({ text, w, ink = CLAY.ink, plate = CLAY.cream, seed = 380 }) => (
  <group>
    <mesh geometry={blobBox(w, w * 0.3, 0.04, 0.025, 60)} material={clayMat(plate, { seed, lump: 0.005, boil: 0.003, freq: 6 })} />
    <Letters text={text} w={w * 0.94} ink={ink} shade={shadeOf(ink, 0.5)} position={[0, -0.003, 0.026]} />
  </group>
);

export type FallParts = { front: number; back: number; sides: number; roof: number };

export const RoomHouse: React.FC<{ fall: number | FallParts; w?: number; h?: number; d?: number; wall?: string; roof?: string; door?: string; sign?: string; signInk?: string; seed?: number; children?: React.ReactNode }> = ({ fall, w = 1.3, h = 0.95, d = 1.0, wall = CLAY.cream, roof = CLAY.terracotta, door = CLAY.plum, sign, signInk = CLAY.ink, seed = 400, children }) => {
  const t = 0.08;
  const wallM = clayMat(wall, { seed, lump: 0.014, boil: 0.005, freq: 3.2, prints: 0.9 });
  const sideM = clayMat(wall, { seed: seed + 5, lump: 0.014, boil: 0.005, freq: 3.4, prints: 0.9 });
  const roofM = clayMat(roof, { seed: seed + 1, lump: 0.016, boil: 0.005, freq: 3.5, prints: 0.9 });
  const doorM = clayMat(door, { seed: seed + 2, lump: 0.008, boil: 0.003, freq: 6 });
  const frameM = clayMat(CLAY.white, { seed: seed + 3, lump: 0.005, boil: 0.003, freq: 8 });
  const paneM = clayMat("#4A3B48", { seed: seed + 4, lump: 0.003, boil: 0.002 });
  const floorM = clayMat(CLAY.sand, { seed: seed + 6, lump: 0.006, boil: 0.003, freq: 5 });
  const pitch = 0.6;
  const gh = Math.tan(pitch) * (w / 2);
  const parts = typeof fall === "number" ? { front: fall, back: fall, sides: fall, roof: fall } : fall;
  const q = Math.PI / 2;
  const half = w / 2 + 0.1;
  const slab = half / Math.cos(pitch);
  const roofY = h + gh * 0.5 - 0.02;
  return (
    <group>
      <mesh geometry={blobBox(w - 0.04, 0.05, d - 0.04, 0.02, 30)} position={[0, 0.025, 0]} material={floorM} />
      <group position={[0, 0, d / 2]} rotation={[q * parts.front, 0.14 * parts.front, 0]}>
        <mesh geometry={blobBox(w, h, t, 0.035, 34)} position={[0, h / 2, -t / 2]} material={wallM} />
        <mesh geometry={gable(w - 0.04, gh, t)} position={[0, h - 0.01, -t / 2]} material={wallM} />
        <mesh geometry={blobBox(w * 0.24, h * 0.5, 0.05, 0.04, 50)} position={[0, h * 0.25, 0.01]} material={doorM} />
        <mesh geometry={ball(0.02, 12, 10)} position={[w * 0.07, h * 0.24, 0.045]} material={frameM} />
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * w * 0.31, h * 0.48, 0.01]}>
            <mesh geometry={blobBox(w * 0.22, w * 0.22, 0.05, 0.03, 50)} material={frameM} />
            <mesh geometry={blobBox(w * 0.15, w * 0.15, 0.05, 0.02, 50)} position={[0, 0, 0.012]} material={paneM} />
          </group>
        ))}
        {sign ? (
          <group position={[0, h * 0.86, 0.02]}>
            <Plate text={sign} w={w * 0.8} ink={signInk} seed={seed + 7} />
          </group>
        ) : null}
      </group>
      <group position={[0, 0, -d / 2]} rotation={[-q * parts.back, -0.1 * parts.back, 0]}>
        <mesh geometry={blobBox(w, h, t, 0.035, 34)} position={[0, h / 2, t / 2]} material={wallM} />
        <mesh geometry={gable(w - 0.04, gh, t)} position={[0, h - 0.01, t / 2]} material={wallM} />
      </group>
      <group position={[-w / 2, 0, 0]} rotation={[0, -0.12 * parts.sides, q * parts.sides]}>
        <mesh geometry={blobBox(t, h, d - 2 * t, 0.035, 34)} position={[t / 2, h / 2, 0]} material={sideM} />
      </group>
      <group position={[w / 2, 0, 0]} rotation={[0, 0.16 * parts.sides, -q * parts.sides]}>
        <mesh geometry={blobBox(t, h, d - 2 * t, 0.035, 34)} position={[-t / 2, h / 2, 0]} material={sideM} />
      </group>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (half / 2 - 0.02 + parts.roof * 0.45), roofY - parts.roof * (roofY - 0.08), sx * 0.06 * parts.roof]} rotation={[0, sx * 0.2 * parts.roof, -sx * pitch * (1 - parts.roof * 0.85)]}>
          <mesh geometry={blobBox(slab, 0.09, d + 0.18, 0.035, 30)} material={roofM} />
        </group>
      ))}
      {children}
    </group>
  );
};

export const Chimney: React.FC<{ f: number; on: number; color?: string; seed?: number }> = ({ f, on, color = CLAY.terracotta, seed = 420 }) => {
  const sf = pose(f);
  const m = clayMat(color, { seed, lump: 0.006, boil: 0.003, freq: 7 });
  const puffM = clayMat(DIO.smoke, { seed: seed + 1, lump: 0.02, boil: 0.01, freq: 6, prints: 0.5 });
  return (
    <group>
      <mesh geometry={blobBox(0.1, 0.2, 0.1, 0.025, 60)} position={[0, 0.1, 0]} material={m} />
      {on > 0
        ? [0, 1, 2].map((i) => {
            const k = ((sf + i * 14) % 42) / 42;
            const s = on * (0.35 + k * 0.75) * (k > 0.8 ? (1 - k) / 0.2 : 1);
            return <mesh key={i} geometry={ball(0.06, 20, 14)} position={[0.03 * Math.sin(i * 2 + k * 3), 0.24 + k * 0.42, 0]} scale={[s, s * 0.85, s]} material={puffM} />;
          })
        : null}
    </group>
  );
};

const glowMats = new Map<string, THREE.MeshStandardMaterial>();
const glowMat = (u: number) => {
  const q = Math.round(clamp(u) * 4) / 4;
  const k = `${q}`;
  const hit = glowMats.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color("#4A3B48").lerp(new THREE.Color(DIO.glow), q), emissive: new THREE.Color(DIO.glow), emissiveIntensity: q * 0.9, roughness: 0.8, normalMap: clayPrints(), normalScale: new THREE.Vector2(0.4, 0.4) });
  glowMats.set(k, m);
  return m;
};

export const DomainHouse: React.FC<{ f: number; w?: number; h?: number; d?: number; wall: string; roof: string; door?: string; sign?: string; warm?: number; grow?: number; seed?: number; children?: React.ReactNode }> = ({ f, w = 0.72, h = 0.6, d = 0.62, wall, roof, door = CLAY.plum, sign, warm = 0, grow = 0, seed = 440, children }) => {
  const wallM = clayMat(wall, { seed, lump: 0.016, boil: 0.005, freq: 3.4, prints: 0.9 });
  const upM = clayMat(wall, { seed: seed + 5, lump: 0.016, boil: 0.005, freq: 3.6, prints: 0.9 });
  const roofM = clayMat(roof, { seed: seed + 1, lump: 0.016, boil: 0.005, freq: 3.5, prints: 0.9 });
  const doorM = clayMat(door, { seed: seed + 2, lump: 0.008, boil: 0.003, freq: 6 });
  const frameM = clayMat(CLAY.white, { seed: seed + 3, lump: 0.005, boil: 0.003, freq: 8 });
  const pitch = 0.62;
  const half = w / 2 + 0.08;
  const slab = half / Math.cos(pitch);
  const gh = Math.tan(pitch) * (w / 2 - 0.01);
  const up = h * 0.62 * Math.max(0, grow);
  const windows = (y: number) =>
    [-1, 1].map((sx) => (
      <group key={`${y}${sx}`} position={[sx * w * 0.32, y, d / 2 + 0.01]}>
        <mesh geometry={blobBox(w * 0.22, w * 0.22, 0.05, 0.03, 50)} material={frameM} />
        <mesh geometry={blobBox(w * 0.15, w * 0.15, 0.05, 0.02, 50)} position={[0, 0, 0.014]} material={glowMat(warm)} userData={{ noShadow: true }} />
      </group>
    ));
  return (
    <group>
      <mesh geometry={blobBox(w, h, d, 0.06, 30)} material={wallM} position={[0, h / 2, 0]} />
      {up > 0.01 ? (
        <group position={[0, h - 0.02, 0]} scale={[1, up / (h * 0.62), 1]}>
          <mesh geometry={blobBox(w - 0.03, h * 0.62, d - 0.03, 0.05, 30)} material={upM} position={[0, h * 0.31, 0]} />
        </group>
      ) : null}
      {up > h * 0.4 ? windows(h + up * 0.5) : null}
      <group position={[0, up, 0]}>
        {[-1, 1].map((sx) => (
          <mesh key={sx} geometry={blobBox(slab, 0.09, d + 0.16, 0.035, 30)} material={roofM} position={[sx * (half / 2 - 0.02), h + Math.tan(pitch) * half * 0.5 - 0.02, 0]} rotation-z={-sx * pitch} />
        ))}
        <mesh geometry={gable(w - 0.02, gh, d - 0.04)} material={wallM} position={[0, h - 0.01, 0]} />
        <group position={[w * 0.24, h + gh * 0.35, -d * 0.15]}>
          <Chimney f={f} on={warm} seed={seed + 8} />
        </group>
        {children}
      </group>
      <mesh geometry={blobBox(w * 0.28, h * 0.48, 0.05, 0.04, 50)} material={doorM} position={[0, h * 0.24, d / 2 + 0.005]} />
      <mesh geometry={ball(0.018, 12, 10)} material={frameM} position={[w * 0.08, h * 0.23, d / 2 + 0.035]} />
      {windows(h * 0.4)}
      {sign ? (
        <group position={[0, h * 0.8, d / 2 + 0.03]}>
          <Plate text={sign} w={w * 0.96} seed={seed + 9} />
        </group>
      ) : null}
    </group>
  );
};

export const Padlock: React.FC<{ closed: number; color?: string; label?: string; seed?: number }> = ({ closed, color = DIO.lock, label, seed = 460 }) => {
  const body = clayMat(color, { seed, lump: 0.008, boil: 0.004, freq: 6, prints: 0.9 });
  const steel = clayMat(CLAY.grey, { seed: seed + 1, lump: 0.004, boil: 0.003, freq: 8 });
  const ink = clayMat(CLAY.ink, { seed: seed + 2, lump: 0.002, boil: 0.002 });
  const lift = (1 - closed) * 0.09;
  return (
    <group>
      <group position={[0.07 * (1 - closed), 0.1 + lift, 0]} rotation-y={(1 - closed) * 0.9}>
        <mesh geometry={arc(0.085, 0.024, 0, Math.PI)} position={[-0.0, 0, 0]} material={steel} />
        <mesh geometry={rod(0.024, 0.024, 0.06, 10)} position={[0.085, -0.03, 0]} material={steel} />
        <mesh geometry={rod(0.024, 0.024, 0.06, 10)} position={[-0.085, -0.03, 0]} material={steel} />
      </group>
      <mesh geometry={blobBox(0.27, 0.22, 0.11, 0.045, 60)} position={[0, -0.02, 0]} material={body} />
      <mesh geometry={ball(0.026, 14, 10)} scale={[1, 1, 0.5]} position={[0, 0.0, 0.056]} material={ink} />
      <mesh geometry={blobBox(0.018, 0.05, 0.02, 0.008, 60)} position={[0, -0.04, 0.058]} material={ink} />
      {label ? (
        <group position={[0, -0.22, 0.02]}>
          <Plate text={label} w={0.4} seed={seed + 3} />
        </group>
      ) : null}
    </group>
  );
};

export const Fence: React.FC<{ from: number; to: number; z: number; h?: number; seed?: number }> = ({ from, to, z, h = 0.26, seed = 480 }) => {
  const m = clayMat(DIO.wood, { seed, lump: 0.006, boil: 0.003, freq: 7 });
  const n = Math.max(2, Math.round(Math.abs(to - from) / 0.2) + 1);
  const len = Math.abs(to - from);
  return (
    <group position={[0, 0, z]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} geometry={blobBox(0.05, h, 0.05, 0.02, 60)} position={[from + ((to - from) * i) / (n - 1), h / 2, 0]} rotation-z={(((i * 37) % 7) - 3) * 0.015} material={m} />
      ))}
      {[0.35, 0.75].map((k) => (
        <mesh key={k} geometry={blobBox(len, 0.035, 0.035, 0.015, 40)} position={[(from + to) / 2, h * k, 0.03]} material={m} />
      ))}
    </group>
  );
};

export const Gate: React.FC<{ open: number; w?: number; h?: number; seed?: number; children?: (side: number) => React.ReactNode }> = ({ open, w = 1.1, h = 0.32, seed = 490, children }) => {
  const post = clayMat(DIO.woodDark, { seed, lump: 0.006, boil: 0.003, freq: 7 });
  const m = clayMat(DIO.wood, { seed: seed + 1, lump: 0.006, boil: 0.003, freq: 7 });
  const leaf = w / 2;
  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh geometry={blobBox(0.08, h + 0.12, 0.08, 0.03, 50)} position={[sx * (leaf + 0.04), (h + 0.12) / 2, 0]} material={post} />
          <mesh geometry={ball(0.05, 16, 12)} position={[sx * (leaf + 0.04), h + 0.14, 0]} material={post} />
          <group position={[sx * leaf, 0, 0]} rotation-y={-sx * open * 1.3}>
            <group position={[-sx * leaf / 2, 0, 0]}>
              {[0.3, 0.8].map((k) => (
                <mesh key={k} geometry={blobBox(leaf - 0.02, 0.05, 0.04, 0.02, 50)} position={[0, h * k, 0]} material={m} />
              ))}
              {[-0.35, 0, 0.35].map((k) => (
                <mesh key={k} geometry={blobBox(0.045, h, 0.035, 0.018, 60)} position={[k * leaf, h / 2, 0.01]} material={m} />
              ))}
              {children ? children(sx) : null}
            </group>
          </group>
        </group>
      ))}
    </group>
  );
};

export const Puffs: React.FC<{ f: number; at: number; points: V3[]; color?: string; size?: number; life?: number; seed?: number }> = ({ f, at, points, color = DIO.smoke, size = 0.12, life = 22, seed = 500 }) => {
  const k = pose(f) - at;
  if (k < 0 || k > life) return null;
  const m = clayMat(color, { seed, lump: 0.02, boil: 0.012, freq: 5, prints: 0.6 });
  const u = k / life;
  const s = (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75) * size;
  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} geometry={ball(1, 24, 16)} position={[p[0] * (1 + u * 0.5), p[1] + u * 0.25 + nudge(`pf${i}`, f, 0.01), p[2] * (1 + u * 0.5)]} scale={[s * (1 + (i % 3) * 0.2), s * 0.85, s]} material={m} />
      ))}
    </group>
  );
};

export const Shake: React.FC<{ f: number; at: number; amount?: number; len?: number; children: React.ReactNode }> = ({ f, at, amount = 0.05, len = 10, children }) => {
  const k = pose(f) - at;
  const a = k >= 0 && k < len ? amount * (1 - k / len) : 0;
  return <group position={[nudge("shx", f, a), nudge("shy", f, a * 0.6), 0]}>{children}</group>;
};

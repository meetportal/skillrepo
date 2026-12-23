import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from "react";
import { AbsoluteFill, random, staticFile } from "remotion";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];
export type Ctx = CanvasRenderingContext2D;

export const B = {
  night: "#0A2C44",
      slate: "#35678A",
  slateDark: "#1B4160",
  madder: "#A3222A",
  madderDeep: "#5E1219",
  spam: "#D01F1F",
  gold: "#F0B84A",
  goldDeep: "#A8701F",
  bone: "#F1E2C0",
  boneDark: "#CDB07C",
  ochre: "#C98630",
  ginger: "#B4501E",
  gingerLit: "#D9742C",
  skin: "#D99F66",
  ink: "#15201F",
  brand: "#1C55B4",
  green: "#1E7B4B",
};

export const U = 1 / 300;
export const PAGE = { w: 6.6, h: 6.4 };
const SERIF = `"${FONT.serif}"`;
const HAND = `"${FONT.hand}"`;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const canvas = (cw: number, ch: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(cw));
  c.height = Math.max(1, Math.round(ch));
  return c;
};

const texture = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
};

const lattice = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const noise = (x: number, y: number, p: number, seed: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const m = (n: number) => ((n % p) + p) % p;
  const a = lattice(m(x0), m(y0), seed);
  const b = lattice(m(x0 + 1), m(y0), seed);
  const c = lattice(m(x0), m(y0 + 1), seed);
  const d = lattice(m(x0 + 1), m(y0 + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, p: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  let k = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * k, y * k, p * k, seed + i * 17);
    amp *= 0.5;
    k *= 2;
  }
  return sum;
};

const inkTile = () =>
  once("inkTile", () => {
    const s = 512;
    const c = canvas(s, s);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const wx = (fbm((x / s) * 6, (y / s) * 6, 6, 41, 3) - 0.45) * 5;
        const wy = (fbm((x / s) * 6, (y / s) * 6, 6, 57, 3) - 0.45) * 5;
        const cloud = fbm((x / s) * 9 + wx, (y / s) * 9 + wy, 9, 3, 4);
        const speck = noise((x / s) * 170, (y / s) * 170, 170, 9);
        const fleck = speck > 0.9 ? 34 : speck < 0.08 ? -30 : 0;
        const t = 214 + (cloud - 0.47) * 58 + (noise((x / s) * 256, (y / s) * 256, 256, 21) - 0.5) * 26 + fleck;
        const i = (y * s + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(120, Math.min(255, t));
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  });

const fibre = (repeat: number) =>
  once(`fibre${repeat}`, () => {
    const c = once("fibreCanvas", () => {
      const s = 512;
      const h = new Float32Array(s * s);
      for (let y = 0; y < s; y++)
        for (let x = 0; x < s; x++) h[y * s + x] = fbm((x / s) * 40, (y / s) * 40, 40, 71, 3) * 0.8 + noise((x / s) * 16, (y / s) * 130, 130 * 16, 5) * 0.3 + noise((x / s) * 200, (y / s) * 200, 200, 8) * 0.24;
      const out = canvas(s, s);
      const ctx = out.getContext("2d")!;
      const img = ctx.createImageData(s, s);
      for (let y = 0; y < s; y++) {
        for (let x = 0; x < s; x++) {
          const dx = (h[y * s + ((x + 1) % s)]! - h[y * s + ((x + s - 1) % s)]!) * 2.4;
          const dy = (h[((y + 1) % s) * s + x]! - h[((y + s - 1) % s) * s + x]!) * 2.4;
          const l = 1 / Math.hypot(dx, dy, 1);
          const i = (y * s + x) * 4;
          img.data[i] = (-dx * l * 0.5 + 0.5) * 255;
          img.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
          img.data[i + 2] = (l * 0.5 + 0.5) * 255;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return out;
    });
    const t = texture(c, false);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    return t;
  });

const radial = (key: string, stops: [number, string][]) =>
  once(`radial-${key}`, () => {
    const c = canvas(256, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return texture(c);
  });

const glowTex = () => radial("glow", [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,0.42)"], [0.6, "rgba(255,255,255,0.1)"], [1, "rgba(255,255,255,0)"]]);
const blobTex = () => radial("blob", [[0, "rgba(0,0,0,0.85)"], [0.5, "rgba(0,0,0,0.42)"], [1, "rgba(0,0,0,0)"]]);

const smokeTex = () =>
  once("smoke", () => {
    const s = 256;
    const c = canvas(s, s);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = Math.hypot(x - 128, y - 128) / 128;
        const i = (y * s + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = clamp01((1 - r) * 1.5 * (fbm(x / 42, y / 42, 512, 60, 5) * 2.1 - 0.42)) * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return texture(c);
  });

export const taper = (c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, width: number) => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * width;
  const ny = (dx / l) * width;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx + nx, cy + ny, x1, y1);
  c.quadraticCurveTo(cx - nx, cy - ny, x0, y0);
  c.fill();
};

export const hatch = (c: Ctx, d: string, o: { angle: number; gap: number; width: number; color: string; box: [number, number, number, number]; fade?: (t: number) => number; seed?: string }) => {
  const [x0, y0, x1, y1] = o.box;
  c.save();
  c.clip(new Path2D(d), "evenodd");
  c.beginPath();
  c.rect(x0, y0, x1 - x0, y1 - y0);
  c.clip();
  c.fillStyle = o.color;
  c.translate((x0 + x1) / 2, (y0 + y1) / 2);
  c.rotate(o.angle);
  const r = Math.hypot(x1 - x0, y1 - y0) / 2;
  const n = Math.ceil((r * 2) / o.gap);
  for (let i = 0; i < n; i++) {
    const y = -r + i * o.gap;
    const t = i / n;
    const k = o.fade ? o.fade(t) : 1;
    if (k <= 0.02) continue;
    let x = -r;
    let j = 0;
    while (x < r) {
      const len = 60 + random(`${o.seed ?? "h"}${i}-${j}`) * 150;
      const wob = (random(`${o.seed ?? "h"}w${i}-${j}`) - 0.5) * 4;
      taper(c, x, y, x + len / 2, y + wob, x + len, y, o.width * k * (0.6 + random(`${o.seed ?? "h"}k${i}-${j}`) * 0.6));
      x += len * 0.92;
      j++;
    }
  }
  c.restore();
};

export const lettering = (c: Ctx, text: string, x: number, y: number, size: number, o: { color?: string; gain?: number; align?: CanvasTextAlign; font?: string; weight?: string; track?: number } = {}) => {
  c.save();
  c.font = `${o.weight ?? ""} ${size}px ${o.font ?? SERIF}`.trim();
  c.letterSpacing = `${(o.track ?? -0.01) * size}px`;
  c.textAlign = o.align ?? "center";
  c.textBaseline = "alphabetic";
  if (o.color) {
    c.fillStyle = o.color;
    c.strokeStyle = o.color;
  }
  c.lineWidth = o.gain ?? size * 0.022;
  c.lineJoin = "round";
  c.strokeText(text, x, y);
  c.fillText(text, x, y);
  c.restore();
};

type Box = { x: number; y: number; w: number; h: number };
type Cut = { shapes: THREE.Shape[]; box: Box };

const cut = (d: string): Cut =>
  once(`cut-${d}`, () => {
    const loader = new SVGLoader();
    const shapes: THREE.Shape[] = [];
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const flip = (p: THREE.Vector2[]) => {
      const pts = p.filter((q, i) => i === 0 || q.distanceTo(p[i - 1]!) > 0.05);
      if (pts.length > 2 && pts[0]!.distanceTo(pts[pts.length - 1]!) < 0.05) pts.pop();
      return pts.map((q) => {
        x0 = Math.min(x0, q.x);
        y0 = Math.min(y0, q.y);
        x1 = Math.max(x1, q.x);
        y1 = Math.max(y1, q.y);
        return new THREE.Vector2(q.x * U, -q.y * U);
      });
    };
    loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.forEach((path) =>
      path.toShapes().forEach((s) => {
        const shape = new THREE.Shape(flip(s.getPoints(14)));
        shape.holes = s.holes.map((h) => new THREE.Path(flip(h.getPoints(14))));
        shapes.push(shape);
      }),
    );
    return { shapes, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
  });

const cardGeometry = (d: string, t: number, both: boolean) =>
  once(`geo-${t}-${both}-${d}`, () => {
    const { shapes, box } = cut(d);
    const bevel = Math.min(0.006, t * 0.2);
    const g = new THREE.ExtrudeGeometry(shapes, { depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, bevel);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) / U - box.x) / box.w, 1 - (-pos.getY(i) / U - box.y) / box.h);
    if (both) return g;
    const nor = g.attributes.normal as THREE.BufferAttribute;
    const groups = [...g.groups];
    g.clearGroups();
    groups.forEach((q) => {
      if (q.materialIndex) return g.addGroup(q.start, q.count, 1);
      let from = q.start;
      let face = nor.getZ(from) > 0 ? 0 : 1;
      for (let i = q.start; i < q.start + q.count; i += 3) {
        const now = nor.getZ(i) > 0 ? 0 : 1;
        if (now === face) continue;
        g.addGroup(from, i - from, face);
        from = i;
        face = now;
      }
      g.addGroup(from, q.start + q.count - from, face);
    });
    return g;
  });

export type Art = { ink?: (c: Ctx, d: string, b: Box) => void; foil?: (c: Ctx, gold: string) => void };

const printed = (id: string, d: string, color: string, res: number, art: Art, wear: number) =>
  once(`print-${id}`, () => {
    const { box } = cut(d);
    const k = Math.min(res, 3072 / Math.max(box.w, box.h));
    const open = (srgb: boolean, scale: number, fill: string) => {
      const c = canvas(box.w * k * scale, box.h * k * scale);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.setTransform(k * scale, 0, 0, k * scale, -box.x * k * scale, -box.y * k * scale);
      return { c, ctx, srgb };
    };
    const main = open(true, 1, color);
    const { ctx } = main;
    const path = new Path2D(d);
    ctx.save();
    art.ink?.(ctx, d, box);
    ctx.restore();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = ctx.createPattern(inkTile(), "repeat")!;
    ctx.fillRect(0, 0, main.c.width, main.c.height);
    ctx.restore();
    ctx.save();
    ctx.clip(path, "evenodd");
    ctx.filter = `blur(${9 * k}px)`;
    ctx.strokeStyle = "rgba(4,10,12,0.55)";
    ctx.lineWidth = 20 * wear;
    ctx.stroke(path);
    ctx.filter = "none";
    ctx.strokeStyle = "rgba(255,238,205,0.5)";
    ctx.lineWidth = 3.2 * wear;
    ctx.stroke(path);
    ctx.restore();
    if (!art.foil) return { map: texture(main.c), orm: null };
    ctx.save();
    art.foil(ctx, "#FFC766");
    ctx.restore();
    const orm = open(false, 0.75, "rgb(0,205,0)");
    orm.ctx.save();
    art.foil(orm.ctx, "rgb(0,72,255)");
    orm.ctx.restore();
    return { map: texture(main.c), orm: texture(orm.c, false) };
  });

type CardProps = {
  id: string;
  d: string;
  color: string;
  art?: Art;
  t?: number;
  res?: number;
  edge?: string;
  wear?: number;
  at?: V3;
  rot?: V3;
  glow?: number;
  tint?: string;
  shadow?: boolean;
  scale?: number;
  both?: boolean;
};

export const Card: React.FC<CardProps> = ({ id, d, color, art = {}, t = 0.04, res = 1.4, edge = "#E9D6AE", wear = 1, at = [0, 0, 0], rot = [0, 0, 0], glow = 0, tint = "#FFFFFF", shadow = true, scale = 1, both = false }) => {
  const geo = cardGeometry(d, t, both);
  const { map, orm } = printed(id, d, color, res, art, wear);
  const { box } = cut(d);
  return (
    <mesh geometry={geo} position={at} rotation={rot} scale={scale} castShadow={shadow} receiveShadow>
      <meshStandardMaterial
        attach="material-0"
        map={map}
        color={tint}
        normalMap={fibre(Math.max(1, Math.round((box.w * U) / 0.9)))}
        normalScale={NORMAL}
        roughness={orm ? 1 : 0.8}
        metalness={orm ? 1 : 0}
        roughnessMap={orm}
        metalnessMap={orm}
        emissive="#FFFFFF"
        emissiveMap={map}
        emissiveIntensity={glow}
        envMapIntensity={orm ? 1.5 : 0.5}
      />
      <meshStandardMaterial attach="material-1" color={edge} roughness={0.85} emissive={edge} emissiveIntensity={glow * 0.5} />
    </mesh>
  );
};
const NORMAL = new THREE.Vector2(0.55, 0.55);

export const Glow: React.FC<{ at: V3; size: number | [number, number]; color?: string; opacity: number; order?: number }> = ({ at, size, color = "#FFB347", opacity, order = 12 }) => {
  if (opacity <= 0.004) return null;
  const [gw, gh] = typeof size === "number" ? [size, size] : size;
  return (
    <mesh position={at} renderOrder={order}>
      <planeGeometry args={[gw, gh]} />
      <meshBasicMaterial map={glowTex()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
};

export const Contact: React.FC<{ at: V3; size: [number, number]; opacity?: number }> = ({ at, size, opacity = 0.7 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={at} renderOrder={2}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={blobTex()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

type FoldState = { mode: "rest" | "rise" | "fold"; a: number; bend?: number; sway: (d: number) => number };
const Fold = createContext<FoldState>({ mode: "rest", a: Math.PI / 2, sway: () => 0 });

const slope = (a: number, bend: number, s: number) => a - bend * Math.sin(s * Math.PI * 0.5) * (1 - s * 0.35);

const along = (a: number, bend: number, d: number): [number, number] => {
  const n = 24;
  let y = 0;
  let z = 0;
  for (let i = 0; i < n; i++) {
    const local = slope(a, bend, ((i + 0.5) / n) * (d / PAGE.h));
    y += (Math.cos(local) * d) / n;
    z += (Math.sin(local) * d) / n;
  }
  return [y, z];
};

export const Lying: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { mode, a } = useContext(Fold);
  return <group scale={[1, mode === "fold" ? Math.max(0.02, Math.cos(a)) : 1, 1]}>{children}</group>;
};

export const Pop: React.FC<{ d: number; x?: number; y?: number; up?: number; children: ReactNode }> = ({ d, x = 0, y = 0, up = 1, children }) => {
  const { mode, a, bend = 0, sway } = useContext(Fold);
  const lie = (1 - up) * (Math.PI / 2);
  if (up <= 0.001) return null;
  if (mode === "rise") {
    const [ry, rz] = along(a, bend, d);
    return <group position={[x, ry + y, rz + 0.03]}><group rotation={[lie, 0, 0]}>{children}</group></group>;
  }
  if (mode === "fold") return <group position={[x, y * Math.cos(a), d + y * Math.sin(a)]} rotation={[a, 0, 0]} scale={[1, 1 - 0.38 * (a / (Math.PI / 2)), 1]}>{children}</group>;
  return <group position={[x, y, d]} rotation={[sway(d) + lie, 0, 0]}>{children}</group>;
};

export type Print = { key: string; draw: (c: Ctx) => void; foil?: (c: Ctx, gold: string) => void };

const sheet = (p: Print) =>
  once(`sheet-${p.key}`, () => {
    const w0 = PAGE.w / U;
    const h0 = PAGE.h / U;
    const k = 1.1;
    const c = canvas(w0 * k, h0 * k);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(k, 0, 0, k, (w0 / 2) * k, 0);
    ctx.save();
    p.draw(ctx);
    ctx.restore();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = ctx.createPattern(inkTile(), "repeat")!;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
    const border = (g: Ctx, gold: string) => {
      g.strokeStyle = gold;
      g.lineWidth = 7;
      g.strokeRect(-w0 / 2 + 34, 34, w0 - 68, h0 - 68);
      g.lineWidth = 2.5;
      g.strokeRect(-w0 / 2 + 50, 50, w0 - 100, h0 - 100);
      p.foil?.(g, gold);
    };
    ctx.save();
    border(ctx, "#FFC766");
    ctx.restore();
    const o = canvas(w0 * 0.8, h0 * 0.8);
    const oc = o.getContext("2d")!;
    oc.fillStyle = "rgb(0,205,0)";
    oc.fillRect(0, 0, o.width, o.height);
    oc.setTransform(0.8, 0, 0, 0.8, (w0 / 2) * 0.8, 0);
    border(oc, "rgb(0,72,255)");
    return { map: texture(c), orm: texture(o, false) };
  });

const SheetMaterial: React.FC<{ print: Print; side?: THREE.Side; glow?: number }> = ({ print, side = THREE.FrontSide, glow = 0 }) => {
  const { map, orm } = sheet(print);
  return <meshStandardMaterial map={map} normalMap={fibre(7)} normalScale={NORMAL} roughness={1} metalness={1} roughnessMap={orm} metalnessMap={orm} envMapIntensity={0.9} side={side} emissive="#FFFFFF" emissiveMap={map} emissiveIntensity={glow} />;
};

const bent = (a: number, bend: number, back: boolean) => {
  const n = 28;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let y = 0;
  let z = 0;
  const step = PAGE.h / n;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    for (const side of [-1, 1]) {
      pos.push((side * PAGE.w) / 2, y, z);
      uv.push((side + 1) / 2, back ? 1 - s : s);
    }
    const local = slope(a, bend, s);
    y += Math.cos(local) * step;
    z += Math.sin(local) * step;
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const Leaf: React.FC<{ a: number; bend: number; front: Print; back: Print; glow: number }> = ({ a, bend, front, back, glow }) => {
  const f = useMemo(() => bent(a, bend, false), [a, bend]);
  const b = useMemo(() => bent(a, bend, true), [a, bend]);
  useLayoutEffect(() => () => { f.dispose(); b.dispose(); }, [f, b]);
  const off = 0.012;
  return (
    <group>
      <mesh geometry={f} position={[0, 0.02, off]} castShadow receiveShadow>
        <SheetMaterial print={front} glow={glow} />
      </mesh>
      <mesh geometry={b} position={[0, 0.026, 0]} receiveShadow castShadow>
        <SheetMaterial print={back} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

export type Spread = { back: Print; floor: Print; glow?: number; scene: ReactNode };

export const Book: React.FC<{ f: number; now: Spread; next?: Spread; turn?: { from: number; to: number }; sway: (d: number) => number }> = ({ f, now, next, turn, sway }) => {
  const p = next && turn ? clamp01((f - turn.from) / (turn.to - turn.from)) : 0;
  const e = p < 0.5 ? 2.6 * p * p : 1 - Math.pow(1 - p, 1.7) * 1.137;
  const a = clamp01(e) * (Math.PI / 2);
  const bend = Math.sin(p * Math.PI) * 0.75;
  const turning = p > 0 && p < 1 && next;
  const shown = p >= 1 && next ? next : now;
  const wall = turning ? next : shown;
  return (
    <group>
      <Covers />
      <mesh position={[0, PAGE.h / 2, 0]} receiveShadow>
        <planeGeometry args={[PAGE.w, PAGE.h]} />
        <SheetMaterial print={wall.back} glow={wall.glow} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, PAGE.h / 2]} receiveShadow>
        <planeGeometry args={[PAGE.w, PAGE.h]} />
        <SheetMaterial print={turning ? now.floor : shown.floor} />
      </mesh>
      {turning ? (
        <>
          <Leaf a={a} bend={bend} front={now.back} back={next.floor} glow={(now.glow ?? 0) * (1 - p) + 0.42 * Math.sin(p * Math.PI)} />
          <Fold.Provider value={{ mode: "fold", a: Math.min(Math.PI / 2, a * 1.12), sway }}>{now.scene}</Fold.Provider>
          <Fold.Provider value={{ mode: "rise", a, bend, sway }}>{next.scene}</Fold.Provider>
        </>
      ) : (
        <Fold.Provider value={{ mode: "rest", a: Math.PI / 2, sway }}>{shown.scene}</Fold.Provider>
      )}
    </group>
  );
};

const roundRect = (x: number, y: number, rw: number, rh: number, r: number) =>
  `M${x + r} ${y} L${x + rw - r} ${y} Q${x + rw} ${y} ${x + rw} ${y + r} L${x + rw} ${y + rh - r} Q${x + rw} ${y + rh} ${x + rw - r} ${y + rh} L${x + r} ${y + rh} Q${x} ${y + rh} ${x} ${y + rh - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;

const Covers: React.FC = () => {
  const cw = PAGE.w + 0.34;
  const ch = PAGE.h + 0.2;
  return (
    <group>
      {[0, 1].map((k) => (
        <group key={k} rotation={[k ? Math.PI / 2 : 0, 0, 0]}>
          <mesh position={[0, ch / 2, k ? 0.2 : -0.2]} castShadow receiveShadow>
            <boxGeometry args={[cw, ch, 0.1]} />
            <meshStandardMaterial color={B.madderDeep} roughness={0.6} normalMap={fibre(5)} />
          </mesh>
          <mesh position={[0, PAGE.h / 2, k ? 0.08 : -0.08]} receiveShadow>
            <boxGeometry args={[PAGE.w - 0.03, PAGE.h - 0.02, 0.13]} />
            <meshStandardMaterial color="#E2CFA4" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const woodTex = () =>
  once("table", () => {
    const s = 1024;
    const c = canvas(s, s);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      const plank = Math.floor((y / s) * 5);
      const seam = clamp01(Math.min((y / s) * 5 - plank, plank + 1 - (y / s) * 5) / 0.02);
      for (let x = 0; x < s; x++) {
        const warp = fbm((x / s) * 5 + plank * 3, (y / s) * 14, 64, 12, 3);
        const g = noise((x / s) * 10 + plank * 7, (y / s) * 110 + warp * 9, 4096, 40);
        const t = (0.55 + (g - 0.5) * 0.35 + lattice(plank, 2, 5) * 0.18) * (0.2 + 0.8 * seam);
        const i = (y * s + x) * 4;
        img.data[i] = t * 104;
        img.data[i + 1] = t * 62;
        img.data[i + 2] = t * 38;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = texture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  });

const flameTex = () =>
  once("flame", () => {
    const c = canvas(256, 448);
    const ctx = c.getContext("2d")!;
    const drop = (r: number, top: number, color: string, blur: number) => {
      ctx.filter = `blur(${blur}px)`;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(128, top);
      ctx.bezierCurveTo(128 + r * 0.35, top + 120, 128 + r, 250, 128 + r, 330);
      ctx.bezierCurveTo(128 + r, 400, 128 + r * 0.5, 420, 128, 420);
      ctx.bezierCurveTo(128 - r * 0.5, 420, 128 - r, 400, 128 - r, 330);
      ctx.bezierCurveTo(128 - r, 250, 128 - r * 0.35, top + 120, 128, top);
      ctx.fill();
    };
    drop(84, 30, "rgba(255,120,20,0.75)", 16);
    drop(66, 60, "#FF9E2C", 8);
    drop(50, 130, "#FFD56A", 9);
    drop(32, 215, "#FFF6D2", 9);
    return texture(c);
  });

export const Candle: React.FC<{ f: number; at: V3; h?: number; power: number; scale?: number }> = ({ f, at, h = 1.7, power, scale = 1 }) => {
  const lean = Math.sin(f * 0.21) * 0.05 + Math.sin(f * 0.47 + 1) * 0.035;
  const tall = 1 + Math.sin(f * 0.33 + 2) * 0.06 + (power - 1) * 0.5;
  return (
    <group position={at} scale={scale}>
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.42, 0.1, 48]} />
        <meshStandardMaterial color="#D9983C" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.27, h, 40]} />
        <meshStandardMaterial color="#F2DDB2" roughness={0.45} emissive="#FF9A3C" emissiveIntensity={0.18 * power} />
      </mesh>
      <mesh position={[0, h + 0.05, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
        <meshStandardMaterial color="#1A1210" />
      </mesh>
      <mesh position={[lean * 0.5, h + 0.06 + 0.42 * tall, 0.02]} rotation={[0, 0, -lean]} scale={[0.52, 0.92 * Math.max(0.3, tall), 1]} renderOrder={13}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={flameTex()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <Glow at={[0, h + 0.3, 0.12]} size={2.6} color="#FF9B3A" opacity={0.6 * power} />
    </group>
  );
};

export const Table: React.FC<{ f: number; power: number }> = ({ f, power }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 2]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial map={woodTex()} roughness={0.55} />
    </mesh>
    <pointLight position={[-1.6, 1.3, 8.6]} color="#FFA04A" intensity={5 * power} distance={5} decay={2} />
    <Candle f={f + 17} at={[-0.62, -0.24, 7.7]} h={1.15} scale={0.46} power={power} />
    <Candle f={f} at={[-4.35, -0.24, 3.6]} h={2.3} power={power} />
    <Candle f={f + 40} at={[4.5, -0.24, 2.2]} h={1.5} power={power} />
  </group>
);

export type Spec = { at: V3; screen: [number, number]; ppu: number; eye: [number, number]; pitch?: number; yaw?: number; roll?: number };
export const FOCAL = 2700;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix = (a: Spec, b: Spec, k: number): Spec => ({
  at: [lerp(a.at[0], b.at[0], k), lerp(a.at[1], b.at[1], k), lerp(a.at[2], b.at[2], k)],
  screen: [lerp(a.screen[0], b.screen[0], k), lerp(a.screen[1], b.screen[1], k)],
  ppu: Math.exp(lerp(Math.log(a.ppu), Math.log(b.ppu), k)),
  eye: [lerp(a.eye[0], b.eye[0], k), lerp(a.eye[1], b.eye[1], k)],
  pitch: lerp(a.pitch ?? 0, b.pitch ?? 0, k),
  yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, k),
  roll: lerp(a.roll ?? 0, b.roll ?? 0, k),
});

export const track = (f: number, stops: [number, Spec][], ease = EASE.inOut): Spec => {
  if (f <= stops[0]![0]) return stops[0]![1];
  for (let i = 1; i < stops.length; i++) {
    const [t0, a] = stops[i - 1]!;
    const [t1, b] = stops[i]!;
    if (f <= t1) return mix(a, b, ease((f - t0) / Math.max(1, t1 - t0)));
  }
  return stops[stops.length - 1]![1];
};

const Rig: React.FC<{ spec: Spec; shake: [number, number, number] }> = ({ spec, shake }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    const { at, screen, ppu, eye } = spec;
    camera.fov = (2 * Math.atan(960 / FOCAL) * 180) / Math.PI;
    camera.aspect = 1080 / 1920;
    camera.near = 0.15;
    camera.far = 60;
    camera.position.set(at[0] + eye[0] + shake[0], eye[1] + shake[1], at[2] + FOCAL / ppu);
    camera.rotation.set(spec.pitch ?? 0, spec.yaw ?? 0, (spec.roll ?? 0) + shake[2], "YXZ");
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const p = new THREE.Vector3(at[0] + shake[0], at[1] + shake[1], at[2]).project(camera);
    const px = ((p.x + 1) / 2) * 1080;
    const py = ((1 - p.y) / 2) * 1920;
    camera.setViewOffset(1080, 1920, px - screen[0], py - screen[1], 1080, 1920);
    camera.updateProjectionMatrix();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

const Room: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color("#0A1417");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(5, 4, [-5, 4, 5], "#FFC27A", 9);
    card(1.4, 5, [5, 1, 5], "#FF9F50", 5);
    card(9, 1, [0, -1, 8], "#FFD9A0", 3);
    card(12, 12, [0, 9, -2], "#1C5560", 0.8);
    card(12, 12, [0, -6, 0], "#5A2A14", 0.5);
    const target = pmrem.fromScene(room, 0.03);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  scene.environmentIntensity = intensity;
  return null;
};

export type Look = { key: string; power: number; fill: number; hemi: number; sky: string; ground: string; candle: number };
export const LOOK: Record<"night" | "alarm" | "dawn" | "gold", Look> = {
  night: { key: "#FFC98C", power: 330, fill: 0.5, hemi: 0.85, sky: "#4A9AC8", ground: "#5A2A18", candle: 13 },
  alarm: { key: "#FF7A55", power: 210, fill: 0.36, hemi: 0.7, sky: "#8E2A2A", ground: "#5A120E", candle: 9 },
  dawn: { key: "#FFD6A0", power: 430, fill: 0.7, hemi: 1.15, sky: "#E8A060", ground: "#6A3418", candle: 12 },
  gold: { key: "#FFD49A", power: 440, fill: 0.75, hemi: 1.1, sky: "#D99050", ground: "#6A3418", candle: 14 },
};
export const mixLook = (a: Look, b: Look, k: number): Look => {
  const c = (x: string, y: string) => `#${new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString()}`;
  return { key: c(a.key, b.key), power: lerp(a.power, b.power, k), fill: lerp(a.fill, b.fill, k), hemi: lerp(a.hemi, b.hemi, k), sky: c(a.sky, b.sky), ground: c(a.ground, b.ground), candle: lerp(a.candle, b.candle, k) };
};

const Key: React.FC<{ look: Look; flame: number; to: V3 }> = ({ look, flame, to }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(-4.6 + (flame - 1) * 0.5, 7.4, 10.2);
  light.target.position.set(...to);
  light.color.set(look.key);
  light.intensity = look.power * flame;
  light.angle = 0.42;
  light.penumbra = 0.9;
  light.decay = 2;
  light.castShadow = true;
  light.shadow.mapSize.set(4096, 4096);
  light.shadow.radius = 4;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.012;
  light.shadow.camera.near = 3;
  light.shadow.camera.far = 20;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export const Motes: React.FC<{ f: number; color?: string; count?: number }> = ({ f, color = "#FFC06A", count = 120 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`m${k}${i}`);
    pos[i * 3] = (r("x") - 0.5) * 5.5 + Math.sin(f * 0.013 + i) * 0.2;
    pos[i * 3 + 1] = (((r("y") * 5.5 + f * 0.0035 * (0.4 + r("v"))) % 5.5) + 5.5) % 5.5;
    pos[i * 3 + 2] = 1 + r("z") * 5.5;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={21} frustumCulled={false}>
      <pointsMaterial map={glowTex()} color={color} size={0.045} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const Dust: React.FC<{ f: number; at: number; origin: V3; color: string; count?: number; spread?: number }> = ({ f, at, origin, color, count = 26, spread = 1.8 }) => {
  const k = f - at;
  if (k < 0 || k > 70) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`pa${i}`) * Math.PI * 2;
        const v = 0.45 + random(`pv${i}`) * 0.85;
        const go = 1 - Math.exp(-k / (8 + random(`pt${i}`) * 8));
        const s = 0.35 + go * (0.7 + random(`ps${i}`) * 0.8);
        const o = Math.min(1, k / 2) * Math.exp(-k / (10 + random(`po${i}`) * 10)) * 0.36;
        return (
          <sprite key={i} position={[Math.cos(a) * v * go * spread, 0.1 + go * random(`py${i}`) * 0.6, Math.sin(a) * v * go * spread * 0.4]} scale={[s, s * 0.8, 1]} renderOrder={15}>
            <spriteMaterial map={smokeTex()} color={color} transparent opacity={o} depthWrite={false} rotation={a + k * 0.006} />
          </sprite>
        );
      })}
    </group>
  );
};

export const Stage: React.FC<{ f: number; spec: Spec; look: Look; flame: number; shake?: [number, number, number]; keyTo?: V3; children: ReactNode }> = ({ f, spec, look, flame, shake = [0, 0, 0], keyTo = [0, 2, 2.2], children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }} camera={{ fov: 40, near: 0.1, far: 60, position: [0, 2, 11] }}>
    <color attach="background" args={["#07090A"]} />
    <fog attach="fog" args={["#0A0C0C", 15, 32]} />
    <Rig spec={spec} shake={shake} />
    <Room intensity={look.fill * (0.4 + 0.6 * flame)} />
    <hemisphereLight args={[look.sky, look.ground, look.hemi]} />
    <Key look={look} flame={flame} to={keyTo} />
    <pointLight position={[-2.7, 1.5, 6.4]} color="#FF9A45" intensity={look.candle * flame} distance={14} decay={2} />
    <Table f={f} power={flame} />
    {children}
    <Motes f={f} />
  </ThreeCanvas>
);

export type StoryLine = { from: number; to: number; text: string };

const jag = (seed: string) => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * 3.4}%`);
  for (let i = 0; i <= 5; i++) pts.push(`${100 - random(`${seed}r${i}`) * 0.5}% ${4 + (i / 5) * 92}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - random(`${seed}b${i}`) * 3.4}%`);
  for (let i = 5; i >= 0; i--) pts.push(`${random(`${seed}l${i}`) * 0.5}% ${4 + (i / 5) * 92}%`);
  return `polygon(${pts.join(",")})`;
};
const EDGE = jag("strip");

export const StoryStrip: React.FC<{ f: number; lines: StoryLine[]; flame: number; y?: number }> = ({ f, lines, flame, y = 1142 }) => {
  const first = lines[0]!;
  const last = lines[lines.length - 1]!;
  if (f < first.from || f >= last.to) return null;
  const cur = [...lines].reverse().find((l) => f >= l.from) ?? first;
  const inn = tween(f, first.from, first.from + 7);
  const out = tween(f, last.to - 6, last.to, EASE.in);
  const size = cur.text.length > 24 ? 80 : 94;
  return (
    <div style={{ position: "absolute", left: 60, top: y, width: 960, height: 146, perspective: 900, filter: `drop-shadow(8px 16px 14px rgba(0,0,0,0.55)) brightness(${0.9 + 0.1 * flame})` }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: `rotateX(${(1 - inn) * -88 + out * -88}deg) rotate(-0.5deg)`, clipPath: EDGE, background: "linear-gradient(100deg, #FFE9BA 0%, #F6D79C 55%, #DDB470 100%)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("r6/grain-1.png")})`, mixBlendMode: "soft-light", opacity: 0.5 }} />
        <div style={{ position: "absolute", inset: 10, border: "2px solid rgba(140,88,24,0.55)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.serif, fontSize: size, letterSpacing: "-0.012em", color: B.ink, WebkitTextStroke: `1.4px ${B.ink}`, paddingBottom: 10, whiteSpace: "nowrap" }}>{cur.text}</div>
      </div>
    </div>
  );
};

export const Flash: React.FC<{ color: string; opacity: number }> = ({ color, opacity }) => (opacity > 0 ? <AbsoluteFill style={{ background: color, opacity, mixBlendMode: "screen" }} /> : null);

export { roundRect, HAND, SERIF, lerp, clamp01, once, canvas, texture, fibre, printed, sheet };

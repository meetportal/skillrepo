import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { P } from "./palette";

let bumpTexture: THREE.CanvasTexture | null = null;

const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

export const rand = seeded;

const clayBump = () => {
  if (bumpTexture) return bumpTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  const rnd = seeded(11);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const g = Math.round(96 + rnd() * 64);
    ctx.fillStyle = `rgba(${g},${g},${g},0.22)`;
    ctx.beginPath();
    ctx.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = "round";
  for (let k = 0; k < 18; k++) {
    const cx = rnd() * 512;
    const cy = rnd() * 512;
    const a0 = rnd() * Math.PI * 2;
    for (let r = 5; r < 46; r += 4.5) {
      const light = rnd() < 0.5;
      ctx.strokeStyle = light ? "rgba(170,170,170,0.22)" : "rgba(70,70,70,0.2)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a0 + 1.6 + rnd() * 1.4);
      ctx.stroke();
    }
  }
  for (let k = 0; k < 40; k++) {
    ctx.strokeStyle = "rgba(60,60,60,0.18)";
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    const x = rnd() * 512;
    const y = rnd() * 512;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rnd() * 40 - 20, y + rnd() * 40 - 20, x + rnd() * 60 - 30, y + rnd() * 60 - 30);
    ctx.stroke();
  }
  bumpTexture = new THREE.CanvasTexture(canvas);
  bumpTexture.wrapS = THREE.RepeatWrapping;
  bumpTexture.wrapT = THREE.RepeatWrapping;
  bumpTexture.repeat.set(1.6, 1.6);
  return bumpTexture;
};

const cache = new Map<string, THREE.MeshStandardMaterial>();

export const clay = (color: string, roughness = 0.86) => {
  const key = `${color}-${roughness}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness: 0, bumpMap: clayBump(), bumpScale: 1.4 });
  cache.set(key, m);
  return m;
};

export const useClay = (color: string, emissive = "#000000", emissiveIntensity = 0) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0, bumpMap: clayBump(), bumpScale: 1.4 }), []);
  m.color.set(color);
  m.emissive.set(emissive);
  m.emissiveIntensity = emissiveIntensity;
  return m;
};

const geoCache = new Map<string, THREE.BufferGeometry>();

export const rbox = (w: number, h: number, d: number, r = 0.06) => {
  const key = `rb-${w}-${h}-${d}-${r}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  geoCache.set(key, g);
  return g;
};

export const sphere = (r: number) => {
  const key = `sp-${r}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.SphereGeometry(r, 32, 20);
  geoCache.set(key, g);
  return g;
};

export const cyl = (rt: number, rb: number, h: number, seg = 32) => {
  const key = `cy-${rt}-${rb}-${h}-${seg}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  geoCache.set(key, g);
  return g;
};

export const lathe = (key: string, pts: [number, number][]) => {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    72,
  );
  geoCache.set(key, g);
  return g;
};

export const triPrism = (w: number, h: number, d: number) => {
  const key = `tri-${w}-${h}-${d}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 3 });
  g.translate(0, 0, -d / 2);
  geoCache.set(key, g);
  return g;
};

export const torus = (r: number, tube: number, arc = Math.PI * 2) => {
  const key = `to-${r}-${tube}-${arc}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.TorusGeometry(r, tube, 14, 40, arc);
  geoCache.set(key, g);
  return g;
};

export const wobble = (local: number) => (local <= 0 ? 0 : Math.exp(-local / 9) * Math.sin(local * 0.62));

export const squash = (local: number, s: number): [number, number, number] => {
  const w = wobble(local) * 0.16;
  return [s * (1 + w), s * (1 - w), s * (1 + w)];
};

export const EnvelopeMesh = ({ seal = P.seal }: { seal?: string }) => (
  <group>
    <mesh geometry={rbox(0.46, 0.32, 0.07, 0.03)} material={clay(P.envelope, 0.8)} />
    <mesh geometry={triPrism(0.44, 0.2, 0.03)} material={clay("#D2B98F", 0.8)} position={[0, 0.155, 0.045]} rotation-z={Math.PI} />
    <mesh geometry={rbox(0.25, 0.02, 0.012, 0.006)} material={clay("#B89C72", 0.8)} position={[-0.11, -0.075, 0.04]} rotation-z={0.42} />
    <mesh geometry={rbox(0.25, 0.02, 0.012, 0.006)} material={clay("#B89C72", 0.8)} position={[0.11, -0.075, 0.04]} rotation-z={-0.42} />
    <mesh geometry={sphere(0.058)} material={clay(seal, 0.6)} position={[0, -0.03, 0.075]} scale={[1, 1, 0.5]} />
  </group>
);

export const Puff = ({ position, life, color = P.smoke, rise = 0.9, grow = 0.32 }: { position: [number, number, number]; life: number; color?: string; rise?: number; grow?: number }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.95, transparent: true, depthWrite: false, bumpMap: clayBump(), bumpScale: 1.4 }), []);
  m.color.set(color);
  if (life <= 0 || life >= 1) return null;
  const s = 0.12 + Math.sqrt(life) * grow;
  m.opacity = life < 0.6 ? 1 : 1 - (life - 0.6) / 0.4;
  return (
    <group position={[position[0] + (position[0] > 0 ? 1 : -1) * life * 0.35, position[1] + life * rise, position[2]]} scale={s}>
      <mesh geometry={sphere(1)} material={m} />
      <mesh geometry={sphere(0.7)} material={m} position={[0.75, -0.2, 0.1]} />
      <mesh geometry={sphere(0.65)} material={m} position={[-0.7, -0.25, 0.05]} />
    </group>
  );
};

export const Tree = ({ position, s = 1, tone = P.grassDark }: { position: [number, number, number]; s?: number; tone?: string }) => (
  <group position={position} scale={s}>
    <mesh geometry={cyl(0.05, 0.07, 0.36, 12)} material={clay(P.trunk)} position={[0, 0.18, 0]} />
    <mesh geometry={sphere(0.26)} material={clay(tone)} position={[0, 0.5, 0]} />
    <mesh geometry={sphere(0.18)} material={clay(tone)} position={[0.14, 0.66, 0.02]} />
    <mesh geometry={sphere(0.16)} material={clay(tone)} position={[-0.12, 0.7, -0.04]} />
  </group>
);

export const Bush = ({ position, s = 1 }: { position: [number, number, number]; s?: number }) => (
  <group position={position} scale={s}>
    <mesh geometry={sphere(0.14)} material={clay(P.grassDark)} position={[0, 0.08, 0]} />
    <mesh geometry={sphere(0.11)} material={clay(P.grassDark)} position={[0.14, 0.05, 0.02]} />
    <mesh geometry={sphere(0.1)} material={clay(P.grassDark)} position={[-0.13, 0.05, -0.02]} />
  </group>
);

export const Cloud = ({ position, s = 1 }: { position: [number, number, number]; s?: number }) => (
  <group position={position} scale={s}>
    <mesh geometry={sphere(0.5)} material={clay(P.cloud, 0.95)} />
    <mesh geometry={sphere(0.38)} material={clay(P.cloud, 0.95)} position={[0.55, -0.1, 0]} />
    <mesh geometry={sphere(0.34)} material={clay(P.cloud, 0.95)} position={[-0.52, -0.12, 0.05]} />
    <mesh geometry={sphere(0.3)} material={clay(P.cloud, 0.95)} position={[0.2, 0.3, -0.1]} />
  </group>
);

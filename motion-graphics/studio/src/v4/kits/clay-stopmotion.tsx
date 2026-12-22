import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { H, SANS, W } from "../../lib/brand";
import { clamp, inOut, lin } from "../craft";

export type V3 = [number, number, number];

export const CLAY = {
  terracotta: "#C8553D",
  mustard: "#E1A93B",
  teal: "#2F8F83",
  sky: "#7DB7D9",
  cream: "#F2E6D0",
  flap: "#DCC6A2",
  plum: "#6B3E5E",
  moss: "#7A9A4A",
  felt: "#8C8376",
  ink: "#2B2326",
  pink: "#E39486",
  grey: "#A79D93",
  red: "#C73A36",
  green: "#4F9C58",
  blue: "#3A76B5",
  white: "#F7F0E3",
  sand: "#D9B98C",
};

export const pose = (f: number, n = 2) => Math.floor(f / n) * n;
export const nudge = (seed: string, f: number, amount: number, n = 2) => (random(`${seed}-${Math.floor(f / n)}`) - 0.5) * 2 * amount;
export const squash = (s: number): V3 => {
  if (s < 0.6) {
    const u = Math.max(0, s) / 0.6;
    const k = 1 / Math.sqrt(0.6);
    return [k * u, 0.6 * u, k * u];
  }
  const k = 1 / Math.sqrt(s);
  return [k, s, k];
};
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const hop = (f: number, at: number, dur: number, from: V3, to: V3, height: number, settle = 0.97) => {
  const sf = pose(f);
  if (sf < at - 6) return { pos: from, s: 1, air: false, u: 0 };
  if (sf < at) return { pos: from, s: 1 - 0.2 * clamp((sf - (at - 6)) / 6), air: false, u: 0 };
  const u = clamp((sf - at) / dur);
  if (u < 1) {
    const p = mix3(from, to, u);
    return { pos: [p[0], p[1] + 4 * height * u * (1 - u), p[2]] as V3, s: 1 + 0.24 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.6 ? 1 : 0.5), air: true, u };
  }
  const k = sf - at - dur;
  return { pos: to, s: settle + (0.72 - settle) * Math.exp(-k / 2.2), air: false, u: 1 };
};

export const land = (f: number, at: number) => {
  const k = pose(f) - at;
  if (k < 0) return 1;
  return 0.97 - 0.27 * Math.exp(-k / 2.4);
};

export const pop = (f: number, at: number, len = 10) => {
  const k = pose(f) - at;
  if (k < 0) return 0;
  const u = clamp(k / len);
  if (u < 0.5) return 1.18 * (u / 0.5);
  return 1.18 - 0.2 * Math.sin(((u - 0.5) / 0.5) * Math.PI * 0.5) * 1.0 + 0.02 * u;
};

export const keyframes = (f: number, keys: { at: number; v: number }[], ease = inOut) => {
  const sf = pose(f);
  const first = keys[0];
  if (!first) return 0;
  if (sf <= first.at) return first.v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (a && b && sf >= a.at && sf < b.at) return a.v + (b.v - a.v) * ease(lin(sf, a.at, b.at));
  }
  return keys[keys.length - 1]?.v ?? 0;
};

const rng = (seed: number) => {
  let s = Math.floor(seed * 7919 + 13) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const N = 512;

const heightToNormal = (h: Float32Array, k: number) => {
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const l = h[y * N + ((x - 1 + N) % N)] ?? 0;
      const r = h[y * N + ((x + 1) % N)] ?? 0;
      const u = h[((y - 1 + N) % N) * N + x] ?? 0;
      const d = h[((y + 1) % N) * N + x] ?? 0;
      let nx = (l - r) * k;
      let ny = (d - u) * k;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * N + x) * 4;
      data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
};

const addLattice = (h: Float32Array, r: () => number, cell: number, amp: number) => {
  const g = N / cell;
  const v = new Float32Array(g * g);
  for (let i = 0; i < v.length; i++) v[i] = r();
  const at = (x: number, y: number) => v[(y % g) * g + (x % g)] ?? 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const fx = x / cell;
      const fy = y / cell;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = fx - x0;
      const ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const bot = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      h[y * N + x] = (h[y * N + x] ?? 0) + amp * (top + (bot - top) * sy - 0.5);
    }
  }
};

let printsTex: THREE.DataTexture | null = null;
let feltTex: THREE.DataTexture | null = null;

export const clayPrints = () => {
  if (printsTex) return printsTex;
  const r = rng(29);
  const h = new Float32Array(N * N);
  addLattice(h, r, 64, 2.2);
  addLattice(h, r, 16, 0.5);
  addLattice(h, r, 4, 0.22);
  addLattice(h, r, 2, 0.14);
  for (let k = 0; k < 18; k++) {
    const cx = r() * N;
    const cy = r() * N;
    const ang = r() * Math.PI;
    const rx = 24 + r() * 26;
    const ry = rx * (1.2 + r() * 0.35);
    const freq = 0.95 + r() * 0.3;
    const str = 0.25 + r() * 0.45;
    const phase = r() * 6;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const R = Math.ceil(ry);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const ux = dx * c + dy * s;
        const uy = -dx * s + dy * c;
        const e = Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2);
        if (e >= 1) continue;
        const m = (1 - e * e) ** 2;
        const d = Math.sqrt(ux * ux + (uy * 0.82) ** 2);
        const wav = Math.sin(d * freq + phase + Math.sin(ux * 0.07 + uy * 0.05) * 2.2);
        const px = (((Math.round(cx) + dx) % N) + N) % N;
        const py = (((Math.round(cy) + dy) % N) + N) % N;
        const i = py * N + px;
        h[i] = (h[i] ?? 0) + m * (wav * str * 0.55 - 1.1 * str);
      }
    }
  }
  const dist = new Float32Array(N * N).fill(99);
  const RAD = 7;
  for (let k = 0; k < 6; k++) {
    const p0 = [r() * N, r() * N];
    const p1 = [(p0[0] ?? 0) + (r() - 0.5) * 260, (p0[1] ?? 0) + (r() - 0.5) * 260];
    const p2 = [(p1[0] ?? 0) + (r() - 0.5) * 220, (p1[1] ?? 0) + (r() - 0.5) * 220];
    for (let t = 0; t <= 1; t += 1 / 220) {
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const cc = t * t;
      const px = a * (p0[0] ?? 0) + b * (p1[0] ?? 0) + cc * (p2[0] ?? 0);
      const py = a * (p0[1] ?? 0) + b * (p1[1] ?? 0) + cc * (p2[1] ?? 0);
      for (let dy = -RAD; dy <= RAD; dy++) {
        for (let dx = -RAD; dx <= RAD; dx++) {
          const qx = (((Math.round(px) + dx) % N) + N) % N;
          const qy = (((Math.round(py) + dy) % N) + N) % N;
          const d = Math.hypot(Math.round(px) + dx - px, Math.round(py) + dy - py);
          const i = qy * N + qx;
          if (d < (dist[i] ?? 99)) dist[i] = d;
        }
      }
    }
  }
  for (let i = 0; i < N * N; i++) {
    const d = dist[i] ?? 99;
    if (d >= RAD) continue;
    const u = d / RAD;
    h[i] = (h[i] ?? 0) + (u < 0.6 ? -1.1 * (1 - (u / 0.6) ** 2) : 0.45 * Math.sin(((u - 0.6) / 0.4) * Math.PI));
  }
  printsTex = heightToNormal(h, 0.55);
  return printsTex;
};

export const feltNormal = () => {
  if (feltTex) return feltTex;
  const r = rng(5);
  const h = new Float32Array(N * N);
  addLattice(h, r, 32, 1.2);
  addLattice(h, r, 8, 0.8);
  addLattice(h, r, 2, 1.0);
  feltTex = heightToNormal(h, 0.6);
  return feltTex;
};

const BOIL = { value: 0 };
export const setBoil = (f: number) => {
  BOIL.value = Math.floor(f / 2) % 6;
};

const NOISE = `
uniform float uBoilSeed;
uniform float uObj;
uniform float uLump;
uniform float uBoil;
uniform float uFreq;
vec4 clayPermute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 clayTis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float claySnoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod(i,289.0);
  vec4 p=clayPermute(clayPermute(clayPermute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=clayTis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float clayDisp(vec3 p){
  vec3 q=p*uFreq+vec3(uObj*1.7,uObj*2.3,uObj*0.9);
  float lump=claySnoise(q*0.55)*uLump+claySnoise(q*1.6)*uLump*0.35;
  float boil=claySnoise(p*uFreq*2.4+vec3(uBoilSeed*5.13,uBoilSeed*2.71+uObj,uBoilSeed*3.37))*uBoil;
  return lump+boil;
}
`;

const NORMAL_CHUNK = `
vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif
vec3 clayT1 = normalize(cross(objectNormal, abs(objectNormal.y) < 0.95 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
vec3 clayT2 = cross(objectNormal, clayT1);
float clayE = 0.01;
float clayD0 = clayDisp(position);
vec3 clayP0 = position + objectNormal * clayD0;
vec3 clayP1 = position + clayT1 * clayE + objectNormal * clayDisp(position + clayT1 * clayE);
vec3 clayP2 = position + clayT2 * clayE + objectNormal * clayDisp(position + clayT2 * clayE);
objectNormal = normalize(cross(clayP1 - clayP0, clayP2 - clayP0));
`;

const lighten = (hex: string, k: number) => new THREE.Color(hex).lerp(new THREE.Color("#FFFFFF"), k);

export type ClayOpts = { seed?: number; lump?: number; boil?: number; freq?: number; prints?: number; repeat?: number; rough?: number; glow?: number; felt?: boolean };

const matCache = new Map<string, THREE.MeshPhysicalMaterial>();

export const clayMat = (color: string, o: ClayOpts = {}) => {
  const { seed = 1, lump = 0.012, boil = 0.0045, freq = 4, prints = 0.7, repeat = 1, rough = 0.74, glow = 0.06, felt = false } = o;
  const key = `${color}|${seed}|${lump}|${boil}|${freq}|${prints}|${repeat}|${rough}|${glow}|${felt}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const base = felt ? feltNormal() : clayPrints();
  const nm = base.clone();
  const r = rng(seed + 3);
  nm.offset.set(r(), r());
  nm.repeat.set(repeat, repeat);
  nm.center.set(0.5, 0.5);
  nm.rotation = r() * Math.PI * 2;
  nm.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: rough,
    metalness: 0,
    specularIntensity: felt ? 0.05 : 0.26,
    sheen: felt ? 0.6 : 0.18,
    sheenRoughness: 0.8,
    sheenColor: lighten(color, 0.35),
    emissive: new THREE.Color(color),
    emissiveIntensity: glow,
    normalMap: nm,
    normalScale: new THREE.Vector2(prints, prints),
    envMapIntensity: 0.6,
  });
  m.diffuseRoughness = felt ? 1 : 0.85;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBoilSeed = BOIL;
    shader.uniforms.uObj = { value: seed * 1.37 };
    shader.uniforms.uLump = { value: lump };
    shader.uniforms.uBoil = { value: boil };
    shader.uniforms.uFreq = { value: freq };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${NOISE}`)
      .replace("#include <beginnormal_vertex>", NORMAL_CHUNK)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3( position ) + normal * clayD0;");
  };
  matCache.set(key, m);
  return m;
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry) => {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = make();
  geoCache.set(key, g);
  return g;
};

export const blobBox = (w: number, h: number, d: number, r = 0.05, density = 40) =>
  cached(`bb-${w}-${h}-${d}-${r}-${density}`, () => {
    const seg = (v: number) => Math.max(4, Math.round(v * density));
    const g = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d));
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const ix = w / 2 - rr;
    const iy = h / 2 - rr;
    const iz = d / 2 - rr;
    const pos = g.attributes.position as THREE.BufferAttribute;
    const nor = g.attributes.normal as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    const q = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      q.set(clamp(v.x, -ix, ix), clamp(v.y, -iy, iy), clamp(v.z, -iz, iz));
      const n = v.clone().sub(q);
      if (n.lengthSq() < 1e-12) n.fromBufferAttribute(nor, i);
      n.normalize();
      const p = q.clone().addScaledVector(n, rr);
      pos.setXYZ(i, p.x, p.y, p.z);
      nor.setXYZ(i, n.x, n.y, n.z);
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    return g;
  });

export const ball = (r: number, ws = 40, hs = 28) => cached(`sp-${r}-${ws}-${hs}`, () => new THREE.SphereGeometry(r, ws, hs));

export const rod = (rt: number, rb: number, h: number, seg = 28) => cached(`cy-${rt}-${rb}-${h}-${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, Math.max(4, Math.round(h * 30))));

export const sausage = (pts: V3[], radius: number, key: string) =>
  cached(`sa-${key}-${radius}`, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 48, radius, 14, false);
  });

export const arc = (r: number, tube: number, from: number, to: number) =>
  cached(`arc-${r}-${tube}-${from}-${to}`, () => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = from + ((to - from) * i) / 24;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, tube, 12, false);
  });

export const turned = (key: string, profile: [number, number][], seg = 48) =>
  cached(`la-${key}`, () => {
    const g = new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      seg,
    );
    g.computeVertexNormals();
    return g;
  });

export const heartGeo = (s: number) =>
  cached(`heart-${s}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.9 * s);
    sh.bezierCurveTo(-0.2 * s, -0.6 * s, -1 * s, -0.2 * s, -0.9 * s, 0.3 * s);
    sh.bezierCurveTo(-0.8 * s, 0.85 * s, -0.15 * s, 0.9 * s, 0, 0.45 * s);
    sh.bezierCurveTo(0.15 * s, 0.9 * s, 0.8 * s, 0.85 * s, 0.9 * s, 0.3 * s);
    sh.bezierCurveTo(1 * s, -0.2 * s, 0.2 * s, -0.6 * s, 0, -0.9 * s);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.2 * s, bevelEnabled: true, bevelThickness: 0.18 * s, bevelSize: 0.16 * s, bevelSegments: 6, curveSegments: 24 });
    g.translate(0, 0, -0.1 * s);
    return g;
  });

export const gable = (w: number, h: number, d: number) =>
  cached(`gable-${w}-${h}-${d}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, 0);
    sh.lineTo(w / 2, 0);
    sh.lineTo(0, h);
    sh.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 3 });
    g.translate(0, 0, -d / 2);
    return g;
  });

let blobTex: THREE.CanvasTexture | null = null;
const shadowTexture = () => {
  if (blobTex) return blobTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(30,18,10,0.85)");
  g.addColorStop(0.45, "rgba(30,18,10,0.45)");
  g.addColorStop(1, "rgba(30,18,10,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  blobTex = new THREE.CanvasTexture(c);
  return blobTex;
};

export const ContactShadow: React.FC<{ x: number; z: number; w: number; d?: number; opacity?: number; y?: number }> = ({ x, z, w, d, opacity = 0.55, y = 0.004 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false }), []);
  mat.opacity = opacity;
  return (
    <mesh position={[x, y, z]} rotation-x={-Math.PI / 2} material={mat} userData={{ noShadow: true }} renderOrder={1}>
      <planeGeometry args={[w, d ?? w * 0.7]} />
    </mesh>
  );
};

export const Squash: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => <group scale={squash(s)}>{children}</group>;

export const Placed: React.FC<{ seed: string; f: number; position?: V3; rotation?: V3; scale?: number | V3; amount?: number; children: React.ReactNode }> = ({ seed, f, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, amount = 1, children }) => {
  const dx = nudge(`${seed}x`, f, 0.0025 * amount);
  const dz = nudge(`${seed}z`, f, 0.0025 * amount);
  const dr = nudge(`${seed}r`, f, 0.004 * amount);
  return (
    <group position={[position[0] + dx, position[1], position[2] + dz]} rotation={[rotation[0], rotation[1] + dr, rotation[2] + dr * 0.5]} scale={scale}>
      {children}
    </group>
  );
};

const decalCache = new Map<string, THREE.CanvasTexture>();
export const useLetters = (text: string, ink: string, shade: string) => {
  const [ready, setReady] = useState(() => document.fonts.check("900 120px Poppins"));
  const [handle] = useState(() => (ready ? null : delayRender("clay letters")));
  useEffect(() => {
    if (ready) return;
    document.fonts.load("900 120px Poppins").then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [ready, handle]);
  return useMemo(() => {
    const key = `${text}|${ink}|${shade}|${ready}`;
    const hit = decalCache.get(key);
    if (hit) return hit;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 320;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("2D canvas is not available");
    let size = 220;
    ctx.font = `900 ${size}px Poppins`;
    while (ctx.measureText(text).width > 940 && size > 60) {
      size -= 8;
      ctx.font = `900 ${size}px Poppins`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.fillStyle = shade;
    ctx.strokeStyle = shade;
    ctx.lineWidth = 14;
    ctx.strokeText(text, 512, 172);
    ctx.fillText(text, 512, 172);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.strokeText(text, 512, 160);
    ctx.fillText(text, 512, 160);
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, 512, 156);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    decalCache.set(key, tex);
    return tex;
  }, [text, ink, shade, ready]);
};

export const Letters: React.FC<{ text: string; w: number; ink?: string; shade?: string; position?: V3; rotation?: V3 }> = ({ text, w, ink = CLAY.red, shade = "#7A1E1C", position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const tex = useLetters(text, ink, shade);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.85, metalness: 0, normalMap: clayPrints(), normalScale: new THREE.Vector2(0.5, 0.5), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [tex]);
  return (
    <mesh position={position} rotation={rotation} material={mat} userData={{ noShadow: true }}>
      <planeGeometry args={[w, w * 0.3125]} />
    </mesh>
  );
};

export type CamKey = { at: number; pos: V3; look: V3; fov?: number; dur?: number };

export const camAt = (f: number, keys: CamKey[]) => {
  const sf = pose(f, 2);
  const first = keys[0] ?? { at: 0, pos: [0, 2, 6] as V3, look: [0, 0.6, 0] as V3 };
  let cur = first;
  let prev = first;
  for (const k of keys) {
    if (sf >= k.at) {
      prev = cur;
      cur = k;
    }
  }
  const p = inOut(lin(sf, cur.at, cur.at + (cur.dur ?? 24)));
  return { pos: mix3(prev.pos, cur.pos, p), look: mix3(prev.look, cur.look, p), fov: (prev.fov ?? 30) + ((cur.fov ?? 30) - (prev.fov ?? 30)) * p };
};

const Rig: React.FC<{ f: number; cam: CamKey[]; exposure: number }> = ({ f, cam, exposure }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    pm.dispose();
  }, [gl, scene]);
  setBoil(f);
  const apply = () => {
    const c = camAt(f, cam);
    camera.fov = c.fov;
    camera.aspect = W / H;
    camera.near = 0.05;
    camera.far = 80;
    camera.position.set(...c.pos);
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
    gl.toneMappingExposure = exposure * (1 + nudge("exposure", f, 0.022));
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

const ShadowAll: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const off = Boolean(o.userData.noShadow);
      m.castShadow = !off;
      m.receiveShadow = !off;
    });
  });
  return null;
};

export const ClayStage: React.FC<{ f: number; cam: CamKey[]; warm?: number; exposure?: number; children: React.ReactNode }> = ({ f, cam, warm = 0, exposure = 1.0, children }) => {
  const key = new THREE.Color("#FFE2BC").lerp(new THREE.Color("#FFC58A"), warm);
  return (
    <ThreeCanvas width={W} height={H} dpr={1} gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: exposure }} shadows="percentage">
      <Rig f={f} cam={cam} exposure={exposure} />
      <ShadowAll />
      <hemisphereLight args={["#D6E6F4", "#8C735E", 0.85]} />
      <directionalLight
        position={[-3.2, 6.5, 5.5]}
        intensity={2.5 + warm * 0.4}
        color={key}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
      />
      <directionalLight position={[4, 2.2, 3.5]} intensity={0.55} color="#BFD3EE" />
      <pointLight position={[0, 0.5, 2.6]} intensity={0.9} distance={6} decay={1.6} color="#FFB98A" />
      {children}
    </ThreeCanvas>
  );
};

export const Floor: React.FC<{ color?: string }> = ({ color = CLAY.felt }) => (
  <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={clayMat(color, { felt: true, lump: 0, boil: 0, prints: 0.5, repeat: 10, rough: 0.95, glow: 0.02 })}>
    <planeGeometry args={[14, 14]} />
  </mesh>
);

export const Backdrop: React.FC<{ color?: string; z?: number }> = ({ color = CLAY.sky, z = -2 }) => {
  const g = useMemo(() => {
    const geo = new THREE.CylinderGeometry(1.2, 1.2, 14, 32, 1, true, Math.PI, Math.PI / 2);
    return geo;
  }, []);
  const m = clayMat(color, { lump: 0, boil: 0, prints: 0.35, repeat: 3, rough: 0.9, glow: 0.08, seed: 41 });
  return (
    <group>
      <mesh position={[0, 4.4, z]} material={m}>
        <planeGeometry args={[14, 8.8]} />
      </mesh>
      <mesh position={[0, 1.2, z + 1.2]} rotation={[0, 0, Math.PI / 2]} geometry={g} material={m} />
    </group>
  );
};

export const Hill: React.FC<{ position: V3; scale: V3; color?: string; seed?: number }> = ({ position, scale, color = CLAY.moss, seed = 3 }) => (
  <mesh position={position} scale={scale} geometry={ball(1, 48, 24)} material={clayMat(color, { seed, lump: 0.05, boil: 0.006, freq: 1.4, prints: 0.6, repeat: 2 })} />
);

export const Cloud: React.FC<{ position: V3; s?: number; seed?: number }> = ({ position, s = 1, seed = 7 }) => {
  const m = clayMat(CLAY.white, { seed, lump: 0.03, boil: 0.006, freq: 3, prints: 0.6 });
  return (
    <group position={position} scale={[s, s, s * 0.45]}>
      <mesh geometry={ball(0.26)} material={m} />
      <mesh geometry={ball(0.2)} material={m} position={[0.28, -0.05, 0]} />
      <mesh geometry={ball(0.18)} material={m} position={[-0.27, -0.06, 0.02]} />
      <mesh geometry={ball(0.15)} material={m} position={[0.12, 0.16, -0.02]} />
    </group>
  );
};

export const Sun: React.FC<{ position: V3; r?: number; color?: string; spin?: number }> = ({ position, r = 0.3, color = CLAY.mustard, spin = 0 }) => {
  const m = clayMat(color, { seed: 12, lump: 0.02, boil: 0.006, freq: 4, glow: 0.22 });
  return (
    <group position={position} rotation-z={spin}>
      <mesh geometry={ball(r, 48, 32)} scale={[1, 1, 0.42]} material={m} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return <mesh key={i} geometry={ball(r * 0.2, 20, 14)} scale={[0.55, 1.5, 0.5]} position={[Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38, 0]} rotation-z={a - Math.PI / 2} material={m} />;
      })}
    </group>
  );
};

export const Stone: React.FC<{ position: V3; r?: number; color?: string; seed?: number }> = ({ position, r = 0.13, color = CLAY.sand, seed = 2 }) => (
  <mesh position={position} scale={[1, 0.22, 0.8]} geometry={ball(r, 28, 16)} material={clayMat(color, { seed, lump: 0.02, boil: 0.004, freq: 6 })} />
);

export const Tuft: React.FC<{ position: V3; s?: number; color?: string; seed?: number }> = ({ position, s = 1, color = CLAY.moss, seed = 9 }) => {
  const m = clayMat(color, { seed, lump: 0.003, boil: 0.002, freq: 12 });
  return (
    <group position={position} scale={s}>
      {[-0.5, -0.2, 0.1, 0.4, 0.7].map((a, i) => (
        <mesh key={i} geometry={sausage([[0, 0, 0], [a * 0.06, 0.08, 0.01 * i], [a * 0.16, 0.15 + (i % 2) * 0.04, 0.02]], 0.016, `tuft${i}`)} position={[i * 0.025 - 0.05, 0, (i % 2) * 0.02]} material={m} />
      ))}
    </group>
  );
};

export type Face = "happy" | "sad" | "shock" | "calm";

export const Envelope: React.FC<{
  tone?: string;
  flap?: string;
  seal?: string;
  face?: Face;
  blink?: boolean;
  look?: [number, number];
  wave?: number;
  band?: number;
  legs?: boolean;
  arms?: boolean;
  cheeks?: boolean;
  seed?: number;
}> = ({ tone = CLAY.cream, flap = CLAY.flap, seal = CLAY.terracotta, face = "happy", blink = false, look = [0, 0], wave = 0, band = 0, legs = true, arms = true, cheeks = true, seed = 1 }) => {
  const body = clayMat(tone, { seed, lump: 0.01, boil: 0.004, freq: 5 });
  const flapM = clayMat(flap, { seed: seed + 1, lump: 0.004, boil: 0.003, freq: 8 });
  const sealM = clayMat(seal, { seed: seed + 2, lump: 0.006, boil: 0.003, freq: 9 });
  const white = clayMat(CLAY.white, { seed: seed + 3, lump: 0.003, boil: 0.002, freq: 12, prints: 0.3 });
  const ink = clayMat(CLAY.ink, { seed: seed + 4, lump: 0.002, boil: 0.002, freq: 14, prints: 0.3 });
  const pink = clayMat(CLAY.pink, { seed: seed + 5, lump: 0.003, boil: 0.002, freq: 12 });
  const boot = clayMat(CLAY.terracotta, { seed: seed + 6, lump: 0.006, boil: 0.003, freq: 8 });
  const bandM = clayMat(CLAY.red, { seed: seed + 7, lump: 0.006, boil: 0.003, freq: 8 });
  const lift = legs ? 0.08 : 0;
  const cy = lift + 0.22;
  const eyeY = face === "shock" ? 0.11 : 0.1;
  const eyeS: V3 = blink ? [1, 0.18, 0.45] : face === "shock" ? [1.15, 1.3, 0.45] : [1, 1.1, 0.45];
  const mouth = face === "sad" ? Math.PI : 0;
  return (
    <group>
      {legs ? (
        <>
          <mesh geometry={blobBox(0.12, 0.1, 0.13, 0.045, 60)} material={boot} position={[-0.13, 0.05, 0.01]} />
          <mesh geometry={blobBox(0.12, 0.1, 0.13, 0.045, 60)} material={boot} position={[0.13, 0.05, 0.01]} />
        </>
      ) : null}
      <group position={[0, cy, 0]}>
        <mesh geometry={blobBox(0.62, 0.44, 0.2, 0.075, 50)} material={body} />
        <mesh geometry={sausage([[-0.27, 0.19, 0.1], [-0.13, 0.08, 0.108], [0, -0.01, 0.11]], 0.016, "flapL")} material={flapM} />
        <mesh geometry={sausage([[0.27, 0.19, 0.1], [0.13, 0.08, 0.108], [0, -0.01, 0.11]], 0.016, "flapR")} material={flapM} />
        <mesh geometry={ball(0.055, 24, 16)} scale={[1, 0.95, 0.42]} position={[0, -0.03, 0.112]} material={sealM} />
        <>
            {[-1, 1].map((sx) => (
              <group key={sx} position={[sx * 0.085, eyeY, 0.1]}>
                <mesh geometry={ball(0.048, 24, 16)} scale={eyeS} material={white} />
                {blink ? null : <mesh geometry={ball(0.024, 18, 12)} scale={[1, 1.1, 0.5]} position={[look[0] * 0.016, look[1] * 0.016 - 0.004, 0.02]} material={ink} />}
              </group>
            ))}
            {cheeks ? [-1, 1].map((sx) => <mesh key={sx} geometry={ball(0.034, 18, 12)} scale={[1.2, 0.8, 0.35]} position={[sx * 0.2, -0.05, 0.1]} material={pink} />) : null}
            {face === "shock" ? (
              <mesh geometry={ball(0.03, 18, 12)} scale={[1, 1.3, 0.5]} position={[0, -0.12, 0.105]} material={ink} />
            ) : (
              <mesh geometry={arc(0.036, 0.009, Math.PI * 1.15, Math.PI * 1.85)} position={[0, face === "sad" ? -0.15 : -0.09, 0.108]} rotation-z={mouth} material={ink} />
            )}
        </>
        {band > 0 ? <mesh geometry={blobBox(0.66, 0.07, 0.24, 0.03, 60)} position={[0, 0.17, 0]} scale={[band, band, band]} material={bandM} /> : null}
        {arms ? (
          <>
            <group position={[-0.31, -0.02, 0]} rotation-z={-0.5}>
              <mesh geometry={sausage([[0, 0, 0], [-0.07, -0.03, 0.01], [-0.12, -0.08, 0.02]], 0.026, "armL")} material={body} />
            </group>
            <group position={[0.31, -0.02, 0]} rotation-z={0.5 + wave}>
              <mesh geometry={sausage([[0, 0, 0], [0.07, -0.03, 0.01], [0.12, -0.08, 0.02]], 0.026, "armR")} material={body} />
            </group>
          </>
        ) : null}
      </group>
    </group>
  );
};

export const House: React.FC<{ w?: number; h?: number; d?: number; wall?: string; roof?: string; door?: string; seed?: number; windows?: boolean; children?: React.ReactNode }> = ({ w = 0.9, h = 0.8, d = 0.7, wall = CLAY.terracotta, roof = CLAY.plum, door = CLAY.plum, seed = 20, windows = true, children }) => {
  const wallM = clayMat(wall, { seed, lump: 0.018, boil: 0.005, freq: 3 });
  const roofM = clayMat(roof, { seed: seed + 1, lump: 0.016, boil: 0.005, freq: 3.5 });
  const doorM = clayMat(door, { seed: seed + 2, lump: 0.008, boil: 0.003, freq: 6 });
  const frameM = clayMat(CLAY.cream, { seed: seed + 3, lump: 0.005, boil: 0.003, freq: 8 });
  const pitch = 0.62;
  const half = w / 2 + 0.08;
  const slab = half / Math.cos(pitch);
  return (
    <group>
      <mesh geometry={blobBox(w, h, d, 0.06, 30)} material={wallM} position={[0, h / 2, 0]} />
      <mesh geometry={blobBox(slab, 0.09, d + 0.16, 0.035, 30)} material={roofM} position={[-half / 2 + 0.02, h + Math.tan(pitch) * half * 0.5 - 0.02, 0]} rotation-z={pitch} />
      <mesh geometry={blobBox(slab, 0.09, d + 0.16, 0.035, 30)} material={roofM} position={[half / 2 - 0.02, h + Math.tan(pitch) * half * 0.5 - 0.02, 0]} rotation-z={-pitch} />
      <mesh geometry={gable(w - 0.02, Math.tan(pitch) * (w / 2 - 0.01), d - 0.04)} material={wallM} position={[0, h - 0.01, 0]} />
      <mesh geometry={blobBox(w * 0.28, h * 0.5, 0.05, 0.04, 50)} material={doorM} position={[0, h * 0.25, d / 2 + 0.005]} />
      <mesh geometry={ball(0.018, 12, 10)} material={frameM} position={[w * 0.08, h * 0.24, d / 2 + 0.035]} />
      {windows
        ? [-1, 1].map((sx) => (
            <group key={sx} position={[sx * w * 0.3, h * 0.66, d / 2 + 0.01]}>
              <mesh geometry={blobBox(w * 0.22, w * 0.22, 0.05, 0.03, 50)} material={frameM} />
              <mesh geometry={blobBox(w * 0.15, w * 0.15, 0.05, 0.02, 50)} material={clayMat("#4A3B48", { seed: seed + 9, lump: 0.003, boil: 0.002 })} position={[0, 0, 0.012]} />
            </group>
          ))
        : null}
      {children}
    </group>
  );
};

export const Flag: React.FC<{ color?: string; s?: number; sway?: number }> = ({ color = CLAY.red, s = 1, sway = 0 }) => (
  <group scale={s}>
    <mesh geometry={rod(0.012, 0.014, 0.34, 10)} position={[0, 0.17, 0]} material={clayMat(CLAY.ink, { seed: 61, lump: 0.002, boil: 0.002 })} />
    <mesh geometry={blobBox(0.16, 0.1, 0.025, 0.012, 60)} position={[0.08, 0.28, 0]} rotation-y={sway} material={clayMat(color, { seed: 62, lump: 0.004, boil: 0.003, freq: 10 })} />
  </group>
);

export const Bin: React.FC<{ color?: string; lid?: number; lift?: number; label?: string; seed?: number; children?: React.ReactNode }> = ({ color = CLAY.plum, lid = 0, lift = 0, label = "SPAM", seed = 30, children }) => {
  const m = clayMat(color, { seed, lump: 0.012, boil: 0.004, freq: 4 });
  const rim = clayMat(color, { seed: seed + 1, lump: 0.006, boil: 0.003, freq: 6 });
  const plate = clayMat(CLAY.cream, { seed: seed + 2, lump: 0.006, boil: 0.003, freq: 6 });
  const geo = turned(`bin-${seed}`, [
    [0.0, 0.0],
    [0.29, 0.0],
    [0.31, 0.04],
    [0.35, 0.6],
    [0.37, 0.63],
    [0.35, 0.65],
    [0.32, 0.62],
    [0.28, 0.08],
    [0.0, 0.08],
  ]);
  return (
    <group>
      <mesh geometry={geo} material={m} />
      <mesh geometry={arc(0.355, 0.025, 0, Math.PI * 2)} rotation-x={Math.PI / 2} position={[0, 0.635, 0]} material={rim} />
      <group position={[0, 0.3, 0.335]} rotation-x={-0.065}>
        <mesh geometry={blobBox(0.46, 0.2, 0.04, 0.03, 60)} material={plate} />
        <Letters text={label} w={0.42} position={[0, -0.004, 0.026]} />
      </group>
      {lift < 3 ? (
        <group position={[0, 0.65 + lift, -0.36]} rotation-x={-lid}>
          <mesh geometry={rod(0.385, 0.39, 0.05, 40)} position={[0, 0, 0.36]} material={rim} />
          <mesh geometry={ball(0.06, 20, 14)} scale={[1.4, 0.7, 1]} position={[0, 0.045, 0.36]} material={rim} />
        </group>
      ) : null}
      {children}
    </group>
  );
};

export const Crate: React.FC<{ color?: string; label?: string; seed?: number; flag?: number; children?: React.ReactNode }> = ({ color = CLAY.teal, label = "INBOX", seed = 50, flag = 0, children }) => {
  const m = clayMat(color, { seed, lump: 0.012, boil: 0.004, freq: 4 });
  const inner = clayMat("#1F5F57", { seed: seed + 1, lump: 0.006, boil: 0.003, freq: 5 });
  const plate = clayMat(CLAY.cream, { seed: seed + 2, lump: 0.006, boil: 0.003, freq: 6 });
  const W0 = 0.78;
  const D0 = 0.62;
  const H0 = 0.56;
  const t = 0.07;
  return (
    <group>
      <mesh geometry={blobBox(W0, 0.08, D0, 0.03, 30)} position={[0, 0.04, 0]} material={inner} />
      <mesh geometry={blobBox(W0, H0, t, 0.03, 30)} position={[0, H0 / 2, D0 / 2 - t / 2]} material={m} />
      <mesh geometry={blobBox(W0, H0, t, 0.03, 30)} position={[0, H0 / 2, -D0 / 2 + t / 2]} material={m} />
      <mesh geometry={blobBox(t, H0, D0, 0.03, 30)} position={[W0 / 2 - t / 2, H0 / 2, 0]} material={m} />
      <mesh geometry={blobBox(t, H0, D0, 0.03, 30)} position={[-W0 / 2 + t / 2, H0 / 2, 0]} material={m} />
      <group position={[0, 0.28, D0 / 2 + 0.02]}>
        <mesh geometry={blobBox(0.56, 0.2, 0.04, 0.03, 60)} material={plate} />
        <Letters text={label} w={0.5} ink={CLAY.teal} shade="#164842" position={[0, -0.004, 0.026]} />
      </group>
      <group position={[W0 / 2 + 0.02, 0.3, 0]} rotation-z={-(1 - flag) * 1.4}>
        <mesh geometry={blobBox(0.035, 0.34, 0.035, 0.015, 60)} position={[0, 0.17, 0]} material={clayMat(CLAY.ink, { seed: seed + 3, lump: 0.002, boil: 0.002 })} />
        <mesh geometry={blobBox(0.035, 0.12, 0.15, 0.02, 60)} position={[0, 0.29, 0.07]} material={clayMat(CLAY.red, { seed: seed + 4, lump: 0.004, boil: 0.003, freq: 8 })} />
      </group>
      {children}
    </group>
  );
};

export const Gauge: React.FC<{ needle: number; seed?: number }> = ({ needle, seed = 70 }) => {
  const post = clayMat(CLAY.ink, { seed, lump: 0.004, boil: 0.003 });
  const face = clayMat(CLAY.cream, { seed: seed + 1, lump: 0.008, boil: 0.003, freq: 5 });
  const zones = [
    { c: CLAY.green, a: Math.PI * 0.62, b: Math.PI * 0.98 },
    { c: CLAY.mustard, a: Math.PI * 0.38, b: Math.PI * 0.6 },
    { c: CLAY.red, a: Math.PI * 0.02, b: Math.PI * 0.36 },
  ];
  const ang = Math.PI * (0.92 - needle * 0.84);
  return (
    <group>
      <mesh geometry={rod(0.025, 0.03, 0.5, 14)} position={[0, 0.25, 0]} material={post} />
      <group position={[0, 0.58, 0.02]}>
        <mesh geometry={rod(0.3, 0.3, 0.05, 40)} rotation-x={Math.PI / 2} scale={[1, 1, 1]} material={face} />
        {zones.map((z, i) => (
          <mesh key={i} geometry={arc(0.22, 0.03, z.a, z.b)} position={[0, -0.04, 0.035]} material={clayMat(z.c, { seed: seed + 3 + i, lump: 0.004, boil: 0.003, freq: 8 })} />
        ))}
        <group position={[0, -0.04, 0.06]} rotation-z={ang - Math.PI / 2}>
          <mesh geometry={blobBox(0.03, 0.22, 0.025, 0.012, 60)} position={[0, 0.1, 0]} material={post} />
        </group>
        <mesh geometry={ball(0.035, 16, 12)} scale={[1, 1, 0.6]} position={[0, -0.04, 0.07]} material={clayMat(CLAY.terracotta, { seed: seed + 9, lump: 0.003 })} />
      </group>
    </group>
  );
};

export const Heart: React.FC<{ s?: number; color?: string; seed?: number }> = ({ s = 0.1, color = CLAY.red, seed = 80 }) => (
  <mesh geometry={heartGeo(1)} scale={[s, s, s]} material={clayMat(color, { seed, lump: 0.08, boil: 0.03, freq: 1.5 })} />
);

const BOIL_FILTERS = [0, 1, 2, 3];

export const ClayFilters: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {BOIL_FILTERS.map((k) => (
      <filter key={k} id={`clay-boil-${k}`} x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={k * 7 + 3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
    <filter id="clay-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
      <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.16  0 0 0 0.9 -0.3" />
    </filter>
  </svg>
);

export type CaptionItem = { at: number; text: string; color?: string };

export const ClayCaption: React.FC<{ f: number; items: CaptionItem[]; outAt?: number; top?: number; plate?: string }> = ({ f, items, outAt, top = 280, plate = CLAY.cream }) => {
  const sf = pose(f);
  const live = [...items].reverse().find((i) => sf >= i.at);
  if (!live || (outAt !== undefined && sf >= outAt)) return null;
  const s = pop(f, live.at, 10);
  const out = outAt === undefined ? 0 : clamp((sf - (outAt - 8)) / 8);
  const k = Math.floor(f / 2) % 4;
  const shade = new THREE.Color(plate).multiplyScalar(0.72).getStyle();
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          padding: "22px 44px 26px",
          borderRadius: "48px 40px 54px 38px / 42px 52px 40px 50px",
          background: `radial-gradient(ellipse at 35% 25%, ${new THREE.Color(plate).lerp(new THREE.Color("#FFFFFF"), 0.25).getStyle()} 0%, ${plate} 55%, ${shade} 100%)`,
          boxShadow: `0 6px 0 ${shade}, 0 22px 30px rgba(50,30,20,0.35)`,
          transform: `rotate(${nudge("cap-r", f, 0.4) - 1}deg) scale(${(1 / Math.sqrt(Math.max(0.1, s))) * (1 - out)}, ${s * (1 - out)})`,
          transformOrigin: "50% 100%",
          filter: `url(#clay-boil-${k})`,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 76,
          lineHeight: 1.02,
          letterSpacing: "-0.01em",
          textAlign: "center",
          color: live.color ?? CLAY.ink,
          textShadow: `0 4px 0 rgba(0,0,0,0.22), 0 -2px 0 rgba(255,255,255,0.35)`,
          whiteSpace: "pre-line",
          maxWidth: 900,
        }}
      >
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, borderRadius: "inherit", opacity: 0.55, mixBlendMode: "multiply" }}>
          <rect width="100%" height="100%" filter="url(#clay-grain)" />
        </svg>
        <span style={{ position: "relative" }}>{live.text}</span>
      </div>
    </div>
  );
};

export const Miniature: React.FC<{ top?: number; bottom?: number; blur?: number }> = ({ top = 22, bottom = 14, blur = 5 }) => (
  <>
    <AbsoluteFill style={{ backdropFilter: `blur(${blur}px)`, WebkitMaskImage: `linear-gradient(180deg, #000 0%, transparent ${top}%)`, maskImage: `linear-gradient(180deg, #000 0%, transparent ${top}%)` }} />
    <AbsoluteFill style={{ backdropFilter: `blur(${blur}px)`, WebkitMaskImage: `linear-gradient(0deg, #000 0%, transparent ${bottom}%)`, maskImage: `linear-gradient(0deg, #000 0%, transparent ${bottom}%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 52%, rgba(0,0,0,0) 55%, rgba(40,22,10,0.38) 100%)" }} />
  </>
);

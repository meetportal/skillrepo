import * as THREE from "three";
import { LAND_BITS, LAND_H, LAND_W } from "./land-mask";

export type LL = [number, number];

const DEG = Math.PI / 180;

export const ll = (lat: number, lon: number, r = 1) => {
  const a = lat * DEG;
  const b = lon * DEG;
  return new THREE.Vector3(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r);
};

let bits: Uint8Array | null = null;

const landBits = () => {
  if (bits) return bits;
  const raw = atob(LAND_BITS);
  bits = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bits[i] = raw.charCodeAt(i);
  return bits;
};

export const isLand = (lat: number, lon: number) => {
  const x = Math.min(LAND_W - 1, Math.max(0, Math.floor(((lon + 180) / 360) * LAND_W)));
  const y = Math.min(LAND_H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * LAND_H)));
  const i = y * LAND_W + x;
  return ((landBits()[i >> 3] ?? 0) >> (7 - (i & 7))) & 1;
};

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const landDots = (step: number) => {
  const pos: number[] = [];
  const shade: number[] = [];
  for (let lat = -58; lat <= 84; lat += step) {
    const lonStep = step / Math.max(0.2, Math.cos(lat * DEG));
    for (let lon = -180; lon < 180; lon += lonStep) {
      if (!isLand(lat, lon)) continue;
      const v = ll(lat, lon, 1.002);
      pos.push(v.x, v.y, v.z);
      shade.push(hash(lat, lon));
    }
  }
  return { pos: new Float32Array(pos), shade: new Float32Array(shade) };
};

export const slerpLL = (a: LL, b: LL, t: number) => {
  const va = ll(a[0], a[1]);
  const vb = ll(b[0], b[1]);
  const angle = va.angleTo(vb);
  if (angle < 1e-5) return va;
  const s = Math.sin(angle);
  return va.multiplyScalar(Math.sin((1 - t) * angle) / s).add(vb.multiplyScalar(Math.sin(t * angle) / s));
};

export const arcCurve = (a: LL, b: LL, lift = 0.55) => {
  const angle = ll(a[0], a[1]).angleTo(ll(b[0], b[1]));
  const h = 0.04 + angle * lift * 0.32;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    pts.push(slerpLL(a, b, t).multiplyScalar(1.004 + Math.sin(Math.PI * t) * h));
  }
  return new THREE.CatmullRomCurve3(pts);
};

export const tangentFrame = (lat: number, lon: number) => {
  const n = ll(lat, lon).normalize();
  const east = new THREE.Vector3(Math.cos(lon * DEG), 0, -Math.sin(lon * DEG)).normalize();
  const north = new THREE.Vector3().crossVectors(n, east).normalize();
  return { n, east, north };
};

export const quatFacing = (lat: number, lon: number) => {
  const { n, east, north } = tangentFrame(lat, lon);
  const m = new THREE.Matrix4().makeBasis(east, north, n);
  return new THREE.Quaternion().setFromRotationMatrix(m);
};

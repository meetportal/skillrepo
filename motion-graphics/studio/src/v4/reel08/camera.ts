import * as THREE from "three";
import { ll } from "./geo";
import { S, END_AT, t } from "./timing";

export type Key = { f: number; cam: [number, number, number]; look: [number, number, number]; shift: number; fov: number; roll?: number };

export const CUTS = [t(20), t(31)];

export const KEYS: Key[] = [
  { f: -30, cam: [22, -30, 8.6], look: [0, 0, 0], shift: 300, fov: 30 },
  { f: 0, cam: [24, -36, 7.4], look: [0, 0, 0], shift: 300, fov: 30 },
  { f: S.never - 6, cam: [30, -46, 5.2], look: [0, 0, 0], shift: 330, fov: 30 },
  { f: S.one - 4, cam: [36, -42, 4.3], look: [0, 0, 0], shift: 300, fov: 30 },
  { f: S.one + 26, cam: [25, -86, 1.52], look: [47, -63, 0.95], shift: 0, fov: 40, roll: 0.06 },
  { f: t(19) - 4, cam: [26, -88, 1.46], look: [48, -64, 0.95], shift: 0, fov: 40, roll: 0.03 },
  { f: t(20) - 1, cam: [26, -89, 1.44], look: [48, -65, 0.95], shift: 0, fov: 40, roll: 0.02 },
  { f: t(20), cam: [18, -34, 5.0], look: [0, 0, 0], shift: 250, fov: 32 },
  { f: t(28) - 8, cam: [16, -12, 5.4], look: [0, 0, 0], shift: 260, fov: 32 },
  { f: t(28) + 16, cam: [44, 2, 2.6], look: [44, 6, 0.2], shift: 220, fov: 32, roll: -0.04 },
  { f: t(31) - 1, cam: [46, 6, 2.45], look: [46, 8, 0.2], shift: 220, fov: 32, roll: -0.05 },
  { f: t(31), cam: [18, -70, 2.15], look: [40.7, -74, 0.85], shift: 390, fov: 32, roll: 0.05 },
  { f: t(36) - 8, cam: [20, -80, 2.0], look: [40.7, -74, 0.85], shift: 390, fov: 32, roll: -0.04 },
  { f: t(36) + 6, cam: [8, -26, 3.4], look: [12, -20, 0.4], shift: 220, fov: 36 },
  { f: t(36) + 22, cam: [-20, 14, 1.6], look: [36, 20, 0.9], shift: 0, fov: 42, roll: 0.05 },
  { f: t(44) - 8, cam: [-18, 18, 1.58], look: [37, 23, 0.9], shift: 0, fov: 42, roll: 0.03 },
  { f: t(44) + 14, cam: [20, -12, 5.6], look: [0, 0, 0], shift: 200, fov: 32 },
  { f: END_AT - 6, cam: [20, 0, 9], look: [0, 0, 0], shift: 60, fov: 32 },
  { f: END_AT + 6, cam: [20, 8, 40], look: [0, 0, 0], shift: 0, fov: 32 },
  { f: END_AT + 60, cam: [20, 14, 46], look: [0, 0, 0], shift: 0, fov: 32 },
];

const slope = (a: Key, b: Key, pick: (k: Key) => number) => (pick(b) - pick(a)) / Math.max(1e-6, b.f - a.f);

const tangent = (i: number, pick: (k: Key) => number) => {
  const n = KEYS.length;
  if (i <= 0 || i >= n - 1) return 0;
  const a = slope(KEYS[i - 1] as Key, KEYS[i] as Key, pick);
  const b = slope(KEYS[i] as Key, KEYS[i + 1] as Key, pick);
  if (a * b <= 0) return 0;
  return (2 * a * b) / (a + b);
};

const lerpKey = (f: number, pick: (k: Key) => number) => {
  const n = KEYS.length;
  if (f <= (KEYS[0] as Key).f) return pick(KEYS[0] as Key);
  if (f >= (KEYS[n - 1] as Key).f) return pick(KEYS[n - 1] as Key);
  let i = 0;
  while (i < n - 2 && (KEYS[i + 1] as Key).f <= f) i++;
  const k1 = KEYS[i] as Key;
  const k2 = KEYS[i + 1] as Key;
  const span = k2.f - k1.f;
  const u = (f - k1.f) / span;
  const m1 = tangent(i, pick) * span;
  const m2 = tangent(i + 1, pick) * span;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pick(k1) + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * pick(k2) + (u3 - u2) * m2;
};

export type CamState = { pos: THREE.Vector3; look: THREE.Vector3; shift: number; fov: number; roll: number };

export const camAt = (f: number): CamState => {
  const c = [0, 1, 2].map((j) => lerpKey(f, (k) => k.cam[j] as number));
  const l = [0, 1, 2].map((j) => lerpKey(f, (k) => k.look[j] as number));
  const drift = Math.sin(f * 0.045) * 0.25 + Math.sin(f * 0.021 + 1.3) * 0.35;
  return {
    pos: ll((c[0] as number) + drift * 0.6, (c[1] as number) + drift, c[2] as number),
    look: ll(l[0] as number, l[1] as number, l[2] as number),
    shift: lerpKey(f, (k) => k.shift),
    fov: lerpKey(f, (k) => k.fov),
    roll: lerpKey(f, (k) => k.roll ?? 0),
  };
};

export const W = 1080;
export const H = 1920;

export const applyCam = (camera: THREE.PerspectiveCamera, s: CamState) => {
  camera.fov = s.fov;
  camera.aspect = W / H;
  camera.near = 0.01;
  camera.far = 400;
  camera.position.copy(s.pos);
  const fwd = s.look.clone().sub(s.pos).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(fwd, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  up.applyAxisAngle(fwd, s.roll);
  camera.up.copy(up);
  camera.lookAt(s.look);
  camera.setViewOffset(W, H, 0, -s.shift, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};

const probe = new THREE.PerspectiveCamera();

export const project = (f: number, v: THREE.Vector3) => {
  const s = camAt(f);
  applyCam(probe, s);
  const p = v.clone().project(probe);
  const toCam = s.pos.clone().sub(v);
  const facing = v.clone().normalize().dot(toCam.normalize());
  return { x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H, facing, behind: p.z > 1 };
};

export const camSpeed = (f: number) => {
  const a = camAt(f);
  const b = camAt(f + 1);
  return a.pos.distanceTo(b.pos) / Math.max(0.5, a.pos.length() - 1) + a.look.distanceTo(b.look) * 0.5;
};

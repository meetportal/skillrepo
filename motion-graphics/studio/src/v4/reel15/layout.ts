import * as THREE from "three";
import { clamp, expoIn, expoOut, inOut, mix } from "../../v3/motion";
import { CLOSE_AT, CLOSE_STEP, CLUNK_AT, END_AT, GAP_AT, OPEN } from "./timing";

export const W = 1080;
export const H = 1920;
export const FOOT = { w: 2.4, d: 1.7 };
export const LAYER_H = [0.16, 0.3, 0.16, 0.16, 0.22];
export const WALL = 0.08;
export const HOUSE_H = WALL + LAYER_H[0]! + LAYER_H[1]! + LAYER_H[2]! + LAYER_H[3]!;
export const GAP = [0.92, 0.64, 0.64, 0.64, 0.72];
export const NAMED = [GAP_AT[0]! + 14, GAP_AT[1]! + 14, GAP_AT[2]! + 14, GAP_AT[3]! + 14];

const backOut = (x: number) => {
  const c = 1.3;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

const closeAt = (k: number) => CLOSE_AT + (k === 4 ? 4 : 3 - k) * CLOSE_STEP;

export const shut = (f: number, k: number) => (k === 4 ? inOut(clamp((f - closeAt(k)) / 8)) : expoIn(clamp((f - closeAt(k)) / 7)));

export const gapOpen = (f: number, k: number) => {
  let open = backOut(clamp((f - (k === 4 ? GAP_AT[3]! : GAP_AT[k]!)) / 16));
  if (k === 4) open = f < OPEN ? 0 : Math.max(0.5 * expoOut(clamp((f - OPEN) / 14)), open);
  return open * (1 - shut(f, k));
};

export const layerBase = (f: number, k: number) => {
  let y = WALL;
  for (let j = 0; j < Math.min(k, 4); j++) y += LAYER_H[j]!;
  for (let j = 0; j <= Math.min(k, 3); j++) y += GAP[j]! * gapOpen(f, j);
  if (k === 4) y += GAP[4]! * gapOpen(f, 4);
  return y;
};

export const stackTop = (f: number) => layerBase(f, 4) + LAYER_H[4]!;

export const spin = (f: number) => (1 - expoOut(clamp((f + 12) / 60))) * 1.5 + Math.sin(f * 0.012) * 0.04;

const bell = (f: number, at: number) => expoOut(clamp((f - at + 4) / 14)) * (1 - inOut(clamp((f - at - 34) / 22)));

export const focus = (f: number) => {
  let w = 0;
  let k = -1;
  NAMED.forEach((at, i) => {
    const b = bell(f, at);
    if (b > w) {
      w = b;
      k = i;
    }
  });
  return { w, k };
};

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number; shiftX: number };

export const camAt = (f: number): Cam => {
  const top = stackTop(f);
  const held = f > NAMED[3]! + 40 && f < CLOSE_AT + 12 ? Math.max(top, 2.8) : top;
  const fc = focus(f);
  const layerY = fc.k >= 0 ? layerBase(f, fc.k) + LAYER_H[fc.k]! * 0.5 : top * 0.5;
  const baseY = mix(0.5, top * 0.5, clamp((top - 1.1) / 2.4)) + 0.28 * clamp((top - 1.1) / 3.2);
  const ty = mix(baseY, layerY + 0.35, fc.w * 0.2) + 0.32;
  const intro = expoOut(clamp((f + 10) / 70));
  const outro = inOut(clamp((f - (END_AT - 24)) / 30));
  const settle = inOut(clamp((f - CLUNK_AT + 4) / 40));
  const dist = (12.6 + held * 2.1) * mix(1.12, 1, intro) * (1 - 0.12 * fc.w) * (1 - 0.12 * settle) * (1 + 0.05 * outro);
  const orbit = inOut(clamp((f - OPEN) / (CLOSE_AT - OPEN)));
  const yaw = mix(-0.95, -0.15, orbit) - 0.22 * settle + Math.sin(f * 0.01) * 0.03;
  const pitch = mix(0.36, 0.3, clamp((top - 1) / 3)) + 0.05 * fc.w;
  const target = new THREE.Vector3(0, ty, 0);
  const pos = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(target);
  return { pos, target, fov: 26, shiftX: 0 };
};

export const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  camera.fov = c.fov;
  camera.aspect = W / H;
  camera.near = 0.1;
  camera.far = 200;
  camera.position.copy(c.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.target);
  camera.setViewOffset(W, H, c.shiftX, 0, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};

const probe = new THREE.PerspectiveCamera();

export const project = (f: number, v: THREE.Vector3) => {
  applyCam(probe, camAt(f));
  const p = v.clone().project(probe);
  return { x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
};

export const corner = (f: number, k: number, side: "left" | "right", up = 0.5) => {
  const a = spin(f);
  const x = side === "left" ? -FOOT.w / 2 : FOOT.w / 2;
  const z = FOOT.d / 2;
  const v = new THREE.Vector3(x * Math.cos(a) + z * Math.sin(a), layerBase(f, k) + LAYER_H[k]! * up, -x * Math.sin(a) + z * Math.cos(a));
  return project(f, v);
};

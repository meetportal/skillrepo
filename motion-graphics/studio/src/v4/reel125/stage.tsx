import { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { Cam, Marble, Sheet, V3 } from "../kits/marble-pro";
import { outerWall, radiusAt } from "../kits/marble-shape";
import {
  APRON_FRAG, BACK_FRAG, BALL_FRAG, BALL_VERT, BLUR_FRAG, COPY_FRAG, DUST_FRAG, DUST_VERT, ENV_FRAG, FINAL_FRAG, HAZE_FRAG, HAZE_VERT, JAR_FRAG, MESH_VERT, METAL_FRAG, PAPER_FRAG, PASS_VERT, SCREEN_VERT, SIGN_FRAG, TOP_FRAG,
} from "./shaders";
import { EDGE_Z, JAR_X, LAB_JAR, LID, TRAY } from "./shape";

const W = 1080;
const H = 1920;
const BALLS = 512;
const ROWS = 6;
const ATLAS = 4096;

export type Side = { key: V3; mood: V3; lid: number };
export type Beam = { n: V3; d: number; width: number; power: number; half: number; at: V3; u: V3; v: V3 };
export type Lab = {
  cam: Cam;
  sides: [Side, Side];
  fill: number;
  dawn: number;
  marbles: Marble[];
  labels: [Sheet, Sheet];
  beam?: Beam;
  slit: number;
  screen: { sheet: Sheet; power: number; glow: V3 };
  tray: { sheet: Sheet; power: number };
  pilot: number;
  engrave?: { sheet: Sheet; at: [number, number, number, number]; heads: V3; rows: [number, number] };
};

export const MACHINE = { x: 1.88, y: [3.5, 5.86], face: -0.6 } as const;
export const SCREEN = { w: 3.56, h: 2.14, y: 4.7 } as const;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
};

const noiseTexture = () => {
  const n = 512;
  const data = new Uint8Array(n * n * 4);
  for (let ch = 0; ch < 4; ch++) {
    const octaves = [8, 16, 32, 64, 128].map((size, o) => ({ size, amp: 0.55 ** o, g: Float32Array.from({ length: size * size }, (_, i) => random(`lab${ch}-${o}-${i}`)) }));
    const out = new Float32Array(n * n);
    let lo = 9;
    let hi = -9;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let v = 0;
        for (const { size, amp, g } of octaves) {
          const fx = (x / n) * size;
          const fy = (y / n) * size;
          const ix = Math.floor(fx);
          const iy = Math.floor(fy);
          const sx = (fx - ix) ** 2 * (3 - 2 * (fx - ix));
          const sy = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
          const at = (i: number, j: number) => g[((iy + j) % size) * size + ((ix + i) % size)]!;
          v += amp * mix(mix(at(0, 0), at(1, 0), sx), mix(at(0, 1), at(1, 1), sx), sy);
        }
        out[y * n + x] = v;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    for (let i = 0; i < n * n; i++) data[i * 4 + ch] = Math.round(((out[i]! - lo) / (hi - lo)) * 255);
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

const halton = (i: number, b: number) => {
  let f = 1;
  let r = 0;
  for (let n = i; n > 0; n = Math.floor(n / b)) {
    f /= b;
    r += f * (n % b);
  }
  return r;
};

const labelGeometry = () => {
  const half = 1.0;
  const [from, to] = [1.32, 2.18];
  const p = new THREE.PlaneGeometry(1, 1, 64, 4);
  const pos = p.getAttribute("position");
  const nor = p.getAttribute("normal");
  for (let k = 0; k < pos.count; k++) {
    const a = pos.getX(k) * 2 * half;
    const y = from + (pos.getY(k) + 0.5) * (to - from);
    const r = radiusAt(LAB_JAR, y) + 0.007;
    pos.setXYZ(k, Math.sin(a) * r, y, Math.cos(a) * r);
    nor.setXYZ(k, Math.sin(a), 0, Math.cos(a));
  }
  return p;
};

type U = Record<string, THREE.IUniform>;
type Mesh = THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;
const HALF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;
const MIPS = { ...HALF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter } as const;
const LIGHT: V3 = [-0.3, 1, -0.24];

class Stage {
  private gl: THREE.WebGLRenderer;
  private shared: U;
  private balls = new Float32Array(BALLS * ROWS * 4);
  private ballTex = new THREE.DataTexture(this.balls, BALLS, ROWS, THREE.RGBAFormat, THREE.FloatType);
  private atlas = canvasOf(ATLAS, ATLAS / 2);
  private atlasTex = new THREE.CanvasTexture(this.atlas.c);
  private rects = new Map<string, [number, number, number, number]>();
  private sheets = new Map<string, { key: string; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture }>();
  private quad = new THREE.PlaneGeometry(2, 2);
  private camera = new THREE.Camera();
  private hdr = new THREE.WebGLRenderTarget(W, H, { ...HALF, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
  private copy = new THREE.WebGLRenderTarget(W, H, MIPS);
  private under = new THREE.WebGLRenderTarget(W / 2, H / 2, { ...MIPS, depthBuffer: true, depthTexture: new THREE.DepthTexture(W / 2, H / 2, THREE.FloatType) });
  private underCopy = new THREE.WebGLRenderTarget(W / 2, H / 2, MIPS);
  private sum = new THREE.WebGLRenderTarget(W, H, { ...HALF, type: THREE.FloatType });
  private envMap = new THREE.WebGLRenderTarget(1024, 512, { ...MIPS, wrapS: THREE.RepeatWrapping });
  private half = [0, 1].map(() => new THREE.WebGLRenderTarget(360, 640, HALF));
  private wide = [0, 1].map(() => new THREE.WebGLRenderTarget(120, 213, HALF));
  private pass: Record<"env" | "copy" | "add" | "blur" | "final", Mesh>;
  private back: THREE.Mesh;
  private marbles: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private dust: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private pool = new Map<string, Mesh>();

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.gl.debug.onShaderError = (g, _p, vs, fs) => {
      throw new Error(`${g.getShaderInfoLog(vs) ?? ""} ${g.getShaderInfoLog(fs) ?? ""}`);
    };
    this.gl.setPixelRatio(1);
    this.gl.setSize(W, H, false);
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.autoClear = false;
    this.gl.sortObjects = false;
    Object.assign(this.atlasTex, { colorSpace: THREE.NoColorSpace, flipY: false, premultiplyAlpha: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const v = (x: unknown) => ({ value: x });
    const v3 = () => v(new THREE.Vector3());
    this.shared = {
      uEye: v3(), uSun: v3(), uSunCol: v3(), uFill: v3(), uSky: v3(), uRoom: v3(), uLampAt: v3(), uLampCol: v3(), uKeyL: v3(), uKeyR: v3(), uMoodL: v3(), uMoodR: v3(), uGlowCol: v3(), uPilotCol: v3(), uLens: v3(), uHome: v3(),
      uLaserN: v(new THREE.Vector4()), uLaser: v(new THREE.Vector4()), uDawn: v(0), uT: v(0), uSeed: v(0), uBasis: v(new THREE.Matrix3()), uVP: v(new THREE.Matrix4()),
      uBalls: v(this.ballTex), uNoise: v(noiseTexture()), uEnv: v(this.envMap.texture), uAtlas: v(this.atlasTex), uCount: v(0), uDust: v(0), uFocus: v(5),
      uJars: v([-JAR_X, JAR_X].map((x) => new THREE.Vector4(x, 0, 0, LAB_JAR.r))),
      uJarB: v([0, 1].map(() => new THREE.Vector4(LAB_JAR.neck, LAB_JAR.h, LAB_JAR.shoulder, LAB_JAR.collar))),
      uCopy: v(this.copy.texture), uMirror: v(this.under.texture),
    };
    const full = (frag: string, uniforms: U, extra: Partial<THREE.ShaderMaterialParameters> = {}) => {
      const m = new THREE.Mesh(this.quad, new THREE.RawShaderMaterial({ vertexShader: PASS_VERT.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, ...extra }));
      m.frustumCulled = false;
      return m as Mesh;
    };
    this.pass = {
      env: full(ENV_FRAG, { ...this.shared, uEnv: v(null) }),
      copy: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }),
      add: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true }),
      blur: full(BLUR_FRAG, { uSrc: v(null), uDir: v(new THREE.Vector2()), uSize: v(new THREE.Vector2()), uCut: v(0) }),
      final: full(FINAL_FRAG, { uSrc: v(null), uB1: v(null), uB2: v(null), uExpo: v(1), uBloom: v(1) }),
    };
    this.back = new THREE.Mesh(this.quad, this.material(SCREEN_VERT, BACK_FRAG, {}, { depthWrite: false }));
    this.back.frustumCulled = false;
    const instanced = (n: number, material: THREE.RawShaderMaterial) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute("position", this.quad.getAttribute("position"));
      g.setIndex(this.quad.getIndex());
      g.instanceCount = n;
      const m = new THREE.Mesh(g, material);
      m.frustumCulled = false;
      return m;
    };
    this.marbles = instanced(0, this.material(BALL_VERT, BALL_FRAG));
    this.dust = instanced(70, this.material(DUST_VERT, DUST_FRAG, {}, this.glowing()));
  }

  private glowing(): Partial<THREE.ShaderMaterialParameters> {
    return { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
  }

  private material(vert: string, frag: string, own: U = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    return new THREE.RawShaderMaterial({ vertexShader: vert.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms: { ...this.shared, ...own }, side: THREE.DoubleSide, ...extra });
  }

  private sheet(slot: string, s: Sheet) {
    let hit = this.sheets.get(slot);
    if (!hit) {
      const { c, ctx } = canvasOf(s.w, s.h);
      const tex = new THREE.CanvasTexture(c);
      Object.assign(tex, { colorSpace: THREE.NoColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 16, premultiplyAlpha: false });
      hit = { key: "", ctx, tex };
      this.sheets.set(slot, hit);
    }
    if (hit.key !== s.key) {
      hit.key = s.key;
      hit.ctx.save();
      hit.ctx.clearRect(0, 0, s.w, s.h);
      s.draw(hit.ctx, s.w, s.h);
      hit.ctx.restore();
      hit.tex.needsUpdate = true;
    }
    return hit.tex;
  }

  private rect(s: Sheet) {
    const hit = this.rects.get(s.key);
    if (hit) return hit;
    const i = this.rects.size;
    const x = (i % 2) * (ATLAS / 2) + 8;
    const y = Math.floor(i / 2) * 1024 + 8;
    const { ctx } = this.atlas;
    ctx.save();
    ctx.translate(x, y);
    s.draw(ctx, s.w, s.h);
    ctx.restore();
    this.atlasTex.needsUpdate = true;
    const made: [number, number, number, number] = [x / ATLAS, y / (ATLAS / 2), s.w / ATLAS, s.h / (ATLAS / 2)];
    this.rects.set(s.key, made);
    return made;
  }

  private mesh(key: string, geometry: () => THREE.BufferGeometry, vert: string, frag: string, own: () => U = () => ({}), extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    let m = this.pool.get(key);
    if (!m) {
      m = new THREE.Mesh(geometry(), this.material(vert, frag, own(), extra));
      m.frustumCulled = false;
      this.pool.set(key, m);
    }
    return m;
  }

  private metal(key: string, geometry: () => THREE.BufferGeometry, o: { at: V3; tone?: V3; rough?: number; glow?: V3; disc?: boolean; roll?: number }) {
    const m = this.mesh(key, geometry, MESH_VERT, METAL_FRAG, () => ({ uTone: { value: new THREE.Vector4() }, uGlow: { value: new THREE.Vector4() }, uDisc: { value: 0 } }));
    m.position.set(...o.at);
    m.rotation.z = o.roll ?? 0;
    const u = m.material.uniforms;
    u.uTone!.value.set(...(o.tone ?? [0.42, 0.44, 0.47]), o.rough ?? 3.2);
    u.uGlow!.value.set(...(o.glow ?? [0, 0, 0]), 0);
    u.uDisc!.value = o.disc ? 1 : 0;
    return m;
  }

  private loadBalls(list: Marble[]) {
    const kinds = { eye: 0, swirl: 1, clear: 2, slip: 3 };
    const put = (i: number, r: number, v: number[]) => this.balls.set(v, (r * BALLS + i) * 4);
    list.forEach((m, i) => {
      put(i, 0, [...m.at, m.r]);
      put(i, 1, m.q);
      put(i, 2, [...m.style.glass, kinds[m.style.kind]]);
      put(i, 3, [...m.style.core, m.style.body]);
      put(i, 4, [...m.style.accent, m.seed ?? 0.5]);
      const [x, y, w, h] = m.label ? this.rect(m.label.sheet) : [0, 0, 0, 0];
      put(i, 5, [x, y, w, m.label ? Math.round(m.label.arc * 100) + h : 0]);
    });
    this.ballTex.needsUpdate = true;
    this.shared.uCount!.value = list.length;
    this.marbles.geometry.instanceCount = list.length;
  }

  private aim(c: Cam, i: number, n: number, flip: boolean) {
    const [sy, cy, sp, cp] = [Math.sin(c.yaw), Math.cos(c.yaw), Math.sin(c.pitch), Math.cos(c.pitch)];
    const right = new THREE.Vector3(cy, 0, -sy);
    const back = new THREE.Vector3(sy * cp, -sp, cy * cp);
    const up = new THREE.Vector3().crossVectors(back, right);
    const jx = halton(i + 1, 2) - 0.5;
    const jy = halton(i + 1, 3) - 0.5;
    const a = i * 2.39996 + 0.4;
    const rad = Math.sqrt((i + 0.5) / n) * c.blur;
    const lx = Math.cos(a) * rad;
    const ly = Math.sin(a) * rad;
    const at = new THREE.Vector3(...c.eye).addScaledVector(right, lx).addScaledVector(up, ly);
    const cx = c.cx + (lx * c.f) / c.focus + jx * 1.15;
    const py = c.cy - (ly * c.f) / c.focus + jy * 1.15;
    this.shared.uFocus!.value = c.focus;
    (this.shared.uHome!.value as THREE.Vector3).set(...c.eye);
    const near = 0.05;
    const far = 60;
    const x = right.clone().multiplyScalar((2 * c.f) / W).addScaledVector(back, -((2 * cx) / W - 1));
    const y = up.clone().multiplyScalar((2 * c.f) / H).addScaledVector(back, -(1 - (2 * py) / H));
    const z = back.clone().multiplyScalar(-(far + near) / (far - near));
    const w = back.clone().multiplyScalar(-1);
    const m = flip ? -1 : 1;
    const row = (v: THREE.Vector3, extra = 0): [number, number, number, number] => [v.x, v.y * m, v.z, -v.dot(at) + extra];
    (this.shared.uVP!.value as THREE.Matrix4).set(...row(x), ...row(y), ...row(z, (-2 * far * near) / (far - near)), ...row(w));
    (this.shared.uEye!.value as THREE.Vector3).set(at.x, at.y * m, at.z);
    (this.shared.uLens!.value as THREE.Vector3).set(c.f, cx, py);
    (this.shared.uBasis!.value as THREE.Matrix3).set(right.x, up.x, back.x, right.y, up.y, back.y, right.z, up.z, back.z);
  }

  private light(s: Lab, i: number, t: number) {
    const set = (k: string, v: V3) => (this.shared[k]!.value as THREE.Vector3).set(...v);
    const l = Math.hypot(...LIGHT);
    const a = i * 2.1;
    const wob = 0.010;
    const f = s.fill;
    set("uSun", [LIGHT[0] / l + Math.cos(a) * wob, LIGHT[1] / l, LIGHT[2] / l + Math.sin(a) * wob]);
    set("uSunCol", [5.4, 5.3, 5.0]);
    set("uFill", [0.66 * f, 0.68 * f, 0.70 * f]);
    set("uSky", [0.10 * f + 0.10 * s.dawn, 0.11 * f + 0.06 * s.dawn, 0.12 * f + 0.05 * s.dawn]);
    set("uRoom", [0.004, 0.0042, 0.005]);
    set("uKeyL", s.sides[0].key);
    set("uKeyR", s.sides[1].key);
    set("uMoodL", s.sides[0].mood);
    set("uMoodR", s.sides[1].mood);
    set("uGlowCol", s.screen.glow);
    set("uPilotCol", [0.3, 9, 2.6].map((c) => c * Math.max(0, s.pilot)) as V3);
    set("uLampAt", [(TRAY.x[0] + TRAY.x[1]) / 2, TRAY.y[1] + 0.12, TRAY.z[1] + 0.35]);
    set("uLampCol", [2.6 * s.tray.power, 0.08 * s.tray.power, 0.04 * s.tray.power]);
    const b = s.beam;
    this.shared.uLaserN!.value.set(...(b?.n ?? [1, 0, 0]), 0);
    this.shared.uLaser!.value.set(b?.d ?? 0, b?.width ?? 1, b?.power ?? 0, b?.half ?? 0);
    this.shared.uDawn!.value = s.dawn;
    this.shared.uT!.value = t;
    this.shared.uSeed!.value = (((i * 7) % 16) + 0.5) / 16;
    this.shared.uDust!.value = 0.5 + s.dawn * 0.7;
  }

  private draw1(m: THREE.Object3D, target: THREE.WebGLRenderTarget | null) {
    this.gl.setRenderTarget(target);
    this.gl.render(m as THREE.Scene, this.camera);
  }

  private rig(g: THREE.Group, s: Lab) {
    const box = (w: number, h: number, d: number) => () => new THREE.BoxGeometry(w, h, d);
    const { x, y, face } = MACHINE;
    g.add(this.metal("machine", box(x * 2, y[1] - y[0], 0.34), { at: [0, (y[0] + y[1]) / 2, face - 0.17], tone: [0.20, 0.21, 0.225], rough: 4 }));
    [-1, 1].forEach((k) => g.add(this.metal(`post${k}`, () => new THREE.CylinderGeometry(0.05, 0.05, 9, 32), { at: [k * 1.99, 4.5, -0.78], tone: [0.55, 0.57, 0.6], rough: 1.6 })));
    [-1, 1].forEach((k) => g.add(this.metal(`foot${k}`, () => new THREE.CylinderGeometry(0.15, 0.17, 0.09, 40), { at: [k * 1.99, 0.045, -0.78], tone: [0.4, 0.41, 0.43], rough: 2 })));
    g.add(this.metal("slit", box(3.3, 0.045, 0.05), { at: [0, y[0] + 0.055, face + 0.01], tone: [0.05, 0.05, 0.05], glow: [7 * s.slit, 0.16 * s.slit, 0.1 * s.slit] }));
    const m = this.mesh("screen", () => new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), MESH_VERT, SIGN_FRAG, () => ({ uSheet: { value: null }, uKind: { value: new THREE.Vector4() } }));
    m.position.set(0, SCREEN.y, face + 0.006);
    m.material.uniforms.uSheet!.value = this.sheet("screen", s.screen.sheet);
    m.material.uniforms.uKind!.value.set(s.screen.power, 0, 0, 0);
    g.add(m);
    s.sides.forEach((side, i) => {
      const k = i ? 1 : -1;
      const reach = LAB_JAR.neck + 0.09;
      const hinge: V3 = [k * (JAR_X + reach), LAB_JAR.h + 0.02, 0];
      const turned = -k * side.lid;
      const on = (inward: number, lift: number): V3 => {
        const dx = -k * inward;
        return [hinge[0] + dx * Math.cos(turned) - lift * Math.sin(turned), hinge[1] + dx * Math.sin(turned) + lift * Math.cos(turned), 0];
      };
      const R = LAB_JAR.neck + 0.075;
      const plate = () => new THREE.LatheGeometry([[0, 0], [R - 0.02, 0], [R, 0.015], [R, LID - 0.02], [R - 0.02, LID], [R * 0.72, LID], [R * 0.68, LID - 0.02], [0, LID - 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 96);
      g.add(this.metal(`lid${i}`, plate, { at: on(reach, 0.012), tone: [0.62, 0.64, 0.67], rough: 2.2, disc: true, roll: turned }));
      g.add(this.metal(`seal${i}`, () => new THREE.CylinderGeometry(R - 0.09, R - 0.09, 0.035, 64), { at: on(reach, -0.004), tone: [0.30, 0.13, 0.02], rough: 4.5, roll: turned }));
      g.add(this.metal(`hinge${i}`, () => new THREE.CylinderGeometry(0.045, 0.045, 0.34, 24).rotateX(Math.PI / 2), { at: hinge, tone: [0.6, 0.62, 0.65], rough: 1.4 }));
      g.add(this.metal(`clasp${i}`, box(0.05, 0.3, 0.2), { at: [hinge[0] - k * 0.03, hinge[1] - 0.15, 0], tone: [0.5, 0.52, 0.55], rough: 2 }));
    });
  }

  private solids(s: Lab, flip: boolean) {
    const g = new THREE.Group();
    if (!flip) g.add(this.back);
    this.rig(g, s);
    if (!flip) {
      const top = this.mesh("top", () => new THREE.PlaneGeometry(16, EDGE_Z + 1.9).rotateX(-Math.PI / 2), MESH_VERT, TOP_FRAG, () => ({ uEdge: { value: EDGE_Z } }));
      top.position.set(0, 0, (EDGE_Z - 1.9) / 2);
      g.add(top);
      const apron = this.mesh("apron", () => new THREE.PlaneGeometry(16, 5), MESH_VERT, APRON_FRAG, () => ({ uSheet: { value: null }, uPlate: { value: new THREE.Vector4() }, uCut: { value: new THREE.Vector4() }, uRows: { value: new THREE.Vector4() } }));
      apron.position.set(0, -2.5, EDGE_Z);
      const u = apron.material.uniforms;
      const e = s.engrave;
      u.uCut!.value.set(...(e?.heads ?? [0, 0, 0]), e ? 1 : 0);
      if (e) {
        u.uSheet!.value = this.sheet("engrave", e.sheet);
        u.uPlate!.value.set(...e.at);
        u.uRows!.value.set(...e.rows, 0, 0);
      }
      g.add(apron);
      const { x, y, z, wall } = TRAY;
      const [w, h, d] = [x[1] - x[0], y[1] - y[0], z[1] - z[0]];
      const [cx, cy, cz] = [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2];
      const part = (key: string, size: V3, at: V3) => g.add(this.metal(`tray-${key}`, () => new THREE.BoxGeometry(...size), { at, tone: [0.34, 0.35, 0.37], rough: 2.8 }));
      part("floor", [w, wall, d], [cx, y[0] + wall / 2, cz]);
      part("back", [w, h, wall], [cx, cy, z[0] + wall / 2]);
      part("front", [w, h, wall], [cx, cy, z[1] - wall / 2]);
      part("left", [wall, h, d], [x[0] + wall / 2, cy, cz]);
      part("right", [wall, h, d], [x[1] - wall / 2, cy, cz]);
      const sign = this.mesh("sign", () => new THREE.PlaneGeometry(w - 0.1, h - 0.1), MESH_VERT, SIGN_FRAG, () => ({ uSheet: { value: null }, uKind: { value: new THREE.Vector4() } }));
      sign.position.set(cx, cy, z[1] + 0.004);
      sign.material.uniforms.uSheet!.value = this.sheet("sign", s.tray.sheet);
      sign.material.uniforms.uKind!.value.set(0.004 + s.tray.power * 1.3, 0.02, 0, 0);
      g.add(sign);
      if (s.pilot >= 0) {
      g.add(this.metal("ring", () => new THREE.CylinderGeometry(0.105, 0.115, 0.05, 48).rotateX(Math.PI / 2), { at: [JAR_X, -0.15, EDGE_Z + 0.025], tone: [0.7, 0.72, 0.74], rough: 1.5 }));
      g.add(this.metal("pilot", () => new THREE.SphereGeometry(0.075, 40, 24), { at: [JAR_X, -0.15, EDGE_Z + 0.045], tone: [0.03, 0.10, 0.05], rough: 0.8, glow: [0.25 * s.pilot, 6.5 * s.pilot, 1.9 * s.pilot] }));
      }
    }
    [0, 1].forEach((i) => g.add(this.jar(i, true)));
    g.add(this.marbles);
    return g;
  }

  private jar(i: number, back: boolean) {
    const m = this.mesh(`jar${back ? "B" : "F"}${i}`, () => new THREE.LatheGeometry(outerWall(LAB_JAR).map(([r, y]) => new THREE.Vector2(r, y)), 128), MESH_VERT, JAR_FRAG, () => ({
      uAt: { value: new THREE.Vector4(i ? JAR_X : -JAR_X, 0, 0, LAB_JAR.r) },
      uForm: { value: new THREE.Vector4(LAB_JAR.h, LAB_JAR.wall, LAB_JAR.base, 0) },
      uTint: { value: new THREE.Vector3(0.78, 0.87, 0.88) },
      uBack: { value: back ? 1 : 0 },
    }), back ? { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {});
    m.position.set(i ? JAR_X : -JAR_X, 0, 0);
    return m;
  }

  private glass(s: Lab, flip: boolean) {
    const g = new THREE.Group();
    [0, 1].forEach((i) => g.add(this.jar(i, false)));
    s.labels.forEach((sheet, i) => {
      const m = this.mesh(`label${i}`, labelGeometry, MESH_VERT, PAPER_FRAG, () => ({ uSheet: { value: null } }));
      m.material.uniforms.uSheet!.value = this.sheet(`label${i}`, sheet);
      m.position.set(i ? JAR_X : -JAR_X, 0, 0);
      g.add(m);
    });
    if (s.beam && s.beam.power > 0) {
      const m = this.mesh("haze", () => new THREE.PlaneGeometry(2, 2), HAZE_VERT, HAZE_FRAG, () => ({ uC: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uV: { value: new THREE.Vector3() }, uThin: { value: 0.035 } }), this.glowing());
      const u = m.material.uniforms;
      u.uC!.value.set(...s.beam.at);
      u.uU!.value.set(...s.beam.u);
      u.uV!.value.set(...s.beam.v);
      g.add(m);
    }
    if (!flip) g.add(this.dust);
    return g;
  }

  private run(p: keyof Stage["pass"], target: THREE.WebGLRenderTarget | null, set: Record<string, unknown>) {
    const m = this.pass[p];
    Object.entries(set).forEach(([k, v]) => {
      m.material.uniforms[k]!.value = v;
    });
    this.draw1(m, target);
  }

  private view(s: Lab, i: number, n: number, flip: boolean) {
    const target = flip ? this.under : this.hdr;
    const copy = flip ? this.underCopy : this.copy;
    this.loadBalls(flip ? s.marbles.filter((m) => m.at[1] > 0) : s.marbles);
    this.aim(s.cam, i, n, flip);
    this.gl.setRenderTarget(target);
    this.gl.clear();
    this.draw1(this.solids(s, flip), target);
    this.run("copy", copy, { uSrc: target.texture });
    this.shared.uCopy!.value = copy.texture;
    this.draw1(this.glass(s, flip), target);
  }

  draw(sceneAt: (f: number) => Lab, frame: number, samples: number, shutter: number) {
    const gl = this.gl;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(this.sum);
    gl.clear();
    for (let i = 0; i < samples; i++) {
      const at = Math.max(0, frame + ((i + 0.5) / samples - 0.5) * shutter);
      const s = sceneAt(at);
      this.light(s, i, at / 30);
      if (i === 0) this.run("env", this.envMap, {});
      if (i % 4 === 0) this.view(s, i, samples, true);
      this.view(s, i, samples, false);
      this.run("add", this.sum, { uSrc: this.hdr.texture, uK: 1 / samples });
      gl.getContext().flush();
    }
    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, dx: number, dy: number, cut: number) => this.run("blur", dst, { uSrc: src.texture, uDir: new THREE.Vector2(dx, dy), uSize: new THREE.Vector2(dst.width, dst.height), uCut: cut });
    blur(this.sum, this.half[0]!, 1 / 540, 0, 1.2);
    blur(this.half[0]!, this.half[1]!, 0, 1 / 960, 0);
    blur(this.half[1]!, this.wide[0]!, 1 / 120, 0, 0);
    blur(this.wide[0]!, this.wide[1]!, 0, 1 / 213, 0);
    this.run("final", null, { uSrc: this.sum.texture, uB1: this.half[1]!.texture, uB2: this.wide[1]!.texture, uExpo: 1.05, uBloom: 0.9 });
    const g = gl.getContext();
    g.finish();
    const err = g.getError();
    if (err) throw new Error(`webgl error ${err}`);
  }
}

export const LabStage: React.FC<{ f: number; scene: (f: number) => Lab; samples?: number; shutter?: number }> = ({ f, scene, samples = 16, shutter = 0.5 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    stage.current ??= new Stage(ref.current);
    stage.current.draw(scene, f, samples, shutter);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
};


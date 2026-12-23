import { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { Cam, Jar, Light, LoosePaper, Marble, Quat, Sheet, V3 } from "../kits/marble-pro";
import { type JarShape, outerWall, radiusAt } from "../kits/marble-shape";
import { leafTexture } from "./painting";
import {
  BACK_FRAG, BALL_FRAG, BALL_VERT, BLUR_FRAG, COPY_FRAG, DUST_FRAG, DUST_VERT, ENV_FRAG, FINAL_FRAG, GROUND_FRAG, JAR_FRAG, MESH_VERT, PAPER_FRAG, PASS_VERT, PROP_FRAG, PUFF_FRAG, PUFF_VERT,
  SCREEN_VERT, SEEDS, SHARD_FRAG, SHARD_VERT, STONE_FRAG, STONE_VERT, WALL_FRAG,
} from "./shaders";

const W = 1080;
const H = 1920;
const BALLS = 512;
const ROWS = 6;
const CRUMBS = 260;
const PIECES = SEEDS + CRUMBS;
const ATLAS = 4096;
const GRID = [34, 30] as const;
const PUFFS = 8;
const CLOTH = { layers: 4, thick: 0.085 };

const MATERIALS = { stone: 0, wood: 1, iron: 2, chalk: 3, cloth: 4, brick: 5, plate: 6 } as const;
export type Prop = { kind: keyof typeof MATERIALS; at: V3; size: V3; q?: Quat; tone?: V3; seed?: number; sheet?: Sheet; glow?: number; shut?: number; inside?: boolean };
export type Ring = { at: [number, number]; r: number; sweep?: number; wear?: number };
export type Puff = { at: V3; age: number; size: number; strength: number; drift?: [number, number] };
export type Sign = { sheet: Sheet; at: [number, number]; size: [number, number]; worn?: number };
export type Yard = {
  cam: Cam;
  light: Light;
  shade: V3;
  haze?: [number, number, number, number];
  jars: Jar[];
  marbles: Marble[];
  floor?: number;
  bare?: boolean;
  rings?: Ring[];
  line?: { from: [number, number]; to: [number, number]; drawn: number };
  hand?: { sheet: Sheet; at: [number, number]; size: number; amount: number };
  blobs?: [number, number, number, number][];
  wall: number;
  sign?: Sign;
  arch?: { x: number; half: number; height: number };
  props?: Prop[];
  cloth?: { at: V3; yaw: number; dent: number };
  papers?: LoosePaper[];
  puffs?: Puff[];
  dust?: number;
  bloom?: number;
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const turn = (axis: V3, angle: number): Quat => {
  const l = Math.hypot(...axis) || 1;
  const s = Math.sin(angle / 2) / l;
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};

const clothLayer = (i: number, dent: number) => {
  const wide = 1.72 - i * 0.05;
  const deep = 1.24 - i * 0.05;
  const g = new THREE.BoxGeometry(wide, CLOTH.thick, deep, 90, 8, 64);
  const pos = g.getAttribute("position");
  const half = CLOTH.thick / 2;
  const wave = (x: number, z: number, k: string) => Math.sin(x * 2.3 + random(`${k}a${i}`) * 6) * 0.5 + Math.sin(z * 3.1 + x * 1.3 + random(`${k}b${i}`) * 6) * 0.5;
  for (let v = 0; v < pos.count; v++) {
    let [x, y, z] = [pos.getX(v), pos.getY(v), pos.getZ(v)];
    const ex = Math.max(0, Math.abs(x) - wide / 2 + half);
    const ez = Math.max(0, Math.abs(z) - deep / 2 + half);
    const e = Math.min(1, Math.hypot(ex, ez) / half);
    const arch = Math.sqrt(Math.max(0, 1 - e * e));
    y *= mix(0.12, 1, arch);
    const k = 1 - Math.min(1, Math.hypot(x, z) / 0.62);
    const press = k * k * (3 - 2 * k) * dent * (0.4 + 0.2 * i);
    const loft = 0.016 * wave(x, z, "y") + 0.020 * Math.max(0, Math.abs(x) - 0.4);
    pos.setXYZ(v, x + 0.024 * wave(z, y, "x"), y + loft - press, z + 0.030 * wave(x, y, "z"));
  }
  g.computeVertexNormals();
  return g;
};

const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d", { willReadFrequently: false })! };
};

const noiseTexture = () => {
  const n = 512;
  const data = new Uint8Array(n * n * 4);
  const grid = (size: number, seed: string) => Float32Array.from({ length: size * size }, (_, i) => random(`${seed}${i}`));
  for (let ch = 0; ch < 4; ch++) {
    const octaves = [8, 16, 32, 64, 128].map((size, o) => ({ size, amp: 0.55 ** o, g: grid(size, `n${ch}-${o}-`) }));
    const total = octaves.reduce((m, o) => m + o.amp, 0);
    let lo = 1;
    let hi = 0;
    const out = new Float32Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let v = 0;
        for (const { size, amp, g } of octaves) {
          const fx = (x / n) * size;
          const fy = (y / n) * size;
          const ix = Math.floor(fx);
          const iy = Math.floor(fy);
          const ux = fx - ix;
          const uy = fy - iy;
          const sx = ux * ux * (3 - 2 * ux);
          const sy = uy * uy * (3 - 2 * uy);
          const at = (i: number, j: number) => g[((iy + j) % size) * size + ((ix + i) % size)]!;
          v += amp * mix(mix(at(0, 0), at(1, 0), sx), mix(at(0, 1), at(1, 1), sx), sy);
        }
        v /= total;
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
const crackSeeds = (shape: JarShape, at: [number, number]) => {
  const out: [number, number][] = [];
  const cx = at[0] * shape.r;
  const spokes = 11;
  [0.1, 0.24, 0.44, 0.72, 1.1, 1.62].forEach((ring, k) => {
    for (let i = 0; i < spokes; i++) {
      const a = ((i + (random(`spoke${i}`) - 0.5) * 0.5 + (random(`sj${k}-${i}`) - 0.5) * 0.24) / spokes) * Math.PI * 2;
      const d = ring * shape.r * (0.82 + 0.36 * random(`sd${k}-${i}`));
      const y = at[1] + Math.sin(a) * d;
      if (y > 0.02 && y < shape.h - 0.02) out.push([cx + Math.cos(a) * d, y]);
    }
  });
  for (let i = 0; out.length < SEEDS; i++) {
    const p: [number, number] = [(random(`sx${i}`) * 2 - 1) * Math.PI * shape.r, random(`sy${i}`) * shape.h];
    if (Math.hypot(p[0] - cx, p[1] - at[1]) > 1.15 * shape.r) out.push(p);
  }
  return out;
};

type P2 = [number, number];
const clipCell = (poly: P2[], a: P2, b: P2): P2[] => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0];
  const ny = b[1] - a[1];
  const side = (p: P2) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P2[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    const sp = side(p);
    const sq = side(q);
    if (sp <= 0) out.push(p);
    if (sp < 0 !== sq < 0 && sp !== sq) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
};

type Shard = { pivot: V3; vel: V3; axis: V3; rate: number; stays: boolean };

const shatter = (shape: JarShape, at: [number, number]) => {
  const seeds = crackSeeds(shape, at);
  const pos: number[] = [];
  const nor: number[] = [];
  const ids: number[] = [];
  const edges: number[] = [];
  const shards: Shard[] = [];
  const edge = Math.PI * shape.r;
  const on = (p: P2, inset: number): V3 => {
    const a = p[0] / shape.r;
    const r = radiusAt(shape, p[1]) - inset;
    return [Math.sin(a) * r, p[1], Math.cos(a) * r];
  };
  seeds.forEach((s, i) => {
    let poly: P2[] = [[-edge, 0], [edge, 0], [edge, shape.h], [-edge, shape.h]];
    seeds.forEach((o, j) => {
      if (i !== j && poly.length) poly = clipCell(poly, s, o);
    });
    if (poly.length < 3) return;
    const id = shards.length;
    const c: P2 = [poly.reduce((m, p) => m + p[0], 0) / poly.length, poly.reduce((m, p) => m + p[1], 0) / poly.length];
    const pivot = on(c, shape.wall / 2);
    const fine = poly.flatMap((p, k) => {
      const q = poly[(k + 1) % poly.length]!;
      return [0, 1, 2].map((t) => [p[0] + ((q[0] - p[0]) * t) / 3, p[1] + ((q[1] - p[1]) * t) / 3] as P2);
    });
    const tri = (a: V3, b: V3, d: V3, isEdge: number) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      const l = Math.hypot(...n) || 1;
      for (const p of [a, b, d]) {
        pos.push(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]);
        nor.push(n[0]! / l, n[1]! / l, n[2]! / l);
        ids.push(id);
        edges.push(isEdge);
      }
    };
    const skin = shape.wall * 0.55;
    for (const inset of [0, skin]) {
      const mid = fine.map((p) => [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2] as P2);
      fine.forEach((p, k) => {
        const next = (k + 1) % fine.length;
        const o = [on(p, inset), on(fine[next]!, inset), on(mid[k]!, inset), on(mid[next]!, inset), on(c, inset)] as const;
        tri(o[0], o[1], o[3], 0);
        tri(o[0], o[3], o[2], 0);
        tri(o[2], o[3], o[4], 0);
      });
    }
    fine.forEach((p, k) => {
      const q = fine[(k + 1) % fine.length]!;
      tri(on(p, 0), on(q, 0), on(q, skin), 1);
      tri(on(p, 0), on(q, skin), on(p, skin), 1);
    });
    const r = (k: string) => random(`${k}${i}`);
    const out = Math.hypot(pivot[0], pivot[2]) || 1;
    const hit = Math.exp(-Math.hypot(c[0] - at[0] * shape.r, c[1] - at[1]) * 1.1);
    const speed = 2.2 + 3.2 * r("v") + 3.4 * hit;
    shards.push({
      pivot,
      vel: [(pivot[0] / out) * speed + r("vx") * 1.4 - 0.7, 0.4 + 4.2 * r("vy") * (0.4 + pivot[1] / shape.h), (pivot[2] / out) * speed + r("vz") * 1.4 - 0.5],
      axis: [r("ax") - 0.5, r("ay") - 0.5, r("az") - 0.5],
      rate: 5 + 16 * r("ar"),
      stays: c[1] < shape.h * 0.055,
    });
  });
  for (let i = 0; i < CRUMBS; i++) {
    const r = (k: string) => random(`crumb-${k}${i}`);
    const p: P2 = [at[0] * shape.r + (r("x") + r("x2") - 1) * 2.4 * shape.r, Math.max(0.1, Math.min(shape.h, at[1] + (r("y") + r("y2") - 1) * 1.7))];
    const pivot = on(p, 0);
    const id = shards.length;
    const size = shape.r * (0.008 + 0.034 * r("s") ** 3);
    [0, 1, 2].forEach((k) => {
      const a = k * 2.1 + r(`t${k}`) * 1.2;
      pos.push(Math.cos(a) * size, Math.sin(a) * size, (r(`z${k}`) - 0.5) * size * 0.4);
      nor.push(0, 0, 1);
      ids.push(id);
      edges.push(2);
    });
    const out = Math.hypot(pivot[0], pivot[2]) || 1;
    const speed = 2 + 8.5 * r("v");
    shards.push({ pivot, vel: [(pivot[0] / out) * speed + r("vx") * 3 - 1.5, 5.6 * r("vy") - 0.4, Math.min(2.6, (pivot[2] / out) * speed + r("vz") * 3 - 1.5)], axis: [r("ax") - 0.5, r("ay") - 0.5, r("az") - 0.5], rate: 14 + 30 * r("ar"), stays: false });
  }
  return { geometry: { pos, nor, ids, edges }, shards, seeds };
};

const shardMoves = (shards: Shard[], at: V3, t: number, out: Float32Array, ledge: { y: number; front: number }) => {
  const g = 30;
  shards.forEach((s, i) => {
    const p: V3 = [s.pivot[0] + at[0], s.pivot[1] + at[1], s.pivot[2] + at[2]];
    let time = s.stays ? 0 : t;
    const drop = p[1] - ledge.y - 0.035;
    const land = (s.vel[1] + Math.sqrt(s.vel[1] ** 2 + 2 * g * Math.max(drop, 0))) / g;
    const zLand = p[2] + s.vel[2] * land;
    if (zLand < ledge.front && time > land) time = land + (1 - Math.exp(-(time - land) * 9)) * 0.05;
    const y = zLand < ledge.front && time >= land ? ledge.y + 0.035 : p[1] + s.vel[1] * time - (g / 2) * time * time;
    out.set([p[0] + s.vel[0] * time, y, p[2] + s.vel[2] * time, 1], i * 4);
    out.set(turn(s.axis, s.rate * time), (PIECES + i) * 4);
  });
};

const halton = (i: number, b: number) => {
  let f = 1;
  let r = 0;
  let n = i;
  while (n > 0) {
    f /= b;
    r += f * (n % b);
    n = Math.floor(n / b);
  }
  return r;
};

type U = Record<string, THREE.IUniform>;
const HALF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;

class Stage {
  private gl: THREE.WebGLRenderer;
  private shared: U;
  private balls = new Float32Array(BALLS * ROWS * 4);
  private ballTex: THREE.DataTexture;
  private atlas: { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; y: number; rects: Map<string, [number, number, number, number]> };
  private sheets = new Map<string, THREE.CanvasTexture>();
  private quad: THREE.BufferGeometry;
  private camera = new THREE.Camera();
  private hdr = new THREE.WebGLRenderTarget(W, H, { ...HALF, depthBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
  private copy = new THREE.WebGLRenderTarget(W, H, { ...HALF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  private sum = new THREE.WebGLRenderTarget(W, H, { ...HALF, type: THREE.FloatType });
  private envMap = new THREE.WebGLRenderTarget(1024, 512, { ...HALF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  private half = [0, 1].map(() => new THREE.WebGLRenderTarget(360, 640, HALF));
  private wide = [0, 1].map(() => new THREE.WebGLRenderTarget(120, 213, HALF));
  private pass: Record<"env" | "copy" | "add" | "blur" | "final", THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>>;
  private back: THREE.Mesh;
  private marbles: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private dust: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>;
  private puffs: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>;
  private stones: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>;
  private geo = new Map<string, THREE.BufferGeometry>();
  private pool = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>>();
  private broken = new Map<string, ReturnType<typeof shatter>>();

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
    this.ballTex = new THREE.DataTexture(this.balls, BALLS, ROWS, THREE.RGBAFormat, THREE.FloatType);
    const a = canvasOf(ATLAS, ATLAS);
    const tex = new THREE.CanvasTexture(a.c);
    tex.colorSpace = THREE.NoColorSpace;
    tex.flipY = false;
    tex.premultiplyAlpha = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlas = { ...a, tex, y: 0, rects: new Map() };
    const v = (x: unknown) => ({ value: x });
    this.shared = {
      uEye: v(new THREE.Vector3()), uSun: v(new THREE.Vector3()), uSunCol: v(new THREE.Vector3()), uFill: v(new THREE.Vector3()), uSky: v(new THREE.Vector3()), uRoom: v(new THREE.Vector3()),
      uLampAt: v(new THREE.Vector3()), uLampCol: v(new THREE.Vector3()), uOutside: v(1), uT: v(0), uSeed: v(0), uBasis: v(new THREE.Matrix3()), uLens: v(new THREE.Vector3()), uVP: v(new THREE.Matrix4()),
      uBalls: v(this.ballTex), uNoise: v(noiseTexture()), uLeaves: v(leafTexture()), uShade: v(new THREE.Vector4()), uYard: v(new THREE.Vector4()), uHaze: v(new THREE.Vector4()), uEnv: v(this.envMap.texture), uAtlas: v(tex), uCount: v(0),
      uJars: v(Array.from({ length: 6 }, () => new THREE.Vector4())), uJarB: v(Array.from({ length: 6 }, () => new THREE.Vector4())), uJarCount: v(0), uCopy: v(this.copy.texture), uDust: v(0), uFocus: v(5), uHome: v(new THREE.Vector3()),
    };
    this.quad = new THREE.PlaneGeometry(2, 2);
    const full = (frag: string, uniforms: U, extra: Partial<THREE.ShaderMaterialParameters> = {}) => {
      const m = new THREE.Mesh(this.quad, new THREE.RawShaderMaterial({ vertexShader: PASS_VERT.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, ...extra }));
      m.frustumCulled = false;
      return m;
    };
    this.pass = {
      env: full(ENV_FRAG, { ...this.shared, uEnv: v(null) }),
      copy: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }),
      add: full(COPY_FRAG, { uSrc: v(null), uK: v(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true }),
      blur: full(BLUR_FRAG, { uSrc: v(null), uDir: v(new THREE.Vector2()), uSize: v(new THREE.Vector2()), uCut: v(0) }),
      final: full(FINAL_FRAG, { uSrc: v(null), uB1: v(null), uB2: v(null), uExpo: v(1), uBloom: v(1) }),
    };
    this.back = new THREE.Mesh(this.quad, this.material(SCREEN_VERT, BACK_FRAG, {}, { depthWrite: false }));
    this.back.frustumCulled = false;
    const instanced = (n: number) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute("position", this.quad.getAttribute("position"));
      g.setIndex(this.quad.getIndex());
      g.instanceCount = n;
      return g;
    };
    this.marbles = new THREE.Mesh(instanced(0), this.material(BALL_VERT, BALL_FRAG));
    this.marbles.frustumCulled = false;
    this.dust = new THREE.Mesh(instanced(90), this.material(DUST_VERT, DUST_FRAG, {}, { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    this.dust.frustumCulled = false;
    this.puffs = new THREE.Mesh(instanced(PUFFS * 22), this.material(PUFF_VERT, PUFF_FRAG, { uPuffs: v(Array.from({ length: PUFFS }, () => new THREE.Vector4())), uPuffB: v(Array.from({ length: PUFFS }, () => new THREE.Vector4())) }, { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    this.puffs.frustumCulled = false;
    const pebble = new THREE.InstancedBufferGeometry();
    pebble.setAttribute("position", new THREE.IcosahedronGeometry(1, 3).getAttribute("position"));
    pebble.instanceCount = GRID[0] * GRID[1];
    this.stones = new THREE.Mesh(pebble, this.material(STONE_VERT, STONE_FRAG, { uGrid: v(new THREE.Vector2(...GRID)) }));
    this.stones.frustumCulled = false;
  }

  private material(vert: string, frag: string, own: U = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    return new THREE.RawShaderMaterial({ vertexShader: vert.slice(16), fragmentShader: frag.slice(16), glslVersion: THREE.GLSL3, uniforms: { ...this.shared, ...own }, side: THREE.DoubleSide, ...extra });
  }

  private once<T>(map: Map<string, T>, key: string, make: () => T) {
    const hit = map.get(key);
    if (hit) return hit;
    const made = make();
    map.set(key, made);
    return made;
  }

  private sheet(s: Sheet) {
    if (this.sheets.size > 24 && !this.sheets.has(s.key)) {
      const [key, old] = this.sheets.entries().next().value!;
      old.dispose();
      this.sheets.delete(key);
    }
    return this.once(this.sheets, s.key, () => {
      const { c, ctx } = canvasOf(s.w, s.h);
      s.draw(ctx, s.w, s.h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 16;
      return t;
    });
  }

  private rect(s: Sheet) {
    return this.once(this.atlas.rects, s.key, () => {
      const i = this.atlas.rects.size;
      const x = (i % 2) * (ATLAS / 2);
      const y = Math.floor(i / 2) * 1024;
      this.atlas.ctx.save();
      this.atlas.ctx.translate(x + 8, y + 8);
      this.atlas.ctx.beginPath();
      this.atlas.ctx.rect(0, 0, s.w, s.h);
      this.atlas.ctx.clip();
      s.draw(this.atlas.ctx, s.w, s.h);
      this.atlas.ctx.restore();
      this.atlas.tex.needsUpdate = true;
      return [(x + 8) / ATLAS, (y + 8) / ATLAS, s.w / ATLAS, s.h / ATLAS] as [number, number, number, number];
    });
  }

  private mesh(key: string, geometry: () => THREE.BufferGeometry, material: () => THREE.RawShaderMaterial) {
    return this.once(this.pool, key, () => {
      const m = new THREE.Mesh(geometry(), material());
      m.frustumCulled = false;
      return m;
    });
  }

  private loadBalls(list: Marble[]) {
    const kinds = { eye: 0, swirl: 1, clear: 2, slip: 3 };
    const b = this.balls;
    const put = (i: number, r: number, v: number[]) => b.set(v, (r * BALLS + i) * 4);
    list.forEach((m, i) => {
      put(i, 0, [...m.at, m.r]);
      put(i, 1, m.q);
      put(i, 2, [...m.style.glass, kinds[m.style.kind]]);
      put(i, 3, [...m.style.core, m.style.body]);
      put(i, 4, [...m.style.accent, m.seed ?? random(`m${i}`)]);
      if (!m.label) put(i, 5, [0, 0, 0, 0]);
      else {
        const [x, y, w, h] = this.rect(m.label.sheet);
        put(i, 5, [x, y, w, Math.round(m.label.arc * 100) + h]);
      }
    });
    this.ballTex.needsUpdate = true;
    this.shared.uCount!.value = list.length;
    this.marbles.geometry.instanceCount = list.length;
  }

  private aim(c: Cam, i: number, n: number) {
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
    const row = (v: THREE.Vector3, extra = 0): [number, number, number, number] => [v.x, v.y, v.z, -v.dot(at) + extra];
    (this.shared.uVP!.value as THREE.Matrix4).set(...row(x), ...row(y), ...row(z, (-2 * far * near) / (far - near)), ...row(w));
    (this.shared.uEye!.value as THREE.Vector3).copy(at);
    (this.shared.uLens!.value as THREE.Vector3).set(c.f, cx, py);
    (this.shared.uBasis!.value as THREE.Matrix3).set(right.x, up.x, back.x, right.y, up.y, back.y, right.z, up.z, back.z);
  }

  private light(l: Light, i: number, t: number) {
    const set = (k: string, v: V3) => (this.shared[k]!.value as THREE.Vector3).set(...v);
    const s = Math.hypot(...l.sun);
    const wob = i < 0 ? 0 : 0.016;
    const a = i * 2.1;
    set("uSun", [l.sun[0] / s + Math.cos(a) * wob, l.sun[1] / s + Math.sin(a) * wob, l.sun[2] / s]);
    set("uSunCol", l.sunColor);
    set("uFill", l.fill);
    set("uSky", l.sky);
    set("uRoom", l.room);
    set("uLampAt", l.lamp?.at ?? [0, -50, 0]);
    set("uLampCol", l.lamp?.color ?? [0, 0, 0]);
    this.shared.uOutside!.value = l.outside;
    this.shared.uT!.value = t;
    this.shared.uSeed!.value = i < 0 ? 0 : (((i * 7) % 16) + 0.5) / 16;
  }

  private draw1(m: THREE.Object3D, target: THREE.WebGLRenderTarget | null) {
    this.gl.setRenderTarget(target);
    this.gl.render(m as THREE.Scene, this.camera);
  }

  private paper(g: THREE.Group, key: string, sheet: Sheet, geometry: () => THREE.BufferGeometry, tear = 0, gloss = false) {
    const m = this.mesh(key, geometry, () => this.material(MESH_VERT, PAPER_FRAG, { uSheet: { value: null }, uKind: { value: new THREE.Vector4() } }));
    m.geometry = geometry();
    m.material.uniforms.uSheet!.value = this.sheet(sheet);
    m.material.uniforms.uKind!.value.set(gloss ? 1 : 0, tear, 0, 0);
    g.add(m);
    return m;
  }

  private solids(s: Yard) {
    const g = new THREE.Group();
    const floor = s.floor ?? 0;
    g.add(this.back);
    const wall = this.mesh("wall", () => new THREE.PlaneGeometry(60, 20), () => this.material(MESH_VERT, WALL_FRAG, { uSheet: { value: null }, uSign: { value: new THREE.Vector4() }, uArch: { value: new THREE.Vector4() }, uFade: { value: 0 } }));
    wall.position.set(0, 6, s.wall);
    const wu = wall.material.uniforms;
    wu.uSign!.value.set(...(s.sign?.at ?? [0, 0]), ...(s.sign?.size ?? [0, 0]));
    if (s.sign) wu.uSheet!.value = this.sheet(s.sign.sheet);
    wu.uFade!.value = s.sign?.worn ?? 0.3;
    wu.uArch!.value.set(s.arch?.x ?? 0, s.arch?.half ?? 0, s.arch?.height ?? 0, s.arch ? 1 : 0);
    g.add(wall);
    if (!s.bare) {
      const ground = this.mesh("ground", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), () =>
        this.material(MESH_VERT, GROUND_FRAG, {
          uRings: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uLine: { value: new THREE.Vector4() }, uWear: { value: new THREE.Vector3() }, uHand: { value: new THREE.Vector4() },
          uBlobs: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uHandSheet: { value: null },
        }));
      ground.scale.set(60, 1, 20);
      ground.position.set(0, floor, s.wall + 10);
      const u = ground.material.uniforms;
      [0, 1].forEach((k) => {
        const r = s.rings?.[k];
        u.uRings!.value[k].set(...(r?.at ?? [0, 0]), r?.r ?? 0, r?.sweep ?? 1);
      });
      u.uWear!.value.set(s.rings?.[0]?.wear ?? 0.3, s.rings?.[1]?.wear ?? 0.3, s.line?.drawn ?? 0);
      u.uLine!.value.set(...(s.line?.from ?? [0, 0]), ...(s.line?.to ?? [0, 0]));
      u.uHand!.value.set(...(s.hand?.at ?? [0, 0]), s.hand?.size ?? 1, s.hand?.amount ?? 0);
      if (s.hand) u.uHandSheet!.value = this.sheet(s.hand.sheet);
      [0, 1, 2, 3, 4, 5].forEach((k) => u.uBlobs!.value[k].set(...(s.blobs?.[k] ?? [0, 0, 0, 0])));
      g.add(ground, this.stones);
    }
    (s.props ?? []).forEach((p, i) => {
      const m = this.mesh(`prop${i}`, () => new THREE.BufferGeometry(), () => this.material(MESH_VERT, PROP_FRAG, { uMat: { value: new THREE.Vector4() }, uTone: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector3() }, uSheet: { value: null } }));
      m.geometry = this.once(this.geo, `${p.kind === "chalk" ? "rod" : "box"}${p.size.join(",")}`, () => (p.kind === "chalk" ? new THREE.CylinderGeometry(p.size[0], p.size[0] * 0.9, p.size[1], 28, 6) : new THREE.BoxGeometry(...p.size)));
      m.material.side = p.inside ? THREE.BackSide : THREE.DoubleSide;
      m.position.set(...p.at);
      m.quaternion.set(...(p.q ?? [0, 0, 0, 1]));
      const u = m.material.uniforms;
      u.uMat!.value.set(MATERIALS[p.kind], p.seed ?? i * 0.37, p.glow ?? 0, p.shut ?? 1);
      u.uTone!.value.set(...(p.tone ?? [0.5, 0.4, 0.3]));
      u.uSize!.value.set(...p.size);
      if (p.sheet) u.uSheet!.value = this.sheet(p.sheet);
      g.add(m);
    });
    if (s.cloth) {
      const { at, yaw, dent } = s.cloth;
      for (let i = 0; i < CLOTH.layers; i++) {
        const m = this.mesh(`cloth${i}`, () => clothLayer(i, dent), () => this.material(MESH_VERT, PROP_FRAG, { uMat: { value: new THREE.Vector4(4, i * 0.3, 0, 1) }, uTone: { value: new THREE.Vector3(0.022, 0.050, 0.190) }, uSize: { value: new THREE.Vector3(1, 1, 1) }, uSheet: { value: null } }));
        m.position.set(at[0] + (random(`cx${i}`) - 0.5) * 0.05, at[1] + (i + 0.5) * CLOTH.thick * 0.98, at[2] + (random(`cz${i}`) - 0.5) * 0.05);
        m.rotation.y = yaw + (random(`cr${i}`) - 0.5) * 0.05;
        g.add(m);
      }
    }
    (s.papers ?? []).forEach((p, i) => {
      const m = this.paper(g, `loose${i}`, p.sheet, () => this.once(this.geo, `loose${p.size.join(",")}`, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12)), p.tear ?? 0);
      const geo = this.once(this.geo, `loose-live${i}`, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12));
      const src = this.once(this.geo, `loose${p.size.join(",")}`, () => new THREE.PlaneGeometry(p.size[0], p.size[1], 48, 12)).getAttribute("position");
      const pos = geo.getAttribute("position");
      const k = Math.max(0.02, Math.abs(p.curl));
      for (let v = 0; v < src.count; v++) {
        const a = src.getX(v) * k + src.getY(v) * k * 0.25;
        pos.setXYZ(v, Math.sin(a) / k - src.getY(v) * 0.25, src.getY(v), ((Math.cos(a) - 1) / k) * Math.sign(p.curl || 1));
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      m.geometry = geo;
      m.position.set(...p.at);
      m.quaternion.set(...p.q);
    });
    s.jars.forEach((j, i) => {
      if ((j.burst ?? 0) > 0) return;
      g.add(this.jarMesh(j, i, true));
    });
    g.add(this.marbles);
    return g;
  }

  private jarMesh(j: Jar, i: number, back: boolean) {
    const seedKey = `${j.shape.r}-${(j.crack?.at ?? [0, 0]).join(",")}`;
    const m = this.mesh(`jar${back ? "B" : "F"}${i}`, () => new THREE.BufferGeometry(), () =>
      this.material(MESH_VERT, JAR_FRAG, {
        uAt: { value: new THREE.Vector4() }, uForm: { value: new THREE.Vector4() }, uCrack: { value: new THREE.Vector4() }, uHair: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3() }, uBack: { value: back ? 1 : 0 },
        uSeeds: { value: Array.from({ length: SEEDS }, () => new THREE.Vector2()) },
      }, back ? { side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { side: THREE.FrontSide }),
    );
    m.geometry = this.once(this.geo, `jar${JSON.stringify(j.shape)}`, () => {
      const g = new THREE.LatheGeometry(outerWall(j.shape).map(([r, y]) => new THREE.Vector2(r, y)), 128);
      return g;
    });
    m.position.set(...j.at);
    const u = m.material.uniforms;
    u.uAt!.value.set(...j.at, j.shape.r);
    u.uForm!.value.set(j.shape.h, j.shape.wall, j.shape.base, j.shape.neck);
    u.uCrack!.value.set(j.crack?.reach ?? 0, j.crack?.at[0] ?? 0, j.crack?.at[1] ?? 0, Math.max(0, -j.at[2] - 3) * 0.004);
    u.uHair!.value.set(j.hairline?.amount ?? 0, j.hairline?.glint ?? 0, 0, 0);
    u.uTint!.value.set(...(j.tint ?? [0.66, 0.87, 0.74]));
    if (j.crack) this.once(this.broken, seedKey, () => shatter(j.shape, j.crack!.at)).seeds.forEach((s, k) => u.uSeeds!.value[k].set(...s));
    return m;
  }

  private glass(s: Yard) {
    const g = new THREE.Group();
    const [ex, , ez] = s.cam.eye;
    s.jars
      .map((j, i) => ({ j, i, d: Math.hypot(j.at[0] - ex, j.at[2] - ez) }))
      .sort((a, b) => b.d - a.d)
      .forEach(({ j, i }) => {
        if (!j.burst || j.burst <= 0) {
          g.add(this.jarMesh(j, i, false));
          return;
        }
        const at = j.crack?.at ?? [0, j.shape.h * 0.6];
        const b = this.once(this.broken, `${j.shape.r}-${at.join(",")}`, () => shatter(j.shape, at));
        const moves = new Float32Array(PIECES * 2 * 4);
        const m = this.mesh(`shards${i}`, () => {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(b.geometry.pos, 3));
          geo.setAttribute("normal", new THREE.Float32BufferAttribute(b.geometry.nor, 3));
          geo.setAttribute("aId", new THREE.Float32BufferAttribute(b.geometry.ids, 1));
          geo.setAttribute("aEdge", new THREE.Float32BufferAttribute(b.geometry.edges, 1));
          return geo;
        }, () => this.material(SHARD_VERT, SHARD_FRAG, { uMoves: { value: new THREE.DataTexture(moves, PIECES, 2, THREE.RGBAFormat, THREE.FloatType) } }));
        const tex = m.material.uniforms.uMoves!.value as THREE.DataTexture;
                shardMoves(b.shards, j.at, j.burst, tex.image.data as Float32Array, { y: j.at[1], front: 12 });
        tex.needsUpdate = true;
        g.add(m);
      });
    s.jars.forEach((j, i) => {
      if (!j.label || (j.burst ?? 0) > 0) return;
      const l = j.label;
      const m = this.paper(g, `label${i}`, l.sheet, () =>
        this.once(this.geo, `wrap${j.shape.r}-${l.half}-${l.from}-${l.to}`, () => {
          const p = new THREE.PlaneGeometry(1, 1, 64, 12);
          const pos = p.getAttribute("position");
          const nor = p.getAttribute("normal");
          for (let k = 0; k < pos.count; k++) {
            const a = pos.getX(k) * 2 * l.half;
            const y = l.from + (pos.getY(k) + 0.5) * (l.to - l.from);
            const edge = Math.max(0, Math.abs(pos.getX(k)) * 2 - 0.9) * 10;
            const r = radiusAt(j.shape, y) + 0.007 + 0.012 * edge * edge * j.shape.r;
            pos.setXYZ(k, Math.sin(a) * r, y, Math.cos(a) * r);
            nor.setXYZ(k, Math.sin(a), 0, Math.cos(a));
          }
          return p;
        }),
        0,
        true,
      );
      m.position.set(...j.at);
    });
    if (s.puffs?.length) {
      const u = this.puffs.material.uniforms;
      for (let k = 0; k < PUFFS; k++) {
        const p = s.puffs[k];
        u.uPuffs!.value[k].set(...(p?.at ?? [0, 0, 0]), Math.max(0, p?.age ?? 1));
        u.uPuffB!.value[k].set(p?.size ?? 0, p && p.age >= 0 ? p.strength : 0, ...(p?.drift ?? [0, 0]));
      }
      g.add(this.puffs);
    }
    if (s.dust) {
      this.shared.uDust!.value = s.dust;
      g.add(this.dust);
    }
    return g;
  }

  private run(p: keyof Stage["pass"], target: THREE.WebGLRenderTarget | null, set: Record<string, unknown>) {
    const m = this.pass[p];
    Object.entries(set).forEach(([k, v]) => {
      m.material.uniforms[k]!.value = v;
    });
    this.draw1(m, target);
  }

  draw(sceneAt: (f: number) => Yard, frame: number, samples: number, shutter: number) {
    const gl = this.gl;
    gl.setClearColor(0x000000, 0);
    gl.setRenderTarget(this.sum);
    gl.clear();
    let last: Yard | null = null;
    for (let i = 0; i < samples; i++) {
      const at = frame + ((i + 0.5) / samples - 0.5) * shutter;
      const s = sceneAt(Math.max(0, at));
      last = s;
      this.loadBalls(s.marbles);
      this.light(s.light, i, at / 30);
      this.shared.uShade!.value.set(...s.shade, s.bare ? -99 : (s.floor ?? 0) - 0.04);
      this.shared.uYard!.value.set(s.floor ?? 0, s.wall, s.cloth ? 1 : 0, 0.80);
      this.shared.uHaze!.value.set(...(s.haze ?? [0.62, 0.42, 0.24, 0.006]));
      const whole = s.jars.filter((j) => !(j.burst && j.burst > 0)).slice(0, 6);
      whole.forEach((j, k) => {
        this.shared.uJars!.value[k].set(...j.at, j.shape.r);
        this.shared.uJarB!.value[k].set(j.shape.neck, j.shape.h, j.shape.shoulder, j.shape.collar);
      });
      this.shared.uJarCount!.value = whole.length;
      if (i === 0) this.run("env", this.envMap, {});
      this.aim(s.cam, i, samples);
      gl.setRenderTarget(this.hdr);
      gl.clear();
      this.draw1(this.solids(s), this.hdr);
      this.run("copy", this.copy, { uSrc: this.hdr.texture });
      this.draw1(this.glass(s), this.hdr);
      this.run("add", this.sum, { uSrc: this.hdr.texture, uK: 1 / samples });
      gl.getContext().flush();
    }
    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, dx: number, dy: number, cut: number) => this.run("blur", dst, { uSrc: src.texture, uDir: new THREE.Vector2(dx, dy), uSize: new THREE.Vector2(dst.width, dst.height), uCut: cut });
    blur(this.sum, this.half[0]!, 1 / 540, 0, 1.2);
    blur(this.half[0]!, this.half[1]!, 0, 1 / 960, 0);
    blur(this.half[1]!, this.wide[0]!, 1 / 120, 0, 0);
    blur(this.wide[0]!, this.wide[1]!, 0, 1 / 213, 0);
    this.run("final", null, { uSrc: this.sum.texture, uB1: this.half[1]!.texture, uB2: this.wide[1]!.texture, uExpo: last?.light.exposure ?? 1, uBloom: last?.bloom ?? 1 });
    const g = gl.getContext();
    g.finish();
    const err = g.getError();
    if (err) throw new Error(`webgl error ${err}`);
  }
}

export const CourtyardStage: React.FC<{ f: number; scene: (f: number) => Yard; samples?: number; shutter?: number }> = ({ f, scene, samples = 16, shutter = 0.5 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    stage.current ??= new Stage(ref.current);
    stage.current.draw(scene, f, samples, shutter);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
};

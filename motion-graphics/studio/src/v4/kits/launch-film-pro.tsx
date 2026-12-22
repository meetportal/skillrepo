import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EASE, FONT, settle, tween } from "./premium";

export type V3 = [number, number, number];

export const L = {
  void: "#050507",
  paper: "#F4F2EE",
  ink: "#141418",
  inkSoft: "#4A4A54",
  red: "#FF2A1C",
  redInk: "#D81E12",
  green: "#12A05A",
  cool: "#C9DCFF",
  white: "#FFFFFF",
  warm: "#FFB871",
  ember: "#FF4712",
};

const DISPLAY = `"${FONT.display}"`;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const makeCanvas = (cw: number, ch: number) => {
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  return c;
};

const asTexture = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
};

const tiled = (t: THREE.Texture) => {
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
};

const lattice = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const noise = (x: number, y: number, px: number, py: number, seed: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const wx = (n: number) => ((n % px) + px) % px;
  const wy = (n: number) => ((n % py) + py) % py;
  const a = lattice(wx(x0), wy(y0), seed);
  const b = lattice(wx(x0 + 1), wy(y0), seed);
  const c = lattice(wx(x0), wy(y0 + 1), seed);
  const d = lattice(wx(x0 + 1), wy(y0 + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const field = (key: string, s: number, value: (u: number, v: number) => number, srgb = false) =>
  once(`field-${key}`, () => {
    const c = makeCanvas(s, s);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const t = clamp01(value(x / s, y / s)) * 255;
        const i = (y * s + x) * 4;
        img.data[i] = t;
        img.data[i + 1] = t;
        img.data[i + 2] = t;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return tiled(asTexture(c, srgb));
  });

const fibre = () => field("fibre", 512, (u, v) => 0.5 + (noise(u * 128, v * 128, 128, 128, 3) - 0.5) * 0.5 + (noise(u * 40, v * 160, 40, 160, 9) - 0.5) * 0.4);
const blasted = () => field("blasted", 512, (u, v) => 0.8 + (noise(u * 256, v * 256, 256, 256, 5) - 0.5) * 0.16);
const brushed = () => field("brushed", 512, (u, v) => 0.62 + (noise(u * 5, v * 256, 5, 256, 6) - 0.5) * 0.7 + (noise(u * 60, v * 256, 60, 256, 8) - 0.5) * 0.2);
const ripple = () => field("ripple", 256, (u, v) => noise(u * 24, v * 24, 24, 24, 12) * 0.6 + noise(u * 64, v * 64, 64, 64, 13) * 0.4);

const walnut = () =>
  once("walnut", () => {
    const cw = 1024;
    const ch = 512;
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const warp = noise((x / cw) * 5, (y / ch) * 9, 5, 9, 2) * 9;
        const g = noise((x / cw) * 8, (y / ch) * 70 + warp, 8, 4096, 21) * 0.6 + noise((x / cw) * 40, (y / ch) * 240, 40, 240, 22) * 0.4;
        const t = 0.45 + g * 0.6;
        const i = (y * cw + x) * 4;
        img.data[i] = t * 128;
        img.data[i + 1] = t * 78;
        img.data[i + 2] = t * 46;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return tiled(asTexture(c));
  });

const softDot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.5)");
    g.addColorStop(0.6, "rgba(255,255,255,0.1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return asTexture(c);
  });

const barGlow = () =>
  once("bar", () => {
    const c = makeCanvas(512, 96);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(512, 96);
    for (let y = 0; y < 96; y++) {
      for (let x = 0; x < 512; x++) {
        const dx = Math.max(0, Math.abs(x - 256) - 214) / 26;
        const dy = Math.abs(y - 48) / 16;
        const a = Math.exp(-dx * dx) * Math.exp(-dy) * clamp01((48 - Math.abs(y - 48)) / 12) * 255;
        const i = (y * 512 + x) * 4;
        img.data[i] = a;
        img.data[i + 1] = a;
        img.data[i + 2] = a;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return asTexture(c, false);
  });

const LOGO = { w: 143.71, h: 32 };
let logoImage: HTMLImageElement | null = null;

export const logoReady = () =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      logoImage = img;
      resolve();
    };
    img.onerror = () => reject(new Error("logo"));
    img.src = staticFile("logos/mailinfra-logo-white.svg");
  });

export type Cam = { pos: V3; tgt: V3; fov: number; at: [number, number]; blur: number; focus: V3; roll: number };

export const lens = (o: { pos: V3; tgt: V3; ppu: number; at?: [number, number]; blur?: number; focus?: V3; roll?: number }): Cam => {
  const dist = Math.hypot(o.pos[0] - o.tgt[0], o.pos[1] - o.tgt[1], o.pos[2] - o.tgt[2]);
  return { pos: o.pos, tgt: o.tgt, fov: (2 * Math.atan(960 / (o.ppu * dist)) * 180) / Math.PI, at: o.at ?? [540, 960], blur: o.blur ?? 40, focus: o.focus ?? o.tgt, roll: o.roll ?? 0 };
};

export const mixCam = (a: Cam, b: Cam, k: number, via?: V3): Cam => ({
  pos: via ? mix3(mix3(a.pos, via, k), mix3(via, b.pos, k), k) : mix3(a.pos, b.pos, k),
  tgt: mix3(a.tgt, b.tgt, k),
  fov: mix(a.fov, b.fov, k),
  at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)],
  blur: mix(a.blur, b.blur, k),
  focus: mix3(a.focus, b.focus, k),
  roll: mix(a.roll, b.roll, k),
});

const NEAR = 0.05;
const FAR = 60;

const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  camera.fov = c.fov;
  camera.aspect = 1080 / 1920;
  camera.near = NEAR;
  camera.far = FAR;
  camera.position.set(...c.pos);
  camera.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  camera.lookAt(...c.tgt);
  camera.setViewOffset(1080, 1920, 540 - c.at[0], 960 - c.at[1], 1080, 1920);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => applyCam(camera, cam);
  apply();
  useLayoutEffect(apply);
  return null;
};

const QUAD = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

const DEPTH = `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform vec2 texel;
void main(){
  float z = 1.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) z = min(z, texture2D(tDepth, vUv + vec2(float(i), float(j)) * texel).x);
  z = z * 2.0 - 1.0;
  float d = 2.0 * ${NEAR.toFixed(3)} * ${FAR.toFixed(1)} / (${(FAR + NEAR).toFixed(3)} - z * ${(FAR - NEAR).toFixed(3)});
  gl_FragColor = vec4(d, 0.0, 0.0, 1.0);
}`;

const DOF = `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 px;
uniform float focus;
uniform float blur;
float coc(float d){ return clamp(abs(1.0 / focus - 1.0 / d) * blur * focus - 0.7, 0.0, 26.0); }
void main(){
  float d0 = texture2D(tDepth, vUv).r;
  float c0 = coc(d0);
  vec3 sum = min(texture2D(tColor, vUv).rgb, vec3(14.0));
  float n = 1.0;
  float r = 0.7;
  float a = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 128; i++) {
    a += 2.39996323;
    r += 2.7 / r;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * px * r;
    float d = texture2D(tDepth, uv).r;
    float c = coc(d);
    if (d > d0) c = min(c, c0 * 2.0);
    vec3 s = min(texture2D(tColor, uv).rgb, vec3(14.0));
    sum += mix(sum / n, s, smoothstep(r - 0.8, r + 0.8, c));
    n += 1.0;
  }
  gl_FragColor = vec4(sum / n, 1.0);
}`;

const GRADE = `
varying vec2 vUv;
uniform sampler2D tColor;
uniform float flash;
uniform vec3 flashColor;
uniform float exposure;
vec3 film(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 q = vUv - 0.5;
  vec2 ca = q * dot(q, q) * 0.0032;
  vec3 c = vec3(texture2D(tColor, vUv + ca).r, texture2D(tColor, vUv).g, texture2D(tColor, vUv - ca).b);
  c = c * exposure + flashColor * flash;
  c = film(c * 0.82);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(c + (n - 0.5) / 160.0, 1.0);
}`;

export type Grade = { bloom: number; flash: number; flashColor: string; exposure: number };

const Pipeline: React.FC<{ cam: Cam; grade: Grade }> = ({ cam, grade }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const kit = useMemo(() => {
    const size = gl.getDrawingBufferSize(new THREE.Vector2());
    const raw = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    raw.depthTexture = new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType);
    const soft = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType });
    const range = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const k = size.x / 1080;
    const near = new THREE.ShaderMaterial({
      vertexShader: QUAD,
      fragmentShader: DEPTH,
      depthTest: false,
      depthWrite: false,
      uniforms: { tDepth: { value: raw.depthTexture }, texel: { value: new THREE.Vector2(1 / size.x, 1 / size.y) } },
    });
    const dof = new THREE.ShaderMaterial({
      vertexShader: QUAD,
      fragmentShader: DOF,
      depthTest: false,
      depthWrite: false,
      uniforms: { tColor: { value: raw.texture }, tDepth: { value: range.texture }, px: { value: new THREE.Vector2(k / size.x, k / size.y) }, focus: { value: 5 }, blur: { value: 0 } },
    });
    const finish = new THREE.ShaderMaterial({
      vertexShader: QUAD,
      fragmentShader: GRADE,
      depthTest: false,
      depthWrite: false,
      uniforms: { tColor: { value: soft.texture }, flash: { value: 0 }, flashColor: { value: new THREE.Color() }, exposure: { value: 1 } },
    });
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.1, 0.8, 1.15);
    bloom.setSize(size.x / 2, size.y / 2);
    return { raw, soft, range, near, dof, finish, bloom, nearQuad: new FullScreenQuad(near), dofQuad: new FullScreenQuad(dof), endQuad: new FullScreenQuad(finish) };
  }, [gl]);
  useLayoutEffect(
    () => () => {
      kit.raw.dispose();
      kit.soft.dispose();
      kit.range.dispose();
      kit.near.dispose();
      kit.dof.dispose();
      kit.finish.dispose();
      kit.bloom.dispose();
    },
    [kit],
  );
  useFrame(() => {
    const persp = camera as THREE.PerspectiveCamera;
    applyCam(persp, cam);
    const forward = new THREE.Vector3(...cam.tgt).sub(new THREE.Vector3(...cam.pos)).normalize();
    kit.dof.uniforms.focus!.value = Math.max(0.2, new THREE.Vector3(...cam.focus).sub(new THREE.Vector3(...cam.pos)).dot(forward));
    kit.dof.uniforms.blur!.value = cam.blur;
    gl.toneMapping = THREE.NoToneMapping;
    gl.setRenderTarget(kit.raw);
    gl.clear();
    gl.render(scene, persp);
    gl.setRenderTarget(kit.range);
    kit.nearQuad.render(gl);
    gl.setRenderTarget(kit.soft);
    kit.dofQuad.render(gl);
    kit.bloom.strength = grade.bloom;
    kit.bloom.render(gl, kit.raw, kit.soft, 0, false);
    kit.finish.uniforms.flash!.value = grade.flash;
    (kit.finish.uniforms.flashColor!.value as THREE.Color).set(grade.flashColor);
    kit.finish.uniforms.exposure!.value = grade.exposure;
    gl.setRenderTarget(null);
    kit.endQuad.render(gl);
  }, 1);
  return null;
};

type Softbox = { size: [number, number]; at: V3; color: string; power: number };

const BOXES: Record<"road" | "studio", Softbox[]> = {
  road: [
    { size: [5, 3], at: [-4, 6, 3], color: "#FFF3E2", power: 6 },
    { size: [0.6, 7], at: [6, 1, 2], color: "#A9C8FF", power: 5 },
    { size: [3, 6], at: [-6, 1, -2], color: "#8FB2FF", power: 1.2 },
  ],
  studio: [
    { size: [9, 1.6], at: [0, 7, 0.8], color: "#FFFFFF", power: 11 },
    { size: [1.1, 8], at: [-6.4, 1.5, 3.4], color: "#FFF6EA", power: 13 },
    { size: [0.5, 8], at: [6.6, 1.5, 1.2], color: "#BBD3FF", power: 12 },
    { size: [8, 4.4], at: [-2.6, 4.6, 7], color: "#F2F4FF", power: 2.3 },
    { size: [12, 0.5], at: [0, 0.3, 9], color: "#DCE6FF", power: 0.8 },
  ],
};

const Surround: React.FC<{ kind: "road" | "studio"; power: number; turn: number }> = ({ kind, power, turn }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const maps = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const make = (list: Softbox[]) => {
      const room = new THREE.Scene();
      room.background = new THREE.Color("#030304");
      list.forEach((b) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(...b.size), new THREE.MeshBasicMaterial({ color: new THREE.Color(b.color).multiplyScalar(b.power), side: THREE.DoubleSide }));
        m.position.set(...b.at);
        m.lookAt(0, 0, 0);
        room.add(m);
      });
      return pmrem.fromScene(room, 0.02);
    };
    return { road: make(BOXES.road), studio: make(BOXES.studio) };
  }, [gl]);
  const apply = () => {
    scene.environment = maps[kind].texture;
    scene.environmentIntensity = power;
    scene.environmentRotation.set(0, turn, 0);
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

export type Look = {
  env: "road" | "studio";
  envPower: number;
  envTurn: number;
  key: string;
  keyPower: number;
  keyAt: V3;
  keyTo: V3;
  rim: string;
  rimPower: number;
  rimAt: V3;
  back: string;
  backPower: number;
  backAt: V3;
  hot: string;
  hotPower: number;
  hotAt: V3;
  lamp: number;
};

const Spot: React.FC<{ from: V3; to: V3; color: string; power: number; angle: number; shadow?: boolean }> = ({ from, to, color, power, angle, shadow = false }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(...from);
  light.target.position.set(...to);
  light.color.set(color);
  light.intensity = power;
  light.angle = angle;
  light.penumbra = 0.9;
  light.decay = 2;
  light.castShadow = shadow;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.radius = 6;
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.02;
  light.shadow.camera.near = 0.6;
  light.shadow.camera.far = 18;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export const LAMP: V3 = [-1.18, 2.02, -4.95];

const Lights: React.FC<{ look: Look }> = ({ look }) => (
  <>
    <Spot from={look.keyAt} to={look.keyTo} color={look.key} power={look.keyPower} angle={0.5} shadow />
    <Spot from={look.rimAt} to={look.keyTo} color={look.rim} power={look.rimPower} angle={0.7} />
    <pointLight position={look.backAt} color={look.back} intensity={look.backPower} decay={2} distance={9} />
    <pointLight position={look.hotAt} color={look.hot} intensity={look.hotPower} decay={2} distance={5} />
    <pointLight position={[LAMP[0], LAMP[1] - 0.16, LAMP[2] + 0.1]} color="#FFC58E" intensity={look.lamp * 5} decay={2} distance={7} />
    <pointLight position={[0.5, 2.7, -3.2]} color="#FFD9B0" intensity={look.lamp * 3.4} decay={2} distance={6} />
  </>
);

const FLOOR = `
uniform sampler2D tDiffuse;
uniform sampler2D tNoise;
uniform vec3 color;
uniform vec4 poolA;
uniform vec3 poolAColor;
uniform vec4 poolB;
uniform vec3 poolBColor;
uniform float gloss;
varying vec4 vUv;
varying vec3 vWorld;
void main(){
  vec2 uv = vUv.xy / vUv.w;
  vec3 v = normalize(cameraPosition - vWorld);
  float grain = texture2D(tNoise, vWorld.xz * 0.9).r - 0.5;
  float broad = texture2D(tNoise, vWorld.xz * 0.07).r - 0.5;
  uv += vec2(grain, broad) * 0.006;
  vec3 sum = vec3(0.0);
  float a = 0.0;
  for (int i = 0; i < 20; i++) {
    a += 2.39996323;
    float r = sqrt((float(i) + 0.5) / 20.0);
    sum += min(texture2D(tDiffuse, uv + vec2(cos(a) * 0.0042, sin(a) * 0.0085) * r).rgb, vec3(7.0));
  }
  sum /= 20.0;
  float fres = mix(0.1, 0.72, pow(1.0 - max(v.y, 0.0), 2.6)) * gloss;
  float pa = exp(-dot((vWorld.xz - poolA.xy) / poolA.zw, (vWorld.xz - poolA.xy) / poolA.zw));
  float pb = exp(-dot((vWorld.xz - poolB.xy) / poolB.zw, (vWorld.xz - poolB.xy) / poolB.zw));
  float tex = 0.86 + grain * 0.5 + broad * 0.3;
  gl_FragColor = vec4(sum * fres + (color + poolAColor * pa + poolBColor * pb) * tex, 1.0);
}`;

export type Pool = { at: [number, number]; size: [number, number]; color: string; power: number };

export const Floor: React.FC<{ a?: Pool; b?: Pool; gloss?: number }> = ({ a, b, gloss = 1 }) => {
  const mesh = useMemo(() => {
    const m = new Reflector(new THREE.PlaneGeometry(40, 40), {
      textureWidth: 1080,
      textureHeight: 1920,
      clipBias: 0.001,
      multisample: 4,
      color: "#000000",
      shader: {
        name: "floor",
        uniforms: {
          color: { value: null },
          tDiffuse: { value: null },
          textureMatrix: { value: null },
          tNoise: { value: null },
          poolA: { value: new THREE.Vector4(0, 0, 1, 1) },
          poolAColor: { value: new THREE.Color() },
          poolB: { value: new THREE.Vector4(0, 0, 1, 1) },
          poolBColor: { value: new THREE.Color() },
          gloss: { value: 1 },
        },
        vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld; void main(){ vUv = textureMatrix * vec4(position, 1.0); vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: FLOOR,
      },
    });
    m.rotation.x = -Math.PI / 2;
    return m;
  }, []);
  const u = (mesh.material as THREE.ShaderMaterial).uniforms;
  u.tNoise!.value = ripple();
  (u.color!.value as THREE.Color).set("#020203");
  const put = (pool: Pool | undefined, key: "poolA" | "poolB") => {
    (u[key]!.value as THREE.Vector4).set(pool?.at[0] ?? 0, pool?.at[1] ?? 0, pool?.size[0] ?? 1, pool?.size[1] ?? 1);
    (u[`${key}Color`]!.value as THREE.Color).set(pool?.color ?? "#000").multiplyScalar(pool?.power ?? 0);
  };
  put(a, "poolA");
  put(b, "poolB");
  u.gloss!.value = gloss;
  return <primitive object={mesh} />;
};

const rounded = (rw: number, rh: number, rd: number, r = 0.03) => once(`rb${rw},${rh},${rd},${r}`, () => new RoundedBoxGeometry(rw, rh, rd, 5, r));

export const Slab: React.FC<{ size: V3; r?: number; at?: V3; rot?: V3; children: ReactNode }> = ({ size, r = 0.03, at, rot, children }) => (
  <mesh position={at} rotation={rot} geometry={rounded(...size, r)} castShadow receiveShadow>
    {children}
  </mesh>
);

const Metal: React.FC<{ color?: string; rough?: number; env?: number }> = ({ color = "#8F9298", rough = 0.42, env = 1 }) => (
  <meshStandardMaterial color={color} metalness={1} roughness={rough} roughnessMap={blasted()} envMapIntensity={env} />
);

const WALL = `
varying vec3 vPos;
uniform float time;
uniform float power;
uniform float red;
uniform float open;
uniform vec4 contact;
uniform vec3 cool;
uniform vec3 hot;
uniform sampler2D word;
uniform vec4 rect;
uniform float wordOn;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float n1(float x){ float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  float x = vPos.x;
  float y = vPos.y;
  float fil = pow(n1(x * 74.0 + 9.0), 5.0) * 1.7 + pow(n1(x * 27.0), 3.0) * 0.55 + pow(n1(x * 5.0 + time * 0.12), 2.0) * 0.3;
  float shimmer = n2(vec2(x * 11.0, y * 1.1 - time * 1.3));
  float fall = 0.1 + 0.95 * exp(-y * 0.72) + 2.2 * exp(-y * 16.0);
  float side = smoothstep(7.8, 5.0, abs(x));
  float top = smoothstep(5.2, 3.4, y);
  float base = (0.045 + fil * 0.62) * (0.55 + 0.7 * shimmer) * fall * side * top;
  vec2 q = vec2(x, y) - contact.xy;
  float d = length(q);
  float heat = exp(-d * d / (contact.z * contact.z)) * contact.w;
  float rings = (0.5 + 0.5 * sin(d * 46.0 - time * 9.0)) * exp(-d * 2.6) * contact.w;
  float R = open * 6.5;
  float inside = open > 0.001 ? smoothstep(R + 0.25, R - 0.25, d) : 0.0;
  float edge = exp(-pow((d - R) / 0.09, 2.0)) * step(0.001, open) * (1.0 - open);
  float mask = 0.0;
  vec2 uv = (vec2(x, y) - rect.xy) / rect.zw + 0.5;
  if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) mask = texture2D(word, uv).g * wordOn;
  float amp = base * power * mix(1.0, 0.1, inside);
  float tone = clamp(red + heat * 1.5 + rings * 0.5, 0.0, 1.0);
  vec3 c = mix(cool, hot, tone) * amp * (1.0 + heat * 1.2);
  c += hot * (heat * 0.9 * (0.3 + fil * 0.9) + rings * 0.28 * fil) * (1.0 - inside);
  c += vec3(1.0, 0.98, 0.94) * edge * 3.4;
  c *= 1.0 - mask * 0.985;
  gl_FragColor = vec4(c, 1.0);
}`;

export type WallState = { power: number; red: number; open: number; contact: [number, number]; reach: number; heat: number; wordOn: number; solid?: number };

export const LightWall: React.FC<{ f: number; state: WallState; word: string }> = ({ f, state, word }) => {
  const tex = wordTexture(word, 720);
  const em = 0.64;
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: "varying vec3 vPos; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: WALL,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          time: { value: 0 },
          power: { value: 1 },
          red: { value: 0 },
          open: { value: 0 },
          contact: { value: new THREE.Vector4() },
          cool: { value: new THREE.Color(L.cool) },
          hot: { value: new THREE.Color("#FF2008") },
          word: { value: null },
          rect: { value: new THREE.Vector4() },
          wordOn: { value: 0 },
        },
      }),
    [],
  );
  const u = mat.uniforms;
  u.time!.value = f / 30;
  u.power!.value = state.power;
  u.red!.value = state.red;
  u.open!.value = state.open;
  (u.contact!.value as THREE.Vector4).set(state.contact[0], state.contact[1], state.reach, state.heat);
  u.word!.value = tex.map;
  (u.rect!.value as THREE.Vector4).set(0, 1.72, tex.w * em, tex.h * em);
  u.wordOn!.value = state.wordOn;
  return (
    <group>
      {state.solid ? (
        <mesh position={[0, 2.6, -0.02]} renderOrder={4}>
          <planeGeometry args={[16, 5.2]} />
          <meshBasicMaterial color="#020203" transparent opacity={state.solid} />
        </mesh>
      ) : null}
      <mesh position={[0, 2.6, 0]} material={mat} renderOrder={5}>
        <planeGeometry args={[16, 5.2]} />
      </mesh>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[16, 0.03, 0.2]} />
        <Metal color="#7C7F86" rough={0.35} />
      </mesh>
      <mesh position={[0, 0.029, 0]}>
        <boxGeometry args={[16, 0.004, 0.035]} />
        <meshBasicMaterial color={new THREE.Color(L.cool).lerp(new THREE.Color(L.red), state.red).multiplyScalar(0.4 + state.power * 3)} />
      </mesh>
    </group>
  );
};

export const Road: React.FC<{ from: number; to: number; x?: number; power: number; color?: string; lead?: number }> = ({ from, to, x = 0, power, color = "#FFFFFF", lead = 1 }) => {
  const end = mix(from, to, lead);
  const len = Math.abs(end - from);
  return (
    <group>
      <mesh position={[x, 0.004, (from + to) / 2]}>
        <boxGeometry args={[0.07, 0.008, Math.abs(to - from)]} />
        <Metal color="#50535A" rough={0.35} />
      </mesh>
      {len > 0.01 ? (
        <mesh position={[x, 0.01, (from + end) / 2]}>
          <boxGeometry args={[0.02, 0.006, len]} />
          <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(power)} />
        </mesh>
      ) : null}
    </group>
  );
};

type WordTex = { map: THREE.Texture; w: number; h: number };

const wordTexture = (text: string, weight = 700, px = 380, tracking = -0.032): WordTex =>
  once(`word-${text}-${weight}-${px}-${tracking}`, () => {
    const probe = makeCanvas(8, 8).getContext("2d")!;
    const set = (ctx: CanvasRenderingContext2D) => {
      ctx.font = `${weight} ${px}px ${DISPLAY}`;
      ctx.letterSpacing = `${px * tracking}px`;
    };
    set(probe);
    const pad = px * 0.08;
    const cw = Math.ceil(probe.measureText(text).width + pad * 2);
    const ch = Math.ceil(px * 1.24);
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, cw, ch);
    set(ctx);
    ctx.fillStyle = "#fff";
    ctx.fillText(text, pad, px * 0.95);
    return { map: asTexture(c, false), w: cw / px, h: ch / px };
  });

export const emWidth = (text: string, weight = 700) => wordTexture(text, weight).w - 0.16;

export const SignWord: React.FC<{ text: string; at: V3; em: number; color?: string; power?: number; weight?: number; align?: "left" | "center" | "right"; rot?: V3; opacity?: number }> = ({ text, at, em, color = "#FFFFFF", power = 1.6, weight = 700, align = "left", rot, opacity = 1 }) => {
  if (power * opacity <= 0.002) return null;
  const t = wordTexture(text, weight);
  const dx = align === "left" ? (t.w / 2 - 0.08) * em : align === "right" ? -(t.w / 2 - 0.08) * em : 0;
  return (
    <group position={at} rotation={rot}>
      <mesh position={[dx, 0, 0]} renderOrder={8}>
        <planeGeometry args={[t.w * em, t.h * em]} />
        <meshBasicMaterial alphaMap={t.map} color={new THREE.Color(color).multiplyScalar(power)} transparent opacity={opacity} alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export type SignRow = { text: string; at: number; color?: string }[];

export const Sign: React.FC<{ f: number; rows: SignRow[]; at: V3; em: number | number[]; lead?: number; gaps?: number[]; power?: number; rot?: V3; off?: number; weight?: number }> = ({ f, rows, at, em, lead = 0.98, gaps, power = 1.12, rot, off, weight = 700 }) => {
  let y = 0;
  const gone = off === undefined ? 0 : tween(f, off, off + 5, EASE.in);
  return (
    <group position={at} rotation={rot}>
      {rows.map((row, i) => {
        const size = Array.isArray(em) ? em[i]! : em;
        if (i > 0) y -= ((size + (Array.isArray(em) ? em[i - 1]! : em)) / 2) * lead + (gaps?.[i] ?? 0);
        let x = 0;
        return (
          <group key={i} position={[0, y, 0]}>
            {row.map((word) => {
              const here = x;
              x += (emWidth(word.text, weight) + 0.21) * size;
              const p = f < word.at ? 0 : settle(f, word.at - 1);
              return <SignWord key={word.text} text={word.text} at={[here, (p - 1) * 0.05, (1 - p) * -0.35]} em={size} weight={weight} color={word.color} power={power * (0.15 + 0.85 * p)} opacity={Math.min(1, p * 1.4) * (1 - gone)} />;
            })}
          </group>
        );
      })}
    </group>
  );
};

export const ENV = { w: 1.6, h: 1.06 };
const FACE = { w: 2048, h: Math.round((2048 * ENV.h) / ENV.w) };

const sheet = (outline: (u: number, v: number) => [number, number], lift: (x: number, y: number, u: number, v: number) => number, nx: number, ny: number, flip: boolean) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const [x, y] = outline(0.5 - 0.5 * Math.cos((i / nx) * Math.PI), j / ny);
      pos.push(x, y, lift(x, y, i / nx, j / ny) * (flip ? -1 : 1));
      uv.push(flip ? 0.5 - x / ENV.w : x / ENV.w + 0.5, y / ENV.h + 0.5);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const swell = (x: number, y: number) => 0.005 + 0.026 * (1 - Math.pow(Math.abs((2 * x) / ENV.w), 3)) * (1 - Math.pow(Math.abs((2 * y) / ENV.h), 3));

const envelopeGeometry = () =>
  once("envgeo", () => {
    const full = (u: number, v: number): [number, number] => {
      const r = 0.03;
      const x = (u - 0.5) * ENV.w;
      const y = (v - 0.5) * ENV.h;
      const ex = ENV.w / 2 - Math.abs(x);
      const pull = ex < r ? r - Math.sqrt(Math.max(0, r * r - (r - ex) * (r - ex))) : 0;
      return [x, y * (1 - pull / (ENV.h / 2))];
    };
    const flapDepth = ENV.h * 0.6;
    const flap = (u: number, v: number): [number, number] => {
      const k = 1 - v;
      const half = (ENV.w / 2 - 0.012) * (1 - k * 0.98) * (k > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.9) / 0.1, 2))) : 1);
      return [(u - 0.5) * 2 * half, ENV.h / 2 - 0.008 - k * flapDepth];
    };
    return {
      front: sheet(full, swell, 64, 44, false),
      back: sheet(full, swell, 64, 44, true),
      flap: sheet(flap, (x, y, _u, v) => swell(x, y) + 0.0035 + 0.016 * Math.pow(1 - v, 3), 40, 40, true),
    };
  });

const paperBase = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = L.paper;
  ctx.fillRect(0, 0, FACE.w, FACE.h);
  const g = ctx.createLinearGradient(0, 0, 0, FACE.h);
  g.addColorStop(0, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(120,112,100,0.14)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FACE.w, FACE.h);
};

const backTexture = () =>
  once("env-back", () => {
    const c = makeCanvas(FACE.w, FACE.h);
    const ctx = c.getContext("2d")!;
    paperBase(ctx);
    const tip: [number, number] = [FACE.w / 2, FACE.h * 0.46];
    const seam = (x0: number, y0: number, x1: number, y1: number, sx: number) => {
      ctx.save();
      ctx.filter = "blur(9px)";
      ctx.strokeStyle = "rgba(40,36,48,0.34)";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(x0 + sx, y0 + 12);
      ctx.lineTo(x1 + sx, y1 + 12);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "rgba(60,54,62,0.42)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - 4);
      ctx.lineTo(x1, y1 - 4);
      ctx.stroke();
    };
    seam(8, FACE.h - 20, tip[0] - 130, tip[1] + 60, 10);
    seam(FACE.w - 8, FACE.h - 20, tip[0] + 130, tip[1] + 60, 10);
    ctx.save();
    ctx.filter = "blur(16px)";
    ctx.fillStyle = "rgba(30,26,40,0.5)";
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.lineTo(FACE.w - 4, 24);
    ctx.lineTo(FACE.w / 2 + 40, FACE.h * 0.622);
    ctx.lineTo(FACE.w / 2 - 14, FACE.h * 0.622);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return asTexture(c);
  });

const flapTexture = () =>
  once("env-flap", () => {
    const c = makeCanvas(FACE.w, FACE.h);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FBFAF7";
    ctx.fillRect(0, 0, FACE.w, FACE.h);
    const g = ctx.createLinearGradient(0, 0, 0, FACE.h * 0.62);
    g.addColorStop(0, "rgba(120,112,110,0.16)");
    g.addColorStop(0.12, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(90,84,96,0.1)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FACE.w, FACE.h);
    return asTexture(c);
  });

const drawSender = (ctx: CanvasRenderingContext2D, sender: string) => {
  let size = 250;
  const width = 1770;
  ctx.font = `680 ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.045}px`;
  size = Math.min(size, (size * width) / ctx.measureText(sender).width);
  ctx.font = `680 ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.045}px`;
  ctx.fillText(sender, 136, 800);
};

const stamp = (ctx: CanvasRenderingContext2D, x: number, y: number, sw: number, sh: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(30,26,40,0.4)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 5;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  const n = 9;
  const m = 11;
  const r = sw / n / 2;
  ctx.moveTo(0, 0);
  for (let i = 0; i < n; i++) ctx.arc((i + 0.5) * (sw / n), 0, r * 0.62, Math.PI, 0, true);
  ctx.lineTo(sw, 0);
  for (let i = 0; i < m; i++) ctx.arc(sw, (i + 0.5) * (sh / m), r * 0.62, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(sw, sh);
  for (let i = n - 1; i >= 0; i--) ctx.arc((i + 0.5) * (sw / n), sh, r * 0.62, 0, Math.PI, true);
  ctx.lineTo(0, sh);
  for (let i = m - 1; i >= 0; i--) ctx.arc(0, (i + 0.5) * (sh / m), r * 0.62, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.rect(30, 30, sw - 60, sh - 60);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 30, 0, sh);
  g.addColorStop(0, "#E4572E");
  g.addColorStop(0.55, "#F2A65A");
  g.addColorStop(1, "#F7D08A");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, sw, sh);
  ctx.fillStyle = "#FFF6E3";
  ctx.beginPath();
  ctx.arc(sw * 0.62, sh * 0.4, sw * 0.13, 0, Math.PI * 2);
  ctx.fill();
  [["#7A3B52", 0.62, 0.1, 1.4], ["#4C2B48", 0.74, 0.07, 3.1], ["#2A1F38", 0.86, 0.05, 5]].forEach(([col, base, amp, ph]) => {
    ctx.fillStyle = col as string;
    ctx.beginPath();
    ctx.moveTo(0, sh);
    for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40) * sw, sh * ((base as number) + Math.sin((i / 40) * 5 + (ph as number)) * (amp as number)));
    ctx.lineTo(sw, sh);
    ctx.fill();
  });
  ctx.restore();
};

const frontTexture = (sender: string) =>
  once(`env-front-${sender}`, () => {
    const c = makeCanvas(FACE.w, FACE.h);
    const ctx = c.getContext("2d")!;
    paperBase(ctx);
    ctx.fillStyle = L.inkSoft;
    ctx.font = `600 104px ${DISPLAY}`;
    ctx.letterSpacing = "-3px";
    ctx.fillText("From", 146, 520);
    ctx.fillText("To Priya Nair, Head of Sales", 146, 1120);
    ctx.fillStyle = L.ink;
    drawSender(ctx, sender);
    stamp(ctx, FACE.w - 146 - 300, 118, 300, 366);
    return asTexture(c);
  });

const senderMask = (sender: string) =>
  once(`env-mask-${sender}`, () => {
    const c = makeCanvas(FACE.w, FACE.h);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, FACE.w, FACE.h);
    ctx.fillStyle = "#fff";
    drawSender(ctx, sender);
    return asTexture(c, false);
  });

const SCAN = `
varying vec2 vUv;
uniform sampler2D map;
uniform float scan;
uniform float beam;
uniform float power;
uniform vec3 ink;
uniform vec3 light;
void main(){
  float m = texture2D(map, vUv).g * step(vUv.x, scan);
  float d = abs(vUv.x - scan);
  float line = exp(-d * 420.0) * 3.2 + exp(-d * 44.0) * 0.5 * step(vUv.x, scan) + exp(-d * 120.0) * 0.5;
  vec3 c = ink * m * power + light * line * beam;
  gl_FragColor = vec4(c, m);
}`;

const BURN = `
varying vec2 vUv;
uniform float side;
uniform float amount;
uniform float time;
uniform vec3 tone;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  float d = side > 0.5 ? 1.0 - vUv.x : vUv.x;
  d += (n2(vec2(vUv.y * 9.0, time * 0.9)) - 0.5) * 0.05 + (n2(vec2(vUv.y * 40.0, time * 2.0)) - 0.5) * 0.012;
  float glow = exp(-max(d, 0.0) * 7.5) * 0.62 + exp(-max(d, 0.0) * 55.0) * 3.0;
  gl_FragColor = vec4(tone * glow * amount, 1.0);
}`;

const UV_VERT = "varying vec2 vUv; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position + normal * 0.0016, 1.0); gl_Position = projectionMatrix * p; }";

const useShader = (fragmentShader: string, uniforms: Record<string, unknown>, blending: THREE.Blending, premultiplied = false) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: UV_VERT, fragmentShader, transparent: true, depthWrite: false, blending, premultipliedAlpha: premultiplied, uniforms: Object.fromEntries(Object.keys(uniforms).map((k) => [k, { value: null }])) }),
    [],
  );
  Object.entries(uniforms).forEach(([k, v]) => {
    mat.uniforms[k]!.value = v;
  });
  return mat;
};

export type Scan = { at: number; beam: number; color: string; light: string; power?: number };

export const Envelope: React.FC<{ f: number; sender: string; pos?: V3; rot?: V3; scale?: number; thin?: number; burn?: number; burnTone?: string; scan?: Scan }> = ({ f, sender, pos, rot, scale = 1, thin = 1, burn = 0, burnTone = L.red, scan }) => {
  const g = envelopeGeometry();
  const scanMat = useShader(
    SCAN,
    { map: senderMask(sender), scan: scan?.at ?? 0, beam: scan?.beam ?? 0, power: scan?.power ?? 1, ink: new THREE.Color(scan?.color ?? L.red), light: new THREE.Color(scan?.light ?? L.red) },
    THREE.NormalBlending,
    true,
  );
  const burnBack = useShader(BURN, { side: 1, amount: burn, time: f / 30, tone: new THREE.Color(burnTone) }, THREE.AdditiveBlending);
  const paper = { roughness: 0.82, bumpMap: fibre(), bumpScale: 0.16, envMapIntensity: 0.8 };
  return (
    <group position={pos} rotation={rot} scale={[scale, scale, scale * thin]}>
      <mesh geometry={g.front} castShadow receiveShadow>
        <meshStandardMaterial map={frontTexture(sender)} {...paper} />
      </mesh>
      <mesh geometry={g.back} castShadow receiveShadow>
        <meshStandardMaterial map={backTexture()} {...paper} />
      </mesh>
      <mesh geometry={g.flap} castShadow receiveShadow>
        <meshStandardMaterial map={flapTexture()} side={THREE.DoubleSide} {...paper} />
      </mesh>
      {scan ? <mesh geometry={g.front} material={scanMat} renderOrder={6} /> : null}
      {burn > 0 ? <mesh geometry={g.back} material={burnBack} renderOrder={6} /> : null}
      {burn > 0 ? <mesh geometry={g.flap} material={burnBack} renderOrder={7} /> : null}
    </group>
  );
};

export const Sparks: React.FC<{ f: number; at: V3; spread: number; amount: number; color?: string }> = ({ f, at, spread, amount, color = "#FF6A2A" }) => (
  <group>
    {Array.from({ length: 46 }, (_, i) => {
      const life = 14 + random(`sl${i}`) * 26;
      const k = ((f + random(`so${i}`) * life) % life) / life;
      const turn = Math.floor((f + random(`so${i}`) * life) / life);
      const r = (key: string) => random(`${key}${i}-${turn}`);
      const vx = (r("x") - 0.5) * 1.5;
      const vy = 0.1 + r("y") * 0.9;
      const vz = r("z") * 0.95;
      const s = (0.014 + r("s") * 0.03) * (1 - k * 0.6);
      return (
        <sprite key={i} position={[at[0] + vx * k * 0.6, at[1] + (r("o") - 0.5) * spread + vy * k - k * k * 0.7, at[2] + vz * k * 0.8]} scale={[s, s, 1]} renderOrder={9}>
          <spriteMaterial map={softDot()} color={new THREE.Color(color).multiplyScalar(7 * (1 - k) * amount)} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

export const Dust: React.FC<{ f: number; center: V3; size: V3; color: string; power: number; count?: number }> = ({ f, center, size, color, power, count = 120 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`dust${k}${i}`);
    pos[i * 3] = center[0] + (r("x") - 0.5) * size[0] + Math.sin(f * 0.013 + i) * 0.08;
    pos[i * 3 + 1] = center[1] + (r("y") - 0.5) * size[1] + Math.sin(f * 0.009 + i * 3) * 0.08;
    pos[i * 3 + 2] = center[2] + (r("z") - 0.5) * size[2] + Math.cos(f * 0.011 + i * 2) * 0.08;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={9} frustumCulled={false}>
      <pointsMaterial map={softDot()} color={new THREE.Color(color).multiplyScalar(power)} size={0.02} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const plateTexture = () =>
  once("plate", () => {
    const cw = 2048;
    const ch = 640;
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#D8B06A";
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = "rgba(60,36,10,0.55)";
    ctx.lineWidth = 7;
    ctx.strokeRect(44, 44, cw - 88, ch - 88);
    const line = (text: string, size: number, y: number, weight: number) => {
      ctx.font = `${weight} ${size}px ${DISPLAY}`;
      ctx.letterSpacing = `${-size * 0.035}px`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,238,196,0.9)";
      ctx.fillText(text, cw / 2 + 4, y + 5);
      ctx.fillStyle = "#1E1206";
      ctx.fillText(text, cw / 2, y);
    };
    line("Priya Nair", 320, 340, 680);
    line("Head of Sales", 138, 530, 560);
    return asTexture(c);
  });

export const DESK = { y: 0.98, z: -4.3 };

export const Room: React.FC<{ power: number }> = ({ power }) => {
  const wood = walnut();
  const slat = once("slat", () => new RoundedBoxGeometry(0.15, 4.4, 0.09, 2, 0.012));
  return (
    <group>
      <mesh position={[0, 2.2, -7.05]} receiveShadow>
        <planeGeometry args={[9, 4.6]} />
        <meshStandardMaterial color="#2A1A10" roughness={0.9} />
      </mesh>
      {Array.from({ length: 33 }, (_, i) => (
        <mesh key={i} geometry={slat} position={[(i - 16) * 0.215, 2.2, -6.96]} receiveShadow>
          <meshStandardMaterial map={wood} color="#C98A58" roughness={0.6} />
        </mesh>
      ))}
      <Slab size={[4.6, 0.09, 1.5]} r={0.02} at={[0, DESK.y - 0.045, DESK.z - 0.35]}>
        <meshStandardMaterial map={wood} color="#E2A873" roughness={0.34} roughnessMap={brushed()} />
      </Slab>
      <Slab size={[4.3, 0.8, 0.06]} r={0.02} at={[0, 0.5, DESK.z - 0.1]}>
        <meshStandardMaterial map={wood} color="#A56B42" roughness={0.5} />
      </Slab>
      <group position={[0, DESK.y + 0.29, DESK.z + 0.1]} rotation={[-0.2, 0, 0]}>
        <Slab size={[1.92, 0.6, 0.05]} r={0.018} at={[0, 0, 0]}>
          <meshStandardMaterial color="#B98D48" metalness={1} roughness={0.3} />
        </Slab>
        <mesh position={[0, 0, 0.0262]} receiveShadow>
          <planeGeometry args={[1.88, 0.5875]} />
          <meshStandardMaterial map={plateTexture()} metalness={0.55} roughness={0.42} roughnessMap={brushed()} envMapIntensity={1.6} emissive="#FFB060" emissiveMap={plateTexture()} emissiveIntensity={0.16 * power} />
        </mesh>
      </group>
      <Slab size={[1.98, 0.05, 0.26]} r={0.012} at={[0, DESK.y + 0.025, DESK.z + 0.08]}>
        <meshStandardMaterial map={wood} color="#8A5834" roughness={0.4} />
      </Slab>
      <group position={[LAMP[0], DESK.y, LAMP[2]]}>
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.04, 48]} />
          <meshStandardMaterial color="#C39A56" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.8, 20]} />
          <meshStandardMaterial color="#C39A56" metalness={1} roughness={0.26} />
        </mesh>
        <mesh position={[0, 1.03, 0]}>
          <cylinderGeometry args={[0.24, 0.42, 0.5, 64, 1, true]} />
          <meshStandardMaterial color="#5A3A22" roughness={0.9} side={THREE.DoubleSide} emissive="#FF9A48" emissiveMap={shadeGlow()} emissiveIntensity={2.6 * power} />
        </mesh>
      </group>
      <group position={[0.62, 1.16, -5.7]} rotation={[-0.1, -0.16, 0]}>
        {[0, 0.36, 0.72].map((y, i) => (
          <Slab key={y} size={[1.02 - i * 0.03, 0.35, 0.2]} r={0.085} at={[0, y, 0]}>
            <meshStandardMaterial color="#3B2014" roughness={0.42} bumpMap={fibre()} bumpScale={0.6} />
          </Slab>
        ))}
        {[-0.54, 0.54].map((x) => (
          <mesh key={x} position={[x, 0.36, -0.02]}>
            <cylinderGeometry args={[0.022, 0.022, 1.15, 20]} />
            <meshStandardMaterial color="#C39A56" metalness={1} roughness={0.26} />
          </mesh>
        ))}
      </group>
      <group position={[1.42, DESK.y, DESK.z - 0.05]}>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.11, 0.3, 48]} />
          <meshStandardMaterial color="#E9E2D6" roughness={0.35} />
        </mesh>
        <mesh position={[0.15, 0.16, 0]} castShadow>
          <torusGeometry args={[0.075, 0.018, 14, 36]} />
          <meshStandardMaterial color="#E9E2D6" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

const shadeGlow = () =>
  once("shade", () => {
    const c = makeCanvas(16, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#A05A28");
    g.addColorStop(0.7, "#FFD49A");
    g.addColorStop(1, "#FFF0CC");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 256);
    return asTexture(c);
  });

const replyTexture = () =>
  once("reply", () => {
    const c = makeCanvas(FACE.w, 1240);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FCFBF8";
    ctx.fillRect(0, 0, FACE.w, 1240);
    ctx.fillStyle = L.green;
    ctx.fillRect(0, 0, FACE.w, 292);
    ctx.fillStyle = "#fff";
    ctx.font = `680 148px ${DISPLAY}`;
    ctx.letterSpacing = "-6px";
    ctx.fillText("Priya Nair replied", 136, 200);
    ctx.fillStyle = L.ink;
    ctx.font = `700 370px ${DISPLAY}`;
    ctx.letterSpacing = "-19px";
    ctx.fillText("Sure,", 122, 660);
    ctx.font = `700 236px ${DISPLAY}`;
    ctx.letterSpacing = "-12px";
    ctx.fillText("Thursday works?", 128, 1010);
    return asTexture(c);
  });

export const ReplyCard: React.FC<{ pos: V3; rot: V3; scale?: number }> = ({ pos, rot, scale = 1 }) => (
  <group position={pos} rotation={rot} scale={scale}>
    <Slab size={[1.62, 0.99, 0.022]} r={0.01}>
      <meshStandardMaterial color="#F4F2EE" roughness={0.7} />
    </Slab>
    <mesh position={[0, 0, 0.0118]} receiveShadow>
      <planeGeometry args={[1.6, 0.969]} />
      <meshStandardMaterial map={replyTexture()} roughness={0.75} emissive="#FFFFFF" emissiveMap={replyTexture()} emissiveIntensity={0.22} />
    </mesh>
  </group>
);

const roundRect = (path: THREE.Shape | THREE.Path, cx: number, cy: number, rw: number, rh: number, r: number) => {
  const x = cx - rw / 2;
  const y = cy - rh / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + rw - r, y);
  path.absarc(x + rw - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + rw, y + rh - r);
  path.absarc(x + rw - r, y + rh - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + rh);
  path.absarc(x + r, y + rh - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
};

export const BLOCK = { w: 2.0, h: 1.98, d: 1.5, slots: [1.27, 0.8, 0.33], slotW: 1.78, slotH: 0.41, band: 1.725 };

const blockGeometry = () =>
  once("block", () => {
    const shell = (inset: number, depth: number, bevel: number) => {
      const s = new THREE.Shape();
      roundRect(s, 0, BLOCK.h / 2, BLOCK.w - inset - bevel * 2, BLOCK.h - inset - bevel * 2, 0.16);
      BLOCK.slots.forEach((y) => {
        const h = new THREE.Path();
        roundRect(h, 0, y, BLOCK.slotW + bevel * 2, BLOCK.slotH + bevel * 2, 0.06);
        s.holes.push(h);
      });
      const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 20 });
      g.translate(0, 0, bevel);
      return toCreasedNormals(g, 0.5);
    };
    const bezel = shell(0, 0.24, 0.016);
    bezel.translate(0, 0, BLOCK.d / 2 - 0.24);
    const neck = shell(0.05, 0.04, 0.002);
    neck.translate(0, 0, BLOCK.d / 2 - 0.27);
    const body = shell(0, BLOCK.d - 0.265, 0.016);
    body.translate(0, 0, -BLOCK.d / 2);
    return { bezel, neck, body };
  });

const logoTextures = () =>
  once("logo", () => {
    const cw = 2048;
    const ch = Math.round((cw * LOGO.h) / LOGO.w) + 60;
    const draw = (blur: number) => {
      const c = makeCanvas(cw, ch);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, cw, ch);
      if (blur) ctx.filter = `blur(${blur}px)`;
      if (logoImage) ctx.drawImage(logoImage, 30, 30, cw - 60, ((cw - 60) * LOGO.h) / LOGO.w);
      return c;
    };
    const sharp = draw(0);
    const src = draw(5).getContext("2d")!.getImageData(0, 0, cw, ch).data;
    const wide = draw(3).getContext("2d")!.getImageData(0, 0, cw, ch).data;
    const n = makeCanvas(cw, ch);
    const nctx = n.getContext("2d")!;
    const img = nctx.createImageData(cw, ch);
    const cut = makeCanvas(cw, ch);
    const cctx = cut.getContext("2d")!;
    const cimg = cctx.createImageData(cw, ch);
    const at = (x: number, y: number) => 1 - src[(Math.max(0, Math.min(ch - 1, y)) * cw + Math.max(0, Math.min(cw - 1, x))) * 4]! / 255;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const dx = (at(x + 1, y) - at(x - 1, y)) * 9;
        const dy = (at(x, y + 1) - at(x, y - 1)) * 9;
        const l = 1 / Math.hypot(dx, dy, 1);
        const i = (y * cw + x) * 4;
        img.data[i] = (-dx * l * 0.5 + 0.5) * 255;
        img.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
        img.data[i + 2] = (l * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
        const a = clamp01((wide[i]! / 255) * 9) * 255;
        cimg.data[i] = a;
        cimg.data[i + 1] = a;
        cimg.data[i + 2] = a;
        cimg.data[i + 3] = 255;
      }
    }
    nctx.putImageData(img, 0, 0);
    cctx.putImageData(cimg, 0, 0);
    return { fill: asTexture(sharp, false), normal: asTexture(n, false), cut: asTexture(cut, false), ratio: ch / cw };
  });

export type Slot = { out: number; heat: number; name: number };

const heatColor = (h: number) => {
  const gain = 0.7;
  const c = new THREE.Color("#2A0500");
  if (h <= 0.4) return c.lerp(new THREE.Color("#FF3408"), h / 0.4).multiplyScalar((0.3 + h * 4) * gain);
  if (h <= 0.75) return new THREE.Color("#FF3408").lerp(new THREE.Color("#FFA040"), (h - 0.4) / 0.35).multiplyScalar((1.9 + (h - 0.4) * 4) * gain);
  return new THREE.Color("#FFA040").lerp(new THREE.Color("#FFFFFF"), (h - 0.75) / 0.25).multiplyScalar((3.3 + (h - 0.75) * 3) * gain);
};

const Tray: React.FC<{ y: number; slot: Slot; name: string }> = ({ y, slot, name }) => {
  const z = BLOCK.d / 2 - 0.03 + slot.out * 0.46;
  const glow = heatColor(slot.heat);
  const t = wordTexture(name, 640);
  const em = 0.166;
  return (
    <group position={[0, y, z]}>
      <Slab size={[BLOCK.slotW - 0.03, BLOCK.slotH - 0.03, 0.05]} r={0.022}>
        <meshPhysicalMaterial color="#08080A" roughness={0.34} metalness={0} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={0.42} />
      </Slab>
      {[-1, 1].map((s) => (
        <Slab key={s} size={[0.04, BLOCK.slotH - 0.09, 1.1]} r={0.012} at={[s * (BLOCK.slotW / 2 - 0.05), -0.02, -0.57]}>
          <Metal color="#A4A7AD" rough={0.36} />
        </Slab>
      ))}
      <Slab size={[BLOCK.slotW - 0.08, 0.03, 1.1]} r={0.01} at={[0, -BLOCK.slotH / 2 + 0.04, -0.57]}>
        <meshStandardMaterial color="#1A1B1F" roughness={0.95} />
      </Slab>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[(random(`tx${i}${y}`) - 0.5) * 0.06, -0.12 + i * 0.044, -0.48 - random(`tz${i}${y}`) * 0.03]} rotation={[0, (random(`tr${i}${y}`) - 0.5) * 0.04, 0]} geometry={rounded(1.42, 0.026, 0.82, 0.008)} castShadow receiveShadow>
          <meshStandardMaterial color="#EFECE6" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.042, 0.0262]} renderOrder={4} visible={slot.name > 0.01}>
        <planeGeometry args={[t.w * em, t.h * em]} />
        <meshBasicMaterial alphaMap={t.map} transparent color={new THREE.Color("#FFFFFF").lerp(glow.clone().multiplyScalar(0.7), 1 - clamp01(slot.heat * 1.4 - 0.4)).multiplyScalar(0.05 + slot.name * 1.0)} alphaTest={0.02} />
      </mesh>
      <mesh position={[0, -0.128, 0.0245]}>
        <boxGeometry args={[1.5, 0.026, 0.006]} />
        <meshBasicMaterial color={glow} />
      </mesh>
      <mesh position={[0, -0.128, 0.03]} renderOrder={4}>
        <planeGeometry args={[1.74, 0.3]} />
        <meshBasicMaterial map={barGlow()} color={glow.clone().multiplyScalar(0.07)} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <pointLight position={[0, -0.24, -0.16]} color={new THREE.Color(glow).multiplyScalar(1 / Math.max(0.001, glow.r, glow.g, glow.b))} intensity={slot.heat * 0.42} decay={2} distance={2.6} />
    </group>
  );
};

export const Block: React.FC<{ slots: Slot[]; names: string[]; logo: number; at?: V3; yaw?: number }> = ({ slots, names, logo, at = [0, 0.03, 0], yaw = 0 }) => {
  const g = blockGeometry();
  const l = logoTextures();
  const lw = 1.4;
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <mesh geometry={g.body} castShadow receiveShadow>
        <Metal rough={0.46} />
      </mesh>
      <mesh geometry={g.neck}>
        <meshStandardMaterial color="#050506" roughness={0.7} />
      </mesh>
      <mesh geometry={g.bezel} castShadow receiveShadow>
        <Metal color="#9A9DA4" rough={0.4} />
      </mesh>
      {BLOCK.slots.map((y) => (
        <mesh key={y} position={[0, y, -0.1]}>
          <boxGeometry args={[BLOCK.slotW - 0.01, BLOCK.slotH - 0.01, 1.1]} />
          <meshStandardMaterial color="#030304" roughness={0.9} side={THREE.BackSide} />
        </mesh>
      ))}
      {BLOCK.slots.map((y, i) => (
        <Tray key={y} y={y} slot={slots[i]!} name={names[i]!} />
      ))}
      <mesh position={[0, BLOCK.band, BLOCK.d / 2 + 0.0008]} renderOrder={3}>
        <planeGeometry args={[lw, lw * l.ratio]} />
        <meshStandardMaterial color="#D9DCE2" metalness={1} roughness={0.24} normalMap={l.normal} normalScale={new THREE.Vector2(1.6, 1.6)} alphaMap={l.cut} transparent emissive="#FFFFFF" emissiveMap={l.fill} emissiveIntensity={logo} envMapIntensity={1.5} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.7, -0.012, 0.4]}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 32]} />
          <meshStandardMaterial color="#0A0A0B" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const OwnTile: React.FC<{ text: string; at: V3; yaw?: number; lit?: number }> = ({ text, at, yaw = 0, lit = 1 }) => {
  const t = wordTexture(text, 700);
  const em = 0.33;
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <Slab size={[2.02, 0.62, 0.5]} r={0.05} at={[0, 0.31, 0]}>
        <Metal color="#D5D7DC" rough={0.36} env={1.1} />
      </Slab>
      <mesh position={[0, 0.315, 0.2512]} renderOrder={4}>
        <planeGeometry args={[t.w * em, t.h * em]} />
        <meshBasicMaterial alphaMap={t.map} transparent color={new THREE.Color("#FFFFFF").multiplyScalar(1.5 * lit)} alphaTest={0.02} />
      </mesh>
    </group>
  );
};

export const Stage: React.FC<{ cam: Cam; look: Look; grade: Grade; children: ReactNode }> = ({ cam, look, grade, children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={Math.min(2, Math.max(1, window.devicePixelRatio))} shadows="percentage" gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: NEAR, far: FAR, position: [0, 2, 8] }}>
    <color attach="background" args={[L.void]} />
    <Rig cam={cam} />
    <Surround kind={look.env} power={look.envPower} turn={look.envTurn} />
    <Lights look={look} />
    {children}
    <Pipeline cam={cam} grade={grade} />
  </ThreeCanvas>
);

export type CaptionLine = { from: number; to: number; y?: number; words: { text: string; at: number }[] };

export const FilmCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1186 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: cur.y ?? y, display: "flex", justifyContent: "center", opacity: tween(f, cur.from, cur.from + 4) }}>
      <div style={{ background: "rgba(6,6,8,0.86)", borderRadius: 22, padding: "13px 32px 17px", fontFamily: FONT.display, fontWeight: 620, fontSize: 62, lineHeight: 1.14, letterSpacing: "-0.035em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.42)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

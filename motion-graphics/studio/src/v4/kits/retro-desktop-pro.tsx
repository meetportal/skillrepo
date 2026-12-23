import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const VW = 360;
export const VH = 420;
export const GLASS = { hw: 1.1, hh: (1.1 * VH) / VW, n: 14, bulge: 0.17 };

export const onGlass = (x: number, y: number): [number, number] => [(x / VW - 0.5) * 2 * GLASS.hw, (0.5 - y / VH) * 2 * GLASS.hh];

const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const canvas = (cw: number, ch: number) => {
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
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

const noise = (x: number, y: number, seed: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const [fx, fy] = [x - x0, y - y0];
  const [u, v] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)];
  const [a, b, c, d] = [lattice(x0, y0, seed), lattice(x0 + 1, y0, seed), lattice(x0, y0 + 1, seed), lattice(x0 + 1, y0 + 1, seed)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, seed + i * 17);
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return sum;
};

const pixels = (key: string, cw: number, ch: number, srgb: boolean, paint: (x: number, y: number) => [number, number, number]) =>
  once(key, () => {
    const c = canvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const [r, g, b] = paint(x, y);
        const i = (y * cw + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = texture(c, srgb);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  });

type Ring = { hw: number; hh: number; n: number; cy: number; z: number };

const superpoint = (j: number, seg: number, r: Ring): [number, number] => {
  const t = (j / seg) * Math.PI * 2 + 0.0007;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [Math.sign(c) * Math.abs(c) ** (2 / r.n) * r.hw, r.cy + Math.sign(s) * Math.abs(s) ** (2 / r.n) * r.hh];
};

const loft = (rings: Ring[], seg = 360, uvScale = 0.25) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  rings.forEach((r) => {
    for (let j = 0; j < seg; j++) {
      const [x, y] = superpoint(j, seg, r);
      pos.push(x, y, r.z);
      uv.push(x * uvScale + 0.5, y * uvScale + 0.5 - r.z * uvScale);
    }
  });
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const [a, b] = [i * seg + j, i * seg + ((j + 1) % seg)];
      index.push(a, a + seg, b, b, a + seg, b + seg);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
};

const FACE = 0.3;
const CASE = { hw: 1.56, top: 1.74, bottom: -1.96 };
const caseRing = (inset: number, z: number): Ring => ({ hw: CASE.hw - inset, hh: (CASE.top - CASE.bottom) / 2 - inset, cy: (CASE.top + CASE.bottom) / 2, n: 18, z });
const mouthRing = (grow: number, z: number): Ring => ({ hw: GLASS.hw + grow, hh: GLASS.hh + grow, cy: 0, n: 14, z });

const arc = (count: number, make: (c: number, s: number) => Ring) => Array.from({ length: count + 1 }, (_, i) => make(Math.cos((i / count) * Math.PI * 0.5), Math.sin((i / count) * Math.PI * 0.5)));

const mouthGeometry = () => once("mouth", () => loft([mouthRing(0.0, -0.1), mouthRing(0.012, -0.08), mouthRing(0.03, -0.01), mouthRing(0.09, FACE - 0.12), mouthRing(0.108, FACE - 0.066), ...arc(8, (c, s) => mouthRing(0.108 + (1 - c) * 0.06, FACE - 0.06 + s * 0.06))]));

const shellGeometry = () =>
  once("shell", () =>
    loft([
      ...[0.168, 0.176, 0.26].map((g) => mouthRing(g, FACE)),
      ...[0.13, 0.09].map((i) => caseRing(i, FACE)),
      ...arc(8, (c, s) => caseRing(0.085 * (1 - s), FACE - 0.085 + c * 0.085)),
      caseRing(0, FACE - 0.1),
      caseRing(0, -0.04),
      caseRing(0.018, -0.05),
      caseRing(0.018, -0.08),
      caseRing(0, -0.09),
      caseRing(0.01, -0.5),
      caseRing(0.14, -1.0),
      caseRing(0.42, -2.1),
      caseRing(0.5, -2.2),
      caseRing(1.4, -2.21),
    ]),
  );

const plasticSkin = () =>
  pixels("plasticSkin", 1024, 1024, true, (x, y) => {
    const stain = fbm(x / 210, y / 260, 3, 4);
    const speck = noise(x / 1.4, y / 1.4, 41) > 0.93 ? -10 : 0;
    const k = 0.9 + stain * 0.2;
    return [238 * k + speck, 222 * k + speck - stain * 6, 184 * k + speck - stain * 22];
  });

const plasticBump = () => {
  const t = pixels("plasticBump", 512, 512, false, (x, y) => {
    const v = 90 + noise(x / 2.2, y / 2.2, 5) * 90 + noise(x / 1.1, y / 1.1, 9) * 60;
    return [v, v, v];
  });
  t.repeat.set(5, 5);
  return t;
};

const Plastic: React.FC<{ color?: string; rough?: number; side?: THREE.Side }> = ({ color = "#FFFFFF", rough = 0.5, side = THREE.FrontSide }) => (
  <meshPhysicalMaterial color={color} map={plasticSkin()} bumpMap={plasticBump()} bumpScale={0.5} roughness={rough} clearcoat={0.22} clearcoatRoughness={0.45} side={side} />
);

const POS_VERT = `
varying vec2 vUv;
varying vec3 vLoc;
varying vec3 vPos;
varying vec3 vNor;
void main() {
  vUv = uv;
  vLoc = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  vNor = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const SPILL_FRAG = `
uniform sampler2D glow;
uniform vec2 half_;
uniform float gain;
varying vec3 vLoc;
varying vec3 vPos;
varying vec3 vNor;
void main() {
  vec2 p = vLoc.xy;
  vec2 q = clamp(p, -half_, half_);
  vec2 over = p - q;
  float d = length(over);
  vec2 m = q - over * 1.6;
  vec2 uv = clamp(m / half_ * 0.5 + 0.5, 0.02, 0.98);
  vec3 c = texture2D(glow, uv).rgb;
  c = c * c;
  vec3 n = normalize(vNor);
  vec3 toGlass = normalize(vec3(-over / max(d, 0.001), 0.35));
  float face = clamp(dot(n, toGlass) * 0.9 + 0.12, 0.0, 1.0);
  float fall = exp(-d * 6.0) * 0.95 + exp(-d * 1.6) * 0.09;
  vec3 dir = normalize(vPos - cameraPosition);
  float fres = pow(1.0 - max(0.0, dot(-dir, n)), 2.0);
  gl_FragColor = vec4(c * vec3(0.95, 0.9, 0.74) * fall * (face * 1.25 + fres * 0.5) * gain, 1.0);
}`;

const CRT_FRAG = `
uniform sampler2D map;
uniform sampler2D glow;
uniform sampler2D dust;
uniform vec2 res;
uniform vec2 half_;
uniform float corner;
uniform float power;
uniform float time;
uniform float tear;
uniform float room;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNor;
float pane(vec2 p, vec2 c, vec2 h, float s) {
  vec2 d = smoothstep(h + s, h - s, abs(p - c));
  return d.x * d.y;
}
vec3 crisp(vec2 uv) {
  vec2 p = uv * res;
  vec2 seam = floor(p + 0.5);
  vec2 w = max(fwidth(p), vec2(0.0001));
  p = seam + clamp((p - seam) / w, -0.5, 0.5);
  return textureLod(map, p / res, 0.0).rgb;
}
void main() {
  vec2 uv = vUv;
  vec2 c = uv * 2.0 - 1.0;
  float band = floor(uv.y * 38.0);
  uv.x += tear * (fract(sin(band * 91.7 + floor(time)) * 437.5) - 0.5) * 0.12;
  float fringe = (0.12 + dot(c, c) * 0.34) / res.x;
  vec3 col = vec3(crisp(uv + vec2(fringe, 0.0)).r, crisp(uv).g, crisp(uv - vec2(fringe, 0.0)).b);
  vec3 halo = texture2D(glow, uv).rgb;
  float lum = dot(col, vec3(0.3, 0.6, 0.1));
  float lines = 0.5 + 0.5 * cos(uv.y * res.y * 3.14159265);
  col *= 1.0 - (0.105 - lum * 0.045) * lines;
  col = col * 0.93 + halo * halo * 0.26;
  float hum = smoothstep(0.16, 0.0, abs(fract(uv.y + time * 0.0042) - 0.5));
  col *= 1.0 + 0.028 * hum;
  col *= 1.0 - 0.3 * smoothstep(0.5, 1.5, length(c * vec2(0.92, 0.95)));
  float r = pow(pow(abs(c.x), corner) + pow(abs(c.y), corner), 1.0 / corner);
  float edge = smoothstep(1.0, 0.986, r);
  col *= edge * power;
  vec3 dir = normalize(vPos - cameraPosition);
  vec3 n = normalize(vNor);
  vec3 rf = reflect(dir, n);
  vec2 q = rf.xy / max(0.2, rf.z);
  float win = 0.0;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 3; j++) win += pane(q + vec2(q.y * 0.1, 0.0), vec2(0.25 + float(i) * 0.105, 0.115 + float(j) * 0.085), vec2(0.046, 0.036), 0.005);
  float lamp = smoothstep(0.2, 0.0, length((q - vec2(-0.3, 0.33)) * vec2(1.0, 1.35)));
  float key = smoothstep(-0.24, -0.4, q.y) * 0.4;
  vec3 d = texture2D(dust, vUv).rgb;
  float sheen = smoothstep(0.75, -0.3, vUv.x + (1.0 - vUv.y) * 0.9);
  vec3 refl = vec3(0.5, 0.68, 1.0) * win * 0.125 + vec3(1.0, 0.74, 0.42) * (lamp * 0.2 + sheen * 0.04 + key * 0.05);
  refl += d.r * vec3(1.0, 0.9, 0.76) * (0.035 + lamp * 0.4 + win * 0.12) + d.g * vec3(1.0, 0.94, 0.85) * (0.012 + lamp * 0.1 + win * 0.05);
  refl += pow(1.0 - max(0.0, dot(-dir, n)), 4.0) * vec3(0.4, 0.44, 0.5) * 0.4;
  float seal = smoothstep(1.03, 1.0, r);
  gl_FragColor = vec4(col + vec3(0.012, 0.016, 0.018) + refl * room * seal, 1.0);
}`;

const glassGeometry = () =>
  once("glass", () => {
    const RINGS = 40;
    const SEG = 220;
    const pos: number[] = [0, 0, GLASS.bulge];
    const uv: number[] = [0.5, 0.5];
    const nor: number[] = [0, 0, 1];
    const index: number[] = [];
    for (let i = 1; i <= RINGS; i++) {
      for (let j = 0; j < SEG; j++) {
        const s = i / RINGS;
        const [px, py] = superpoint(j, SEG, { hw: GLASS.hw * 1.012, hh: GLASS.hh * 1.012, n: GLASS.n * (0.2 + 0.8 * s), cy: 0, z: 0 });
        const [x, y] = [px * s, py * s];
        const [u, v] = [x / GLASS.hw, y / GLASS.hh];
        pos.push(x, y, GLASS.bulge * (1 - 0.5 * (u * u + v * v)));
        uv.push(u * 0.5 + 0.5, v * 0.5 + 0.5);
        const nn = new THREE.Vector3((GLASS.bulge * u) / GLASS.hw, (GLASS.bulge * v) / GLASS.hh, 1).normalize();
        nor.push(nn.x, nn.y, nn.z);
      }
    }
    for (let j = 0; j < SEG; j++) index.push(0, 1 + j, 1 + ((j + 1) % SEG));
    for (let i = 0; i < RINGS - 1; i++) {
      for (let j = 0; j < SEG; j++) {
        const [a, b] = [1 + i * SEG + j, 1 + i * SEG + ((j + 1) % SEG)];
        index.push(a, a + SEG, b, b, a + SEG, b + SEG);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(index);
    return g;
  });

const dustMap = () =>
  once("dust", () => {
    const [cw, ch] = [1400, 1633];
    const c = canvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) {
      const [x, y, a] = [random(`fx${i}`) * cw, random(`fy${i}`) * ch, random(`fa${i}`) * 3];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      for (let k = 0; k < 9; k++) {
        ctx.strokeStyle = `rgba(0,${90 + k * 6},0,0.4)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, k * 2, 6 + k * 6, 9 + k * 8, 0, Math.PI, Math.PI * 2.1);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < 5; i++) {
      const [x, y] = [random(`wx${i}`) * cw, random(`wy${i}`) * ch];
      const g = ctx.createRadialGradient(x, y, 20, x, y, 330);
      g.addColorStop(0, "rgba(0,120,0,0.55)");
      g.addColorStop(1, "rgba(0,120,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
    }
    for (let i = 0; i < 620; i++) {
      const [x, y, r] = [random(`px${i}`) * cw, random(`py${i}`) * ch, 0.7 + random(`pr${i}`) ** 5 * 2.6];
      ctx.fillStyle = `rgba(${120 + random(`po${i}`) * 135},0,0,${0.3 + random(`pa${i}`) * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    for (let i = 0; i < 34; i++) {
      const [x, y, a, l] = [random(`hx${i}`) * cw, random(`hy${i}`) * ch, random(`ha${i}`) * 6.3, 14 + random(`hl${i}`) * 46];
      ctx.strokeStyle = `rgba(210,0,0,${0.25 + random(`ho${i}`) * 0.4})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * l + 9, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.4, y + Math.sin(a + 0.7) * l * 1.4);
      ctx.stroke();
    }
    return texture(c, false);
  });

export type Picture = { screen: HTMLCanvasElement; glow: HTMLCanvasElement; tone: { top: THREE.Color; low: THREE.Color } };

export const develop = (screen: HTMLCanvasElement): Picture => {
  const small = once("glowSmall", () => canvas(90, 105));
  const glow = once("glowSoft", () => canvas(90, 105));
  const sctx = small.getContext("2d")!;
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(screen, 0, 0, 90, 105);
  const gctx = glow.getContext("2d", { willReadFrequently: true })!;
  gctx.filter = "blur(5px)";
  gctx.drawImage(small, -4, -4, 98, 113);
  gctx.filter = "none";
  const mean = (y0: number, y1: number) => {
    const d = gctx.getImageData(0, y0, 90, y1 - y0).data;
    let [r, g, b] = [0, 0, 0];
    for (let i = 0; i < d.length; i += 16) {
      r += d[i]!;
      g += d[i + 1]!;
      b += d[i + 2]!;
    }
    const n = (d.length / 16) * 255;
    return new THREE.Color().setRGB(r / n, g / n, b / n, THREE.SRGBColorSpace);
  };
  return { screen, glow, tone: { top: mean(8, 52), low: mean(56, 100) } };
};

const Tube: React.FC<{ picture: Picture; power: number; time: number; tear: number; room: number; spill: number }> = ({ picture, power, time, tear, room, spill }) => {
  const [glass, bloom] = useMemo(() => {
    const map = new THREE.CanvasTexture(picture.screen);
    map.colorSpace = THREE.NoColorSpace;
    map.generateMipmaps = false;
    map.minFilter = THREE.LinearFilter;
    const glow = new THREE.CanvasTexture(picture.glow);
    glow.colorSpace = THREE.NoColorSpace;
    glow.generateMipmaps = false;
    glow.minFilter = THREE.LinearFilter;
    const half_ = { value: new THREE.Vector2(GLASS.hw, GLASS.hh) };
    return [
      new THREE.ShaderMaterial({
        uniforms: { map: { value: map }, glow: { value: glow }, dust: { value: dustMap() }, res: { value: new THREE.Vector2(VW, VH) }, half_, corner: { value: GLASS.n }, power: { value: 1 }, time: { value: 0 }, tear: { value: 0 }, room: { value: 1 } },
        vertexShader: POS_VERT,
        fragmentShader: CRT_FRAG,
      }),
      new THREE.ShaderMaterial({ uniforms: { glow: { value: glow }, half_, gain: { value: 1 } }, vertexShader: POS_VERT, fragmentShader: SPILL_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    ];
  }, [picture.screen, picture.glow]);
  (glass.uniforms.map!.value as THREE.Texture).needsUpdate = true;
  (glass.uniforms.glow!.value as THREE.Texture).needsUpdate = true;
  glass.uniforms.power!.value = power;
  glass.uniforms.time!.value = time;
  glass.uniforms.tear!.value = tear;
  glass.uniforms.room!.value = room;
  bloom.uniforms.gain!.value = spill * power;
  return (
    <>
      <mesh geometry={glassGeometry()} material={glass} />
      <mesh geometry={mouthGeometry()} material={bloom} renderOrder={3} />
      <mesh geometry={shellGeometry()} material={bloom} renderOrder={3} />
    </>
  );
};

const label = (key: string, cw: number, ch: number, draw: (ctx: CanvasRenderingContext2D) => void) =>
  once(`label${key}`, () => {
    const c = canvas(cw, ch);
    draw(c.getContext("2d")!);
    return texture(c);
  });

const badge = () =>
  label("badge", 900, 200, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, "#E9E4D6");
    g.addColorStop(0.5, "#BDB6A4");
    g.addColorStop(1, "#D8D2C1");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 900, 200);
    ["#C8372D", "#E88A2C", "#E3BE3A", "#2B8F86"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(44 + i * 30, 46, 22, 108);
    });
    ctx.fillStyle = "#2A2924";
    ctx.textBaseline = "middle";
    ctx.font = `660 128px "${FONT.display}"`;
    ctx.letterSpacing = "2px";
    ctx.fillText("Pitara", 206, 106);
  });

const noteFace = () =>
  label("note", 512, 512, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 90, 512);
    g.addColorStop(0, "#EFC94A");
    g.addColorStop(0.25, "#FFE071");
    g.addColorStop(1, "#FFE98F");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#1E2A6B";
    ctx.textAlign = "center";
    ctx.save();
    ctx.translate(256, 290);
    ctx.rotate(-0.06);
    ctx.font = `700 176px "${FONT.hand}"`;
    ctx.fillText("reply", 0, -30);
    ctx.fillText("kab?", 0, 142);
    ctx.restore();
  });

const noteGeometry = () =>
  once("noteGeo", () => {
    const g = new THREE.PlaneGeometry(0.4, 0.4, 20, 20);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const t = Math.max(0, 0.5 - p.getY(i) / 0.4);
      p.setZ(i, t ** 2.4 * 0.07 + p.getX(i) * 0.02 * t);
    }
    g.translate(0, -0.2, 0);
    g.computeVertexNormals();
    return g;
  });

const Knob: React.FC<{ x: number; y: number; turn: number }> = ({ x, y, turn }) => (
  <group position={[x, y, FACE]} rotation={[Math.PI / 2, turn, 0]}>
    <mesh position={[0, 0.012, 0]}>
      <cylinderGeometry args={[0.098, 0.104, 0.024, 48]} />
      <meshStandardMaterial color="#26231E" roughness={0.8} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.074, 0.08, 0.11, 28, 1]} />
      <meshPhysicalMaterial color="#8E8672" roughness={0.42} clearcoat={0.4} flatShading />
    </mesh>
    <mesh position={[0, 0.117, -0.042]}>
      <boxGeometry args={[0.012, 0.004, 0.05]} />
      <meshBasicMaterial color="#F4EBD2" />
    </mesh>
  </group>
);

const lampDot = () =>
  once("lampDot", () => {
    const c = canvas(256, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.42)");
    g.addColorStop(0.5, "rgba(255,255,255,0.1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return texture(c);
  });

export type Note = { fall: number };

export const Computer: React.FC<{ picture: Picture; power: number; time: number; tear: number; room: number; spill: number; led: string; note: Note }> = ({ picture, power, time, tear, room, spill, led, note }) => {
  const drop = Math.max(0, note.fall);
  return (
    <group>
      <mesh geometry={shellGeometry()} castShadow receiveShadow>
        <Plastic />
      </mesh>
      <mesh geometry={mouthGeometry()} receiveShadow>
        <Plastic color="#D9D2C2" rough={0.38} />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[GLASS.hw * 2.04, GLASS.hh * 2.04]} />
        <meshBasicMaterial color="#030405" />
      </mesh>
      <Tube picture={picture} power={power} time={time} tear={tear} room={room} spill={spill} />
      <mesh position={[-0.71, -1.68, FACE + 0.008]}>
        <boxGeometry args={[0.735, 0.175, 0.016]} />
        <meshStandardMaterial color="#4A443A" roughness={0.6} />
      </mesh>
      <mesh position={[-0.71, -1.68, FACE + 0.02]}>
        <planeGeometry args={[0.72, 0.16]} />
        <meshPhysicalMaterial map={badge()} roughness={0.34} metalness={0.15} clearcoat={0.5} />
      </mesh>
      <Knob x={0.02} y={-1.68} turn={0.5} />
      <Knob x={0.26} y={-1.68} turn={-0.7} />
      <mesh position={[0.5, -1.68, FACE + 0.004]}>
        <boxGeometry args={[0.15, 0.09, 0.02]} />
        <meshStandardMaterial color="#1B1916" roughness={0.6} />
      </mesh>
      <mesh position={[0.5, -1.68, FACE + 0.02]}>
        <boxGeometry args={[0.11, 0.05, 0.016]} />
        <meshBasicMaterial color={led} toneMapped={false} />
      </mesh>
      <sprite position={[0.5, -1.68, FACE + 0.06]} scale={[0.62, 0.62, 1]}>
        <spriteMaterial map={lampDot()} color={led} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <group position={[0.87 + Math.sin(drop * 5) * 0.12, -1.5 - drop * drop * 2.4, FACE + 0.012 + drop * 0.9]} rotation={[-0.02 - drop * 2.2, drop * 0.8, -0.07 + drop * 0.9]}>
        <mesh geometry={noteGeometry()} castShadow receiveShadow>
          <meshStandardMaterial map={noteFace()} roughness={0.85} side={THREE.DoubleSide} emissive="#FFFFFF" emissiveMap={noteFace()} emissiveIntensity={0.08} />
        </mesh>
      </group>
      <mesh position={[0, CASE.bottom - 0.03, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.14, 1.1]} />
        <Plastic color="#B9B09A" />
      </mesh>
    </group>
  );
};

const DESK = CASE.bottom - 0.1;

const wood = () => {
  const dark = [58, 30, 18];
  const lite = [150, 92, 54];
  const t = pixels("wood", 1536, 1024, true, (x, y) => {
    const warp = fbm(x / 560, y / 90, 7, 3) * 2.4;
    const ring = Math.sin((y / 30 + warp * 5) * 1.4) * 0.5 + 0.5;
    const fibre = noise(x / 90, y / 1.6, 21) * 0.45 + noise(x / 24, y / 1.1, 31) * 0.25;
    const k = Math.max(0, Math.min(1, ring * 0.36 + fibre * 0.6 + fbm(x / 300, y / 160, 9, 2) * 0.3 - 0.12));
    return [dark[0]! + (lite[0]! - dark[0]!) * k, dark[1]! + (lite[1]! - dark[1]!) * k, dark[2]! + (lite[2]! - dark[2]!) * k];
  });
  t.repeat.set(1.5, 1.1);
  return t;
};

const KEY_ROWS: { w: number; dark?: boolean }[][] = [
  [{ w: 1, dark: true }, ...Array.from({ length: 12 }, () => ({ w: 1 })), { w: 2, dark: true }],
  [{ w: 1.5, dark: true }, ...Array.from({ length: 12 }, () => ({ w: 1 })), { w: 1.5 }],
  [{ w: 1.8, dark: true }, ...Array.from({ length: 11 }, () => ({ w: 1 })), { w: 2.2, dark: true }],
  [{ w: 2.3, dark: true }, ...Array.from({ length: 10 }, () => ({ w: 1 })), { w: 2.7, dark: true }],
  [{ w: 1.5, dark: true }, { w: 1.5, dark: true }, { w: 8 }, { w: 1.5, dark: true }, { w: 2.5, dark: true }],
];

const keyGeometry = (kw: number) =>
  once(`key${kw}`, () => {
    const g = new RoundedBoxGeometry(kw, 0.14, 0.17, 4, 0.026);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + 0.075) / 0.15;
      const pinch = 0.028 * t;
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setX(i, x - Math.sign(x) * pinch);
      p.setZ(i, z - Math.sign(z) * pinch - t * 0.012);
      if (t > 0.9) p.setY(i, p.getY(i) - 0.016 * Math.max(0, 1 - (x / (kw * 0.5)) ** 2));
    }
    g.computeVertexNormals();
    return g;
  });

const Keyboard: React.FC = () => {
  const unit = 0.186;
  return (
    <group position={[-0.3, DESK + 0.12, 1.42]} rotation={[0.1, 0.03, 0]}>
      <mesh castShadow receiveShadow geometry={once("kbBase", () => new RoundedBoxGeometry(2.96, 0.17, 1.16, 5, 0.06))}>
        <Plastic color="#E6DDC9" />
      </mesh>
      <mesh position={[0, 0.087, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.7, 0.99]} />
        <meshStandardMaterial color="#1D1A16" roughness={0.9} />
      </mesh>
      {KEY_ROWS.map((row, r) => {
        let x = -1.33;
        return row.map((k, i) => {
          const kw = k.w * unit;
          const cx = x + kw / 2;
          x += kw;
          return (
            <mesh key={`${r}-${i}`} position={[cx, 0.15 - r * 0.006 + (random(`kh${r}${i}`) - 0.5) * 0.008, -0.4 + r * 0.196]} rotation={[0, (random(`kr${r}${i}`) - 0.5) * 0.03, 0]} geometry={keyGeometry(Math.round((kw - 0.014) * 1000) / 1000)} castShadow receiveShadow>
              <meshPhysicalMaterial color={k.dark ? "#A39A86" : "#E9DFC6"} roughness={0.48} clearcoat={0.2} clearcoatRoughness={0.4} />
            </mesh>
          );
        });
      })}
    </group>
  );
};

const Chai: React.FC<{ f: number }> = ({ f }) => {
  const [glass, tea] = once("chai", () => {
    const wall = [[0, 0.02], [0.13, 0.02], [0.14, 0.05], [0.147, 0.2], [0.178, 0.44], [0.185, 0.46], [0.176, 0.46], [0.165, 0.43], [0.134, 0.2], [0.128, 0.06], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
    const fill = [[0, 0.055], [0.126, 0.06], [0.133, 0.2], [0.158, 0.37], [0.15, 0.376], [0, 0.372]].map(([x, y]) => new THREE.Vector2(x, y));
    return [new THREE.LatheGeometry(wall, 14), new THREE.LatheGeometry(fill, 48)] as const;
  });
  return (
    <group position={[1.44, DESK, 1.12]}>
      <mesh geometry={tea}>
        <meshPhysicalMaterial color="#B4622A" roughness={0.3} emissive="#5A2408" emissiveIntensity={0.5} />
      </mesh>
      <mesh geometry={glass} renderOrder={2} castShadow>
        <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.22} roughness={0.04} metalness={0} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={2.2} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const k = ((f * 0.011 + i / 5) % 1 + 1) % 1;
        return (
          <sprite key={i} position={[Math.sin(k * 5 + i) * 0.05 * (0.4 + k), 0.45 + k * 0.62, 0]} scale={[0.16 + k * 0.22, 0.26 + k * 0.22, 1]}>
            <spriteMaterial map={lampDot()} color="#FFDDB8" transparent opacity={0.13 * Math.sin(k * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

const roomView = () =>
  once("roomView", () => {
    const [cw, ch] = [1500, 1500];
    const c = canvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const wall = ctx.createLinearGradient(0, 0, cw, 0);
    wall.addColorStop(0, "#5B3118");
    wall.addColorStop(0.4, "#2C1C24");
    wall.addColorStop(1, "#11162C");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, cw, ch);
    ctx.filter = "blur(16px)";
    const sky = ctx.createLinearGradient(0, 180, 0, 900);
    sky.addColorStop(0, "#0E1A46");
    sky.addColorStop(1, "#2D3E86");
    ctx.fillStyle = sky;
    ctx.fillRect(930, 170, 470, 760);
    ctx.fillStyle = "#0B0E1E";
    ctx.beginPath();
    ctx.moveTo(930, 930);
    for (const [x, y] of [[930, 640], [1010, 640], [1010, 560], [1090, 560], [1090, 700], [1170, 700], [1170, 510], [1260, 510], [1260, 660], [1400, 660], [1400, 930]] as const) ctx.lineTo(x, y);
    ctx.fill();
    ctx.filter = "blur(7px)";
    for (let i = 0; i < 54; i++) {
      ctx.fillStyle = `rgba(${random(`lc${i}`) > 0.3 ? "255,198,112" : "150,200,255"},${0.35 + random(`lo${i}`) * 0.6})`;
      ctx.beginPath();
      ctx.arc(945 + random(`lx${i}`) * 440, 580 + random(`ly${i}`) * 330, 5 + random(`lr${i}`) * 9, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#07080F";
    ctx.fillRect(1152, 160, 20, 780);
    ctx.fillRect(915, 520, 500, 18);
    ctx.filter = "blur(12px)";
    ctx.strokeStyle = "#0C0B12";
    ctx.lineWidth = 34;
    ctx.strokeRect(920, 165, 490, 775);
    ctx.filter = "none";
    const halo = ctx.createRadialGradient(180, 420, 30, 180, 420, 780);
    halo.addColorStop(0, "rgba(255,196,110,0.95)");
    halo.addColorStop(0.3, "rgba(255,150,66,0.36)");
    halo.addColorStop(1, "rgba(255,130,50,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, cw, ch);
    return texture(c);
  });

const Surround: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const world = new THREE.Scene();
    world.background = new THREE.Color("#0D0A0D");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      world.add(m);
    };
    card(3, 3, [-5, 5, 4], "#FFC788", 16);
    for (const i of [0, 1]) for (const j of [0, 1]) card(1.1, 1.4, [5.6, 1.2 + j * 1.7, 3.2 + i * 1.3], "#7FA4FF", 6);
    card(9, 0.4, [0, 6.5, 2], "#FFDDB0", 5);
    card(16, 16, [0, -5, 0], "#4A2816", 0.5);
    card(10, 8, [0, 1, 9], "#33262E", 0.5);
    const target = pmrem.fromScene(world, 0.02);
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

const Aim: React.FC<{ from: V3; to: V3; color: string; power: number; angle: number; shadow?: boolean }> = ({ from, to, color, power, angle, shadow = false }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(...from);
  light.target.position.set(...to);
  light.color.set(color);
  light.intensity = power;
  light.angle = angle;
  light.penumbra = 0.8;
  light.decay = 2;
  light.castShadow = shadow;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.radius = 6;
  light.shadow.bias = -0.0025;
  light.shadow.normalBias = 0.05;
  light.shadow.camera.near = 2;
  light.shadow.camera.far = 15;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export type Cam = { at: [number, number]; to: [number, number]; ppu: number; yaw?: number; pitch?: number; roll?: number; dist?: number };

export const mixCam = (a: Cam, b: Cam, k: number): Cam => {
  const n = (x = 0, y = 0) => x + (y - x) * k;
  return { at: [n(a.at[0], b.at[0]), n(a.at[1], b.at[1])], to: [n(a.to[0], b.to[0]), n(a.to[1], b.to[1])], ppu: n(a.ppu, b.ppu), yaw: n(a.yaw, b.yaw), pitch: n(a.pitch ?? 0.06, b.pitch ?? 0.06), roll: n(a.roll, b.roll), dist: n(a.dist ?? 9, b.dist ?? 9) };
};

const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  const { at, to, ppu, yaw = 0, pitch = 0.06, roll = 0, dist = 9 } = c;
  const target = new THREE.Vector3(at[0], at[1], 0.12);
  const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  camera.fov = (2 * Math.atan(960 / (ppu * dist)) * 180) / Math.PI;
  camera.aspect = 1080 / 1920;
  camera.near = 0.5;
  camera.far = 40;
  camera.position.copy(target).addScaledVector(dir, dist);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(target);
  camera.setViewOffset(1080, 1920, 540 - to[0], 960 - to[1], 1080, 1920);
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

const Motes: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <group>
    {Array.from({ length: 26 }, (_, i) => {
      const x = -1.9 + random(`mx${i}`) * 3.8 + Math.sin(f * 0.012 + i) * 0.12;
      const y = -1.9 + ((random(`my${i}`) * 4.4 + f * 0.0014 * (0.5 + random(`mv${i}`))) % 4.4);
      const s = 0.012 + random(`ms${i}`) ** 3 * 0.05;
      return (
        <sprite key={i} position={[x, y, 0.8 + random(`mz${i}`) * 1.8]} scale={[s, s, s]}>
          <spriteMaterial map={lampDot()} color="#FFD9A0" transparent opacity={(0.16 + random(`mo${i}`) * 0.36) * k} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      );
    })}
  </group>
);

export type Mood = { lamp: number; rim: number; fill: number; room: number; spill: number };

export const NIGHT: Mood = { lamp: 62, rim: 34, fill: 0.34, room: 0.72, spill: 1 };
export const DIM: Mood = { lamp: 20, rim: 22, fill: 0.16, room: 0.36, spill: 1.25 };
export const HOPE: Mood = { lamp: 84, rim: 34, fill: 0.42, room: 0.85, spill: 1.05 };

export const mixMood = (a: Mood, b: Mood, k: number): Mood => {
  const n = (x: number, y: number) => x + (y - x) * k;
  return { lamp: n(a.lamp, b.lamp), rim: n(a.rim, b.rim), fill: n(a.fill, b.fill), room: n(a.room, b.room), spill: n(a.spill, b.spill) };
};

export const NightDesk: React.FC<{ f: number; cam: Cam; mood: Mood; tone: Picture["tone"]; power: number; rattle: V3; children: ReactNode }> = ({ f, cam, mood, tone, power, rattle, children }) => (
  <ThreeCanvas width={1080} height={1920} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92 }} camera={{ fov: 30, near: 0.5, far: 40, position: [0, 0, 9] }}>
    <color attach="background" args={["#08070B"]} />
    <Rig cam={cam} />
    <Surround intensity={mood.fill} />
    <Aim from={[-3.8, 4.4, 5]} to={[0, -1.1, 0.2]} color="#FFC98C" power={mood.lamp} angle={0.62} shadow />
    <Aim from={[4.6, 2.4, 0.4]} to={[0.6, -1, 0.3]} color="#7FA2FF" power={mood.rim} angle={0.7} />
    <pointLight position={[0, 0.5, 1.5]} color={tone.top} intensity={1.3 * mood.spill * power} distance={7} decay={2} />
    <pointLight position={[0, -1.15, 1.15]} color={tone.low} intensity={2 * mood.spill * power} distance={7} decay={2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, DESK, 1.4]} receiveShadow>
      <planeGeometry args={[13, 8]} />
      <meshPhysicalMaterial map={wood()} roughness={0.72} />
    </mesh>
    <mesh position={[0.3, 1.1, -5]}>
      <planeGeometry args={[12, 12]} />
      <meshBasicMaterial map={roomView()} color={new THREE.Color(mood.room, mood.room, mood.room)} toneMapped={false} />
    </mesh>
    <group position={[rattle[0], rattle[1], 0]} rotation={[0, 0, rattle[2]]}>
      {children}
    </group>
    <group position={[rattle[0] * 0.3, Math.abs(rattle[1]) * 0.4, 0]}>
      <Keyboard />
      <Chai f={f} />
    </group>
    <Motes f={f} k={mood.room} />
  </ThreeCanvas>
);

export type Caption = { from: number; to: number; words: { text: string; at: number }[] };

export const TipCaptions: React.FC<{ f: number; lines: Caption[]; y?: number }> = ({ f, lines, y = 1206 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `translateY(${(1 - p) * 10}px)`, opacity: p }}>
      <div style={{ background: "#FFF4C2", border: "5px solid #15161B", boxShadow: "8px 9px 0 rgba(8,7,11,0.55)", padding: "8px 28px 12px", fontFamily: FONT.ui, fontWeight: 720, fontSize: 60, lineHeight: 1.14, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#15161B" : "rgba(21,22,27,0.4)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

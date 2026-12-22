import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const TOY = {
  yellow: "#FFC414",
  yellowDeep: "#F5A800",
  cobalt: "#1F4FD6",
  ink: "#15161C",
  cream: "#FFF4DC",
  brand: "#1F63B5",
  red: "#FF2A1A",
};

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

const BODY = { a: 1.4, top: 1.52, bottom: -2.3, depth: 0.46 };
const MID = (BODY.top + BODY.bottom) / 2;
const HALF = (BODY.top - BODY.bottom) / 2;

const outline = (t: number): [number, number] => {
  const n = 4.2;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const y = Math.sign(s) * Math.abs(s) ** (2 / n);
  const x = Math.sign(c) * Math.abs(c) ** (2 / n);
  return [x * BODY.a * (1 - 0.035 * y), MID + y * HALF];
};

export const shellZ = (x: number, y: number) => {
  const ny = (y - MID) / HALF;
  const nx = x / (BODY.a * (1 - 0.035 * ny));
  const r = Math.min(1, (Math.abs(nx) ** 4.2 + Math.abs(ny) ** 4.2) ** (1 / 4.2));
  return BODY.depth * (1 - r ** 9) ** (1 / 2.3);
};

const shellGeometry = () =>
  once("shell", () => {
    const SEG = 240;
    const RINGS = 44;
    const pos: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const profile = Array.from({ length: RINGS * 2 + 1 }, (_, i) => {
      const a = (i / (RINGS * 2)) * Math.PI;
      const s = Math.sin(a) ** (2 / 4.4);
      const z = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / 2.3);
      return [Math.max(0.0001, s), z] as const;
    });
    profile.forEach(([s, z]) => {
      for (let j = 0; j < SEG; j++) {
        const [x, y] = outline((j / SEG) * Math.PI * 2 + 0.001);
        const px = x * s;
        const py = MID + (y - MID) * s;
        pos.push(px, py, (z >= 0 ? BODY.depth : BODY.depth * 1.15) * z);
        uv.push(px / 4 + 0.5, py / 4 + 0.5);
      }
    });
    for (let i = 0; i < profile.length - 1; i++) {
      for (let j = 0; j < SEG; j++) {
        const [a, b] = [i * SEG + j, i * SEG + ((j + 1) % SEG)];
        const [c, d] = [a + SEG, b + SEG];
        index.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });

const wear = () =>
  once("wear", () => {
    const n = 2048;
    const c = canvas(n, n);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "rgb(0,64,0)";
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 420; i++) {
      const x = random(`wx${i}`) * n;
      const y = random(`wy${i}`) * n;
      const a = random(`wa${i}`) * Math.PI;
      const l = 14 + random(`wl${i}`) ** 3 * 240;
      ctx.strokeStyle = `rgba(0,${150 + random(`wc${i}`) * 90},0,${0.25 + random(`wo${i}`) * 0.5})`;
      ctx.lineWidth = 0.8 + random(`ww${i}`) * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (Math.cos(a) * l) / 2 + random(`wq${i}`) * 14, y + (Math.sin(a) * l) / 2, x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const [x, y, r] = [random(`sx${i}`) * n, random(`sy${i}`) * n, 40 + random(`sr${i}`) * 130];
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(0,130,0,0.28)");
      g.addColorStop(1, "rgba(0,130,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return texture(c, false);
  });

const roundRect = (hw: number, hh: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

const frameGeometry = (hw: number, hh: number, r: number, band: number, depth: number, bevel: number) =>
  once(`frame${hw},${hh},${r},${band},${depth}`, () => {
    const s = roundRect(hw, hh, r);
    s.holes.push(roundRect(hw - band, hh - band, Math.max(0.01, r - band)));
    return new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 20 });
  });

const plate = (hw: number, hh: number, r: number) =>
  once(`plate${hw},${hh},${r}`, () => {
    const g = new THREE.ShapeGeometry(roundRect(hw, hh, r), 20);
    const p = g.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / (hw * 2) + 0.5;
      uv[i * 2 + 1] = p.getY(i) / (hh * 2) + 0.5;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  });

export type Glass = { back: string; glow: number };

const LCD_Z = 0.475;
const LENS_Z = 0.53;

const LCD_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const LCD_FRAG = `
uniform sampler2D map;
uniform vec3 back;
uniform float glow;
uniform float res;
varying vec2 vUv;
vec4 cell(vec2 c) {
  if (c.x < 0.0 || c.y < 0.0 || c.x >= res || c.y >= res) return vec4(0.0);
  return texelFetch(map, ivec2(c), 0);
}
float dens(vec2 p) {
  vec2 q = p - 0.5;
  vec2 i = floor(q);
  vec2 f = q - i;
  vec4 a = cell(i), b = cell(i + vec2(1.0, 0.0)), c = cell(i + vec2(0.0, 1.0)), d = cell(i + vec2(1.0, 1.0));
  vec3 w = vec3(0.3, 0.5, 0.2);
  float da = a.a * (1.12 - dot(a.rgb, w)), db = b.a * (1.12 - dot(b.rgb, w)), dc = c.a * (1.12 - dot(c.rgb, w)), dd = d.a * (1.12 - dot(d.rgb, w));
  return mix(mix(da, db, f.x), mix(dc, dd, f.x), f.y);
}
vec3 shade(vec2 p) {
  vec2 c = floor(p);
  vec2 f = abs(p - c - 0.5);
  vec4 ink = cell(c);
  float gap = smoothstep(0.5, 0.44, max(f.x, f.y));
  vec2 o = vec2(-1.5, -1.7);
  float s = dens(p + o) * 0.32 + dens(p + o * 0.6 + vec2(0.6, 0.0)) * 0.2 + dens(p + o * 1.5) * 0.2 + dens(p + o + vec2(1.0, -0.4)) * 0.14 + dens(p + o + vec2(-0.6, 1.0)) * 0.14;
  vec3 pane = back * (1.0 - 0.3 * s);
  vec3 film = ink.rgb * mix(vec3(1.0), pane / max(max(back.r, back.g), back.b), 0.5);
  float lift = ink.a * mix(0.86, 0.985, gap);
  return mix(pane, film, lift);
}
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * res;
  vec2 dx = dFdx(p) * 0.25;
  vec2 dy = dFdy(p) * 0.25;
  vec3 col = (shade(p + dx + dy * 0.5) + shade(p - dx - dy * 0.5) + shade(p + dy - dx * 0.5) + shade(p - dy + dx * 0.5)) * 0.25;
  float edge = smoothstep(0.0, 0.05, vUv.x) * smoothstep(0.0, 0.065, 1.0 - vUv.y);
  float soft = smoothstep(0.0, 0.02, 1.0 - vUv.x) * smoothstep(0.0, 0.02, vUv.y);
  col *= mix(0.6, 1.0, edge) * mix(0.86, 1.0, soft);
  col *= 1.0 + 0.07 * (1.0 - distance(vUv, vec2(0.4, 0.62)) * 1.5);
  gl_FragColor = vec4(col * glow, 1.0);
}`;

const Lcd: React.FC<{ data: Uint8Array; res: number; glass: Glass }> = ({ data, res, glass }) => {
  const mat = useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array(res * res * 4), res, res, THREE.RGBAFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    return new THREE.ShaderMaterial({ uniforms: { map: { value: t }, back: { value: new THREE.Vector3() }, glow: { value: 1 }, res: { value: res } }, vertexShader: LCD_VERT, fragmentShader: LCD_FRAG });
  }, [res]);
  const map = mat.uniforms.map!.value as THREE.DataTexture;
  (map.image.data as Uint8Array).set(data);
  map.needsUpdate = true;
  const n = parseInt(glass.back.slice(1), 16);
  (mat.uniforms.back!.value as THREE.Vector3).set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  mat.uniforms.glow!.value = glass.glow;
  return (
    <mesh position={[0, 0, LCD_Z]} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};

const LENS_FRAG = `
uniform float gain;
uniform sampler2D dust;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNor;
float pane(vec2 p, vec2 c, vec2 h, float s) {
  vec2 d = smoothstep(h + s, h - s, abs(p - c));
  return d.x * d.y;
}
void main() {
  vec3 dir = normalize(vPos - cameraPosition);
  vec3 r = reflect(dir, normalize(vNor));
  vec2 q = r.xy / max(0.2, r.z);
  float win = 0.0;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) win += pane(q, vec2(0.265 + float(i) * 0.12, 0.13 + float(j) * 0.15) + vec2(0.0, -q.x * 0.12), vec2(0.054, 0.068), 0.004);
  float lamp = smoothstep(0.16, 0.0, length((q - vec2(-0.33, 0.3)) * vec2(1.0, 1.25)));
  vec3 d = texture2D(dust, vUv).rgb;
  float sheen = smoothstep(0.9, -0.2, vUv.x + (1.0 - vUv.y) * 0.8) * 0.035;
  vec3 col = vec3(0.55, 0.75, 1.0) * win * 0.13 + vec3(1.0, 0.78, 0.5) * (lamp * 0.2 + sheen);
  col += d * vec3(1.0, 0.9, 0.78) * (0.05 + lamp * 0.5 + win * 0.16);
  gl_FragColor = vec4(col * gain, 1.0);
}`;

const LENS_VERT = `
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNor;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  vNor = mat3(modelMatrix) * normalize(vec3(uv.x * 0.09 - 0.045, uv.y * 0.09 - 0.045, 1.0));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const dust = () =>
  once("dust", () => {
    const n = 1536;
    const c = canvas(n, n);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 70; i++) {
      const [x, y] = [random(`dx${i}`) * n, random(`dy${i}`) * n];
      const a = -0.7 + (random(`da${i}`) - 0.5) * 1.6;
      const l = 20 + random(`dl${i}`) ** 2 * 260;
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + random(`do${i}`) * 0.4})`;
      ctx.lineWidth = 0.8 + random(`dw${i}`);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.2 + random(`po${i}`) * 0.6})`;
      ctx.beginPath();
      ctx.arc(random(`px${i}`) * n, random(`py${i}`) * n, 0.7 + random(`pr${i}`) ** 4 * 2.2, 0, 7);
      ctx.fill();
    }
    return texture(c, false);
  });

const Lens: React.FC<{ gain: number }> = ({ gain }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms: { gain: { value: 1 }, dust: { value: dust() } }, vertexShader: LENS_VERT, fragmentShader: LENS_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  mat.uniforms.gain!.value = gain;
  return <mesh position={[0, 0, LENS_Z + 0.004]} geometry={plate(1.12, 1.12, 0.17)} material={mat} renderOrder={5} />;
};

const GLOSS_VERT = `
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNor;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  vNor = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const GLOSS_FRAG = `
uniform float gain;
uniform sampler2D wear;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNor;
float pane(vec2 p, vec2 c, vec2 h, float s) {
  vec2 d = smoothstep(h + s, h - s, abs(p - c));
  return d.x * d.y;
}
void main() {
  vec3 dir = normalize(vPos - cameraPosition);
  vec3 n = normalize(vNor);
  vec3 r = reflect(dir, n);
  if (r.z < 0.02) discard;
  vec2 q = r.xy / r.z;
  float warm = 0.0;
  float cool = 0.0;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) {
    warm += pane(q + vec2(q.y * 0.16, 0.0), vec2(-0.62 + float(i) * 0.42, 0.5 + float(j) * 0.5), vec2(0.19, 0.225), 0.02);
    cool += pane(q, vec2(0.75 + float(i) * 0.6, 0.1 + float(j) * 0.7), vec2(0.26, 0.31), 0.03);
  }
  float low = pane(q + vec2(q.y * 0.5, 0.0), vec2(-0.165, -0.245), vec2(0.03, 0.1), 0.006) + pane(q + vec2(q.y * 0.5, 0.0), vec2(-0.09, -0.245), vec2(0.03, 0.1), 0.006);
  float marks = max(0.0, texture2D(wear, vUv).g - 0.3);
  float near = smoothstep(1.3, 0.0, length(q - vec2(-0.35, 0.35)));
  float fres = 0.6 + 0.6 * pow(1.0 - max(0.0, dot(-dir, n)), 3.0);
  vec3 col = (vec3(1.0, 0.86, 0.66) * (warm * 0.34 + low * 0.13) + vec3(0.6, 0.76, 1.0) * cool * 0.3) * fres;
  col *= 1.0 - marks * 0.7;
  col += marks * vec3(1.0, 0.92, 0.78) * (0.1 + 0.3 * near);
  gl_FragColor = vec4(col * gain, 1.0);
}`;

const Gloss: React.FC<{ gain: number }> = ({ gain }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms: { gain: { value: 1 }, wear: { value: wear() } }, vertexShader: GLOSS_VERT, fragmentShader: GLOSS_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), []);
  mat.uniforms.gain!.value = gain;
  return <mesh geometry={shellGeometry()} material={mat} renderOrder={4} />;
};

const patch = (key: string, cx: number, cy: number, pw: number, ph: number, lift = 0.004) =>
  once(`patch${key}`, () => {
    const g = new THREE.PlaneGeometry(pw, ph, 24, 12);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i) + cx, p.getY(i) + cy];
      p.setXYZ(i, x, y, shellZ(x, y) + lift);
    }
    g.computeVertexNormals();
    return g;
  });

const label = (key: string, cw: number, ch: number, draw: (ctx: CanvasRenderingContext2D) => void) =>
  once(`label${key}`, () => {
    const c = canvas(cw, ch);
    draw(c.getContext("2d")!);
    return texture(c);
  });

const nameLabel = () =>
  label("name", 1024, 160, (ctx) => {
    ctx.fillStyle = "#14307E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `760 118px "${FONT.display}"`;
    ctx.letterSpacing = "10px";
    ctx.fillText("Domain Pet", 517, 84);
  });

const iconLabel = (kind: "feed" | "heart" | "sleep") =>
  label(`icon${kind}`, 256, 256, (ctx) => {
    ctx.strokeStyle = "rgba(255,255,255,0.94)";
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.lineWidth = 17;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    if (kind === "feed") {
      ctx.roundRect(48, 68, 160, 120, 16);
      ctx.moveTo(54, 80);
      ctx.lineTo(128, 138);
      ctx.lineTo(202, 80);
      ctx.stroke();
    } else if (kind === "heart") {
      ctx.moveTo(128, 200);
      ctx.bezierCurveTo(20, 130, 48, 52, 96, 56);
      ctx.bezierCurveTo(116, 58, 128, 78, 128, 86);
      ctx.bezierCurveTo(128, 78, 140, 58, 160, 56);
      ctx.bezierCurveTo(208, 52, 236, 130, 128, 200);
      ctx.fill();
    } else {
      ctx.arc(128, 128, 74, Math.PI * 0.05, Math.PI * 1.45);
      ctx.arc(166, 100, 62, Math.PI * 1.25, Math.PI * 0.32, true);
      ctx.closePath();
      ctx.fill();
    }
  });

const cap = () =>
  once("cap", () => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0.17)];
    for (let i = 1; i <= 8; i++) pts.push(new THREE.Vector2((i / 8) * 0.19, 0.17 - (i / 8) ** 2 * 0.012));
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * (Math.PI / 2);
      pts.push(new THREE.Vector2(0.19 + Math.sin(a) * 0.075, 0.158 - (1 - Math.cos(a)) * 0.075));
    }
    pts.push(new THREE.Vector2(0.272, -0.1));
    const g = new THREE.LatheGeometry(pts.reverse(), 64);
    g.rotateX(Math.PI / 2);
    return g;
  });

const well = () =>
  once("well", () => {
    const pts = [new THREE.Vector2(0.27, -0.03)];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI - (i / 14) * Math.PI;
      pts.push(new THREE.Vector2(0.325 + Math.cos(a) * 0.035, Math.sin(a) * 0.032));
    }
    pts.push(new THREE.Vector2(0.37, -0.04));
    const g = new THREE.LatheGeometry(pts.reverse(), 72);
    g.rotateX(Math.PI / 2);
    return g;
  });

export const BUTTON: Record<"feed" | "heart" | "sleep", [number, number]> = { feed: [-0.8, -1.62], heart: [0, -1.68], sleep: [0.8, -1.62] };

const seat = (x: number, y: number) =>
  once(`seat${x},${y}`, () => {
    const e = 0.2;
    const n = new THREE.Vector3(-(shellZ(x + e, y) - shellZ(x - e, y)) / (2 * e), -(shellZ(x, y + e) - shellZ(x, y - e)) / (2 * e), 1).normalize();
    return { z: shellZ(x, y), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n) };
  });

const Plastic: React.FC<{ color?: string }> = ({ color = TOY.yellow }) => <meshPhysicalMaterial color={color} roughness={1} roughnessMap={wear()} clearcoat={1} clearcoatRoughness={0.045} envMapIntensity={1} />;

const RubberButton: React.FC<{ kind: keyof typeof BUTTON; press: number }> = ({ kind, press }) => {
  const [x, y] = BUTTON[kind];
  return (
    <group position={[x, y, seat(x, y).z]} quaternion={seat(x, y).q}>
      <mesh geometry={well()} castShadow receiveShadow>
        <Plastic color={TOY.yellowDeep} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.312, 48]} />
        <meshStandardMaterial color="#241300" roughness={0.9} />
      </mesh>
      <group position={[0, 0, -press * 0.115]} scale={[1 + press * 0.02, 1 + press * 0.02, 1]}>
        <mesh geometry={cap()} castShadow receiveShadow>
          <meshPhysicalMaterial color={TOY.cobalt} roughness={0.46} clearcoat={0.35} clearcoatRoughness={0.34} sheen={0.5} sheenColor="#8FB0FF" sheenRoughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.172]}>
          <planeGeometry args={[0.3, 0.3]} />
          <meshStandardMaterial map={iconLabel(kind)} transparent roughness={0.6} emissive="#FFFFFF" emissiveMap={iconLabel(kind)} emissiveIntensity={0.25} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>
    </group>
  );
};

const cordCurve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");

const weave = () =>
  once("weave", () => {
    const c = canvas(64, 64);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = TOY.cobalt;
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = "#FFE9BE";
    ctx.lineWidth = 13;
    for (const o of [-64, 0, 64]) {
      ctx.beginPath();
      ctx.moveTo(o, 0);
      ctx.lineTo(o + 64, 64);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 3;
    for (let o = -64; o < 128; o += 16) {
      ctx.beginPath();
      ctx.moveTo(o, 64);
      ctx.lineTo(o + 64, 0);
      ctx.stroke();
    }
    const t = texture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(90, 1);
    return t;
  });

const CORD: V3[] = [
  [-1.02, 1.62, 0.05],
  [-1.2, 1.9, 0.14],
  [-1.62, 1.72, 0.3],
  [-1.78, 0.6, 0.42],
  [-1.72, -0.9, 0.5],
  [-1.74, -1.95, 0.66],
  [-1.62, -2.27, 1.0],
  [-0.9, -2.285, 1.5],
  [0.1, -2.285, 1.42],
  [0.85, -2.285, 1.72],
  [0.5, -2.285, 2.25],
  [-0.6, -2.285, 2.3],
  [-1.5, -2.285, 2.0],
  [-2.6, -2.285, 1.9],
];

const Lanyard: React.FC = () => {
  const [g, link] = once("cord", () => [new THREE.TubeGeometry(cordCurve(CORD), 260, 0.036, 12, false), new THREE.TorusGeometry(0.13, 0.026, 14, 40)] as const);
  return (
    <>
      <mesh geometry={g} castShadow receiveShadow renderOrder={-0.5}>
        <meshStandardMaterial map={weave()} depthWrite={false} roughness={0.82} />
      </mesh>
      <mesh geometry={link} position={[-1.0, 1.56, 0]} rotation={[0.2, 0.9, 0.3]} castShadow>
        <meshStandardMaterial color="#D8DCE4" metalness={1} roughness={0.2} />
      </mesh>
    </>
  );
};

const cartridgeLabel = () =>
  label("cartridge", 1200, 520, (ctx) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 1200, 520);
    ctx.fillStyle = TOY.brand;
    ctx.fillRect(0, 0, 1200, 44);
    ctx.strokeStyle = "#1F2BE0";
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(92, 116);
    ctx.scale(9.6, 9.6);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.roundRect(2, 4, 20, 16, 2);
    ctx.moveTo(22, 7);
    ctx.lineTo(13.009, 12.727);
    ctx.quadraticCurveTo(12, 13.3, 11, 12.727);
    ctx.lineTo(2, 7);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#15161C";
    ctx.font = `720 190px "${FONT.ui}"`;
    ctx.letterSpacing = "-8px";
    ctx.textBaseline = "middle";
    ctx.fillText("Mailinfra", 352, 238);
  });

export const Cartridge: React.FC<{ y: number }> = ({ y }) => {
  const body = once("cartBody", () => new THREE.ExtrudeGeometry(roundRect(0.78, 0.5, 0.09), { depth: 0.24, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 6, curveSegments: 14 }));
  return (
    <group position={[0, y, -0.2]}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color="#2A5FD8" roughness={0.36} clearcoat={0.7} clearcoatRoughness={0.12} />
      </mesh>
      <mesh position={[0, 0.02, 0.284]} geometry={plate(0.7, 0.3, 0.05)}>
        <meshPhysicalMaterial map={cartridgeLabel()} roughness={0.5} clearcoat={0.5} clearcoatRoughness={0.25} />
      </mesh>
      {[-1, 0, 1].map((i) => (
        <mesh key={i} position={[i * 0.16, 0.44, 0.26]}>
          <boxGeometry args={[0.09, 0.09, 0.06]} />
          <meshStandardMaterial color="#1A3F98" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

export const Toy: React.FC<{ data: Uint8Array; res: number; glass: Glass; press: Partial<Record<keyof typeof BUTTON, number>>; lens: number; cartridge?: number }> = ({ data, res, glass, press, lens, cartridge }) => (
  <group>
    <mesh geometry={shellGeometry()} castShadow receiveShadow>
      <Plastic />
    </mesh>
    <group position={[0, BODY.top - 0.09, -0.08]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={frameGeometry(0.92, 0.27, 0.12, 0.07, 0.13, 0.02)} castShadow receiveShadow>
        <Plastic color={TOY.yellowDeep} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[1.72, 0.42]} />
        <meshBasicMaterial color="#150A00" />
      </mesh>
    </group>
    <mesh geometry={frameGeometry(1.15, 1.15, 0.2, 0.05, 0.33, 0.022)} position={[0, 0, 0.2]} castShadow receiveShadow>
      <Plastic color={TOY.yellowDeep} />
    </mesh>
    <mesh geometry={frameGeometry(1.125, 1.125, 0.17, 0.125, 0.001, 0.0001)} position={[0, 0, LENS_Z]}>
      <meshPhysicalMaterial color="#07080B" roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} />
    </mesh>
    <mesh position={[0, 0, LCD_Z - 0.01]} geometry={plate(1.12, 1.12, 0.17)}>
      <meshBasicMaterial color="#050507" />
    </mesh>
    <Lcd data={data} res={res} glass={glass} />
    <Lens gain={lens} />
    <mesh geometry={patch("name", 0, 1.31, 1.05, 0.164)}>
      <meshPhysicalMaterial map={nameLabel()} transparent roughness={0.4} clearcoat={0.6} clearcoatRoughness={0.1} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
    {(Object.keys(BUTTON) as (keyof typeof BUTTON)[]).map((k) => (
      <RubberButton key={k} kind={k} press={press[k] ?? 0} />
    ))}
    <Gloss gain={lens} />
    {Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * 0.1;
      return (
        <mesh key={i} position={[x, -2.13, shellZ(x, -2.13) + 0.006]} quaternion={seat(0, -2.13).q}>
          <circleGeometry args={[0.02, 20]} />
          <meshBasicMaterial color="#3A2200" />
        </mesh>
      );
    })}
    <Lanyard />
    {cartridge !== undefined ? <Cartridge y={cartridge} /> : null}
  </group>
);

const SKIN = { base: new THREE.Color("#C98A63"), warm: new THREE.Color("#D27C60"), crease: new THREE.Color("#8A5038"), pale: new THREE.Color("#DDA680") };

const thumbAt = (t: number) => {
  const width = t < 0.2 ? 0.3 * Math.sqrt(Math.max(0, 1 - ((0.2 - t) / 0.2) ** 2.3)) + 0.0001 : 0.3 + 0.02 * Math.sin(((t - 0.2) / 0.3) * Math.PI) * (t < 0.5 ? 1 : 0) + 0.045 * Math.exp(-(((t - 0.98) / 0.2) ** 2)) + 0.05 * Math.min(1, Math.max(0, (t - 1.25) / 0.8)) - 0.012 * Math.exp(-(((t - 1.35) / 0.2) ** 2));
  const thick = width * (t < 0.6 ? 0.74 + t * 0.18 : 0.86);
  const bend = t < 0.9 ? 0.16 * (1 - t / 0.9) ** 2 : Math.min(1.2, t - 0.9) ** 1.6 * 0.12;
  return { width, thick, bend };
};

const thumbGeometry = () =>
  once("thumb", () => {
    const RINGS = 190;
    const SEG = 72;
    const LEN = 5.4;
    const pos: number[] = [];
    const col: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= RINGS; i++) {
      const t = (i / RINGS) ** 1.35 * LEN;
      const { width, thick, bend } = thumbAt(t);
      for (let j = 0; j < SEG; j++) {
        const a = (j / SEG) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const back = Math.max(0, s);
        let k = 1;
        let crease = 0;
        for (const [at, wide, deep] of [[0.86, 0.016, 0.02], [0.93, 0.02, 0.034], [1.0, 0.018, 0.03], [1.08, 0.016, 0.02]] as const) {
          const wob = at + Math.sin(c * 5 + at * 40) * 0.012;
          const g = Math.exp(-(((t - wob) / wide) ** 2)) * back ** 1.5;
          k -= g * deep * 1.6;
          crease += g;
        }
        const nb = Math.exp(-(((Math.abs(c * width) - 0.215) / 0.03) ** 2)) * (s > 0 ? 1 : 0) * (t > 0.05 && t < 0.5 ? 1 : 0);
        k += nb * 0.05;
        const fine = (noise(c * 9 + 20, t * 26, 5) - 0.5) * 0.006;
        pos.push(c * width * (k + fine), -t, bend + s * thick * (k + fine));
        const mixed = SKIN.base.clone();
        mixed.lerp(SKIN.warm, Math.max(0, 0.75 - t * 1.4) + 0.3 * Math.exp(-(((t - 0.98) / 0.2) ** 2)));
        mixed.lerp(SKIN.pale, 0.35 * back * Math.exp(-(((t - 0.65) / 0.3) ** 2)));
        mixed.lerp(SKIN.crease, Math.min(0.75, crease * 0.8));
        mixed.multiplyScalar(0.97 + noise(c * 14 + 40, t * 22, 8) * 0.06);
        col.push(mixed.r, mixed.g, mixed.b);
      }
    }
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < SEG; j++) {
        const [a, b] = [i * SEG + j, i * SEG + ((j + 1) % SEG)];
        const [c, d] = [a + SEG, b + SEG];
        index.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });

const nailGeometry = () =>
  once("nail", () => {
    const N = 84;
    const pos: number[] = [];
    const col: number[] = [];
    const index: number[] = [];
    const pink = new THREE.Color("#E5A08A");
    const tip = new THREE.Color("#F7E3D0");
    const moon = new THREE.Color("#F0C3B0");
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= N; j++) {
        const u = (j / N) * 2 - 1;
        const v = i / N;
        const t0 = 0.03 + 0.1 * Math.abs(u) ** 2.4;
        const t1 = 0.52 - 0.13 * Math.abs(u) ** 2.6;
        const t = t0 + (t1 - t0) * v;
        const half = 0.196 * (0.86 + 0.14 * Math.min(1, v * 2.4) ** 0.6);
        const x = u * half;
        const { width, thick, bend } = thumbAt(Math.max(0.1, t));
        const s = Math.sqrt(Math.max(0, 1 - (x / Math.max(width, 0.21)) ** 2));
        const rim = Math.min(1, Math.min(1 - Math.abs(u), v * 1.4, (1 - v) * 1.4) / 0.12);
        pos.push(x, -t, bend + s * thick + 0.002 + 0.016 * Math.sqrt(Math.max(0, rim)) - (t < 0.1 ? (0.1 - t) * 0.25 : 0));
        const c = pink.clone();
        if (v < 0.075) c.lerp(tip, 0.85);
        const m = Math.hypot(u * 1.5, (1 - v) * 3.4);
        c.lerp(moon, 0.7 * Math.max(0, Math.min(1, (0.92 - m) / 0.22)));
        c.multiplyScalar(0.96 + noise(u * 26, 3, 4) * 0.07);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const a = i * (N + 1) + j;
        index.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });

const pores = () =>
  once("pores", () => {
    const n = 512;
    const c = canvas(n, n);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(n, n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = 110 + fbm(x / 9, y / 9, 3, 3) * 120;
        const i = (y * n + x) * 4;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return texture(c, false);
  });

export type ThumbPose = { on: [number, number]; lift: number; angle?: number; away?: number };

export const Thumb: React.FC<ThumbPose> = ({ on, lift, angle = 0.42, away = 0 }) => {
  const slide = away - 0.3;
  return (
    <group position={[on[0] + Math.sin(angle) * slide, on[1] - Math.cos(angle) * slide, 0.4 + seat(...on).z + lift]} rotation={[0, 0, angle]}>
      <group rotation={[-0.3 - lift * 0.3, 0, 0]}>
        <mesh geometry={thumbGeometry()} castShadow receiveShadow>
          <meshPhysicalMaterial vertexColors roughness={0.56} sheen={0.55} sheenColor="#FF9A78" sheenRoughness={0.5} emissive="#4A1206" emissiveIntensity={0.3} bumpMap={pores()} bumpScale={0.4} />
        </mesh>
        <mesh geometry={nailGeometry()} castShadow>
          <meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.75} clearcoatRoughness={0.16} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

const wood = () =>
  once("wood", () => {
    const n = 1536;
    const c = canvas(n, n);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(n, n);
    const dark = [84, 46, 26];
    const lite = [186, 118, 68];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const warp = fbm(x / 520, y / 90, 7, 3) * 2.6;
        const ring = Math.sin((y / 34 + warp * 5) * 1.5) * 0.5 + 0.5;
        const fibre = noise(x / 90, y / 1.6, 21) * 0.45 + noise(x / 26, y / 1.1, 31) * 0.25;
        const k = Math.max(0, Math.min(1, ring * 0.42 + fibre * 0.62 + fbm(x / 300, y / 160, 9, 2) * 0.35 - 0.14));
        const i = (y * n + x) * 4;
        for (let q = 0; q < 3; q++) img.data[i + q] = dark[q]! + (lite[q]! - dark[q]!) * k;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = texture(c);
    t.wrapS = THREE.MirroredRepeatWrapping;
    t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.set(1.7, 1.3);
    return t;
  });

const softDot = (key: string, inner: string, outer: string) =>
  once(`dot${key}`, () => {
    const c = canvas(256, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, inner.replace(/[\d.]+\)$/u, (m) => `${parseFloat(m) * 0.55})`));
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return texture(c);
  });

const roomView = () =>
  once("roomView", () => {
    const [cw, ch] = [1400, 1400];
    const c = canvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const wall = ctx.createLinearGradient(0, 0, cw, 0);
    wall.addColorStop(0, "#6A3518");
    wall.addColorStop(0.45, "#3A2030");
    wall.addColorStop(1, "#1A1C3C");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, cw, ch);
    ctx.filter = "blur(26px)";
    const sky = ctx.createLinearGradient(0, 200, 0, 900);
    sky.addColorStop(0, "#23408E");
    sky.addColorStop(0.55, "#7D6BB0");
    sky.addColorStop(1, "#FF9A62");
    ctx.fillStyle = sky;
    ctx.fillRect(860, 200, 420, 720);
    ctx.fillStyle = "#191428";
    ctx.fillRect(1054, 180, 28, 760);
    ctx.fillRect(840, 540, 460, 26);
    ctx.filter = "blur(18px)";
    ctx.fillStyle = "#12101E";
    ctx.beginPath();
    ctx.moveTo(850, 930);
    for (const [x, y] of [[880, 780], [950, 800], [960, 730], [1020, 730], [1030, 810], [1130, 790], [1150, 700], [1210, 700], [1220, 800], [1290, 790], [1290, 930]] as const) ctx.lineTo(x, y);
    ctx.fill();
    ctx.filter = "none";
    for (let i = 0; i < 16; i++) {
      const [x, y, r] = [880 + random(`bx${i}`) * 380, 740 + random(`by${i}`) * 170, 14 + random(`br${i}`) * 20];
      ctx.fillStyle = `rgba(${random(`bc${i}`) > 0.4 ? "255,196,110" : "255,120,90"},${0.35 + random(`bo${i}`) * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    const halo = ctx.createRadialGradient(270, 520, 40, 270, 520, 760);
    halo.addColorStop(0, "rgba(255,196,110,0.95)");
    halo.addColorStop(0.35, "rgba(255,150,66,0.42)");
    halo.addColorStop(1, "rgba(255,130,50,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, cw, ch);
    ctx.filter = "blur(20px)";
    const shade = ctx.createLinearGradient(0, 330, 0, 690);
    shade.addColorStop(0, "#FFD08A");
    shade.addColorStop(0.6, "#FFF0CC");
    shade.addColorStop(1, "#FFDDA0");
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(150, 330);
    ctx.lineTo(390, 330);
    ctx.lineTo(490, 690);
    ctx.lineTo(50, 690);
    ctx.fill();
    ctx.fillStyle = "#2A1810";
    ctx.fillRect(250, 690, 42, 420);
    ctx.filter = "none";
    return texture(c);
  });

export type Mood = { key: number; keyColor: string; rim: number; fill: number; room: number; screen: string; spill: number };

export const MOOD: Record<"evening" | "alarm" | "blue" | "night", Mood> = {
  evening: { key: 170, keyColor: "#FFE2BC", rim: 46, fill: 0.62, room: 1, screen: "#FFF3D8", spill: 0.8 },
  alarm: { key: 40, keyColor: "#FFB08A", rim: 16, fill: 0.24, room: 0.34, screen: TOY.red, spill: 11 },
  blue: { key: 100, keyColor: "#FFD9AE", rim: 64, fill: 0.5, room: 0.72, screen: "#BFD4FF", spill: 1.4 },
  night: { key: 34, keyColor: "#FFC48E", rim: 58, fill: 0.27, room: 0.46, screen: "#6E8CFF", spill: 3.2 },
};

export const mixMood = (a: Mood, b: Mood, k: number): Mood => {
  const n = (x: number, y: number) => x + (y - x) * k;
  const h = (x: string, y: string) => `#${new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString()}`;
  return { key: n(a.key, b.key), keyColor: h(a.keyColor, b.keyColor), rim: n(a.rim, b.rim), fill: n(a.fill, b.fill), room: n(a.room, b.room), screen: h(a.screen, b.screen), spill: n(a.spill, b.spill) };
};

const Surround: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const world = new THREE.Scene();
    world.background = new THREE.Color("#120C0E");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      world.add(m);
    };
    card(3, 3, [-5, 5, 4], "#FFCF95", 17);
    for (const i of [0, 1]) for (const j of [0, 1]) card(1.15, 1.5, [5.6, 1.4 + j * 1.75, 3.2 + i * 1.4], "#8FB4FF", 8);
    for (const i of [0, 1]) for (const j of [0, 1]) card(0.95, 1.25, [-3.1 + i * 1.1, 4.6 + j * 1.2, 6.4 - j * 0.8], "#FFE8C8", 11);
    card(6, 0.5, [0.5, -2.2, 8], "#FFDDB4", 3.4);
    card(9, 0.35, [0, 6.5, 2], "#FFE9CB", 6);
    card(1, 5, [-7, 0, -1], "#FFA860", 4);
    card(16, 16, [0, -5, 0], "#5A2E18", 0.55);
    card(10, 8, [0, 1, 9], "#3A2A34", 0.55);
    const target = pmrem.fromScene(world, 0.012);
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
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.09;
  light.shadow.camera.near = 2;
  light.shadow.camera.far = 14;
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
  return { at: [n(a.at[0], b.at[0]), n(a.at[1], b.at[1])], to: [n(a.to[0], b.to[0]), n(a.to[1], b.to[1])], ppu: n(a.ppu, b.ppu), yaw: n(a.yaw, b.yaw), pitch: n(a.pitch, b.pitch), roll: n(a.roll, b.roll), dist: n(a.dist ?? 9, b.dist ?? 9) };
};

const FACE_Z = 0.48;

const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  const { at, to, ppu, yaw = 0, pitch = 0.07, roll = 0, dist = 9 } = c;
  const target = new THREE.Vector3(at[0], at[1], FACE_Z);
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

const TABLE_Y = -2.32;

const Table: React.FC<{ room: number }> = ({ room }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, TABLE_Y, 1.2]} receiveShadow renderOrder={-2}>
      <planeGeometry args={[12, 7.4]} />
      <meshPhysicalMaterial map={wood()} depthWrite={false} roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.24} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, TABLE_Y + 0.004, 0.12]} renderOrder={-1}>
      <planeGeometry args={[3.7, 1.9]} />
      <meshBasicMaterial map={softDot("contact", "rgba(12,4,2,0.95)", "rgba(12,4,2,0)")} transparent depthWrite={false} toneMapped={false} />
    </mesh>
    <group position={[0.5, TABLE_Y, -1.35]} rotation={[0, -0.09, 0]}>
      {[
        ["#1E4A54", 0.42, 3.7],
        ["#A8432C", 0.34, 3.4],
        ["#E3D3B4", 0.4, 3.5],
      ].reduce<{ y: number; nodes: ReactNode[] }>(
        (m, [color, h, bw], i) => {
          const hh = h as number;
          m.nodes.push(
            <mesh key={i} position={[(i - 1) * 0.12, m.y + hh / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[bw as number, hh, 1.5]} />
              <meshStandardMaterial color={color as string} roughness={0.7} />
            </mesh>,
          );
          return { y: m.y + hh, nodes: m.nodes };
        },
        { y: 0, nodes: [] },
      ).nodes}
    </group>
    <mesh position={[0.4, 1.35, -5]} renderOrder={-3}>
      <planeGeometry args={[11, 11]} />
      <meshBasicMaterial map={roomView()} color={new THREE.Color(room, room, room)} toneMapped={false} />
    </mesh>
  </>
);

const Motes: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <group>
    {Array.from({ length: 22 }, (_, i) => {
      const x = -2.4 + random(`mx${i}`) * 4.6 + Math.sin(f * 0.01 + i) * 0.14;
      const y = -2 + ((random(`my${i}`) * 5 + f * 0.0016 * (0.5 + random(`mv${i}`))) % 5);
      const s = 0.014 + random(`ms${i}`) ** 3 * 0.05;
      return (
        <sprite key={i} position={[x, y, 0.9 + random(`mz${i}`) * 1.6]} scale={[s, s, s]}>
          <spriteMaterial map={softDot("mote", "rgba(255,214,150,0.9)", "rgba(255,214,150,0)")} transparent opacity={(0.1 + random(`mo${i}`) * 0.24) * k} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      );
    })}
  </group>
);

export const Bedside: React.FC<{ f: number; cam: Cam; mood: Mood; sway?: V3; bump?: number; children: ReactNode; hand?: ReactNode }> = ({ f, cam, mood, sway = [0, 0, 0], bump = 0, children, hand }) => (
  <ThreeCanvas width={1080} height={1920} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }} camera={{ fov: 30, near: 0.5, far: 40, position: [0, 0, 9] }}>
    <color attach="background" args={["#0C0709"]} />
    <Rig cam={cam} />
    <Surround intensity={mood.fill} />
    <Aim from={[-3.6, 4.6, 5.4]} to={[0, -0.9, 0.2]} color={mood.keyColor} power={mood.key} angle={0.66} shadow />
    <Aim from={[4.8, 2.2, -1.2]} to={[0.6, -0.4, 0.3]} color="#86AEFF" power={mood.rim} angle={0.7} />
    <Table room={mood.room} />
    <pointLight position={[0, -0.2, 2.1]} color={mood.screen} intensity={mood.spill} distance={8} decay={2} />
    <group position={[sway[0], sway[1] + bump, 0]} rotation={[0, 0, sway[2]]}>
      {children}
      {hand}
    </group>
    <Motes f={f} k={mood.room} />
  </ThreeCanvas>
);

export type Caption = { from: number; to: number; words: { text: string; at: number }[] };

export const PetCaptions: React.FC<{ f: number; lines: Caption[]; y?: number }> = ({ f, lines, y = 1218 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ background: "rgba(12,11,16,0.94)", borderRadius: 24, padding: "12px 34px 16px", fontFamily: FONT.ui, fontWeight: 690, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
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

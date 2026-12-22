import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { Img, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EASE, FONT, settle, snap, tween } from "./premium";

export type V3 = [number, number, number];

export const G = {
  red: "#D8302B",
  green: "#12854B",
  greenLit: "#1FA45F",
  greenPaint: "#0B6B3A",
  redPaint: "#B5140E",
  ink: "#17171B",
  soft: "#55535C",
  snow: "#FBF9F5",
  brand: "#1F63B5",
  cream: "#F3EADB",
  key: "#FFD7A3",
  alarm: "#FF3B26",
};

const DISPLAY = `"${FONT.display}"`;
const UI = `"${FONT.ui}"`;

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

const fbm = (x: number, y: number, p: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  let k = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * k, y * k, p * k, p * k, seed + i * 17);
    amp *= 0.5;
    k *= 2;
  }
  return sum;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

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

const normalMap = (height: Float32Array, cw: number, ch: number, strength: number) => {
  const c = makeCanvas(cw, ch);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    const up = ((y - 1 + ch) % ch) * cw;
    const dn = ((y + 1) % ch) * cw;
    for (let x = 0; x < cw; x++) {
      const dx = (height[y * cw + ((x + 1) % cw)]! - height[y * cw + ((x - 1 + cw) % cw)]!) * strength;
      const dy = (height[dn + x]! - height[up + x]!) * strength;
      const l = 1 / Math.hypot(dx, dy, 1);
      const i = (y * cw + x) * 4;
      img.data[i] = (-dx * l * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
      img.data[i + 2] = (l * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return tiled(asTexture(c, false));
};

const paint = (cw: number, ch: number, pixel: (x: number, y: number, i: number) => [number, number, number]) => {
  const c = makeCanvas(cw, ch);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      const [r, g, b] = pixel(x, y, i);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
};

const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

export const BRICK = { w: 2.88, h: 1.44 };

const brick = () =>
  once("brick", () => {
    const cw = 1536;
    const ch = 768;
    const cols = 8;
    const rows = 12;
    const height = new Float32Array(cw * ch);
    const tone = new Float32Array(cw * ch);
    for (let y = 0; y < ch; y++) {
      const row = Math.floor((y / ch) * rows);
      const v = (y / ch) * rows - row;
      for (let x = 0; x < cw; x++) {
        const shifted = (x / cw) * cols + (row % 2 ? 0.5 : 0);
        const col = Math.floor(shifted) % cols;
        const u = shifted - Math.floor(shifted);
        const wob = (noise((x / cw) * 48, (y / ch) * 24, 48, 24, 5) - 0.5) * 0.05;
        const edge = Math.min(Math.min(u, 1 - u) * 3, Math.min(v, 1 - v)) + wob;
        const face = clamp01((edge - 0.055) / 0.075);
        const rough = fbm((x / cw) * 40, (y / ch) * 20, 20, 9, 4);
        const id = lattice(col, row, 31);
        const i = y * cw + x;
        height[i] = face * (0.72 + id * 0.16) + rough * 0.2;
        tone[i] = face * (0.72 + id * 0.34) + (1 - face) * 0.42 + (rough - 0.45) * 0.34;
      }
    }
    const map = tiled(asTexture(paint(cw, ch, (_, __, i) => [tone[i]! * 70, tone[i]! * 78, tone[i]! * 94])));
    return { map, normal: normalMap(height, cw, ch, 5.5) };
  });

const wood = () =>
  once("wood", () => {
    const cw = 2048;
    const ch = 1024;
    const planks = 11;
    const height = new Float32Array(cw * ch);
    const c = paint(cw, ch, (x, y, i) => {
      const p = Math.floor((y / ch) * planks);
      const v = (y / ch) * planks - p;
      const joint = (lattice(p, 3, 8) * 0.8 + 0.1) * cw;
      const side = x < joint ? 0 : 1;
      const id = lattice(p, side, 4);
      const warp = fbm((x / cw) * 6 + id * 9, (y / ch) * 26, 64, 12 + p, 3);
      const grain = noise((x / cw) * 14 + id * 7, (y / ch) * 190 + warp * 7, 4096, 4096, 40 + p);
      const fine = noise((x / cw) * 60, (y / ch) * 620, 4096, 4096, 77);
      const seam = clamp01(Math.min(v, 1 - v) / 0.022) * clamp01(Math.abs(x - joint) / 5);
      const t = (0.6 + id * 0.26 + (grain - 0.5) * 0.2 + (fine - 0.5) * 0.16) * (0.22 + 0.78 * seam);
      height[i] = seam * 0.7 + grain * 0.12 + fine * 0.05;
      return [t * 168, t * 118, t * 76];
    });
    return { map: tiled(asTexture(c)), normal: normalMap(height, cw, ch, 2.4) };
  });

const rubber = () =>
  once("rubber", () => {
    const s = 768;
    const height = new Float32Array(s * s);
    const c = paint(s, s, (x, y, i) => {
      const n = fbm((x / s) * 96, (y / s) * 96, 96, 3, 3);
      const fleck = noise((x / s) * 150, (y / s) * 150, 150, 150, 21) > 0.86 ? 1 : 0;
      const seam = clamp01(Math.min(x, s - x, y, s - y) / 4);
      height[i] = n * 0.8 * seam;
      const t = (26 + n * 26 + fleck * 46) * (0.3 + 0.7 * seam);
      return [t, t * 0.98, t * 1.02];
    });
    return { map: tiled(asTexture(c)), normal: normalMap(height, s, s, 2.5) };
  });

const brushed = () =>
  once("brushed", () => {
    const s = 256;
    return tiled(asTexture(paint(s, s, (x, y) => {
      const t = 150 + (noise((x / s) * 4, (y / s) * 128, 4, 128, 6) - 0.5) * 120 + (noise((x / s) * 90, (y / s) * 128, 90, 128, 8) - 0.5) * 30;
      return [t, t, t];
    }), false));
  });

const wearMask = (cw: number, ch: number, seed: number, amount: number) =>
  once(`wear${cw}x${ch}-${seed}-${amount}`, () => {
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const big = fbm(x / 90, y / 90, 4096, seed, 5);
        const fine = noise(x / 3.2, y / 3.2, 4096, 4096, seed + 5);
        const a = clamp01((big * 0.72 + fine * 0.28 - (0.18 + amount * 0.24)) / 0.1);
        img.data[(y * cw + x) * 4 + 3] = a * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  });

const softDot = () =>
  once("dot", () => {
    const c = makeCanvas(64, 64);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return asTexture(c);
  });

const smoke = () =>
  once("smoke", () => {
    const s = 256;
    const c = makeCanvas(s, s);
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = Math.hypot(x - 128, y - 128) / 128;
        const n = fbm(x / 42, y / 42, 512, 60, 5);
        const i = (y * s + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = clamp01((1 - r) * 1.5 * (n * 2.1 - 0.42)) * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return asTexture(c);
  });

const blob = () =>
  once("blob", () => {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.5, "rgba(0,0,0,0.4)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return asTexture(c);
  });

export const Std: React.FC<{ color?: string; rough?: number; metal?: number; env?: number; children?: ReactNode }> = ({ color = "#888", rough = 0.5, metal = 0, env = 1 }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} envMapIntensity={env} />
);

const Steel: React.FC<{ color?: string; rough?: number }> = ({ color = "#C9CBD0", rough = 0.3 }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={1} roughnessMap={brushed()} envMapIntensity={1.5} />
);

const useDispose = (res: { dispose: () => void }) => useLayoutEffect(() => () => res.dispose(), [res]);

const rounded = (rw: number, rh: number, rd: number, r = 0.03) => once(`rb${rw},${rh},${rd},${r}`, () => new RoundedBoxGeometry(rw, rh, rd, 4, r));

export const Block: React.FC<{ size: V3; r?: number; at?: V3; rot?: V3; children: ReactNode }> = ({ size, r = 0.03, at, rot, children }) => (
  <mesh position={at} rotation={rot} geometry={rounded(...size, r)} castShadow receiveShadow>
    {children}
  </mesh>
);

const envelopeParts = (ew: number, eh: number, et: number) =>
  once(`env${ew},${eh},${et}`, () => {
    const b = Math.min(0.014, et * 0.28);
    const r = 0.055;
    const x = ew / 2 - b;
    const y = eh / 2 - b;
    const s = new THREE.Shape();
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.quadraticCurveTo(x, -y, x, -y + r);
    s.lineTo(x, y - r);
    s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y);
    s.quadraticCurveTo(-x, y, -x, y - r);
    s.lineTo(-x, -y + r);
    s.quadraticCurveTo(-x, -y, -x + r, -y);
    const body = new THREE.ExtrudeGeometry(s, { depth: et - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 });
    body.translate(0, 0, -(et - b * 2) / 2);
    const fx = ew / 2 - 0.03;
    const top = eh / 2 - 0.028;
    const tip = -eh * 0.1;
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-fx + 0.03, top);
    flapShape.lineTo(fx - 0.03, top);
    flapShape.quadraticCurveTo(fx, top, fx - 0.02, top - 0.03);
    flapShape.lineTo(ew * 0.07, tip + eh * 0.05);
    flapShape.quadraticCurveTo(0, tip - eh * 0.02, -ew * 0.07, tip + eh * 0.05);
    flapShape.lineTo(-fx + 0.02, top - 0.03);
    flapShape.quadraticCurveTo(-fx, top, -fx + 0.03, top);
    const flap = new THREE.ExtrudeGeometry(flapShape, { depth: 0.004, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 10 });
    return { body: toCreasedNormals(body, 0.9), flap: toCreasedNormals(flap, 0.9) };
  });

const envelopeFace = (ew: number, eh: number) =>
  once(`face${ew},${eh}`, () => {
    const cw = 1024;
    const ch = Math.round((1024 * eh) / ew);
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#F4EBDC";
    ctx.fillRect(0, 0, cw, ch);
    ctx.lineCap = "round";
    const seam = (x0: number, y0: number, x1: number, y1: number) => {
      for (const [dx, dy, col, lw] of [[0, 0, "rgba(96,66,34,0.5)", 7], [3, 5, "rgba(255,255,255,0.75)", 5]] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x0 + dx, y0 + dy);
        ctx.lineTo(x1 + dx, y1 + dy);
        ctx.stroke();
      }
    };
    seam(40, ch - 36, cw * 0.43, ch * 0.5);
    seam(cw - 40, ch - 36, cw * 0.57, ch * 0.5);
    const t = asTexture(c);
    t.repeat.set(1 / ew, 1 / eh);
    t.offset.set(0.5, 0.5);
    return t;
  });

export const ENV = { w: 1.0, h: 0.68, t: 0.056 };

export const EnvelopePlate: React.FC<{ hub?: string; ew?: number; eh?: number; et?: number; paper?: string; edge?: string; hubR?: number; back?: boolean }> = ({
  hub = G.red,
  ew = ENV.w,
  eh = ENV.h,
  et = ENV.t,
  paper = "#FFFFFF",
  edge = "#E9DCC6",
  hubR = 0.1,
  back = true,
}) => {
  const { body, flap } = envelopeParts(ew, eh, et);
  const face = envelopeFace(ew, eh);
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial attach="material-0" map={face} color={paper} roughness={0.58} />
        <meshStandardMaterial attach="material-1" color={edge} roughness={0.55} />
      </mesh>
      {(back ? [0, Math.PI] : [0]).map((ry) => (
        <group key={ry} rotation={[0, ry, 0]}>
          <mesh geometry={flap} position={[0, 0, et / 2 + 0.002]} castShadow receiveShadow>
            <meshStandardMaterial color={new THREE.Color("#FBF3E6").multiply(new THREE.Color(paper))} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0, et / 2 + 0.012]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[hubR, hubR * 1.06, 0.034, 40]} />
            <meshStandardMaterial color={hub} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0, et / 2 + 0.03]}>
            <torusGeometry args={[hubR * 0.62, hubR * 0.1, 12, 40]} />
            <Steel />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export type Panel = { text: string; tone: "idle" | "red" | "green"; glow?: number };

const INBOX = ["M22 12h-6l-2 3h-4l-2-3H2", "M5.450 5.110 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.450-6.890A2 2 0 0 0 16.760 4H7.240a2 2 0 0 0-1.790 1.110z"];

const panelTexture = ({ text, tone }: Panel) =>
  once(`panel-${text}-${tone}`, () => {
    const c = makeCanvas(1280, 560);
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 560);
    const [a, b] = tone === "red" ? ["#F04438", "#C9241F"] : tone === "green" ? ["#26B96C", "#0F8C4C"] : ["#FFFBF2", "#EDE3D1"];
    g.addColorStop(0, a!);
    g.addColorStop(1, b!);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 560);
    const ink = tone === "idle" ? G.ink : "#FFFFFF";
    ctx.save();
    ctx.translate(640 - 100, 42);
    ctx.scale(8.4, 8.4);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    INBOX.forEach((d) => ctx.stroke(new Path2D(d)));
    ctx.restore();
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.font = `720 224px ${DISPLAY}`;
    ctx.letterSpacing = "-10px";
    ctx.fillText(text, 636, 466);
    return asTexture(c);
  });

export const BOX = { w: 1.12, h: 0.6, d: 0.62, top: 0.7 };
const ARM_X = 0.36;

export const barY = (x: number, bend: number) => {
  const u = Math.max(0, Math.abs(x) - ARM_X);
  return -bend * Math.pow(u, 1.6);
};
const barSlope = (x: number, bend: number) => {
  const u = Math.max(0, Math.abs(x) - ARM_X);
  return -bend * 1.6 * Math.pow(u, 0.6) * Math.sign(x);
};

class BarCurve extends THREE.Curve<THREE.Vector3> {
  a: number;
  b: number;
  bend: number;
  constructor(a: number, b: number, bend: number) {
    super();
    this.a = a;
    this.b = b;
    this.bend = bend;
  }
  override getPoint(t: number, out = new THREE.Vector3()) {
    const x = this.a + (this.b - this.a) * t;
    return out.set(x, barY(x, this.bend), 0);
  }
}

const BarPiece: React.FC<{ a: number; b: number; r: number; bend: number; color?: string; rough?: number }> = ({ a, b, r, bend, color, rough }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new BarCurve(a, b, bend), 28, r, 20, false), [a, b, r, bend]);
  useDispose(geo);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <Steel color={color} rough={rough} />
    </mesh>
  );
};

const PAPERS = ["#FFFFFF", "#F0DFC4", "#FFF8EC", "#E8D2B0", "#FBF0DE"];
const EDGES = ["#F1E6D3", "#D9C09A", "#EFE2CB", "#CDB088", "#E9D9BE"];

export const SLEEVE = { from: 0.66, step: 0.066 };

export type PlateState = { p: number; hub?: string; spin?: number };

export const Barbell: React.FC<{ bend: number; plates: PlateState[]; half?: number; label?: { text: string; from: number; color: string } }> = ({ bend, plates, half = 1.62, label }) => (
  <group>
    <BarPiece a={-0.6} b={0.6} r={0.034} bend={bend} color="#D4D6DB" rough={0.34} />
    {[-1, 1].map((side) => (
      <group key={side}>
        <BarPiece a={side > 0 ? 0.6 : -half} b={side > 0 ? half : -0.6} r={0.05} bend={bend} color="#C6C8CE" rough={0.26} />
        {[0.6, half].map((x) => (
          <group key={x} position={[x * side, barY(x, bend), 0]} rotation={[0, 0, Math.atan(barSlope(x * side, bend))]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[x === 0.6 ? 0.088 : 0.052, x === 0.6 ? 0.088 : 0.052, 0.03, 32]} />
              <Steel rough={0.22} />
            </mesh>
          </group>
        ))}
        {plates.map((pl, i) => {
          if (pl.p <= 0) return null;
          const rest = SLEEVE.from + i * SLEEVE.step;
          const x = (rest + (1 - pl.p) * 2.4) * side;
          const at = Math.min(half, Math.abs(x)) * side;
          return (
            <group key={i} position={[x, barY(at, bend), 0]} rotation={[0, 0, Math.atan(barSlope(at, bend))]}>
              <group rotation={[(random(`tilt${i}${side}`) - 0.5) * 0.09 + (pl.spin ?? 0), (Math.PI / 2) * side, 0]}>
                <EnvelopePlate hub={pl.hub} back={i === 0} paper={PAPERS[(i * 2 + (side > 0 ? 1 : 0)) % 5]} edge={EDGES[(i * 2 + (side > 0 ? 1 : 0)) % 5]} />
                {label && i >= label.from ? <PlateLabel text={label.text} color={label.color} /> : null}
              </group>
            </group>
          );
        })}
      </group>
    ))}
  </group>
);

const PlateLabel: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const tex = once(`pl-${text}-${color}`, () => {
    const c = makeCanvas(1200, 300);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(0, 0, 1200, 300, 40);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `740 230px ${DISPLAY}`;
    ctx.letterSpacing = "-9px";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 596, 158);
    return asTexture(c);
  });
  return (
    <mesh position={[0, 0.205, ENV.t / 2 + 0.019]} receiveShadow>
      <planeGeometry args={[0.72, 0.18]} />
      <meshStandardMaterial map={tex} transparent roughness={0.5} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22} />
    </mesh>
  );
};

export const LifterBox: React.FC<{ panel: Panel; h: number; arms?: boolean; prev?: Panel; mix?: number }> = ({ panel, h, arms = true }) => (
  <group>
    <Block size={[BOX.w, BOX.h, BOX.d]} r={0.07} at={[0, BOX.top - BOX.h / 2, 0]}>
      <Std color="#2B2E36" rough={0.36} metal={0.35} env={1.6} />
    </Block>
    <Block size={[BOX.w - 0.1, BOX.h - 0.1, 0.03]} r={0.014} at={[0, BOX.top - BOX.h / 2, BOX.d / 2]}>
      <Std color="#0E0F12" rough={0.4} metal={0.4} />
    </Block>
    <mesh position={[0, BOX.top - BOX.h / 2, BOX.d / 2 + 0.018]}>
      <planeGeometry args={[BOX.w - 0.15, BOX.h - 0.165]} />
      <meshBasicMaterial map={panelTexture(panel)} color={new THREE.Color().setScalar(panel.glow ?? 1)} toneMapped={false} />
    </mesh>
    {[-1, 1].map((sx) => (
      <group key={sx}>
        {[-1, 1].map((sz) => (
          <mesh key={sz} position={[sx * 0.44, 0.08, sz * 0.2]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.06, 24]} />
            <Std color="#111" rough={0.8} />
          </mesh>
        ))}
        {arms ? (
          <group position={[sx * ARM_X, BOX.top, 0]}>
            <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.105, 0.115, 0.05, 32]} />
              <Std color="#17181C" rough={0.4} metal={0.5} />
            </mesh>
            <mesh position={[0, Math.min(0.14, h * 0.4), 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.078, 0.078, Math.min(0.28, h * 0.8), 32]} />
              <Std color="#E07A24" rough={0.36} />
            </mesh>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.052, 0.052, h, 32]} />
              <Steel color="#E3E5EA" rough={0.14} />
            </mesh>
            <Block size={[0.15, 0.07, 0.17]} r={0.02} at={[0, h - 0.06, 0]}>
              <Std color="#17181C" rough={0.4} metal={0.5} />
            </Block>
            {[-1, 1].map((sz) => (
              <Block key={sz} size={[0.13, 0.13, 0.04]} r={0.015} at={[0, h + 0.005, sz * 0.062]}>
                <Std color="#17181C" rough={0.4} metal={0.5} />
              </Block>
            ))}
          </group>
        ) : null}
      </group>
    ))}
  </group>
);

const wallGeometry = () =>
  once("wallgeo", () => {
    const g = new THREE.PlaneGeometry(BRICK.w * 9, BRICK.h * 6);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9, uv.getY(i) * 6);
    return g;
  });

export const WALL_Z = -2.3;
export const FLOOR = 0.05;

export const Room: React.FC<{ platform?: boolean }> = ({ platform = true }) => {
  const b = brick();
  const wd = wood();
  const rb = rubber();
  const woodMap = once("woodrep", () => {
    const m = wd.map.clone();
    m.repeat.set(1.3, 3);
    const n = wd.normal.clone();
    n.repeat.set(1.3, 3);
    return { m, n };
  });
  const rubberMap = once("rubberrep", () => {
    const m = rb.map.clone();
    m.repeat.set(14, 9);
    const n = rb.normal.clone();
    n.repeat.set(14, 9);
    return { m, n };
  });
  return (
    <group>
      <mesh geometry={wallGeometry()} position={[0, BRICK.h * 3, WALL_Z]} receiveShadow>
        <meshStandardMaterial map={b.map} normalMap={b.normal} normalScale={new THREE.Vector2(1.1, 1.1)} roughness={0.78} envMapIntensity={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[21, 13.5]} />
        <meshStandardMaterial map={rubberMap.m} normalMap={rubberMap.n} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.08, WALL_Z + 0.03]} receiveShadow castShadow>
        <boxGeometry args={[24, 0.16, 0.05]} />
        <Std color="#121215" rough={0.5} />
      </mesh>
      {platform ? (
        <group position={[0, 0, 3.4]}>
          <mesh position={[0, FLOOR / 2, 0]} receiveShadow castShadow>
            <boxGeometry args={[5.4, FLOOR - 0.004, 10.2]} />
            <Std color="#101013" rough={0.6} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]} receiveShadow>
            <planeGeometry args={[5.2, 10]} />
            <meshStandardMaterial map={woodMap.m} normalMap={woodMap.n} normalScale={new THREE.Vector2(0.7, 0.7)} roughness={0.36} envMapIntensity={0.8} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

export const Contact: React.FC<{ at: V3; size: [number, number]; opacity?: number; rot?: number }> = ({ at, size, opacity = 0.8, rot = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, rot]} position={at} renderOrder={1}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={blob()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

export const Mural: React.FC<{ lines: string[]; at: V3; width: number; size: number; color?: string; opacity?: number }> = ({ lines, at, width, size, color = "#F2E9DA", opacity = 1 }) => {
  const cw = 2048;
  const line = size * 0.86;
  const ch = Math.round(line * lines.length + size * 0.3);
  const tex = once(`mural-${lines.join("|")}-${size}-${color}`, () => {
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = `760 ${size}px ${DISPLAY}`;
    ctx.letterSpacing = `${-size * 0.05}px`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    lines.forEach((l, i) => ctx.fillText(l, cw / 2 - size * 0.025, size * 0.82 + i * line));
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(wearMask(1024, 512, 3, 0.2), 0, 0, cw, ch);
    return asTexture(c);
  });
  const h = (width * ch) / cw;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, h);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv1 = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv1[i * 2] = (pos.getX(i) + at[0] + BRICK.w * 4.5) / BRICK.w;
      uv1[i * 2 + 1] = (pos.getY(i) + at[1]) / BRICK.h;
    }
    g.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2));
    return g;
  }, [width, h, at[0], at[1]]);
  const nm = once("brick-n1", () => {
    const n = brick().normal.clone();
    n.channel = 1;
    return n;
  });
  return (
    <mesh geometry={geo} position={[at[0], at[1], WALL_Z + 0.004]} receiveShadow>
      <meshStandardMaterial map={tex} normalMap={nm} normalScale={new THREE.Vector2(0.9, 0.9)} transparent opacity={opacity} roughness={0.8} />
    </mesh>
  );
};

export const FloorStamp: React.FC<{ text: string; at: V3; width: number; p: number }> = ({ text, at, width, p }) => {
  const tex = once(`stamp-${text}`, () => {
    const c = makeCanvas(2048, 800);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#B4061C";
    ctx.beginPath();
    ctx.roundRect(8, 8, 2032, 784, 60);
    ctx.fill();
    ctx.strokeStyle = "#FFF3E4";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.roundRect(44, 44, 1960, 712, 38);
    ctx.stroke();
    ctx.fillStyle = "#FFF6EA";
    ctx.font = `800 640px ${DISPLAY}`;
    ctx.letterSpacing = "-24px";
    ctx.textAlign = "center";
    const m = ctx.measureText(text);
    ctx.save();
    ctx.translate(1024, 634);
    ctx.scale(1800 / m.width, 1.04);
    ctx.fillText(text, 6, 0);
    ctx.restore();
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(wearMask(1024, 400, 9, 0.12), 0, 0, 2048, 800);
    return asTexture(c);
  });
  if (p <= 0) return null;
  const s = 1.22 - 0.22 * p;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={at} scale={[s, s, 1]} receiveShadow renderOrder={2}>
      <planeGeometry args={[width, width * 0.39]} />
      <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.5} transparent opacity={Math.min(1, p * 2)} roughness={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};

const tickPath = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, p: number) => {
  const pts: [number, number][] = [[0.14, 0.52], [0.4, 0.82], [1.02, -0.06]];
  const a = Math.hypot(pts[1]![0] - pts[0]![0], pts[1]![1] - pts[0]![1]);
  const b = Math.hypot(pts[2]![0] - pts[1]![0], pts[2]![1] - pts[1]![1]);
  const len = p * (a + b);
  const at = (i: number, k: number): [number, number] => [x + (pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * k) * s, y + (pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * k) * s];
  ctx.beginPath();
  ctx.moveTo(x + pts[0]![0] * s, y + pts[0]![1] * s);
  ctx.lineTo(...at(0, Math.min(1, len / a)));
  if (len > a) ctx.lineTo(...at(1, (len - a) / b));
  ctx.stroke();
};

export const CHART = { w: 3.0, h: 1.56 };

export const Chart: React.FC<{ at: V3; ticks: number[]; title?: string; scale?: number }> = ({ at, ticks, title = "Warm-up", scale = 1 }) => {
  const key = ticks.map((t) => t.toFixed(2)).join();
  const tex = useMemo(() => {
    const cw = 2048;
    const ch = Math.round((cw * CHART.h) / CHART.w);
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#F6EFE2";
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = "#08080A";
    ctx.font = `740 318px ${DISPLAY}`;
    ctx.letterSpacing = "-16px";
    ctx.fillText(title, 78, 338);
    const size = 262;
    const gap = 62;
    const x0 = 84;
    ticks.forEach((p, i) => {
      const x = x0 + (i % 6) * (size + gap);
      const y = 424 + Math.floor(i / 6) * (size + 38);
      ctx.lineWidth = 15;
      ctx.lineJoin = "round";
      ctx.strokeStyle = G.ink;
      ctx.fillStyle = p > 0 ? G.greenPaint : "#FFFDF8";
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, 34);
      ctx.fill();
      if (p <= 0) ctx.stroke();
      if (p > 0) {
        ctx.lineCap = "round";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 42;
        tickPath(ctx, x + size * 0.13, y + size * 0.13, size * 0.7, p);
      }
    });
    return asTexture(c);
  }, [key, title]);
  useDispose(tex);
  return (
    <group position={at} scale={scale}>
      <Block size={[CHART.w + 0.1, CHART.h + 0.1, 0.05]} r={0.02}>
        <Std color="#1A1B1F" rough={0.4} metal={0.6} />
      </Block>
      <mesh position={[0, 0, 0.027]} receiveShadow>
        <planeGeometry args={[CHART.w, CHART.h]} />
        <meshStandardMaterial map={tex} roughness={0.95} envMapIntensity={0.3} />
      </mesh>
    </group>
  );
};

const stripTexture = (text: string) =>
  once(`strip-${text}`, () => {
    const c = makeCanvas(2048, 236);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = G.greenPaint;
    ctx.fillRect(0, 0, 2048, 236);
    ctx.fillStyle = "#fff";
    ctx.font = `700 186px ${DISPLAY}`;
    ctx.letterSpacing = "-8px";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 124);
    return asTexture(c);
  });

export const RackRow: React.FC<{ y: number; domain: string; items: number[] }> = ({ y, domain, items }) => (
  <group position={[0, y, 0]}>
    <Block size={[3.1, 0.05, 0.62]} r={0.012} at={[0, 0, -0.1]} rot={[0.12, 0, 0]}>
      <Std color="#24262C" rough={0.4} metal={0.7} />
    </Block>
    <Block size={[3.1, 0.39, 0.05]} r={0.016} at={[0, -0.16, 0.24]}>
      <Std color="#15161A" rough={0.4} metal={0.5} />
    </Block>
    <mesh position={[0, -0.16, 0.267]} receiveShadow>
      <planeGeometry args={[3.02, 0.348]} />
      <meshStandardMaterial map={stripTexture(domain)} roughness={0.5} emissive="#ffffff" emissiveMap={stripTexture(domain)} emissiveIntensity={0.1} />
    </mesh>
    {items.map((p, i) => {
      if (p <= 0) return null;
      const x = (i - 1) * 0.98;
      return (
        <group key={i} position={[x, 0.32 + (1 - p) * 0.12, (1 - p) * 1.9]} rotation={[(1 - p) * 0.25, 0, 0]}>
          {[0, -0.4].map((z) => (
            <group key={z} position={[0, 0, z + 0.06]}>
              <EnvelopePlate hub={G.greenLit} ew={0.86} eh={0.56} et={0.09} hubR={0.085} back={false} paper={PAPERS[(i + (z ? 3 : 1)) % 5]} edge={EDGES[(i + 1) % 5]} />
            </group>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.14]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 20]} />
            <Steel />
          </mesh>
        </group>
      );
    })}
  </group>
);

export const RackFrame: React.FC<{ top: number }> = ({ top }) => (
  <group>
    {[-1, 1].map((s) => (
      <Block key={s} size={[0.1, top, 0.12]} r={0.015} at={[s * 1.6, top / 2, -0.12]}>
        <Std color="#1B1D22" rough={0.4} metal={0.6} />
      </Block>
    ))}
  </group>
);

export const MainPlate: React.FC<{ at: V3; sway: number }> = ({ at, sway }) => {
  const ew = 2.5;
  const eh = 1.6;
  const tex = once("main-name", () => {
    const c = makeCanvas(2048, 420);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#08080A";
    ctx.font = `760 340px ${DISPLAY}`;
    ctx.letterSpacing = "-17px";
    ctx.textAlign = "center";
    ctx.fillText("willowrig.co", 1016, 310);
    return asTexture(c);
  });
  return (
    <group position={at} rotation={[0, 0, sway]}>
      <EnvelopePlate hub="#174E94" ew={ew} eh={eh} et={0.13} hubR={0.19} back={false} paper="#F6E7CF" />
      <mesh position={[0, -0.49, 0.071]} receiveShadow>
        <planeGeometry args={[2.3, 0.472]} />
        <meshStandardMaterial map={tex} transparent roughness={0.95} envMapIntensity={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.24, 32]} />
        <Steel rough={0.2} />
      </mesh>
    </group>
  );
};

export const SwingSign: React.FC<{ at: V3; angle: number; text: string; drop: number }> = ({ at, angle, text, drop }) => {
  const tex = once(`sign-${text}`, () => {
    const c = makeCanvas(2048, 480);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = G.redPaint;
    ctx.fillRect(0, 0, 2048, 480);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(34, 34, 1980, 412, 34);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = `740 250px ${DISPLAY}`;
    ctx.letterSpacing = "-11px";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 1018, 250);
    return asTexture(c);
  });
  return (
    <group position={at} rotation={[angle, 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.95, -drop / 2, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, drop, 10]} />
          <Steel />
        </mesh>
      ))}
      <group position={[0, -drop - 0.28, 0]}>
        <Block size={[2.5, 0.586, 0.05]} r={0.02}>
          <Std color="#9E1B17" rough={0.4} metal={0.2} />
        </Block>
        <mesh position={[0, 0, 0.027]} receiveShadow>
          <planeGeometry args={[2.46, 0.576]} />
          <meshStandardMaterial map={tex} roughness={0.42} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12} />
        </mesh>
      </group>
    </group>
  );
};

const AVATARS: Record<string, [string, string]> = {
  "Priya Nair": ["#F0C9A8", "#6A3512"],
  "Daniel Okafor": ["#BFD6CB", "#1D4A38"],
  "Maya Chen": ["#EBC4C4", "#6B2430"],
};

export const REPLY = { w: 3.1, h: 0.54 };

export const ReplyBoard: React.FC<{ name: string; text: string; at: V3; p: number; tilt?: number; scale?: number }> = ({ name, text, at, p, tilt = 0, scale = 1 }) => {
  const tex = once(`reply-${name}`, () => {
    const cw = 2048;
    const ch = Math.round((cw * REPLY.h) / REPLY.w);
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FFFCF5";
    ctx.fillRect(0, 0, cw, ch);
    const [bg, fg] = AVATARS[name] ?? ["#ddd", "#333"];
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(196, ch / 2, 126, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `680 102px ${UI}`;
    ctx.fillText(name.split(" ").map((n) => n[0]).join(""), 196, ch / 2 + 6);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.save();
    ctx.translate(374, 42);
    ctx.scale(4.3, 4.3);
    ctx.strokeStyle = G.greenPaint;
    ctx.lineWidth = 2.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D("m9 15-5-5 5-5M4 10h9.5a6.5 6.5 0 0 1 6.5 6.500V19"));
    ctx.restore();
    ctx.fillStyle = "#07512B";
    ctx.font = `680 100px ${UI}`;
    ctx.letterSpacing = "-3px";
    ctx.fillText(name, 492, 128);
    ctx.fillStyle = "#08080A";
    ctx.font = `720 152px ${UI}`;
    ctx.letterSpacing = "-8px";
    ctx.fillText(text, 374, 290);
    return asTexture(c);
  });
  if (p <= 0) return null;
  return (
    <group position={[at[0], at[1] + (1 - p) * 0.35, at[2] + (1 - p) * 1.4]} rotation={[(1 - p) * -0.35, 0, tilt]} scale={scale}>
      <Block size={[REPLY.w, REPLY.h, 0.05]} r={0.022}>
        <Std color="#EFE7D8" rough={0.6} />
      </Block>
      <mesh position={[0, 0, 0.0265]} receiveShadow>
        <planeGeometry args={[REPLY.w - 0.04, REPLY.h - 0.04]} />
        <meshStandardMaterial map={tex} roughness={0.95} envMapIntensity={0.3} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12} />
      </mesh>
    </group>
  );
};

export const TV = { w: 3.1, h: 3.3, at: [0, 2.9, WALL_Z + 0.16] as V3 };

export const WallScreen: React.FC<{ glow: number; h?: number; y?: number }> = ({ glow, h = TV.h, y = TV.at[1] }) => (
  <group position={[TV.at[0], y, TV.at[2]]}>
    <Block size={[TV.w + 0.1, h + 0.1, 0.12]} r={0.05}>
      <Std color="#0C0D10" rough={0.28} metal={0.5} env={1.6} />
    </Block>
    <mesh position={[0, 0, 0.0615]}>
      <planeGeometry args={[TV.w, h]} />
      <meshBasicMaterial color={new THREE.Color("#FBF9F5").multiplyScalar(glow)} toneMapped={false} />
    </mesh>
    <pointLight position={[0, 0, 0.9]} color="#FFF3E0" intensity={6 * glow} distance={6} decay={2} />
  </group>
);

const Beam: React.FC<{ from: V3; to: V3; radius: number; color: string; strength: number }> = ({ from, to, radius, color, strength }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.FrontSide,
        blending: THREE.AdditiveBlending,
        uniforms: { tint: { value: new THREE.Color() }, k: { value: 0 } },
        vertexShader: "varying vec3 vN; varying vec3 vV; varying float vT; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vT = uv.y; gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform vec3 tint; uniform float k; varying vec3 vN; varying vec3 vV; varying float vT; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.6); float fall = smoothstep(0.0, 0.55, vT) * mix(0.35, 1.0, vT); gl_FragColor = vec4(tint, e * fall * k); }",
      }),
    [],
  );
  mat.uniforms.tint!.value = new THREE.Color(color);
  mat.uniforms.k!.value = strength;
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = a.clone().sub(b);
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()), len: dir.length() };
  }, [from.join(), to.join()]);
  return (
    <mesh position={pos} quaternion={quat} material={mat} renderOrder={20}>
      <cylinderGeometry args={[0.16, radius, len, 64, 1, true]} />
    </mesh>
  );
};

export const Lamp: React.FC<{ at: V3; color: string; power: number }> = ({ at, color, power }) => (
  <group position={at}>
    <mesh position={[0, 2, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 4, 8]} />
      <Std color="#0B0B0D" rough={0.6} />
    </mesh>
    <mesh position={[0, 0.13, 0]}>
      <cylinderGeometry args={[0.07, 0.42, 0.3, 48, 1, true]} />
      <meshStandardMaterial color="#1B1C20" roughness={0.4} metalness={0.7} side={THREE.FrontSide} envMapIntensity={1.6} />
    </mesh>
    <mesh position={[0, 0.125, 0]}>
      <cylinderGeometry args={[0.066, 0.414, 0.3, 48, 1, true]} />
      <meshStandardMaterial color="#D9B27A" emissive="#F0A857" emissiveIntensity={0.42} roughness={0.6} side={THREE.BackSide} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <sphereGeometry args={[0.13, 24, 16]} />
      <meshBasicMaterial color="#FFFCF2" toneMapped={false} />
    </mesh>
    <sprite scale={[2.6, 2.6, 1]} renderOrder={22}>
      <spriteMaterial map={softDot()} color={color} transparent opacity={0.5 * power} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
    <sprite scale={[0.8, 0.8, 1]} renderOrder={23}>
      <spriteMaterial map={softDot()} color="#FFF1D8" transparent opacity={0.85 * power} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  </group>
);

const Kettlebell: React.FC<{ at: V3; s: number; band: string }> = ({ at, s, band }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <sphereGeometry args={[0.2, 40, 28]} />
      <Std color="#1C1D21" rough={0.42} metal={0.6} env={1.8} />
    </mesh>
    <mesh position={[0, 0.41, 0]} scale={[1, 1.15, 1]} castShadow>
      <torusGeometry args={[0.105, 0.028, 14, 40]} />
      <Std color="#1C1D21" rough={0.42} metal={0.6} env={1.8} />
    </mesh>
    <mesh position={[0, 0.355, 0]}>
      <cylinderGeometry args={[0.105, 0.125, 0.03, 32]} />
      <Std color={band} rough={0.5} />
    </mesh>
  </group>
);

const Disc: React.FC<{ at: V3; r: number; ring: string; lean?: number; turn?: number }> = ({ at, r, ring, lean = 0.16, turn = 0 }) => (
  <group position={at} rotation={[-lean, turn, 0]}>
    <mesh position={[0, r, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, 0.1, 64]} />
      <Std color="#18191C" rough={0.6} env={1.4} />
    </mesh>
    {[r * 0.92, r * 0.42].map((q) => (
      <mesh key={q} position={[0, r, 0.05]}>
        <torusGeometry args={[q, 0.014, 10, 64]} />
        <Std color={ring} rough={0.5} />
      </mesh>
    ))}
    <mesh position={[0, r, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.085, 0.085, 0.03, 32]} />
      <Steel />
    </mesh>
  </group>
);

const Props: React.FC = () => (
  <group>
    <Disc at={[-2.0, 0, WALL_Z + 0.34]} r={0.52} ring="#B8792F" />
    <Disc at={[-1.3, 0, WALL_Z + 0.44]} r={0.4} ring="#8E8E94" lean={0.22} turn={0.1} />
    <Kettlebell at={[1.35, 0, WALL_Z + 0.5]} s={1.25} band="#B8792F" />
    <Kettlebell at={[1.95, 0, WALL_Z + 0.55]} s={1.05} band="#8E8E94" />
    <Kettlebell at={[2.45, 0, WALL_Z + 0.5]} s={0.9} band="#B8792F" />
  </group>
);

const Motes: React.FC<{ f: number; color: string; count?: number }> = ({ f, color, count = 170 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  useDispose(geo);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`mote${k}${i}`);
    pos[i * 3] = (r("x") - 0.5) * 5.5 + Math.sin(f * 0.012 + i) * 0.16;
    pos[i * 3 + 1] = (((r("y") * 4.6 - f * 0.0016 * (0.5 + r("v"))) % 4.6) + 4.6) % 4.6;
    pos[i * 3 + 2] = (r("z") - 0.4) * 4.6 + Math.cos(f * 0.01 + i * 2) * 0.12;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={21} frustumCulled={false}>
      <pointsMaterial map={softDot()} color={color} size={0.028} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const Puffs: React.FC<{ f: number; at: number; origin: V3; color: string; count?: number; spread?: number }> = ({ f, at, origin, color, count = 30, spread = 2 }) => {
  const k = f - at;
  if (k < 0 || k > 80) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`pa${i}`) * Math.PI * 2;
        const v = 0.5 + random(`pv${i}`) * 0.8;
        const go = 1 - Math.exp(-k / (9 + random(`pt${i}`) * 9));
        const s = 0.35 + go * (0.7 + random(`ps${i}`) * 0.9);
        const o = Math.min(1, k / 2) * Math.exp(-k / (11 + random(`po${i}`) * 12)) * 0.34;
        return (
          <sprite key={i} position={[Math.cos(a) * v * go * spread, 0.1 + go * random(`py${i}`) * 0.55, Math.sin(a) * v * go * spread * 0.55]} scale={[s, s * 0.8, 1]} renderOrder={15}>
            <spriteMaterial map={smoke()} color={color} transparent opacity={o} depthWrite={false} rotation={a + k * 0.006} />
          </sprite>
        );
      })}
    </group>
  );
};

const Studio: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color("#0B0B0E");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(4, 3, [-4, 5, 3], "#FFDDB0", 14);
    card(0.7, 6, [6, 1, 1], "#9CC2FF", 9);
    card(7, 0.4, [0, 3, 7], "#FFF2DC", 7);
    card(1, 4, [-6, 0, -2], "#FFC68A", 5);
    card(14, 14, [0, -6, 0], "#5A3A20", 0.5);
    const target = pmrem.fromScene(room, 0.03);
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

export type Look = { key: string; power: number; fill: number; rim: string; rimPower: number; beam: number; wall: number };

export const LOOK: Record<"warm" | "alarm" | "good" | "calm", Look> = {
  warm: { key: G.key, power: 230, fill: 0.34, rim: "#A9C6FF", rimPower: 46, beam: 0.5, wall: 30 },
  alarm: { key: "#FFD9BC", power: 120, fill: 0.26, rim: G.alarm, rimPower: 60, beam: 0.3, wall: 12 },
  good: { key: "#FFE2B8", power: 215, fill: 0.46, rim: "#FFC37A", rimPower: 80, beam: 0.1, wall: 34 },
  calm: { key: "#FFE0B4", power: 185, fill: 0.42, rim: "#BCD2FF", rimPower: 46, beam: 0.12, wall: 32 },
};

const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

export const mixLook = (a: Look, b: Look, k: number): Look => {
  const n = (x: number, y: number) => x + (y - x) * k;
  return { key: mixHex(a.key, b.key, k), power: n(a.power, b.power), fill: n(a.fill, b.fill), rim: mixHex(a.rim, b.rim, k), rimPower: n(a.rimPower, b.rimPower), beam: n(a.beam, b.beam), wall: n(a.wall, b.wall) };
};

const Aim: React.FC<{ from: V3; to: V3; color: string; power: number; angle: number; penumbra?: number; shadow?: boolean }> = ({ from, to, color, power, angle, penumbra = 0.7, shadow = false }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(...from);
  light.target.position.set(...to);
  light.color.set(color);
  light.intensity = power;
  light.angle = angle;
  light.penumbra = penumbra;
  light.decay = 2;
  light.castShadow = shadow;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.radius = 5;
  light.shadow.bias = -0.0009;
  light.shadow.normalBias = 0.03;
  light.shadow.camera.near = 1;
  light.shadow.camera.far = 14;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number; shift?: number };

export const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  camera.fov = c.fov;
  camera.aspect = 1080 / 1920;
  camera.near = 0.1;
  camera.far = 60;
  camera.position.set(...c.pos);
  camera.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0);
  camera.lookAt(...c.tgt);
  camera.setViewOffset(1080, 1920, 0, c.shift ?? 0, 1080, 1920);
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

export const GymStage: React.FC<{ f: number; cam: Cam; look: Look; keyAt?: V3; keyTo?: V3; platform?: boolean; lamp?: V3; props?: boolean; children: ReactNode }> = ({ f, cam, look, lamp, props = true, keyAt = [-2.6, 5.6, 3.4], keyTo = [0, 0.8, 0], platform, children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} camera={{ fov: 40, near: 0.1, far: 60, position: [0, 2, 8] }}>
    <color attach="background" args={["#08080A"]} />
    <fog attach="fog" args={["#0A0A0D", 11, 22]} />
    <Rig cam={cam} />
    <Studio intensity={look.fill} />
    <Aim from={keyAt} to={keyTo} color={look.key} power={look.power} angle={0.5} shadow />
    <Aim from={[3.6, 3.4, -1.7]} to={[0, 1, 0.2]} color={look.rim} power={look.rimPower} angle={0.8} />
    <Aim from={[-1.4, 5.4, 0.6]} to={[0.2, 2.4, WALL_Z]} color={look.key} power={look.wall} angle={0.85} penumbra={1} />
    <Room platform={platform} />
    {children}
    {props ? <Props /> : null}
    {lamp ? <Lamp at={lamp} color={look.key} power={0.95} /> : null}
    <Beam from={lamp ?? [-2.5, 6.2, 0.4]} to={lamp ? [lamp[0] * 0.2, 0.05, 0] : [0.4, 0.1, 0.3]} radius={1.9} color={look.key} strength={look.beam} />
    <Motes f={f} color={look.key} />
  </ThreeCanvas>
);

const solve = (a: number[][], b: number[]) => {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = m[r]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[r]![j]! -= k * m[c]![j]!;
    }
  }
  return m.map((row, i) => row[n]! / row[i]!);
};

export const OnPlane: React.FC<{ cam: Cam; center: V3; size: [number, number]; px: [number, number]; children: ReactNode }> = ({ cam, center, size, px, children }) => {
  const transform = useMemo(() => {
    const camera = new THREE.PerspectiveCamera();
    applyCam(camera, cam);
    const [cw, ch] = size;
    const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
      const v = new THREE.Vector3(center[0] + (sx! * cw) / 2, center[1] + (sy! * ch) / 2, center[2]).project(camera);
      return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
    });
    const src = [[0, 0], [px[0], 0], [px[0], px[1]], [0, px[1]]];
    const a: number[][] = [];
    const b: number[] = [];
    src.forEach(([x, y], i) => {
      const [u, v] = corners[i]!;
      a.push([x!, y!, 1, 0, 0, 0, -x! * u!, -y! * u!], [0, 0, 0, x!, y!, 1, -x! * v!, -y! * v!]);
      b.push(u!, v!);
    });
    const [h0, h1, h2, h3, h4, h5, h6, h7] = solve(a, b) as [number, number, number, number, number, number, number, number];
    return `matrix3d(${h0},${h3},0,${h6},${h1},${h4},0,${h7},0,0,1,0,${h2},${h5},0,1)`;
  }, [JSON.stringify(cam), center.join(), size.join(), px.join()]);
  return <div style={{ position: "absolute", left: 0, top: 0, width: px[0], height: px[1], transformOrigin: "0 0", transform, overflow: "hidden" }}>{children}</div>;
};

const Tick: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff" style={{ flexShrink: 0, display: "block" }}>
    <path d="M9.700 20.300 3.300 14.100a1.700 1.700 0 0 1 2.400-2.400l3.900 3.700 8.600-9.900a1.700 1.700 0 0 1 2.600 2.200z" />
  </svg>
);

const Toggle: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ width: 236, height: 132, borderRadius: 66, background: p > 0.5 ? G.green : "#C9C5BD", position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 12 + p * 104, top: 12, width: 108, height: 108, borderRadius: 54, background: "#fff", boxShadow: "2px 5px 10px rgba(0,0,0,0.28)" }} />
  </div>
);

export const SCREEN_PX: [number, number] = [992, 900];

export type FixTimes = { cut: number; toggle: number; rows: number[] };

export const FixScreen: React.FC<{ f: number; t: FixTimes; domains: string[] }> = ({ f, t, domains }) => {
  const on = Math.min(1, Math.max(0, snap(f, t.toggle)));
  const lit = tween(f, t.toggle, t.toggle + 5);
  return (
    <div style={{ position: "absolute", inset: 0, background: G.snow, fontFamily: FONT.ui, color: G.ink }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 50, top: 40, height: 100 }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 176, height: 230, borderRadius: 44, background: lit > 0 ? "#DDF2E5" : "#ECE7DD", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", boxSizing: "border-box" }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 130, letterSpacing: "-0.05em", whiteSpace: "nowrap" }}>Warm-up</span>
        <Toggle p={on} />
      </div>
      {domains.map((d, i) => {
        const at = t.rows[i]!;
        const ok = tween(f, at, at + 4);
        return (
          <div key={d} style={{ position: "absolute", left: 52, right: 44, top: 422 + i * 152, height: 152, display: "flex", alignItems: "center", borderBottom: i < 2 ? "3px solid rgba(23,23,27,0.12)" : undefined, boxSizing: "border-box" }}>
            <span style={{ fontWeight: 680, fontSize: 68, letterSpacing: "-0.045em", whiteSpace: "nowrap" }}>{d}</span>
            <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, height: 100, padding: "0 32px 0 24px", borderRadius: 50, background: G.green, color: "#fff", fontWeight: 680, fontSize: 54, letterSpacing: "-0.03em", opacity: ok, transform: `scale(${0.86 + 0.14 * snap(f, at)})`, transformOrigin: "100% 50%" }}>
              <Tick size={50} />
              Healthy
            </span>
          </div>
        );
      })}
    </div>
  );
};

export type OfferTimes = { free: number; start: number; karo: number; url: number; pay: number; tap: number };

export const OfferScreen: React.FC<{ f: number; t: OfferTimes }> = ({ f, t }) => {
  const press = f >= t.tap - 4 && f < t.tap + 9 ? Math.sin(((f - t.tap + 4) / 13) * Math.PI) : 0;
  const rise = (at: number) => ({ display: "inline-block", transform: `translateY(${(1 - settle(f, at - 2)) * 130}%)` });
  const row = { overflow: "hidden", height: 212, lineHeight: "204px", paddingRight: 30, whiteSpace: "nowrap" as const };
  return (
    <div style={{ position: "absolute", inset: 0, background: G.snow, color: G.ink }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 50, top: 38, height: 82 }} />
      <div style={{ position: "absolute", left: 40, top: 122, fontFamily: FONT.display, fontWeight: 760, fontSize: 210, letterSpacing: "-0.06em" }}>
        <div style={row}>
          <span style={rise(t.free)}>Free mein</span>
        </div>
        <div style={row}>
          <span style={{ ...rise(t.start), marginRight: "0.2em" }}>start</span>
          <span style={rise(t.karo)}>karo</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 560, height: 196, borderRadius: 50, background: `linear-gradient(170deg, #2C74CB, ${G.brand})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 50px 6px", boxSizing: "border-box", fontFamily: FONT.display, fontWeight: 720, fontSize: 128, letterSpacing: "-0.05em", opacity: tween(f, t.url - 1, t.url + 4), transform: `translateY(${(1 - settle(f, t.url)) * 60}px) scale(${1 - press * 0.035})`, boxShadow: `5px ${14 - press * 9}px ${26 - press * 14}px rgba(20,50,110,0.36)` }}>
        mailinfra.co
        <svg width="118" height="118" viewBox="0 0 24 24" fill="#fff" style={{ transform: `translateX(${press * 12}px)` }}>
          <path d="M4 10.650h12.700l-4.200-4.200a1.350 1.350 0 0 1 1.910-1.910l6.500 6.500a1.350 1.350 0 0 1 0 1.910l-6.500 6.500a1.350 1.350 0 0 1-1.910-1.910l4.200-4.200H4a1.350 1.350 0 0 1 0-2.690z" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 48, top: 774, height: 116, paddingRight: 20, lineHeight: "112px", overflow: "hidden", fontFamily: FONT.display, fontWeight: 680, fontSize: 83, letterSpacing: "-0.045em", whiteSpace: "nowrap" }}>
        <span style={rise(t.pay)}>Paise tab, jab kaam kare</span>
      </div>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const GymCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1192 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ background: "rgba(10,10,12,0.92)", borderRadius: 24, padding: "14px 34px 18px", fontFamily: FONT.ui, fontWeight: 680, fontSize: 62, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.4)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

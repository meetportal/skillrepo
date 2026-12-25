import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { Img, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const C = {
  lacquer: "#8C0F12",
  lacquerDeep: "#5A0709",
  brass: "#CF9C48",
  gold: "#F4C25A",
  cream: "#FBF1DC",
  ink: "#1A1310",
  soft: "#5E5249",
  spam: "#D81E1A",
  spamHot: "#FF3A26",
  inbox: "#14955A",
  inboxHot: "#22E585",
  marigold: "#F28A0C",
  marigoldDeep: "#E25F08",
  haldi: "#FFB51E",
  brand: "#1F63B5",
  teal: "#0FA39A",
  amber: "#F0A019",
  violet: "#8B5CF6",
};

export const DOMAIN_TINT = [C.teal, C.amber, C.violet];

const DISPLAY = `"${FONT.display}"`;
const UI = `"${FONT.ui}"`;

export const M = {
  w: 1.6,
  bodyH: 3.16,
  depth: 0.8,
  mouth: { x: 0.36, y0: 0.52, y1: 0.8 },
  trayY: 0.36,
  door: { x0: -0.71, x1: 0.71, y0: 0.86, y1: 1.76 },
  comp: { x0: -0.7, x1: 0.7, y0: 0.87, y1: 1.75, back: -0.45 },
  sign: { y: 1.95, w: 1.2, h: 0.28 },
  win: { x0: -0.6, x1: 0.6, y0: 2.25, y1: 2.91 },
  drum: { r: 0.48, w: 0.37, y: 2.58, z: -0.53, xs: [-0.4, 0, 0.4] },
  labelY: 3.045,
  crown: { y0: 3.16, h: 1.6, arch: 0.36 },
  tri: { w: 1.36, h: 1.44, y: 3.98, n: 12, z: 0.03 },
  lever: { x: 0.85, y: 2.4, z: -0.32, len: 0.95 },
  coin: { x: 0.34, y: 1.5 },
  plateYs: [1.49, 1.3, 1.11],
  dial: { x: 0.47, y: 1.48, r: 0.2 },
  plate: { x: -0.29, w: 0.78 },
  gov: { x: 0.45, y: 0.9 },
  bin: { x: -0.86, z: 0.58, r: 0.22, h: 0.3 },
};

export const TILES = 12;

const cache = new Map<string, unknown>();
export const once = <T,>(key: string, make: () => T): T => {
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

export const art = (key: string, cw: number, ch: number, paint: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void) =>
  once(`art-${key}`, () => {
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.textBaseline = "alphabetic";
    paint(ctx, cw, ch);
    return asTexture(c);
  });

const useDispose = (res: { dispose: () => void }) => useLayoutEffect(() => () => res.dispose(), [res]);

const LOGOS: Record<string, HTMLImageElement> = {};

export const melaReady = () =>
  Promise.all(
    (["color", "white"] as const).map(
      (k) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            LOGOS[k] = img;
            resolve();
          };
          img.onerror = () => reject(new Error(`logo ${k}`));
          img.src = staticFile(`logos/mailinfra-logo-${k}.svg`);
        }),
    ),
  );

export const drawLogo = (ctx: CanvasRenderingContext2D, kind: "color" | "white", x: number, y: number, h: number) => {
  const img = LOGOS[kind];
  if (img) ctx.drawImage(img, x, y, (h * 143.71) / 32, h);
};

export const fit = (ctx: CanvasRenderingContext2D, text: string, weight: number, max: number, width: number, family = DISPLAY, track = -0.04) => {
  ctx.font = `${weight} 100px ${family}`;
  ctx.letterSpacing = `${100 * track}px`;
  const size = Math.min(max, (width / ctx.measureText(text).width) * 100);
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${size * track}px`;
  return size;
};

const softDot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.55)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return asTexture(c);
  });

const bokehDisc = () =>
  once("bokeh", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.78, "rgba(255,255,255,0.7)");
    g.addColorStop(0.9, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();
    return asTexture(c);
  });

const glare = () =>
  once("glare", () => {
    const c = makeCanvas(512, 300);
    const ctx = c.getContext("2d")!;
    const streak = (x: number, w: number, a: number) => {
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, `rgba(255,244,226,${a})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save();
      ctx.transform(1, 0, -0.55, 1, 0, 0);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, w, 300);
      ctx.restore();
    };
    streak(90, 120, 0.42);
    streak(250, 40, 0.3);
    streak(380, 90, 0.16);
    const top = ctx.createLinearGradient(0, 0, 0, 300);
    top.addColorStop(0, "rgba(255,236,210,0.22)");
    top.addColorStop(0.35, "rgba(255,236,210,0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, 512, 300);
    return asTexture(c);
  });

const noiseCanvas = (key: string, cw: number, ch: number, base: string, specks: [string, number][], n = 4000) =>
  once(key, () => {
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < n; i++) {
      const r = (s: string) => random(`${key}${s}${i}`);
      const [col, a] = specks[Math.floor(r("c") * specks.length)]!;
      ctx.globalAlpha = a * (0.4 + r("a") * 0.6);
      ctx.fillStyle = col;
      ctx.fillRect(r("x") * cw, r("y") * ch, 1 + r("w") * 5, 1 + r("h") * 3);
    }
    ctx.globalAlpha = 1;
    const t = asTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });

const earth = () => noiseCanvas("earth", 512, 512, "#3A2618", [["#5A3C24", 0.5], ["#22150D", 0.6], ["#7A5536", 0.25]], 9000);

const Lacquer: React.FC<{ color?: string; map?: THREE.Texture }> = ({ color = C.lacquer, map }) => <meshPhysicalMaterial color={map ? "#FFFFFF" : color} map={map} roughness={0.32} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1.1} />;
const Brass: React.FC<{ rough?: number }> = ({ rough = 0.3 }) => <meshStandardMaterial color={C.brass} roughness={rough} metalness={1} envMapIntensity={1.6} />;
const Chrome: React.FC = () => <meshStandardMaterial color="#DADCE2" roughness={0.14} metalness={1} envMapIntensity={1.8} />;
const Dark: React.FC<{ color?: string }> = ({ color = "#130C0A" }) => <meshStandardMaterial color={color} roughness={0.85} />;

const rounded = (rw: number, rh: number, rd: number, r: number) => once(`rb${rw},${rh},${rd},${r}`, () => new RoundedBoxGeometry(rw, rh, rd, 3, r));

const Block: React.FC<{ size: V3; r?: number; at?: V3; rot?: V3; children: ReactNode; shadow?: boolean }> = ({ size, r = 0.012, at, rot, children, shadow = true }) => (
  <mesh position={at} rotation={rot} geometry={rounded(...size, r)} castShadow={shadow} receiveShadow>
    {children}
  </mesh>
);

const Cavity: React.FC<{ x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; color?: string }> = ({ x0, x1, y0, y1, z0, z1, color = "#0C0706" }) => (
  <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} receiveShadow>
    <boxGeometry args={[x1 - x0, y1 - y0, z1 - z0]} />
    <meshStandardMaterial color={color} roughness={0.9} side={THREE.BackSide} />
  </mesh>
);

const bulbMaterial = () =>
  once(
    "bulbmat",
    () =>
      new THREE.ShaderMaterial({
        vertexShader: "varying vec3 vN; varying vec3 vC; void main(){ vC = instanceColor; vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }",
        fragmentShader: `
          varying vec3 vN; varying vec3 vC;
          void main(){
            float n = clamp(vN.z, 0.0, 1.0);
            float l = max(vC.r, max(vC.g, vC.b));
            float glint = pow(max(dot(vN, normalize(vec3(-0.5, 0.62, 0.6))), 0.0), 40.0);
            vec3 col = vC * (0.2 + 0.9 * n) + mix(vC, vec3(1.0, 0.95, 0.86), 0.75) * pow(n, 4.0) * l * l + vec3(0.2) * glint;
            gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
  );

export const Bulbs: React.FC<{ points: V3[]; size: number; color: string | ((i: number) => string); level: (i: number) => number; halo?: number }> = ({ points, size, color, level, halo = 10 }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(once("bulbgeo", () => new THREE.SphereGeometry(1, 20, 14)), bulbMaterial(), points.length);
    m.frustumCulled = false;
    const mat = new THREE.Matrix4();
    points.forEach((p, i) => m.setMatrixAt(i, mat.makeScale(size, size, size).setPosition(...p)));
    return m;
  }, [points, size]);
  const glow = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points.flat()), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(points.length * 3), 3));
    return g;
  }, [points]);
  useDispose(glow);
  const cols = glow.attributes.color as THREE.BufferAttribute;
  points.forEach((_, i) => {
    const l = level(i);
    const tint = new THREE.Color(typeof color === "string" ? color : color(i));
    mesh.setColorAt(i, tint.clone().multiplyScalar(0.05 + 0.95 * l));
    cols.setXYZ(i, tint.r * l, tint.g * l, tint.b * l);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  cols.needsUpdate = true;
  return (
    <>
      <primitive object={mesh} />
      <points geometry={glow} renderOrder={16} frustumCulled={false}>
        <pointsMaterial map={softDot()} vertexColors size={size * halo} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </>
  );
};

export type Sym = "env" | "flower" | "diya" | "star" | "spam" | "blocked" | "invoice" | "inbox" | "reply";

export const PROBLEM_STRIP: Sym[] = ["env", "spam", "flower", "blocked", "diya", "invoice", "star", "spam", "env", "blocked", "flower", "invoice"];
export const FIX_STRIP: Sym[] = ["inbox", "env", "reply", "flower", "inbox", "diya", "reply", "star", "inbox", "env", "reply", "flower"];

const TW = 384;
const TH = 256;

const envelopeIcon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, fill = "#E7C99A", line = "#7A5428") => {
  const h = w * 0.64;
  ctx.save();
  ctx.translate(cx - w / 2, cy - h / 2);
  ctx.fillStyle = fill;
  ctx.strokeStyle = line;
  ctx.lineWidth = w * 0.05;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, w * 0.06);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.04, h * 0.06);
  ctx.lineTo(w / 2, h * 0.58);
  ctx.lineTo(w * 0.96, h * 0.06);
  ctx.stroke();
  ctx.restore();
};

const marigoldIcon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
  for (let ring = 0; ring < 4; ring++) {
    const rr = r * (1 - ring * 0.22);
    const n = 14 - ring * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.3;
      ctx.fillStyle = ring % 2 ? C.haldi : C.marigold;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * rr * 0.62, cy + Math.sin(a) * rr * 0.62, rr * 0.34, rr * 0.22, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#B34A06";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
};

const diyaIcon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) => {
  const flame = ctx.createRadialGradient(cx, cy - s * 0.42, 0, cx, cy - s * 0.42, s * 0.5);
  flame.addColorStop(0, "rgba(255,200,80,0.6)");
  flame.addColorStop(1, "rgba(255,160,40,0)");
  ctx.fillStyle = flame;
  ctx.fillRect(cx - s, cy - s, s * 2, s * 1.2);
  ctx.fillStyle = "#FFB21E";
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.78);
  ctx.bezierCurveTo(cx + s * 0.2, cy - s * 0.42, cx + s * 0.16, cy - s * 0.12, cx, cy - s * 0.1);
  ctx.bezierCurveTo(cx - s * 0.16, cy - s * 0.12, cx - s * 0.2, cy - s * 0.42, cx, cy - s * 0.78);
  ctx.fill();
  ctx.fillStyle = "#A24A1E";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.62, cy - s * 0.06);
  ctx.quadraticCurveTo(cx, cy + s * 0.62, cx + s * 0.62, cy - s * 0.06);
  ctx.quadraticCurveTo(cx + s * 0.75, cy - s * 0.12, cx + s * 0.86, cy - s * 0.2);
  ctx.lineTo(cx - s * 0.62, cy - s * 0.06);
  ctx.fill();
  ctx.fillStyle = "#D9772E";
  ctx.fillRect(cx - s * 0.5, cy - s * 0.08, s, s * 0.06);
};

const starIcon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
  ctx.fillStyle = C.gold;
  ctx.strokeStyle = "#9A6812";
  ctx.lineWidth = r * 0.08;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.44 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
};

const replyArrow = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, width = 2.6) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("m9 15-5-5 5-5M4 10h9.5a6.5 6.5 0 0 1 6.5 6.5V19"));
  ctx.restore();
};

const word = (ctx: CanvasRenderingContext2D, text: string, cx: number, base: number, max: number, width: number, color: string, weight = 800) => {
  ctx.textAlign = "center";
  fit(ctx, text, weight, max, width, DISPLAY, -0.02);
  ctx.fillStyle = color;
  ctx.fillText(text, cx, base);
  ctx.textAlign = "left";
};

const paintTile = (ctx: CanvasRenderingContext2D, s: Sym, x: number, y: number, edge?: string) => {
  const cx = x + TW / 2;
  const cy = y + TH / 2;
  const bg: Record<Sym, string> = { env: C.cream, flower: C.cream, diya: C.cream, star: C.cream, spam: "#C41814", blocked: "#1E1614", invoice: "#FFFDF6", inbox: "#118A50", reply: "#E9AE2E" };
  ctx.fillStyle = bg[s];
  ctx.fillRect(x, y, TW, TH);
  const g = ctx.createLinearGradient(0, y, 0, y + TH);
  g.addColorStop(0, "rgba(0,0,0,0.14)");
  g.addColorStop(0.18, "rgba(0,0,0,0)");
  g.addColorStop(0.82, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.16)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, TW, TH);
  if (s === "env") envelopeIcon(ctx, cx, cy, 190);
  if (s === "flower") marigoldIcon(ctx, cx, cy, 96);
  if (s === "diya") diyaIcon(ctx, cx, cy + 30, 112);
  if (s === "star") starIcon(ctx, cx, cy + 6, 92);
  if (s === "spam") word(ctx, "SPAM", cx, cy + 46, 132, TW - 60, "#FFFFFF");
  if (s === "blocked") {
    ctx.strokeStyle = C.spamHot;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(cx, cy - 34, 54, 0, Math.PI * 2);
    ctx.moveTo(cx - 38, cy - 72);
    ctx.lineTo(cx + 38, cy + 4);
    ctx.stroke();
    word(ctx, "BLOCKED", cx, cy + 96, 76, TW - 56, "#FFFFFF");
  }
  if (s === "invoice") {
    ctx.fillStyle = "#EFE6D2";
    ctx.fillRect(cx - 54, cy - 98, 108, 120);
    ctx.fillStyle = "#B8AA90";
    [0, 1, 2, 3].forEach((i) => ctx.fillRect(cx - 38, cy - 78 + i * 24, i === 3 ? 44 : 76, 9));
    word(ctx, "INVOICE", cx, cy + 92, 76, TW - 56, C.spam);
  }
  if (s === "inbox") {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 13;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy - 40);
    ctx.lineTo(cx - 70, cy + 4);
    ctx.lineTo(cx - 28, cy + 4);
    ctx.lineTo(cx - 18, cy + 22);
    ctx.lineTo(cx + 18, cy + 22);
    ctx.lineTo(cx + 28, cy + 4);
    ctx.lineTo(cx + 70, cy + 4);
    ctx.lineTo(cx + 70, cy - 40);
    ctx.moveTo(cx - 70, cy - 40);
    ctx.lineTo(cx - 48, cy - 84);
    ctx.lineTo(cx + 48, cy - 84);
    ctx.lineTo(cx + 70, cy - 40);
    ctx.stroke();
    word(ctx, "INBOX", cx, cy + 104, 84, TW - 70, "#FFFFFF");
  }
  if (s === "reply") {
    replyArrow(ctx, cx - 62, cy - 112, 124, C.ink, 2.8);
    word(ctx, "REPLY", cx, cy + 104, 84, TW - 70, C.ink);
  }
  if (edge) {
    ctx.fillStyle = edge;
    ctx.fillRect(x, y, 22, TH);
    ctx.fillRect(x + TW - 22, y, 22, TH);
  }
  ctx.fillStyle = "rgba(40,20,10,0.55)";
  ctx.fillRect(x, y, TW, 4);
};

export const stripTexture = (strip: Sym[], edge?: string) =>
  once(`strip-${strip.join()}-${edge ?? ""}`, () => {
    const c = makeCanvas(TW, TH * strip.length);
    const ctx = c.getContext("2d")!;
    strip.forEach((s, k) => paintTile(ctx, s, 0, TH * (strip.length - 1 - k), edge));
    const t = asTexture(c);
    t.wrapT = THREE.RepeatWrapping;
    return t;
  });

const drumMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, blur: { value: 0 }, lamp: { value: new THREE.Color(1, 1, 1) }, flash: { value: new THREE.Color(0, 0, 0) } },
    vertexShader: "varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D map; uniform float blur; uniform vec3 lamp; uniform vec3 flash;
      varying vec2 vUv; varying vec3 vN;
      void main(){
        vec2 st = vec2(1.0 - vUv.y, vUv.x);
        vec3 acc = vec3(0.0);
        for (int i = 0; i < 21; i++) {
          float k = float(i) / 20.0 - 0.5;
          acc += texture2D(map, st + vec2(0.0, k * blur)).rgb;
        }
        acc /= 21.0;
        vec3 n = normalize(vN);
        float face = clamp(n.z, 0.0, 1.0);
        float shade = 0.12 + 0.95 * pow(face, 1.6);
        float sheen = pow(face, 18.0) * 0.12;
        vec3 col = acc * shade * lamp + sheen + flash * pow(face, 3.0);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });

export type ReelLook = { pos: number; speed: number; strip: Sym[]; edge?: string; flash?: string; flashLevel?: number };

const Drum: React.FC<{ x: number; look: ReelLook; lamp: number }> = ({ x, look, lamp }) => {
  const mat = useMemo(drumMaterial, []);
  useDispose(mat);
  const geo = once("drumgeo", () => new THREE.CylinderGeometry(M.drum.r, M.drum.r, M.drum.w, 128, 1, true));
  mat.uniforms.map!.value = stripTexture(look.strip, look.edge);
  mat.uniforms.blur!.value = Math.min(0.24, (Math.abs(look.speed) * 0.62) / TILES);
  mat.uniforms.lamp!.value = new THREE.Color(1.0, 0.95, 0.86).multiplyScalar(lamp);
  mat.uniforms.flash!.value = new THREE.Color(look.flash ?? "#000000").multiplyScalar(look.flashLevel ?? 0);
  return (
    <group position={[x, M.drum.y, M.drum.z]} rotation={[(look.pos * Math.PI * 2) / TILES, 0, 0]}>
      <mesh geometry={geo} material={mat} rotation={[0, 0, Math.PI / 2]} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * M.drum.w) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[M.drum.r + 0.012, M.drum.r + 0.012, 0.014, 96]} />
          <Brass rough={0.42} />
        </mesh>
      ))}
    </group>
  );
};

export type Spin = { start: number; stop: number; land: number };

export const reelAt = (f: number, spins: Spin[], rest: number) => {
  let from = rest;
  for (const s of spins) {
    if (f < s.start) return from;
    const D = s.land - from;
    if (f <= s.stop) {
      const p = (f - s.start) / (s.stop - s.start);
      const kick = f - s.start < 7 ? -0.22 * Math.sin((Math.PI * (f - s.start)) / 7) : 0;
      return from + (D + 0.16) * (1 - Math.pow(1 - p, 2.4)) + kick;
    }
    const k = f - s.stop;
    if (k < 26) return s.land + 0.16 * Math.exp(-k / 3.2) * Math.cos(k * 0.78);
    from = s.land;
  }
  return from;
};

export const reelLook = (f: number, spins: Spin[], rest: number) => {
  const pos = reelAt(f, spins, rest);
  const a = reelAt(f - 0.5, spins, rest);
  const b = reelAt(f + 0.5, spins, rest);
  return { pos, speed: b - a };
};

export const landOn = (strip: Sym[], sym: Sym, after: number, loops = 2, pick = 0) => {
  const hits = strip.map((s, k) => (s === sym ? k : -1)).filter((k) => k >= 0);
  const k = hits[pick % hits.length]!;
  let base = Math.ceil((after - (k + 0.5)) / TILES) * TILES + k + 0.5;
  base += loops * TILES;
  return base;
};

const signTexture = (text: string, color: string, level: number) =>
  art(`sign-${text}-${color}-${Math.round(level * 8)}`, 1200, 300, (ctx, cw, ch) => {
    ctx.fillStyle = "#120806";
    ctx.fillRect(0, 0, cw, ch);
    const lv = level;
    const g = ctx.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, cw * 0.6);
    g.addColorStop(0, `rgba(${new THREE.Color(color).multiplyScalar(255 * 0.35 * lv).toArray().map(Math.round).join(",")},1)`);
    g.addColorStop(1, "rgba(18,8,6,1)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    if (!text) return;
    ctx.textAlign = "center";
    const size = fit(ctx, text, 820, 230, cw - 120, DISPLAY, 0.01);
    ctx.shadowColor = color;
    ctx.shadowBlur = 40 * lv;
    ctx.fillStyle = new THREE.Color(color).lerp(new THREE.Color("#FFFFFF"), 0.35 * lv).multiplyScalar(0.3 + 0.7 * lv).getStyle();
    ctx.fillText(text, cw / 2, ch / 2 + size * 0.36);
    ctx.shadowBlur = 0;
  });

export type SignState = { text: string; color: string; level: number };

export const ResultSign: React.FC<{ sign: SignState }> = ({ sign }) => {
  const { y, w, h } = M.sign;
  const tex = signTexture(sign.text, sign.color, sign.level);
  return (
    <group position={[0, y, 0]}>
      <Block size={[w + 0.08, h + 0.08, 0.04]} at={[0, 0, 0.0]} r={0.015}>
        <Brass rough={0.34} />
      </Block>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={glare()} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {sign.level > 0.05 && sign.text ? <pointLight position={[0, 0, 0.5]} color={sign.color} intensity={1.6 * sign.level} distance={2.2} decay={2} /> : null}
    </group>
  );
};

const labelTexture = (text: string, tint: string, on: number) =>
  art(`label-${text}-${Math.round(on * 6)}`, 350, 100, (ctx, cw, ch) => {
    ctx.fillStyle = "#1A100C";
    ctx.beginPath();
    ctx.roundRect(0, 0, cw, ch, 22);
    ctx.fill();
    if (on <= 0) {
      ctx.fillStyle = C.brass;
      [0.3, 0.5, 0.7].forEach((k) => {
        ctx.beginPath();
        ctx.arc(cw * k, ch / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }
    ctx.globalAlpha = on;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.roundRect(6, 6, cw - 12, ch - 12, 18);
    ctx.fill();
    ctx.textAlign = "center";
    fit(ctx, text, 800, 78, cw - 40, DISPLAY, -0.03);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, cw / 2, ch / 2 + 27);
    ctx.globalAlpha = 1;
  });

export const ReelLabels: React.FC<{ texts: string[]; on: number[] }> = ({ texts, on }) => (
  <>
    {M.drum.xs.map((x, i) => (
      <group key={i} position={[x, M.labelY, 0.004]}>
        <Block size={[0.37, 0.115, 0.018]} r={0.01}>
          <Brass rough={0.35} />
        </Block>
        <mesh position={[0, 0, 0.0095]}>
          <planeGeometry args={[0.35, 0.1]} />
          <meshBasicMaterial map={labelTexture(texts[i] ?? "", DOMAIN_TINT[i]!, on[i] ?? 0)} toneMapped={false} color={new THREE.Color().setScalar(0.85 + 0.15 * (on[i] ?? 0))} />
        </mesh>
      </group>
    ))}
  </>
);

export const ReelWindow: React.FC<{ reels: ReelLook[]; lamp: number; payline: string; paylineLevel: number }> = ({ reels, lamp, payline, paylineLevel }) => {
  const { x0, x1, y0, y1 } = M.win;
  const cy = (y0 + y1) / 2;
  const ww = x1 - x0;
  const wh = y1 - y0;
  return (
    <group>
      <Cavity x0={x0} x1={x1} y0={y0} y1={y1} z0={-1.08} z1={-0.06} />
      {reels.map((r, i) => (
        <Drum key={i} x={M.drum.xs[i]!} look={r} lamp={lamp} />
      ))}
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, cy, -0.03]} castShadow>
          <boxGeometry args={[0.024, wh, 0.05]} />
          <Chrome />
        </mesh>
      ))}
      <mesh position={[0, y1 - 0.06, -0.035]}>
        <planeGeometry args={[ww, 0.14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh position={[0, y0 + 0.06, -0.035]}>
        <planeGeometry args={[ww, 0.14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.48} depthWrite={false} />
      </mesh>
      {[
        [0, y1 + 0.035, ww + 0.14, 0.07],
        [0, y0 - 0.035, ww + 0.14, 0.07],
        [x0 - 0.035, cy, 0.07, wh],
        [x1 + 0.035, cy, 0.07, wh],
      ].map(([x, y, bw, bh], i) => (
        <Block key={i} size={[bw!, bh!, 0.05]} at={[x!, y!, 0.012]} r={0.02}>
          <Chrome />
        </Block>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (ww / 2 + 0.09), cy, 0.04]} rotation={[0, 0, (s * Math.PI) / 2]} castShadow>
          <coneGeometry args={[0.045, 0.1, 3]} />
          <meshStandardMaterial color={paylineLevel > 0.05 ? payline : C.brass} emissive={payline} emissiveIntensity={paylineLevel * 1.4} roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, cy, 0.0]}>
        <planeGeometry args={[ww, 0.008]} />
        <meshBasicMaterial color={payline} transparent opacity={0.25 + 0.6 * paylineLevel} toneMapped={false} />
      </mesh>
      <mesh position={[0, cy, 0.006]}>
        <planeGeometry args={[ww, wh]} />
        <meshBasicMaterial map={glare()} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

const frontShape = () =>
  once("frontshape", () => {
    const s = new THREE.Shape();
    const hw = M.w / 2;
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, M.bodyH);
    s.lineTo(-hw, M.bodyH);
    s.lineTo(-hw, 0);
    const hole = (x0: number, y0: number, x1: number, y1: number, r: number) => {
      const p = new THREE.Path();
      p.moveTo(x0 + r, y0);
      p.lineTo(x1 - r, y0);
      p.quadraticCurveTo(x1, y0, x1, y0 + r);
      p.lineTo(x1, y1 - r);
      p.quadraticCurveTo(x1, y1, x1 - r, y1);
      p.lineTo(x0 + r, y1);
      p.quadraticCurveTo(x0, y1, x0, y1 - r);
      p.lineTo(x0, y0 + r);
      p.quadraticCurveTo(x0, y0, x0 + r, y0);
      s.holes.push(p);
    };
    hole(-M.mouth.x, M.mouth.y0, M.mouth.x, M.mouth.y1, 0.06);
    hole(M.comp.x0, M.comp.y0, M.comp.x1, M.comp.y1, 0.02);
    hole(M.win.x0, M.win.y0, M.win.x1, M.win.y1, 0.03);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 12 });
    return g;
  });

const paisley = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 / s;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-34, 20, -30, -26, 0, -30);
  ctx.bezierCurveTo(26, -32, 30, -6, 12, 6);
  ctx.bezierCurveTo(30, 12, 22, 30, 0, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-4, 4, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

const frontTexture = () =>
  once("fronttex", () => {
    const pxu = 640;
    const cw = Math.round(M.w * pxu);
    const ch = Math.round(M.bodyH * pxu);
    const c = makeCanvas(cw, ch);
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, "#9A1316");
    g.addColorStop(1, "#740B0E");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    const Y = (y: number) => ch - y * pxu;
    const X = (x: number) => (x + M.w / 2) * pxu;
    const frame = (x0: number, y0: number, x1: number, y1: number, pad: number) => {
      ctx.strokeStyle = "rgba(244,194,90,0.85)";
      ctx.lineWidth = 5;
      ctx.strokeRect(X(x0) - pad, Y(y1) - pad, X(x1) - X(x0) + pad * 2, Y(y0) - Y(y1) + pad * 2);
      ctx.lineWidth = 2;
      ctx.strokeRect(X(x0) - pad - 12, Y(y1) - pad - 12, X(x1) - X(x0) + pad * 2 + 24, Y(y0) - Y(y1) + pad * 2 + 24);
    };
    frame(M.win.x0, M.win.y0, M.win.x1, M.win.y1, 40);
    frame(M.comp.x0, M.comp.y0, M.comp.x1, M.comp.y1, 14);
    frame(-M.mouth.x, M.mouth.y0, M.mouth.x, M.mouth.y1, 20);
    for (let i = 0; i < 6; i++) {
      paisley(ctx, X(-0.72) + (i % 2) * 18, Y(0.3 + i * 0.4), 1.1, 0.4 + i, "rgba(244,194,90,0.55)");
      paisley(ctx, X(0.72) - (i % 2) * 18, Y(0.3 + i * 0.4), 1.1, -0.4 - i, "rgba(244,194,90,0.55)");
    }
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = "rgba(244,194,90,0.7)";
      ctx.beginPath();
      ctx.arc(X(-0.68 + i * 0.17), Y(0.14), 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const t = asTexture(c);
    t.repeat.set(1 / M.w, 1 / M.bodyH);
    t.offset.set(0.5, 0);
    return t;
  });

const doorTexture = () =>
  art("door", 1420, 900, (ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, "#A0161A");
    g.addColorStop(1, "#6E0A0D");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = "rgba(244,194,90,0.9)";
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, cw - 52, ch - 52);
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, cw - 88, ch - 88);
    const cx = 330;
    const cy = ch / 2;
    for (let ring = 0; ring < 3; ring++) {
      const n = 10 + ring * 4;
      const r = 70 + ring * 70;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.2;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = ring === 1 ? "rgba(255,181,30,0.85)" : "rgba(244,194,90,0.75)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 18 + ring * 4, 40 + ring * 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.fillStyle = "#F2C14E";
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#A0161A";
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) paisley(ctx, 720 + i * 150, ch - 130, 1.3, i * 0.9, "rgba(244,194,90,0.6)");
  });

const coinTexture = (locked: boolean) =>
  art(`coin-${locked}`, 560, 240, (ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, "#E9BE6C");
    g.addColorStop(0.5, "#C8923E");
    g.addColorStop(1, "#E2B460");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = "rgba(90,52,14,0.6)";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, cw - 24, ch - 24);
    ctx.textAlign = "center";
    fit(ctx, "willowrig.co", 760, 96, cw - 70, DISPLAY, -0.03);
    ctx.fillStyle = "rgba(255,240,200,0.6)";
    ctx.fillText("willowrig.co", cw / 2 + 2, 104);
    ctx.fillStyle = "#3D230A";
    ctx.fillText("willowrig.co", cw / 2, 101);
    if (!locked) {
      ctx.fillStyle = "#0A0503";
      ctx.beginPath();
      ctx.roundRect(cw / 2 - 170, 156, 340, 34, 17);
      ctx.fill();
      return;
    }
    ctx.fillStyle = C.inbox;
    ctx.beginPath();
    ctx.roundRect(cw / 2 - 150, 140, 300, 66, 33);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cw / 2 - 98, 162, 13, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cw / 2 - 117, 162, 38, 30);
    ctx.textAlign = "left";
    ctx.font = `760 50px ${DISPLAY}`;
    ctx.letterSpacing = "-1px";
    ctx.fillText("safe", cw / 2 - 60, 191);
  });

export const Door: React.FC<{ open: number; gleam?: number; locked?: boolean }> = ({ open, gleam = 0, locked = false }) => {
  const { x0, x1, y0, y1 } = M.door;
  const dw = x1 - x0;
  const dh = y1 - y0;
  return (
    <group position={[x0, y0, 0]} rotation={[0, -open * Math.PI * 0.96, 0]}>
      <Block size={[dw, dh, 0.05]} at={[dw / 2, dh / 2, 0.025]} r={0.012}>
        <meshStandardMaterial color="#3A1A10" roughness={0.7} />
      </Block>
      <mesh position={[dw / 2, dh / 2, 0.0505]} receiveShadow>
        <planeGeometry args={[dw - 0.01, dh - 0.01]} />
        <meshPhysicalMaterial map={doorTexture()} roughness={0.34} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1} />
      </mesh>
      <group position={[M.coin.x - x0, M.coin.y - y0, 0.058]}>
        <Block size={[0.58, 0.26, 0.016]} r={0.01}>
          <Brass rough={0.32} />
        </Block>
        <mesh position={[0, 0, 0.0085]}>
          <planeGeometry args={[0.56, 0.24]} />
          <meshStandardMaterial map={coinTexture(locked)} roughness={0.38} metalness={0.55} envMapIntensity={1.2} emissive="#FFFFFF" emissiveMap={coinTexture(locked)} emissiveIntensity={0.08 + gleam * 0.5} />
        </mesh>
      </group>
      {[0.16, dh - 0.16].map((y) => (
        <mesh key={y} position={[0, y, 0.03]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 16]} />
          <Brass />
        </mesh>
      ))}
      <mesh position={[dw - 0.07, dh / 2, 0.075]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.022, 0.05, 20]} />
        <Brass rough={0.25} />
      </mesh>
      <mesh position={[dw / 2, dh / 2, -0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[dw - 0.02, dh - 0.02]} />
        <meshStandardMaterial color="#2A140C" roughness={0.8} />
      </mesh>
    </group>
  );
};

const boardTexture = () =>
  art("board", 1400, 880, (ctx, cw, ch) => {
    ctx.fillStyle = "#123230";
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = random(`bd${i}`) > 0.5 ? "rgba(0,0,0,0.12)" : "rgba(120,200,190,0.05)";
      ctx.fillRect(random(`bx${i}`) * cw, random(`by${i}`) * ch, 2 + random(`bw${i}`) * 8, 2);
    }
    ctx.strokeStyle = "rgba(244,194,90,0.6)";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, cw - 36, ch - 36);
    [[34, 34], [cw - 34, 34], [34, ch - 34], [cw - 34, ch - 34]].forEach(([x, y]) => {
      ctx.fillStyle = C.brass;
      ctx.beginPath();
      ctx.arc(x!, y!, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    drawLogo(ctx, "white", 56, 40, 92);
  });

const plateTexture = (text: string, tint: string) =>
  art(`plate-${text}`, 780, 160, (ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, "#EBC475");
    g.addColorStop(0.5, "#C99442");
    g.addColorStop(1, "#DDB062");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.roundRect(16, 16, 112, ch - 32, 20);
    ctx.fill();
    fit(ctx, text, 760, 84, cw - 200, DISPLAY, -0.03);
    ctx.fillStyle = "rgba(255,244,210,0.55)";
    ctx.fillText(text, 156, ch / 2 + 30);
    ctx.fillStyle = "#2E1A06";
    ctx.fillText(text, 154, ch / 2 + 28);
  });

const dialTexture = (days: number) =>
  art(`dial-${Math.round(days * 7)}`, 800, 800, (ctx, cw) => {
    const c = cw / 2;
    ctx.fillStyle = "#F7EEDB";
    ctx.beginPath();
    ctx.arc(c, c, c, 0, Math.PI * 2);
    ctx.fill();
    const a0 = Math.PI * 0.8;
    const a1 = Math.PI * 2.2;
    const steps = 60;
    for (let i = 0; i < steps; i++) {
      const k = i / steps;
      ctx.strokeStyle = new THREE.Color("#3C8DD8").lerp(new THREE.Color("#F08A1C"), k).getStyle();
      ctx.lineWidth = 46;
      ctx.beginPath();
      ctx.arc(c, c, c * 0.78, a0 + (a1 - a0) * k, a0 + (a1 - a0) * (k + 1 / steps) + 0.01);
      ctx.stroke();
    }
    ctx.strokeStyle = "#2A1D14";
    for (let i = 0; i <= 20; i++) {
      const a = a0 + ((a1 - a0) * i) / 20;
      const long = i % 5 === 0;
      ctx.lineWidth = long ? 8 : 4;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * c * 0.6, c + Math.sin(a) * c * 0.6);
      ctx.lineTo(c + Math.cos(a) * c * (long ? 0.5 : 0.55), c + Math.sin(a) * c * (long ? 0.5 : 0.55));
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#1E140E";
    fit(ctx, "WARM-UP", 800, 120, 470, DISPLAY, -0.02);
    ctx.fillText("WARM-UP", c, c + 205);
    ctx.font = `650 58px ${UI}`;
    ctx.letterSpacing = "-1px";
    ctx.fillStyle = "#3C8DD8";
    ctx.fillText("thanda", c - 150, c + 118);
    ctx.fillStyle = "#D9700E";
    ctx.fillText("garam", c + 152, c + 118);
    for (let i = 0; i < 7; i++) {
      const on = i < Math.round(days * 7);
      ctx.fillStyle = on ? "#F08A1C" : "#D9CDB6";
      ctx.beginPath();
      ctx.arc(c - 180 + i * 60, c + 290, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  });

const plaqueTexture = () =>
  art("plaque", 600, 160, (ctx, cw, ch) => {
    ctx.fillStyle = "#8E1414";
    ctx.beginPath();
    ctx.roundRect(0, 0, cw, ch, 24);
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(10, 10, cw - 20, ch - 20, 18);
    ctx.stroke();
    ctx.textAlign = "center";
    fit(ctx, "SAFE LIMIT", 800, 100, cw - 80, DISPLAY, 0.0);
    ctx.fillStyle = "#FFF1D6";
    ctx.fillText("SAFE LIMIT", cw / 2, ch / 2 + 34);
  });

const cablePath = (i: number) => {
  const y = M.plateYs[i]!;
  const z = M.comp.back + 0.045;
  const x0 = M.plate.x + M.plate.w / 2 - 0.02;
  const x1 = x0 + 0.05 + i * 0.022;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(x0, y, z),
    new THREE.Vector3(x1 - 0.012, y + 0.005, z),
    new THREE.Vector3(x1, y + 0.04, z),
    new THREE.Vector3(x1, M.comp.y1 - 0.08, z),
    new THREE.Vector3(x1, M.comp.y1 + 0.04, z + 0.02),
  ], false, "catmullrom", 0.2);
};

const Cable: React.FC<{ i: number; p: number }> = ({ i, p }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(cablePath(i), 96, 0.0065, 10, false), [i]);
  useDispose(geo);
  const count = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((count * Math.max(0, Math.min(1, p))) / 6) * 6);
  if (p <= 0) return null;
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={DOMAIN_TINT[i]} roughness={0.4} emissive={DOMAIN_TINT[i]} emissiveIntensity={0.25} />
    </mesh>
  );
};

export type GovState = { spin: number; rise: number; limit: number };

export const Governor: React.FC<{ g: GovState }> = ({ g }) => {
  const top = 1.2;
  const arm = 0.13;
  const phi = 0.22 + g.rise * 0.98;
  const limitY = top - arm * Math.cos(1.2);
  return (
    <group position={[M.gov.x, 0, M.comp.back + 0.14]}>
      <mesh position={[0, M.gov.y + 0.015, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.08, 0.03, 32]} />
        <Brass />
      </mesh>
      <mesh position={[0, (M.gov.y + top) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.009, 0.009, top - M.gov.y, 12]} />
        <Chrome />
      </mesh>
      <mesh position={[0, top + 0.015, 0]} castShadow>
        <sphereGeometry args={[0.022, 16, 12]} />
        <Brass rough={0.22} />
      </mesh>
      <mesh position={[0, limitY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[arm * Math.sin(1.2) + 0.002, 0.006, 8, 64]} />
        <meshStandardMaterial color={C.spam} emissive={C.spamHot} emissiveIntensity={0.3 + g.limit * 1.2} roughness={0.4} />
      </mesh>
      <group position={[0, top, 0]} rotation={[0, g.spin, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} rotation={[0, 0, s * phi]}>
            <mesh position={[0, -arm / 2, 0]} castShadow>
              <cylinderGeometry args={[0.005, 0.005, arm, 8]} />
              <Chrome />
            </mesh>
            <mesh position={[0, -arm, 0]} castShadow>
              <sphereGeometry args={[0.034, 24, 16]} />
              <Brass rough={0.2} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 0.068 + M.gov.y, 0.075]}>
        <planeGeometry args={[0.24, 0.065]} />
        <meshStandardMaterial map={plaqueTexture()} roughness={0.5} emissive="#FFFFFF" emissiveMap={plaqueTexture()} emissiveIntensity={0.12} />
      </mesh>
    </group>
  );
};

export type CompState = { plates: number[]; cables: number[]; dial: number; days: number; gov: GovState; lamp: number };

export const Compartment: React.FC<{ s: CompState; domains: string[] }> = ({ s, domains }) => {
  const { x0, x1, y0, y1, back } = M.comp;
  const z = back + 0.002;
  const needle = Math.PI * 0.8 + Math.PI * 1.4 * s.dial;
  return (
    <group>
      <Cavity x0={x0} x1={x1} y0={y0} y1={y1} z0={back} z1={-0.02} color="#1E120C" />
      <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, z]} receiveShadow>
        <planeGeometry args={[x1 - x0, y1 - y0]} />
        <meshStandardMaterial map={boardTexture()} roughness={0.6} envMapIntensity={0.6} />
      </mesh>
      {domains.map((d, i) => {
        const p = s.plates[i] ?? 0;
        if (p <= 0) return null;
        return (
          <group key={d} position={[M.plate.x, M.plateYs[i]! + 0.08, back + 0.02]} rotation={[(1 - p) * -1.45, 0, 0]}>
            <group position={[0, -0.08, 0]}>
              <Block size={[M.plate.w + 0.02, 0.17, 0.02]} r={0.008}>
                <Brass rough={0.3} />
              </Block>
              <mesh position={[0, 0, 0.0105]}>
                <planeGeometry args={[M.plate.w, 0.16]} />
                <meshStandardMaterial map={plateTexture(d, DOMAIN_TINT[i]!)} roughness={0.42} metalness={0.4} emissive="#FFFFFF" emissiveMap={plateTexture(d, DOMAIN_TINT[i]!)} emissiveIntensity={0.18} />
              </mesh>
              <mesh position={[M.plate.w / 2 - 0.02, 0, 0.02]}>
                <sphereGeometry args={[0.02, 16, 12]} />
                <meshStandardMaterial color={DOMAIN_TINT[i]} emissive={DOMAIN_TINT[i]} emissiveIntensity={(s.cables[i] ?? 0) > 0.05 ? 1.6 : 0.1} />
              </mesh>
            </group>
          </group>
        );
      })}
      {domains.map((d, i) => (
        <Cable key={`c${d}`} i={i} p={s.cables[i] ?? 0} />
      ))}
      <group position={[M.dial.x, M.dial.y, back + 0.03]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[M.dial.r + 0.025, M.dial.r + 0.03, 0.04, 64]} />
          <Brass rough={0.26} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <circleGeometry args={[M.dial.r, 64]} />
          <meshStandardMaterial map={dialTexture(s.days)} roughness={0.5} emissive="#FFFFFF" emissiveMap={dialTexture(s.days)} emissiveIntensity={0.14} />
        </mesh>
        <group position={[0, 0, 0.03]} rotation={[0, 0, -needle + Math.PI / 2]}>
          <mesh position={[0, M.dial.r * 0.36, 0]} castShadow>
            <boxGeometry args={[0.012, M.dial.r * 0.8, 0.006]} />
            <meshStandardMaterial color="#B3120E" roughness={0.4} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.036]}>
          <cylinderGeometry args={[0.022, 0.022, 0.012, 24]} />
          <Brass />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <circleGeometry args={[M.dial.r, 64]} />
          <meshBasicMaterial map={glare()} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <Governor g={s.gov} />
      {s.lamp > 0.01 ? (
        <>
          <mesh position={[-0.1, y1 - 0.03, back + 0.2]}>
            <sphereGeometry args={[0.025, 16, 12]} />
            <meshBasicMaterial color={new THREE.Color("#FFD9A0").multiplyScalar(0.3 + s.lamp)} toneMapped={false} />
          </mesh>
          <pointLight position={[-0.1, y1 - 0.08, back + 0.32]} color="#FFD49A" intensity={1.1 * s.lamp} distance={1.6} decay={2} />
        </>
      ) : null}
    </group>
  );
};

export const Lever: React.FC<{ angle: number }> = ({ angle }) => (
  <group position={[M.lever.x, M.lever.y, M.lever.z]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.13, 0.13, 0.06, 48]} />
      <Chrome />
    </mesh>
    <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.07, 0.08, 0.06, 32]} />
      <Brass rough={0.25} />
    </mesh>
    <group position={[0.07, 0, 0]} rotation={[angle, 0, 0]}>
      <mesh position={[0, M.lever.len / 2, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.028, M.lever.len, 20]} />
        <Chrome />
      </mesh>
      <mesh position={[0, M.lever.len + 0.07, 0]} castShadow>
        <sphereGeometry args={[0.095, 40, 28]} />
        <meshPhysicalMaterial color="#C8100E" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.3} />
      </mesh>
    </group>
  </group>
);

export const leverAngle = (f: number, pulls: number[]) => {
  const rest = -0.14;
  const down = 1.85;
  let a = rest;
  for (const at of pulls) {
    if (f < at - 6) break;
    if (f < at) a = rest + (down - rest) * EASE.in((f - at + 6) / 6);
    else if (f < at + 3) a = down;
    else {
      const k = f - at - 3;
      a = rest + (down - rest) * Math.exp(-k / 2.8) * Math.cos(k * 0.36);
    }
  }
  return a;
};

const marqueeShape = () =>
  once("crownshape", () => {
    const s = new THREE.Shape();
    const hw = 0.84;
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, M.crown.h);
    s.absellipse(0, M.crown.h, hw, M.crown.arch, 0, Math.PI, false);
    s.lineTo(-hw, 0);
    return s;
  });

const crownTexture = () =>
  art("crown", 1700, 2000, (ctx, cw, ch) => {
    ctx.fillStyle = "#7E0C10";
    ctx.fillRect(0, 0, cw, ch);
    const cx = cw / 2;
    const top = ch - (M.crown.h + M.crown.arch) * 1000;
    const cy = top + 360;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI + (i / 25) * Math.PI;
      ctx.fillStyle = i % 2 ? "rgba(244,194,90,0.9)" : "rgba(226,95,8,0.9)";
      ctx.beginPath();
      ctx.moveTo(cx, cy + 60);
      ctx.arc(cx, cy + 60, 520, a - 0.06, a + 0.06);
      ctx.fill();
    }
  });

const crownMat = () => {
  const t = crownTexture();
  t.repeat.set(1 / 1.7, 1 / 2.0);
  t.offset.set(0.5, 0);
  return t;
};

const prismGeometry = (i: number, n: number) =>
  once(`slat${i}-${n}`, () => {
    const w = (M.tri.w / n) * 0.985;
    const g = new THREE.PlaneGeometry(w, M.tri.h);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n);
    return g;
  });

export type FaceArt = { key: string; paint: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void };

export const TRI_PX: [number, number] = [1360, 1440];

const faceTexture = (a: FaceArt) => art(`face-${a.key}`, ...TRI_PX, a.paint);

export const Trivision: React.FC<{ faces: FaceArt[]; turn: (i: number) => number; glow: number }> = ({ faces, turn, glow }) => {
  const n = M.tri.n;
  const w = M.tri.w / n;
  const ap = w / (2 * Math.sqrt(3));
  const texes = faces.map(faceTexture);
  return (
    <group position={[0, M.tri.y, M.tri.z]}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[M.tri.w, M.tri.h]} />
        <meshBasicMaterial color="#050202" />
      </mesh>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[-M.tri.w / 2 + w * (i + 0.5), 0, ap]} rotation={[0, turn(i), 0]}>
          {texes.slice(0, 3).map((t, k) => {
            const a = (-k * Math.PI * 2) / 3;
            return (
              <mesh key={k} geometry={prismGeometry(i, n)} position={[Math.sin(a) * ap, 0, Math.cos(a) * ap]} rotation={[0, a, 0]}>
                <meshBasicMaterial map={t} toneMapped={false} color={new THREE.Color().setScalar(0.3 + 0.62 * glow)} />
              </mesh>
            );
          })}
        </group>
      ))}
      {[1, -1].map((s) => (
        <Block key={s} size={[M.tri.w + 0.1, 0.05, 0.1]} at={[0, (s * (M.tri.h + 0.05)) / 2, 0.02]} r={0.015}>
          <Brass rough={0.28} />
        </Block>
      ))}
      {[1, -1].map((s) => (
        <Block key={`v${s}`} size={[0.05, M.tri.h + 0.1, 0.1]} at={[(s * (M.tri.w + 0.05)) / 2, 0, 0.02]} r={0.015}>
          <Brass rough={0.28} />
        </Block>
      ))}
      {glow > 0.05 ? <pointLight position={[0, 0, 0.9]} color="#FFE2B0" intensity={2.2 * glow} distance={3} decay={2} /> : null}
    </group>
  );
};

export const triTurn = (f: number, changes: number[], stagger = 2, dur = 12) => (i: number) => {
  let t = 0;
  for (const at of changes) {
    const s = at + i * stagger;
    if (f < s) break;
    const k = (f - s) / dur;
    const e = k >= 1 ? 1 + 0.06 * Math.exp(-(f - s - dur) / 3) * Math.cos((f - s - dur) * 0.9) : EASE.inOut(k);
    t += (Math.PI * 2 * e) / 3;
  }
  return t;
};

const archPoints = (inset: number, n: number) =>
  once(`archpts${inset}-${n}`, () => {
    const hw = 0.84 - inset;
    const pts: V3[] = [];
    const curve = new THREE.Shape();
    curve.moveTo(-hw, 0.12);
    curve.lineTo(-hw, M.crown.h);
    curve.absellipse(0, M.crown.h, hw, M.crown.arch - inset * 0.6, Math.PI, 0, true);
    curve.lineTo(hw, 0.12);
    curve.getSpacedPoints(n - 1).forEach((p) => pts.push([p.x, M.crown.y0 + p.y, 0.035]));
    return pts;
  });

const rowPoints = (n: number, y: number, x0: number, x1: number, z: number) => once(`row${n}${y}${x0}${z}`, () => Array.from({ length: n }, (_, i): V3 => [x0 + ((x1 - x0) * i) / (n - 1), y, z]));

const flowerGeometry = () =>
  once("flower", () => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      const ruffle = 1 + 0.16 * Math.sin(v.x * 17 + v.y * 11) * Math.cos(v.z * 15 - v.y * 7) + 0.08 * Math.sin(v.y * 31);
      v.multiplyScalar(ruffle);
      v.y *= 0.82;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  });

export const Garland: React.FC<{ points: V3[]; size?: number; seed: string; sway?: number }> = ({ points, size = 0.048, seed, sway = 0 }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(flowerGeometry(), new THREE.MeshStandardMaterial({ roughness: 0.78, envMapIntensity: 0.7 }), points.length);
    m.castShadow = true;
    m.frustumCulled = false;
    points.forEach((_, i) => {
      const r = random(`${seed}c${i}`);
      m.setColorAt(i, new THREE.Color(r > 0.72 ? C.haldi : r > 0.2 ? C.marigold : C.marigoldDeep));
    });
    return m;
  }, [points, seed]);
  const mat = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  points.forEach((p, i) => {
    const r = (k: string) => random(`${seed}${k}${i}`);
    const s = size * (0.88 + r("s") * 0.26);
    const dz = sway * Math.sin(i * 0.25) * 0.5;
    q.setFromEuler(e.set(r("a") * 6, r("b") * 6, r("c") * 6));
    mat.compose(new THREE.Vector3(p[0] + dz * 0.3, p[1], p[2] + dz), q, new THREE.Vector3(s, s, s));
    mesh.setMatrixAt(i, mat);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

export const strand = (a: V3, b: V3, sag: number, spacing: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(2, Math.round(len / spacing));
  return Array.from({ length: n + 1 }, (_, i): V3 => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
};

const GARLANDS = () =>
  once("garlands", () => {
    const sides = [-1, 1].map((s) => {
      const top: V3 = [s * 0.9, M.crown.y0 + 1.45, 0.08];
      const mid: V3 = [s * 0.9, M.crown.y0 - 0.1, 0.1];
      return [...strand(top, mid, -0.04, 0.072), ...strand(mid, [s * 0.88, 2.02, 0.12], -0.02, 0.072)];
    });
    const swag = archPoints(-0.05, 40).map(([x, y]): V3 => [x, y, 0.1]);
    return { sides, swag };
  });

export const MachineGarlands: React.FC<{ f: number }> = ({ f }) => {
  const g = GARLANDS();
  const sway = Math.sin(f * 0.035) * 0.01;
  return (
    <>
      {g.sides.map((p, i) => (
        <Garland key={i} points={p} seed={`side${i}`} sway={sway} />
      ))}
      <Garland points={g.swag} seed="swag" size={0.044} sway={sway * 0.6} />
    </>
  );
};

export type Mood = { key: number; fill: number; bulbs: number; bulbTint: string; chase: number; marquee: number; lamp: number; rim: string };

export const MOOD: Record<"fair" | "lose" | "dim" | "fix" | "win", Mood> = {
  fair: { key: 1, fill: 0.55, bulbs: 0.9, bulbTint: "#FFC46A", chase: 1, marquee: 0.7, lamp: 1, rim: "#FF5E9A" },
  lose: { key: 0.85, fill: 0.48, bulbs: 0.62, bulbTint: "#FF8A4A", chase: 0.4, marquee: 0.55, lamp: 0.92, rim: "#FF3A3A" },
  dim: { key: 0.6, fill: 0.36, bulbs: 0.22, bulbTint: "#FFB060", chase: 0.15, marquee: 0.16, lamp: 0.7, rim: "#7A5BFF" },
  fix: { key: 0.95, fill: 0.55, bulbs: 0.75, bulbTint: "#FFD48A", chase: 0.6, marquee: 0.5, lamp: 1, rim: "#5BC8FF" },
  win: { key: 1.05, fill: 0.62, bulbs: 1.1, bulbTint: "#FFD27A", chase: 1.4, marquee: 0.9, lamp: 1.08, rim: "#3BE29A" },
};

const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

export const mixMood = (a: Mood, b: Mood, k: number): Mood => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const n = (x: number, y: number) => x + (y - x) * k;
  return { key: n(a.key, b.key), fill: n(a.fill, b.fill), bulbs: n(a.bulbs, b.bulbs), bulbTint: mixHex(a.bulbTint, b.bulbTint, k), chase: n(a.chase, b.chase), marquee: n(a.marquee, b.marquee), lamp: n(a.lamp, b.lamp), rim: mixHex(a.rim, b.rim, k) };
};

const chaseLevel = (f: number, mood: Mood, phase = 0) => (i: number) => mood.bulbs * (0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.cos(i * 0.55 - f * 0.09 * mood.chase + phase), 2));

export type MachineState = {
  locked: boolean;
  reels: ReelLook[];
  sign: SignState;
  lever: number;
  door: number;
  gleam: number;
  labels: number[];
  payline: string;
  paylineLevel: number;
  comp: CompState;
  faces: FaceArt[];
  turn: (i: number) => number;
};

export const SlotMachine: React.FC<{ f: number; mood: Mood; m: MachineState; domains: string[]; labels: string[]; shake?: V3 }> = ({ f, mood, m, domains, labels, shake = [0, 0, 0] }) => {
  const hw = M.w / 2;
  return (
    <group position={shake}>
      <mesh geometry={frontShape()} position={[0, 0, -0.07]} castShadow receiveShadow>
        <Lacquer map={frontTexture()} />
      </mesh>
      {[-1, 1].map((s) => (
        <Block key={s} size={[0.06, M.bodyH, M.depth]} at={[s * (hw - 0.03), M.bodyH / 2, -M.depth / 2]} r={0.02}>
          <Lacquer color={C.lacquerDeep} />
        </Block>
      ))}
      <Block size={[M.w, M.bodyH, 0.06]} at={[0, M.bodyH / 2, -M.depth + 0.03]}>
        <Lacquer color={C.lacquerDeep} />
      </Block>
      <Block size={[M.w + 0.06, 0.06, M.depth + 0.06]} at={[0, M.bodyH, -M.depth / 2]} r={0.02}>
        <Brass rough={0.32} />
      </Block>
      {[-1, 1].map((s) => (
        <mesh key={`edge${s}`} position={[s * hw, M.bodyH / 2, 0.005]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, M.bodyH, 16]} />
          <Brass rough={0.26} />
        </mesh>
      ))}
      <Block size={[M.w + 0.04, 0.22, 0.05]} at={[0, 0.11, 0.01]} r={0.015}>
        <Brass rough={0.36} />
      </Block>
      <Cavity x0={-M.mouth.x} x1={M.mouth.x} y0={M.mouth.y0} y1={M.mouth.y1} z0={-0.5} z1={-0.06} color="#060303" />
      <mesh position={[0, M.mouth.y1 + 0.01, 0.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, M.mouth.x * 2 + 0.12, 32, 1, false, 0, Math.PI]} />
        <Brass rough={0.24} />
      </mesh>
      <group position={[0, M.trayY, 0]}>
        <Block size={[1.04, 0.03, 0.4]} at={[0, 0, 0.17]}>
          <Brass rough={0.3} />
        </Block>
        <Block size={[1.04, 0.15, 0.03]} at={[0, 0.06, 0.37]} r={0.012}>
          <Brass rough={0.24} />
        </Block>
        {[-1, 1].map((s) => (
          <Block key={s} size={[0.03, 0.13, 0.4]} at={[s * 0.52, 0.05, 0.17]}>
            <Brass rough={0.3} />
          </Block>
        ))}
      </group>
      <Compartment s={m.comp} domains={domains} />
      <Door open={m.door} gleam={m.gleam} locked={m.locked} />
      <ResultSign sign={m.sign} />
      <ReelWindow reels={m.reels} lamp={mood.lamp} payline={m.payline} paylineLevel={m.paylineLevel} />
      <ReelLabels texts={labels} on={m.labels} />
      <Lever angle={m.lever} />
      <group position={[0, M.crown.y0, -0.42]}>
        <mesh geometry={once("crowngeo", () => new THREE.ExtrudeGeometry(marqueeShape(), { depth: 0.4, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 48 }))} castShadow receiveShadow>
          <Lacquer map={crownMat()} />
        </mesh>
      </group>
      <Trivision faces={m.faces} turn={m.turn} glow={mood.marquee} />
      <Bulbs points={archPoints(0.07, 46)} size={0.026} color={mood.bulbTint} level={chaseLevel(f, mood)} />
      <Bulbs points={rowPoints(15, M.crown.y0 + 0.05, -0.74, 0.74, 0.03)} size={0.022} color={mood.bulbTint} level={chaseLevel(f, mood, 1.2)} />
      <Bulbs points={rowPoints(13, M.win.y0 - 0.085, -0.66, 0.66, 0.035)} size={0.016} color={mood.bulbTint} level={chaseLevel(f, mood, 2.4)} halo={8} />
      <MachineGarlands f={f} />
    </group>
  );
};

const skyTexture = () =>
  art("sky", 256, 1024, (ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, "#07051A");
    g.addColorStop(0.45, "#1E0C34");
    g.addColorStop(0.72, "#4A1838");
    g.addColorStop(0.88, "#8A3A30");
    g.addColorStop(1, "#C26A34");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  });

const tentTexture = () =>
  once("tent", () => {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#E0861C" : "#9C1B1B";
      ctx.fillRect(i * 128, 0, 128, 512);
    }
    ctx.fillStyle = "#5C0E12";
    ctx.fillRect(0, 0, 1024, 70);
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(i * 64 + 32, 70, 32, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = C.gold;
    ctx.fillRect(0, 60, 1024, 6);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = `rgba(0,0,0,${random(`tn${i}`) * 0.08})`;
      ctx.fillRect(random(`tx${i}`) * 1024, random(`ty${i}`) * 512, 3, 3);
    }
    const t = asTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(4, 1);
    return t;
  });

const Tent: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(20, 6.5, 400, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 4.9) * 0.09 + Math.sin(x * 1.3) * 0.12);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useDispose(geo);
  return (
    <mesh geometry={geo} position={[0, 3.25, -5.2]} receiveShadow>
      <meshStandardMaterial map={tentTexture()} roughness={0.92} envMapIntensity={0.5} />
    </mesh>
  );
};

type Bokeh = { at: V3; size: number; color: string; level: number };

const BOKEH = () =>
  once("bokehs", () => {
    const cols = ["#FFC46A", "#FF9A4A", "#FF6FA8", "#FFE2A8", "#6FD8FF", "#FFB0E0"];
    const out: Bokeh[] = [];
    for (let i = 0; i < 70; i++) {
      const r = (k: string) => random(`bk${k}${i}`);
      out.push({ at: [(r("x") - 0.5) * 22, 0.6 + r("y") * 8, -9 - r("z") * 16], size: 0.5 + r("s") * 1.3, color: cols[Math.floor(r("c") * cols.length)]!, level: 0.2 + r("l") * 0.4 });
    }
    return out;
  });

const BokehField: React.FC<{ f: number; level: number }> = ({ f, level }) => (
  <>
    {BOKEH().map((b, i) => (
      <sprite key={i} position={b.at} scale={[b.size, b.size, 1]}>
        <spriteMaterial map={bokehDisc()} color={b.color} transparent opacity={b.level * level * (0.85 + 0.15 * Math.sin(f * 0.05 + i))} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    ))}
  </>
);

const Wheel: React.FC<{ f: number; level: number }> = ({ f, level }) => {
  const pts = once("wheelpts", () => Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2));
  const rot = f * 0.0025;
  return (
    <group position={[-6.5, 7.2, -24]}>
      {pts.map((a, i) => (
        <sprite key={i} position={[Math.cos(a + rot) * 5.2, Math.sin(a + rot) * 5.2, 0]} scale={[0.9, 0.9, 1]}>
          <spriteMaterial map={bokehDisc()} color={i % 3 ? "#FFB45A" : "#FF6FA8"} transparent opacity={0.42 * level} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
        </sprite>
      ))}
      {pts.filter((_, i) => i % 3 === 0).map((a, i) => (
        <sprite key={`in${i}`} position={[Math.cos(a - rot) * 2.4, Math.sin(a - rot) * 2.4, 0]} scale={[0.7, 0.7, 1]}>
          <spriteMaterial map={bokehDisc()} color="#7FD8FF" transparent opacity={0.3 * level} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

const STRINGS = () =>
  once("strings", () => [
    strand([-6, 6.2, -3.2], [6, 6.0, -3.2], 1.0, 0.42),
    strand([-7, 5.4, -4.4], [7, 5.6, -4.4], 0.9, 0.46),
    strand([-4, 6.8, 1.2], [4, 6.9, 1.2], 0.8, 0.36),
  ]);

const StringLights: React.FC<{ f: number; level: number }> = ({ f, level }) => (
  <>
    {STRINGS().map((pts, k) => (
      <Bulbs key={k} points={pts} size={k === 2 ? 0.05 : 0.04} color={(i) => (i % 4 === 0 ? "#FF8FB8" : "#FFC878")} level={(i) => level * (0.75 + 0.25 * Math.sin(f * 0.04 + i * 1.7 + k))} halo={k === 2 ? 26 : 16} />
    ))}
  </>
);

const Petals: React.FC = () => {
  const pts = once("petals", () =>
    Array.from({ length: 60 }, (_, i): V3 => {
      const r = (k: string) => random(`pt${k}${i}`);
      const a = r("a") * Math.PI * 2;
      const d = 0.9 + r("d") * 2.2;
      return [Math.cos(a) * d * 1.2, 0.02, 0.6 + Math.abs(Math.sin(a)) * d];
    }),
  );
  return <Garland points={pts} size={0.035} seed="petal" />;
};

const FairLight: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color("#0A0612");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(3.4, 1.6, [-3.4, 5, 3.6], "#FFE0B8", 14);
    card(8, 0.3, [0, 4.2, 5], "#FFC878", 8);
    card(0.6, 5, [5.5, 1.6, 1.4], "#FF8FB8", 5);
    card(0.6, 5, [-5.5, 1.6, 0.6], "#FFB060", 6);
    card(9, 0.4, [0, 3.2, -6], "#FFB868", 7);
    card(14, 14, [0, -6, 0], "#24140C", 0.6);
    const target = pmrem.fromScene(room, 0.015);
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

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number };

const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  camera.fov = c.fov;
  camera.aspect = 1080 / 1920;
  camera.near = 0.05;
  camera.far = 80;
  camera.position.set(...c.pos);
  camera.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0);
  camera.lookAt(...c.tgt);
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

const Key: React.FC<{ power: number }> = ({ power }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(-3.4, 7.6, 5.6);
  light.target.position.set(0, 2.1, 0);
  light.color.set("#FFDDB0");
  light.intensity = power;
  light.angle = 0.42;
  light.penumbra = 0.85;
  light.decay = 2;
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.radius = 5;
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.02;
  light.shadow.camera.near = 2;
  light.shadow.camera.far = 18;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

const Rim: React.FC<{ color: string }> = ({ color }) => {
  const light = useMemo(() => new THREE.SpotLight(), []);
  light.position.set(3.6, 5.2, -3.2);
  light.target.position.set(0, 2.4, 0);
  light.color.set(color);
  light.intensity = 70;
  light.angle = 0.6;
  light.penumbra = 0.9;
  light.decay = 2;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export const MelaStage: React.FC<{ f: number; cam: Cam; mood: Mood; children: ReactNode }> = ({ f, cam, mood, children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 80, position: [0, 2, 6] }}>
    <color attach="background" args={["#0A0612"]} />
    <fog attach="fog" args={["#140A1C", 9, 34]} />
    <Rig cam={cam} />
    <FairLight intensity={mood.fill} />
    <hemisphereLight args={["#3C3070", "#3A2414", 0.35]} />
    <Key power={260 * mood.key} />
    <Rim color={mood.rim} />
    <pointLight position={[2.6, 1.4, 3.2]} color="#FFB46A" intensity={6} distance={9} decay={2} />
    <pointLight position={[0, 4.8, -3.6]} color="#FFB060" intensity={10} distance={9} decay={2} />
    <pointLight position={[-1.6, 1.3, 1.9]} color="#FFB868" intensity={2.6} distance={4.5} decay={2} />
    <mesh position={[0, 12, -40]}>
      <planeGeometry args={[110, 60]} />
      <meshBasicMaterial map={skyTexture()} fog={false} />
    </mesh>
    <Wheel f={f} level={1} />
    <BokehField f={f} level={1} />
    <Tent />
    <StringLights f={f} level={0.95} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial map={(() => {
        const t = earth();
        t.repeat.set(14, 14);
        return t;
      })()} roughness={1} />
    </mesh>
    <Petals />
    {children}
  </ThreeCanvas>
);

const paperTex = (key: string, cw: number, ch: number, paint: (ctx: CanvasRenderingContext2D) => void) =>
  art(key, cw, ch, (ctx) => {
    ctx.fillStyle = "#FFFDF6";
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = random(`${key}p${i}`) > 0.5 ? "rgba(120,86,40,0.05)" : "rgba(255,255,255,0.3)";
      ctx.fillRect(random(`${key}x${i}`) * cw, random(`${key}y${i}`) * ch, 2 + random(`${key}w${i}`) * 20, 1.5);
    }
    paint(ctx);
  });

const envTex = () =>
  art("envelope", 320, 200, (ctx, cw, ch) => {
    ctx.fillStyle = "#F1DDB6";
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = "rgba(110,70,30,0.7)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(6, 6);
    ctx.lineTo(cw / 2, ch * 0.58);
    ctx.lineTo(cw - 6, 6);
    ctx.stroke();
    ctx.fillStyle = "#C8231C";
    ctx.beginPath();
    ctx.arc(cw / 2, ch * 0.58, 18, 0, Math.PI * 2);
    ctx.fill();
  });

const envGeo = () => once("envgeo", () => new THREE.BoxGeometry(0.15, 0.095, 0.006));

export const Envelope3D: React.FC<{ at: V3; rot: V3; scale?: number; tint?: string }> = ({ at, rot, scale = 1, tint = "#FFFFFF" }) => (
  <mesh geometry={envGeo()} position={at} rotation={rot} scale={scale} castShadow>
    <meshStandardMaterial map={envTex()} color={tint} roughness={0.7} emissive="#FFFFFF" emissiveMap={envTex()} emissiveIntensity={0.06} />
  </mesh>
);

export const FeedStream: React.FC<{ f: number; at: number; count: number; every: number }> = ({ f, at, count, every }) => {
  const slot: V3 = [M.coin.x, M.coin.y - 0.053, 0.07];
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const t0 = at + i * every;
        const k = (f - t0) / 12;
        if (k < 0 || k > 1.4) return null;
        const r = (s: string) => random(`feed${s}${i}`);
        const start: V3 = [slot[0] + 0.35 + r("x") * 0.3, slot[1] - 0.35 - r("y") * 0.2, slot[2] + 0.6];
        const e = EASE.inOut(Math.min(1, k));
        const sink = Math.max(0, k - 1) / 0.4;
        const p: V3 = [start[0] + (slot[0] - start[0]) * e, start[1] + (slot[1] - start[1]) * e - Math.sin(e * Math.PI) * 0.05, start[2] + (slot[2] + 0.06 - start[2]) * e - sink * 0.16];
        return <Envelope3D key={i} at={p} rot={[-Math.PI / 2 * e + 0.12 + (1 - e) * (r("a") - 0.5) * 2, (1 - e) * 1.2, (1 - e) * (r("c") - 0.5) * 2]} />;
      })}
    </>
  );
};

export const Payout: React.FC<{ f: number; at: number; count: number; every?: number }> = ({ f, at, count, every = 1.4 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const t0 = at + i * every;
      const k = f - t0;
      if (k < 0) return null;
      const r = (s: string) => random(`pay${s}${i}`);
      const from: V3 = [(r("x") - 0.5) * 0.5, M.mouth.y0 + 0.1, -0.15];
      const spill = i % 5 === 4;
      const rest: V3 = spill ? [(r("rx") - 0.5) * 1.6, 0.004 + i * 0.0004, 0.5 + r("rz") * 0.5] : [(r("rx") - 0.5) * 0.9, M.trayY + 0.02 + Math.min(0.08, i * 0.0022), 0.04 + r("rz") * 0.3];
      const dur = spill ? 20 : 13;
      const p = Math.min(1, k / dur);
      const pos: V3 = [from[0] + (rest[0] - from[0]) * p, from[1] + (rest[1] - from[1]) * p + Math.sin(p * Math.PI) * (spill ? 0.35 : 0.18), from[2] + (rest[2] - from[2]) * EASE.out(p)];
      const spin = (1 - p) * 5;
      return <Envelope3D key={i} at={pos} rot={[-Math.PI / 2 + spin * (r("a") - 0.5), r("b") * 6 + spin, spin * (r("c") - 0.5)]} />;
    })}
  </>
);

export const replyTexture = (name: string, lines: string[]) =>
  paperTex(`reply-${name}-${lines.join("|")}`, 1260, 840, (ctx) => {
    const cw = 1260;
    ctx.fillStyle = C.inbox;
    ctx.fillRect(0, 0, cw, 210);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(120, 105, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.inbox;
    ctx.textAlign = "center";
    ctx.font = `760 72px ${DISPLAY}`;
    ctx.fillText(name.split(" ").map((x) => x[0]).join(""), 120, 130);
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    fit(ctx, name, 740, 92, 760, DISPLAY, -0.035);
    ctx.fillText(name, 214, 136);
    replyArrow(ctx, cw - 170, 48, 110, "#FFFFFF", 2.8);
    ctx.fillStyle = C.soft;
    ctx.font = `600 52px ${UI}`;
    ctx.letterSpacing = "-1px";
    ctx.fillText("Re: quick question about onboarding", 70, 310);
    ctx.fillStyle = C.ink;
    const size = Math.min(...lines.map((l) => fit(ctx, l, 760, 150, cw - 140, DISPLAY, -0.04)));
    ctx.font = `760 ${size}px ${DISPLAY}`;
    ctx.letterSpacing = `${-size * 0.04}px`;
    lines.forEach((l, i) => ctx.fillText(l, 68, 480 + i * size * 1.12));
  });

export const ReplyCard: React.FC<{ pop: number; name: string; lines: string[]; f: number }> = ({ pop, name, lines, f }) => {
  if (pop <= 0) return null;
  const y = M.trayY + 0.05 + pop * 0.66;
  const tilt = -1.35 * (1 - Math.min(1, pop)) - 0.1;
  const tex = replyTexture(name, lines);
  return (
    <group position={[0.02, y, 0.32 + pop * 0.12]} rotation={[tilt, Math.sin(f * 0.03) * 0.02, -0.02]}>
      <Block size={[0.86, 0.58, 0.012]} r={0.02}>
        <meshStandardMaterial color="#FFFDF6" roughness={0.6} />
      </Block>
      <mesh position={[0, 0, 0.0065]}>
        <planeGeometry args={[0.84, 0.56]} />
        <meshStandardMaterial map={tex} roughness={0.7} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={0.32} />
      </mesh>
      <sprite position={[0, 0, -0.1]} scale={[2.2, 1.6, 1]} renderOrder={1}>
        <spriteMaterial map={softDot()} color="#FFD27A" transparent opacity={0.35 * Math.min(1, pop)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

const invoiceTex = () =>
  paperTex("invoice", 720, 520, (ctx) => {
    ctx.fillStyle = C.brand;
    ctx.fillRect(0, 0, 720, 26);
    ctx.fillStyle = C.ink;
    fit(ctx, "Invoice", 780, 170, 560, DISPLAY, -0.04);
    ctx.fillText("Invoice", 44, 200);
    ctx.font = `640 52px ${UI}`;
    ctx.letterSpacing = "-1px";
    ctx.fillStyle = C.soft;
    ctx.fillText("From", 46, 300);
    ctx.fillText("Due", 46, 380);
    ctx.fillStyle = C.ink;
    ctx.font = `720 56px ${UI}`;
    ctx.fillText("willowrig.co", 230, 300);
    ctx.fillText("Thursday", 230, 380);
    ctx.save();
    ctx.translate(470, 450);
    ctx.rotate(-0.12);
    ctx.strokeStyle = C.spam;
    ctx.lineWidth = 8;
    ctx.strokeRect(-150, -52, 300, 92);
    ctx.fillStyle = C.spam;
    ctx.font = `800 64px ${DISPLAY}`;
    ctx.textAlign = "center";
    ctx.fillText("UNPAID", 0, 16);
    ctx.restore();
  });

export const InvoiceCard: React.FC<{ at: V3; rot: V3 }> = ({ at, rot }) => (
  <group position={at} rotation={rot}>
    <mesh castShadow>
      <boxGeometry args={[0.36, 0.26, 0.004]} />
      <meshStandardMaterial map={invoiceTex()} roughness={0.7} emissive="#FFFFFF" emissiveMap={invoiceTex()} emissiveIntensity={0.18} />
    </mesh>
  </group>
);

const binTex = () =>
  art("bin", 1024, 256, (ctx, cw, ch) => {
    ctx.fillStyle = "#B4161A";
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let i = 0; i < 8; i++) ctx.fillRect(0, i * 32, cw, 3);
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFF3DE";
    ctx.font = `840 84px ${DISPLAY}`;
    ctx.letterSpacing = "0px";
    ctx.fillText("SPAM", cw * 0.5, 172);
  });

export const SpamBin: React.FC = () => (
  <group position={[M.bin.x, 0, M.bin.z]}>
    <mesh position={[0, M.bin.h / 2, 0]} rotation={[0, 0.3 - Math.PI, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[M.bin.r, M.bin.r * 0.9, M.bin.h, 48, 1, true]} />
      <meshStandardMaterial map={binTex()} roughness={0.45} metalness={0.35} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, M.bin.h, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[M.bin.r, 0.012, 8, 48]} />
      <Brass />
    </mesh>
    <mesh position={[0, M.bin.h - 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[M.bin.r * 0.96, 32]} />
      <meshStandardMaterial color="#120606" roughness={1} />
    </mesh>
  </group>
);

export const CHUTE: { from: V3; to: V3 } = { from: [-0.5, M.trayY + 0.04, 0.2], to: [M.bin.x + 0.06, M.bin.h + 0.02, M.bin.z - 0.02] };

export const Chute: React.FC = () => {
  const a = new THREE.Vector3(...CHUTE.from);
  const b = new THREE.Vector3(...CHUTE.to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const yaw = Math.atan2(-dir.z, dir.x);
  const pitch = Math.asin(dir.y / len);
  return (
    <group position={mid.toArray()} rotation={[0, yaw, pitch]}>
      <mesh rotation={[0, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[len, 0.012, 0.26]} />
        <Brass rough={0.34} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.04, s * 0.13]} castShadow>
          <boxGeometry args={[len, 0.08, 0.012]} />
          <Brass rough={0.3} />
        </mesh>
      ))}
    </group>
  );
};

export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const dolly = (f: number, from: number, to: number, a: Cam, b: Cam, ease = EASE.inOut): Cam => {
  const k = ease(Math.max(0, Math.min(1, (f - from) / Math.max(1, to - from))));
  return { pos: lerp3(a.pos, b.pos, k), tgt: lerp3(a.tgt, b.tgt, k), fov: a.fov + (b.fov - a.fov) * k, roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * k };
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[]; y?: number };

export const MelaCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y: base = 300 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const y = cur.y ?? base;
  const p = tween(f, cur.from, cur.from + 4, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div style={{ background: "rgba(16,8,6,0.92)", border: "2px solid rgba(244,194,90,0.55)", borderRadius: 24, padding: "14px 34px 18px", fontFamily: FONT.ui, fontWeight: 680, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E6" : "rgba(255,246,230,0.4)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const signLetters = (ctx: CanvasRenderingContext2D, text: string, x: number, base: number, size: number, fill: string, shade: string, p = 1, align: CanvasTextAlign = "center") => {
  if (p <= 0) return;
  ctx.save();
  ctx.textAlign = align;
  ctx.font = `820 ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.03}px`;
  const wide = ctx.measureText(text).width;
  const left = align === "center" ? x - wide / 2 : x;
  ctx.beginPath();
  ctx.rect(left - size * 0.2, base - size * 1.1, (wide + size * 0.4) * p, size * 1.5);
  ctx.clip();
  ctx.fillStyle = shade;
  ctx.fillText(text, x + size * 0.035, base + size * 0.05);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, base);
  ctx.restore();
};

const border = (ctx: CanvasRenderingContext2D, cw: number, ch: number, color: string) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, cw - 56, ch - 56);
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 52, cw - 104, ch - 104);
  [[52, 52], [cw - 52, 52], [52, ch - 52], [cw - 52, ch - 52]].forEach(([x, y]) => marigoldIcon(ctx, x!, y!, 34));
};

export const kismatFace = (): FaceArt => ({
  key: "kismat",
  paint: (ctx, cw, ch) => {
    const g = ctx.createRadialGradient(cw / 2, ch * 0.45, 40, cw / 2, ch * 0.45, cw * 0.8);
    g.addColorStop(0, "#C21A1C");
    g.addColorStop(1, "#5E070A");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? "rgba(255,181,30,0.14)" : "rgba(255,255,255,0.03)";
      ctx.beginPath();
      ctx.moveTo(cw / 2, ch * 0.45);
      ctx.arc(cw / 2, ch * 0.45, cw, a, a + Math.PI / 32);
      ctx.fill();
    }
    border(ctx, cw, ch, C.gold);
    [0.3, 0.5, 0.7].forEach((k) => starIcon(ctx, cw * k, 180, 50));
    signLetters(ctx, "KISMAT", cw / 2, 520, 330, "#FFD45E", "#3A0406");
    signLetters(ctx, "ka khel", cw / 2, 740, 190, "#FFF1D2", "#3A0406");
    [0.22, 0.5, 0.78].forEach((k) => diyaIcon(ctx, cw * k, 1110, 120));
    [0.36, 0.64].forEach((k) => marigoldIcon(ctx, cw * k, 1100, 50));
  },
});

export const logoFace = (): FaceArt => ({
  key: "logo",
  paint: (ctx, cw, ch) => {
    ctx.fillStyle = "#FBF1DC";
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? "rgba(242,138,12,0.12)" : "rgba(255,255,255,0)";
      ctx.beginPath();
      ctx.moveTo(cw / 2, ch / 2);
      ctx.arc(cw / 2, ch / 2, cw, a, a + Math.PI / 36);
      ctx.fill();
    }
    border(ctx, cw, ch, "#C9963F");
    const h = 250;
    drawLogo(ctx, "color", cw / 2 - (h * 143.71) / 64, ch / 2 - h / 2 - 90, h);
    ctx.textAlign = "center";
    ctx.fillStyle = C.ink;
    fit(ctx, "ki machine", 760, 150, cw - 300, DISPLAY, -0.04);
    ctx.fillText("ki machine", cw / 2, ch / 2 + 230);
  },
});

export type OfferState = { free: number; start: number; url: number; pay: number; kare: number };

export const offerFace = (s: OfferState): FaceArt => {
  const q = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 16) / 16;
  return {
    key: `offer-${[s.free, s.start, s.url, s.pay, s.kare].map(q).join()}`,
    paint: (ctx, cw, ch) => {
      ctx.fillStyle = "#FBF1DC";
      ctx.fillRect(0, 0, cw, ch);
      border(ctx, cw, ch, "#C9963F");
      signLetters(ctx, "Free mein", 110, 330, 228, C.ink, "rgba(201,150,63,0.55)", q(s.free), "left");
      signLetters(ctx, "start karo", 110, 570, 228, C.ink, "rgba(201,150,63,0.55)", q(s.start), "left");
      const u = q(s.url);
      if (u > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, u * 1.4);
        const k = 0.9 + 0.1 * u;
        ctx.translate(cw / 2, 790);
        ctx.scale(k, k);
        ctx.fillStyle = C.inbox;
        ctx.beginPath();
        ctx.roundRect(-cw / 2 + 90, -118, cw - 180, 236, 70);
        ctx.fill();
        ctx.textAlign = "center";
        ctx.fillStyle = "#FFFFFF";
        fit(ctx, "mailinfra.co", 800, 176, cw - 330, DISPLAY, -0.04);
        ctx.fillText("mailinfra.co", 0, 60);
        ctx.restore();
      }
      signLetters(ctx, "Paise tab,", 110, 1110, 176, "#A3121A", "rgba(201,150,63,0.5)", q(s.pay), "left");
      signLetters(ctx, "jab kaam kare", 110, 1300, 176, "#A3121A", "rgba(201,150,63,0.5)", q(s.kare), "left");
    },
  };
};

export const TexturePreload: React.FC = () => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Img key={i} src={staticFile(`r6/grain-${i}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }} />
    ))}
  </>
);

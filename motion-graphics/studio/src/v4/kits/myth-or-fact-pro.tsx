import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const C = {
  red: "#D3130F",
  redHot: "#FF2A18",
  green: "#0B8A47",
  greenHot: "#16E07A",
  amber: "#FFB24A",
  cream: "#FBF4E6",
  ink: "#141317",
  soft: "#4F4B52",
  brand: "#1F63B5",
};

const DISPLAY = `"${FONT.display}"`;
const UI = `"${FONT.ui}"`;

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

const useDispose = (res: { dispose: () => void }) => useLayoutEffect(() => () => res.dispose(), [res]);

const LOGOS: Record<string, HTMLImageElement> = {};

export const logosReady = () =>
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

const drawLogo = (ctx: CanvasRenderingContext2D, kind: "color" | "white", x: number, y: number, h: number) => {
  const img = LOGOS[kind];
  if (img) ctx.drawImage(img, x, y, (h * 143.71) / 32, h);
};

const softDot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.5)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return asTexture(c);
  });

const blob = () =>
  once("blob", () => {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.9)");
    g.addColorStop(0.55, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return asTexture(c);
  });

const brushed = () =>
  once("brushed", () => {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d")!;
    for (let y = 0; y < 256; y++) {
      const v = 120 + random(`br${y}`) * 110;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
    const t = asTexture(c, false);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 3);
    return t;
  });

const walnut = () =>
  once("walnut", () => {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#6B3E22";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const y = random(`wy${i}`) * 512;
      const o = 0.05 + random(`wo${i}`) * 0.22;
      ctx.strokeStyle = random(`wc${i}`) > 0.4 ? `rgba(34,16,7,${o})` : `rgba(196,126,74,${o * 0.7})`;
      ctx.lineWidth = 0.6 + random(`wl${i}`) * 2.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (random(`wa${i}`) - 0.5) * 26, 340, y + (random(`wb${i}`) - 0.5) * 26, 512, y);
      ctx.stroke();
    }
    const t = asTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });

const Std: React.FC<{ color: string; rough?: number; metal?: number; env?: number }> = ({ color, rough = 0.5, metal = 0, env = 1 }) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} envMapIntensity={env} />;

const Brass: React.FC<{ rough?: number }> = ({ rough = 0.24 }) => <meshStandardMaterial color="#D9A24E" roughness={rough} metalness={1} envMapIntensity={1.7} />;

const Chrome: React.FC = () => <meshStandardMaterial color="#D5D7DE" roughness={0.16} metalness={1} envMapIntensity={1.8} />;

const rounded = (rw: number, rh: number, rd: number, r: number) => once(`rb${rw},${rh},${rd},${r}`, () => new RoundedBoxGeometry(rw, rh, rd, 4, r));

const Block: React.FC<{ size: V3; r?: number; at?: V3; rot?: V3; children: ReactNode }> = ({ size, r = 0.03, at, rot, children }) => (
  <mesh position={at} rotation={rot} geometry={rounded(...size, r)} castShadow receiveShadow>
    {children}
  </mesh>
);

export type Mood = { bulb: string; bulbLevel: number; wall: string; wallLevel: number; key: string; power: number; fill: number; rim: string; rimPower: number; beam: string; beamLevel: number; floor: string };

export const MOOD: Record<"show" | "red" | "alarm" | "dark" | "green" | "finale", Mood> = {
  show: { bulb: "#FFB04A", bulbLevel: 1, wall: "#FF9A2E", wallLevel: 0.62, key: "#FFE6C4", power: 330, fill: 0.5, rim: "#8FB8FF", rimPower: 90, beam: "#FFD9A0", beamLevel: 0.24, floor: "#FFB04A" },
  red: { bulb: "#FF2E1C", bulbLevel: 1.15, wall: "#FF1E10", wallLevel: 0.95, key: "#FFD2B8", power: 210, fill: 0.36, rim: "#FF2A18", rimPower: 190, beam: "#FF4630", beamLevel: 0.42, floor: "#FF2412" },
  alarm: { bulb: "#FF2414", bulbLevel: 1, wall: "#F01508", wallLevel: 0.8, key: "#FFC4A8", power: 170, fill: 0.28, rim: "#FF2412", rimPower: 210, beam: "#FF3820", beamLevel: 0.3, floor: "#FF1E0C" },
  dark: { bulb: "#FFB04A", bulbLevel: 0.035, wall: "#FF9A2E", wallLevel: 0.012, key: "#FFF0DA", power: 0, fill: 0.09, rim: "#8FB8FF", rimPower: 16, beam: "#FFE9C8", beamLevel: 0, floor: "#201810" },
  green: { bulb: "#1BE57F", bulbLevel: 1.05, wall: "#10D070", wallLevel: 0.7, key: "#FFF3DC", power: 290, fill: 0.5, rim: "#22E888", rimPower: 150, beam: "#7BFFBE", beamLevel: 0.26, floor: "#16D878" },
  finale: { bulb: "#FFC05A", bulbLevel: 1.25, wall: "#0FB562", wallLevel: 0.2, key: "#FFEBCF", power: 330, fill: 0.6, rim: "#22E888", rimPower: 130, beam: "#FFE0AE", beamLevel: 0, floor: "#2ADF86" },
};

const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

export const mixMood = (a: Mood, b: Mood, k: number): Mood => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const n = (x: number, y: number) => x + (y - x) * k;
  return {
    bulb: mixHex(a.bulb, b.bulb, k),
    bulbLevel: n(a.bulbLevel, b.bulbLevel),
    wall: mixHex(a.wall, b.wall, k),
    wallLevel: n(a.wallLevel, b.wallLevel),
    key: mixHex(a.key, b.key, k),
    power: n(a.power, b.power),
    fill: n(a.fill, b.fill),
    rim: mixHex(a.rim, b.rim, k),
    rimPower: n(a.rimPower, b.rimPower),
    beam: mixHex(a.beam, b.beam, k),
    beamLevel: n(a.beamLevel, b.beamLevel),
    floor: mixHex(a.floor, b.floor, k),
  };
};

export const DOME = { r: 0.74, h: 0.6, y: 0.98, x: 0.9 };

const domeGeometry = () =>
  once("dome", () => {
    const g = new THREE.SphereGeometry(1, 128, 64, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(DOME.r, DOME.h, DOME.r);
    g.computeVertexNormals();
    const e = 0.62;
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const up = (pos.getY(i) - DOME.h * 0.56) * Math.cos(e) - (pos.getZ(i) - DOME.r * 0.62) * Math.sin(e);
      uv.setXY(i, pos.getX(i) / (DOME.r * 2.1) + 0.5, up / (DOME.r * 2.1) + 0.5);
    }
    return g;
  });

const domeTexture = (text: string, base: string, hot: string, glow: boolean) =>
  once(`dome-${text}-${glow}`, () => {
    const s = 1536;
    const c = makeCanvas(s, s);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    if (glow) {
      const g = ctx.createRadialGradient(s / 2, s * 0.5, 0, s / 2, s * 0.5, s * 0.5);
      g.addColorStop(0, hot);
      g.addColorStop(0.55, base);
      g.addColorStop(1, base);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `760 470px ${DISPLAY}`;
    ctx.letterSpacing = "-20px";
    if (!glow) {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillText(text, s / 2 - 4, s / 2 + 170);
    }
    ctx.fillStyle = glow ? "#FFFFFF" : "#FFF7EA";
    ctx.fillText(text, s / 2 - 10, s / 2 + 162);
    return asTexture(c);
  });

export type DomeState = { press: number; lit: number };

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
            float glint = pow(max(dot(vN, normalize(vec3(-0.5, 0.62, 0.6))), 0.0), 42.0);
            vec3 col = vC * (0.16 + 0.95 * n) + mix(vC, vec3(1.0, 0.94, 0.84), 0.72) * pow(n, 5.0) * l * l * 0.95 + vec3(0.22) * glint;
            gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
  );

const drumBulbs = () => once("drumbulbs", () => Array.from({ length: 15 }, (_, i): V3 => [Math.sin((i - 7) * 0.176) * 0.892, 0.41, Math.cos((i - 7) * 0.176) * 0.892]));

export const Buzzer: React.FC<{ kind: "myth" | "fact"; state: DomeState; f: number; mood: Mood }> = ({ kind, state, f, mood }) => {
  const myth = kind === "myth";
  const base = myth ? C.red : C.green;
  const hot = myth ? "#FF1806" : "#10D977";
  const text = myth ? "Myth" : "Fact";
  const { press, lit } = state;
  const sy = 1 - press * 0.42;
  const sxz = 1 + press * 0.055;
  return (
    <group position={[myth ? -DOME.x : DOME.x, 0, 0]}>
      <Contact at={[0, 0.006, 0.06]} size={[2.7, 2.7]} />
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.86, 0.9, 0.84, 96]} />
        <Std color="#17171C" rough={0.3} metal={0.35} env={1.5} />
      </mesh>
      {[0.1, 0.72].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.898 - y * 0.05, 0.018, 12, 96]} />
          <Brass />
        </mesh>
      ))}
      <Bulbs points={drumBulbs()} size={0.042} color={lit > 0.3 ? (myth ? C.redHot : C.greenHot) : mood.bulb} level={(i) => Math.max(lit, mood.bulbLevel * ((i + Math.floor(f / 5)) % 3 === 0 ? 1 : 0.42))} />
      <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.83, 0.88, 0.1, 96]} />
        <Std color="#0C0C10" rough={0.35} metal={0.5} />
      </mesh>
      <mesh position={[0, DOME.y - 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[DOME.r + 0.05, 0.07, 24, 128]} />
        <Chrome />
      </mesh>
      <mesh geometry={domeGeometry()} position={[0, DOME.y - 0.04 - press * 0.1, 0]} scale={[sxz, sy, sxz]} castShadow receiveShadow>
        <meshPhysicalMaterial color={new THREE.Color().setScalar(1 - (myth ? 0.72 : 0.3) * Math.min(1, lit))} map={domeTexture(text, base, hot, false)} emissive="#FFFFFF" emissiveMap={domeTexture(text, base, hot, true)} emissiveIntensity={0.06 + lit * (myth ? 0.78 : 0.62)} roughness={0.34} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.15} />
      </mesh>
      {lit > 0.02 ? (
        <>
          <pointLight position={[0, 2.5, 0.5]} color={myth ? C.redHot : C.greenHot} intensity={7 * lit} distance={7} decay={2} />
          <sprite position={[0, 1.4, 0.2]} scale={[5, 4, 1]} renderOrder={18}>
            <spriteMaterial map={softDot()} color={myth ? "#FF3018" : "#18D878"} transparent opacity={0.34 * lit} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </>
      ) : null}
    </group>
  );
};

export const Contact: React.FC<{ at: V3; size: [number, number]; opacity?: number }> = ({ at, size, opacity = 0.8 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={at} renderOrder={2}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={blob()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

const headGeometry = () =>
  once("mallet", () => {
    const pts: [number, number][] = [[0, -0.33], [0.24, -0.33], [0.315, -0.318], [0.34, -0.28], [0.35, -0.2], [0.375, 0], [0.35, 0.2], [0.34, 0.28], [0.315, 0.318], [0.24, 0.33], [0, 0.33]];
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y))).getPoints(60), 64);
  });

export const MALLET_HALF = 0.36;

export const Mallet: React.FC<{ at: V3; tilt: number }> = ({ at, tilt }) => (
  <group position={at} rotation={[0, 0.72, 0]}>
    <group rotation={[0, 0, tilt]}>
      <mesh geometry={headGeometry()} castShadow receiveShadow>
        <meshStandardMaterial map={walnut()} roughness={0.36} envMapIntensity={1.2} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, s * 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.09, 64]} />
            <Std color="#F2E6D2" rough={0.6} />
          </mesh>
          <mesh position={[0, s * 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.362, 0.362, 0.055, 64]} />
            <Brass />
          </mesh>
        </group>
      ))}
      <mesh position={[-1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.06, 2.6, 32]} />
        <meshStandardMaterial map={walnut()} color="#E8C49A" roughness={0.4} />
      </mesh>
    </group>
  </group>
);

export const CARD = { w: 3.72, h: 2.36, t: 0.075, y: 1.6, z: -1.3 };
const CPX: [number, number] = [1880, Math.round((1880 * CARD.h) / CARD.w)];

const fit = (ctx: CanvasRenderingContext2D, text: string, weight: number, max: number, width: number, family = DISPLAY, track = -0.05) => {
  ctx.font = `${weight} 100px ${family}`;
  ctx.letterSpacing = `${100 * track}px`;
  const size = Math.min(max, (width / ctx.measureText(text).width) * 100);
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${size * track}px`;
  return size;
};

const paper = (ctx: CanvasRenderingContext2D, cw: number, ch: number, color = C.cream) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = random(`pf${i}`) > 0.5 ? "rgba(120,86,40,0.05)" : "rgba(255,255,255,0.35)";
    ctx.fillRect(random(`px${i}`) * cw, random(`py${i}`) * ch, 2 + random(`pw${i}`) * 26, 1.5);
  }
};

export type ClaimFace = { kind: "claim"; lead?: string; lines: string[]; hot?: number };
export type SenderFace = { kind: "sender"; mark: number; scan?: number };
export type WarmFace = { kind: "warm"; steps: number[] };
export type InvoiceFace = { kind: "invoice" };
export type EnvelopeFace = { kind: "envelope" };
export type ReplyFace = { kind: "reply"; name: string; text: string[] };
export type Face = ClaimFace | SenderFace | WarmFace | InvoiceFace | EnvelopeFace | ReplyFace;

const paintFace = (face: Face) => {
  const [cw, ch] = CPX;
  const c = makeCanvas(cw, ch);
  const ctx = c.getContext("2d")!;
  const pad = 96;
  const inner = cw - pad * 2;
  ctx.textBaseline = "alphabetic";
  if (face.kind === "claim") {
    paper(ctx, cw, ch);
    ctx.fillStyle = C.ink;
    let y = 100;
    if (face.lead) {
      const s = fit(ctx, face.lead, 640, 132, inner, DISPLAY, -0.04);
      ctx.fillStyle = C.soft;
      ctx.fillText(face.lead, pad, y + s * 0.8);
      y += s * 1.16;
    }
    ctx.fillStyle = C.ink;
    const room = ch - y - 70;
    const line = room / face.lines.length;
    const plain = face.lines.map((l) => l.replace(/\*/gu, "").replace(/~/gu, " "));
    const sizes = plain.map((l) => fit(ctx, l, 740, 420, inner));
    const size = Math.min(line * 1.0, ...sizes);
    ctx.font = `740 ${size}px ${DISPLAY}`;
    ctx.letterSpacing = `${-size * 0.05}px`;
    let accent = 0;
    face.lines.forEach((l, i) => {
      let x = pad - size * 0.04;
      l.split(" ").forEach((raw) => {
        const word = raw.replace("*", "").replace("~", " ");
        const lit = raw.startsWith("*") && accent++ < (face.hot ?? 0);
        const wide = ctx.measureText(word).width;
        const base = y + line * i + line / 2 + size * 0.36;
        if (lit) {
          ctx.fillStyle = "#D9140E";
          ctx.beginPath();
          ctx.roundRect(x - size * 0.09, base - size * 0.84, wide + size * 0.15, size * 1.1, size * 0.17);
          ctx.fill();
        }
        ctx.fillStyle = lit ? "#FFFFFF" : C.ink;
        ctx.fillText(word, x, base);
        x += wide + ctx.measureText(" ").width;
      });
    });
  }
  if (face.kind === "sender") {
    paper(ctx, cw, ch, "#FFFDF7");
    ctx.fillStyle = C.soft;
    ctx.font = `620 104px ${UI}`;
    ctx.letterSpacing = "-3px";
    ctx.fillText("From", pad, 214);
    const m = face.mark;
    if (m > 0) {
      ctx.fillStyle = C.red;
      ctx.beginPath();
      ctx.roundRect(48, 268, (cw - 96) * m, 330, 54);
      ctx.fill();
    }
    ctx.fillStyle = m > 0.5 ? "#FFFFFF" : C.ink;
    fit(ctx, "sam@willowrig.co", 740, 260, inner - 30);
    ctx.fillText("sam@willowrig.co", pad, 504);
    ctx.fillStyle = C.soft;
    ctx.font = `620 104px ${UI}`;
    ctx.letterSpacing = "-3px";
    ctx.fillText("Subject", pad, 760);
    ctx.fillStyle = C.ink;
    ctx.font = `680 146px ${UI}`;
    ctx.letterSpacing = "-7px";
    ctx.fillText("quick question about", pad, 930);
    ctx.fillText("onboarding", pad, 1092);
    const scan = face.scan ?? 0;
    if (scan > 0 && scan < 1) {
      const y = ch - scan * (ch - 430);
      const g = ctx.createLinearGradient(0, y, 0, y + 260);
      g.addColorStop(0, "rgba(255,34,16,0.42)");
      g.addColorStop(1, "rgba(255,34,16,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, y, cw, 260);
      ctx.fillStyle = "#FF2A18";
      ctx.fillRect(0, y - 7, cw, 14);
    }
  }
  if (face.kind === "warm") {
    paper(ctx, cw, ch, "#FFFDF7");
    ctx.fillStyle = C.ink;
    fit(ctx, "Warm-up", 740, 330, inner);
    ctx.fillText("Warm-up", pad - 10, 342);
    const n = face.steps.length;
    const gap = 34;
    const bw = (inner - gap * (n - 1)) / n;
    face.steps.forEach((p, i) => {
      const x = pad + i * (bw + gap);
      const full = 150 + (i / (n - 1)) * 470;
      ctx.fillStyle = "#E4DAC6";
      ctx.beginPath();
      ctx.roundRect(x, ch - 90 - full, bw, full, 34);
      ctx.fill();
      if (p > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, ch - 90 - full, bw, full, 34);
        ctx.clip();
        ctx.fillStyle = C.green;
        ctx.fillRect(x, ch - 90 - full * p, bw, full * p);
        ctx.restore();
      }
    });
  }
  if (face.kind === "invoice") {
    paper(ctx, cw, ch, "#FFFFFF");
    ctx.fillStyle = C.brand;
    ctx.fillRect(0, 0, cw, 58);
    ctx.fillStyle = C.ink;
    fit(ctx, "Invoice", 760, 480, inner);
    ctx.fillText("Invoice", pad - 14, 500);
    ctx.font = `640 124px ${UI}`;
    ctx.letterSpacing = "-5px";
    ctx.fillStyle = C.soft;
    ctx.fillText("From", pad, 720);
    ctx.fillText("Due", pad, 900);
    ctx.fillStyle = C.ink;
    ctx.font = `700 132px ${UI}`;
    ctx.letterSpacing = "-6px";
    ctx.fillText("willowrig.co", pad + 560, 720);
    ctx.fillText("Thursday", pad + 560, 900);
    ctx.fillStyle = C.soft;
    ctx.font = `640 124px ${UI}`;
    ctx.letterSpacing = "-5px";
    ctx.fillText("Status", pad, 1088);
    ctx.fillStyle = "#C8130D";
    ctx.font = `700 132px ${UI}`;
    ctx.letterSpacing = "-6px";
    ctx.fillText("Not paid", pad + 560, 1088);
    ctx.strokeStyle = "rgba(20,19,23,0.2)";
    ctx.lineWidth = 6;
    [580, 768, 956].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(cw - pad, y);
      ctx.stroke();
    });
  }
  if (face.kind === "envelope") {
    paper(ctx, cw, ch, "#F3E4C8");
    const tri = (pts: [number, number][], fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    tri([[0, ch], [cw / 2, ch * 0.44], [cw, ch]], "#EBD8B6");
    ctx.save();
    ctx.shadowColor = "rgba(70,40,10,0.45)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetX = 8;
    ctx.shadowOffsetY = 20;
    tri([[0, 0], [cw, 0], [cw / 2 + 70, ch * 0.6], [cw / 2, ch * 0.635], [cw / 2 - 70, ch * 0.6]], "#FAEFD9");
    ctx.beginPath();
    ctx.arc(cw / 2, ch * 0.56, 190, 0, Math.PI * 2);
    ctx.fillStyle = C.green;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cw / 2, ch * 0.56, 156, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(cw / 2 - 104, ch * 0.56 - 104);
    ctx.scale(8.7, 8.7);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D("m9 15-5-5 5-5M4 10h9.5a6.5 6.5 0 0 1 6.5 6.5V19"));
    ctx.restore();
  }
  if (face.kind === "reply") {
    paper(ctx, cw, ch, "#FFFDF7");
    ctx.fillStyle = C.green;
    ctx.fillRect(0, 0, cw, 316);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `720 176px ${DISPLAY}`;
    ctx.letterSpacing = "-8px";
    ctx.fillText(face.name, pad, 220);
    ctx.save();
    ctx.translate(cw - pad - 210, 52);
    ctx.scale(8.8, 8.8);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D("m9 15-5-5 5-5M4 10h9.5a6.5 6.5 0 0 1 6.5 6.5V19"));
    ctx.restore();
    ctx.fillStyle = C.ink;
    const size = Math.min(...face.text.map((l) => fit(ctx, l, 740, 400, inner)));
    ctx.font = `740 ${size}px ${DISPLAY}`;
    ctx.letterSpacing = `${-size * 0.05}px`;
    const line = (ch - 316 - 90) / face.text.length;
    face.text.forEach((l, i) => ctx.fillText(l, pad - size * 0.03, 350 + line * i + line / 2 + size * 0.36));
  }
  return c;
};

const FaceMesh: React.FC<{ face: Face; back?: boolean; glow: number }> = ({ face, back = false, glow }) => {
  const key = JSON.stringify(face, (_, v) => (typeof v === "number" ? Math.round(v * 50) / 50 : v));
  const still = face.kind !== "sender" && face.kind !== "warm";
  const tex = useMemo(() => (still ? once(key, () => asTexture(paintFace(face))) : asTexture(paintFace(face))), [key]);
  useLayoutEffect(() => (still ? undefined : () => tex.dispose()), [tex, still]);
  return (
    <mesh position={[0, 0, (back ? -1 : 1) * (CARD.t / 2 + 0.002)]} rotation={[0, back ? Math.PI : 0, 0]} receiveShadow>
      <planeGeometry args={[CARD.w - 0.07, CARD.h - 0.07]} />
      <meshStandardMaterial map={tex} roughness={0.8} envMapIntensity={0.35} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={glow} />
    </mesh>
  );
};

const Rods: React.FC<{ length: number; spread: number }> = ({ length, spread }) => (
  <>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * spread, 0, 0]}>
        <mesh position={[0, -length / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.055, 0.055, length, 28]} />
          <Chrome />
        </mesh>
        <mesh position={[0, -0.03, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.07, 28]} />
          <Brass />
        </mesh>
      </group>
    ))}
  </>
);

export const Posts: React.FC<{ height: number }> = ({ height }) => (
  <group position={[0, CARD.y + height, CARD.z]}>
    <Rods length={height} spread={0.42} />
  </group>
);

export const Card: React.FC<{ front: Face; back?: Face; lift?: number; turn?: number; roll?: number; lean?: number; rods?: boolean; x?: number; z?: number; glow?: number }> = ({ front, back, lift = 0, turn = 0, roll = 0, lean = 0, rods = false, x = 0, z = CARD.z, glow = 0.52 }) => {
  if (lift < -CARD.h - 0.1 || lift > 5) return null;
  return (
    <group position={[x, CARD.y + lift, z]} rotation={[lean, 0, roll]}>
      {rods && lift > 0.02 ? <Rods length={lift} spread={0.42} /> : null}
      <group position={[0, CARD.h / 2, 0]} rotation={[0, turn, 0]}>
        <Block size={[CARD.w, CARD.h, CARD.t]} r={0.034}>
          <Std color="#E9DFCB" rough={0.6} />
        </Block>
        <FaceMesh face={front} glow={glow} />
        {back ? <FaceMesh face={back} back glow={glow} /> : null}
      </group>
    </group>
  );
};

const signTexture = () =>
  once("sign", () => {
    const c = makeCanvas(2048, 520);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#7A0703";
    ctx.fillRect(0, 0, 2048, 520);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = `800 500px ${DISPLAY}`;
    ctx.letterSpacing = "10px";
    const m = ctx.measureText("SPAM");
    ctx.save();
    ctx.translate(1024, 438);
    ctx.scale(1500 / m.width, 1);
    ctx.fillText("SPAM", 0, 0);
    ctx.restore();
    return asTexture(c);
  });

export const Console: React.FC<{ open: number; pit?: string; pitLevel: number; sign?: number; f: number; mood: Mood }> = ({ open, pit = C.redHot, pitLevel, sign = 0, f, mood }) => {
  const W = 4.16;
  const D = 0.9;
  const top = CARD.y;
  const wall = 0.1;
  return (
    <group position={[0, 0, CARD.z]}>
      <Block size={[W, top, wall]} r={0.03} at={[0, top / 2, D / 2 - wall / 2]}>
        <Std color="#15151A" rough={0.32} metal={0.4} env={1.4} />
      </Block>
      <Block size={[W, top, wall]} r={0.03} at={[0, top / 2, -D / 2 + wall / 2]}>
        <Std color="#15151A" rough={0.32} metal={0.4} env={1.4} />
      </Block>
      {[-1, 1].map((s) => (
        <Block key={s} size={[wall, top, D]} r={0.03} at={[s * (W / 2 - wall / 2), top / 2, 0]}>
          <Std color="#15151A" rough={0.32} metal={0.4} env={1.4} />
        </Block>
      ))}
      <Block size={[W + 0.06, 0.05, 0.05]} r={0.02} at={[0, top - 0.02, D / 2 + 0.01]}>
        <Brass />
      </Block>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, top - 0.02, s * (D / 2 - wall)]} rotation={[s * open * 1.45, 0, 0]}>
          <mesh position={[0, 0, (-s * (D / 2 - wall)) / 2]} castShadow receiveShadow>
            <boxGeometry args={[W - wall * 2 - 0.02, 0.035, D / 2 - wall - 0.012]} />
            <meshStandardMaterial color="#8A8D96" roughness={0.4} metalness={0.9} roughnessMap={brushed()} />
          </mesh>
        </group>
      ))}
      {pitLevel > 0 ? (
        <>
          <mesh position={[0, 0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[W - 0.2, D - 0.2]} />
            <meshBasicMaterial color={new THREE.Color(pit).multiplyScalar(1.3 * pitLevel)} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 1.15, 0]} color={pit} intensity={16 * pitLevel} distance={4.5} decay={1.6} />
          <sprite position={[0, top + 0.3, 0]} scale={[6, 2.6, 1]} renderOrder={17}>
            <spriteMaterial map={softDot()} color={pit} transparent opacity={0.5 * pitLevel * open} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </>
      ) : null}
      {sign > 0 ? (
        <mesh position={[0, 0.94, D / 2 + 0.006]}>
          <planeGeometry args={[3.9, 0.99]} />
          <meshBasicMaterial map={signTexture()} color={new THREE.Color().setScalar(sign)} toneMapped={false} />
        </mesh>
      ) : null}
      {sign <= 0 ? <Row f={f} mood={mood} z={D / 2 + 0.02} w={W} y={top - 0.16} /> : null}
    </group>
  );
};

const Row: React.FC<{ f: number; mood: Mood; z: number; w: number; y: number }> = ({ f, mood, z, w, y }) => {
  const n = 22;
  const pts = useMemo(() => Array.from({ length: n }, (_, i): V3 => [(i / (n - 1) - 0.5) * (w - 0.24), y, z]), [w, y, z]);
  return <Bulbs points={pts} size={0.036} color={mood.bulb} level={(i) => mood.bulbLevel * ((i + Math.floor(f / 5)) % 3 === 0 ? 1 : 0.4)} />;
};

const Bulbs: React.FC<{ points: V3[]; size: number; color: string; level: (i: number) => number }> = ({ points, size, color, level }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(once("bulbgeo", () => new THREE.SphereGeometry(1, 24, 18)), bulbMaterial(), points.length);
    m.frustumCulled = false;
    const mat = new THREE.Matrix4();
    points.forEach((p, i) => m.setMatrixAt(i, mat.makeScale(size, size, size).setPosition(...p)));
    return m;
  }, [points, size]);
  const halo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points.flat()), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(points.length * 3), 3));
    return g;
  }, [points]);
  useDispose(halo);
  const tint = new THREE.Color(color);
  const cols = halo.attributes.color as THREE.BufferAttribute;
  points.forEach((_, i) => {
    const l = level(i);
    mesh.setColorAt(i, tint.clone().multiplyScalar(0.02 + 0.98 * l));
    cols.setXYZ(i, tint.r * l, tint.g * l, tint.b * l);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  cols.needsUpdate = true;
  return (
    <>
      <primitive object={mesh} />
      <points geometry={halo} renderOrder={16} frustumCulled={false}>
        <pointsMaterial map={softDot()} vertexColors size={size * 10} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </>
  );
};

const archShape = (hw: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-hw, h - hw);
  s.absarc(0, h - hw, hw, Math.PI, 0, true);
  s.lineTo(hw, 0);
  return s;
};

const Arch: React.FC<{ hw: number; h: number; z: number; mood: Mood; f: number; phase: number }> = ({ hw, h, z, mood, f, phase }) => {
  const { geo, pts } = useMemo(() => {
    const outer = archShape(hw + 0.34, h + 0.34);
    outer.lineTo(hw, 0);
    outer.lineTo(hw, h - hw);
    outer.absarc(0, h - hw, hw, 0, Math.PI, false);
    outer.lineTo(-hw, 0);
    outer.lineTo(-hw - 0.34, 0);
    const g = new THREE.ExtrudeGeometry(outer, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 64 });
    const line = archShape(hw + 0.17, h + 0.17).getSpacedPoints(74);
    return { geo: g, pts: line.map((p): V3 => [p.x, p.y, z + 0.36]) };
  }, [hw, h, z]);
  useDispose(geo);
  return (
    <>
      <mesh geometry={geo} position={[0, 0, z]} receiveShadow castShadow>
        <Std color="#1C1A20" rough={0.34} metal={0.55} env={1.5} />
      </mesh>
      <Bulbs points={pts} size={0.058} color={mood.bulb} level={(i) => mood.bulbLevel * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.cos(i * 0.52 - f * 0.17 + phase), 3))} />
    </>
  );
};

export const WALL = { w: 5.2, h: 5.4, y: 4.75, z: -7 };
export const WPX: [number, number] = [1880, Math.round((1880 * WALL.h) / WALL.w)];

const wallMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { art: { value: null }, tint: { value: new THREE.Color() }, level: { value: 0 }, time: { value: 0 }, mixArt: { value: 0 }, cells: { value: new THREE.Vector2(118, 122) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D art; uniform vec3 tint; uniform float level; uniform float time; uniform float mixArt; uniform vec2 cells;
      varying vec2 vUv;
      void main(){
        vec2 g = vUv * cells;
        vec2 cell = (floor(g) + 0.5) / cells;
        float d = length(fract(g) - 0.5);
        float aa = fwidth(g.x) * 0.9;
        float led = 1.0 - smoothstep(0.42 - aa, 0.42 + aa, d);
        vec2 p = cell - vec2(0.5, 0.36);
        float a = atan(p.y, p.x);
        float r = length(p);
        float ray = smoothstep(-0.12, 0.12, sin(a * 11.0 + time * 0.021));
        float ring = 0.75 + 0.25 * sin(r * 34.0 - time * 0.16);
        vec3 burst = tint * level * (0.1 + 0.9 * ray) * ring * mix(1.0, 0.34, smoothstep(0.1, 0.75, r));
        vec4 t = texture2D(art, vUv);
        vec3 lit = mix(burst * led, t.rgb * (0.66 + 0.5 * led), t.a * mixArt);
        gl_FragColor = vec4(lit + vec3(0.002), 1.0);
        #include <colorspace_fragment>
      }`,
  });

export type WallArt = { key: string; paint: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void };

const blank = () => once("blank", () => asTexture(makeCanvas(4, 4)));

const LightWall: React.FC<{ mood: Mood; f: number; art?: WallArt; mix: number }> = ({ mood, f, art, mix }) => {
  const mat = useMemo(wallMaterial, []);
  const tex = useMemo(() => {
    if (!art) return null;
    const c = makeCanvas(...WPX);
    art.paint(c.getContext("2d")!, ...WPX);
    return asTexture(c);
  }, [art?.key]);
  useLayoutEffect(() => () => tex?.dispose(), [tex]);
  mat.uniforms.art!.value = tex ?? blank();
  mat.uniforms.tint!.value = new THREE.Color(mood.wall);
  mat.uniforms.level!.value = mood.wallLevel;
  mat.uniforms.time!.value = f;
  mat.uniforms.mixArt!.value = tex ? mix : 0;
  return (
    <group position={[0, WALL.y, WALL.z]}>
      <Block size={[WALL.w + 0.3, WALL.h + 0.3, 0.2]} r={0.08} at={[0, 0, -0.12]}>
        <Std color="#0E0E12" rough={0.3} metal={0.6} env={1.4} />
      </Block>
      <mesh position={[0, 0, 0.001]} material={mat}>
        <planeGeometry args={[WALL.w, WALL.h]} />
      </mesh>
      <pointLight position={[0, 0, 1.2]} color={mood.wall} intensity={18 * mood.wallLevel} distance={9} decay={2} />
    </group>
  );
};

const Curtain: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(18, 12, 420, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 9 + Math.sin(x * 2.1) * 1.4) * 0.16 + Math.sin(x * 3.7 + 1) * 0.08);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useDispose(geo);
  return (
    <mesh geometry={geo} position={[0, 6, -8]} receiveShadow>
      <meshPhysicalMaterial color="#141C33" roughness={0.85} sheen={1} sheenColor="#5E7CC0" sheenRoughness={0.45} envMapIntensity={0.7} />
    </mesh>
  );
};

const FLOOR_FRAG = `
  uniform sampler2D tDiffuse; uniform vec3 glow; uniform float wave; uniform vec3 waveTint; uniform float lit;
  varying vec4 vRef; varying vec3 vW;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
  void main(){
    vec2 uv = vRef.xy / vRef.w;
    float grit = hash(floor(vW.xz * 90.0)) - 0.5;
    vec3 refl = vec3(0.0);
    float sum = 0.0;
    for (int i = 0; i < 17; i++) {
      float k = (float(i) - 8.0) * 0.5;
      float wt = exp(-k * k * 0.12);
      refl += texture2D(tDiffuse, uv + vec2(grit * 0.0008, k * 0.0022 + grit * 0.0006)).rgb * wt;
      sum += wt;
    }
    refl = refl / sum;
    refl = refl / (1.0 + max(refl.r, max(refl.g, refl.b)) * 0.45);
    float r = length(vW.xz - vec2(0.0, -0.3));
    vec3 base = vec3(0.012, 0.012, 0.016);
    float ringA = smoothstep(0.035, 0.0, abs(r - 2.35));
    float ringB = smoothstep(0.03, 0.0, abs(r - 3.35));
    float hal = exp(-abs(r - 2.35) * 6.0) * 0.22 + exp(-abs(r - 3.35) * 6.0) * 0.14;
    vec3 rings = glow * lit * (ringA * 1.6 + ringB * 1.1 + hal);
    float front = exp(-pow((r - wave) * 1.6, 2.0)) * step(0.01, wave) * smoothstep(12.0, 3.0, wave);
    vec3 col = base + refl * 0.3 + rings + waveTint * front * 0.9;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const Floor: React.FC<{ mood: Mood; wave: number; waveTint: string }> = ({ mood, wave, waveTint }) => {
  const mirror = useMemo(() => {
    const m = new Reflector(new THREE.PlaneGeometry(30, 22), {
      textureWidth: 720,
      textureHeight: 1280,
      clipBias: 0.003,
      multisample: 4,
      shader: {
        name: "StageFloor",
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, glow: { value: new THREE.Color() }, wave: { value: 0 }, waveTint: { value: new THREE.Color() }, lit: { value: 1 } },
        vertexShader: "uniform mat4 textureMatrix; varying vec4 vRef; varying vec3 vW; void main(){ vRef = textureMatrix * vec4(position,1.0); vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: FLOOR_FRAG,
      },
    });
    m.rotation.x = -Math.PI / 2;
    m.position.z = -1;
    return m;
  }, []);
  useDispose(mirror);
  const u = (mirror.material as THREE.ShaderMaterial).uniforms;
  u.glow!.value = new THREE.Color(mood.floor);
  u.lit!.value = mood.bulbLevel;
  u.wave!.value = wave;
  u.waveTint!.value = new THREE.Color(waveTint);
  return <primitive object={mirror} />;
};

const BeamCone: React.FC<{ from: V3; to: V3; radius: number; color: string; strength: number }> = ({ from, to, radius, color, strength }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        blending: THREE.AdditiveBlending,
        uniforms: { tint: { value: new THREE.Color() }, k: { value: 0 } },
        vertexShader: "varying vec3 vN; varying vec3 vV; varying float vT; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vT = uv.y; gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform vec3 tint; uniform float k; varying vec3 vN; varying vec3 vV; varying float vT; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.4); float fall = smoothstep(0.0, 0.5, vT) * mix(0.3, 1.0, vT * vT); gl_FragColor = vec4(tint, e * fall * k); }",
      }),
    [],
  );
  mat.uniforms.tint!.value = new THREE.Color(color);
  mat.uniforms.k!.value = strength;
  if (strength <= 0) return null;
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = a.clone().sub(b);
  const pos = a.clone().add(b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <mesh position={pos} quaternion={quat} scale={[1, dir.length(), 1]} material={mat} renderOrder={14}>
      <cylinderGeometry args={[0.08, radius, 1, 48, 1, true]} />
    </mesh>
  );
};

const Motes: React.FC<{ f: number; color: string; count?: number; level: number }> = ({ f, color, count = 130, level }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  useDispose(geo);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`mote${k}${i}`);
    pos[i * 3] = (r("x") - 0.5) * 6 + Math.sin(f * 0.012 + i) * 0.16;
    pos[i * 3 + 1] = (((r("y") * 6 - f * 0.002 * (0.5 + r("v"))) % 6) + 6) % 6;
    pos[i * 3 + 2] = (r("z") - 0.6) * 5 + Math.cos(f * 0.01 + i * 2) * 0.12;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={21} frustumCulled={false}>
      <pointsMaterial map={softDot()} color={color} size={0.03} transparent opacity={0.5 * level} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const StudioLight: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color("#08080B");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(3.4, 1.7, [-3.4, 5, 3.4], "#FFF0DC", 17);
    card(0.6, 6, [6, 1.6, 1.4], "#A9C8FF", 9);
    card(0.6, 5, [-6, 1.6, 0.6], "#FFC27E", 7);
    card(7, 0.35, [0, 3, -6.5], "#FFD8A0", 10);
    card(14, 14, [0, -6, 0], "#1B1512", 0.6);
    const target = pmrem.fromScene(room, 0.012);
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

export type Spot = { from: V3; to: V3; color: string; power: number; angle: number; penumbra?: number };

const Aim: React.FC<Spot & { shadow?: boolean }> = ({ from, to, color, power, angle, penumbra = 0.7, shadow = false }) => {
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
  light.shadow.radius = 4;
  light.shadow.bias = -0.0008;
  light.shadow.normalBias = 0.03;
  light.shadow.camera.near = 1;
  light.shadow.camera.far = 20;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number; shift?: number };

const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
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

export const KEY: Spot = { from: [-4.2, 8.2, 6.2], to: [0, 1.7, -0.6], color: "#fff", power: 0, angle: 0.44 };

export const Stage: React.FC<{ f: number; cam: Cam; mood: Mood; art?: WallArt; artMix?: number; wave?: number; waveTint?: string; spot?: Spot; children: ReactNode }> = ({ f, cam, mood, art, artMix = 1, wave = 0, waveTint = C.redHot, spot, children }) => {
  const sweep = (i: number) => Math.sin(f * 0.021 + i * 1.7);
  return (
    <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.92 }} camera={{ fov: 40, near: 0.1, far: 60, position: [0, 3, 8] }}>
      <color attach="background" args={["#060609"]} />
      <fog attach="fog" args={["#08080D", 13, 26]} />
      <Rig cam={cam} />
      <StudioLight intensity={mood.fill} />
      <Aim {...KEY} color={mood.key} power={mood.power} shadow={!spot} />
      <Aim from={[4.4, 5.2, -3.4]} to={[0, 1.4, -0.2]} color={mood.rim} power={mood.rimPower} angle={0.7} />
      <Aim from={[-4.4, 5.2, -3.4]} to={[0, 1.4, -0.2]} color={mood.rim} power={mood.rimPower * 0.6} angle={0.7} />
      <Aim from={[0, 9, -2]} to={[0, 3.5, -8]} color={mood.key} power={mood.power * 0.5} angle={0.95} penumbra={1} />
      {spot ? <Aim {...spot} shadow /> : null}
      {spot ? <BeamCone from={spot.from} to={spot.to} radius={Math.tan(spot.angle) * new THREE.Vector3(...spot.from).distanceTo(new THREE.Vector3(...spot.to)) * 0.92} color={spot.color} strength={Math.min(0.5, spot.power / 420)} /> : null}
      <Curtain />
      <LightWall mood={mood} f={f} art={art} mix={artMix} />
      <Arch hw={2.12} h={7.4} z={-3.1} mood={mood} f={f} phase={0} />
      <Arch hw={2.3} h={8.1} z={-5.0} mood={mood} f={f} phase={1.4} />
      <Floor mood={mood} wave={wave} waveTint={waveTint} />
      <Contact at={[0, 0.005, CARD.z]} size={[5.6, 2.2]} />
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <BeamCone from={[s * 2.5, 8.6, -2.6]} to={[s * 0.9 + sweep(i) * 1.6, 0, -2.4]} radius={0.85} color={mood.beam} strength={mood.beamLevel * 2} />
          <BeamCone from={[s * 3.0, 8.9, -4.6]} to={[-s * 1.6 + sweep(i + 2) * 1.8, 0, -4.4]} radius={0.95} color={mood.beam} strength={mood.beamLevel * 1.7} />
        </group>
      ))}
      {children}
      <Motes f={f} color={mood.key} level={Math.min(1, 0.3 + mood.bulbLevel)} />
    </ThreeCanvas>
  );
};

const slipFace = () =>
  once("slip", () => {
    const c = makeCanvas(256, 170);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FBF1DD";
    ctx.fillRect(0, 0, 256, 170);
    ctx.strokeStyle = "rgba(110,74,34,0.75)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.lineTo(128, 98);
    ctx.lineTo(252, 4);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 166);
    ctx.lineTo(96, 76);
    ctx.moveTo(252, 166);
    ctx.lineTo(160, 76);
    ctx.stroke();
    return asTexture(c);
  });

const slipGeo = () => once("slipgeo", () => new THREE.BoxGeometry(0.46, 0.305, 0.012));

export const Burst: React.FC<{ f: number; at: number; count?: number; seed?: string; front?: number; tint?: string }> = ({ f, at, count = 40, seed = "b", front = 9, tint = "#FFFFFF" }) => {
  const k = f - at;
  if (k < 0 || k > 110) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (s: string) => random(`${seed}${s}${i}`);
        const side = i % 2 ? 1 : -1;
        const t = Math.max(0, k - r("d") * 7) / 30;
        if (t <= 0) return null;
        const vx = -side * (1.1 + r("vx") * 3.0);
        const vy = 6.6 + r("vy") * 3.4;
        const vz = -0.4 + r("vz") * 2.6;
        const drag = 1 - Math.exp(-t * 1.5);
        const x = side * 2.75 + (vx * drag) / 1.1;
        const y = 0.7 + vy * t - 4.5 * t * t;
        const z = front > 0 && i % front === 0 ? -2.0 + vz * drag * 1.2 : -2.3 - r("vz") * 0.5 * drag;
        const land = y <= 0.012;
        const s = 0.85 + r("s") * 0.5;
        return (
          <mesh key={i} geometry={slipGeo()} position={[x, land ? 0.012 + i * 0.0006 : y, z]} rotation={land ? [-Math.PI / 2, 0, r("ry") * 6] : [t * (3 + r("a") * 6) + r("rx") * 6, t * (2 + r("b") * 5), r("rz") * 6 + t * 2]} scale={s} castShadow>
            <meshStandardMaterial map={slipFace()} color={tint} roughness={0.65} emissive="#FFFFFF" emissiveMap={slipFace()} emissiveIntensity={0.12} />
          </mesh>
        );
      })}
    </>
  );
};

export const PANEL = { w: 3.72, h: 3.5 };
const PPX: [number, number] = [1880, Math.round((1880 * PANEL.h) / PANEL.w)];

const check = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color = "#FFFFFF") => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.fillStyle = color;
  ctx.fill(new Path2D("M9.7 20.3 3.3 14.1a1.700 1.700 0 0 1 2.400-2.400l3.900 3.700 8.600-9.900a1.700 1.700 0 0 1 2.600 2.200z"));
  ctx.restore();
};

export type PanelState = { rows: number[]; toggle: number; steps: number[] };

const paintPanel = (s: PanelState, domains: string[]) => {
  const [cw, ch] = PPX;
  const c = makeCanvas(cw, ch);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FCFAF5";
  ctx.fillRect(0, 0, cw, ch);
  drawLogo(ctx, "color", 92, 78, 168);
  domains.forEach((d, i) => {
    const y = 316 + i * 262;
    const p = s.rows[i] ?? 0;
    ctx.fillStyle = p > 0 ? "#DFF3E6" : "#EFEAE0";
    ctx.beginPath();
    ctx.roundRect(64, y, cw - 128, 236, 60);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = `700 128px ${UI}`;
    ctx.letterSpacing = "-7px";
    ctx.textBaseline = "middle";
    ctx.fillText(d, 118, y + 122);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.6);
      const k = 0.86 + 0.14 * p;
      ctx.translate(cw - 104, y + 118);
      ctx.scale(k, k);
      ctx.fillStyle = C.green;
      ctx.beginPath();
      ctx.roundRect(-500, -84, 500, 168, 84);
      ctx.fill();
      check(ctx, -462, -46, 92);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 100px ${UI}`;
      ctx.letterSpacing = "-4px";
      ctx.fillText("Healthy", -354, 6);
      ctx.restore();
    }
  });
  const y = 1134;
  ctx.fillStyle = C.ink;
  ctx.textBaseline = "alphabetic";
  ctx.font = `740 220px ${DISPLAY}`;
  ctx.letterSpacing = "-11px";
  ctx.fillText("Warm-up", 92, y + 190);
  const tg = s.toggle;
  ctx.fillStyle = tg > 0.5 ? C.green : "#C9C3B7";
  ctx.beginPath();
  ctx.roundRect(cw - 104 - 372, y + 14, 372, 200, 100);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(cw - 104 - 372 + 100 + tg * 172, y + 114, 80, 0, Math.PI * 2);
  ctx.fill();
  const n = s.steps.length;
  const gap = 30;
  const bw = (cw - 184 - gap * (n - 1)) / n;
  s.steps.forEach((p, i) => {
    const full = 100 + (i / (n - 1)) * 260;
    const x = 92 + i * (bw + gap);
    const bot = ch - 66;
    ctx.fillStyle = "#E7E0D2";
    ctx.beginPath();
    ctx.roundRect(x, bot - full, bw, full, 30);
    ctx.fill();
    if (p > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, bot - full, bw, full, 30);
      ctx.clip();
      ctx.fillStyle = C.green;
      ctx.fillRect(x, bot - full * p, bw, full * p);
      ctx.restore();
    }
  });
  return c;
};

export const InfraPanel: React.FC<{ lift: number; state: PanelState; domains: string[] }> = ({ lift, state, domains }) => {
  const key = JSON.stringify(state, (_, v) => (typeof v === "number" ? Math.round(v * 40) / 40 : v));
  const tex = useMemo(() => asTexture(paintPanel(state, domains)), [key]);
  useDispose(tex);
  if (lift < -PANEL.h) return null;
  return (
    <group position={[0, CARD.y + lift + PANEL.h / 2, CARD.z]}>
      <Block size={[PANEL.w + 0.12, PANEL.h + 0.12, 0.14]} r={0.06}>
        <Std color="#101116" rough={0.25} metal={0.6} env={1.6} />
      </Block>
      {lift > 0.02 ? (
        <group position={[0, -PANEL.h / 2 - 0.05, 0]}>
          <Rods length={lift} spread={0.9} />
        </group>
      ) : null}
      <mesh position={[0, 0, 0.0715]}>
        <planeGeometry args={[PANEL.w, PANEL.h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const wallText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, p = 1, weight = 760) => {
  if (p <= 0) return;
  ctx.save();
  ctx.font = `${weight} ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.045}px`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.shadowColor = `${color}99`;
  ctx.shadowBlur = size * 0.07;
  const wide = ctx.measureText(text).width;
  ctx.beginPath();
  ctx.rect(x - size * 0.2, y - size, (wide + size * 0.4) * p, size * 1.4);
  ctx.clip();
  ctx.fillText(text, x, y);
  ctx.restore();
};

const q = (x: number) => Math.round(x * 24) / 24;

export const wordArt = (text: string, color = "#FFE3B0"): WallArt => ({
  key: `word-${text}`,
  paint: (ctx, cw, ch) => {
    ctx.fillStyle = "#050302";
    ctx.fillRect(0, 0, cw, ch);
    ctx.textAlign = "left";
    const size = fit(ctx, text, 760, 700, cw - 220, DISPLAY, -0.045);
    wallText(ctx, text, 110, ch * 0.74 + size * 0.36, size, color);
  },
});

export type BrandState = { logo: number; rows: number[] };

export const brandArt = (s: BrandState, labels: string[]): WallArt => ({
  key: `brand-${q(s.logo)}-${s.rows.map(q).join()}`,
  paint: (ctx, cw) => {
    if (s.logo > 0) {
      ctx.save();
      ctx.globalAlpha = s.logo;
      drawLogo(ctx, "white", 118, 120, 366);
      ctx.restore();
    }
    labels.forEach((l, i) => {
      const p = s.rows[i] ?? 0;
      if (p <= 0) return;
      const y = 590 + i * 378 + (1 - p) * 60;
      ctx.fillStyle = "#0D7A40";
      ctx.beginPath();
      ctx.roundRect(100, y, cw - 200, 340, 86);
      ctx.fill();
      wallText(ctx, l, 180, y + 252, 244, "#FFFFFF");
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.4);
      check(ctx, cw - 430, y + 52, 232);
      ctx.restore();
    });
  },
});

export type OfferState = { free: number; start: number; url: number; pay: number; kare: number; press: number };

export const offerArt = (s: OfferState): WallArt => ({
  key: `offer-${[s.free, s.start, s.url, s.pay, s.kare, s.press].map(q).join()}`,
  paint: (ctx, cw) => {
    const size = 372;
    wallText(ctx, "Free mein", 92, 380, size, "#FFF3DC", s.free);
    wallText(ctx, "start karo", 92, 740, size, "#FFF3DC", s.start);
    if (s.url > 0) {
      const k = 1 - s.press * 0.03;
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.url * 1.5);
      ctx.translate(cw / 2, 1050);
      ctx.scale(k, k);
      ctx.fillStyle = "#14B866";
      ctx.beginPath();
      ctx.roundRect(-cw / 2 + 80, -178, cw - 160, 356, 96);
      ctx.fill();
      ctx.font = `760 252px ${DISPLAY}`;
      ctx.letterSpacing = "-11px";
      ctx.fillStyle = "#04130B";
      ctx.fillText("mailinfra.co", -cw / 2 + 372, 80);
      ctx.translate(-cw / 2 + 128, -108);
      ctx.scale(9, 9);
      ctx.strokeStyle = "#04130B";
      ctx.lineWidth = 2.3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(new Path2D("m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"));
      ctx.beginPath();
      ctx.roundRect(2, 4, 20, 16, 2);
      ctx.stroke();
      ctx.restore();
    }
    wallText(ctx, "Paise tab,", 92, 1490, 262, "#FFC25C", s.pay, 740);
    wallText(ctx, "jab kaam kare", 92, 1790, 262, "#FFC25C", s.kare, 740);
  },
});

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const ShowCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1186 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 4, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ background: "rgba(9,9,12,0.94)", borderRadius: 24, padding: "14px 34px 18px", fontFamily: FONT.ui, fontWeight: 680, fontSize: 62, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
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


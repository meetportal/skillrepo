import { RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { C, H, SANS, SERIF, W } from "../../lib/brand";
import { clamp, expoIn, expoOut, inOut, mix } from "../../v3/motion";

export type V3 = [number, number, number];

export const EX = {
  paper: "#EDF1F7",
  paperWarm: "#F7F3EC",
  grid: "rgba(36,62,120,0.075)",
  ink: C.ink,
  navy: "#1C2C5C",
  navyDeep: "#131E42",
  trim: "#9CC3FF",
  dimTo: "#E4E8EF",
  card: "#FFFFFF",
};

export type IconName = "globe" | "flame" | "inbox" | "shield" | "gauge" | "mail" | "check";

export type Tone = { color: string; deep: string; light: string; icon: IconName };

export const TONES = {
  domains: { color: "#2F7FD3", deep: "#1C5596", light: "#E1EEFC", icon: "globe" },
  inboxes: { color: "#EE8A34", deep: "#B65E14", light: "#FFF0DE", icon: "flame" },
  auth: { color: "#2FBF8F", deep: "#17876A", light: "#DDF7EE", icon: "shield" },
  limit: { color: "#F2BE1E", deep: "#9C7608", light: "#FFF5CF", icon: "gauge" },
  brand: { color: C.brandBlue, deep: "#183F6E", light: "#E3EDF9", icon: "mail" },
} satisfies Record<string, Tone>;

export const ICONS: Record<IconName, string[]> = {
  globe: ["M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z", "M2 12h20", "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"],
  flame: ["M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"],
  inbox: ["M22 12h-6l-2 3h-4l-2-3H2", "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"],
  shield: ["M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", "m9 12 2 2 4-4"],
  gauge: ["m12 14 4-4", "M3.34 19a10 10 0 1 1 17.32 0"],
  mail: ["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"],
  check: ["M20 6 9 17l-5-5"],
};

export const Icon: React.FC<{ name: IconName; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    {ICONS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

const texCache = new Map<string, THREE.CanvasTexture>();

const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas is not available");
  draw(g);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  texCache.set(key, tex);
  return tex;
};

export const iconTex = (name: IconName, color: string, stroke = 2.2) =>
  canvasTex(`icon|${name}|${color}|${stroke}`, 256, 256, (g) => {
    g.scale(256 / 24, 256 / 24);
    g.strokeStyle = color;
    g.lineWidth = stroke;
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const d of ICONS[name]) g.stroke(new Path2D(d));
  });

export const radialTex = (inner: string, outer: string) =>
  canvasTex(`radial|${inner}|${outer}`, 256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, inner);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });

const useFontReady = () => {
  const [ready, setReady] = useState(() => document.fonts.check("900 120px Poppins"));
  const [handle] = useState(() => (ready ? null : delayRender("exploded letters")));
  useEffect(() => {
    if (ready) return;
    document.fonts.load("900 120px Poppins").then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [ready, handle]);
  return ready;
};

export const useWordTex = (text: string, color: string) => {
  const ready = useFontReady();
  return useMemo(
    () =>
      canvasTex(`word|${text}|${color}|${ready}`, 512, 192, (g) => {
        let size = 150;
        g.font = `900 ${size}px Poppins`;
        while (g.measureText(text).width > 470 && size > 40) {
          size -= 6;
          g.font = `900 ${size}px Poppins`;
        }
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = color;
        g.fillText(text, 256, 104);
      }),
    [text, color, ready],
  );
};

export const useBrandTex = (name = "Mail Infra", color = "#FFFFFF") => {
  const ready = useFontReady();
  return useMemo(
    () =>
      canvasTex(`brand|${name}|${color}|${ready}`, 2048, 400, (g) => {
        g.font = "800 250px Poppins";
        const tw = g.measureText(name).width;
        const icon = 300;
        const gap = 70;
        const x0 = (2048 - (icon + gap + tw)) / 2;
        g.save();
        g.translate(x0, 50);
        g.scale(icon / 24, icon / 24);
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.lineCap = "round";
        g.lineJoin = "round";
        for (const d of ICONS.mail) g.stroke(new Path2D(d));
        g.restore();
        g.fillStyle = color;
        g.textBaseline = "middle";
        g.fillText(name, x0 + icon + gap, 214);
      }),
    [name, color, ready],
  );
};

const DIM_TO = new THREE.Color(EX.dimTo);

export type Finish = "gloss" | "satin" | "ceramic" | "glow";

const makeMat = (finish: Finish) => {
  if (finish === "gloss") return new THREE.MeshPhysicalMaterial({ metalness: 0.25, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  if (finish === "ceramic") return new THREE.MeshPhysicalMaterial({ metalness: 0, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  if (finish === "glow") return new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.4, emissiveIntensity: 0 });
  return new THREE.MeshStandardMaterial({ metalness: 0.05, roughness: 0.55 });
};

export const useSkin = (finish: Finish, color: string, dim: number, glow?: { color: string; amount: number }) => {
  const m = useMemo(() => makeMat(finish), [finish]);
  m.color.set(color).lerp(DIM_TO, clamp(dim) * 0.6);
  if (glow) {
    m.emissive.set(glow.color);
    m.emissiveIntensity = glow.amount * (1 - clamp(dim) * 0.75);
  }
  return m;
};

export const useDecal = (tex: THREE.Texture | null, dim: number, opacity = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), []);
  if (m.map !== tex) {
    m.map = tex;
    m.needsUpdate = true;
  }
  m.opacity = opacity * (1 - clamp(dim) * 0.6);
  return m;
};

const backOut = (x: number, c = 1.25) => (x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2));

export type ExplodePlan = { heights: number[]; gap: number; openAt: number; stagger: number; dur: number; closeAt: number; closeDur: number };

export const gapRank = (plan: ExplodePlan, i: number) => Math.floor(Math.abs(i - plan.heights.length / 2));

export const closeK = (f: number, plan: ExplodePlan) => expoIn(clamp((f - plan.closeAt) / plan.closeDur));

export const gapOpen = (f: number, plan: ExplodePlan, i: number) => {
  if (i <= 0) return 0;
  const start = plan.openAt + gapRank(plan, i) * plan.stagger;
  return backOut(clamp((f - start) / plan.dur)) * (1 - closeK(f, plan));
};

export const landed = (f: number, plan: ExplodePlan) => {
  const k = f - plan.closeAt - plan.closeDur;
  if (k < 0) return 0;
  return Math.sin(k * 1.7) * 0.045 * Math.exp(-k / 4);
};

export const partY = (f: number, plan: ExplodePlan, p: number) => {
  let y = 0;
  for (let j = 0; j < p; j++) y += plan.heights[j] ?? 0;
  for (let j = 1; j <= p; j++) y += plan.gap * gapOpen(f, plan, j);
  return p > 0 ? y + landed(f, plan) : y;
};

export const stackTop = (f: number, plan: ExplodePlan) => partY(f, plan, plan.heights.length - 1) + (plan.heights[plan.heights.length - 1] ?? 0);

export type Cam = { yaw: number; pitch: number; dist: number; ty: number; sx: number; sy: number; fov: number };
export type CamKey = Partial<Cam> & { at: number; dur?: number };

export const camAt = (f: number, keys: CamKey[]): Cam => {
  const base: Cam = { yaw: -0.6, pitch: 0.32, dist: 20, ty: 1, sx: 0, sy: 0, fov: 24 };
  let cur: Cam = { ...base, ...keys[0] };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (!k || f < k.at) break;
    const u = inOut(clamp((f - k.at) / (k.dur ?? 30)));
    const next: Cam = { ...cur, ...k };
    cur = {
      yaw: mix(cur.yaw, next.yaw, u),
      pitch: mix(cur.pitch, next.pitch, u),
      dist: mix(cur.dist, next.dist, u),
      ty: mix(cur.ty, next.ty, u),
      sx: mix(cur.sx, next.sx, u),
      sy: mix(cur.sy, next.sy, u),
      fov: mix(cur.fov, next.fov, u),
    };
  }
  return cur;
};

export const applyCam = (camera: THREE.PerspectiveCamera, c: Cam) => {
  camera.fov = c.fov;
  camera.aspect = W / H;
  camera.near = 0.1;
  camera.far = 300;
  const target = new THREE.Vector3(0, c.ty, 0);
  camera.position.set(Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch)).multiplyScalar(c.dist).add(target);
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.setViewOffset(W, H, -c.sx, -c.sy, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};

const probe = new THREE.PerspectiveCamera();

export const project = (c: Cam, v: V3) => {
  applyCam(probe, c);
  const p = new THREE.Vector3(...v).project(probe);
  return { x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
};

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;
    return () => pm.dispose();
  }, [gl, scene]);
  applyCam(camera, cam);
  useLayoutEffect(() => applyCam(camera, cam));
  return null;
};

export const SweepLight: React.FC<{ k: number; y: number; z?: number; span?: number }> = ({ k, y, z = 1.6, span = 2.6 }) => {
  if (k <= 0 || k >= 1) return null;
  return <pointLight position={[mix(-span, span, inOut(k)), y, z]} intensity={18 * Math.sin(Math.PI * k)} distance={6} decay={2} color="#FFF6E8" />;
};

export const ExplodedStage: React.FC<{ cam: Cam; children: React.ReactNode; spread?: number }> = ({ cam, children, spread = 0 }) => {
  const contact = radialTex("rgba(30,36,60,0.55)", "rgba(30,36,60,0)");
  return (
    <ThreeCanvas width={W} height={H} dpr={1} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }} shadows camera={{ fov: 24, near: 0.1, far: 300, position: [0, 4, 20] }}>
      <Rig cam={cam} />
      <hemisphereLight args={["#FFFFFF", "#C8C2B8", 0.95]} />
      <directionalLight position={[5, 11, 7]} intensity={2.3} color="#FFF5E8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={9} shadow-camera-bottom={-3} shadow-camera-near={1} shadow-camera-far={40} shadow-bias={-0.0005} shadow-radius={6} />
      <directionalLight position={[-7, 4, 2]} intensity={0.75} color="#DCE6FF" />
      <directionalLight position={[-2, 6, -8]} intensity={1.3} color="#FFFFFF" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <planeGeometry args={[4.4 + spread * 0.8, 3.8 + spread * 0.6]} />
        <meshBasicMaterial map={contact} transparent opacity={0.62 - spread * 0.18} depthWrite={false} />
      </mesh>
      {children}
    </ThreeCanvas>
  );
};

export const Plinth: React.FC<{ w: number; d: number; h: number; dim: number; f: number; color?: string }> = ({ w, d, h, dim, f, color = EX.navy }) => {
  const body = useSkin("gloss", color, dim);
  const foot = useSkin("satin", EX.navyDeep, dim);
  const led = useSkin("glow", "#2FBF8F", dim, { color: "#2FBF8F", amount: 0.9 + 0.5 * Math.sin(f * 0.14) });
  const trim = useSkin("glow", EX.trim, dim, { color: "#7FB2FF", amount: 0.8 });
  const logoMat = useDecal(useBrandTex(), dim);
  return (
    <group>
      <RoundedBox args={[w, h - 0.06, d]} radius={0.08} smoothness={3} position={[0, (h - 0.06) / 2 + 0.06, 0]} material={body} castShadow receiveShadow />
      <RoundedBox args={[w - 0.2, 0.08, d - 0.2]} radius={0.03} smoothness={2} position={[0, 0.04, 0]} material={foot} receiveShadow />
      <mesh position={[0, h * 0.54, d / 2 + 0.004]} material={logoMat}>
        <planeGeometry args={[w * 0.7, w * 0.7 * 0.1953]} />
      </mesh>
      <mesh position={[0, h - 0.035, d / 2 - 0.005]} material={led}>
        <boxGeometry args={[w * 0.3, 0.022, 0.02]} />
      </mesh>
      <mesh position={[0, h + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trim}>
        <ringGeometry args={[0.98, 1.02, 64]} />
      </mesh>
    </group>
  );
};

export const Tray: React.FC<{ w: number; d: number; h: number; tone: Tone; dim: number; floor?: number; rim?: number; children?: React.ReactNode }> = ({ w, d, h, tone, dim, floor = 0.07, rim = 0.08, children }) => {
  const shell = useSkin("gloss", tone.color, dim);
  const bed = useSkin("satin", tone.light, dim);
  const lip = useSkin("satin", tone.deep, dim);
  const icon = useDecal(iconTex(tone.icon, "#FFFFFF", 2.4), dim);
  const wall = h - floor;
  return (
    <group>
      <RoundedBox args={[w, floor, d]} radius={0.03} smoothness={2} position={[0, floor / 2, 0]} material={shell} castShadow receiveShadow />
      <mesh position={[0, floor + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={bed} receiveShadow>
        <planeGeometry args={[w - rim * 2, d - rim * 2]} />
      </mesh>
      <RoundedBox args={[w, wall, rim]} radius={0.03} smoothness={2} position={[0, floor + wall / 2, d / 2 - rim / 2]} material={shell} castShadow receiveShadow />
      <RoundedBox args={[w, wall, rim]} radius={0.03} smoothness={2} position={[0, floor + wall / 2, -d / 2 + rim / 2]} material={shell} castShadow receiveShadow />
      <RoundedBox args={[rim, wall, d - rim * 2 + 0.02]} radius={0.03} smoothness={2} position={[w / 2 - rim / 2, floor + wall / 2, 0]} material={shell} castShadow receiveShadow />
      <RoundedBox args={[rim, wall, d - rim * 2 + 0.02]} radius={0.03} smoothness={2} position={[-w / 2 + rim / 2, floor + wall / 2, 0]} material={shell} castShadow receiveShadow />
      <mesh position={[0, h - 0.004, d / 2 - rim / 2]} material={lip}>
        <boxGeometry args={[w - 0.12, 0.012, rim * 0.5]} />
      </mesh>
      <mesh position={[-w * 0.34, h * 0.5, d / 2 + 0.003]} material={icon}>
        <planeGeometry args={[h * 0.72, h * 0.72]} />
      </mesh>
      <group position={[0, floor, 0]}>{children}</group>
    </group>
  );
};

export const Cap: React.FC<{ w: number; d: number; h: number; dim: number; f: number; color?: string }> = ({ w, d, h, dim, f, color = EX.navy }) => {
  const body = useSkin("gloss", color, dim);
  const trim = useSkin("glow", EX.trim, dim, { color: "#7FB2FF", amount: 0.9 + 0.25 * Math.sin(f * 0.09) });
  const mark = useDecal(iconTex("mail", "#FFFFFF", 1.6), dim, 0.92);
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.07} smoothness={3} position={[0, h / 2, 0]} material={body} castShadow receiveShadow />
      {[
        [0, d / 2 - 0.07, w - 0.24, 0.024],
        [0, -d / 2 + 0.07, w - 0.24, 0.024],
        [w / 2 - 0.07, 0, 0.024, d - 0.24],
        [-w / 2 + 0.07, 0, 0.024, d - 0.24],
      ].map(([x, z, bw, bd], i) => (
        <mesh key={i} position={[x ?? 0, h + 0.004, z ?? 0]} material={trim}>
          <boxGeometry args={[bw ?? 0, 0.008, bd ?? 0]} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mark}>
        <planeGeometry args={[1.0, 1.0]} />
      </mesh>
    </group>
  );
};

export const DomainTiles: React.FC<{ split: number; dim: number; tone?: Tone; n?: number; span?: number; depth?: number; h?: number }> = ({ split, dim, tone = TONES.domains, n = 3, span = 2.1, depth = 1.5, h = 0.13 }) => {
  const top = useSkin("ceramic", "#FFFFFF", dim);
  const side = useSkin("gloss", tone.color, dim);
  const globe = useDecal(iconTex("globe", tone.color, 2), dim);
  const tw = span / n - 0.08;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const c = i - (n - 1) / 2;
        const x = c * mix(tw, span / n + 0.02, split);
        const lift = Math.sin(Math.PI * clamp(split)) * 0.06 * Math.abs(c);
        return (
          <group key={i} position={[x, h / 2 + lift, 0]} rotation={[0, 0, c * 0.05 * Math.sin(Math.PI * clamp(split))]}>
            <RoundedBox args={[tw, h, depth]} radius={0.035} smoothness={2} material={side} castShadow receiveShadow />
            <RoundedBox args={[tw - 0.05, 0.02, depth - 0.05]} radius={0.008} smoothness={2} position={[0, h / 2, 0]} material={top} receiveShadow />
            <mesh position={[0, h / 2 + 0.012, -0.1]} rotation={[-Math.PI / 2, 0, 0]} material={globe}>
              <planeGeometry args={[tw * 0.72, tw * 0.72]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const InboxBlocks: React.FC<{ warm: number[]; dim: number; f: number; face: number; tone?: Tone; flames?: number }> = ({ warm, dim, f, face, tone = TONES.inboxes, flames = 1 }) => {
  const glowTex = radialTex("rgba(255,170,80,0.95)", "rgba(255,150,60,0)");
  const flame = iconTex("flame", tone.color, 2.4);
  return (
    <group>
      {warm.map((k, i) => (
        <InboxBlock key={i} i={i} k={k} dim={dim} f={f} face={face} glowTex={glowTex} flameTex={flame} tone={tone} flames={flames} count={warm.length} />
      ))}
    </group>
  );
};

const InboxBlock: React.FC<{ i: number; k: number; dim: number; f: number; face: number; glowTex: THREE.Texture; flameTex: THREE.Texture; tone: Tone; flames: number; count: number }> = ({ i, k, dim, f, face, glowTex, flameTex, tone, flames, count }) => {
  const cols = count > 2 ? 2 : count;
  const x = ((i % cols) - (cols - 1) / 2) * 1.0;
  const z = count > 2 ? (i < cols ? -0.42 : 0.42) : 0;
  const cold = new THREE.Color("#C9D3E3");
  const warmC = new THREE.Color("#FFE3C2");
  const body = useSkin("glow", `#${cold.clone().lerp(warmC, k).getHexString()}`, dim, { color: tone.color, amount: 0.55 * k * (0.9 + 0.1 * Math.sin(f * 0.21 + i)) });
  const icon = useDecal(iconTex("inbox", k > 0.5 ? tone.deep : "#6B7891", 2), dim);
  const glow = useDecal(glowTex, dim, 0.6 * k);
  const fl = useDecal(flameTex, dim, flames * clamp(k * 1.4 - 0.2));
  const flick = 1 + 0.08 * Math.sin(f * 0.6 + i * 1.7);
  const rise = expoOut(clamp(k * 1.3));
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[0.86, 0.14, 0.66]} radius={0.05} smoothness={2} position={[0, 0.07, 0]} material={body} castShadow receiveShadow />
      <mesh position={[0, 0.142, 0]} rotation={[-Math.PI / 2, 0, 0]} material={icon}>
        <planeGeometry args={[0.46, 0.46]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow}>
        <planeGeometry args={[1.5, 1.2]} />
      </mesh>
      {k > 0.05 && flames > 0 ? (
        <mesh position={[0, 0.2 + 0.24 * rise, 0]} rotation={[0, face, 0]} scale={[0.42 * rise * flick, 0.42 * rise / flick, 1]} material={fl}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ) : null}
    </group>
  );
};

const shieldGeo = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    const w = 0.25;
    s.moveTo(0, 0);
    s.bezierCurveTo(w * 0.7, 0.08, w, 0.24, w, 0.4);
    s.lineTo(w, 0.58);
    s.bezierCurveTo(w * 0.6, 0.6, w * 0.25, 0.64, 0, 0.7);
    s.bezierCurveTo(-w * 0.25, 0.64, -w * 0.6, 0.6, -w, 0.58);
    s.lineTo(-w, 0.4);
    s.bezierCurveTo(-w, 0.24, -w * 0.7, 0.08, 0, 0);
    g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 });
    g.translate(0, 0, -0.03);
    return g;
  };
})();

export const ShieldBadge: React.FC<{ text: string; lock: number; stand: number; dim: number; tone?: Tone; x?: number; z?: number }> = ({ text, lock, stand, dim, tone = TONES.auth, x = 0, z = 0 }) => {
  const body = useSkin("gloss", lock > 0.5 ? tone.color : "#B7BFCC", dim, { color: tone.color, amount: lock > 0.5 ? 0.25 * clamp(2 - lock * 1.6) : 0 });
  const word = useWordTex(text, "#FFFFFF");
  const wordMat = useDecal(word, dim);
  const check = useDecal(iconTex("check", "#FFFFFF", 3.2), dim, clamp(lock * 2 - 1));
  const tilt = -Math.PI / 2 * (1 - stand);
  return (
    <group position={[x, 0.02, z + 0.36 * (1 - stand) - 0.1]} rotation={[tilt, 0, 0]}>
      <mesh geometry={shieldGeo()} material={body} castShadow receiveShadow />
      <mesh position={[0, 0.27, 0.056]} material={wordMat}>
        <planeGeometry args={[0.44, 0.165]} />
      </mesh>
      <mesh position={[0, 0.5, 0.056]} material={check}>
        <planeGeometry args={[0.17, 0.17]} />
      </mesh>
    </group>
  );
};

const arcGeo = (r: number, tube: number, from: number, to: number) => {
  const g = new THREE.TorusGeometry(r, tube, 10, 48, (to - from) * Math.PI);
  g.rotateZ(Math.PI - to * Math.PI);
  return g;
};

export const Dial: React.FC<{ value: number; stand: number; dim: number; r?: number; lean?: number; tone?: Tone }> = ({ value, stand, dim, r = 0.52, lean = 0.5, tone = TONES.limit }) => {
  const face = useSkin("ceramic", "#FFFFFF", dim);
  const rim = useSkin("gloss", tone.color, dim);
  const hub = useSkin("gloss", EX.navy, dim);
  const zones = useMemo(() => [arcGeo(r * 0.78, 0.05, 0, 0.56), arcGeo(r * 0.78, 0.05, 0.58, 0.78), arcGeo(r * 0.78, 0.05, 0.8, 1)], [r]);
  const g = useSkin("glow", "#2FBF8F", dim, { color: "#2FBF8F", amount: 0.35 });
  const y = useSkin("glow", "#F2BE1E", dim, { color: "#F2BE1E", amount: 0.3 });
  const red = useSkin("glow", "#F05468", dim, { color: "#F05468", amount: 0.35 });
  const needle = useSkin("gloss", EX.ink, dim);
  const ang = Math.PI * (1 - value);
  const tilt = -Math.PI / 2 * (1 - stand * (1 - lean));
  return (
    <group position={[0, 0.065, mix(r, -0.1, stand)]} rotation={[tilt, 0, 0]}>
      <group position={[0, r, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={rim} castShadow receiveShadow>
          <cylinderGeometry args={[r, r, 0.09, 56]} />
        </mesh>
        <mesh position={[0, 0, 0.047]} rotation={[Math.PI / 2, 0, 0]} material={face}>
          <cylinderGeometry args={[r * 0.92, r * 0.92, 0.01, 56]} />
        </mesh>
        <group position={[0, -r * 0.12, 0.06]}>
          {zones.map((geo, i) => (
            <mesh key={i} geometry={geo} material={[g, y, red][i]} />
          ))}
          <group rotation={[0, 0, ang]}>
            <mesh position={[r * 0.34, 0, 0.02]} material={needle} castShadow>
              <boxGeometry args={[r * 0.72, 0.05, 0.03]} />
            </mesh>
          </group>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={hub}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 24]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Axis: React.FC<{ from: number; to: number; dim?: number; dash?: number; color?: string; x?: number; z?: number }> = ({ from, to, dim = 0, dash = 0.14, color = "#3B4A72", x = 0, z = 0 }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), []);
  m.color.set(color);
  m.opacity = 0.55 * (1 - dim * 0.6);
  const n = Math.max(0, Math.floor((to - from) / (dash * 2)));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[x, from + dash * (2 * i + 0.5), z]} material={m}>
          <boxGeometry args={[0.018, dash, 0.018]} />
        </mesh>
      ))}
    </group>
  );
};

export const Backdrop: React.FC<{ f: number; floorY?: number }> = ({ f, floorY = 74 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${EX.paper} 0%, #F3F5F9 ${floorY - 16}%, ${EX.paperWarm} ${floorY + 4}%, #EFE9DF 100%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${EX.grid} 2px, transparent 2px), linear-gradient(90deg, ${EX.grid} 2px, transparent 2px)`,
        backgroundSize: "90px 90px",
        backgroundPosition: `${(f * 0.12) % 90}px 0px`,
        WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) ${floorY - 8}%, rgba(0,0,0,0) ${floorY + 6}%)`,
      }}
    />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 36% at ${54 + Math.sin(f * 0.012) * 3}% 46%, rgba(255,255,255,0.85), rgba(255,255,255,0) 72%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 75% at 50% 50%, transparent 58%, rgba(70,84,120,0.16) 100%)" }} />
  </AbsoluteFill>
);

export type CalloutLine = { text: string; at: number; color?: string };

export const calloutHeight = (kicker: number, lines: number, sub: number, size = 74) => 34 + 92 + (kicker ? 14 + kicker * 56 : 0) + lines * size * 1.04 + (sub ? 8 + sub * 58 : 0) + 44;

export const Callout: React.FC<{
  f: number;
  at: number;
  out: number;
  anchor: { x: number; y: number };
  tone: Tone;
  kicker?: string[];
  lines: CalloutLine[];
  sub?: CalloutLine[];
  x?: number;
  w?: number;
  size?: number;
  cy?: number;
  side?: "left" | "right";
}> = ({ f, at, out, anchor, tone, kicker = [], lines, sub = [], x = 64, w = 420, size = 74, cy, side = "left" }) => {
  if (f < at - 1 || f > out + 8) return null;
  const draw = expoOut(clamp((f - at) / 7));
  const card = expoOut(clamp((f - at - 5) / 11));
  const gone = expoIn(clamp((f - out) / 7));
  const h = calloutHeight(kicker.length, lines.length, sub.length, size);
  const centre = cy ?? anchor.y;
  const top = clamp(centre - h / 2, 270, 1640 - h);
  const ex = side === "left" ? x + w : x;
  const ey = top + 34 + 46;
  const len = Math.hypot(ex - anchor.x, ey - anchor.y);
  const ring = 1 + 1.4 * clamp((f - at) / 16);
  const serifLine = (l: CalloutLine, px: number, color: string) => {
    const k = expoOut(clamp((f - l.at) / 9));
    return (
      <div key={l.text} style={{ overflow: "hidden", height: px * 1.22 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: px, lineHeight: 1.22, color: l.color ?? color, whiteSpace: "nowrap", transform: `translateY(${(1 - k) * 105}%)` }}>{l.text}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - gone }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={anchor.x} y1={anchor.y} x2={anchor.x + (ex - anchor.x) * draw} y2={anchor.y + (ey - anchor.y) * draw} stroke={EX.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${len} ${len}`} />
        <circle cx={anchor.x} cy={anchor.y} r={12 * ring} fill="none" stroke={tone.color} strokeWidth={4} opacity={clamp(1.6 - ring * 0.7)} />
        <circle cx={anchor.x} cy={anchor.y} r={13} fill={tone.color} stroke="#FFFFFF" strokeWidth={5} />
        {draw > 0.96 ? <circle cx={ex} cy={ey} r={8} fill={EX.ink} /> : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top,
          width: w,
          borderRadius: 34,
          background: EX.card,
          boxShadow: "0 28px 60px rgba(24,34,70,0.20), 0 4px 10px rgba(24,34,70,0.08)",
          padding: "34px 34px 44px 34px",
          boxSizing: "border-box",
          opacity: card,
          transform: `translateX(${(1 - card) * (side === "left" ? -26 : 26) + gone * (side === "left" ? -20 : 20)}px) scale(${0.94 + 0.06 * card})`,
          transformOrigin: side === "left" ? "100% 20%" : "0% 20%",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: tone.color }} />
        <div style={{ width: 92, height: 92, borderRadius: 46, background: tone.color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 22px ${tone.color}55` }}>
          <Icon name={tone.icon} size={54} color="#FFFFFF" stroke={2.3} />
        </div>
        {kicker.length ? <div style={{ marginTop: 14 }}>{kicker.map((k) => serifLine({ text: k, at: at + 6 }, 46, tone.deep))}</div> : null}
        {lines.map((l) => {
          const k = expoOut(clamp((f - l.at) / 9));
          return (
            <div key={l.text} style={{ overflow: "hidden", height: size * 1.04 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.02em", color: l.color ?? EX.ink, whiteSpace: "nowrap", transform: `translateY(${(1 - k) * 105}%)` }}>{l.text}</div>
            </div>
          );
        })}
        {sub.length ? <div style={{ marginTop: 8 }}>{sub.map((l) => serifLine(l, 48, tone.deep))}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

export type HeadSeg = { text: string; at: number; color?: string };

const Reveal: React.FC<{ f: number; at: number; out: number; size: number; children: React.ReactNode }> = ({ f, at, out, size, children }) => {
  const k = expoOut(clamp((f - at + 1) / 10));
  const x = expoIn(clamp((f - out) / 6));
  if (k <= 0 || x >= 1) return null;
  return (
    <div style={{ overflow: "hidden", paddingBottom: size * 0.1 }}>
      <div style={{ transform: `translateY(${(1 - k) * 105 - x * 110}%)`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

export const Headline: React.FC<{ f: number; out: number; kicker?: HeadSeg; main: HeadSeg[]; sub?: HeadSeg; size?: number; top?: number; align?: "left" | "center" }> = ({ f, out, kicker, main, sub, size = 112, top = 290, align = "center" }) => {
  const first = kicker?.at ?? main[0]?.at ?? 0;
  if (f < first - 2 || f > out + 8) return null;
  const serif = (s: HeadSeg, px: number) => (
    <Reveal f={f} at={s.at} out={out} size={px}>
      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: px, lineHeight: 1.12, color: s.color ?? C.brandOrange }}>{s.text}</span>
    </Reveal>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 64, right: 64, top, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
        {kicker ? serif(kicker, 62) : null}
        {main.map((m) => (
          <Reveal key={m.text} f={f} at={m.at} out={out} size={size}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.025em", color: m.color ?? EX.ink }}>{m.text}</span>
          </Reveal>
        ))}
        {sub ? serif(sub, 66) : null}
      </div>
    </AbsoluteFill>
  );
};

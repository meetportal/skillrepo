import { RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { clamp, expoOut, inOut, mix, pop } from "../../v3/motion";
import { applyCam, camAt, FOOT, H, HOUSE_H, LAYER_H, W, WALL, gapOpen, layerBase, spin } from "./layout";
import { CLOSE_AT, CLUNK_AT, DIAL_AT, LOCK_AT, SPLIT_AT, SWEEP_AT, WARM_AT } from "./timing";

const CamRig = ({ f }: { f: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => applyCam(camera, camAt(f));
  apply();
  useLayoutEffect(apply);
  return null;
};

const radialTexture = (inner: string, outer: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const useLogo = () => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender("logo texture"));
  useLayoutEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 2300;
      c.height = 512;
      c.getContext("2d")!.drawImage(img, 0, 0, 2300, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      setTex(t);
      continueRender(handle);
    };
    img.onerror = () => continueRender(handle);
    img.src = staticFile("logos/mailinfra-logo-white.svg");
  }, [handle]);
  return tex;
};

const anodized = (color: string, rough = 0.34) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.45, roughness: rough, clearcoat: 0.5, clearcoatRoughness: 0.4 });
const satin = (color: string) => new THREE.MeshStandardMaterial({ color, metalness: 0.05, roughness: 0.55 });

const Domains = ({ f }: { f: number }) => {
  const mat = useMemo(() => anodized("#2870BC", 0.3), []);
  const edge = useMemo(() => satin("#E9EEF6"), []);
  const s1 = expoOut(clamp((f - SPLIT_AT[0]!) / 12));
  const s2 = expoOut(clamp((f - SPLIT_AT[1]!) / 12));
  const split = (0.5 * s1 + 0.5 * s2) * (1 - inOut(clamp((f - CLOSE_AT + 6) / 8)));
  const w = FOOT.w / 3 - 0.02;
  return (
    <group>
      {[-1, 0, 1].map((i) => {
        const x = i * (FOOT.w / 3) * (1 + 0.3 * split);
        const y = LAYER_H[0]! / 2 + (i === 0 ? 0.06 : i < 0 ? 0.02 : 0.1) * split;
        return (
          <group key={i} position={[x, y, 0]} rotation={[0, i * 0.05 * split, 0]}>
            <RoundedBox args={[w, LAYER_H[0]!, FOOT.d]} radius={0.04} smoothness={2} material={mat} castShadow receiveShadow />
            <mesh position={[0, LAYER_H[0]! / 2 + 0.003, FOOT.d * 0.32]} rotation={[-Math.PI / 2, 0, 0]} material={edge}>
              <planeGeometry args={[w * 0.6, 0.06]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Inboxes = ({ f, glowTex }: { f: number; glowTex: THREE.Texture }) => {
  const tray = useMemo(() => satin("#F3F0EA"), []);
  const warm = clamp((f - WARM_AT + 4) / 20);
  const mats = useMemo(() => [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: "#F7EFE2", roughness: 0.45, metalness: 0.05, emissive: "#F09C48", emissiveIntensity: 0 })), []);
  const trayH = 0.1;
  return (
    <group>
      <RoundedBox args={[FOOT.w, trayH, FOOT.d]} radius={0.035} smoothness={2} position={[0, trayH / 2, 0]} material={tray} castShadow receiveShadow />
      {[0, 1, 2, 3].map((i) => {
        const x = (i % 2 === 0 ? -1 : 1) * 0.58;
        const z = (i < 2 ? -1 : 1) * 0.42;
        const k = clamp(warm * 1.6 - i * 0.18);
        const m = mats[i]!;
        m.emissiveIntensity = 0.85 * k * (0.9 + 0.1 * Math.sin(f * 0.2 + i));
        return (
          <group key={i} position={[x, trayH + 0.1, z]}>
            <RoundedBox args={[0.78, 0.2, 0.58]} radius={0.05} smoothness={2} material={m} castShadow />
            <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.5, 1.2]} />
              <meshBasicMaterial map={glowTex} transparent opacity={0.55 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Auth = ({ f }: { f: number }) => {
  const plate = useMemo(() => anodized("#3B4150", 0.38), []);
  const rings = useMemo(() => [0, 1, 2].map(() => new THREE.MeshPhysicalMaterial({ color: "#B9C0CC", metalness: 0.7, roughness: 0.3, clearcoat: 0.6, emissive: "#30C898", emissiveIntensity: 0 })), []);
  const pin = useMemo(() => anodized("#E9EEF6", 0.3), []);
  const plateH = 0.1;
  return (
    <group>
      <RoundedBox args={[FOOT.w, plateH, FOOT.d]} radius={0.035} smoothness={2} position={[0, plateH / 2, 0]} material={plate} castShadow receiveShadow />
      {[-1, 0, 1].map((i, n) => {
        const at = LOCK_AT[n]!;
        const lock = clamp((f - at) / 3);
        const p = pop(f - at);
        const wob = (1 - lock) * 0.5;
        const m = rings[n]!;
        m.color.set(lock > 0.5 ? "#30C898" : "#B9C0CC");
        m.emissiveIntensity = 0.35 * lock + 0.6 * Math.max(0, 1 - Math.abs(f - at - 3) / 8) * (f >= at ? 1 : 0);
        const hover = (1 - lock) * (0.12 + 0.03 * Math.sin(f * 0.3 + n));
        return (
          <group key={i} position={[i * 0.74, plateH + 0.05 + hover, 0]}>
            <mesh rotation={[Math.PI / 2 + Math.sin(f * 0.25 + n) * wob, Math.cos(f * 0.2 + n) * wob * 0.6, f * 0.08 * (1 - lock)]} scale={1 + 0.12 * (p - 1) * (f >= at ? 1 : 0)} material={m} castShadow>
              <torusGeometry args={[0.27, 0.05, 12, 40]} />
            </mesh>
            {f >= at - 6 ? (
              <mesh position={[0, 0.35 * (1 - expoOut(clamp((f - at + 2) / 5))), 0]} scale={clamp((f - at + 6) / 3)} material={pin} castShadow>
                <cylinderGeometry args={[0.07, 0.07, 0.12, 16]} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

const zoneArc = (from: number, to: number) => {
  const g = new THREE.TorusGeometry(0.4, 0.035, 8, 32, (to - from) * Math.PI);
  g.rotateZ(Math.PI - to * Math.PI);
  return g;
};

const Limiter = ({ f }: { f: number }) => {
  const plate = useMemo(() => satin("#F3F0EA"), []);
  const face = useMemo(() => anodized("#1E2436", 0.4), []);
  const zones = useMemo(() => [zoneArc(0, 0.58), zoneArc(0.6, 0.78), zoneArc(0.8, 1)], []);
  const zoneMats = useMemo(() => ["#30C898", "#F4C424", "#F05468"].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4 })), []);
  const needle = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFFFFF", emissive: "#FFFFFF", emissiveIntensity: 0.2, roughness: 0.3 }), []);
  const k = clamp((f - DIAL_AT) / 16);
  const c = 1.5;
  const e = k === 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
  const value = mix(0.94 + Math.sin(f * 1.3) * 0.02, 0.3, e) + Math.sin(f * 0.11) * 0.008 * e;
  const ang = Math.PI * (1 - value);
  const plateH = 0.1;
  return (
    <group>
      <RoundedBox args={[FOOT.w, plateH, FOOT.d]} radius={0.035} smoothness={2} position={[0, plateH / 2, 0]} material={plate} castShadow receiveShadow />
      <group position={[0.15, plateH, 0.12]}>
        <mesh position={[0, 0.03, 0]} material={face} castShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 40]} />
        </mesh>
        <group position={[0, 0.065, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          {zones.map((g, i) => (
            <mesh key={i} geometry={g} material={zoneMats[i]} />
          ))}
          <group rotation={[0, 0, ang]}>
            <mesh position={[0.2, 0, 0.03]} material={needle}>
              <boxGeometry args={[0.42, 0.045, 0.03]} />
            </mesh>
          </group>
        </group>
      </group>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-0.85, plateH + 0.012, -0.5 + i * 0.25]} material={zoneMats[i < 3 ? 0 : i < 4 ? 1 : 2]}>
          <boxGeometry args={[0.32, 0.02, 0.12]} />
        </mesh>
      ))}
    </group>
  );
};

const OUTER = { w: FOOT.w + WALL * 2, d: FOOT.d + WALL * 2 };

const Housing = () => {
  const mat = useMemo(() => anodized("#26304C", 0.36), []);
  const trim = useMemo(() => new THREE.MeshBasicMaterial({ color: "#8FB6FF" }), []);
  return (
    <group>
      <RoundedBox args={[OUTER.w, WALL, OUTER.d]} radius={0.03} smoothness={2} position={[0, WALL / 2, 0]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[OUTER.w, HOUSE_H, WALL]} radius={0.03} smoothness={2} position={[0, HOUSE_H / 2, OUTER.d / 2 - WALL / 2]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[OUTER.w, HOUSE_H, WALL]} radius={0.03} smoothness={2} position={[0, HOUSE_H / 2, -OUTER.d / 2 + WALL / 2]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[WALL, HOUSE_H, OUTER.d]} radius={0.03} smoothness={2} position={[OUTER.w / 2 - WALL / 2, HOUSE_H / 2, 0]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[WALL, HOUSE_H, OUTER.d]} radius={0.03} smoothness={2} position={[-OUTER.w / 2 + WALL / 2, HOUSE_H / 2, 0]} material={mat} castShadow receiveShadow />
      <mesh position={[0, HOUSE_H * 0.35, OUTER.d / 2 + 0.003]} material={trim}>
        <boxGeometry args={[OUTER.w * 0.86, 0.018, 0.006]} />
      </mesh>
    </group>
  );
};

const Lid = ({ f, logo }: { f: number; logo: THREE.Texture | null }) => {
  const mat = useMemo(() => anodized("#1B2A55", 0.3), []);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ color: "#30C898" }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: "#B9D4FF", emissive: "#7FB2FF", emissiveIntensity: 1.1, roughness: 0.3 }), []);
  const h = LAYER_H[4]!;
  const pulse = 0.6 + 0.4 * Math.sin(f * 0.15);
  led.color.setRGB(0.19 * pulse + 0.1, 0.78 * pulse + 0.1, 0.6 * pulse + 0.1);
  edge.emissiveIntensity = 0.9 + 0.3 * Math.sin(f * 0.08);
  const lw = OUTER.w + 0.04;
  const ld = OUTER.d + 0.04;
  return (
    <group>
      <RoundedBox args={[lw, h, ld]} radius={0.07} smoothness={3} position={[0, h / 2, 0]} material={mat} castShadow receiveShadow />
      {[
        [0, ld / 2 - 0.05, lw - 0.2, 0.022],
        [0, -ld / 2 + 0.05, lw - 0.2, 0.022],
      ].map(([x, z, w, d], i) => (
        <mesh key={`e${i}`} position={[x!, h + 0.006, z!]} material={edge}>
          <boxGeometry args={[w!, 0.01, d!]} />
        </mesh>
      ))}
      {[
        [lw / 2 - 0.05, 0, 0.022, ld - 0.2],
        [-lw / 2 + 0.05, 0, 0.022, ld - 0.2],
      ].map(([x, z, w, d], i) => (
        <mesh key={`s${i}`} position={[x!, h + 0.006, z!]} material={edge}>
          <boxGeometry args={[w!, 0.01, d!]} />
        </mesh>
      ))}
      {logo ? (
        <mesh position={[0, h + 0.008, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.06, 0.459]} />
          <meshBasicMaterial map={logo} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      <mesh position={[0, h * 0.5, ld / 2 + 0.004]} material={led}>
        <boxGeometry args={[0.9, 0.025, 0.01]} />
      </mesh>
    </group>
  );
};

const Stack = ({ f, logo, glowTex }: { f: number; logo: THREE.Texture | null; glowTex: THREE.Texture }) => {
  const clunk = f >= CLUNK_AT && f < CLUNK_AT + 12 ? Math.sin((f - CLUNK_AT) * 1.9) * 0.05 * (1 - (f - CLUNK_AT) / 12) : 0;
  return (
    <group rotation={[0, spin(f), 0]} position={[0, clunk, 0]}>
      <Housing />
      <group position={[0, layerBase(f, 0), 0]}>
        <Domains f={f} />
      </group>
      <group position={[0, layerBase(f, 1), 0]}>
        <Inboxes f={f} glowTex={glowTex} />
      </group>
      <group position={[0, layerBase(f, 2), 0]}>
        <Auth f={f} />
      </group>
      <group position={[0, layerBase(f, 3), 0]} rotation={[0, gapOpen(f, 3) * 0.04, 0]}>
        <Limiter f={f} />
      </group>
      <group position={[0, layerBase(f, 4), 0]} rotation={[gapOpen(f, 4) * 0.03, 0, 0]}>
        <Lid f={f} logo={logo} />
      </group>
    </group>
  );
};

const Floor = ({ shadowTex }: { shadowTex: THREE.Texture }) => {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[4.6, 3.6]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </group>
  );
};

const SweepLight = ({ f }: { f: number }) => {
  const k = f < 30 ? clamp((f + 14) / 34) : clamp((f - SWEEP_AT) / 24);
  if (k <= 0 || k >= 1) return null;
  const a = spin(f);
  const x = mix(-2.2, 2.2, inOut(k));
  return <pointLight position={[x * Math.cos(a), HOUSE_H + 0.9, 1.3 - x * Math.sin(a) * 0.2]} intensity={14 * Math.sin(Math.PI * k)} distance={5} decay={2} color="#FFF6E8" />;
};

export const Studio = ({ f }: { f: number }) => {
  const logo = useLogo();
  const glowTex = useMemo(() => radialTexture("rgba(255,180,100,0.9)", "rgba(255,160,80,0)"), []);
  const shadowTex = useMemo(() => radialTexture("rgba(40,34,28,0.5)", "rgba(40,34,28,0)"), []);
  return (
    <ThreeCanvas width={W} height={H} dpr={1} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} shadows camera={{ fov: 26, near: 0.1, far: 200, position: [0, 4, 12] }}>
      <CamRig f={f} />
      <hemisphereLight args={["#FFF8EE", "#BDB5A8", 1.1]} />
      <directionalLight position={[4.5, 9, 5]} intensity={2.4} color="#FFF4E6" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={6} shadow-camera-bottom={-3} shadow-camera-near={1} shadow-camera-far={30} shadow-bias={-0.0006} shadow-radius={4} />
      <directionalLight position={[-6, 3, -1]} intensity={0.7} color="#DDE6FF" />
      <directionalLight position={[-1, 5, -7]} intensity={1.2} color="#FFFFFF" />
      <SweepLight f={f} />
      <Floor shadowTex={shadowTex} />
      <Stack f={f} logo={logo} glowTex={glowTex} />
    </ThreeCanvas>
  );
};

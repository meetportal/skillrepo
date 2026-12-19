import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useVideoConfig } from "remotion";
import { clamp, expoOut, hexMix, inOut, pop, ramp, snap } from "../../v3/motion";
import { Bush, Cloud, EnvelopeMesh, Puff, Tree, clay, rand, rbox, squash } from "./clay";
import { P } from "./palette";
import { Character, Dial, FlyingEnvelope, Gate, Heater, HeatWaves, House, Island, Lock, Table } from "./set";
import { S, t, END_AT } from "./timing";

type V3 = [number, number, number];
type Key = { f: number; pos: V3; tgt: V3; fov?: number; shift: number; ease?: (x: number) => number };

const KEYS: Key[] = [
  { f: 0, pos: [5.4, 4.1, 8.0], tgt: [0, 0.95, 0], fov: 34, shift: 150 },
  { f: S.room - 10, pos: [4.4, 3.4, 7.6], tgt: [0, 0.95, 0.2], shift: 150 },
  { f: S.room + 26, pos: [1.6, 1.75, 6.6], tgt: [0, 1.05, 0.1], shift: 170 },
  { f: S.crack, pos: [1.3, 1.65, 6.0], tgt: [0, 1.05, 0.1], shift: 170 },
  { f: S.crack + 14, pos: [1.6, 2.1, 6.8], tgt: [0, 1.1, 0.1], shift: 170, ease: expoOut },
  { f: S.rooms - 2, pos: [2.0, 2.5, 7.6], tgt: [0, 1.0, 0.1], shift: 170 },
  { f: S.rooms + 34, pos: [-3.0, 3.2, 8.8], tgt: [-0.8, 0.75, -0.45], shift: 230 },
  { f: S.warm - 4, pos: [-2.6, 3.0, 8.2], tgt: [-0.7, 0.72, -0.45], shift: 230 },
  { f: S.warm + 22, pos: [0.3, 1.6, 4.8], tgt: [0.05, 0.6, -0.55], shift: 300 },
  { f: S.auth - 1, pos: [0.16, 1.55, 4.4], tgt: [0.05, 0.6, -0.55], shift: 300 },
  { f: S.auth, pos: [-0.75, 3.1, 12.4], tgt: [0, 0.95, 1.85], fov: 40, shift: 150, ease: () => 1 },
  { f: S.limit - 4, pos: [-0.3, 3.0, 11.9], tgt: [0, 0.9, 1.85], shift: 160 },
  { f: S.limit + 30, pos: [3.6, 3.3, 12.6], tgt: [0.3, 0.85, 1.9], shift: 170 },
  { f: S.wide - 2, pos: [3.4, 3.5, 12.8], tgt: [0.3, 0.85, 1.9], shift: 170 },
  { f: S.wide + 40, pos: [-2.2, 7.6, 13.6], tgt: [0.5, 0.6, 0.6], shift: 190 },
  { f: END_AT - 16, pos: [-2.8, 8.0, 14.2], tgt: [0.5, 1.4, 0.4], fov: 40, shift: 190 },
  { f: END_AT + 14, pos: [-3.8, 8.8, 13.8], tgt: [0, 9.5, -6], fov: 40, shift: 0, ease: (x) => x * x * x },
];

const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (f: number) => {
  const last = KEYS[KEYS.length - 1] as Key;
  let a = KEYS[0] as Key;
  let b = last;
  for (let i = 0; i < KEYS.length - 1; i++) {
    const k0 = KEYS[i] as Key;
    const k1 = KEYS[i + 1] as Key;
    if (f >= k0.f && f < k1.f) {
      a = k0;
      b = k1;
      break;
    }
    if (f >= last.f) {
      a = last;
      b = last;
    }
  }
  const u = a === b ? 1 : (b.ease ?? inOut)(clamp((f - a.f) / (b.f - a.f)));
  const fovA = a.fov ?? 34;
  const fovB = b.fov ?? fovA;
  return { pos: lerp3(a.pos, b.pos, u), tgt: lerp3(a.tgt, b.tgt, u), fov: fovA + (fovB - fovA) * u, shift: a.shift + (b.shift - a.shift) * u };
};

const fovOf = (f: number) => {
  let fov = 34;
  for (const k of KEYS) if (k.fov !== undefined && k.f <= f) fov = k.fov;
  return fov;
};

export const FALL_AT = t(18) + 4;
export const IMPACT = FALL_AT + 10;

export const fallOf = (f: number) => {
  const x = clamp((f - FALL_AT) / 16);
  if (x < 0.6) return (x / 0.6) * (x / 0.6);
  const u = (x - 0.6) / 0.4;
  return 1 - 0.14 * Math.sin(Math.PI * u) * (1 - u);
};

const shakeAt = (f: number) => {
  const small = Math.exp(-Math.max(0, f - t(18)) / 5) * (f >= t(18) - 1 && f < IMPACT ? 1 : 0) * 0.03;
  const k = f - IMPACT;
  const jolt = k >= 0 && k < 8 ? (k < 2 ? 0.14 : 0.14 * Math.exp(-(k - 2) / 1.5)) : 0;
  const a = small + jolt;
  return [Math.sin(f * 2.1) * a, Math.cos(f * 2.7) * a * 0.8];
};

const Cam = ({ f }: { f: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  const apply = () => {
    const c = camAt(f);
    const [sx, sy] = shakeAt(f);
    const orbit = Math.sin(f * 0.012) * 0.25;
    camera.fov = f >= END_AT - 16 ? c.fov : fovOf(f);
    camera.aspect = width / height;
    camera.near = 0.1;
    camera.far = 200;
    camera.position.set(c.pos[0] + orbit + (sx ?? 0), c.pos[1] + (sy ?? 0), c.pos[2]);
    camera.lookAt(c.tgt[0], c.tgt[1], c.tgt[2]);
    camera.setViewOffset(width, height, 0, -c.shift, width, height);
    camera.updateProjectionMatrix();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

const ShadowAll = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.Material;
      const solid = !mat.transparent && !o.userData.noShadow;
      let noCast = false;
      for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.userData.noCast) noCast = true;
      m.castShadow = solid && !noCast;
      m.receiveShadow = solid;
    });
  });
  return null;
};

const Sky = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color(P.skyTop) }, horizon: { value: new THREE.Color(P.horizon) } },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 top; uniform vec3 horizon; varying vec3 vDir; void main(){ float k = smoothstep(-0.05, 0.6, vDir.y); gl_FragColor = vec4(mix(horizon, top, k), 1.0); \n#include <colorspace_fragment>\n }",
      }),
    [],
  );
  return (
    <mesh material={mat} userData={{ noShadow: true }} renderOrder={-1}>
      <sphereGeometry args={[90, 32, 16]} />
    </mesh>
  );
};

const Lights = () => (
  <>
    <hemisphereLight args={["#E4EEFF", "#E8C6A2", 1.25]} />
    <directionalLight
      position={[5.5, 10, 7]}
      intensity={2.5}
      color="#FFE6C8"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
    />
    <directionalLight position={[-7, 4, 3]} intensity={0.55} color="#CFE0FF" />
    <directionalLight position={[0, 3, -8]} intensity={0.7} color="#FFF2E2" />
  </>
);

type Env = { at: number; from: V3; to: V3; lift: number; dur: number; seal: string };

const pileSlots = (() => {
  const rnd = rand(5);
  const out: { pos: V3; rot: V3 }[] = [];
  for (let i = 0; i < 34; i++) {
    const layer = Math.floor(i / 9);
    out.push({
      pos: [-0.62 + rnd() * 1.24, 0.2 + layer * 0.13 + rnd() * 0.06, -0.5 + rnd() * 1.05 + (layer > 2 ? 0.2 : 0)],
      rot: [-0.55 + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.7],
    });
  }
  return out;
})();

const arrivals = (() => {
  const rnd = rand(9);
  const list: number[] = [];
  let f = -14;
  for (let i = 0; i < pileSlots.length; i++) {
    list.push(Math.round(f));
    f += Math.max(2.4, 9 - i * 0.28) + rnd() * 2;
  }
  return list;
})();

const LAUNCH: Env[] = (() => {
  const rnd = rand(21);
  const out: Env[] = [];
  const dests: V3[] = [
    [-9, 1.6, -2],
    [9, 1.8, -3],
    [-9, 2.0, 3],
    [9, 1.6, 3],
    [-8, 1.4, -6],
    [8, 1.6, -6],
    [-9, 2.2, 0],
    [9, 2.0, 0],
    [1.5, 1.8, -10],
    [-7, 1.6, 7],
  ];
  for (let i = 0; i < 10; i++) {
    out.push({ at: t(38) + 2 + i * 10, from: [0, 0.26, 1.6], to: dests[i] as V3, lift: 0.4 + rnd() * 0.5, dur: 64, seal: i % 2 ? P.success : P.seal });
  }
  return out;
})();

const ROOMS = [
  { x: -1.62, roof: P.roofBlue, sign: "getbrand.co", at: t(21) - 1 },
  { x: 0, roof: P.roofMint, sign: "trybrand.co", at: t(23) - 2 },
  { x: 1.62, roof: P.roofButter, sign: "brandhq.co", at: t(24) + 1 },
];

const WARM_AT = [t(28) - 4, t(29) - 6, t(29) + 4];

export const World = ({ f: raw }: { f: number }) => {
  const f = Math.floor(raw / 2) * 2;
  const crack = snap(f - t(18) + 2);
  const sinkU = ramp(f, S.rooms + 2, S.rooms + 20, (x) => x * x);
  const fall = fallOf(raw);
  const oldVisible = sinkU < 0.999;
  const houseHeat = clamp((f - 60) / 110);
  const signBoard = hexMix(P.wall, "#F7C3B8", houseHeat * 0.6 + crack * 0.4);
  const lockWords = [t(32), t(33), t(34)];
  const gateOpen = ramp(f, t(38) - 6, t(38) + 16, inOut);
  const dialIn = pop(f - (S.limit - 6));
  const dialValue = 0.12 + 0.76 * snap(f - t(38) + 4) * clamp((f - t(38) + 4) / 1);
  return (
    <group>
      <Sky />
      <fog attach="fog" args={[P.horizon, 20, 52]} />
      <Lights />
      <pointLight position={[0.05, 1.0, 0.7]} intensity={clamp((raw - S.warm) / 12) * (1 - clamp((raw - S.auth) / 4)) * 3.2} distance={4} decay={1.6} color="#FFF4E8" />
      <pointLight position={[0.42, 0.55, -0.45]} intensity={clamp((raw - (WARM_AT[1] ?? 0)) / 16) * (1 - clamp((raw - S.auth) / 4)) * 2.4} distance={2.2} decay={1.4} color="#FF9A50" />
      <Table />
      <Island />
      {[
        [-2.5, 0, -1.3, 1.1],
        [-2.2, 0, 1.1, 0.8],
        [2.55, 0, -1.0, 1.0],
        [2.3, 0, 0.9, 0.75],
        [-1.0, 0, -2.6, 0.9],
        [1.2, 0, -2.6, 1.15],
      ].map(([x, y, z, s], i) => (
        <Tree key={i} position={[x ?? 0, y ?? 0, z ?? 0]} s={s} tone={i % 2 ? P.grassDark : "#93D3B2"} />
      ))}
      {[
        [-1.7, 0, 2.3],
        [1.9, 0, 2.6],
        [-2.7, 0, 0.1],
        [2.8, 0, 0.0],
        [-0.6, 0, 2.7],
        [-1.15, 0, 1.3],
        [1.2, 0, 1.25],
        [0.35, 0, 1.45],
      ].map(([x, y, z], i) => (
        <Bush key={i} position={[x ?? 0, y ?? 0, z ?? 0]} s={1 + (i % 3) * 0.2} />
      ))}
      {[
        [-5.5, 4.2, -4, 1.4],
        [5.8, 5.0, -5, 1.7],
        [-6.5, 6.4, 3, 1.2],
        [6.6, 5.8, 3.5, 1.3],
        [0.5, 7.6, -7, 1.9],
        [-2.8, 9.5, -3.5, 1.5],
        [3.4, 10.5, -5.5, 1.8],
      ].map(([x, y, z, s], i) => (
        <group key={i} position={[x ?? 0, (y ?? 0) + Math.sin(raw * 0.03 + i) * 0.08, z ?? 0]}>
          <Cloud position={[0, 0, 0]} s={s} />
        </group>
      ))}
      {oldVisible ? (
        <group position={[0, -sinkU * 1.8, 0.1]} scale={[1 + crack * 0.04 * (1 - fall), 1 - crack * 0.05 * (1 - fall), 1]}>
          <House w={1.9} d={1.7} h={1.25} roof={hexMix(P.roofOrange, "#D9654F", houseHeat * 0.5 + crack * 0.5)} crack={crack} fall={fall} sign="yourbrand.com" signBoard={signBoard} signInk={crack > 0.5 ? "#B0283C" : P.ink} signSize={0.17} />
          {pileSlots.map((s, i) => {
            const at = arrivals[i] ?? 0;
            const life = (f - at) / 16;
            if (life < 0) return null;
            if (life < 1) {
              const from: V3 = [s.pos[0] * 0.4 + (i % 2 ? 1.4 : -1.2), 2.3, 2.2];
              return <FlyingEnvelope key={i} from={from} to={s.pos} life={life} lift={0.35} />;
            }
            const land = f - at - 16;
            const [sx, sy, sz] = squash(land, 1);
            return (
              <group key={i} position={s.pos} rotation={s.rot} scale={[sx, sz, sy]}>
                <EnvelopeMesh />
              </group>
            );
          })}
        </group>
      ) : null}
      {[0, 1, 2, 3, 4].map((k) => (
        <Puff key={`s${k}`} position={[-0.9 + k * 0.45, 1.66, 0.1 + (k % 2) * 0.2]} life={(f - t(18) - k * 3) / 28} rise={0.12} grow={0.2} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Puff key={`d${k}`} position={[Math.cos(k) * 1.3, 0.1, 0.1 + Math.sin(k) * 1.1]} life={(f - S.rooms - 4 - k * 2) / 34} color="#E6D2BC" />
      ))}
      {[
        [-2.0, 0.08, 0.2],
        [2.0, 0.08, 0.1],
        [0, 0.08, -1.75],
        [-0.6, 0.08, 1.95],
        [0.7, 0.08, 1.95],
        [-1.6, 0.08, -1.2],
        [1.6, 0.08, -1.2],
      ].map((pos, k) => (
        <Puff key={`i${k}`} position={pos as V3} life={(f - IMPACT - (k % 3)) / 24} color="#E2CDB4" rise={0.45} grow={0.42} />
      ))}
      {ROOMS.map((r, i) => {
        const local = f - r.at;
        if (local < 0) return null;
        const [sx, sy, sz] = squash(local, Math.min(1.15, pop(local)));
        const warm = clamp((f - (WARM_AT[i] ?? 0)) / 18);
        const blink = Math.abs(((f + i * 37) % 70) - 3) < 3 ? 1 : 0;
        return (
          <group key={i} position={[r.x, 0, -0.55]}>
            <group scale={[sx, Math.max(0.001, sy), sz]}>
              <House w={1.42} d={1.3} h={0.98} roof={r.roof} sign={r.sign} signSize={0.17} signTop />
              <group position={[-0.2, 0.12, 0.05]} scale={squash(f - (WARM_AT[i] ?? 0) - 14, 1)}>
                <Character tint={hexMix(P.cold, P.warm, warm)} blink={blink} happy={warm} />
              </group>
              <group position={[0.36, 0.12, -0.2]}>
                <Heater glow={warm} />
                <HeatWaves f={raw} at={WARM_AT[i] ?? 0} on={warm} />
              </group>
            </group>
            {[0, 1, 2].map((k) => (
              <Puff key={k} position={[Math.cos(k * 2.1) * 0.7, 0.05, Math.sin(k * 2.1) * 0.6]} life={(local - k * 2) / 26} color="#E6D2BC" />
            ))}
          </group>
        );
      })}
      {f >= S.auth - 2 ? (
      <group position={[0, 0, 1.85]}>
        <Gate open={gateOpen} />
        {["SPF", "DKIM", "DMARC"].map((label, i) => {
          const at = lockWords[i] ?? 0;
          const closed = snap(f - at + 2);
          const tint = hexMix(P.lock, P.success, clamp((f - at - 4) / 6));
          const hang = Math.sin(raw * 0.09 + i) * 0.04 + (f >= at - 2 ? Math.exp(-(f - at + 2) / 8) * Math.sin((f - at + 2) * 0.9) * 0.18 : 0);
          return (
            <group key={label} position={[-0.72 + i * 0.72, 1.05, 0.2]} rotation-z={hang}>
              <Lock closed={closed} tint={tint} label={label} />
            </group>
          );
        })}
      </group>
      ) : null}
      {f >= S.auth - 2
        ? [2.2, 2.5, 2.8].map((z, i) => <mesh key={z} geometry={rbox(0.5, 0.06, 0.24, 0.03)} position={[(i - 1) * 0.08, 0.06, z]} material={clay(P.stone)} />)
        : null}
      {f >= S.limit - 6 ? (
        <group position={[1.75, 0, 2.15]} scale={Math.max(0.001, dialIn)} rotation-y={-0.35}>
          <Dial value={dialValue} />
        </group>
      ) : null}
      {LAUNCH.map((e, i) => {
        const local = f - e.at;
        if (local < 0 || local > e.dur) return null;
        const slide = clamp(local / 16);
        if (slide < 1) {
          const z = 1.6 + expoOut(slide) * 1.2;
          return (
            <group key={i} position={[0, 0.26 + Math.abs(Math.sin(slide * Math.PI * 2)) * 0.05, z]} rotation-x={-0.2}>
              <EnvelopeMesh seal={e.seal} />
            </group>
          );
        }
        return <FlyingEnvelope key={i} from={[0, 0.26, 2.8]} to={e.to} life={(local - 16) / (e.dur - 16)} lift={e.lift} seal={e.seal} />;
      })}
    </group>
  );
};

export const ClayCanvas = ({ f }: { f: number }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} dpr={1} gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0 }} shadows="soft">
      <Cam f={f} />
      <ShadowAll />
      <World f={f} />
    </ThreeCanvas>
  );
};

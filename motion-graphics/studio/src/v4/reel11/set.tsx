import * as THREE from "three";
import { useMemo } from "react";
import { Label } from "../../v2/label";
import { clamp } from "../../v3/motion";
import { EnvelopeMesh, clay, cyl, lathe, rbox, sphere, torus, triPrism, useClay } from "./clay";
import { P } from "./palette";

export const ISLAND_R = 3.1;

export const Island = () => {
  const r = ISLAND_R;
  const soil = lathe("soil", [
    [0, -0.95],
    [r - 0.5, -0.92],
    [r - 0.12, -0.7],
    [r + 0.02, -0.35],
    [r - 0.02, -0.08],
    [r - 0.12, 0],
    [0, 0],
  ]);
  const grass = lathe("grass", [
    [0, 0.02],
    [r - 0.14, 0.02],
    [r - 0.04, -0.03],
    [r - 0.02, -0.12],
    [r - 0.08, -0.18],
    [r - 0.18, -0.13],
    [r - 0.22, 0.0],
    [r - 0.28, 0.06],
    [0, 0.06],
  ]);
  return (
    <group>
      <mesh geometry={soil} material={clay(P.soil)} />
      <mesh geometry={grass} material={clay(P.grass)} />
    </group>
  );
};

export const Table = () => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(P.table), roughness: 0.95 }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.95, 0]} receiveShadow material={m}>
      <planeGeometry args={[120, 120]} />
    </mesh>
  );
};

export const Sign = ({ text, board = P.wall, ink = P.ink, w = 1.3, position, size = 0.15 }: { text: string; board?: string; ink?: string; w?: number; position: [number, number, number]; size?: number }) => {
  const m = useClay(board);
  return (
    <group position={position}>
      <mesh geometry={rbox(w, 0.3, 0.08, 0.05)} material={m} />
      <Label text={text} size={size} color={ink} weight={800} position={[0, 0, 0.05]} />
    </group>
  );
};

export type HouseProps = {
  w: number;
  d: number;
  h: number;
  wall?: string;
  roof: string;
  crack?: number;
  fall?: number;
  sign?: string;
  signBoard?: string;
  signInk?: string;
  signSize?: number;
  signTop?: boolean;
};

export const House = ({ w, d, h, wall = P.wall, roof, crack = 0, fall = 0, sign, signBoard, signInk, signSize, signTop }: HouseProps) => {
  const t = 0.12;
  const a = 0.62;
  const slabDepth = d / 2 / Math.cos(a) + 0.16;
  const ridge = h + (d / 2) * Math.tan(a);
  const roofMat = useClay(roof);
  const split = crack * 0.22 + fall * 0.35;
  const tilt = crack * 0.28 + fall * 0.5;
  const topple = fall * (Math.PI / 2) * 0.96;
  const roofDrop = fall * (ridge - 0.35);
  return (
    <group>
      <mesh geometry={rbox(w + 0.06, 0.12, d + 0.06, 0.04)} material={clay(P.stone)} position={[0, 0.06, 0]} />
      <group position={[0, 0.1, -d / 2]} rotation-x={-topple}>
        <mesh geometry={rbox(w, h, t, 0.05)} material={clay(wall)} position={[0, h / 2, t / 2]} />
      </group>
      <group position={[-w / 2, 0.1, 0]} rotation-z={topple}>
        <mesh geometry={rbox(t, h, d, 0.05)} material={clay(P.wallShade)} position={[t / 2, h / 2, 0]} />
        <mesh geometry={triPrism(d, ridge - h, t)} material={clay(wall)} position={[t / 2, h, 0]} rotation-y={Math.PI / 2} />
      </group>
      <group position={[w / 2, 0.1, 0]} rotation-z={-topple}>
        <mesh geometry={rbox(t, h, d, 0.05)} material={clay(wall)} position={[-t / 2, h / 2, 0]} />
        <mesh geometry={triPrism(d, ridge - h, t)} material={clay(wall)} position={[-t / 2, h, 0]} rotation-y={Math.PI / 2} />
      </group>
      <group position={[0, 0.1, d / 2]} rotation-x={topple * 0.92}>
        <mesh geometry={rbox(0.24, h, t, 0.05)} material={clay(wall)} position={[-w / 2 + 0.12, h / 2, -t / 2]} />
        <mesh geometry={rbox(0.24, h, t, 0.05)} material={clay(wall)} position={[w / 2 - 0.12, h / 2, -t / 2]} />
        <mesh geometry={rbox(w, 0.2, t, 0.05)} material={clay(wall)} position={[0, h - 0.1, -t / 2]} />
        {sign && !signTop ? <Sign text={sign} board={signBoard} ink={signInk} w={Math.min(w + 0.1, 2.2)} size={signSize ?? 0.16} position={[0, h - 0.2, 0.04]} /> : null}
      </group>
      <group position={[0, ridge + 0.1 - roofDrop, 0]}>
        {sign && signTop ? (
          <group position={[0, 0.3, 0.06]}>
            <mesh geometry={rbox(0.07, 0.24, 0.07, 0.03)} material={clay(P.trunk)} position={[-w * 0.3, -0.18, -0.06]} />
            <mesh geometry={rbox(0.07, 0.24, 0.07, 0.03)} material={clay(P.trunk)} position={[w * 0.3, -0.18, -0.06]} />
            <Sign text={sign} board={signBoard} ink={signInk} w={Math.min(w + 0.1, 2.2)} size={signSize ?? 0.16} position={[0, 0, 0]} />
          </group>
        ) : null}
        <group position={[0, -split * 0.3, split]} rotation-x={tilt}>
          <mesh geometry={rbox(w + 0.28, 0.11, slabDepth, 0.05)} material={roofMat} position={[0, -Math.sin(a) * slabDepth / 2 + 0.02, Math.cos(a) * slabDepth / 2 - 0.03]} rotation-x={a} />
        </group>
        <group position={[0, -split * 0.3, -split]} rotation-x={-tilt}>
          <mesh geometry={rbox(w + 0.28, 0.11, slabDepth, 0.05)} material={roofMat} position={[0, -Math.sin(a) * slabDepth / 2 + 0.02, -Math.cos(a) * slabDepth / 2 + 0.03]} rotation-x={-a} />
        </group>
      </group>
      {crack > 0.01 && fall < 0.05 ? (
        <group position={[w * 0.12, h * 0.55 + 0.1, -d / 2 + t + 0.005]}>
          {[
            [0, 0.3, 0.2],
            [0.06, 0.12, -0.5],
            [-0.02, -0.08, 0.6],
            [0.05, -0.26, -0.3],
          ].map(([x, y, r], i) => (
            <mesh key={i} geometry={rbox(0.05, 0.24 * clamp(crack * 1.6 - i * 0.18), 0.02, 0.01)} material={clay("#3A2A26", 0.9)} position={[x ?? 0, y ?? 0, 0]} rotation-z={r ?? 0} />
          ))}
        </group>
      ) : null}
    </group>
  );
};

export const Character = ({ tint, blink = 0, happy = 0 }: { tint: string; blink?: number; happy?: number }) => {
  const body = useClay(tint);
  return (
    <group>
      <mesh geometry={rbox(0.5, 0.36, 0.24, 0.1)} material={body} position={[0, 0.18, 0]} />
      <mesh geometry={triPrism(0.44, 0.16, 0.04)} material={clay(P.flap)} position={[0, 0.34, 0.11]} rotation-z={Math.PI} />
      <mesh geometry={sphere(0.04)} material={clay(P.ink, 0.5)} position={[-0.1, 0.17, 0.125]} scale={[1, 1 - blink * 0.85, 0.6]} />
      <mesh geometry={sphere(0.04)} material={clay(P.ink, 0.5)} position={[0.1, 0.17, 0.125]} scale={[1, 1 - blink * 0.85, 0.6]} />
      <mesh geometry={sphere(0.035)} material={clay(P.pink)} position={[-0.17, 0.1, 0.12]} scale={[1.3, 0.8, 0.4]} />
      <mesh geometry={sphere(0.035)} material={clay(P.pink)} position={[0.17, 0.1, 0.12]} scale={[1.3, 0.8, 0.4]} />
      <mesh geometry={torus(0.045, 0.012, Math.PI)} material={clay(P.ink, 0.5)} position={[0, 0.1 - happy * 0.0, 0.125]} rotation-z={happy > 0.5 ? Math.PI : 0} scale={[1, 0.6 + happy * 0.5, 1]} />
    </group>
  );
};

export const Heater = ({ glow }: { glow: number }) => {
  const coil = useClay("#C9714A", "#FF8A3D", glow * 2.4);
  return (
    <group>
      <mesh geometry={rbox(0.34, 0.42, 0.18, 0.06)} material={clay(P.metal, 0.7)} position={[0, 0.21, 0]} />
      {[0.12, 0.21, 0.3].map((y) => (
        <mesh key={y} geometry={cyl(0.03, 0.03, 0.26, 12)} material={coil} position={[0, y, 0.095]} rotation-z={Math.PI / 2} />
      ))}
      <mesh geometry={rbox(0.08, 0.04, 0.12, 0.02)} material={clay(P.ink, 0.6)} position={[-0.1, 0.02, 0]} />
      <mesh geometry={rbox(0.08, 0.04, 0.12, 0.02)} material={clay(P.ink, 0.6)} position={[0.1, 0.02, 0]} />
    </group>
  );
};

export const HeatWaves = ({ f, at, on }: { f: number; at: number; on: number }) => {
  const mats = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFB070"), transparent: true, depthWrite: false })), []);
  if (on <= 0) return null;
  return (
    <group>
      {[0, 1, 2].map((k) => {
        const life = (((f - at) / 30 + k / 3) % 1 + 1) % 1;
        const op = Math.sin(life * Math.PI) * 0.55 * on;
        const mm = mats[k] as THREE.MeshBasicMaterial;
        mm.opacity = op;
        return <mesh key={k} geometry={torus(0.12 + life * 0.1, 0.012)} material={mm} position={[0, 0.5 + life * 0.5, 0]} rotation-x={Math.PI / 2} />;
      })}
    </group>
  );
};

export const Lock = ({ closed, tint, label }: { closed: number; tint: string; label: string }) => {
  const body = useClay(tint);
  return (
    <group>
      <mesh geometry={torus(0.12, 0.032, Math.PI)} material={clay(P.metal, 0.5)} position={[0, 0.12 + (1 - closed) * 0.12, 0]} />
      <mesh geometry={cyl(0.032, 0.032, 0.12 + (1 - closed) * 0.12, 12)} material={clay(P.metal, 0.5)} position={[0.12, 0.06 + (1 - closed) * 0.06, 0]} />
      <mesh geometry={cyl(0.032, 0.032, 0.12, 12)} material={clay(P.metal, 0.5)} position={[-0.12, 0.06 + (1 - closed) * 0.12, 0]} />
      <mesh geometry={rbox(0.42, 0.34, 0.16, 0.07)} material={body} position={[0, -0.12, 0]} />
      <mesh geometry={sphere(0.04)} material={clay(P.ink, 0.6)} position={[0, -0.1, 0.08]} scale={[1, 1, 0.4]} />
      <mesh geometry={rbox(0.025, 0.08, 0.02, 0.01)} material={clay(P.ink, 0.6)} position={[0, -0.16, 0.085]} />
      <group position={[0, -0.52, 0.02]}>
        <mesh geometry={rbox(0.68, 0.28, 0.05, 0.05)} material={clay(P.wall)} />
        <Label text={label} size={0.17} color={P.ink} weight={800} position={[0, 0, 0.03]} />
      </group>
      <mesh geometry={cyl(0.008, 0.008, 0.16, 6)} material={clay(P.trunk)} position={[0, -0.33, 0.02]} />
    </group>
  );
};

export const Gate = ({ open }: { open: number }) => (
  <group>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.05, 0, 0]}>
        <mesh geometry={cyl(0.17, 0.2, 1.5, 24)} material={clay(P.wallShade)} position={[0, 0.75, 0]} />
        <mesh geometry={sphere(0.2)} material={clay(P.roofOrange)} position={[0, 1.56, 0]} />
      </group>
    ))}
    <mesh geometry={rbox(2.4, 0.18, 0.2, 0.06)} material={clay(P.roofBlue)} position={[0, 1.42, 0]} />
    <group position={[-open * 1.75, 0, -0.16]}>
      <mesh geometry={rbox(1.86, 0.12, 0.08, 0.04)} material={clay(P.trunk)} position={[0, 0.85, 0]} />
      <mesh geometry={rbox(1.86, 0.12, 0.08, 0.04)} material={clay(P.trunk)} position={[0, 0.3, 0]} />
      {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((x) => (
        <mesh key={x} geometry={rbox(0.1, 0.95, 0.07, 0.04)} material={clay(P.trunk)} position={[x, 0.58, 0.04]} />
      ))}
    </group>
  </group>
);

export const Dial = ({ value }: { value: number }) => {
  const wedge = (start: number, color: string) => (
    <mesh rotation-x={Math.PI / 2} material={clay(color)} position={[0, 0, 0.02]}>
      <cylinderGeometry args={[0.46, 0.46, 0.08, 24, 1, false, start, Math.PI / 3]} />
    </mesh>
  );
  return (
    <group>
      <mesh geometry={cyl(0.06, 0.08, 0.9, 12)} material={clay(P.wallShade)} position={[0, 0.45, 0]} />
      <group position={[0, 1.02, 0]}>
        <mesh geometry={rbox(1.12, 0.66, 0.08, 0.08)} material={clay(P.wall)} position={[0, 0.16, -0.05]} />
        {wedge(Math.PI / 2, P.success)}
        {wedge((5 * Math.PI) / 6, P.lock)}
        {wedge((7 * Math.PI) / 6, P.danger)}
        <group rotation-z={(0.5 - value) * Math.PI * 0.8} position={[0, 0, 0.09]}>
          <mesh geometry={rbox(0.05, 0.4, 0.04, 0.02)} material={clay(P.ink, 0.6)} position={[0, 0.2, 0]} />
        </group>
        <mesh geometry={sphere(0.07)} material={clay(P.ink, 0.6)} position={[0, 0, 0.1]} />
      </group>
    </group>
  );
};

export const FlyingEnvelope = ({ from, to, life, lift = 1.2, spin = 1, seal }: { from: [number, number, number]; to: [number, number, number]; life: number; lift?: number; spin?: number; seal?: string }) => {
  if (life <= 0 || life > 1) return null;
  const u = life;
  const x = from[0] + (to[0] - from[0]) * u;
  const z = from[2] + (to[2] - from[2]) * u;
  const y = from[1] + (to[1] - from[1]) * u + Math.sin(u * Math.PI) * lift;
  const s = u < 0.12 ? u / 0.12 : u > 0.9 ? (1 - u) / 0.1 : 1;
  return (
    <group userData={{ noCast: true }} position={[x, y, z]} rotation={[Math.sin(u * 3) * 0.3 * spin, Math.atan2(to[0] - from[0], to[2] - from[2]) + u * spin, Math.cos(u * 4) * 0.25 * spin]} scale={Math.max(0.001, s)}>
      <EnvelopeMesh seal={seal} />
    </group>
  );
};

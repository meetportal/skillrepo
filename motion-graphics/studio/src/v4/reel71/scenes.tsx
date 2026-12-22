import { random } from "remotion";
import * as THREE from "three";
import { EASE, keys, snap, tween } from "../kits/premium";
import { DURATION, T } from "./timing";
import {

  type Block,
  box,
  type Cam,
  City,
  curve,
  cyl,
  Ground,
  Lamp,
  Letters3D,
  lit,
  orb,
  plane,
  Pool,
  type Pt2,
  rbox,
  RoadPath,
  Route,
  type Sky,
  Snail,
  Stage,
  std,
  Trees,
  type V3,
  Van,
  Wet,
} from "./world";

export const COLOR = { red: "#F0342B", green: "#19C37D", blue: "#4C8DFF", warm: "#FFB765" };
const NIGHT: Sky = { top: "#070B1A", mid: "#111A3A", horizon: "#22305E" };
const RED: Sky = { top: "#0B0817", mid: "#2A1027", horizon: "#7A1D2A" };
const DAWN: Sky = { top: "#16224C", mid: "#4A4576", horizon: "#E08A5E" };

const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixSky = (a: Sky, b: Sky, k: number): Sky => ({ top: mixHex(a.top, b.top, k), mid: mixHex(a.mid, b.mid, k), horizon: mixHex(a.horizon, b.horizon, k) });
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const blend = (a: Cam, b: Cam, k: number): Cam => ({ pos: mix3(a.pos, b.pos, k), look: mix3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * k, dy: (a.dy ?? 0) + ((b.dy ?? 0) - (a.dy ?? 0)) * k });
const shake = (f: number, seed: string, amp: number) => (random(`${seed}${Math.floor(f)}`) - 0.5) * 2 * amp;

const avenue = (seed: string, z0: number, z1: number, near = 8.6): Block[] => {
  const out: Block[] = [];
  for (const side of [-1, 1])
    for (let row = 0; row < 4; row++) {
      let z = z0;
      let i = 0;
      while (z > z1) {
        const k = `${seed}${side}${row}-${i++}`;
        const d = 4 + random(`${k}d`) * 4;
        const bw = 3.6 + random(`${k}w`) * 3;
        const h = (row === 0 ? 3 : 6) + random(`${k}h`) ** 1.6 * (9 + row * 6);
        out.push({ x: side * (near + 1.8 + row * 8 + random(`${k}x`)), z: z - d / 2, w: bw, d, h });
        z -= d + 0.7 + random(`${k}g`) * 2;
      }
    }
  return out;
};

const HIGHWAY = avenue("hw", 40, -470);
const pace = (f: number) => {
  const g = Math.min(f, T.freeze);
  return g * 1.05 + Math.max(0, g - T.fullSpeed) * 0.75;
};

const Dashes: React.FC<{ z: number; ahead?: number; behind?: number; xs?: number[]; color?: string; gap?: number; length?: number }> = ({ z, ahead = 90, behind = 14, xs = [-1.75, 1.75], color = "#AEBBE4", gap = 5, length = 2.2 }) => {
  const from = Math.floor((z - ahead) / gap);
  const to = Math.ceil((z + behind) / gap);
  return (
    <group userData={{ flat: true }}>
      {Array.from({ length: to - from }, (_, i) =>
        xs.map((x) => <mesh key={`${i}${x}`} geometry={plane(0.13, length)} material={lit(color, 0.75)} rotation-x={-Math.PI / 2} position={[x, 0.03, (from + i) * gap]} renderOrder={2} />),
      )}
    </group>
  );
};

const Lamps: React.FC<{ z: number; x?: number; ahead?: number; behind?: number; gap?: number; color?: string; power?: number }> = ({ z, x = 6.4, ahead = 90, behind = 20, gap = 15, color, power }) => {
  const from = Math.floor((z - ahead) / gap);
  const to = Math.ceil((z + behind) / gap);
  return (
    <>
      {Array.from({ length: to - from }, (_, i) => {
        const side = (from + i) % 2 ? 1 : -1;
        return <Lamp key={from + i} at={[side * x, 0, (from + i) * gap]} side={side} color={color} power={power} />;
      })}
    </>
  );
};

const Streaks: React.FC<{ z: number; power: number; long?: number }> = ({ z, power, long = 5 }) => (
  <group userData={{ flat: true }}>
    {Array.from({ length: 30 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const base = random(`sk${i}`) * 60;
      const at = z + 8 - ((((base - z * 1.0) % 60) + 60) % 60);
      const warm = random(`sc${i}`) > 0.5;
      return <mesh key={i} geometry={box(0.035, 0.035, 1)} material={lit(warm ? "#FFC98A" : "#7FA6FF", 0.9 * power)} scale={[1, 1, long * (0.5 + random(`sl${i}`))]} position={[side * (2.6 + random(`sx${i}`) * 3), 0.25 + random(`sy${i}`) * 3.4, at]} />;
    })}
  </group>
);

const SpamGate: React.FC<{ z: number; power: number; y?: number; h?: number; light?: number; sign?: boolean }> = ({ z, power, y = 4.1, h = 4.4, light = 150, sign = true }) => (
  <group position={[0, 0, z]}>
    {sign ? (
      <>
    <mesh geometry={rbox(h * 2.64, h * 0.82, 0.4, 0.2)} material={std("#2A0A12", { rough: 0.5 })} position={[0, y, -0.6]} />
    {[-h * 1.18, h * 1.18].map((x) => (
      <mesh key={x} geometry={rbox(0.4, y, 0.4, 0.05)} material={std("#2B1420")} position={[x, y / 2, -0.6]} />
    ))}
    <Letters3D text="SPAM" h={h} at={[0, y - 0.05, 0]} color="#FF3B30" power={power} side="#8A1512" />
      </>
    ) : null}
    <Pool at={[0, y, 0.2]} w={24} d={13} color="#FF2A1F" power={0.2 * power} upright />
    <Pool at={[0, 0.05, 6]} w={20} d={30} color="#FF2A1F" power={0.13 * power} />
    <pointLight position={[0, y, 5]} color="#FF3B30" intensity={light * power} distance={50} decay={1.7} />
  </group>
);

const Highway: React.FC<{ f: number }> = ({ f }) => {
  const z = -pace(f);
  const frozen = f >= T.freeze;
  const t = Math.min(f, T.freeze);
  const gate = z - keys(t, [[0, 58], [T.freeze, 33]], (k) => k);
  const bounce = Math.abs(Math.sin(t * 0.9)) * 0.03 + Math.sin(t * 0.37) * 0.015;
  const wink = f >= T.blink ? Math.min(1, Math.abs(f - T.blink - 3) / 3) : 1;
  const wink2 = f >= T.blink + 9 ? Math.min(1, Math.abs(f - T.blink - 12) / 3) : 1;
  const red = keys(t, [[0, 0.55], [T.freeze, 0.85]]);
  const fast = f >= T.fullSpeed && !frozen;
  return (
    <>
      <City id="hw" blocks={HIGHWAY} />
      <Wet>
        <Van at={[Math.sin(t * 0.09) * 0.12, bounce, z]} rx={fast ? 0.035 : 0.012} rz={Math.sin(t * 0.09 + 1) * 0.012} roll={-t * 2.1} plate="willowrig.co" beam={frozen ? 0 : 0.42} head={frozen ? 0.9 * Math.min(wink, wink2) : 1} tail={0.75} />
        {frozen ? null : <SpamGate z={gate} power={0.9 + red * 0.3} y={4.1 + tween(t, T.plate - 14, T.plate + 16, EASE.inOut) * 4.2} sign={f < T.plate + 18} />}
      </Wet>
      <Ground w={16} d={600} at={[0, 0, -220]} color="#1B2442" wet={0.1} rough={0.42} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Ground w={60} d={600} at={[s * 38, 0.02, -220]} color="#141C36" />
          <mesh geometry={box(0.16, 0.16, 600)} material={std("#54669E")} position={[s * 8, 0.06, -220]} userData={{ flat: true }} />
          <mesh geometry={plane(0.14, 600)} material={lit("#AEBBE4", 0.5)} rotation-x={-Math.PI / 2} position={[s * 5.4, 0.03, -220]} userData={{ flat: true }} renderOrder={2} />
        </group>
      ))}
      <Dashes z={z} />
      <Lamps z={z} x={7.4} ahead={80} behind={40} />
      <Route id="hw" pts={[[0, 30], [0, -470]]} width={3} color={COLOR.red} from={(30 - z + 1.4) / 500} to={frozen ? 1 : (30 - gate) / 500} power={1.25} flow={-t * 0.05} chevrons={frozen ? 0.4 : 1} />
      <Streaks z={z} power={fast || frozen ? 1.3 : 0.7} long={fast || frozen ? 9 : 4} />
      {frozen ? null : <pointLight position={[2.4, 3.4, z + 6]} color="#FFE2BE" intensity={34} distance={14} decay={1.7} />}
      {frozen ? (
        <>
          <pointLight position={[-3.4, 3.2, z - 6.5]} color="#FFE6C8" intensity={24} distance={16} decay={1.7} />
          <pointLight position={[-1.5, 2.6, z - 5.5]} color="#FF5A48" intensity={13} distance={16} decay={1.8} />
          <Pool at={[0, 0.05, z - 4]} w={11} d={9} color="#FF2A1F" power={0.32} />
        </>
      ) : null}
    </>
  );
};

const highwayCam = (f: number): Cam => {
  const z = -pace(f);
  const amp = f >= T.fullSpeed && f < T.freeze ? 0.05 : 0.018;
  const j: V3 = f < T.freeze ? [shake(f, "x", amp), shake(f, "y", amp), 0] : [0, 0, 0];
  if (f >= T.freeze) {
    const k = tween(f, T.freeze, T.arrive, (x) => x);
    return { pos: [-2.7 + k * 0.35, 1.5, z - 9.9 + k * 0.6], look: [0.05, 0.92, z], fov: 38, dy: -70 };
  }
  if (f >= T.fullSpeed) {
    const k = tween(f, T.fullSpeed, T.freeze, EASE.out);
    return { pos: [j[0], 2.5 + j[1], z + 8.6 - k * 0.6], look: [0, 0.75, z], fov: 54 + k * 9, roll: Math.sin(f * 0.3) * 0.4, dy: 20 };
  }
  const far: Cam = { pos: [0.8 + j[0], 2.15 + j[1], z + 11.6], look: [0.05, 1.12, z], fov: 42, dy: 12 };
  const near: Cam = { pos: [0.2 + j[0], 1.95 + j[1], z + 8.7], look: [0, 0.98, z], fov: 42, dy: -30 };
  return blend(far, near, tween(f, T.plate, T.oneDomain + 6, EASE.inOut));
};

const LOT_BLOCKS: Block[] = Array.from({ length: 26 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const back = i >= 14;
  return back
    ? { x: -26 + (i - 14) * 4.6, z: -19 - random(`lz${i}`) * 9, w: 4, d: 4, h: 6 + random(`lh${i}`) * 13 }
    : { x: side * (13 + random(`lx${i}`) * 4), z: 12 - Math.floor(i / 2) * 5, w: 4.2, d: 4.2, h: 5 + random(`lh${i}`) * 9 };
});

const Barrier: React.FC<{ at: V3; on: number }> = ({ at, on }) => (
  <group position={at}>
    {[-1.3, 1.3].map((x) => (
      <mesh key={x} geometry={rbox(0.14, 1.1, 0.14, 0.03)} material={std("#39415F")} position={[x, 0.55, 0]} />
    ))}
    {[0.85, 0.45].map((y) => (
      <group key={y} position={[0, y, 0.1]}>
        <mesh geometry={rbox(3.4, 0.27, 0.08, 0.03)} material={std("#F4EFE6", { rough: 0.5 })} />
        {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => (
          <mesh key={x} geometry={box(0.3, 0.26, 0.02)} material={std("#D6322A", { rough: 0.5, glow: 0.3 })} position={[x, 0, 0.045]} />
        ))}
      </group>
    ))}
    {[-1.3, 1.3].map((x, i) => (
      <mesh key={x} geometry={orb(0.13)} material={lit("#FF3B30", (on + i) % 2 ? 2.6 : 0.4)} position={[x, 1.2, 0]} />
    ))}
  </group>
);

const PARKED: { x: number; z: number; ry: number; dust: number }[] = [
  { x: -3.9, z: -4.4, ry: 0.32, dust: 0.75 },
  { x: 3.9, z: -4.4, ry: -0.32, dust: 0.6 },
  { x: -1.35, z: -6.6, ry: 0.1, dust: 0.85 },
  { x: 1.35, z: -6.6, ry: -0.1, dust: 0.8 },
  { x: -5.4, z: 0, ry: 0.42, dust: 0.7 },
  { x: 5.4, z: 0, ry: -0.42, dust: 0.75 },
  { x: -5.8, z: 5, ry: 0.42, dust: 0.7 },
  { x: 5.8, z: 5, ry: -0.42, dust: 0.75 },
];

const Lot: React.FC<{ f: number }> = ({ f }) => {
  const k = tween(f, T.arrive, T.stop, EASE.out);
  const z = 15 - k * 12.2;
  const flick = f < T.spam ? 0.02 : [1.5, 0.1, 1.3, 0.35, 1.4][f - T.spam] ?? 1.2 + Math.sin(f * 0.5) * 0.05;
  const dive = f < T.stop ? Math.max(0, 1 - Math.abs(f - T.stop + 4) / 7) * 0.07 : Math.exp(-(f - T.stop) / 5) * Math.sin((f - T.stop) * 0.9) * 0.03;
  const second = f >= T.invoices;
  const greet = (i: number) => {
    const at = T.stop + 6 + [0, 21, 9, 15][i % 4]!;
    return f < at ? 0 : ([0.9, 0.9, 0.05, 0.05, 0.9, 0.9, 0.9][f - at] ?? 0.28);
  };
  const wake = (i: number) => {
    const at = T.invoiceHit + i * 7;
    return f < at ? 0 : ([0.8, 0, 0.6, 0.1][f - at] ?? 0.55);
  };
  return (
    <>
      <City id="lot" blocks={LOT_BLOCKS} tint="#3A2F58" roof="#51406F" glow={0.5} />
      <Wet>
        {second ? (
          <>
            <Van at={[0, 0, 2.9]} ry={Math.PI + 0.1} label="Invoice" dust={0.12} head={wake(0) * 0.6} tail={0} />
            <Van at={[-1.42, 0, -2]} ry={Math.PI + 0.06} label="Hiring" dust={0.35} head={wake(1) * 0.5} tail={0} />
            <Van at={[1.42, 0, -2.3]} ry={Math.PI - 0.06} label="Support" dust={0.35} head={wake(2) * 0.5} tail={0} />
          </>
        ) : (
          <>
            <Van at={[0, 0, z]} rx={dive} roll={-z} plate="willowrig.co" head={0.9} tail={f > T.arrive + 8 ? 1.6 : 0.5} />
            <Barrier at={[0, 0, 0.1]} on={Math.floor(f / 8)} />
            {PARKED.map((p, i) => (
              <Van key={i} at={[p.x, 0, p.z]} ry={Math.PI + p.ry} dust={p.dust * 0.8} head={greet(i)} beam={0} tail={0} />
            ))}
          </>
        )}
        <SpamGate z={second ? -13 : -9.6} power={second ? 1.15 : flick} y={second ? 8.5 : 3.7} h={3.3} light={second ? 120 : 80} />
      </Wet>
      <Ground w={60} d={70} at={[0, 0, 0]} color="#241A34" wet={0.1} rough={0.45} />
      <group userData={{ flat: true }}>
        {(second ? [-2.8, 0, 2.8] : [-7.6, -2.6, 2.6, 7.6]).map((x) => (
          <mesh key={x} geometry={plane(0.12, 4)} material={lit("#C98A9A", 0.5)} rotation-x={-Math.PI / 2} position={[x, 0.03, second ? -2.1 : -5.4]} renderOrder={2} />
        ))}
      </group>
      {second ? <spotLight position={[-3, 9, 9]} angle={0.5} penumbra={0.9} color="#FFD9C2" intensity={90} distance={30} decay={1.6} target-position={[0, 0, 0]} /> : null}
    </>
  );
};

const lotCam = (f: number): Cam => {
  if (f >= T.invoices) {
    const k = tween(f, T.invoices, T.recalc + 6, EASE.out);
    return blend({ pos: [1.3, 4.3, 12.3], look: [0.1, 1.55, 0.2], fov: 42, dy: -330 }, { pos: [0.35, 3.7, 10.6], look: [0, 1.5, 0.2], fov: 42, dy: -430 }, k);
  }
  const hit = f >= T.spam ? Math.exp(-(f - T.spam) / 5) * 0.22 : 0;
  const k = tween(f, T.arrive, T.spam + 24, EASE.out);
  const c = blend({ pos: [2.6, 4.6, 21.5], look: [0, 1.5, 3], fov: 42 }, { pos: [0.5, 3.8, 18.8], look: [0.05, 1.75, 2], fov: 42, dy: 60 }, k);
  return { ...c, pos: [c.pos[0] + shake(f, "hx", hit), c.pos[1] + shake(f, "hy", hit), c.pos[2]] };
};

const MAIN_X = -4;
const FORK_Z = 10.2;
const MAIN_PATH: Pt2[] = [[MAIN_X, 26], [MAIN_X, 12], [MAIN_X, -10], [MAIN_X, -30]];
const BRANCH_Z = [5.4, 0, -5.4];
const branchPath = (i: number): Pt2[] => {
  const z = BRANCH_Z[i]!;
  return [[MAIN_X, FORK_Z], [MAIN_X, z + 3.2], [MAIN_X + 0.5, z + 1.5], [MAIN_X + 2, z + 0.25], [MAIN_X + 4.5, z], [MAIN_X + 12, z], [26, z]];
};
const BRANCHES = [0, 1, 2].map(branchPath);
const PARKS: [number, number, number, number][] = [
  [7.6, 2.6, 5.2, 2.2],
  [2.6, 9.6, 5, 3],
  [-9.6, 1, 4.6, 6],
  [4.4, -11.4, 6.4, 5],
  [-10, -14, 5, 5],
  [7, 15, 6, 5],
];
const PARK_TREES: V3[] = PARKS.flatMap(([px, pz, pw, pd], i) => Array.from({ length: Math.round((pw * pd) / 2.1) }, (_, k): V3 => [px + (random(`px${i}-${k}`) - 0.5) * (pw - 0.5), 0.55 + random(`ps${i}-${k}`) * 0.4, pz + (random(`pz${i}-${k}`) - 0.5) * (pd - 0.5)]));
const MAP_BLOCKS: Block[] = (() => {
  const out: Block[] = [];
  const parks = PARKS;
  for (let ix = -9; ix <= 9; ix++)
    for (let iz = -14; iz <= 12; iz++) {
      const k = `mb${ix}-${iz}`;
      const x = ix * 2.7 + (random(`${k}x`) - 0.5) * 0.5;
      const z = iz * 2.7 + (random(`${k}z`) - 0.5) * 0.5;
      const bw = 1.5 + random(`${k}w`) * 0.7;
      const d = 1.5 + random(`${k}d`) * 0.7;
      if (Math.abs(x - MAIN_X) < 1.1 + bw / 2) continue;
      if (x > MAIN_X && BRANCH_Z.some((b) => Math.abs(z - b) < 1.15 + d / 2 || (x < MAIN_X + 4.2 && z > b && z < b + 4 + d / 2))) continue;
      if (random(`${k}s`) < 0.06 || parks.some(([px, pz, pw, pd]) => Math.abs(x - px) < pw / 2 + 0.9 && Math.abs(z - pz) < pd / 2 + 0.9)) continue;
      out.push({ x, z, w: bw, d, h: 0.7 + random(`${k}h`) ** 2 * 3.2 });
    }
  return out;
})();

const headingOf = (pts: Pt2[], u: number) => {
  const t = curve(pts).getTangentAt(Math.max(0, Math.min(1, u)));
  return Math.atan2(-t.x, -t.z);
};

const branchStart = (i: number) => (i === 0 ? T.peel : T.branches[i]! - 24);

const branchU = (i: number, f: number) => {
  const at = branchStart(i) + 8;
  const len = curve(BRANCHES[i]!).getLength();
  return (tween(f, at, at + 48, EASE.out) * (FORK_Z - BRANCH_Z[i]! + 1.4)) / len + (Math.max(0, f - at) * 0.012) / len;
};
export const branchSignAt = (i: number, f: number): V3 => {
  const p = curve(BRANCHES[i]!).getPointAt(branchU(i, Math.max(f, branchStart(i) + 56)));
  return [p.x, 1.2, BRANCH_Z[i]!];
};

const MapSet: React.FC<{ f: number }> = ({ f }) => {
  const back = tween(f, T.recalc + 4, T.sideRoad - 2, EASE.inOut);
  const mainZ = -24 + back * (24 + FORK_Z) + tween(f, T.domains, T.slow, EASE.in) * 14;
  const mainLen = 56;
  return (
    <>
      <City id="map" blocks={MAP_BLOCKS} tint="#35426B" roof="#475683" glow={1.5} />
      <Ground w={140} d={140} color="#161E38" />
      {PARKS.map(([px, pz, pw, pd], i) => (
        <mesh key={i} geometry={rbox(pw, 0.12, pd, 0.05)} material={std("#1F5B4B", { rough: 0.95 })} position={[px, 0.02, pz]} userData={{ flat: true }} />
      ))}
      <Trees spots={PARK_TREES} color="#2F7F66" />
      <RoadPath id="mapmain" pts={MAIN_PATH} width={1.9} color="#4A5A8C" />
      {BRANCHES.map((b, i) => (
        <RoadPath key={i} id={`mapb${i}`} pts={b} width={1.7} y={0.025} color="#4A5A8C" />
      ))}
      <Route id="mapmain" pts={MAIN_PATH} width={0.75} color={COLOR.red} from={0} to={Math.max(0, (26 - mainZ) / mainLen) * (f >= T.sideRoad ? 1 - tween(f, T.sideRoad - 6, T.sideRoad + 6) : 1)} power={1.3} chevrons={0} />
      {BRANCHES.map((b, i) => {
        const at = branchStart(i);
        const p = tween(f, at, at + 26, EASE.inOut);
        return <Route key={i} id={`mapb${i}`} pts={b} width={0.8} y={0.07 + i * 0.004} color={COLOR.green} to={p} power={1.15} flow={(f - at) * 0.03} />;
      })}
      <Van at={[MAIN_X, 0.03, mainZ]} scale={1.25} head={0.5} tail={back > 0 && back < 1 ? 1.4 : 0.6} roll={mainZ} />
      {BRANCHES.map((b, i) => {
        const at = branchStart(i) + 8;
        if (f < at) return null;
        const grow = snap(f, at);
        const u = branchU(i, f);
        const p = curve(b).getPointAt(u);
        return <Van key={i} at={[p.x, 0.05, p.z]} ry={headingOf(b, u)} scale={1.25 * grow} head={0.6} tail={0.6} seal="#19A56A" roll={-f * 0.4} />;
      })}
    </>
  );
};

const orbit = (target: V3, dist: number, pitch: number, yaw: number, fov: number): Cam => {
  const p = (pitch * Math.PI) / 180;
  const y = (yaw * Math.PI) / 180;
  return { pos: [target[0] + dist * Math.cos(p) * Math.sin(y), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(p) * Math.cos(y)], look: target, fov };
};

const mapCam = (f: number): Cam => {
  const a = tween(f, T.recalc, T.sideRoad + 4, EASE.inOut);
  const b = tween(f, T.sideRoad + 4, T.domains + 12, EASE.inOut);
  const target = mix3([MAIN_X, 0, -18], [-0.6, 0, 4], a);
  const c = mix3(target, [2.75, 0, 3.4], b);
  return orbit(c, 26 + Math.sin(a * Math.PI) * 14 + a * 6 + b * 9.5 - tween(f, T.domains, T.slow, (x) => x) * 1.2, 80 - a * 12 + b * 3, 150 * (1 - a) - 6 * a + 6 * b, 42);
};


const SLOW_BLOCKS = avenue("sl", 60, -90, 8.4);
const crawl = (f: number) => {
  const g = keys(f, [[T.slow, 0], [T.hold, 12]], (x) => x);
  const h = f > T.hold ? keys(f, [[T.hold, 0], [T.safe + 16, 6.5], [T.no + 6, 11], [T.home, 13.4]], (x) => x) : 0;
  return g + h;
};
export const dawn = (f: number) => keys(f, [[T.slow, 0.12], [T.hold, 0.42], [T.home, 0.6], [T.arrived, 0.75], [T.start, 1]], (x) => x);

const SlowRoad: React.FC<{ f: number }> = ({ f }) => {
  const z = -crawl(f);
  const solo = f >= T.hold;
  const heat = tween(f, T.warm - 4, T.hold, EASE.out);
  const pass = keys(f, [[T.safe + 10, 5.5], [T.slower + 4, -0.6], [T.home, -4.6]], (x) => x);
  const lanes: [number, string][] = [[-2.35, "getwillowrig.io"], [0, "trywillowrig.com"], [2.35, "willowrig.email"]];
  return (
    <>
      <City id="sl" blocks={SLOW_BLOCKS} tint="#46548A" roof="#6B75AE" glow={1.0} />
      <Wet>
        {solo ? (
          <>
            <Van at={[0, Math.sin(f * 0.25) * 0.01, z]} plate="trywillowrig.com" roll={z / 0.3} head={0.8} tail={f >= T.no && f < T.slower + 26 ? 1.3 : 0.6} seal="#19A56A" rx={f >= T.slower ? -Math.exp(-(f - T.slower) / 7) * 0.03 : 0} />
            <Snail at={[2.8 + (5.5 - pass) * 0.015, 0, z + pass]} ry={-0.5} f={f} scale={0.95} />
          </>
        ) : (
          lanes.map(([x, plate], i) => <Van key={x} at={[x, Math.sin(f * 0.22 + i * 2) * 0.012, z]} plate={plate} roll={z / 0.3} head={0.25 + heat * 0.75} tail={0.3} beam={0} seal="#19A56A" />)
        )}
      </Wet>
      <Ground w={16.4} d={200} color="#2A3560" wet={0.1} rough={0.45} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Ground w={60} d={200} at={[s * 38.2, 0.02, 0]} color="#232E57" />
          <mesh geometry={box(0.16, 0.16, 200)} material={std("#7C89BE")} position={[s * 8.2, 0.06, 0]} userData={{ flat: true }} />
        </group>
      ))}
      <Dashes z={z} xs={[-3.5, -1.18, 1.18, 3.5]} ahead={solo ? 90 : 20} behind={solo ? 14 : 60} />
      <Lamps z={z} x={7.2} ahead={solo ? 80 : 20} behind={solo ? 14 : 70} power={1.1} />
      <Trees spots={Array.from({ length: 22 }, (_, i) => [(i % 2 ? 1 : -1) * 9.3, 1.1 + random(`tr${i}`) * 0.6, 40 - i * 5.2] as V3)} />
      {solo ? <Route id="slow" pts={[[0, 40], [0, -90]]} width={2.7} color={COLOR.green} from={(40 - z + 1.3) / 130} to={1} power={0.95} chevrons={0.5} flow={-f * 0.012} /> : [-2.35, 0, 2.35].map((x) => <Route key={x} id={`slow${x}`} pts={[[x, 40], [x, -90]]} width={0.9} color={COLOR.green} from={0} to={(40 - z - 1.2) / 130} power={0.95} flow={-f * 0.012} />)}
    </>
  );
};

const slowCam = (f: number): Cam => {
  const z = -crawl(f);
  if (f >= T.hold) {
    const k = tween(f, T.hold, T.home, (x) => x);
    return { pos: [3.7 - k * 0.4, 3.1, z + 13.4 - k * 0.5], look: [0.5, 0.75, z], fov: 48, dy: 20 };
  }
  const k = tween(f, T.slow, T.hold, (x) => x);
  return { pos: [-0.6 + k * 1.2, 3.5, z - 18.2 + k * 0.8], look: [0, 2.0, z], fov: 42, dy: -65 };
};

const HOME_BLOCKS: Block[] = Array.from({ length: 16 }, (_, i) => ({ x: -30 + i * 4.1, z: -20 - random(`hz${i}`) * 10, w: 3.8, d: 4, h: 4 + random(`hh${i}`) * 8 }));
const gable = (w0: number, h: number, d: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w0 / 2, 0);
  s.lineTo(w0 / 2, 0);
  s.lineTo(0, h);
  s.lineTo(-w0 / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d);
  return g;
};
const GABLE = gable(6, 1.7, 6);
const ROOF_LEN = Math.hypot(3.3, 1.87);

const HomeSet: React.FC<{ f: number }> = ({ f }) => {
  const up = tween(f, T.home + 2, T.home + 32, EASE.inOut);
  const wall = std("#D9CDBB", { rough: 0.85 });
  const trim = std("#F6F0E4", { rough: 0.6 });
  const roof = std("#5A3B3E", { rough: 0.85 });
  const inner = std("#C99A66", { rough: 0.9 });
  const open = 0.15 + up * 2.45;
  const glint = keys(f, [[T.scratch - 2, -0.62], [T.scratch + 24, 0.62]], EASE.inOut);
  return (
    <>
      <City id="home" blocks={HOME_BLOCKS} tint="#46548A" roof="#6B75AE" glow={1.2} />
      <Ground w={80} d={60} color="#2C4A42" at={[0, 0, 0]} />
      <Ground w={4.3} d={16} color="#5E6684" at={[0, 0.02, 8]} />
      <group position={[0, 0, 0]}>
        <mesh geometry={box(1.2, 3.1, 0.25)} material={wall} position={[-2.4, 1.55, 0]} />
        <mesh geometry={box(1.2, 3.1, 0.25)} material={wall} position={[2.4, 1.55, 0]} />
        <mesh geometry={box(6, 0.55, 0.25)} material={wall} position={[0, 2.83, 0]} />
        <mesh geometry={GABLE} material={wall} position={[0, 3.1, 0.125]} />
        <mesh geometry={box(6, 3.1, 0.2)} material={inner} position={[0, 1.55, -5.6]} />
        <mesh geometry={box(0.2, 3.1, 5.6)} material={inner} position={[-1.95, 1.55, -2.85]} />
        <mesh geometry={box(0.2, 3.1, 5.6)} material={inner} position={[1.95, 1.55, -2.85]} />
        <mesh geometry={box(4, 0.1, 5.6)} material={inner} position={[0, 2.95, -2.85]} />
        <mesh geometry={box(3.8, 0.06, 5.6)} material={std("#8A7A68")} position={[0, 0.02, -2.8]} />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={box(ROOF_LEN + 0.2, 0.18, 6.8)} material={roof} position={[s * 1.6, 4.06, -2.7]} rotation-z={-s * Math.atan2(1.87, 3.3)} />
        ))}
        {[-1.86, 1.86].map((x) => (
          <mesh key={x} geometry={box(0.16, 2.62, 0.34)} material={trim} position={[x, 1.31, 0.03]} />
        ))}
        <mesh geometry={box(3.88, 0.16, 0.34)} material={trim} position={[0, 2.62, 0.03]} />
        {[0, 1, 2, 3, 4].map((i) => {
          const y0 = open + i * 0.52;
          const y1 = Math.min(2.56, y0 + 0.5);
          if (y1 <= y0) return null;
          return <mesh key={i} geometry={box(3.6, 1, 0.08)} material={std("#EDE5D6", { rough: 0.6 })} scale={[1, y1 - y0, 1]} position={[0, (y0 + y1) / 2, 0]} />;
        })}
        <mesh geometry={rbox(1.6, 0.08, 0.2, 0.03)} material={lit("#FFDDA8", 2.4)} position={[0, 2.86, -1.2]} />
        <pointLight position={[0, 2.5, -0.9]} color="#FFC47E" intensity={11 * up + 0.6} distance={14} decay={1.5} />
        <pointLight position={[0, 1.9, 2.6]} color="#FFD6A0" intensity={3.4 * up} distance={12} decay={1.6} />
        <mesh geometry={box(1.5, 0.08, 0.4)} material={std("#7A5334")} position={[-1.05, 1.95, -5.3]} />
        {[-1.5, -1.1, -0.7].map((x, i) => (
          <mesh key={x} geometry={cyl(0.13, 0.13, 0.3)} material={std(["#D8483D", "#2F63C9", "#E9B44C"][i]!)} position={[x, 2.14, -5.3]} />
        ))}
        <mesh geometry={rbox(0.26, 0.4, 0.26, 0.05)} material={lit("#FFD79A", 2.2)} position={[2.42, 2.1, 0.3]} />
        <Pool at={[2.42, 2.1, 0.45]} w={2.6} color="#FFB765" power={0.5} upright />
        <Pool at={[0, 0.06, 2.6]} w={7.5} d={8} color="#FFB765" power={0.2 * up} />
      </group>
      <Van at={[0, 0.05, -1.3]} ry={Math.PI} plate="willowrig.co" head={0.02} tail={0} glint={glint} />
      <Trees spots={[[-4.3, 1.5, 0.6], [4.4, 1.7, -0.4], [-6, 2, -3], [6.4, 1.9, -4]]} />
      {[-2.7, 2.7].map((x) => [1.6, 3.4, 5.2].map((z) => <mesh key={`${x}${z}`} geometry={orb(0.42)} material={std("#2F6B55", { rough: 0.95 })} position={[x, 0.3, z]} scale={[1.15, 0.95, 1.15]} />))}
    </>
  );
};

const homeCam = (f: number): Cam => {
  const k = tween(f, T.home, T.scratch + 10, EASE.inOut);
  const d = tween(f, T.home, T.arrived, (x) => x);
  return blend({ pos: [2.4, 2.5, 14.5], look: [0, 2.0, 0], fov: 42 }, { pos: [0.9 - d * 0.5, 1.75, 9.4 - d * 0.4], look: [0, 1.32, 0], fov: 42 }, k);
};

const INBOX_BLOCKS: Block[] = Array.from({ length: 30 }, (_, i) => ({ x: -34 + (i % 15) * 4.8, z: -16 - Math.floor(i / 15) * 7 - random(`iz${i}`) * 3, w: 4.2, d: 4.4, h: 5 + random(`ih${i}`) * 9 + Math.floor(i / 15) * 4 }));

const Window: React.FC<{ x: number; y: number; on: number; h?: number }> = ({ x, y, on, h = 1.35 }) => (
  <group position={[x, y, 0]}>
    <mesh geometry={rbox(1.06, h + 0.2, 0.16, 0.05)} material={std("#FFF4E2", { rough: 0.6 })} />
    <mesh geometry={plane(0.84, h)} material={lit("#FFB95E", 0.1 + Math.round(on * 20) * 0.052)} position={[0, 0, 0.09]} />
    <mesh geometry={box(0.05, h, 0.03)} material={std("#FFF4E2")} position={[0, 0, 0.1]} />
    <mesh geometry={box(0.84, 0.05, 0.03)} material={std("#FFF4E2")} position={[0, h * 0.12, 0.1]} />
    <mesh geometry={rbox(1.24, 0.12, 0.3, 0.04)} material={std("#FFF4E2")} position={[0, -h / 2 - 0.14, 0.08]} />
  </group>
);

const InboxSet: React.FC<{ f: number }> = ({ f }) => {
  const on = tween(f, T.inbox - 3, T.inbox + 8);
  const sign = f < T.inbox ? 0.12 : [1.6, 0.4, 1.5][f - T.inbox] ?? 1.18;
  const brick = std("#C46A4C", { rough: 0.9 });
  const stone = std("#F3E6D2", { rough: 0.75 });
  const vans: [number, string, number][] = [[-2.12, "getwillowrig.io", 5], [0, "trywillowrig.com", 0], [2.12, "willowrig.email", 9]];
  const pulse = f > T.start ? (Math.sin((f - T.start) * 0.16) + 1) / 2 : 0;
  return (
    <>
      <City id="inbox" blocks={INBOX_BLOCKS} tint="#6B6AA0" roof="#8B86B8" glow={1.1} />
      <group position={[0, 0, -6]}>
        <mesh geometry={box(7.4, 6.1, 4)} material={brick} position={[0, 3.05, -2]} />
        <mesh geometry={rbox(7.9, 0.34, 4.4, 0.06)} material={stone} position={[0, 6.2, -2]} />
        <mesh geometry={rbox(7.6, 0.22, 0.4, 0.05)} material={stone} position={[0, 3.35, 0.05]} />
        <mesh geometry={rbox(7.7, 0.5, 0.5, 0.05)} material={stone} position={[0, 0.25, 0.05]} />
        {[-2.7, -0.9, 0.9, 2.7].map((x, i) => (
          <Window key={x} x={x} y={4.75} on={0.35 + 0.65 * tween(f, T.inbox + i * 2, T.inbox + 8 + i * 2)} />
        ))}
        {[-2.7, 2.7].map((x) => (
          <Window key={x} x={x} y={1.85} on={0.5 + 0.5 * on} h={1.6} />
        ))}
        <mesh geometry={rbox(2.6, 2.7, 0.24, 0.06)} material={stone} position={[0, 1.55, 0.05]} />
        <mesh geometry={rbox(2.1, 2.3, 0.1, 0.05)} material={std("#1F6B4C", { rough: 0.5 })} position={[0, 1.45, 0.16]} />
        <mesh geometry={rbox(1.5, 0.3, 0.1, 0.05)} material={lit("#FFD28A", 0.4 + Math.round(on * 10) * 0.15)} position={[0, 1.9, 0.2]} />
        <mesh geometry={rbox(1.75, 0.12, 0.16, 0.04)} material={std("#E9B44C", { rough: 0.3, metal: 0.6 })} position={[0, 2.13, 0.24]} />
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} geometry={box(0.36, 0.07, 1.1)} material={std(i % 2 ? "#FFF4E2" : "#1E9A5F", { rough: 0.7 })} position={[-1.44 + i * 0.36, 2.95, 0.6]} rotation-x={0.42} />
        ))}
        <Letters3D text="Inbox" h={2.7} at={[0, 7.45, 0.1]} color="#FFF0D2" power={sign} side="#8A6A3E" weight={750} />
        <Pool at={[0, 7.3, 0.4]} w={13} d={6} color="#FFB765" power={0.16 * on} upright />
        <Pool at={[0, 0.05, 3.4]} w={13} d={9} color="#FFB765" power={0.1 + 0.12 * on} />
        <pointLight position={[0, 3.4, 5]} color="#FFC890" intensity={8 + on * 14} distance={26} decay={1.5} />
      </group>
      <Wet>
        {vans.map(([x, plate, lag], i) => {
          const z = 11 - tween(f, T.arrived - 16 + lag, T.arrived + 30 + lag, EASE.out) * 12.2;
          const blink = f > T.start && Math.floor(f / 15) % 3 === i ? 0.5 : 0;
          return <Van key={x} at={[x, 0, z]} plate={plate} scale={0.92} roll={z / 0.3} head={0.55} tail={0.4 + blink + pulse * 0.1} seal="#19A56A" />;
        })}
      </Wet>
      <Ground w={90} d={60} color="#4A4A78" wet={0.1} rough={0.5} />
      <mesh geometry={box(60, 0.14, 3.2)} material={std("#8C88AE")} position={[0, 0.07, -5]} />
      <Trees spots={[[-4.9, 1.7, -4.6], [4.9, 1.8, -4.6], [-7.4, 2, -6], [7.4, 2.1, -6]]} color="#3E7A5E" />
      <Lamp at={[-4, 0, -2.6]} side={-1} power={1.1} />
      <Lamp at={[4, 0, -2.6]} side={1} power={1.1} />
      <group userData={{ flat: true }}>
        {[-3.2, -1.06, 1.06, 3.2].map((x) => (
          <mesh key={x} geometry={plane(0.1, 4)} material={lit("#EFE6F5", 0.6)} rotation-x={-Math.PI / 2} position={[x, 0.03, -1.2]} renderOrder={2} />
        ))}
      </group>
    </>
  );
};

const inboxCam = (f: number): Cam => {
  const k = tween(f, T.arrived, T.route, EASE.out);
  const a = blend({ pos: [1.2, 3.1, 17], look: [0, 2.6, -2], fov: 42 }, { pos: [0.3, 2.7, 13.6], look: [0, 2.35, -4], fov: 42 }, k);
  const c = tween(f, T.route - 4, T.start + 16, EASE.inOut);
  const d = tween(f, T.start, DURATION, (x) => x);
  return blend(a, { pos: [-0.2, 2.9, 15.5 - d * 0.7], look: [0, 4.5, -4], fov: 42 }, c);
};

export const World: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.arrive) {
    const k = keys(Math.min(f, T.freeze), [[0, 0.3], [T.freeze, 0.6]]);
    return (
      <Stage cam={highwayCam(f)} sky={f >= T.freeze ? mixSky(NIGHT, RED, 0.12) : mixSky(NIGHT, RED, k)} focus={[0, 0, -pace(f)]} key_={{ color: "#A9C0FF", power: 2.1, from: f >= T.freeze ? [-10, 13, -9] : [-9, 15, 7] }} fog={[24, 120]} bloom={0.42}>
        <Highway f={f} />
      </Stage>
    );
  }
  if (f < T.recalc) {
    const on = f >= T.spam ? 1 : 0;
    return (
      <Stage cam={lotCam(f)} sky={mixSky(NIGHT, RED, 0.2 + on * 0.65)} key_={{ color: on ? "#FF9A8A" : "#A9C0FF", power: 1.7 }} fill={on ? 0.9 : 2.1} fog={[26, 90]} bloom={0.4}>
        <Lot f={f} />
      </Stage>
    );
  }
  if (f < T.slow)
    return (
      <Stage cam={mapCam(f)} sky={NIGHT} fog={[60, 170]} spread={30} bloom={0.4} key_={{ color: "#C2D0FF", power: 2.6, from: [-16, 26, 12] }}>
        <MapSet f={f} />
      </Stage>
    );
  if (f < T.home)
    return (
      <Stage cam={slowCam(f)} sky={mixSky(NIGHT, DAWN, dawn(f))} focus={[0, 0, -crawl(f)]} key_={{ color: mixHex("#A9C0FF", "#FFC79A", dawn(f)), power: 2.4, from: f >= T.hold ? [-9, 15, 7] : [-10, 13, -10] }} fog={[26, 120]} bloom={0.4}>
        <SlowRoad f={f} />
      </Stage>
    );
  if (f < T.arrived)
    return (
      <Stage cam={homeCam(f)} sky={mixSky(NIGHT, DAWN, dawn(f))} key_={{ color: "#A9B8FF", power: 1.15, from: [-9, 13, 12] }} fog={[24, 80]} bloom={0.35}>
        <HomeSet f={f} />
      </Stage>
    );
  return (
    <Stage cam={inboxCam(f)} sky={mixSky(NIGHT, DAWN, dawn(f))} key_={{ color: "#FFCFA6", power: 1.5, from: [-10, 13, 12] }} fog={[30, 90]} bloom={0.38}>
      <InboxSet f={f} />
    </Stage>
  );
};

export const camAt = (f: number): Cam => (f < T.arrive ? highwayCam(f) : f < T.recalc ? lotCam(f) : f < T.slow ? mapCam(f) : f < T.home ? slowCam(f) : f < T.arrived ? homeCam(f) : inboxCam(f));

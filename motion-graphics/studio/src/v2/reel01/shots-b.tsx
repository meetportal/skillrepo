import { deg } from "../../three/kit/motion";
import { DomainSlab, Envelope, Gate, Tray, usePalette } from "../objects";
import { Set3D, useShotFrame } from "../set";
import { ACCEL, EMPH, IN_OUT, type V3, arc3, track, win } from "../track";
import { ClayFire } from "./props";
import { S, t } from "./timing";

const RED_SEALS = [
  { label: "SPF", lit: 1 },
  { label: "DKIM", lit: 1 },
  { label: "DMARC", lit: 1 },
];

export const GateShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const L = (abs: number) => abs - S.gate[0];
  const len = S.gate[1] - S.gate[0];
  const u = win(f, 0, 26, EMPH);
  const env = arc3([-5.5, 2.2, 7], [0, 2.1, 0.2], 0.6, u);
  const scan = win(f, 18, L(t(23)) + 2, IN_OUT);
  const verdict = win(f, L(t(23)), L(t(23)) + 6, EMPH);
  const k = f - L(t(23));
  const shake = k > 0 && k < 14 ? Math.sin(k * 2.2) * 0.12 * (1 - k / 14) : 0;
  const bounce = win(f, L(t(23)) + 4, L(t(23)) + 22, EMPH);
  return (
    <Set3D
      palette={palette}
      tone="danger"
      rimScale={0.3 + verdict}
      floorY={0}
      camera={(fr) => ({ position: [3.6 - fr * 0.01, 3.4, 20.5 - fr * 0.03], target: [0, 2.4, 0], principal: [540, 1360] })}
      whipIn={{ dir: [-3.5, -1.5, 1.5], frames: 8 }}
      whipOut={{ dir: [0, 3.5, 0], frames: 9 }}
    >
      <Gate palette={palette} scan={scan} verdict={verdict} tone="danger" />
      <group position={[env[0] + shake - bounce * 1.0, env[1] + Math.sin(Math.PI * bounce) * 0.5, env[2] + bounce * 2.0]} rotation={[deg(4) - bounce * deg(12), deg(-28) * (1 - u) - deg(8) + bounce * deg(24), bounce * deg(-10)]} scale={0.85}>
        <Envelope palette={palette} seals={RED_SEALS} sealTone="danger" />
      </group>
    </Set3D>
  );
};

export const BrandShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const L = (abs: number) => abs - S.brand[0];
  const len = S.brand[1] - S.brand[0];
  const camX = track(f, [
    { f: 0, v: -1.6 },
    { f: L(t(30)) - 2, v: -3.3 },
    { f: L(t(32)), v: -3.1 },
    { f: L(t(33)) + 6, v: 0.8 },
    { f: L(t(35)), v: 1.0 },
    { f: L(t(36)) + 6, v: 4.5 },
    { f: len, v: 4.7 },
  ]);
  const dist = track(f, [
    { f: 0, v: 17.5 },
    { f: L(t(30)), v: 16 },
    { f: len, v: 14.5 },
  ]);
  const domains = [0, 1, 2].map((i) => win(f, L(t(26)) + 6 + i * 4, L(t(26)) + 20 + i * 4, EMPH));
  const warm = win(f, L(t(26)) + 8, L(t(34)), IN_OUT);
  const inbox = win(f, L(t(33)) - 6, L(t(33)) + 8, EMPH);
  const seals = [0, 1, 2].map((i) => win(f, L(t(36)) + i * 4, L(t(36)) + i * 4 + 10, EMPH));
  return (
    <Set3D
      palette={palette}
      tone="brand"
      rimScale={1.1}
      floorY={-0.9}
      camera={() => ({ position: [camX - 0.6, 2.6, dist], target: [camX, 0.5, 0], principal: [540, 1180] })}
      whipIn={{ dir: [0, 3.5, 0], frames: 9 }}
      whipOut={{ dir: [4, 0.5, 0], frames: 8 }}
    >
      {domains.map((p, i) => (
        <group key={i} position={[-3.4, 1.2 - i * 1.25 + (1 - p) * 1.2, 0.3 - i * 0.15]} rotation-y={deg(8)} scale={0.62 + 0.28 * p}>
          {p > 0.01 ? <DomainSlab palette={palette} label={["brand.co", "brand.io", "brand.net"][i] ?? ""} good={p > 0.6 ? 1 : 0} width={3.4} warm={warm} /> : null}
        </group>
      ))}
      <group position={[0.9, -0.55 + (1 - inbox) * -1.2, 0.4]} rotation={[deg(18), deg(-6), 0]} scale={0.85 * (0.7 + 0.3 * inbox)}>
        {inbox > 0.01 ? <Tray palette={palette} tone="success" glow={inbox} /> : null}
      </group>
      {inbox > 0.01
        ? [0, 1].map((k) => (
            <group key={k} position={[0.5 + k * 0.8, -0.1 + k * 0.14 + (1 - inbox) * 2, 0.4 + k * 0.25]} rotation={[deg(-64), 0, deg(8 - k * 14)]} scale={0.55}>
              <Envelope palette={palette} />
            </group>
          ))
        : null}
      <group position={[4.6, 0.75, 0.3]} rotation={[deg(-4), deg(-12), 0]} scale={0.78}>
        <Envelope
          palette={palette}
          seals={[
            { label: "SPF", lit: seals[0] ?? 0 },
            { label: "DKIM", lit: seals[1] ?? 0 },
            { label: "DMARC", lit: seals[2] ?? 0 },
          ]}
          sealTone="success"
          glow={(seals[2] ?? 0) * 0.6}
        />
      </group>
    </Set3D>
  );
};

export const BurnShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const L = (abs: number) => abs - S.burn[0];
  const fire = win(f, 0, 8, EMPH) * (1 - win(f, L(t(41)) - 2, L(t(41)) + 10, ACCEL));
  const cool = win(f, L(t(41)), L(t(42)) + 12, EMPH);
  return (
    <Set3D
      palette={palette}
      tone={cool > 0.5 ? "success" : "danger"}
      rimScale={1}
      floorY={-0.6}
      camera={(fr) => ({ position: [-1.0 + fr * 0.015, 2.0, 13 - fr * 0.02], target: [0, 1.1, 0], principal: [540, 1180] })}
      whipIn={{ dir: [-4, -0.5, 0], frames: 8 }}
      whipOut={{ dir: [3.5, 1, -1], frames: 8 }}
    >
      {["brand.io", "brand.net"].map((name, i) => {
        const p = win(f, L(t(42)) - 2 + i * 4, L(t(42)) + 12 + i * 4, EMPH);
        return p > 0.01 ? (
          <group key={name} position={[i === 0 ? -1.12 : 1.12, -1.2 - (1 - p) * 1.2, -0.6]} rotation-y={deg(i === 0 ? 6 : -10)} scale={0.42 + 0.13 * p}>
            <DomainSlab palette={palette} label={name} good={1} width={3.3} />
          </group>
        ) : null;
      })}
      <group rotation-y={deg(-8)}>
        <DomainSlab palette={palette} label="yourbrand.com" heat={1 - cool} good={cool} width={3.3} />
        <group position={[0, 0.45, 0]}>
          <ClayFire palette={palette} strength={fire} width={3.3} />
        </group>
      </group>
    </Set3D>
  );
};

export const ScaleShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const len = S.scale[1] - S.scale[0];
  const crane = win(f, 0, len, IN_OUT);
  const count = 6;
  const done = { label: "SPF", lit: 1 };
  const sealsOk = [done, { label: "DKIM", lit: 1 }, { label: "DMARC", lit: 1 }];
  const glow = win(f, 16, len, IN_OUT);
  return (
    <Set3D
      palette={palette}
      tone="success"
      rimScale={1.2}
      floorY={0}
      camera={() => ({ position: [0, 3.6 + crane * 3, 15 - crane * 2.5], target: [0, 1.1 - crane * 0.4, -3], principal: [540, 1380] })}
      whipIn={{ dir: [-3.5, -1, 1], frames: 8 }}
    >
      <group position={[0, 0, 0]} scale={0.8}>
        <Gate palette={palette} scan={1} verdict={1} tone="success" />
      </group>
      <group position={[0, 0.05, -5]} scale={1.1}>
        <Tray palette={palette} tone="success" glow={glow} />
      </group>
      {Array.from({ length: count }, (_, i) => {
        const start = i * 5 - 6;
        const u = win(f, start, start + 22, IN_OUT);
        if (f < start) return null;
        const from: V3 = [(i % 2 ? 0.35 : -0.35), 2.2, 6];
        const mid: V3 = [0, 1.9, 0];
        const land: V3 = [0, 0.32 + i * 0.13, -5];
        const p: V3 = u < 0.45 ? arc3(from, mid, 0.3, u / 0.45) : arc3(mid, land, 0.5, (u - 0.45) / 0.55);
        const grow = win(f, start, start + 8, EMPH);
        const flat = win(f, start + 12, start + 22, IN_OUT);
        return (
          <group key={i} position={p} rotation={[deg(-90) * flat, deg(6 - (i % 3) * 5) * (1 - flat) + deg((i % 2 ? 3 : -3)) * flat, 0]} scale={0.5 * grow}>
            <Envelope palette={palette} seals={i === count - 1 ? sealsOk : []} sealTone="success" />
          </group>
        );
      })}
    </Set3D>
  );
};

import { deg } from "../../three/kit/motion";
import { DomainSlab, Envelope, Folder, usePalette } from "../objects";
import { Set3D, useShotFrame } from "../set";
import { ACCEL, EMPH, IN_OUT, type V3, arc3, track, win } from "../track";
import { WarmupSlab } from "./props";
import { S, t } from "./timing";

export const HookShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const land = 24;
  const u = win(f, 0, land, EMPH);
  const fall = win(f, 70, S.hook[1], ACCEL);
  const pos: V3 = arc3([-0.5, 0.55, 0.6], [0, 0.4, 0], 0.2, u);
  pos[1] -= fall * 7;
  const spin = -0.32 + 0.18 * u;
  const bob = Math.sin(f / 14) * 0.06 * (1 - fall);
  const nahi = win(f, t(4) - 2, t(4) + 10, EMPH);
  return (
    <Set3D
      palette={palette}
      tone={nahi > 0 ? "success" : "accent"}
      rimScale={0.6 + 0.5 * nahi}
      floorY={-1.05}
      camera={(fr) => ({ position: [0.6 - fr * 0.004, 1.4, 13.5 - fr * 0.012], target: [0, 0.4, 0], principal: [540, 1170] })}
      whipOut={{ dir: [0, -3.5, 0], frames: 8 }}
    >
      <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[deg(8) + fall * deg(70), spin, deg(-14) * (1 - u)]} scale={1.0}>
        <Envelope palette={palette} glow={nahi} seals={[]} />
      </group>
    </Set3D>
  );
};

export const SpamShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const local = (abs: number) => abs - S.spam[0];
  const land = local(t(7)) + 1;
  const drop = win(f, 0, land, ACCEL);
  const env: V3 = [0.1, 3.8 - drop * 2.5, 0.05];
  const settled = win(f, land, land + 8, EMPH);
  const squash = f >= land && f < land + 5 ? 1 - 0.06 * Math.sin(((f - land) / 5) * Math.PI) : 1;
  const open = 1 - win(f, land + 1, land + 9, EMPH);
  const pull = win(f, S.spam[1] - S.spam[0] - 10, S.spam[1] - S.spam[0], ACCEL);
  return (
    <Set3D
      palette={palette}
      tone="danger"
      rimScale={0.4 + 0.9 * settled}
      floorY={0}
      camera={(fr) => ({
        position: [0.4, 4.2 - fr * 0.01 + pull * 2, 14.5 - fr * 0.03],
        target: [0, 1.5, 0],
        principal: [540, 1210],
      })}
      whipIn={{ dir: [0, -3.5, 0], frames: 8 }}
      whipOut={{ dir: [4, 1, 0], frames: 8 }}
    >
      <group scale-y={squash}>
        <Folder palette={palette} tone="danger" label="Spam" labelWidth={2.4} open={open} scale={0.95} />
      </group>
      {drop < 1 || f < land + 3 ? (
        <group position={env} rotation={[deg(-6) + drop * deg(10), deg(4), deg(3)]} scale={0.65}>
          <Envelope palette={palette} />
        </group>
      ) : (
        <group position={[0.1, 1.3, 0.02 - settled * 0.15]} rotation={[deg(4), 0, deg(-3)]} scale={0.65}>
          <Envelope palette={palette} />
        </group>
      )}
    </Set3D>
  );
};

const SEALS = (f: number, at: [number, number, number]) => [
  { label: "SPF", lit: win(f, at[0], at[0] + 8, EMPH) },
  { label: "DKIM", lit: win(f, at[1], at[1] + 8, EMPH) },
  { label: "DMARC", lit: win(f, at[2], at[2] + 8, EMPH) },
];

export const SetupShot: React.FC = () => {
  const palette = usePalette();
  const f = useShotFrame();
  const L = (abs: number) => abs - S.setup[0];
  const len = S.setup[1] - S.setup[0];
  const camX = track(f, [
    { f: 0, v: -4.0 },
    { f: L(t(13)) + 4, v: -3.6 },
    { f: L(t(14)) - 2, v: -3.4 },
    { f: L(t(15)) + 8, v: 0.3 },
    { f: L(t(16)) - 2, v: 0.5 },
    { f: L(t(17)) + 6, v: 4.3, ease: IN_OUT },
    { f: len, v: 4.6 },
  ]);
  const dist = track(f, [
    { f: 0, v: 14.5 },
    { f: L(t(16)), v: 13 },
    { f: len, v: 12 },
  ]);
  const heat = win(f, L(t(13)) - 2, L(t(13)) + 12, EMPH) * 0.55;
  const seals = SEALS(f, [L(t(17)), L(t(18)), L(t(19))]);
  return (
    <Set3D
      palette={palette}
      tone="danger"
      rimScale={0.7}
      floorY={-0.6}
      camera={() => ({ position: [camX - 0.2, 2.4, dist], target: [camX, 0.6, 0], principal: [540, 1090] })}
      whipIn={{ dir: [-4, 1, 0], frames: 8 }}
      whipOut={{ dir: [3.5, 1.5, -1.5], frames: 8 }}
    >
      <group position={[-3.6, 0.4, 0.4]} rotation-y={deg(10)}>
        <DomainSlab palette={palette} label="yourbrand.com" heat={heat} width={3.4} />
      </group>
      <group position={[0.2, 0.15, 0.2]} rotation-y={deg(2)} scale={0.95}>
        <WarmupSlab palette={palette} level={0.14 + 0.02 * Math.sin(f / 6)} warm={0} />
      </group>
      <group position={[4.6, 0.75, 0.3]} rotation={[deg(-4), deg(-12), 0]} scale={0.78}>
        <Envelope palette={palette} seals={seals} sealTone="danger" />
      </group>
    </Set3D>
  );
};

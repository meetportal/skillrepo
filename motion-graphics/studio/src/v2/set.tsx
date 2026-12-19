import { CameraMotionBlur } from "@remotion/motion-blur";
import { createContext, useContext, type ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { ContactShadows } from "@react-three/drei";
import type { Palette, Tone } from "../three/kit/brand";
import { CameraRig } from "../three/kit/CameraRig";
import { Lights } from "../three/kit/Lights";
import { Scene3D } from "../three/kit/Scene3D";
import { IN, OUT, type V3 } from "./track";

export type Whip = { dir: V3; frames?: number };

export const PAD = 3;
const ShotClock = createContext({ offset: 0, length: 1 });

export const useShotFrame = () => {
  const { offset } = useContext(ShotClock);
  return useCurrentFrame() - offset;
};

export const useShotLength = () => useContext(ShotClock).length;

const whipOffset = (frame: number, duration: number, whipIn?: Whip, whipOut?: Whip): V3 => {
  const out: V3 = [0, 0, 0];
  if (whipIn) {
    const n = whipIn.frames ?? 7;
    const k = 1 - OUT(Math.min(1, Math.max(0, frame / n)));
    for (let i = 0; i < 3; i++) out[i] = (out[i] ?? 0) - (whipIn.dir[i] ?? 0) * k;
  }
  if (whipOut) {
    const n = whipOut.frames ?? 7;
    const k = IN(Math.min(1, Math.max(0, (frame - (duration - n)) / n)));
    for (let i = 0; i < 3; i++) out[i] = (out[i] ?? 0) + (whipOut.dir[i] ?? 0) * k;
  }
  return out;
};

export type CameraPose = { position: V3; target: V3; principal?: [number, number] };

export const Set3D: React.FC<{
  palette: Palette;
  tone: Tone;
  rimScale?: number;
  camera: (frame: number) => CameraPose;
  whipIn?: Whip;
  whipOut?: Whip;
  floorY?: number;
  children: ReactNode;
}> = ({ palette, tone, rimScale = 1, camera, whipIn, whipOut, floorY = 0, children }) => {
  const frame = useShotFrame();
  const durationInFrames = useShotLength();
  const pose = camera(frame);
  const w = whipOffset(frame, durationInFrames, whipIn, whipOut);
  const target: V3 = [pose.target[0] + w[0], pose.target[1] + w[1], pose.target[2] + w[2]];
  const position: V3 = [pose.position[0] + w[0] * 0.35, pose.position[1] + w[1] * 0.35, pose.position[2] + w[2] * 0.35];
  return (
    <Scene3D palette={palette}>
      <CameraRig palette={palette} position={position} target={target} principal={pose.principal ?? [540, 1010]} />
      <Lights palette={palette} tone={tone} rimScale={rimScale * 0.4} />
      <ContactShadows position={[0, floorY, 0]} scale={34} resolution={1024} blur={2.6} opacity={0.6} far={7} color="#060B1C" frames={Infinity} />
      {children}
    </Scene3D>
  );
};

const Fade: React.FC<{ length: number; children: ReactNode }> = ({ length, children }) => {
  const f = useShotFrame();
  const a = Math.min(1, Math.max(0, (f + PAD) / (2 * PAD)));
  const b = Math.min(1, Math.max(0, (length + PAD - f) / (2 * PAD)));
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const Shot: React.FC<{ from: number; to: number; blur?: boolean; first?: boolean; last?: boolean; children: ReactNode }> = ({
  from,
  to,
  blur = true,
  first = false,
  last = false,
  children,
}) => {
  const lead = first ? 0 : PAD;
  const tail = last ? 0 : PAD;
  const length = to - from;
  return (
    <Sequence from={from - lead} durationInFrames={length + lead + tail} layout="none">
      <ShotClock.Provider value={{ offset: lead, length }}>
        <Fade length={first || last ? 1e9 : length}>
          {blur ? (
            <CameraMotionBlur shutterAngle={180} samples={16}>
              {children}
            </CameraMotionBlur>
          ) : (
            children
          )}
        </Fade>
      </ShotClock.Provider>
    </Sequence>
  );
};

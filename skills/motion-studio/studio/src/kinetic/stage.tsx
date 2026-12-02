import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../lib/brand";

export type Kick = { at: number; amount?: number };

export const kickScale = (frame: number, kicks: Kick[]) =>
  kicks.reduce((acc, k) => {
    const t = frame - k.at;
    if (t < 0 || t > 14) return acc;
    const amount = k.amount ?? 0.05;
    return acc + amount * Math.exp(-t / 4) * (t < 2 ? t / 2 : 1);
  }, 0);

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(random(seed) * 1000)} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Backdrop: React.FC<{ tint?: string; tintAmount?: number }> = ({ tint = C.accent, tintAmount = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, 160]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.navyTop} 0%, ${C.navyBottom} 100%)` }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.border}55 2px, transparent 2px), linear-gradient(90deg, ${C.border}55 2px, transparent 2px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `0px ${drift}px`,
          maskImage: "radial-gradient(ellipse 70% 55% at 50% 50%, black 10%, transparent 75%)",
          opacity: 0.7,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, ${tint} 0%, transparent 55%)`,
          opacity: 0.16 + tintAmount * 0.3,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 55%, rgba(4,8,20,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

const POSES = [
  { r: 0, x: 0, y: 0 },
  { r: -1.4, x: -18, y: 10 },
  { r: 1.2, x: 16, y: -8 },
  { r: -0.8, x: 10, y: 14 },
  { r: 1.5, x: -14, y: -12 },
];

const travel = (frame: number, beats: number[]) => {
  let pose = POSES[0] ?? { r: 0, x: 0, y: 0 };
  let prev = pose;
  beats.forEach((at, i) => {
    if (frame < at) return;
    prev = pose;
    pose = POSES[(i + 1) % POSES.length] ?? pose;
    const p = Math.min(1, (frame - at) / 20);
    const e = 1 - (1 - p) ** 4;
    pose = { r: prev.r + (pose.r - prev.r) * e, x: prev.x + (pose.x - prev.x) * e, y: prev.y + (pose.y - prev.y) * e };
  });
  return pose;
};

export const Camera: React.FC<{ kicks: Kick[]; beats?: number[]; children: React.ReactNode }> = ({ kicks, beats = [], children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  const scale = push + kickScale(frame, kicks);
  const pose = travel(frame, beats);
  return (
    <AbsoluteFill style={{ transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.r}deg) scale(${scale})` }}>{children}</AbsoluteFill>
  );
};

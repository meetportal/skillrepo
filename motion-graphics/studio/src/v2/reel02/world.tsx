import { CameraMotionBlur } from "@remotion/motion-blur";
import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS } from "../../lib/brand";
import { type Key, type V3, track3 } from "../track";

export type Cam = { pos: V3; tilt: V3 };

export const PANEL = { w: 820, h: 780 };
const FOCUS_Y = 1130;

export const World: React.FC<{ cam: (f: number) => Cam; children: ReactNode }> = ({ cam, children }) => {
  const frame = useCurrentFrame();
  const c = cam(frame);
  const [x, y, z] = c.pos;
  const [rx, ry, rz] = c.tilt;
  return (
    <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: `490px ${FOCUS_Y}px` }}>
      <div
        style={{
          position: "absolute",
          left: 490,
          top: FOCUS_Y,
          width: 0,
          height: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${-z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translate3d(${-x}px, ${-y}px, 0px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const BlurredWorld: React.FC<{ cam: (f: number) => Cam; children: ReactNode }> = ({ cam, children }) => (
  <CameraMotionBlur shutterAngle={180} samples={10}>
    <World cam={cam}>{children}</World>
  </CameraMotionBlur>
);

export const camTrack = (keys: Key<V3>[], tilts: Key<V3>[]) => (f: number): Cam => ({ pos: track3(f, keys), tilt: track3(f, tilts) });

export const Panel: React.FC<{
  at: [number, number];
  z?: number;
  hide?: number;
  kicker: string;
  kickerColor?: string;
  focus: number;
  lit?: string;
  children: ReactNode;
}> = ({ at, z = 0, hide = 0, kicker, kickerColor = C.accent, focus, lit, children }) => {
  const dim = Math.min(1, Math.max(0, (focus - 0.08) / 0.92));
  const glow = lit ?? kickerColor;
  return (
    <div
      style={{
        position: "absolute",
        left: at[0] - PANEL.w / 2,
        top: at[1] - PANEL.h / 2,
        width: PANEL.w,
        height: PANEL.h,
        transform: `translateZ(${z}px)`,
        borderRadius: 44,
        background: "linear-gradient(160deg, #222E54 0%, #101A32 55%, #0A1226 100%)",
        border: `2px solid ${focus > 0.5 ? `${glow}66` : "rgba(255,255,255,0.07)"}`,
        boxShadow: `0 50px 100px rgba(2,6,20,0.55), 0 14px 30px rgba(2,6,20,0.35), inset 0 2px 0 rgba(255,255,255,0.07), 0 0 ${60 * focus}px ${glow}26`,
        opacity: dim * (1 - hide),
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 30%)" }} />
      <div style={{ position: "absolute", left: 48, top: 44, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: kickerColor, boxShadow: `0 0 18px ${kickerColor}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: kickerColor }}>{kicker}</div>
      </div>
      <div style={{ position: "absolute", left: 48, right: 48, top: 124, bottom: 44, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

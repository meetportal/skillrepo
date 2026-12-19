import { CameraMotionBlur } from "@remotion/motion-blur";
import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import brand from "../brand.json";
import { C, SANS, SERIF } from "../lib/brand";
import { EASE_OUT, ramp } from "../lib/motion";
import { ShadowCatcher } from "../three/kit/Backdrop";
import { Backdrop as Stage2D, Grain } from "../kinetic/stage";
import { makePalette, type BrandInput, type Palette } from "../three/kit/brand";
import { CameraRig } from "../three/kit/CameraRig";
import { roundedSlab, useDisposable } from "../three/kit/geometry";
import { Lights } from "../three/kit/Lights";
import { clay, tile } from "../three/kit/materials";
import { deg } from "../three/kit/motion";
import { Scene3D } from "../three/kit/Scene3D";

const flap = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + 0.12, h / 2 - 0.1);
  s.lineTo(w / 2 - 0.12, h / 2 - 0.1);
  s.lineTo(0, -0.12);
  s.closePath();
  return s;
};

const Envelope: React.FC<{ palette: Palette }> = ({ palette }) => {
  const slab = useDisposable(() => roundedSlab(3.2, 2.1, 0.2, { depth: 0.12, bevel: 0.05, bevelSegments: 4, curveSegments: 10 }), []);
  const top = useDisposable(() => new THREE.ExtrudeGeometry(flap(3.2, 2.1), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.03, bevelSegments: 3 }), []);
  const e = palette.three.envelope;
  return (
    <group>
      <mesh geometry={slab} castShadow receiveShadow>
        <meshStandardMaterial {...clay(palette, e.body)} />
      </mesh>
      <mesh geometry={top} position={[0, 0, 0.11]} castShadow receiveShadow>
        <meshStandardMaterial {...clay(palette, e.flap)} />
      </mesh>
      <mesh position={[0, -0.05, 0.17]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 32]} />
        <meshStandardMaterial {...tile(palette, e.seal)} />
      </mesh>
    </group>
  );
};

const World: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = useMemo(() => makePalette(brand as unknown as BrandInput, ""), []);
  const u = ramp(frame, 0, 60, EASE_OUT);
  const x = interpolate(u, [0, 1], [-9, 0]);
  const y = 1.2 + Math.sin(u * Math.PI) * 2.4 - u * 0.6;
  const z = interpolate(u, [0, 1], [-6, 2]);
  const spin = interpolate(u, [0, 1], [deg(-220), deg(-8)]);
  const camX = x * 0.35;
  return (
    <Scene3D palette={palette}>
      <CameraRig palette={palette} position={[camX, 3.5, 17]} target={[x * 0.5, y * 0.6, z * 0.3]} principal={[540, 900]} dolly={frame * 0.002} />
      <Lights palette={palette} tone="accent" />
      <ShadowCatcher palette={palette} y={-1.6} />
      <group position={[x, y, z]} rotation={[deg(10), spin, deg(-12) * (1 - u)]} scale={1.15}>
        <Envelope palette={palette} />
      </group>
    </Scene3D>
  );
};

export const Proto: React.FC<{ blur: boolean }> = ({ blur }) => {
  const frame = useCurrentFrame();
  const head = ramp(frame, 40, 52, EASE_OUT);
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Stage2D />
      {blur ? (
        <CameraMotionBlur shutterAngle={180} samples={8}>
          <World />
        </CameraMotionBlur>
      ) : (
        <World />
      )}
      <Grain />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 360 }}>
        <div style={{ overflow: "hidden", paddingBottom: 10 }}>
          <div style={{ transform: `translateY(${(1 - head) * 110}%)`, fontFamily: SANS, fontWeight: 800, fontSize: 120, color: C.text, letterSpacing: "-0.03em" }}>
            Your cold <span style={{ fontFamily: SERIF, fontStyle: "italic", color: C.accent }}>emails</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

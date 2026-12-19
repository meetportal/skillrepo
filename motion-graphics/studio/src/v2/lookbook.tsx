import { AbsoluteFill } from "remotion";
import { Backdrop as Stage2D } from "../kinetic/stage";
import { C } from "../lib/brand";
import { ShadowCatcher } from "../three/kit/Backdrop";
import { CameraRig } from "../three/kit/CameraRig";
import { Lights } from "../three/kit/Lights";
import { deg } from "../three/kit/motion";
import { Scene3D } from "../three/kit/Scene3D";
import { DomainSlab, Envelope, Folder, Gate, Tray, usePalette } from "./objects";

export const Lookbook: React.FC = () => {
  const palette = usePalette();
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Stage2D />
      <Scene3D palette={palette}>
        <CameraRig palette={palette} position={[0, 6, 30]} target={[0, 2.5, 0]} principal={[540, 960]} />
        <Lights palette={palette} tone="accent" />
        <ShadowCatcher palette={palette} y={-0.01} size={60} />
        <group position={[-2.6, 8.4, 0]} rotation={[deg(8), deg(-14), 0]}>
          <Envelope palette={palette} seals={[{ label: "SPF", lit: 1 }, { label: "DKIM", lit: 1 }, { label: "DMARC", lit: 0 }]} />
        </group>
        <group position={[3.2, 6.0, 0]} rotation-y={deg(-12)}>
          <Folder palette={palette} tone="danger" label="Spam" labelWidth={2.4} />
        </group>
        <group position={[-2.8, 4.2, 0.5]} rotation-y={deg(12)}>
          <DomainSlab palette={palette} label="yourbrand.com" heat={0.7} />
        </group>
        <group position={[-2.8, 2.6, 0.5]} rotation-y={deg(12)}>
          <DomainSlab palette={palette} label="brand.co" good={1} />
        </group>
        <group position={[3.4, 0, -1]} scale={0.7}>
          <Gate palette={palette} scan={0.5} verdict={1} tone="danger" />
        </group>
        <group position={[-2.6, 0.2, 1]} rotation-y={deg(10)} scale={0.8}>
          <Tray palette={palette} tone="success" glow={1} />
        </group>
      </Scene3D>
    </AbsoluteFill>
  );
};

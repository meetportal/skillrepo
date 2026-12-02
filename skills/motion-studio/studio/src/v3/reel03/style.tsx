import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../../lib/brand";
import { Grain } from "../../kinetic/stage";
import { GlassCanvas } from "../glass";
import { drift } from "../motion";
import { Backdrop3D, Floor, Fog, GlassEnvelope, Horizon } from "../props";
import { Glow } from "../glass";
import { Caption, DarkBackdrop, Dust, Kicker, Shafts, Vignette } from "../stage";
import { Word3D } from "../word3d";

export const STUDIO = { key: "#FFFFFF", strip: "#BFD6FF", rim: "#4A8EDB", floor: "#0A1226", base: "#03050C" };

export const StyleR3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <DarkBackdrop haze={C.brandBlueOnDark} />
      <AbsoluteFill>
        <GlassCanvas cam={{ position: [0, 0.9, 9.5], target: [0, 0.45, 0] }} studio={STUDIO} env={1.5}>
          <Backdrop3D top="#050913" bottom="#020307" haze={C.brandBlueOnDark} hazeAmount={0.6} hazeY={0.55} />
          <Horizon y={-1.25} color={C.brandBlueOnDark} opacity={0.3} />
          <Fog color="#03050B" near={8} far={19} />
          <ambientLight intensity={0.15} />
          <directionalLight position={[-3, 7, 5]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} />
          <pointLight position={[3, 1.5, -2]} intensity={14} color={C.brandBlueOnDark} distance={12} />
          <Floor y={-1.25} line="#2A4B86" gridAmount={0.22} />
          <Word3D text="PROBLEM" at={4} frame={f} height={1.3} maxWidth={2.75} position={[0, 1.45, -0.9]} style={{ top: "#FFFFFF", bottom: "#8E9DBA" }} sheenAt={20} />
          <group position={[0.15, 0.52 + drift(f, 1, 0.06), 0.3]} rotation={[0.24, -0.62 + drift(f, 3, 0.05), 0.12]} scale={0.72}>
            <Glow color="#6FA8FF" size={4.2} opacity={0.5} position={[0, 0, -0.6]} />
            <GlassEnvelope glass={{ tint: "#FFFFFF", attenuation: "#B8D2FF", distance: 5, thickness: 1.4, iridescence: 0.6, dispersion: 0.6, roughness: 0.04 }} core={C.brandBlueOnDark} />
          </group>
        </GlassCanvas>
      </AbsoluteFill>
      <Shafts color="#9CC2FF" />
      <Dust />
      <Kicker parts={[{ text: "your emails aren't the" }]} at={0} out={999} top={392} />
      <Caption words={[{ text: "Your", at: 0 }, { text: "emails", at: 0 }, { text: "aren't", at: 0 }, { text: "the", at: 0 }, { text: "problem.", at: 0, accent: C.accent }]} out={999} />
      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};

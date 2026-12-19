import { useMemo } from "react";
import * as THREE from "three";
import { extrudeShape, roundedSlab, useDisposable } from "../../three/kit/geometry";
import { Label } from "../../v2/label";
import { Glow, useGlass, type GlassOpts, type V3 } from "../glass";
import { clamp, hexMix } from "../motion";
import { GlassEnvelope, Ring } from "../props";

export const BLUE_GLASS: GlassOpts = { tint: "#FFFFFF", attenuation: "#B8D2FF", distance: 5, thickness: 1.4, iridescence: 0.6, dispersion: 0.6, roughness: 0.04, emissive: "#2E5FB0", emissiveIntensity: 0.16 };

export const heatColor = (h: number) => (h < 0.5 ? hexMix("#B8D2FF", "#FFD2A8", h * 2) : hexMix("#FFD2A8", "#FFA4A0", (h - 0.5) * 2));
export const heatGlow = (h: number) => (h < 0.5 ? hexMix("#6FA8FF", "#F09C48", h * 2) : hexMix("#F09C48", "#F05468", (h - 0.5) * 2));

export const DomainTile = ({ heat = 0, glow = 0.45, label = "@", glowColor, size = 1 }: { heat?: number; glow?: number; label?: string; glowColor?: string; size?: number }) => {
  const mat = useGlass({ ...BLUE_GLASS, distance: 3.2, thickness: 1.8 });
  const geo = useDisposable(() => roundedSlab(1.5, 1.5, 0.3, { depth: 0.34, bevel: 0.09, bevelSegments: 6, curveSegments: 16 }), []);
  mat.attenuationColor.set(heatColor(heat));
  mat.attenuationDistance = 3.2 + heat * 3;
  mat.emissive.set(heat > 0.02 ? heatGlow(heat) : "#2E5FB0");
  mat.emissiveIntensity = 0.12 + heat * 0.08;
  mat.color.set(hexMix("#FFFFFF", "#FFE4D6", heat));
  const g = glowColor ?? heatGlow(heat);
  return (
    <group scale={size}>
      <Glow color={g} size={3.6 + heat * 1.4} opacity={glow + heat * 0.7} position={[0, 0, -0.5]} />
      <mesh geometry={geo} material={mat} castShadow />
      <Label text={label} size={0.62} color="#FFFFFF" weight={700} position={[0, 0.02, 0.27]} />
    </group>
  );
};

export const MiniEnvelope = ({ scale = 0.26, core = "#4A8EDB", inner = "#2E5FB0" }: { scale?: number; core?: string; inner?: string }) => (
  <GlassEnvelope glass={BLUE_GLASS} core={core} coreAmount={0.6} scale={scale} inner={{ color: inner, amount: 0.35 }} />
);

export const Cracks = ({ amount, color }: { amount: number; color: string }) => {
  const geo = useDisposable(() => {
    const pts: number[] = [];
    const seeds: [number, number, number][] = [
      [0.1, 0.05, 0.7],
      [-0.05, 0.08, 2.4],
      [0.02, -0.06, 4.1],
      [0.08, 0.02, 5.4],
    ];
    seeds.forEach(([x, y, a]) => {
      let cx = x;
      let cy = y;
      let ang = a;
      for (let i = 0; i < 6; i++) {
        const len = 0.09 + ((i * 37 + a * 13) % 7) * 0.012;
        const nx = cx + Math.cos(ang) * len;
        const ny = cy + Math.sin(ang) * len;
        if (Math.abs(nx) > 0.68 || Math.abs(ny) > 0.68) break;
        pts.push(cx, cy, 0, nx, ny, 0);
        cx = nx;
        cy = ny;
        ang += (i % 2 ? 0.5 : -0.45) * (a > 3 ? -1 : 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, toneMapped: false }), [color]);
  mat.opacity = amount;
  const count = Math.floor((geo.attributes.position?.count ?? 0) * clamp(amount * 1.4));
  geo.setDrawRange(0, count - (count % 2));
  return <lineSegments geometry={geo} material={mat} position={[0, 0, 0.27]} />;
};

export const Shockwave = ({ t, color, radius = 3 }: { t: number; color: string; radius?: number }) => {
  if (t <= 0 || t >= 1) return null;
  const r = 0.2 + radius * (1 - Math.pow(1 - t, 3));
  return (
    <group rotation-x={-Math.PI / 2} scale={[r, r, 1]}>
      <Ring radius={1} tube={0.012 / Math.max(0.3, r * 0.3)} color={color} power={2} opacity={(1 - t) * 0.9} />
    </group>
  );
};

const arrowShape = () => {
  const s = new THREE.Shape();
  const w = 0.34;
  const hw = 0.78;
  const top = 1.3;
  const neck = 0.48;
  s.moveTo(-w, -1.1);
  s.lineTo(w, -1.1);
  s.lineTo(w, neck);
  s.lineTo(hw, neck);
  s.lineTo(0, top);
  s.lineTo(-hw, neck);
  s.lineTo(-w, neck);
  s.lineTo(-w, -1.1);
  return s;
};

export const GlassArrow = ({ glass }: { glass: GlassOpts }) => {
  const mat = useGlass(glass);
  const geo = useDisposable(() => extrudeShape(arrowShape(), { depth: 0.36, bevel: 0.1, bevelSegments: 6, curveSegments: 8 }), []);
  return <mesh geometry={geo} material={mat} castShadow />;
};

export const Padlock = ({ shut, glow, glass }: { shut: number; glow: string; glass: GlassOpts }) => {
  const mat = useGlass({ ...glass, roughness: 0.32, thickness: 2.4, distance: 1.4, iridescence: 0.2 });
  const geo = useDisposable(() => {
    const body = roundedSlab(1.5, 1.18, 0.2, { depth: 0.5, bevel: 0.1, bevelSegments: 6, curveSegments: 14 });
    const shackle = new THREE.TorusGeometry(0.48, 0.11, 24, 64, Math.PI);
    const leg = new THREE.CylinderGeometry(0.11, 0.11, 0.42, 24);
    return { body, shackle, leg, dispose: () => { body.dispose(); shackle.dispose(); leg.dispose(); } };
  }, []);
  const lift = (1 - shut) * 0.42;
  mat.emissive.set(glow);
  mat.emissiveIntensity = 0.3;
  return (
    <group>
      <Glow color={glow} size={4} opacity={0.55} position={[0, 0.2, -0.6]} />
      <mesh geometry={geo.body} material={mat} castShadow />
      <group position={[0, 0.59 + lift, 0]}>
        <mesh geometry={geo.shackle} material={mat} position={[0, 0.21, 0]} castShadow />
        <mesh geometry={geo.leg} material={mat} position={[-0.48, 0, 0]} />
        <mesh geometry={geo.leg} material={mat} position={[0.48, -lift * 0.0, 0]} />
      </group>
      <mesh position={[0, -0.05, 0.36]}>
        <circleGeometry args={[0.12, 32]} />
        <meshBasicMaterial color={new THREE.Color(glow).multiplyScalar(1.6)} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.22, 0.36]}>
        <planeGeometry args={[0.08, 0.26]} />
        <meshBasicMaterial color={new THREE.Color(glow).multiplyScalar(1.6)} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Chip = ({ text, lit, glass, position }: { text: string; lit: number; glass: GlassOpts; position: V3 }) => {
  const mat = useGlass(glass);
  const geo = useDisposable(() => roundedSlab(1.25, 0.5, 0.25, { depth: 0.16, bevel: 0.06, bevelSegments: 5, curveSegments: 14 }), []);
  const color = hexMix("#8FA3C8", "#30C898", lit);
  mat.attenuationColor.set(hexMix("#B8D2FF", "#8FF0CF", lit));
  return (
    <group position={position}>
      <Glow color="#30C898" size={2.2} opacity={lit * 0.55} position={[0, 0, -0.2]} />
      <mesh geometry={geo} material={mat} castShadow />
      <Label text={text} size={0.25} color={lit > 0.5 ? "#FFFFFF" : "#DCE6FA"} weight={800} position={[0.08, 0, 0.15]} />
      <mesh position={[-0.42, 0, 0.15]}>
        <circleGeometry args={[0.07, 24]} />
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1 + lit)} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Gauge = ({ value, glass }: { value: number; glass: GlassOpts }) => {
  const mat = useGlass(glass);
  const geo = useDisposable(() => {
    const disc = new THREE.CylinderGeometry(1.35, 1.35, 0.3, 96, 1);
    disc.rotateX(Math.PI / 2);
    const needle = extrudeShape(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(-0.05, 0);
        s.lineTo(0.05, 0);
        s.lineTo(0.012, 1.0);
        s.lineTo(-0.012, 1.0);
        s.lineTo(-0.05, 0);
        return s;
      })(),
      { depth: 0.04 },
    );
    return { disc, needle, dispose: () => { disc.dispose(); needle.dispose(); } };
  }, []);
  const start = Math.PI * 1.15;
  const sweep = Math.PI * 1.3;
  const zones: [string, number, number][] = [
    ["#30C898", 0, 0.55],
    ["#F4C424", 0.57, 0.78],
    ["#F05468", 0.8, 1],
  ];
  const angle = start - sweep * value;
  return (
    <group>
      <Glow color="#30C898" size={4} opacity={0.4} position={[0, 0, -0.5]} />
      <mesh geometry={geo.disc} material={mat} castShadow />
      {zones.map(([c, a, b], i) => (
        <group key={i} position={[0, 0, 0.2]} rotation-z={start - sweep * b}>
          <Ring radius={1.02} tube={0.05} color={c} power={1.4} arc={sweep * (b - a)} />
        </group>
      ))}
      <group position={[0, 0, 0.24]} rotation-z={angle - Math.PI / 2}>
        <mesh geometry={geo.needle}>
          <meshBasicMaterial color={new THREE.Color("#FFFFFF").multiplyScalar(1.4)} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.27]}>
        <circleGeometry args={[0.11, 32]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </mesh>
    </group>
  );
};

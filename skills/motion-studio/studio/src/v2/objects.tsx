import { useMemo } from "react";
import * as THREE from "three";
import brand from "../brand.json";
import { makePalette, type BrandInput, type Palette, type Tone } from "../three/kit/brand";
import { roundedSlab, useDisposable } from "../three/kit/geometry";
import { clay, tile } from "../three/kit/materials";
import { deg } from "../three/kit/motion";
import { Label } from "./label";

export const usePalette = () => useMemo(() => makePalette(brand as unknown as BrandInput, ""), []);

const mixHex = (a: string, b: string, t: number) => {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, Math.min(1, Math.max(0, t))).getHexString()}`;
};

const flapShape = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + 0.12, h / 2 - 0.1);
  s.lineTo(w / 2 - 0.12, h / 2 - 0.1);
  s.lineTo(0, -0.12);
  s.closePath();
  return s;
};

export type Seal = { label: string; lit: number };

export const Envelope: React.FC<{ palette: Palette; seals?: Seal[]; sealTone?: Tone; glow?: number }> = ({ palette, seals = [], sealTone = "success", glow = 0 }) => {
  const slab = useDisposable(() => roundedSlab(3.2, 2.1, 0.2, { depth: 0.12, bevel: 0.05, bevelSegments: 4, curveSegments: 10 }), []);
  const flap = useDisposable(
    () => new THREE.ExtrudeGeometry(flapShape(3.2, 2.1), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.03, bevelSegments: 3 }),
    [],
  );
  const chip = useDisposable(() => roundedSlab(0.92, 0.44, 0.14, { depth: 0.06, bevel: 0.015 }), []);
  const e = palette.three.envelope;
  const lit = palette.tone(sealTone);
  return (
    <group>
      <mesh geometry={slab} castShadow receiveShadow>
        <meshStandardMaterial {...clay(palette, e.body)} emissive={palette.color(e.seal)} emissiveIntensity={glow * 0.25} />
      </mesh>
      <mesh geometry={flap} position={[0, 0, 0.11]} castShadow receiveShadow>
        <meshStandardMaterial {...clay(palette, e.flap)} />
      </mesh>
      <mesh position={[0, -0.05, 0.17]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 32]} />
        <meshStandardMaterial {...tile(palette, e.seal)} />
      </mesh>
      {seals.map((s, i) => {
        const x = (i - (seals.length - 1) / 2) * 1.06;
        const on = Math.min(1, Math.max(0, s.lit));
        const bad = sealTone === "danger";
        const chipColor = bad ? mixHex(palette.color("border"), palette.color(palette.three.burnt), on) : mixHex(palette.color("border"), lit, on);
        const text = bad && on > 0.5 ? `✕ ${s.label}` : s.label;
        const ink = bad ? (on > 0.5 ? palette.tone("danger") : palette.color("muted")) : on > 0.5 ? "#FFFFFF" : palette.color("muted");
        return (
          <group key={s.label} position={[x, -0.72, 0.16 + on * 0.04]} scale={0.9 + 0.1 * on}>
            <mesh geometry={chip} castShadow>
              <meshStandardMaterial {...tile(palette, chipColor)} />
            </mesh>
            <Label text={text} size={Math.min(0.26, 0.78 / (text.length * 0.74))} weight={800} color={ink} position={[0, 0, 0.08]} />
          </group>
        );
      })}
    </group>
  );
};

export const Folder: React.FC<{ palette: Palette; tone: Tone; label: string; labelWidth: number; open?: number; scale?: number }> = ({
  palette,
  tone,
  label,
  labelWidth,
  open = 0,
  scale = 1,
}) => {
  const width = 3.4;
  const backHeight = 2.6;
  const frontHeight = 1.7;
  const gap = 0.42;
  const back = useDisposable(() => roundedSlab(width, backHeight, 0.18, { depth: 0.09, bevel: 0.03 }), []);
  const tab = useDisposable(() => roundedSlab(1.2, 0.55, 0.15, { depth: 0.09, bevel: 0.03 }), []);
  const front = useDisposable(() => roundedSlab(width + 0.1, frontHeight, 0.18, { depth: 0.09, bevel: 0.03 }), []);
  const plateWidth = labelWidth * 0.5 + 0.6;
  const plate = useDisposable(() => roundedSlab(plateWidth, 0.72, 0.16, { depth: 0.07, bevel: 0.02 }), [plateWidth]);
  const bottom = useDisposable(() => new THREE.BoxGeometry(width, 0.09, gap * 2), []);
  const slate = clay(palette, "muted");
  return (
    <group scale={scale}>
      <mesh geometry={back} position={[0, backHeight / 2, -gap]} castShadow receiveShadow>
        <meshStandardMaterial {...slate} />
      </mesh>
      <mesh geometry={tab} position={[-width / 2 + 0.68, backHeight + 0.12, -gap]} castShadow>
        <meshStandardMaterial {...slate} />
      </mesh>
      <mesh geometry={bottom} position={[0, 0.045, 0]} receiveShadow>
        <meshStandardMaterial {...slate} />
      </mesh>
      <group position={[0, 0, gap]} rotation-x={deg(-7 - open * 18)}>
        <mesh geometry={front} position={[0, frontHeight / 2, 0]} castShadow receiveShadow>
          <meshStandardMaterial {...slate} />
        </mesh>
        <mesh geometry={plate} position={[0, frontHeight * 0.5, 0.09]} castShadow>
          <meshStandardMaterial {...tile(palette, palette.three.rim.meaning[tone])} />
        </mesh>
        <Label text={label} size={0.5} color={palette.color("text")} position={[0, frontHeight * 0.5 - 0.01, 0.2]} />
      </group>
    </group>
  );
};

export const DomainSlab: React.FC<{ palette: Palette; label: string; heat?: number; good?: number; width?: number; warm?: number }> = ({ palette, label, heat = 0, good = 0, width = 4.2, warm }) => {
  const slab = useDisposable(() => roundedSlab(width, 1.1, 0.24, { depth: 0.5, bevel: 0.06, bevelSegments: 4 }), [width]);
  const led = useDisposable(() => new THREE.SphereGeometry(0.13, 24, 16), []);
  const base = mixHex(palette.color("navyTile"), palette.color(palette.three.burnt), heat);
  const ledColor = good > 0.5 ? palette.tone("success") : heat > 0.4 ? palette.tone("danger") : palette.tone("warning");
  return (
    <group>
      <mesh geometry={slab} castShadow receiveShadow>
        <meshStandardMaterial {...tile(palette, base)} emissive={palette.tone("danger")} emissiveIntensity={heat * 0.35} />
      </mesh>
      <mesh geometry={led} position={[-width / 2 + 0.4, 0, 0.36]}>
        <meshBasicMaterial color={ledColor} toneMapped={false} />
      </mesh>
      <Label text={label} size={Math.min(0.42, (width - 1.0) / (label.length * 0.56))} color={palette.color("text")} position={[0.22, warm === undefined ? 0 : 0.1, 0.38]} />
      {warm === undefined ? null : (
        <group position={[0.22, -0.3, 0.37]}>
          <mesh>
            <planeGeometry args={[width - 1.1, 0.12]} />
            <meshBasicMaterial color={palette.color("navyPanel")} toneMapped={false} />
          </mesh>
          <mesh position={[-(width - 1.1) / 2 + ((width - 1.1) * Math.max(0.04, warm)) / 2, 0, 0.005]}>
            <planeGeometry args={[(width - 1.1) * Math.max(0.04, warm), 0.12]} />
            <meshBasicMaterial color={mixHex(palette.color("accent"), palette.tone("success"), warm)} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const Gate: React.FC<{ palette: Palette; scan: number; verdict: number; tone: Tone }> = ({ palette, scan, verdict, tone }) => {
  const pillar = useDisposable(() => roundedSlab(0.6, 5.2, 0.22, { depth: 0.6, bevel: 0.05 }), []);
  const beam = useDisposable(() => roundedSlab(5.2, 0.6, 0.22, { depth: 0.6, bevel: 0.05 }), []);
  const light = palette.tone(tone);
  const idle = palette.color("brandBlueOnDark");
  const lit = mixHex(idle, light, verdict);
  const y = 4.6 - scan * 4.4;
  return (
    <group>
      <mesh geometry={pillar} position={[-2.3, 2.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...tile(palette, "navyTile")} />
      </mesh>
      <mesh geometry={pillar} position={[2.3, 2.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...tile(palette, "navyTile")} />
      </mesh>
      <mesh geometry={beam} position={[0, 5.2, 0]} castShadow>
        <meshStandardMaterial {...tile(palette, "navyTile")} />
      </mesh>
      <mesh position={[0, 5.2, 0.32]}>
        <boxGeometry args={[4.2, 0.1, 0.02]} />
        <meshBasicMaterial color={lit} toneMapped={false} />
      </mesh>
      <mesh position={[0, y, 0]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[3.8, 1.4]} />
        <meshBasicMaterial color={lit} transparent opacity={0.45 + 0.35 * verdict} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, y, 0]}>
        <boxGeometry args={[3.8, 0.09, 0.09]} />
        <meshBasicMaterial color={lit} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Tray: React.FC<{ palette: Palette; tone: Tone; glow: number }> = ({ palette, tone, glow }) => {
  const base = useDisposable(() => roundedSlab(4.4, 3.0, 0.3, { depth: 0.16, bevel: 0.04 }), []);
  const lip = useDisposable(() => new THREE.BoxGeometry(4.4, 0.5, 0.14), []);
  const side = useDisposable(() => new THREE.BoxGeometry(0.14, 0.5, 3.0), []);
  const m = tile(palette, "navyTile");
  return (
    <group>
      <mesh geometry={base} rotation-x={-Math.PI / 2} receiveShadow castShadow>
        <meshStandardMaterial {...m} emissive={palette.tone(tone)} emissiveIntensity={glow * 0.22} />
      </mesh>
      <mesh geometry={lip} position={[0, 0.25, 1.5]} castShadow>
        <meshStandardMaterial {...m} />
      </mesh>
      <Label text="Inbox" size={0.34} color={palette.tone(tone)} position={[0, 0.25, 1.58]} />
      <mesh geometry={lip} position={[0, 0.25, -1.5]} castShadow>
        <meshStandardMaterial {...m} />
      </mesh>
      <mesh geometry={side} position={[2.2, 0.25, 0]} castShadow>
        <meshStandardMaterial {...m} />
      </mesh>
      <mesh geometry={side} position={[-2.2, 0.25, 0]} castShadow>
        <meshStandardMaterial {...m} />
      </mesh>
    </group>
  );
};

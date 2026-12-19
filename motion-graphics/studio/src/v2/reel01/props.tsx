import { noise2D } from "@remotion/noise";
import * as THREE from "three";
import type { Palette } from "../../three/kit/brand";
import { roundedSlab, useDisposable } from "../../three/kit/geometry";
import { glowTexture, tile } from "../../three/kit/materials";
import { Label } from "../label";
import { useShotFrame } from "../set";

const mix = (a: string, b: string, t: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHexString()}`;

export const WarmupSlab: React.FC<{ palette: Palette; level: number; warm: number; width?: number }> = ({ palette, level, warm, width = 3.6 }) => {
  const slab = useDisposable(() => roundedSlab(width, 1.5, 0.24, { depth: 0.5, bevel: 0.06, bevelSegments: 4 }), [width]);
  const track = useDisposable(() => roundedSlab(width - 0.7, 0.3, 0.15, { depth: 0.08, bevel: 0.02 }), [width]);
  const fillW = Math.max(0.3, (width - 0.7) * Math.min(1, Math.max(0.06, level)));
  const fillGeo = useDisposable(() => roundedSlab(fillW, 0.3, 0.15, { depth: 0.1, bevel: 0.02 }), [fillW]);
  const cold = palette.color("brandBlueOnDark");
  const fill = warm > 0 ? mix(palette.color("accent"), palette.tone("success"), warm) : cold;
  return (
    <group>
      <mesh geometry={slab} castShadow receiveShadow>
        <meshStandardMaterial {...tile(palette, "navyTile")} />
      </mesh>
      <Label text="Warm-up" size={0.4} color={palette.color("text")} position={[0, 0.32, 0.38]} />
      <mesh geometry={track} position={[0, -0.32, 0.34]}>
        <meshStandardMaterial {...tile(palette, "navyPanel")} />
      </mesh>
      <mesh geometry={fillGeo} position={[-(width - 0.7) / 2 + fillW / 2, -0.32, 0.37]}>
        <meshBasicMaterial color={fill} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Fire: React.FC<{ palette: Palette; strength: number; width: number }> = ({ palette, strength, width }) => {
  const frame = useShotFrame();
  const texture = useDisposable(() => glowTexture(128, [1, 0.7, 0.35, 0.1, 0]), []);
  if (strength <= 0.01) return null;
  const count = 110;
  const life = 22;
  const hot = new THREE.Color(palette.color("warning"));
  const mid = new THREE.Color(palette.color("accent"));
  const cool = new THREE.Color(palette.color("danger"));
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const seed = i * 7.31;
        const age = ((frame + i * (life / count) * 3.7) % life) / life;
        const x = (((i * 0.618) % 1) - 0.5) * width * 0.9 + noise2D(`fx${i}`, frame / 18, seed) * 0.25;
        const center = 1 - Math.abs(((i * 0.618) % 1) - 0.5) * 2;
        const y = age * (0.9 + center * 1.6 + ((i * 0.37) % 1) * 0.6) * strength;
        const size = (0.6 - age * 0.45) * (0.7 + ((i * 0.29) % 1) * 0.5) * strength;
        const c = age < 0.4 ? hot.clone().lerp(mid, age / 0.4) : mid.clone().lerp(cool, (age - 0.4) / 0.6);
        const fade = Math.sin(Math.PI * Math.min(1, age * 1.15));
        return (
          <sprite key={i} position={[x, y, 0.15 + (i % 3) * 0.08]} scale={[size * 0.8, size * 1.9, 1]}>
            <spriteMaterial map={texture} color={c} transparent opacity={0.95 * fade} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

const teardrop = () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const v = i / 24;
    const r = Math.sin(Math.PI * Math.pow(v, 0.62)) * (1 - v) ** 0.35 * 0.5;
    pts.push(new THREE.Vector2(Math.max(0.001, r), v * 1.6));
  }
  return new THREE.LatheGeometry(pts, 40);
};

export const ClayFire: React.FC<{ palette: Palette; strength: number; width: number }> = ({ palette, strength, width }) => {
  const frame = useShotFrame();
  const geo = useDisposable(teardrop, []);
  if (strength <= 0.01) return null;
  const flames = [
    { x: 0, s: 1.25, c: "accent" },
    { x: -0.32 * width, s: 0.85, c: "accent" },
    { x: 0.3 * width, s: 0.95, c: "accent" },
    { x: -0.14 * width, s: 0.7, c: "warning" },
    { x: 0.14 * width, s: 0.75, c: "warning" },
  ];
  return (
    <group>
      {flames.map((fl, i) => {
        const n = noise2D(`cf${i}`, frame / 7, i * 2.3);
        const sy = fl.s * (1 + 0.14 * n) * strength;
        const sx = fl.s * (1 - 0.06 * n) * strength;
        const lean = noise2D(`cl${i}`, frame / 11, i) * 0.12;
        return (
          <mesh key={i} geometry={geo} position={[fl.x, 0, (i > 2 ? 0.25 : 0) + 0.05]} scale={[sx, sy, sx]} rotation-z={lean} castShadow>
            <meshStandardMaterial color={palette.color(fl.c)} emissive={palette.color(fl.c)} emissiveIntensity={0.75} roughness={0.85} metalness={0} />
          </mesh>
        );
      })}
    </group>
  );
};

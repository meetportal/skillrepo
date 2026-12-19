import { ContactShadows } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { extrudeShape, roundedRectShape, roundedSlab, useDisposable } from "../three/kit/geometry";
import { Glow, glowTexture as glowTextureRef, useGlass, type GlassOpts, type V3 } from "./glass";

const gridTexture = (line: string) => {
  const s = 1024;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const x = c.getContext("2d");
  if (!x) throw new Error("2D canvas is not available");
  x.fillStyle = "#000000";
  x.fillRect(0, 0, s, s);
  x.strokeStyle = line;
  x.lineWidth = 3;
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const p = (i / n) * s;
    x.beginPath();
    x.moveTo(p, 0);
    x.lineTo(p, s);
    x.stroke();
    x.beginPath();
    x.moveTo(0, p);
    x.lineTo(s, p);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.anisotropy = 8;
  return t;
};

const fadeTexture = () => {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const x = c.getContext("2d");
  if (!x) throw new Error("2D canvas is not available");
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "#FFFFFF");
  g.addColorStop(0.45, "#B0B0B0");
  g.addColorStop(1, "#000000");
  x.fillStyle = g;
  x.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
};

export const Floor = ({ y, line, color = "#05080F", scroll = 0, gridAmount = 0.5 }: { y: number; line: string; color?: string; scroll?: number; gridAmount?: number }) => {
  const made = useDisposable(() => {
    const map = gridTexture(line);
    const fade = fadeTexture();
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.3, emissive: new THREE.Color("#FFFFFF"), emissiveMap: map, emissiveIntensity: gridAmount, envMapIntensity: 0.35, alphaMap: fade, transparent: true, depthWrite: false });
    const geometry = new THREE.PlaneGeometry(24, 24);
    return { map, material, geometry, dispose: () => { map.dispose(); fade.dispose(); material.dispose(); geometry.dispose(); } };
  }, [line, color]);
  made.map.offset.set(0, scroll);
  made.material.emissiveIntensity = gridAmount;
  return (
    <>
      <mesh geometry={made.geometry} material={made.material} rotation-x={-Math.PI / 2} position={[0, y, -2]} receiveShadow />
      <ContactShadows position={[0, y + 0.01, 0]} scale={14} resolution={1024} blur={2.4} opacity={0.75} far={5} color="#000000" frames={Infinity} />
    </>
  );
};

export const Fog = ({ color, near, far }: { color: string; near: number; far: number }) => <fog attach="fog" args={[color, near, far]} />;

const triangle = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, 0);
  s.lineTo(w / 2 - r, 0);
  s.quadraticCurveTo(w / 2, 0, w / 2 - r * 0.7, -r * 0.7);
  s.lineTo(r * 0.7, -h + r * 0.7);
  s.quadraticCurveTo(0, -h, -r * 0.7, -h + r * 0.7);
  s.lineTo(-w / 2 + r * 0.7, -r * 0.7);
  s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
  return s;
};

export const GlassEnvelope = ({ glass, core, coreAmount = 1, flapOpen = 0, scale = 1, inner }: { glass: GlassOpts; core: string; coreAmount?: number; flapOpen?: number; scale?: number; inner?: { color: string; amount: number } }) => {
  const mat = useGlass(glass);
  if (inner) {
    mat.emissive.set(inner.color);
    mat.emissiveIntensity = inner.amount;
  }
  const geo = useDisposable(() => {
    const body = roundedSlab(2.2, 1.46, 0.16, { depth: 0.22, bevel: 0.07, bevelSegments: 6, curveSegments: 14 });
    const flap = extrudeShape(triangle(2.02, 0.86, 0.12), { depth: 0.05, bevel: 0.035, bevelSegments: 4, curveSegments: 10 });
    const inner = new THREE.PlaneGeometry(1.7, 1.0);
    return { body, flap, inner, dispose: () => { body.dispose(); flap.dispose(); inner.dispose(); } };
  }, []);
  const coreMat = useMemo(() => new THREE.MeshBasicMaterial({ color: core, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }), [core]);
  coreMat.opacity = 0.5 * coreAmount;
  return (
    <group scale={scale}>
      <mesh geometry={geo.body} material={mat} castShadow />
      <mesh geometry={geo.inner} material={coreMat} position={[0, -0.02, -0.02]} />
      <group position={[0, 0.66, 0.2]} rotation-x={-flapOpen * 2.6}>
        <mesh geometry={geo.flap} material={mat} position={[0, 0, 0.02]} castShadow />
      </group>
      <Glow color={core} size={3.4} opacity={0.32 * coreAmount} position={[0, 0, -0.3]} />
    </group>
  );
};

export const GlassTile = ({ glass, w = 1.5, h = 1.5, d = 0.32, r = 0.28, children }: { glass: GlassOpts; w?: number; h?: number; d?: number; r?: number; children?: React.ReactNode }) => {
  const mat = useGlass(glass);
  const geo = useDisposable(() => roundedSlab(w, h, r, { depth: d, bevel: 0.08, bevelSegments: 6, curveSegments: 16 }), [w, h, d, r]);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      {children}
    </group>
  );
};

export const Ring = ({ radius, tube, color, power = 1, arc = Math.PI * 2, opacity = 1 }: { radius: number; tube: number; color: string; power?: number; arc?: number; opacity?: number }) => {
  const geo = useDisposable(() => new THREE.TorusGeometry(radius, tube, 16, 160, Math.max(0.001, arc)), [radius, tube, arc]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false, transparent: true }), [color, power]);
  mat.opacity = opacity;
  return <mesh geometry={geo} material={mat} />;
};

export const Plate = ({ shape, depth, material, position }: { shape: THREE.Shape; depth: number; material: THREE.Material; position?: V3 }) => {
  const geo = useDisposable(() => extrudeShape(shape, { depth, bevel: Math.min(0.04, depth / 3), bevelSegments: 3 }), [shape, depth]);
  return <mesh geometry={geo} material={material} position={position} castShadow />;
};

export const rrShape = roundedRectShape;

const backdropTexture = (top: string, bottom: string, haze: string, hazeY: number, hazeAmount: number) => {
  const w = 512;
  const h = 1024;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  if (!x) throw new Error("2D canvas is not available");
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  x.save();
  x.translate(w / 2, h * hazeY);
  x.scale(1.6, 1);
  const r = x.createRadialGradient(0, 0, 0, 0, 0, w * 0.42);
  r.addColorStop(0, haze);
  r.addColorStop(1, "rgba(0,0,0,0)");
  x.globalAlpha = hazeAmount;
  x.fillStyle = r;
  x.fillRect(-w, -h, w * 2, h * 2);
  x.restore();
  const img = x.getImageData(0, 0, w, h);
  let seed = 3;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const n = (seed / 2147483647) * 3 - 1.5;
    img.data[i] = Math.min(255, Math.max(0, (img.data[i] ?? 0) + n));
    img.data[i + 1] = Math.min(255, Math.max(0, (img.data[i + 1] ?? 0) + n));
    img.data[i + 2] = Math.min(255, Math.max(0, (img.data[i + 2] ?? 0) + n));
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Backdrop3D = ({ top, bottom, haze, hazeY = 0.42, hazeAmount = 0.5, z = -14, size = [26, 46] }: { top: string; bottom: string; haze: string; hazeY?: number; hazeAmount?: number; z?: number; size?: [number, number] }) => {
  const made = useDisposable(() => {
    const map = backdropTexture(top, bottom, haze, hazeY, hazeAmount);
    const material = new THREE.MeshBasicMaterial({ map, fog: false, toneMapped: false });
    const geometry = new THREE.PlaneGeometry(size[0], size[1]);
    return { material, geometry, dispose: () => { map.dispose(); material.dispose(); geometry.dispose(); } };
  }, [top, bottom, haze, hazeY, hazeAmount, size[0], size[1]]);
  return <mesh geometry={made.geometry} material={made.material} position={[0, 2, z]} renderOrder={-10} />;
};

export const Horizon = ({ y, color, z = -9, opacity = 0.55 }: { y: number; color: string; z?: number; opacity?: number }) => (
  <>
    <sprite position={[0, y + 0.15, z]} scale={[34, 2.6, 1]} renderOrder={4}>
      <spriteMaterial map={glowTextureRef()} color={color} opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
    </sprite>
  </>
);

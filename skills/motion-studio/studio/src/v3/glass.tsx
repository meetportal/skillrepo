import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { useVideoConfig } from "remotion";

export type V3 = [number, number, number];

const box = (w: number, h: number, color: string, power: number, pos: V3, look: V3 = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
  mesh.position.set(...pos);
  mesh.lookAt(...look);
  return mesh;
};

export type Studio = { key: string; strip: string; rim: string; floor: string; base: string; keyPower?: number; rimPower?: number };

const buildStudio = (s: Studio) => {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(40, 48, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(s.base), side: THREE.BackSide }),
  );
  scene.add(sky);
  scene.add(box(14, 7, s.key, s.keyPower ?? 5, [-9, 12, 10]));
  scene.add(box(2.2, 16, s.strip, 3.2, [14, 2, 4]));
  scene.add(box(18, 2.4, s.rim, s.rimPower ?? 3.5, [2, 6, -14]));
  scene.add(box(30, 30, s.floor, 0.5, [0, -14, 0]));
  scene.add(box(4, 4, "#FFFFFF", 2.2, [6, 10, 12]));
  scene.add(box(16, 3, "#FFFFFF", 1.6, [0, 9, 16]));
  scene.add(box(3, 10, s.strip, 1.4, [-15, 0, 2]));
  return scene;
};

const StudioEnv = ({ studio, intensity }: { studio: Studio; intensity: number }) => {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const key = JSON.stringify(studio);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = buildStudio(studio);
    const target = pmrem.fromScene(room, 0.025);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, key, intensity]);
  return null;
};

export type Cam = { position: V3; target: V3; fov?: number; roll?: number };

const CameraSet = ({ cam }: { cam: Cam }) => {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  const apply = () => {
    camera.fov = cam.fov ?? 30;
    camera.aspect = width / height;
    camera.near = 0.1;
    camera.far = 200;
    camera.position.set(...cam.position);
    camera.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
    camera.lookAt(...cam.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

export const GlassCanvas = ({ cam, studio, env = 1, exposure = 1, children }: { cam: Cam; studio: Studio; env?: number; exposure?: number; children: ReactNode }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      dpr={1.5}
      gl={{ antialias: true, alpha: true, premultipliedAlpha: false, toneMapping: THREE.AgXToneMapping, toneMappingExposure: exposure }}
      shadows="soft"
      camera={{ fov: 30, near: 0.1, far: 200, position: [0, 0, 20] }}
    >
      <StudioEnv studio={studio} intensity={env} />
      <CameraSet cam={cam} />
      {children}
    </ThreeCanvas>
  );
};

export type GlassOpts = { tint?: string; attenuation?: string; distance?: number; thickness?: number; roughness?: number; iridescence?: number; ior?: number; dispersion?: number; emissive?: string; emissiveIntensity?: number };

export const useGlass = (o: GlassOpts) =>
  useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(o.tint ?? "#FFFFFF"),
        transmission: 1,
        thickness: o.thickness ?? 0.9,
        roughness: o.roughness ?? 0.06,
        ior: o.ior ?? 1.5,
        dispersion: o.dispersion ?? 0.35,
        attenuationColor: new THREE.Color(o.attenuation ?? "#9CC4FF"),
        attenuationDistance: o.distance ?? 2.2,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        iridescence: o.iridescence ?? 0.25,
        iridescenceIOR: 1.3,
        specularIntensity: 1,
        envMapIntensity: 1.25,
        emissive: new THREE.Color(o.emissive ?? "#000000"),
        emissiveIntensity: o.emissiveIntensity ?? 0,
      }),
    [o.tint, o.attenuation, o.distance, o.thickness, o.roughness, o.iridescence, o.ior, o.dispersion, o.emissive, o.emissiveIntensity],
  );

let glowTex: THREE.Texture | null = null;
export const glowTexture = () => {
  if (glowTex) return glowTex;
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const x = c.getContext("2d");
  if (!x) throw new Error("2D canvas is not available");
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  [1, 0.5, 0.2, 0.06, 0].forEach((a, i, arr) => g.addColorStop(i / (arr.length - 1), `rgba(255,255,255,${a})`));
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  const img = x.getImageData(0, 0, size, size);
  let seed = 11;
  for (let i = 3; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    img.data[i] = Math.min(255, Math.max(0, (img.data[i] ?? 0) + ((seed / 2147483647) * 6 - 3)));
  }
  x.putImageData(img, 0, 0);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
};

export const Glow = ({ color, size, opacity, position }: { color: string; size: number; opacity: number; position: V3 }) => {
  const map = glowTexture();
  return (
    <sprite position={position} scale={[size, size, 1]} renderOrder={5}>
      <spriteMaterial map={map} color={color} opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

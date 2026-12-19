import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { useVideoConfig } from "remotion";
import { extrudeShape, roundedSlab, useDisposable } from "../../three/kit/geometry";
import { Label } from "../../v2/label";

const PX_PER_UNIT = 1920 / (2 * 20 * Math.tan((15 * Math.PI) / 180));

export const at = (x: number, y: number, z = 0): [number, number, number] => [(x - 540) / PX_PER_UNIT, (960 - y) / PX_PER_UNIT, z];
export const units = (px: number) => px / PX_PER_UNIT;

const LightEnv = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#EEF1F8"), side: THREE.BackSide })));
    const panel = (w: number, h: number, c: string, p: number, pos: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel(16, 8, "#FFFFFF", 3.2, [-8, 12, 12]);
    panel(3, 14, "#FFE9D6", 2, [14, 0, 6]);
    panel(14, 3, "#D6E4FF", 2, [0, -10, 8]);
    panel(10, 10, "#FFFFFF", 1.2, [0, 4, -14]);
    panel(18, 2.2, "#FFFFFF", 4.5, [0, 7, 18]);
    panel(2, 12, "#FFFFFF", 2.5, [-12, 0, 14]);
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(room, 0.03);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.85;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

const Cam = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  const apply = () => {
    camera.fov = 30;
    camera.aspect = width / height;
    camera.position.set(0, 0, 20);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

export const IconCanvas = ({ children }: { children: ReactNode }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} dpr={1.5} gl={{ antialias: true, alpha: true, premultipliedAlpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95 }} shadows="soft">
      <LightEnv />
      <Cam />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 8, 10]} intensity={2.2} />
      <directionalLight position={[6, 2, 6]} intensity={0.6} color="#FFE6CC" />
      <directionalLight position={[3, 4, -8]} intensity={1.8} color="#FFFFFF" />
      {children}
    </ThreeCanvas>
  );
};

export const useGloss = (color: string, opts: { transmission?: number; roughness?: number } = {}) =>
  useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(color),
        roughness: opts.roughness ?? 0.1,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        iridescence: 0.2,
        iridescenceIOR: 1.3,
        transmission: opts.transmission ?? 0,
        thickness: 1.2,
        envMapIntensity: 1.15,
      }),
    [color, opts.transmission, opts.roughness],
  );

const flapShape = (w: number, h: number, r: number) => {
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

export const GlossEnvelope = ({ color = "#7FB0F5", flap = "#A9CBFA" }: { color?: string; flap?: string }) => {
  const body = useGloss(color);
  const top = useGloss(flap);
  const geo = useDisposable(() => {
    const b = roundedSlab(2.2, 1.46, 0.22, { depth: 0.3, bevel: 0.1, bevelSegments: 6, curveSegments: 14 });
    const f = extrudeShape(flapShape(2.0, 0.86, 0.14), { depth: 0.06, bevel: 0.05, bevelSegments: 4 });
    return { b, f, dispose: () => { b.dispose(); f.dispose(); } };
  }, []);
  return (
    <group>
      <mesh geometry={geo.b} material={body} />
      <mesh geometry={geo.f} material={top} position={[0, 0.66, 0.26]} />
    </group>
  );
};

const tabShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-1.3, 0.8);
  s.lineTo(-0.55, 0.8);
  s.quadraticCurveTo(-0.4, 0.8, -0.32, 0.95);
  s.lineTo(-0.25, 1.05);
  s.quadraticCurveTo(-0.18, 1.12, -0.05, 1.12);
  s.lineTo(-1.15, 1.12);
  s.quadraticCurveTo(-1.3, 1.12, -1.3, 0.97);
  s.lineTo(-1.3, 0.8);
  return s;
};

export const GlossFolder = ({ back, front, emblem, open = 0 }: { back: string; front: string; emblem: string; open?: number }) => {
  const b = useGloss(back);
  const fr = useGloss(front, { roughness: 0.12 });
  const geo = useDisposable(() => {
    const plate = roundedSlab(2.6, 1.9, 0.2, { depth: 0.16, bevel: 0.06, bevelSegments: 5, curveSegments: 12 });
    const tab = extrudeShape(tabShape(), { depth: 0.16, bevel: 0.05, bevelSegments: 4 });
    const lid = roundedSlab(2.7, 1.6, 0.2, { depth: 0.16, bevel: 0.07, bevelSegments: 5, curveSegments: 12 });
    return { plate, tab, lid, dispose: () => { plate.dispose(); tab.dispose(); lid.dispose(); } };
  }, []);
  return (
    <group>
      <mesh geometry={geo.plate} material={b} position={[0, 0, -0.2]} />
      <mesh geometry={geo.tab} material={b} position={[0, -0.12, -0.2]} />
      <group position={[0, -0.95, 0.05]} rotation-x={-0.18 - open * 0.5}>
        <mesh geometry={geo.lid} material={fr} position={[0, 0.8, 0.05]} />
        <Label text={emblem} size={0.62} color="#FFFFFF" weight={800} position={[0, 0.78, 0.22]} />
      </group>
    </group>
  );
};

const shieldShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 1.15);
  s.quadraticCurveTo(0.55, 0.92, 1.0, 0.9);
  s.lineTo(1.0, 0.1);
  s.quadraticCurveTo(0.95, -0.75, 0, -1.2);
  s.quadraticCurveTo(-0.95, -0.75, -1.0, 0.1);
  s.lineTo(-1.0, 0.9);
  s.quadraticCurveTo(-0.55, 0.92, 0, 1.15);
  return s;
};

export const GlossShield = ({ color, mark }: { color: string; mark: string }) => {
  const m = useGloss(color);
  const geo = useDisposable(() => extrudeShape(shieldShape(), { depth: 0.36, bevel: 0.14, bevelSegments: 8, curveSegments: 24 }), []);
  return (
    <group>
      <mesh geometry={geo} material={m} />
      <Label text={mark} size={0.9} color="#FFFFFF" weight={800} position={[0, 0.02, 0.36]} />
    </group>
  );
};

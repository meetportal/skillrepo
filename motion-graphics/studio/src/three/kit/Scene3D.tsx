import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useVideoConfig } from "remotion";
import type { Palette } from "./brand";

const Environment = ({ intensity }: { intensity: number }) => {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
};

export const Scene3D = ({ palette, children, envIntensity = 0.22 }: { palette: Palette; children: ReactNode; envIntensity?: number }) => {
  const { width, height } = useVideoConfig();
  const camera = palette.three.camera;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      dpr={1.5}
      gl={{ antialias: true, alpha: true, premultipliedAlpha: false }}
      shadows="soft"
      flat
      camera={{ fov: camera.fov, near: camera.near, far: camera.far, position: [0, 0, 20] }}
    >
      <Environment intensity={envIntensity} />
      {children}
    </ThreeCanvas>
  );
};

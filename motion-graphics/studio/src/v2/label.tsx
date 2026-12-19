import * as THREE from "three";
import { useDisposable } from "../three/kit/geometry";

const PX = 160;

export const Label: React.FC<{
  text: string;
  size: number;
  color: string;
  weight?: number;
  position?: [number, number, number];
  rotationX?: number;
}> = ({ text, size, color, weight = 700, position = [0, 0, 0], rotationX = 0 }) => {
  const made = useDisposable(() => {
    const probe = document.createElement("canvas").getContext("2d");
    if (!probe) throw new Error("2D canvas is not available");
    const font = `${weight} ${PX}px Poppins`;
    probe.font = font;
    const w = Math.ceil(probe.measureText(text).width) + PX * 0.3;
    const h = Math.ceil(PX * 1.35);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas is not available");
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + PX * 0.06);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    const aspect = w / h;
    const geometry = new THREE.PlaneGeometry(size * 1.35 * aspect, size * 1.35);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
    return { geometry, material, texture, dispose: () => { geometry.dispose(); material.dispose(); texture.dispose(); } };
  }, [text, size, color, weight]);
  return <mesh geometry={made.geometry} material={made.material} position={position} rotation-x={rotationX} renderOrder={2} />;
};

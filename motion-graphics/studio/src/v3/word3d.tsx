import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { clamp, expoOut, pop, snap } from "./motion";
import type { V3 } from "./glass";

const PX = 300;

type Glyph = { ch: string; x: number; w: number; texture: THREE.CanvasTexture; material: THREE.ShaderMaterial; geometry: THREE.PlaneGeometry };

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragment = `
uniform sampler2D map;
uniform float uOpacity;
uniform float uSheen;
uniform vec3 uTint;
uniform float uTintAmount;
uniform float uGlow;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(map, vUv);
  vec3 c = mix(t.rgb, t.rgb * uTint, uTintAmount);
  float band = exp(-pow((vUv.x * 0.35 - vUv.y * 0.12 - uSheen) * 9.0, 2.0));
  c += vec3(band * 0.55);
  c *= 1.0 + uGlow;
  gl_FragColor = vec4(c, t.a * uOpacity);
  #include <colorspace_fragment>
}`;

export type WordStyle = { top: string; bottom: string; weight?: number; tracking?: number; stroke?: boolean };

const makeGlyph = (ch: string, style: WordStyle): Omit<Glyph, "x"> => {
  const font = `${style.weight ?? 900} ${PX}px Poppins`;
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) throw new Error("2D canvas is not available");
  probe.font = font;
  const adv = probe.measureText(ch).width;
  const pad = PX * 0.12;
  const w = Math.ceil(adv + pad * 2);
  const h = Math.ceil(PX * 1.3);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  const base = h * 0.79;
  const g = ctx.createLinearGradient(0, base - PX * 0.74, 0, base);
  g.addColorStop(0, style.top);
  g.addColorStop(1, style.bottom);
  if (style.stroke) {
    ctx.strokeStyle = g;
    ctx.lineWidth = PX * 0.03;
    ctx.strokeText(ch, pad, base);
  } else {
    ctx.fillStyle = g;
    ctx.fillText(ch, pad, base);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { map: { value: texture }, uOpacity: { value: 1 }, uSheen: { value: -2 }, uTint: { value: new THREE.Color("#FFFFFF") }, uTintAmount: { value: 0 }, uGlow: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const geometry = new THREE.PlaneGeometry(w / PX, h / PX);
  return { ch, w: adv / PX, texture, material, geometry };
};

export type Entrance = "slam" | "flip" | "rise" | "none";

export type WordProps = {
  text: string;
  at: number;
  frame: number;
  height: number;
  position: V3;
  style: WordStyle;
  entrance?: Entrance;
  stagger?: number;
  out?: number;
  exit?: "drop" | "fade" | "flipOut";
  sheenAt?: number;
  tint?: string;
  tintAt?: number;
  maxWidth?: number;
  glow?: number;
  rotationY?: number;
};

export const Word3D = (p: WordProps) => {
  const glyphs = useMemo(() => {
    const tracking = p.style.tracking ?? -0.035;
    let cursor = 0;
    const list = [...p.text].map((ch) => {
      const g = makeGlyph(ch, p.style);
      const item = { ...g, x: cursor + g.w / 2 };
      cursor += g.w + tracking;
      return item;
    });
    const total = cursor - tracking;
    return { list: list.map((g) => ({ ...g, x: g.x - total / 2 })), total };
  }, [p.text, p.style.top, p.style.bottom, p.style.weight, p.style.tracking, p.style.stroke]);
  useEffect(
    () => () =>
      glyphs.list.forEach((g) => {
        g.texture.dispose();
        g.material.dispose();
        g.geometry.dispose();
      }),
    [glyphs],
  );
  const fit = p.maxWidth ? Math.min(p.height, p.maxWidth / glyphs.total) : p.height;
  const f = p.frame;
  const stagger = p.stagger ?? 2;
  const entrance = p.entrance ?? "slam";
  return (
    <group position={p.position} scale={fit} rotation-y={p.rotationY ?? 0}>
      {glyphs.list.map((g, i) => {
        const local = f - (p.at + i * stagger);
        let sx = 1;
        let y = 0;
        let z = 0;
        let rx = 0;
        let op = clamp(local / 5);
        if (entrance === "slam") {
          const s = snap(local);
          sx = 1.3 - 0.3 * s;
          z = (1 - s) * 0.9;
          op = clamp(local / 3);
        } else if (entrance === "flip") {
          const s = pop(local);
          rx = (1 - s) * -1.6;
          y = (1 - clamp(expoOut(clamp(local / 12)))) * -0.35;
          op = clamp(local / 4);
        } else if (entrance === "rise") {
          const s = expoOut(clamp(local / 16));
          y = (1 - s) * -0.5;
          op = clamp(local / 6);
        }
        if (local < 0 && entrance !== "none") op = 0;
        if (p.out !== undefined) {
          const o = f - (p.out + i * stagger * 0.5);
          if (p.exit === "flipOut") {
            const e = clamp(o / 7);
            rx += e * e * 1.5;
            op *= 1 - clamp((o - 2) / 5);
          } else if (p.exit === "drop") {
            const e = clamp(o / 8);
            y -= e * e * 0.6;
            op *= 1 - e;
          } else {
            op *= 1 - clamp(o / 6);
          }
        }
        g.material.uniforms.uOpacity!.value = op;
        g.material.transparent = op < 0.995;
        g.material.alphaToCoverage = op >= 0.995;
        g.material.depthWrite = op >= 0.995;
        g.material.uniforms.uSheen!.value = p.sheenAt === undefined ? -2 : -0.6 + clamp((f - p.sheenAt) / 22) * 2.2 - g.x * 0.35;
        g.material.uniforms.uTint!.value.set(p.tint ?? "#FFFFFF");
        g.material.uniforms.uTintAmount!.value = p.tint && p.tintAt !== undefined ? clamp((f - p.tintAt - i) / 6) : 0;
        g.material.uniforms.uGlow!.value = p.glow ?? 0;
        return (
          <mesh key={i} geometry={g.geometry} material={g.material} position={[entrance === "slam" ? g.x * sx : g.x, y, z]} rotation-x={rx} scale={[sx, sx, 1]} visible={op > 0.002} renderOrder={1} />
        );
      })}
    </group>
  );
};

import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number; dy?: number };
export const W = 1080;
export const H = 1920;
export const DPR = 1.25;

const cache = new Map<string, unknown>();
export const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const applyCam = (camera: THREE.PerspectiveCamera, cam: Cam) => {
  camera.fov = cam.fov;
  camera.aspect = W / H;
  camera.near = 0.1;
  camera.far = 700;
  camera.up.set(0, 1, 0);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.look);
  if (cam.roll) camera.rotateZ((cam.roll * Math.PI) / 180);
  camera.setViewOffset(W, H, 0, -(cam.dy ?? 0), W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
};

export const project = (cam: Cam, p: V3): [number, number] => {
  const camera = once("projector", () => new THREE.PerspectiveCamera());
  applyCam(camera, cam);
  const v = new THREE.Vector3(...p).project(camera);
  return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H];
};

const canvasTexture = (cw: number, ch: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("no 2d canvas");
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

const Rig: React.FC<{ cam: Cam; exposure: number; bloom: number }> = ({ cam, exposure, bloom }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const post = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    const target = new THREE.WebGLRenderTarget(W * DPR, H * DPR, { samples: 4, type: THREE.HalfFloatType });
    const composer = new EffectComposer(gl, target);
    composer.setPixelRatio(DPR);
    composer.setSize(W, H);
    composer.addPass(new RenderPass(scene, camera));
    const glow = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.7, 1.25);
    composer.addPass(glow);
    composer.addPass(new OutputPass());
    return { composer, glow };
  }, [gl, scene, camera]);
  scene.environmentIntensity = 0.16;
  useFrame(() => {
    applyCam(camera, cam);
    gl.toneMappingExposure = exposure;
    post.glow.strength = bloom;
    post.composer.render(1 / 30);
  }, 1);
  return null;
};

const ShadowAll: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      let flat = false;
      for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.userData.flat) flat = true;
      m.castShadow = !flat;
      m.receiveShadow = true;
    });
  });
  return null;
};

export type Sky = { top: string; mid: string; horizon: string };

const Dome: React.FC<{ sky: Sky; at: V3 }> = ({ sky, at }) => {
  const geo = once("dome", () => new THREE.SphereGeometry(500, 32, 48));
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } },
        vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "varying vec3 p; uniform vec3 a; uniform vec3 b; uniform vec3 c; void main(){ float h = max(0.0,p.y); vec3 k = mix(c,b,smoothstep(0.0,0.16,h)); k = mix(k,a,smoothstep(0.12,0.5,h)); gl_FragColor = vec4(k,1.0); }",
      }),
    [],
  );
  mat.uniforms.a!.value.set(sky.top);
  mat.uniforms.b!.value.set(sky.mid);
  mat.uniforms.c!.value.set(sky.horizon);
  return <mesh geometry={geo} material={mat} position={at} userData={{ flat: true }} renderOrder={-10} />;
};

export const Stage: React.FC<{
  cam: Cam;
  sky: Sky;
  fog?: [number, number];
  exposure?: number;
  bloom?: number;
  key_?: { color: string; power: number; from?: V3 };
  fill?: number;
  focus?: V3;
  spread?: number;
  children: React.ReactNode;
}> = ({ cam, sky, fog = [26, 130], exposure = 1.15, bloom = 0.5, key_ = { color: "#A9C0FF", power: 2.1 }, fill = 1, focus = [0, 0, 0], spread = 18, children }) => {
  const from = key_.from ?? [-9, 15, 7];
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...focus);
  target.updateMatrixWorld();
  return (
    <ThreeCanvas width={W} height={H} dpr={DPR} gl={{ antialias: false, toneMapping: THREE.NeutralToneMapping }} shadows="percentage">
      <Rig cam={cam} exposure={exposure} bloom={bloom} />
      <ShadowAll />
      <fog attach="fog" args={[sky.horizon, fog[0], fog[1]]} />
      <Dome sky={sky} at={[cam.pos[0], 0, cam.pos[2]]} />
      <hemisphereLight args={["#6F8AD8", "#141B33", 1.15 * fill]} />
      <primitive object={target} />
      <directionalLight
        target={target}
        position={[focus[0] + from[0], focus[1] + from[1], focus[2] + from[2]]}
        intensity={key_.power}
        color={key_.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-spread}
        shadow-camera-right={spread}
        shadow-camera-top={spread}
        shadow-camera-bottom={-spread}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
      {children}
    </ThreeCanvas>
  );
};

export const std = (color: string, o: { rough?: number; metal?: number; glow?: number; emissive?: string } = {}) =>
  once(`std-${color}-${JSON.stringify(o)}`, () => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, emissive: o.emissive ?? color, emissiveIntensity: o.glow ?? 0 }));

export const lit = (color: string, power = 1) =>
  once(`lit-${color}-${power.toFixed(2)}`, () => {
    const c = new THREE.Color(color).multiplyScalar(power);
    return new THREE.MeshBasicMaterial({ color: c });
  });

export const rbox = (w: number, h: number, d: number, r = 0.08) => once(`rb-${w}-${h}-${d}-${r}`, () => new RoundedBoxGeometry(w, h, d, 5, r));
export const box = (w: number, h: number, d: number) => once(`bx-${w}-${h}-${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cyl = (a: number, b: number, h: number, s = 32) => once(`cy-${a}-${b}-${h}-${s}`, () => new THREE.CylinderGeometry(a, b, h, s));
export const plane = (w: number, h: number) => once(`pl-${w}-${h}`, () => new THREE.PlaneGeometry(w, h));
export const orb = (r: number) => once(`or-${r}`, () => new THREE.SphereGeometry(r, 32, 24));

const glowTexture = () =>
  once("glowtex", () =>
    canvasTexture(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.25, "rgba(255,255,255,0.5)");
      g.addColorStop(0.55, "rgba(255,255,255,0.14)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }),
  );

export const Pool: React.FC<{ at: V3; w: number; d?: number; color: string; power?: number; upright?: boolean; ry?: number }> = ({ at, w, d = w, color, power = 0.5, upright = false, ry = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), []);
  mat.color.set(color).multiplyScalar(power);
  return (
    <group position={at} rotation-y={ry} userData={{ flat: true }}>
      <mesh geometry={plane(1, 1)} material={mat} scale={[w, d, 1]} rotation-x={upright ? 0 : -Math.PI / 2} renderOrder={6} />
    </group>
  );
};

const beamTexture = () =>
  once("beamtex", () =>
    canvasTexture(256, 512, (c) => {
      const img = c.createImageData(256, 512);
      for (let y = 0; y < 512; y++) {
        const t = 1 - y / 511;
        for (let x = 0; x < 256; x++) {
          const u = Math.abs(x / 255 - 0.5) * 2;
          const wide = 0.16 + 0.84 * t;
          const side = Math.max(0, 1 - (u / wide) ** 2);
          const a = side * side * (1 - t) ** 1.5 * Math.min(1, t * 14 + 0.25);
          const i = (y * 256 + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
          img.data[i + 3] = a * 255;
        }
      }
      c.putImageData(img, 0, 0);
    }),
  );

export const Beam: React.FC<{ power: number; color?: string; length?: number }> = ({ power, color = "#FFE9C4", length = 11 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: beamTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  mat.color.set(color).multiplyScalar(power);
  return (
    <group userData={{ flat: true }}>
      <mesh geometry={plane(1, 1)} material={mat} scale={[6.4, length, 1]} position={[0, 0.045, -length / 2 - 0.95]} rotation-x={-Math.PI / 2} renderOrder={5} />
    </group>
  );
};

const PAPER = "#F4EEE2";

const paperNoise = (c: CanvasRenderingContext2D, cw: number, ch: number, seed: string, amount = 0.05) => {
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(${random(`${seed}t${i}`) > 0.5 ? "255,255,255" : "90,70,50"},${random(`${seed}a${i}`) * amount})`;
    const s = 1 + random(`${seed}s${i}`) * 5;
    c.fillRect(random(`${seed}x${i}`) * cw, random(`${seed}y${i}`) * ch, s * 3, 1);
  }
};

const airmail = (c: CanvasRenderingContext2D, x: number, y: number, len: number, t: number) => {
  c.save();
  c.beginPath();
  c.rect(x, y, len, t);
  c.clip();
  for (let k = -1; k * 60 < len + 60; k++) {
    c.fillStyle = k % 2 ? "#2F63C9" : "#E0483F";
    c.beginPath();
    c.moveTo(x + k * 60, y + t);
    c.lineTo(x + k * 60 + 34, y + t);
    c.lineTo(x + k * 60 + 34 + t * 0.8, y);
    c.lineTo(x + k * 60 + t * 0.8, y);
    c.fill();
  }
  c.restore();
};

const frontTexture = (label?: string) =>
  once(`front-${label ?? ""}`, () =>
    canvasTexture(1024, 660, (c) => {
      c.fillStyle = PAPER;
      c.fillRect(0, 0, 1024, 660);
      paperNoise(c, 1024, 660, `f${label}`);
      airmail(c, 0, 0, 1024, 34);
      if (label) {
        let size = 260;
        c.font = `750 ${size}px Geist`;
        while (c.measureText(label).width > 900) {
          size -= 4;
          c.font = `750 ${size}px Geist`;
        }
        c.letterSpacing = "-8px";
        c.fillStyle = "#17171B";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(label, 512, 260);
        return;
      }
      c.strokeStyle = "rgba(23,23,27,0.6)";
      c.lineWidth = 15;
      c.lineCap = "round";
      [
        [90, 170, 470],
        [90, 232, 380],
        [90, 294, 430],
      ].forEach(([x, y, x2]) => {
        c.beginPath();
        c.moveTo(x!, y!);
        c.lineTo(x2!, y!);
        c.stroke();
      });
      c.fillStyle = "#FFFFFF";
      c.fillRect(730, 86, 210, 250);
      c.fillStyle = "#2F63C9";
      c.fillRect(748, 104, 174, 214);
      c.fillStyle = "#F4EEE2";
      c.beginPath();
      c.arc(835, 190, 44, 0, 7);
      c.fill();
      c.fillRect(772, 262, 126, 14);
      c.fillStyle = PAPER;
      for (let i = 0; i < 9; i++) {
        for (const y of [86, 336]) {
          c.beginPath();
          c.arc(740 + i * 24, y, 7, 0, 7);
          c.fill();
        }
      }
      for (let i = 0; i < 11; i++) {
        for (const x of [730, 940]) {
          c.beginPath();
          c.arc(x, 92 + i * 24, 7, 0, 7);
          c.fill();
        }
      }
      c.strokeStyle = "rgba(23,23,27,0.45)";
      c.lineWidth = 9;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        for (let x = 560; x <= 800; x += 8) c.lineTo(x, 150 + i * 34 + Math.sin(x / 22) * 9);
        c.stroke();
      }
    }),
  );

const rearTexture = () =>
  once("rear", () =>
    canvasTexture(1024, 660, (c) => {
      c.fillStyle = "#EFE8DA";
      c.fillRect(0, 0, 1024, 660);
      paperNoise(c, 1024, 660, "rear");
      const g = c.createLinearGradient(0, 200, 0, 660);
      g.addColorStop(0, "rgba(120,96,66,0.16)");
      g.addColorStop(1, "rgba(120,96,66,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 660);
      c.lineTo(512, 300);
      c.lineTo(1024, 660);
      c.fill();
      c.strokeStyle = "rgba(110,88,60,0.5)";
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(0, 640);
      c.lineTo(440, 330);
      c.moveTo(1024, 640);
      c.lineTo(584, 330);
      c.stroke();
    }),
  );

const topTexture = (seal: string) =>
  once(`top-${seal}`, () =>
    canvasTexture(1024, 860, (c) => {
      c.fillStyle = "#F3EBDC";
      c.fillRect(0, 0, 1024, 860);
      paperNoise(c, 1024, 860, "top");
      airmail(c, 0, 0, 1024, 58);
      airmail(c, 0, 802, 1024, 58);
      c.save();
      c.translate(58, 0);
      c.rotate(Math.PI / 2);
      airmail(c, 0, 0, 860, 58);
      c.restore();
      c.save();
      c.translate(1024, 0);
      c.rotate(Math.PI / 2);
      airmail(c, 0, 0, 860, 58);
      c.restore();
      c.strokeStyle = "rgba(90,68,42,0.4)";
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(74, 786);
      c.lineTo(400, 470);
      c.moveTo(950, 786);
      c.lineTo(624, 470);
      c.stroke();
      c.shadowColor = "rgba(70,48,24,0.55)";
      c.shadowBlur = 34;
      c.shadowOffsetY = 16;
      c.fillStyle = "#FFFBF3";
      c.beginPath();
      c.moveTo(70, 70);
      c.lineTo(954, 70);
      c.lineTo(552, 520);
      c.quadraticCurveTo(512, 556, 472, 520);
      c.closePath();
      c.fill();
      c.shadowBlur = 16;
      c.shadowOffsetY = 8;
      c.fillStyle = seal;
      c.beginPath();
      c.arc(512, 500, 88, 0, 7);
      c.fill();
    }),
  );

const plateTexture = (text: string) =>
  once(`plate-${text}`, () =>
    canvasTexture(1024, 220, (c) => {
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.roundRect(0, 0, 1024, 220, 40);
      c.fill();
      c.strokeStyle = "#17171B";
      c.lineWidth = 12;
      c.beginPath();
      c.roundRect(14, 14, 996, 192, 30);
      c.stroke();
      let size = 150;
      c.font = `700 ${size}px Geist`;
      while (c.measureText(text).width > 910) {
        size -= 3;
        c.font = `700 ${size}px Geist`;
      }
      c.fillStyle = "#17171B";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, 512, 116);
    }),
  );

const flapGeo = () =>
  once("flap", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.94, 0);
    s.lineTo(0.94, 0);
    s.lineTo(0.12, -0.72);
    s.quadraticCurveTo(0, -0.81, -0.12, -0.72);
    s.lineTo(-0.94, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 12 });
  });

const glintTexture = () =>
  once("glint", () =>
    canvasTexture(512, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 512, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.42, "rgba(255,255,255,0.05)");
      g.addColorStop(0.5, "rgba(255,255,255,0.95)");
      g.addColorStop(0.58, "rgba(255,255,255,0.05)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 64);
    }),
  );

export type VanProps = {
  at?: V3;
  ry?: number;
  rx?: number;
  rz?: number;
  roll?: number;
  steer?: number;
  scale?: number;
  plate?: string;
  label?: string;
  head?: number;
  tail?: number;
  seal?: string;
  dust?: number;
  glint?: number;
  beam?: number;
};

export const Van: React.FC<VanProps> = ({ at = [0, 0, 0], ry = 0, rx = 0, rz = 0, roll = 0, steer = 0, scale = 1, plate, label, head = 1, tail = 1, seal = "#D8483D", dust = 0, glint = -1, beam = 0.42 }) => {
  const mats = useMemo(() => {
    const paper = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.62 });
    const front = new THREE.MeshStandardMaterial({ map: frontTexture(label), roughness: 0.62 });
    const rear = new THREE.MeshStandardMaterial({ map: rearTexture(), roughness: 0.7 });
    const flap = new THREE.MeshStandardMaterial({ color: "#FBF6EC", roughness: 0.6 });
    const top = new THREE.MeshStandardMaterial({ map: topTexture(seal), roughness: 0.65 });
    const headMat = new THREE.MeshBasicMaterial({ color: "#fff" });
    const tailMat = new THREE.MeshBasicMaterial({ color: "#f00" });
    const shine = new THREE.MeshBasicMaterial({ map: glintTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    return { paper, front, rear, flap, top, headMat, tailMat, shine };
  }, [label, seal]);
  const plateMat = useMemo(() => (plate ? new THREE.MeshStandardMaterial({ map: plateTexture(plate), roughness: 0.4, transparent: true, emissive: "#ffffff", emissiveMap: plateTexture(plate), emissiveIntensity: 0.16 }) : null), [plate]);
  const tone = 1 - dust * 0.5;
  mats.paper.color.set(PAPER).multiplyScalar(tone);
  mats.front.color.set("#fff").multiplyScalar(tone);
  mats.rear.color.set("#fff").multiplyScalar(tone);
  mats.flap.color.set("#FBF6EC").multiplyScalar(tone);
  mats.top.color.set("#fff").multiplyScalar(tone);
  mats.headMat.color.set("#FFF0CF").multiplyScalar(0.22 + head * 2.4);
  mats.tailMat.color.set("#FF2A1F").multiplyScalar(0.25 + tail * 1.9);
  mats.shine.map!.offset.x = 0.5 - glint;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={scale}>
      <group rotation={[rx, 0, rz]}>
        <group position={[0, 0.34, 0]}>
          <mesh geometry={rbox(2.1, 1.36, 1.8, 0.13)} material={mats.paper} position={[0, 0.72, 0]} />
          <mesh geometry={plane(1.9, 1.2)} material={mats.front} position={[0, 0.73, -0.902]} rotation-y={Math.PI} />
          <mesh geometry={plane(1.9, 1.2)} material={mats.rear} position={[0, 0.73, 0.902]} />
          <mesh geometry={plane(1.86, 1.56)} material={mats.top} position={[0, 1.402, 0]} rotation-x={-Math.PI / 2} />
          <mesh geometry={flapGeo()} material={mats.flap} position={[0, 1.33, 0.915]} />
          <mesh geometry={cyl(0.13, 0.14, 0.06)} material={std(seal, { rough: 0.35 })} position={[0, 0.66, 0.98]} rotation-x={Math.PI / 2} />
          <mesh geometry={rbox(2.02, 0.2, 1.96, 0.08)} material={std("#1B2136", { rough: 0.45 })} position={[0, 0.03, 0]} />
          {[-0.72, 0.72].map((x) => (
            <group key={x}>
              <mesh geometry={cyl(0.17, 0.17, 0.08)} material={std("#2A3150", { rough: 0.3, metal: 0.4 })} position={[x, 0.32, -0.92]} rotation-x={Math.PI / 2} />
              <mesh geometry={cyl(0.135, 0.135, 0.1)} material={mats.headMat} position={[x, 0.32, -0.93]} rotation-x={Math.PI / 2} />
              <mesh geometry={rbox(0.3, 0.13, 0.08, 0.05)} material={mats.tailMat} position={[x * 1.1, 0.2, 0.92]} />
            </group>
          ))}
          {plateMat ? (
            <>
              <mesh geometry={rbox(1.16, 0.28, 0.06, 0.05)} material={std("#0F1322")} position={[0, 0.02, 0.99]} />
              <mesh geometry={plane(1.12, 0.241)} material={plateMat} position={[0, 0.02, 1.024]} />
              <mesh geometry={rbox(1.16, 0.28, 0.06, 0.05)} material={std("#0F1322")} position={[0, 0.02, -0.99]} />
              <mesh geometry={plane(1.12, 0.241)} material={plateMat} position={[0, 0.02, -1.024]} rotation-y={Math.PI} />
            </>
          ) : null}
          {glint > -0.6 && glint < 0.6 ? <mesh geometry={plane(2.0, 1.28)} material={mats.shine} position={[0, 0.72, -0.93]} rotation-y={Math.PI} userData={{ flat: true }} /> : null}
        </group>
        {[
          [-0.84, -0.62, 1],
          [0.84, -0.62, 1],
          [-0.84, 0.62, 0],
          [0.84, 0.62, 0],
        ].map(([x, z, f], i) => (
          <group key={i} position={[x!, 0.3, z!]} rotation-y={f ? steer : 0}>
            <group rotation={[roll, 0, 0]}>
              <mesh geometry={cyl(0.3, 0.3, 0.24)} material={std("#0C0F1B", { rough: 0.85 })} rotation-z={Math.PI / 2} />
              <mesh geometry={cyl(0.15, 0.15, 0.26, 6)} material={std("#C9CFDF", { rough: 0.3, metal: 0.6 })} rotation-z={Math.PI / 2} />
            </group>
          </group>
        ))}
      </group>
      {beam > 0 ? <Beam power={head * beam} /> : null}
      <Pool at={[0, 0.05, 1.5]} w={3.2} d={2.4} color="#FF2A1F" power={tail * 0.2} />
    </group>
  );
};

export const Wet: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    {children}
    <group scale={[1, -1, 1]} userData={{ flat: true }}>
      {children}
    </group>
  </>
);

const asphalt = () =>
  once("asphalt", () => {
    const t = canvasTexture(512, 512, (c) => {
      c.fillStyle = "#8c8c8c";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 16000; i++) {
        const v = Math.floor(90 + random(`as${i}`) * 110);
        c.fillStyle = `rgba(${v},${v},${v},0.5)`;
        c.fillRect(random(`ax${i}`) * 512, random(`ay${i}`) * 512, 2, 2);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });

export const Ground: React.FC<{ w: number; d: number; at?: V3; color: string; wet?: number; rough?: number }> = ({ w, d, at = [0, 0, 0], color, wet = 0, rough = 0.6 }) => {
  const mat = useMemo(() => {
    const map = asphalt().clone();
    map.repeat.set(w / 5, d / 5);
    map.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({ map, roughness: rough, specularIntensity: 0.12, transparent: wet > 0, opacity: 1 - wet });
  }, [w, d, wet, rough]);
  mat.color.set(color).multiplyScalar(1.8);
  return <mesh geometry={plane(w, d)} material={mat} position={at} rotation-x={-Math.PI / 2} userData={{ flat: true }} renderOrder={wet > 0 ? 1 : 0} />;
};

export type Block = { x: number; z: number; w: number; d: number; h: number; ry?: number };

const facade = () =>
  once("facade", () => {
    const n = 12;
    const px = 1024 / n;
    const cell = (draw: (c: CanvasRenderingContext2D, x: number, y: number, k: string) => void, bg: string) =>
      canvasTexture(1024, 1024, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) draw(c, i * px, j * px, `${i}-${j}`);
      });
    const map = cell((c, x, y) => {
      c.fillStyle = "#5E6E9E";
      c.fillRect(x + px * 0.2, y + px * 0.2, px * 0.6, px * 0.6);
      c.fillStyle = "rgba(255,255,255,0.25)";
      c.fillRect(x + px * 0.2, y + px * 0.8, px * 0.6, 4);
    }, "#B8C2E0");
    const glow = cell((c, x, y, k) => {
      const r = random(`win${k}`);
      if (r > 0.27) return;
      const g = c.createLinearGradient(0, y, 0, y + px);
      const warm = random(`tone${k}`) > 0.25;
      g.addColorStop(0.2, warm ? "#FFDca0" : "#A9C8FF");
      g.addColorStop(0.8, warm ? "#C97A34" : "#4C74C4");
      c.globalAlpha = 0.45 + random(`al${k}`) * 0.55;
      c.fillStyle = g;
      c.fillRect(x + px * 0.2, y + px * 0.2, px * 0.6, px * 0.6);
      c.globalAlpha = 1;
    }, "#000");
    for (const t of [map, glow]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return { map, glow };
  });

const cityGeometry = (key: string, blocks: Block[]) =>
  once(`city-${key}`, () => {
    const make = (boxes: { x: number; y: number; z: number; w: number; h: number; d: number; ry: number; u: number }[]) => {
      const pos: number[] = [];
      const nor: number[] = [];
      const uv: number[] = [];
      const col: number[] = [];
      const idx: number[] = [];
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      for (const b of boxes) {
        const g = new THREE.BoxGeometry(b.w, b.h, b.d);
        m.makeRotationY(b.ry).setPosition(b.x, b.y + b.h / 2, b.z);
        g.applyMatrix4(m);
        const p = g.attributes.position as THREE.BufferAttribute;
        const n = g.attributes.normal as THREE.BufferAttribute;
        const t = g.attributes.uv as THREE.BufferAttribute;
        const base = pos.length / 3;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          pos.push(v.x, v.y, v.z);
          nor.push(n.getX(i), n.getY(i), n.getZ(i));
          const face = Math.floor(i / 4);
          const span = face < 2 ? b.d : b.w;
          const cells = Math.max(1, Math.round(span / 1.15));
          const rows = Math.max(1, Math.round(b.h / 1.25));
          uv.push(((t.getX(i) * cells) + Math.floor(b.u * 12)) / 12, (t.getY(i) * rows + Math.floor(b.u * 131) % 12) / 12);
          const lift = v.y < b.y + 0.01 ? 1.75 : 0.85;
          col.push(lift, lift * 0.96, lift * 0.95);
        }
        for (const k of Array.from(g.index!.array)) idx.push(base + k);
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      out.setIndex(idx);
      return out;
    };
    const walls = blocks.map((b, i) => ({ x: b.x, y: 0, z: b.z, w: b.w, h: b.h, d: b.d, ry: b.ry ?? 0, u: random(`${key}u${i}`) }));
    const roofs = blocks.flatMap((b, i) => {
      const ry = b.ry ?? 0;
      const cap = { x: b.x, y: b.h, z: b.z, w: b.w + 0.16, h: 0.16, d: b.d + 0.16, ry, u: 0 };
      const s = 0.25 + random(`${key}r${i}`) * 0.2;
      return b.w < 1.6 ? [cap] : [cap, { x: b.x + (random(`${key}q${i}`) - 0.5) * b.w * 0.3, y: b.h, z: b.z, w: b.w * s, h: 0.7, d: b.d * s, ry, u: 0 }];
    });
    return { walls: make(walls), roofs: make(roofs) };
  });

export const City: React.FC<{ id: string; blocks: Block[]; tint?: string; roof?: string; glow?: number }> = ({ id, blocks, tint = "#33426F", roof = "#46598F", glow = 1.1 }) => {
  const geo = cityGeometry(id, blocks);
  const mats = useMemo(() => {
    const t = facade();
    return {
      walls: new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.glow, emissive: "#ffffff", vertexColors: true, roughness: 0.7 }),
      roofs: new THREE.MeshStandardMaterial({ roughness: 0.8 }),
    };
  }, []);
  mats.walls.color.set(tint);
  mats.walls.emissiveIntensity = glow;
  mats.roofs.color.set(roof);
  return (
    <>
      <mesh geometry={geo.walls} material={mats.walls} frustumCulled={false} />
      <mesh geometry={geo.roofs} material={mats.roofs} frustumCulled={false} />
    </>
  );
};

export type Pt2 = [number, number];

export const curve = (pts: Pt2[]) => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  c.arcLengthDivisions = 400;
  return c;
};

const ribbonGeometry = (key: string, pts: Pt2[], width: number) =>
  once(`rib-${key}-${width}`, () => {
    const c = curve(pts);
    const n = 220;
    const pos: number[] = [];
    const uv: number[] = [];
    const nor: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = c.getPointAt(i / n);
      const t = c.getTangentAt(i / n);
      const nx = -t.z;
      const nz = t.x;
      pos.push(p.x + nx * width * 0.5, 0, p.z + nz * width * 0.5, p.x - nx * width * 0.5, 0, p.z - nz * width * 0.5);
      uv.push(0, i / n, 1, i / n);
      nor.push(0, 1, 0, 0, 1, 0);
      if (i < n) {
        const k = i * 2;
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return { g, length: c.getLength() };
  });

export const RoadPath: React.FC<{ id: string; pts: Pt2[]; width: number; y?: number; color: string }> = ({ id, pts, width, y = 0.02, color }) => {
  const { g } = ribbonGeometry(id, pts, width);
  return <mesh geometry={g} material={std(color, { rough: 0.9 })} position-y={y} userData={{ flat: true }} />;
};

export const Route: React.FC<{ id: string; pts: Pt2[]; width: number; y?: number; color: string; tail?: string; from?: number; to?: number; power?: number; flow?: number; halo?: number; chevrons?: number }> = ({ id, pts, width, y = 0.06, color, tail = color, from = 0, to = 1, power = 1, flow = 0, halo = 3.2, chevrons = 1 }) => {
  const core = ribbonGeometry(id, pts, width);
  const soft = ribbonGeometry(`${id}-halo`, pts, width * halo);
  const mats = useMemo(() => {
    const make = (glow: boolean) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, lo: { value: 0 }, hi: { value: 1 }, power: { value: 1 }, flow: { value: 0 }, len: { value: 1 }, wid: { value: 1 }, chev: { value: 1 } },
        vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: glow
          ? "varying vec2 v; uniform vec3 a; uniform vec3 b; uniform float lo; uniform float hi; uniform float power; void main(){ if (v.y<lo||v.y>hi) discard; float s = 1.0-abs(v.x-0.5)*2.0; vec3 k = mix(a,b,smoothstep(0.25,0.8,v.y)); gl_FragColor = vec4(k*power, s*s*0.42); }"
          : "varying vec2 v; uniform vec3 a; uniform vec3 b; uniform float lo; uniform float hi; uniform float power; uniform float flow; uniform float len; uniform float wid; uniform float chev; void main(){ if (v.y<lo||v.y>hi) discard; float e = abs(v.x-0.5)*2.0; vec3 k = mix(a,b,smoothstep(0.25,0.8,v.y)); float m = fract((v.y*len + e*wid*0.45)/(wid*3.0) - flow); float c = smoothstep(0.0,0.05,m)*(1.0-smoothstep(0.16,0.21,m))*(1.0-smoothstep(0.55,0.68,e)); vec3 col = mix(k*power, vec3(1.0)*1.1, c*0.85*chev); float al = 1.0-smoothstep(0.92,1.0,e); gl_FragColor = vec4(col, al); }",
      });
    return { core: make(false), soft: make(true) };
  }, []);
  for (const m of [mats.core, mats.soft]) {
    m.uniforms.a!.value.set(color);
    m.uniforms.b!.value.set(tail);
    m.uniforms.lo!.value = from;
    m.uniforms.hi!.value = to;
    m.uniforms.power!.value = power;
    m.uniforms.flow!.value = flow;
    m.uniforms.len!.value = core.length;
    m.uniforms.wid!.value = width;
    m.uniforms.chev!.value = chevrons;
  }
  if (to <= from) return null;
  return (
    <group userData={{ flat: true }}>
      <mesh geometry={soft.g} material={mats.soft} position-y={y} renderOrder={3} frustumCulled={false} />
      <mesh geometry={core.g} material={mats.core} position-y={y + 0.015} renderOrder={4} frustumCulled={false} />
    </group>
  );
};

const letterTexture = (text: string, weight: number) =>
  once(`let-${text}-${weight}`, () => {
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.font = `${weight} 300px Geist`;
    probe.letterSpacing = "-6px";
    const tw = Math.ceil(probe.measureText(text).width) + 60;
    const tex = canvasTexture(tw, 340, (c) => {
      c.font = `${weight} 300px Geist`;
      c.letterSpacing = "-6px";
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.fillText(text, tw / 2, 270);
    });
    return { tex, ratio: tw / 340 };
  });

export const Letters3D: React.FC<{ text: string; h: number; at: V3; ry?: number; color: string; power: number; side: string; depth?: number; weight?: number }> = ({ text, h, at, ry = 0, color, power, side, depth = 0.35, weight = 800 }) => {
  const { tex, ratio } = letterTexture(text, weight);
  const mats = useMemo(
    () => ({
      face: new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, fog: false }),
      edge: new THREE.MeshStandardMaterial({ alphaMap: null, map: tex, transparent: false, alphaTest: 0.5, roughness: 0.6 }),
    }),
    [tex],
  );
  mats.face.color.set(color).multiplyScalar(power);
  mats.edge.color.set(side);
  const layers = 14;
  return (
    <group position={at} rotation-y={ry}>
      {Array.from({ length: layers }, (_, i) => (
        <mesh key={i} geometry={plane(1, 1)} material={mats.edge} scale={[h * ratio, h, 1]} position-z={-depth + (depth * i) / layers} />
      ))}
      <mesh geometry={plane(1, 1)} material={mats.face} scale={[h * ratio, h, 1]} position-z={0.01} />
    </group>
  );
};

export const Lamp: React.FC<{ at: V3; side: number; color?: string; power?: number }> = ({ at, side, color = "#FFC98A", power = 1 }) => (
  <group position={at}>
    <mesh geometry={cyl(0.06, 0.09, 5.2, 10)} material={std("#26304F")} position={[0, 2.6, 0]} />
    <mesh geometry={rbox(1.5, 0.09, 0.12, 0.04)} material={std("#26304F")} position={[-side * 0.7, 5.2, 0]} />
    <mesh geometry={rbox(0.7, 0.07, 0.2, 0.03)} material={lit(color, 2.2 * power)} position={[-side * 1.2, 5.13, 0]} userData={{ flat: true }} />
    <Pool at={[-side * 1.6, 0.04, 0]} w={7} d={6} color={color} power={0.2 * power} />
  </group>
);

const shellTexture = () =>
  once("shell", () =>
    canvasTexture(512, 512, (c) => {
      c.fillStyle = "#D98A4A";
      c.fillRect(0, 0, 512, 512);
      c.strokeStyle = "#8A4A22";
      c.lineCap = "round";
      c.beginPath();
      for (let a = 0; a < 17; a += 0.05) {
        const r = 6 + a * 14;
        c.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r);
      }
      c.lineWidth = 17;
      c.stroke();
    }),
  );

export const Snail: React.FC<{ at: V3; f: number; scale?: number; ry?: number }> = ({ at, f, scale = 1, ry = 0 }) => {
  const creep = Math.sin(f * 0.35);
  const skin = std("#C9B98F", { rough: 0.4 });
  const body = once("snailbody", () => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.08, 1.0), new THREE.Vector3(0, 0.14, 0.4), new THREE.Vector3(0, 0.16, -0.3), new THREE.Vector3(0, 0.3, -0.8), new THREE.Vector3(0, 0.62, -0.98)]);
    const g = new THREE.TubeGeometry(c, 40, 0.19, 18, false);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      const s = Math.min(1, 0.15 + k * 2.2);
      const q = c.getPointAt(k);
      for (let j = 0; j <= 18; j++) {
        const n = i * 19 + j;
        p.setXYZ(n, q.x + (p.getX(n) - q.x) * s * 1.2, q.y + (p.getY(n) - q.y) * s, q.z + (p.getZ(n) - q.z) * s);
      }
    }
    g.computeVertexNormals();
    return g;
  });
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ map: shellTexture(), roughness: 0.35 }), []);
  return (
    <group position={at} rotation-y={ry} scale={scale}>
      <group scale={[1, 1, 1 + creep * 0.05]}>
        <mesh geometry={body} material={skin} />
        <mesh geometry={orb(0.23)} material={skin} position={[0, 0.66, -1.02]} />
        {[-0.1, 0.1].map((x) => (
          <group key={x}>
            <mesh geometry={cyl(0.025, 0.035, 0.36, 10)} material={skin} position={[x * 1.3, 0.95, -1.08]} rotation={[-0.3, 0, -x * 1.6]} />
            <mesh geometry={orb(0.06)} material={std("#17171B", { rough: 0.2 })} position={[x * 1.7, 1.13, -1.13]} />
          </group>
        ))}
        <group position={[0, 0.68, 0.12]}>
          <mesh geometry={cyl(0.56, 0.56, 0.4, 48)} material={std("#C9793B", { rough: 0.35 })} rotation-z={Math.PI / 2} />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={once("shellcap", () => new THREE.SphereGeometry(0.56, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={shell} rotation-z={(-s * Math.PI) / 2} position-x={s * 0.2} scale={[1, 0.45, 1]} />
          ))}
        </group>
      </group>
    </group>
  );
};

export const Trees: React.FC<{ spots: V3[]; color?: string }> = ({ spots, color = "#2C5A4A" }) => (
  <>
    {spots.map(([x, s, z], i) => (
      <group key={i} position={[x, 0, z]} scale={s}>
        <mesh geometry={cyl(0.08, 0.11, 0.9, 10)} material={std("#3A2C2A")} position={[0, 0.45, 0]} />
        <mesh geometry={orb(0.62)} material={std(color, { rough: 0.95 })} position={[0, 1.35, 0]} scale={[1, 1.15, 1]} />
        <mesh geometry={orb(0.42)} material={std(color, { rough: 0.95 })} position={[0.34, 1.05, 0.2]} />
      </group>
    ))}
  </>
);

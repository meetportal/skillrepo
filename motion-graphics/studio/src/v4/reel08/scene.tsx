import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { glowTexture } from "../../v3/glass";
import { clamp, expoOut, inOut, pop } from "../../v3/motion";
import { applyCam, camAt, H, W } from "./camera";
import { arcCurve, landDots, ll, quatFacing, slerpLL, type LL } from "./geo";
import { ARCS, INBOXES, ORIGIN, PAL, SENDERS, type Arc } from "./plan";
import { S, t } from "./timing";

const CamRig = ({ f }: { f: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => applyCam(camera, camAt(f));
  apply();
  useLayoutEffect(apply);
  return null;
};

const globeVert = `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const globeFrag = `
uniform vec3 uDeep;
uniform vec3 uLit;
uniform vec3 uRim;
uniform float uRimAmount;
varying vec3 vN;
varying vec3 vV;
void main() {
  vec3 L = normalize(vec3(-0.55, 0.7, 0.55));
  float d = clamp(dot(vN, L), 0.0, 1.0);
  float fr = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), 2.6);
  vec3 c = mix(uDeep, uLit, d * 0.85);
  c += uRim * fr * uRimAmount;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const atmoFrag = `
uniform vec3 uColor;
uniform float uPower;
varying vec3 vN;
varying vec3 vV;
void main() {
  float k = pow(clamp(0.72 + dot(vN, vV) * 0.9, 0.0, 1.0), 3.0);
  gl_FragColor = vec4(uColor * k * uPower, k * uPower);
  #include <colorspace_fragment>
}`;

const dotVert = `
attribute float shade;
uniform vec4 uImp[10];
uniform float uScale;
uniform float uSize;
uniform float uTime;
varying float vShade;
varying float vLight;
varying float vFace;
varying float vHit;
void main() {
  float hit = 0.0;
  for (int i = 0; i < 10; i++) {
    vec4 imp = uImp[i];
    if (imp.w < 0.0) continue;
    float d = distance(normalize(position), imp.xyz);
    float r = imp.w * 0.0045;
    hit += exp(-pow((d - r) * 70.0, 2.0)) * exp(-imp.w / 22.0) + exp(-d * 90.0) * exp(-imp.w / 10.0);
  }
  vHit = clamp(hit, 0.0, 1.5);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normalize(position));
  vec3 L = normalize(vec3(-0.55, 0.7, 0.55));
  vLight = clamp(dot(n, L), 0.0, 1.0);
  vFace = clamp(dot(n, normalize(-mv.xyz)), 0.0, 1.0);
  vShade = shade;
  float s = uSize * (1.0 + vHit * 0.7) * uScale / -mv.z;
  gl_PointSize = clamp(s, 1.0, 46.0);
  gl_Position = projectionMatrix * mv;
}`;

const dotFrag = `
uniform vec3 uLow;
uniform vec3 uHigh;
uniform float uTime;
varying float vShade;
varying float vLight;
varying float vFace;
varying float vHit;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = dot(p, p);
  float a = 1.0 - smoothstep(0.55, 1.0, r);
  float tw = 0.85 + 0.15 * sin(uTime * 0.07 + vShade * 40.0);
  vec3 c = mix(uLow, uHigh, clamp(vLight * 0.8 + vShade * 0.35, 0.0, 1.0));
  float fade = smoothstep(0.02, 0.35, vFace);
  c = mix(c * tw, vec3(0.85, 1.0, 1.0), clamp(vHit, 0.0, 1.0) * 0.8);
  gl_FragColor = vec4(c, a * fade * clamp(0.55 + 0.45 * vLight + vHit, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

const Globe = ({ f }: { f: number }) => {
  const gl = useThree((s) => s.gl);
  const dots = useMemo(() => {
    const d = landDots(0.85);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute("shade", new THREE.BufferAttribute(d.shade, 1));
    return g;
  }, []);
  const dotMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dotVert,
        fragmentShader: dotFrag,
        uniforms: { uImp: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, -1)) }, uScale: { value: 1 }, uSize: { value: 0.0105 }, uTime: { value: 0 }, uLow: { value: new THREE.Color(PAL.land) }, uHigh: { value: new THREE.Color(PAL.landHi) } },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  const globeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVert,
        fragmentShader: globeFrag,
        uniforms: { uDeep: { value: new THREE.Color(PAL.ocean) }, uLit: { value: new THREE.Color(PAL.oceanLit) }, uRim: { value: new THREE.Color(PAL.air) }, uRimAmount: { value: 0.9 } },
      }),
    [],
  );
  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVert,
        fragmentShader: atmoFrag,
        uniforms: { uColor: { value: new THREE.Color(PAL.air) }, uPower: { value: 1 } },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const s = camAt(f);
  dotMat.uniforms.uScale!.value = (H * gl.getPixelRatio()) / (2 * Math.tan((s.fov * Math.PI) / 360));
  dotMat.uniforms.uTime!.value = f;
  const imps = ARCS.map((a) => ({ a, age: f - (a.launch + a.dur) })).filter((x) => x.age >= 0 && x.age < 45).sort((p, q) => p.age - q.age).slice(0, 10);
  (dotMat.uniforms.uImp!.value as THREE.Vector4[]).forEach((v, i) => {
    const hit = imps[i];
    if (!hit) return v.set(0, 0, 0, -1);
    const n = ll(hit.a.to[0], hit.a.to[1]);
    v.set(n.x, n.y, n.z, hit.age * (hit.a.dim ? 0.7 : 1));
  });
  return (
    <group>
      <mesh material={globeMat}>
        <sphereGeometry args={[1, 128, 96]} />
      </mesh>
      <points geometry={dots} material={dotMat} renderOrder={2} />
      <mesh material={atmoMat} scale={1.16} renderOrder={1}>
        <sphereGeometry args={[1, 96, 64]} />
      </mesh>
    </group>
  );
};

const Stars = ({ f }: { f: number }) => {
  const geo = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 1800; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12543.123;
      const u = a - Math.floor(a);
      const v = b - Math.floor(b);
      const th = u * Math.PI * 2;
      const ph = Math.acos(2 * v - 1);
      p.push(Math.sin(ph) * Math.cos(th) * 60, Math.cos(ph) * 60, Math.sin(ph) * Math.sin(th) * 60);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#9DB4E8" size={2.2} sizeAttenuation={false} transparent opacity={0.45 + Math.sin(f * 0.05) * 0.05} depthWrite={false} />
    </points>
  );
};

const Dust = ({ f }: { f: number }) => {
  const geo = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 700; i++) {
      const a = Math.sin(i * 45.17) * 43758.5453;
      const b = Math.sin(i * 19.31) * 24634.6345;
      const c = Math.sin(i * 7.77) * 12345.678;
      const u = a - Math.floor(a);
      const v = b - Math.floor(b);
      const w = c - Math.floor(c);
      const th = u * Math.PI * 2;
      const ph = Math.acos(2 * v - 1);
      const r = 1.22 + w * 0.5;
      p.push(Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r, Math.sin(ph) * Math.sin(th) * r);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    return g;
  }, []);
  return (
    <points geometry={geo} rotation-y={f * 0.0016} rotation-x={0.3}>
      <pointsMaterial color="#8FC8FF" size={2.6} sizeAttenuation={false} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const arcVert = `
uniform float uR;
uniform float uThin;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position - normal * uR * (1.0 - uThin);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const arcFrag = `
uniform float uHead;
uniform float uTail;
uniform float uKeep;
uniform float uFade;
uniform float uDim;
uniform vec3 uColor;
uniform vec3 uFail;
uniform float uRed;
varying vec2 vUv;
void main() {
  float u = vUv.x;
  if (u > uHead || u < uTail) discard;
  float head = exp(-(uHead - u) * 14.0);
  float trail = max(uKeep, smoothstep(0.0, 0.5, 1.0 - (uHead - u) * 1.6));
  vec3 c = mix(uColor, uFail, uRed);
  float a = (0.22 + trail * 0.45 + head * 1.1) * uFade * uDim;
  gl_FragColor = vec4(c * (0.9 + head * 1.1), a);
  #include <colorspace_fragment>
}`;

type Built = { arc: Arc; curve: THREE.CatmullRomCurve3; geo: THREE.TubeGeometry; mat: THREE.ShaderMaterial };

const arcState = (a: Arc, f: number) => {
  const local = (f - a.launch) / a.dur;
  const head = a.fail ? clamp(local) * (0.6 + 0.4 * clamp(local)) : expoOut(clamp(local));
  const after = f - (a.launch + a.dur);
  const tail = a.keep ? 0 : clamp((f - a.launch - a.dur * 0.55) / (a.dur * 0.9));
  const fade = a.keep ? 1 - clamp((after - 40) / 20) * 0.45 : 1;
  const red = a.turnAt === undefined ? 0 : clamp((f - a.turnAt) / 6);
  return { head, tail: inOut(tail), fade, red, local };
};

const Arcs = ({ f }: { f: number }) => {
  const built = useMemo<Built[]>(
    () =>
      ARCS.map((arc) => {
        const curve = arcCurve(arc.from, arc.to, arc.lift ?? 0.55);
        const geo = new THREE.TubeGeometry(curve, 110, 0.0042 * (arc.width ?? 1), 6, false);
        const mat = new THREE.ShaderMaterial({
          vertexShader: arcVert,
          fragmentShader: arcFrag,
          uniforms: {
            uHead: { value: 0 },
            uTail: { value: 0 },
            uKeep: { value: arc.keep ? 0.6 : 0 },
            uDim: { value: arc.dim ? 0.45 : 1 },
            uFade: { value: 1 },
            uColor: { value: new THREE.Color(arc.color) },
            uFail: { value: new THREE.Color(PAL.danger) },
            uRed: { value: 0 },
            uR: { value: 0.0042 * (arc.width ?? 1) },
            uThin: { value: 1 },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        return { arc, curve, geo, mat };
      }),
    [],
  );
  const glow = glowTexture();
  const z = zoomOf(f);
  return (
    <group>
      {built.map((b, i) => {
        const s = arcState(b.arc, f);
        if (s.local <= 0 || s.tail >= 1) return null;
        b.mat.uniforms.uHead!.value = s.head;
        b.mat.uniforms.uTail!.value = s.tail;
        b.mat.uniforms.uFade!.value = s.fade;
        b.mat.uniforms.uRed!.value = s.red;
        b.mat.uniforms.uThin!.value = 0.55 + 0.45 * z;
        const hp = b.curve.getPointAt(Math.min(0.999, s.head));
        const headOn = s.local < 1.05 ? 1 : 0;
        const color = s.red > 0.5 ? PAL.danger : b.arc.color;
        return (
          <group key={i}>
            <mesh geometry={b.geo} material={b.mat} renderOrder={4} />
            {headOn ? (
              <sprite position={hp} scale={[0.085 * z * (b.arc.width ?? 1), 0.085 * z * (b.arc.width ?? 1), 1]} renderOrder={6}>
                <spriteMaterial map={glow} color={color} transparent opacity={b.arc.dim ? 0.5 : 0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </sprite>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

const Ring = ({ at, r, color, opacity, width = 0.12 }: { at: LL; r: number; color: string; opacity: number; width?: number }) => {
  const q = useMemo(() => quatFacing(at[0], at[1]), [at]);
  const p = useMemo(() => ll(at[0], at[1], 1.004), [at]);
  if (opacity <= 0.003 || r <= 0) return null;
  return (
    <mesh position={p} quaternion={q} scale={[r, r, 1]} renderOrder={5}>
      <ringGeometry args={[1 - width, 1, 72]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

const Impacts = ({ f }: { f: number }) => {
  const glow = glowTexture();
  const z = zoomOf(f);
  return (
    <group>
      {ARCS.map((a, i) => {
        const land = a.launch + a.dur;
        const k = (f - land) / 26;
        if (k < 0 || k > 1) return null;
        const red = a.turnAt !== undefined && f >= a.turnAt;
        const color = red ? PAL.danger : a.color;
        const p = ll(a.to[0], a.to[1], 1.01);
        return (
          <group key={i}>
            <Ring at={a.to} r={(0.015 + expoOut(k) * (red ? 0.08 : 0.06)) * z} color={color} opacity={(1 - k) * 0.9} width={red ? 0.26 : 0.18} />
            <sprite position={p} scale={[(red ? 0.2 : 0.1) * z * (1 - k * 0.5), (red ? 0.2 : 0.1) * z * (1 - k * 0.5), 1]} renderOrder={6}>
              <spriteMaterial map={glow} color={color} transparent opacity={(1 - k) * 0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};

export const zoomOf = (f: number) => clamp((camAt(f).pos.length() - 1) / 2.4, 0.16, 1);

export const heatOf = (f: number) => clamp((f - t(9)) / (t(19) - t(9))) * (1 - clamp((f - S.spread - 10) / 24));

const senderPos = (i: number, f: number) => {
  const s = SENDERS[i]!;
  if (i === 0) return s.at;
  const k = inOut(clamp((f - (s.arrive - 22)) / 22));
  const v = slerpLL(ORIGIN, s.at, k).normalize();
  return [Math.asin(v.y) * (180 / Math.PI), Math.atan2(v.x, v.z) * (180 / Math.PI)] as LL;
};

export const senderAt = senderPos;

export const pinScale = (i: number, f: number) => {
  const s = SENDERS[i]!;
  const heat = heatOf(f);
  const z = 0.5 + 0.5 * zoomOf(f);
  const show = i === 0 ? pop(f - 6) : pop(f - (s.arrive - 22));
  return show * (i === 0 ? 1 + heat * 0.6 : 1) * z;
};

export const pinTip = (i: number, f: number) => {
  const p = senderPos(i, f);
  return ll(p[0], p[1], 1.004 + 0.07 * pinScale(i, f));
};

const Pin = ({ at, color, scale, f, seed }: { at: LL; color: string; scale: number; f: number; seed: number }) => {
  const glow = glowTexture();
  const base = ll(at[0], at[1], 1.004);
  const tip = ll(at[0], at[1], 1.004 + 0.07 * scale);
  const q = quatFacing(at[0], at[1]);
  const breathe = 1 + Math.sin(f * 0.12 + seed) * 0.08;
  if (scale <= 0.01) return null;
  const mid = base.clone().lerp(tip, 0.5);
  return (
    <group>
      <group quaternion={q} position={mid}>
        <mesh rotation-x={Math.PI / 2} renderOrder={6}>
          <cylinderGeometry args={[0.0035, 0.0035, 0.07 * scale, 8]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
      <sprite position={tip} scale={[0.07 * scale * breathe, 0.07 * scale * breathe, 1]} renderOrder={7}>
        <spriteMaterial map={glow} color={color} transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <sprite position={tip} scale={[0.018 * scale, 0.018 * scale, 1]} renderOrder={8}>
        <spriteMaterial map={glow} color="#FFFFFF" transparent opacity={1} depthWrite={false} toneMapped={false} />
      </sprite>
      {[0, 1].map((k) => {
        const age = ((f + seed * 9 + k * 14) % 28) / 28;
        const r = 0.02 + age * 0.07;
        return (
          <mesh key={k} position={base} quaternion={q} scale={[r * scale, r * scale, 1]} renderOrder={5}>
            <ringGeometry args={[0.86, 1, 48]} />
            <meshBasicMaterial color={color} transparent opacity={(1 - age) * 0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <mesh position={base} quaternion={q} scale={[0.03 * scale * breathe, 0.03 * scale * breathe, 1]} renderOrder={5}>
        <ringGeometry args={[0.72, 1, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const heatColor = (h: number) => {
  const a = new THREE.Color(PAL.air);
  const b = new THREE.Color(PAL.warm);
  const c = new THREE.Color(PAL.danger);
  return (h < 0.5 ? a.lerp(b, h * 2) : b.lerp(c, (h - 0.5) * 2)).getStyle();
};

const Senders = ({ f }: { f: number }) => {
  const heat = heatOf(f);
  const z = 0.5 + 0.5 * zoomOf(f);
  return (
    <group>
      {SENDERS.map((s, i) => {
        const color = i === 0 ? heatColor(heat) : PAL.air;
        return <Pin key={s.domain} at={senderPos(i, f)} color={color} scale={pinScale(i, f)} f={f} seed={i * 1.7} />;
      })}
      {heat > 0.05 ? <Ring at={ORIGIN} r={(0.03 + heat * 0.05 + Math.sin(f * 0.5) * 0.004 * heat) * z} color={heatColor(heat)} opacity={heat * 0.5} width={0.3} /> : null}
    </group>
  );
};

const Inboxes = ({ f }: { f: number }) => {
  const glow = glowTexture();
  const show = clamp((f - S.spread) / 20);
  const warm = (i: number) => (i < 10 ? clamp((f - S.warm - 4 - i * 4 - 30) / 16) * (1 - clamp((f - S.auth - 30) / 30) * 0.6) : 0);
  if (show <= 0) return null;
  return (
    <group>
      {INBOXES.map((p, i) => {
        const w = warm(i);
        const color = w > 0.02 ? PAL.warm : PAL.teal;
        return (
          <group key={i}>
            <sprite position={ll(p[0], p[1], 1.006)} scale={[0.028 + w * 0.03, 0.028 + w * 0.03, 1]} renderOrder={6}>
              <spriteMaterial map={glow} color={color} transparent opacity={show * (0.75 + w * 0.25)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
            {w > 0 ? <Ring at={p} r={0.025 + w * 0.035 + Math.sin(f * 0.2 + i) * 0.004 * w} color={PAL.warm} opacity={w * 0.7} width={0.22} /> : null}
          </group>
        );
      })}
    </group>
  );
};

const AuthRings = ({ f }: { f: number }) => {
  const words = [t(32), t(33), t(35)];
  const base = ll(ORIGIN[0], ORIGIN[1], 1.04);
  const q = quatFacing(ORIGIN[0], ORIGIN[1]);
  const out = clamp((f - (S.limit + 20)) / 14);
  if (f < words[0]! - 4 || out >= 1) return null;
  return (
    <group position={base} quaternion={q}>
      {words.map((at, i) => {
        const s = pop(f - at) * (1 - out);
        if (s <= 0.001) return null;
        const r = 0.075 + i * 0.035;
        const tilt = [0.35, -0.5, 0.15][i]!;
        const spin = f * (0.03 + i * 0.012) * (i % 2 ? -1 : 1);
        const lock = clamp((f - at - 8) / 6);
        const color = lock > 0.5 ? PAL.safe : PAL.teal;
        return (
          <group key={i} rotation={[tilt, spin * 0.2, spin]} scale={s}>
            <mesh renderOrder={7}>
              <torusGeometry args={[r, 0.0024 + lock * 0.0012, 8, 120]} />
              <meshBasicMaterial color={color} transparent opacity={0.95} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            <mesh position={[r, 0, 0]} renderOrder={8}>
              <sphereGeometry args={[0.007, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Trails = ({ f }: { f: number }) => {
  return (
    <group>
      {SENDERS.slice(1).map((s, j) => {
        const i = j + 1;
        const start = s.arrive - 22;
        if (f < start || f > s.arrive + 40) return null;
        const now = senderPos(i, f);
        const fade = 1 - clamp((f - s.arrive) / 40);
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 24; k++) {
          const v = slerpLL(ORIGIN, now, k / 24).normalize().multiplyScalar(1.006);
          pts.push(v);
        }
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        return (
          <points key={i} geometry={g} renderOrder={5}>
            <pointsMaterial color={PAL.landHi} size={5} sizeAttenuation={false} transparent opacity={0.9 * fade} depthWrite={false} />
          </points>
        );
      })}
    </group>
  );
};

export const GlobeScene = ({ f }: { f: number }) => (
  <ThreeCanvas width={W} height={H} dpr={1.5} gl={{ antialias: true, alpha: false, toneMapping: THREE.NoToneMapping }} camera={{ fov: 30, near: 0.01, far: 400, position: [0, 0, 6] }}>
    <color attach="background" args={[PAL.space]} />
    <CamRig f={f} />
    <Stars f={f} />
    <Globe f={f} />
    <Dust f={f} />
    <Trails f={f} />
    <Inboxes f={f} />
    <Senders f={f} />
    <Arcs f={f} />
    <Impacts f={f} />
    <AuthRings f={f} />
  </ThreeCanvas>
);

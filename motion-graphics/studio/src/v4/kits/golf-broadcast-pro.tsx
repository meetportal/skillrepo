import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const G = {
  pine: "#0E2B21",
  pineDeep: "#071A14",
  pineLine: "rgba(248,242,226,0.14)",
  cream: "#F8F2E2",
  creamDeep: "#E9DFC6",
  gold: "#E8B54A",
  goldDeep: "#B9862A",
  red: "#D7392F",
  go: "#22A35D",
  ink: "#141712",
  white: "#FFFFFF",
  steel: "#C9CED6",
  gun: "#2B3036",
};

export type Mood = { skyTop: string; skyMid: string; skyLow: string; haze: string; sun: string; tree: string; rough: string; roughNear: string; fringe: string; green: string; stripe: string; water: string; waterDeep: string; glint: string };

export const MOOD: Record<"gold" | "amber", Mood> = {
  gold: { skyTop: "#D9874A", skyMid: "#F2B76E", skyLow: "#FFE0A3", haze: "#F7CF8E", sun: "#FFF6DC", tree: "#4A5230", rough: "#5D7F2E", roughNear: "#3E5F1E", fringe: "#6F9B33", green: "#94C24B", stripe: "#7BAA3B", water: "#2E5B63", waterDeep: "#173A42", glint: "#F6CF84" },
  amber: { skyTop: "#C4603A", skyMid: "#EE9A55", skyLow: "#FFD08A", haze: "#F5B872", sun: "#FFF0CC", tree: "#4B4428", rough: "#61782A", roughNear: "#40571B", fringe: "#78972F", green: "#A2C24A", stripe: "#88AA39", water: "#2E545C", waterDeep: "#17343B", glint: "#F8C77A" },
};

export type V3 = { x: number; y: number; z: number };
export type Lens = { x: number; y: number; z: number; yaw: number; pitch: number; F: number };
export type Pt = { x: number; y: number; s: number; z: number };

export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });

const toCam = (c: Lens, p: V3) => {
  const cy = Math.cos(c.yaw);
  const sy = Math.sin(c.yaw);
  const cp = Math.cos(c.pitch);
  const sp = Math.sin(c.pitch);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dz = p.z - c.z;
  return { x: dx * cy - dz * sy, y: dx * sy * sp + dy * cp + dz * cy * sp, z: dx * sy * cp - dy * sp + dz * cy * cp };
};

export const project = (c: Lens, p: V3): Pt | null => {
  const q = toCam(c, p);
  if (q.z < 0.05) return null;
  return { x: 540 + (c.F * q.x) / q.z, y: 960 - (c.F * q.y) / q.z, s: c.F / q.z, z: q.z };
};

export const horizonY = (c: Lens) => 960 - c.F * Math.tan(c.pitch);

export const polyPath = (c: Lens, pts: V3[], near = 0.2) => {
  const cam = pts.map((p) => toCam(c, p));
  const out: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < cam.length; i++) {
    const a = cam[i]!;
    const b = cam[(i + 1) % cam.length]!;
    const ain = a.z >= near;
    const bin = b.z >= near;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (near - a.z) / (b.z - a.z);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: near });
    }
  }
  if (out.length < 3) return "";
  return `${out.map((q, i) => `${i ? "L" : "M"}${(540 + (c.F * q.x) / q.z).toFixed(1)} ${(960 - (c.F * q.y) / q.z).toFixed(1)}`).join(" ")} Z`;
};

export const linePath = (c: Lens, pts: V3[]) => {
  let d = "";
  let pen = false;
  for (const p of pts) {
    const q = project(c, p);
    if (!q) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
    pen = true;
  }
  return d;
};

export type LensKey = { at: number } & Partial<Lens>;

export const lensAt = (f: number, keys: LensKey[], ease = EASE.inOut): Lens => {
  const base: Lens = { x: 0, y: 1.6, z: -3, yaw: 0, pitch: 0.1, F: 1200 };
  const full: (Lens & { at: number })[] = [];
  keys.forEach((k, i) => {
    const prev = i === 0 ? base : full[i - 1]!;
    full.push({ ...prev, ...k, at: k.at } as Lens & { at: number });
  });
  if (f <= full[0]!.at) return full[0]!;
  for (let i = 1; i < full.length; i++) {
    const a = full[i - 1]!;
    const b = full[i]!;
    if (f <= b.at) {
      const p = ease((f - a.at) / Math.max(1, b.at - a.at));
      const m = (k: keyof Lens) => a[k] + (b[k] - a[k]) * p;
      return { x: m("x"), y: m("y"), z: m("z"), yaw: m("yaw"), pitch: m("pitch"), F: m("F") };
    }
  }
  return full[full.length - 1]!;
};

export type Blob = { cx: number; cz: number; rx: number; rz: number; seed: number };

export const blobPts = (b: Blob, grow = 0, n = 84): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + 0.06 * Math.sin(3 * a + b.seed) + 0.04 * Math.sin(5 * a + 2 * b.seed) + 0.03 * Math.sin(2 * a + 3 * b.seed);
    return v3(b.cx + (b.rx + grow) * r * Math.cos(a), 0, b.cz + (b.rz + grow) * r * Math.sin(a));
  });

export const bez = (pts: V3[], u: number): V3 => {
  let cur = pts;
  while (cur.length > 1) {
    const next: V3[] = [];
    for (let i = 0; i < cur.length - 1; i++) {
      const a = cur[i]!;
      const b = cur[i + 1]!;
      next.push(v3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u));
    }
    cur = next;
  }
  return cur[0]!;
};

export const bezRange = (pts: V3[], u0: number, u1: number, n = 48) => Array.from({ length: n + 1 }, (_, i) => bez(pts, u0 + ((u1 - u0) * i) / n));

const GRASS = Array.from({ length: 70 }, (_, i) => ({
  x: random(`gx${i}`) * 96,
  y: random(`gy${i}`) * 96,
  l: 3 + random(`gl${i}`) * 5,
  a: -0.5 + random(`ga${i}`) * 1.0,
  light: random(`gc${i}`) > 0.55,
}));

const TREES = Array.from({ length: 64 }, (_, i) => ({
  x: -110 + i * 3.5 + random(`tx${i}`) * 2,
  z: 64 + random(`tz${i}`) * 18,
  h: 10 + random(`th${i}`) * 9,
  w: 0.55 + random(`tw${i}`) * 0.3,
  k: random(`tk${i}`),
}));

export type Gallery = { z: number; x0: number; x1: number; rows?: number; seed?: string; pose?: (i: number) => { pose: FanPose; mix: number } };

const SHIRTS = ["#2F4A6B", "#B5523B", "#E9E1CF", "#3E6B4F", "#7F5E95", "#D9A441", "#5E7C99", "#F4EFE6", "#8A3D3D", "#C9B48F", "#2E2F36"];
const SKINS = ["#E6B48A", "#C98E62", "#9C6845", "#F0C8A2", "#6E4A33", "#D7A27A"];
const HATS: Hat[] = ["cap", "bucket", "none", "visor", "cap", "none", "bucket"];

export type CourseProps = {
  lens: Lens;
  f: number;
  id: string;
  mood?: Mood;
  green: Blob;
  pond?: Blob;
  fairway?: Blob;
  bunker?: Blob;
  cup?: { x: number; z: number; flag?: boolean; flagText?: string; r?: number };
  gallery?: Gallery;
  stakes?: V3[];
  children?: React.ReactNode;
  under?: React.ReactNode;
};

export const Course: React.FC<CourseProps> = ({ lens, f, id, mood = MOOD.gold, green, pond, fairway, bunker, cup, gallery, stakes, children, under }) => {
  const hz = horizonY(lens);
  const sunDir = v3(lens.x - 900, lens.y + 260, lens.z + 1000);
  const sun = project(lens, v3(sunDir.x, sunDir.y, sunDir.z));
  const greenD = polyPath(lens, blobPts(green));
  const fringeD = polyPath(lens, blobPts(green, 0.7));
  const stripeAng = 0.6;
  const ca = Math.cos(stripeAng);
  const sa = Math.sin(stripeAng);
  const band = (u0: number, u1: number, cross: boolean): V3[] => {
    const R = 40;
    const corners = cross
      ? [
          [-R, u0],
          [R, u0],
          [R, u1],
          [-R, u1],
        ]
      : [
          [u0, -R],
          [u1, -R],
          [u1, R],
          [u0, R],
        ];
    return corners.map(([a, b]) => v3(green.cx + a! * ca - b! * sa, 0, green.cz + a! * sa + b! * ca));
  };
  const W = 1.5;
  const stripesA = Array.from({ length: 24 }, (_, i) => polyPath(lens, band(-18 + i * 2 * W, -18 + i * 2 * W + W, false)));
  const stripesB = Array.from({ length: 24 }, (_, i) => polyPath(lens, band(-18 + i * 2 * W, -18 + i * 2 * W + W, true)));
  const trees = TREES.map((t) => ({ t, p: project(lens, v3(t.x, 0, t.z)) }))
    .filter((o) => o.p && o.p.x > -400 && o.p.x < 1480)
    .sort((a, b) => b.p!.z - a.p!.z);
  const cupR = cup?.r ?? 0.17;
  const cupP = cup ? project(lens, v3(cup.x, 0, cup.z)) : null;
  const fans: { x: number; z: number; i: number; row: number }[] = [];
  if (gallery) {
    const rows = gallery.rows ?? 3;
    for (let r = 0; r < rows; r++) {
      let x = gallery.x0 + random(`${gallery.seed ?? "g"}-o${r}`) * 0.4;
      let i = 0;
      while (x < gallery.x1) {
        fans.push({ x: x + (r % 2) * 0.28, z: gallery.z + 0.9 + r * 0.62 + random(`${gallery.seed ?? "g"}-z${r}-${i}`) * 0.2, i: r * 100 + i, row: r });
        x += 0.56 + random(`${gallery.seed ?? "g"}-w${r}-${i}`) * 0.16;
        i++;
      }
    }
    fans.sort((a, b) => b.z - a.z);
  }
  const ropeStakes = gallery ? Array.from({ length: Math.ceil((gallery.x1 - gallery.x0) / 3) + 1 }, (_, i) => v3(gallery.x0 + i * 3, 0, gallery.z)) : [];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2={Math.max(200, hz)} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mood.skyTop} />
          <stop offset="0.62" stopColor={mood.skyMid} />
          <stop offset="1" stopColor={mood.skyLow} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor={mood.sun} stopOpacity="1" />
          <stop offset="0.18" stopColor={mood.sun} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={mood.skyLow} stopOpacity="0.35" />
          <stop offset="1" stopColor={mood.skyLow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1={hz} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mood.rough} />
          <stop offset="1" stopColor={mood.roughNear} />
        </linearGradient>
        <linearGradient id={`${id}-haze`} x1="0" y1={hz - 260} x2="0" y2={hz + 260} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mood.haze} stopOpacity="0" />
          <stop offset="0.5" stopColor={mood.haze} stopOpacity="0.62" />
          <stop offset="1" stopColor={mood.haze} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1={hz} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mood.glint} stopOpacity="0.9" />
          <stop offset="0.18" stopColor={mood.water} />
          <stop offset="1" stopColor={mood.waterDeep} />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.38" />
          <stop offset="0.55" stopColor="#FFE7A8" stopOpacity="0" />
          <stop offset="1" stopColor="#1C2A0C" stopOpacity="0.22" />
        </linearGradient>
        <pattern id={`${id}-grass`} width={96} height={96} patternUnits="userSpaceOnUse">
          {GRASS.map((g, i) => (
            <line key={i} x1={g.x} y1={g.y} x2={g.x + Math.sin(g.a) * g.l} y2={g.y - Math.cos(g.a) * g.l} stroke={g.light ? "#E6F0A8" : "#1D3208"} strokeOpacity={g.light ? 0.35 : 0.4} strokeWidth={1.6} strokeLinecap="round" />
          ))}
        </pattern>
        <clipPath id={`${id}-gclip`}>
          <path d={greenD || "M0 0"} />
        </clipPath>
        {pond ? (
          <clipPath id={`${id}-pclip`}>
            <path d={polyPath(lens, blobPts(pond)) || "M0 0"} />
          </clipPath>
        ) : null}
      </defs>
      <rect x={0} y={0} width={1080} height={Math.max(0, hz + 6)} fill={`url(#${id}-sky)`} />
      {sun ? <circle cx={sun.x} cy={sun.y} r={520} fill={`url(#${id}-sun)`} /> : null}
      {sun ? <circle cx={sun.x} cy={sun.y} r={58} fill={mood.sun} /> : null}
      {trees.map(({ t, p }, i) => {
        const s = p!.s;
        const h = t.h * s;
        const w = t.h * t.w * s;
        return (
          <g key={i} transform={`translate(${p!.x} ${p!.y})`}>
            <rect x={-w * 0.04} y={-h * 0.3} width={w * 0.08} height={h * 0.3} fill={mood.tree} />
            <ellipse cx={0} cy={-h * 0.62} rx={w * 0.5} ry={h * 0.36} fill={mood.tree} />
            <ellipse cx={-w * 0.28} cy={-h * 0.5} rx={w * 0.34} ry={h * 0.26} fill={mood.tree} />
            <ellipse cx={w * 0.3} cy={-h * 0.48} rx={w * 0.32} ry={h * 0.24} fill={mood.tree} />
            <ellipse cx={-w * 0.18} cy={-h * 0.78} rx={w * 0.26} ry={h * 0.18} fill="#FFD68A" opacity={0.16 + t.k * 0.08} />
          </g>
        );
      })}
      <rect x={0} y={hz} width={1080} height={Math.max(0, 1920 - hz)} fill={`url(#${id}-ground)`} />
      {fairway ? <path d={polyPath(lens, blobPts(fairway))} fill={mood.fringe} opacity={0.75} /> : null}
      {bunker ? (
        <>
          <path d={polyPath(lens, blobPts(bunker, 0.25))} fill="#8A7A3C" />
          <path d={polyPath(lens, blobPts(bunker))} fill="#EBD5A0" />
        </>
      ) : null}
      {pond ? (
        <>
          <path d={polyPath(lens, blobPts(pond, 0.6))} fill="#3B5520" />
          <path d={polyPath(lens, blobPts(pond, 0.18))} fill="#6B6434" />
          <path d={polyPath(lens, blobPts(pond))} fill={`url(#${id}-water)`} />
          <g clipPath={`url(#${id}-pclip)`}>
            {Array.from({ length: 14 }, (_, i) => {
              const z = pond.cz - pond.rz + (i + 0.5) * ((pond.rz * 2) / 14);
              const drift = Math.sin(f * 0.05 + i) * 0.4;
              const a = project(lens, v3(pond.cx - pond.rx * 0.8 + drift + random(`gl${i}`) * 2, 0, z));
              const b = project(lens, v3(pond.cx - pond.rx * 0.2 + drift + random(`gl${i}`) * 3, 0, z));
              if (!a || !b) return null;
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={mood.glint} strokeOpacity={0.35 + 0.25 * Math.sin(f * 0.11 + i * 1.7)} strokeWidth={Math.max(1.5, a.s * 0.05)} strokeLinecap="round" />;
            })}
          </g>
        </>
      ) : null}
      <path d={fringeD} fill={mood.fringe} />
      <path d={greenD} fill={mood.green} />
      <g clipPath={`url(#${id}-gclip)`}>
        {stripesA.map((d, i) => (d ? <path key={`a${i}`} d={d} fill={mood.stripe} opacity={0.5} /> : null))}
        {stripesB.map((d, i) => (d ? <path key={`b${i}`} d={d} fill={mood.stripe} opacity={0.32} /> : null))}
        <rect x={0} y={hz} width={1080} height={1920} fill={`url(#${id}-sheen)`} />
      </g>
      <rect x={0} y={hz} width={1080} height={Math.max(0, 1920 - hz)} fill={`url(#${id}-grass)`} />
      <rect x={0} y={hz - 260} width={1080} height={520} fill={`url(#${id}-haze)`} />
      {under}
      {cup && cupP ? (
        <>
          <path d={polyPath(lens, blobPts({ cx: cup.x, cz: cup.z, rx: cupR * 1.25, rz: cupR * 1.25, seed: 0 }).map((p) => p))} fill="#E8EFD2" opacity={0.8} />
          <path d={polyPath(lens, blobPts({ cx: cup.x, cz: cup.z, rx: cupR, rz: cupR, seed: 0 }))} fill="#10160A" />
        </>
      ) : null}
      {gallery
        ? ropeStakes.map((p, i) => {
            const a = project(lens, p);
            const b = project(lens, v3(p.x + 3, 0, p.z));
            if (!a) return null;
            const top = project(lens, v3(p.x, 0.95, p.z))!;
            const btop = b ? project(lens, v3(p.x + 3, 0.95, p.z)) : null;
            return (
              <g key={`r${i}`}>
                {btop ? <path d={`M ${top.x} ${top.y} Q ${(top.x + btop.x) / 2} ${(top.y + btop.y) / 2 + 0.18 * a.s} ${btop.x} ${btop.y}`} stroke="#F4EEDD" strokeWidth={Math.max(2, a.s * 0.025)} fill="none" /> : null}
                <line x1={a.x} y1={a.y} x2={top.x} y2={top.y} stroke="#F4EEDD" strokeWidth={Math.max(3, a.s * 0.05)} strokeLinecap="round" />
                <circle cx={top.x} cy={top.y} r={Math.max(2, a.s * 0.035)} fill={G.gold} />
              </g>
            );
          })
        : null}
      {fans.map((fan) => {
        const p = project(lens, v3(fan.x, 0, fan.z));
        if (!p || p.x < -200 || p.x > 1280) return null;
        const k = fan.i;
        const seed = `${gallery!.seed ?? "g"}${k}`;
        const ps = gallery!.pose ? gallery!.pose(k) : { pose: "watch" as FanPose, mix: 0 };
        return (
          <Bill key={k} p={p}>
            <Fan f={f} seed={seed} pose={ps.pose} mix={ps.mix} shirt={SHIRTS[Math.floor(random(`${seed}s`) * SHIRTS.length)]!} skin={SKINS[Math.floor(random(`${seed}k`) * SKINS.length)]!} hat={HATS[Math.floor(random(`${seed}h`) * HATS.length)]!} hatColor={SHIRTS[Math.floor(random(`${seed}c`) * SHIRTS.length)]!} height={160 + random(`${seed}t`) * 26} />
          </Bill>
        );
      })}
      {stakes?.map((s, i) => {
        const a = project(lens, s);
        if (!a) return null;
        return (
          <g key={`s${i}`} transform={`translate(${a.x} ${a.y}) scale(${a.s / 100})`}>
            <ellipse cx={16} cy={2} rx={22} ry={4} fill="rgba(10,20,5,0.35)" />
            <rect x={-3.5} y={-62} width={7} height={62} fill={G.red} />
            <rect x={-3.5} y={-62} width={7} height={12} fill={G.white} />
          </g>
        );
      })}
      {cup && cupP && cup.flag !== false ? <Bill p={cupP}><Flagstick f={f} text={cup.flagText ?? "INBOX"} /></Bill> : null}
      {children}
    </svg>
  );
};

export const Bill: React.FC<{ p: Pt | null; unit?: number; children: React.ReactNode }> = ({ p, unit = 100, children }) => (p ? <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.s / unit).toFixed(4)})`}>{children}</g> : null);

export const Flagstick: React.FC<{ f: number; text?: string; color?: string }> = ({ f, text = "INBOX", color = G.gold }) => {
  const wave = (k: number) => Math.sin(f * 0.16 + k * 1.4) * 5 * k;
  const pts = [0, 1, 2, 3, 4].map((k) => ({ x: 4 + k * 22, y: -236 + wave(k / 4) }));
  const top = pts.map((p) => `${p.x} ${p.y}`).join(" L ");
  const bot = pts.slice().reverse().map((p) => `${p.x} ${p.y + 58}`).join(" L ");
  return (
    <g>
      <ellipse cx={40} cy={3} rx={70} ry={4} fill="rgba(10,20,5,0.3)" />
      <rect x={-2.5} y={-242} width={5} height={242} fill="#F5F2EA" />
      <rect x={1} y={-242} width={1.6} height={242} fill="#B9B4A6" />
      <path d={`M ${top} L ${bot} Z`} fill={color} />
      <text x={50} y={-198 + wave(0.5)} fontFamily={FONT.display} fontWeight={800} fontSize={17} fill={G.pine} textAnchor="middle" letterSpacing="0.02em">
        {text}
      </text>
    </g>
  );
};

export type FanPose = "watch" | "cover" | "peek" | "mouth" | "head" | "cheer" | "clap";
export type Hat = "cap" | "bucket" | "visor" | "none";

const ARMS: Record<FanPose, [number, number, number, number, number, number, number, number]> = {
  watch: [-27, -112, -12, -92, 27, -112, 12, -92],
  cover: [-30, -126, -6, -159, 30, -126, 6, -159],
  peek: [-31, -124, -9, -161, 31, -128, 10, -150],
  mouth: [-25, -118, -4, -146, 25, -120, 5, -144],
  head: [-36, -160, -9, -174, 36, -160, 9, -174],
  cheer: [-36, -182, -40, -218, 36, -180, 40, -215],
  clap: [-30, -120, -3, -128, 30, -120, 3, -128],
};

export const Fan: React.FC<{ f: number; seed: string; pose: FanPose; mix?: number; shirt: string; skin: string; hat?: Hat; hatColor?: string; height?: number }> = ({ f, seed, pose, mix = 1, shirt, skin, hat = "none", hatColor = "#2F4A6B", height = 172 }) => {
  const k = height / 172;
  const a = ARMS.watch;
  const b = ARMS[pose];
  const jig = pose === "cheer" ? Math.sin(f * 0.5 + random(seed) * 6) * 6 * mix : pose === "clap" ? Math.abs(Math.sin(f * 0.6 + random(seed) * 6)) * 10 * mix : 0;
  const arm = a.map((v, i) => v + (b[i]! - v) * mix + (i % 2 === 1 && (pose === "cheer" || pose === "clap") && i % 4 === 3 ? -jig : 0)) as number[];
  if (pose === "clap") {
    arm[2] = arm[2]! - jig * 0.6;
    arm[6] = arm[6]! + jig * 0.6;
  }
  const hop = pose === "cheer" ? Math.max(0, Math.sin(f * 0.5 + random(seed) * 6)) * 5 * mix : 0;
  const lean = Math.sin(f * 0.05 + random(seed) * 10) * 1.2;
  const body = (rim: boolean) => {
    const c = (col: string) => (rim ? "#FFD98C" : col);
    const trousers = c(random(`${seed}tr`) > 0.5 ? "#2E3440" : "#B9A47E");
    return (
      <g>
        <path d="M -17 -86 L -15 0 L -4 0 L -1 -80 L 1 -80 L 4 0 L 15 0 L 17 -86 Z" fill={trousers} />
        <path d="M -24 -140 Q -25 -146 -16 -147 L 16 -147 Q 25 -146 24 -140 L 19 -84 L -19 -84 Z" fill={c(shirt)} />
        <rect x={-5} y={-152} width={10} height={8} fill={c(skin)} />
        <circle cx={0} cy={-160} r={11.5} fill={c(skin)} />
        {hat === "cap" ? (
          <g>
            <path d="M -12 -162 Q -12 -175 0 -175 Q 12 -175 12 -162 Z" fill={c(hatColor)} />
            <path d="M -12 -163 L 21 -163 L 19 -159 L -12 -160 Z" fill={c(hatColor)} />
          </g>
        ) : hat === "bucket" ? (
          <g>
            <path d="M -11 -164 Q -10 -176 0 -176 Q 10 -176 11 -164 Z" fill={c("#E8DFC8")} />
            <path d="M -19 -162 L 19 -162 L 15 -166 L -15 -166 Z" fill={c("#D9CDAE")} />
          </g>
        ) : hat === "visor" ? (
          <path d="M -12 -171 L 22 -170 L 20 -166 L -12 -167 Z" fill={c("#F4F1EA")} />
        ) : (
          <path d="M -12 -160 Q -12 -174 0 -173 Q 12 -174 12 -160 Q 6 -167 -12 -160 Z" fill={c(random(`${seed}hr`) > 0.5 ? "#2A1D15" : "#6B4A2E")} />
        )}
        <path d={`M -21 -140 L ${arm[0]} ${arm[1]} L ${arm[2]} ${arm[3]}`} stroke={c(skin)} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M 21 -140 L ${arm[4]} ${arm[5]} L ${arm[6]} ${arm[7]}`} stroke={c(skin)} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M -21 -140 L ${-21 + (arm[0]! + 21) * 0.5} ${-140 + (arm[1]! + 140) * 0.5}`} stroke={c(shirt)} strokeWidth={12} strokeLinecap="round" />
        <path d={`M 21 -140 L ${21 + (arm[4]! - 21) * 0.5} ${-140 + (arm[5]! + 140) * 0.5}`} stroke={c(shirt)} strokeWidth={12} strokeLinecap="round" />
        <circle cx={arm[2]} cy={arm[3]} r={5.5} fill={c(skin)} />
        <circle cx={arm[6]} cy={arm[7]} r={5.5} fill={c(skin)} />
      </g>
    );
  };
  return (
    <g transform={`translate(0 ${-hop}) rotate(${lean}) scale(${k})`}>
      <ellipse cx={26} cy={hop + 2} rx={34} ry={5} fill="rgba(12,20,6,0.32)" />
      <g transform={`translate(${-1.4 / Math.max(1, k)} ${-1.2 / Math.max(1, k)})`}>{body(true)}</g>
      {body(false)}
      <path d="M 24 -140 L 19 -84 L 12 -84 L 18 -140 Z" fill="rgba(20,10,0,0.18)" />
    </g>
  );
};

export const Golfer: React.FC<{ swing?: number; shirt?: string; trousers?: string; cap?: string; ball?: { x: number; spin: number } | null; ballR?: number; shadow?: boolean }> = ({ swing = 0, shirt = "#1F4E5F", trousers = "#CDB892", cap = "#F6F3EC", ball = { x: 0, spin: 0 }, ballR = 4.4, shadow = true }) => {
  const skin = "#D8A57E";
  const parts = (rim: boolean) => {
    const c = (col: string) => (rim ? "#FFD58A" : col);
    return (
      <g>
        <path d="M -40 -6 Q -40 -12 -30 -12 L -16 -12 Q -10 -12 -10 -5 L -10 0 L -40 0 Z" fill={c("#F7F5EF")} />
        <path d="M 40 -6 Q 40 -12 30 -12 L 16 -12 Q 10 -12 10 -5 L 10 0 L 40 0 Z" fill={c("#F7F5EF")} />
        <path d="M -23 -86 L -2 -86 L -6 -48 L -12 -10 L -32 -10 L -27 -48 Z" fill={c(trousers)} />
        <path d="M 23 -86 L 2 -86 L 6 -48 L 12 -10 L 32 -10 L 27 -48 Z" fill={c(trousers)} />
        <rect x={-23} y={-93} width={46} height={8} rx={2} fill={c("#3A2A1E")} />
        <path d="M -31 -126 Q -32 -138 -20 -139 L 20 -139 Q 32 -138 31 -126 L 23 -90 L -23 -90 Z" fill={c(shirt)} />
        <path d="M -10 -139 L 0 -126 L 10 -139 Z" fill={c("#153744")} />
        <path d="M -12 -139 L -3 -131 L -1 -139 Z M 12 -139 L 3 -131 L 1 -139 Z" fill={c("#2B6577")} />
        <ellipse cx={-12} cy={-146} rx={2.6} ry={4} fill={c(skin)} />
        <ellipse cx={12} cy={-146} rx={2.6} ry={4} fill={c(skin)} />
        <ellipse cx={0} cy={-139} rx={8} ry={5} fill={c(skin)} />
        <path d="M -12.5 -146 Q -12.5 -163 0 -163 Q 12.5 -163 12.5 -146 Z" fill={c(cap)} />
        <ellipse cx={0} cy={-144} rx={14.5} ry={5.4} fill={c("#E3DDCF")} />
      </g>
    );
  };
  const arms = (rim: boolean) => {
    const c = (col: string) => (rim ? "#FFD58A" : col);
    return (
      <g>
        <path d="M -25 -131 L -18 -110 L -3 -92" stroke={c(skin)} strokeWidth={8.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 25 -131 L 18 -110 L 3 -92" stroke={c(skin)} strokeWidth={8.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -27 -133 L -22 -119" stroke={c(shirt)} strokeWidth={13} strokeLinecap="round" />
        <path d="M 27 -133 L 22 -119" stroke={c(shirt)} strokeWidth={13} strokeLinecap="round" />
        <line x1={0} y1={-98} x2={-5} y2={10} stroke={c(G.steel)} strokeWidth={2.4} />
        <line x1={0} y1={-98} x2={-1} y2={-76} stroke={c("#1B1D20")} strokeWidth={5.5} strokeLinecap="round" />
        <ellipse cx={-1} cy={-90} rx={6.5} ry={8} fill={c("#F4F2EC")} />
        <ellipse cx={0} cy={-83} rx={6} ry={6.5} fill={c(skin)} />
        <path d="M -19 8 Q -19 2.5 -12 2.5 L 6 2.5 Q 9.5 2.5 9.5 8 L 9.5 13 L -19 13 Z" fill={c(G.gun)} />
        <rect x={-17} y={4} width={24} height={1.8} fill={c("#8E959E")} />
      </g>
    );
  };
  const deg = (swing * 180) / Math.PI;
  return (
    <g>
      {shadow ? <path d="M -44 0 L 44 0 L 170 30 L 70 34 Z" fill="rgba(14,24,6,0.3)" /> : null}
      <g transform="translate(-1.3 -1.1)">{parts(true)}</g>
      {parts(false)}
      <path d="M 31 -126 L 23 -90 L 14 -90 L 22 -134 Z" fill="rgba(10,5,0,0.18)" />
      <path d="M 23 -86 L 27 -48 L 32 -10 L 24 -10 L 20 -48 L 16 -86 Z" fill="rgba(10,5,0,0.14)" />
      <path d="M -24 -128 Q -24 -134 -16 -135 L -8 -135 L -14 -100 L -20 -96 Z" fill="#FFFFFF" opacity={0.08} />
      <g transform={`rotate(${deg} 0 -136)`}>
        <g transform="translate(-1.2 -1)">{arms(true)}</g>
        {arms(false)}
      </g>
      {ball ? (
        <g transform={`translate(${13 + ball.x} ${13 - ballR})`}>
          <ellipse cx={ballR * 0.9} cy={ballR * 0.95} rx={ballR * 1.5} ry={ballR * 0.4} fill="rgba(14,24,6,0.35)" />
          <BallDisc r={ballR} spin={ball.spin} />
        </g>
      ) : null}
    </g>
  );
};

export const BallDisc: React.FC<{ r: number; spin?: number; glow?: boolean }> = ({ r, spin = 0, glow = false }) => (
  <g>
    {glow ? <circle r={r * 2.2} fill="#FFF4D0" opacity={0.25} /> : null}
    <circle r={r} fill="#F3F1EA" />
    <circle r={r} fill="none" stroke="rgba(120,110,90,0.35)" strokeWidth={r * 0.06} />
    <circle cx={-r * 0.3} cy={-r * 0.32} r={r * 0.42} fill="#FFFFFF" opacity={0.9} />
    {r > 6 ? [0, 1, 2, 3, 4, 5].map((i) => {
      const a = spin + (i * Math.PI) / 3;
      const x = Math.cos(a) * r * 0.55;
      return <circle key={i} cx={x} cy={Math.sin(i * 1.7) * r * 0.45} r={r * 0.09} fill="rgba(110,100,80,0.28)" opacity={Math.cos(a) > -0.3 ? 1 : 0} />;
    }) : null}
    <path d={`M ${-r * 0.9} ${r * 0.2} A ${r} ${r} 0 0 0 ${r * 0.7} ${r * 0.72}`} stroke="rgba(150,120,70,0.35)" strokeWidth={r * 0.18} fill="none" />
  </g>
);

const DIMPLES = (() => {
  const out: { x: number; y: number; z: number }[] = [];
  const n = 320;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rr = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    out.push({ x: Math.cos(a) * rr, y, z: Math.sin(a) * rr });
  }
  return out;
})();

export const HeroBall: React.FC<{ r: number; spin?: number; lines?: string[]; printColor?: string }> = ({ r, spin = 0, lines = [], printColor = "#1E3A5F" }) => {
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  return (
    <g>
      <defs>
        <radialGradient id="heroBallShade" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#F1EEE6" />
          <stop offset="0.85" stopColor="#CFC6B2" />
          <stop offset="1" stopColor="#A89C82" />
        </radialGradient>
        <radialGradient id="heroBallRim" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.82" stopColor="#FFD98C" stopOpacity="0" />
          <stop offset="1" stopColor="#FFD98C" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <circle r={r} fill="url(#heroBallShade)" />
      {DIMPLES.map((d, i) => {
        const x = d.x * cs - d.z * sn;
        const z = d.x * sn + d.z * cs;
        if (z < 0.08) return null;
        const ang = (Math.atan2(d.y, x) * 180) / Math.PI;
        const light = 0.12 + 0.18 * (1 - z) + (x > 0 ? 0.06 : 0);
        return <ellipse key={i} cx={x * r} cy={d.y * r} rx={r * 0.062 * z} ry={r * 0.062} transform={`rotate(${ang} ${x * r} ${d.y * r})`} fill="#6E6452" opacity={light} />;
      })}
      <circle r={r} fill="url(#heroBallRim)" />
      {lines.map((t, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * r * 0.26 + r * 0.08} fontFamily={FONT.display} fontWeight={760} fontSize={r * 0.2} fill={printColor} textAnchor="middle" letterSpacing="-0.02em" transform={`scale(${1 - Math.abs(i - (lines.length - 1) / 2) * 0.06} 1)`}>
          {t}
        </text>
      ))}
      <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.22} ry={r * 0.14} fill="#FFFFFF" opacity={0.75} transform={`rotate(-35 ${-r * 0.38} ${-r * 0.42})`} />
    </g>
  );
};

export const PutterHead: React.FC<{ label: string; tone?: "steel" | "brass"; labelColor?: string; w?: number }> = ({ label, tone = "steel", labelColor = G.ink, w = 700 }) => {
  const top = tone === "steel" ? "#C3C9D0" : "#DDBB72";
  const topHi = tone === "steel" ? "#EEF1F4" : "#F7E1A6";
  const side = tone === "steel" ? "#59606A" : "#86662B";
  const sideDeep = tone === "steel" ? "#3A4048" : "#5E4619";
  const hd = 92;
  const th = 62;
  const plate = (dy: number) => `M ${w / 2} ${-hd + dy} L ${-w * 0.2} ${-hd + dy} Q ${-w / 2} ${-hd + dy} ${-w / 2} ${dy} Q ${-w / 2} ${hd + dy} ${-w * 0.2} ${hd + dy} L ${w / 2} ${hd + dy} Z`;
  const size = Math.min(66, (w * 0.62) / Math.max(6, label.length * 0.56));
  const id = `ph-${tone}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={topHi} />
          <stop offset="0.45" stopColor={top} />
          <stop offset="1" stopColor={side} />
        </linearGradient>
      </defs>
      <ellipse cx={w * 0.12} cy={hd + th + 14} rx={w * 0.6} ry={34} fill="rgba(10,20,4,0.45)" />
      <path d={plate(th)} fill={sideDeep} />
      <path d={`M ${-w / 2} 0 L ${-w / 2} ${th} Q ${-w / 2} ${hd + th} ${-w * 0.2} ${hd + th} L ${w / 2} ${hd + th} L ${w / 2} ${hd} L ${-w * 0.2} ${hd} Q ${-w / 2} ${hd} ${-w / 2} 0 Z`} fill={side} />
      <rect x={w / 2 - 14} y={-hd} width={14} height={hd * 2 + th} fill={sideDeep} />
      <path d={plate(0)} fill={`url(#${id})`} />
      <path d={`M ${-w * 0.47} ${-hd * 0.2} Q ${-w * 0.46} ${-hd * 0.85} ${-w * 0.2} ${-hd + 6} L ${w * 0.46} ${-hd + 6}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={4} fill="none" />
      <rect x={w * 0.36} y={-hd + 14} width={10} height={hd * 2 - 28} rx={5} fill="#FFFFFF" opacity={0.85} />
      <text x={-w * 0.06} y={size * 0.36 + 2} fontFamily={FONT.display} fontWeight={780} fontSize={size} fill="rgba(255,255,255,0.55)" textAnchor="middle" letterSpacing="-0.03em">
        {label}
      </text>
      <text x={-w * 0.06} y={size * 0.36} fontFamily={FONT.display} fontWeight={780} fontSize={size} fill={labelColor} textAnchor="middle" letterSpacing="-0.03em">
        {label}
      </text>
    </g>
  );
};

export const BladeTufts: React.FC<{ y: number; seed: string; color?: string; h?: number; f?: number }> = ({ y, seed, color = "#2F4A14", h = 90, f = 0 }) => (
  <g>
    {Array.from({ length: 70 }, (_, i) => {
      const x = -20 + i * 16 + random(`${seed}x${i}`) * 12;
      const hh = h * (0.5 + random(`${seed}h${i}`) * 0.7);
      const bend = (random(`${seed}b${i}`) - 0.4) * 30 + Math.sin(f * 0.06 + i) * 3;
      return <path key={i} d={`M ${x - 5} ${y + 20} Q ${x + bend * 0.4} ${y - hh * 0.5} ${x + bend} ${y - hh} Q ${x + bend * 0.3 + 3} ${y - hh * 0.45} ${x + 6} ${y + 20} Z`} fill={i % 3 === 0 ? "#557A22" : color} />;
    })}
  </g>
);

export const Tag: React.FC<{ f: number; at: number; x: number; y: number; dx?: number; dy?: number; text: string; color?: string; ink?: string; size?: number; outAt?: number; icon?: "ball" | "flag" | "none" }> = ({ f, at, x, y, dx = 60, dy = -130, text, color = G.pine, ink = G.white, size = 46, outAt, icon = "ball" }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (o >= 1) return null;
  const tw = text.length * size * 0.6 + (icon === "none" ? 48 : 96);
  const th = size * 1.6;
  const tx = x + dx;
  const ty = y + dy;
  let left = dx >= 0 ? tx : tx - tw;
  if (left + tw > 1040) left = x - Math.abs(dx) - tw;
  if (left < 40) left = x + Math.abs(dx);
  const right = left > x;
  const ax = right ? left : left + tw;
  const q = Math.min(1, p);
  return (
    <g opacity={Math.min(1, p * 1.5) * (1 - o)}>
      <line x1={x} y1={y} x2={x + (ax - x) * q} y2={y + (dy + th / 2) * q} stroke={color} strokeWidth={5} />
      <circle cx={x} cy={y} r={14} fill="none" stroke={color} strokeWidth={5} />
      <g transform={`translate(${left + (right ? 0 : tw)} ${ty}) scale(${0.6 + 0.4 * p}) translate(${right ? 0 : -tw} 0)`}>
        <rect x={4} y={6} width={tw} height={th} rx={th * 0.24} fill="rgba(0,0,0,0.3)" />
        <rect x={0} y={0} width={tw} height={th} rx={th * 0.24} fill={color} />
        {icon === "ball" ? <circle cx={th * 0.52} cy={th / 2} r={size * 0.36} fill={G.white} stroke="rgba(0,0,0,0.2)" strokeWidth={2} /> : null}
        {icon === "flag" ? (
          <g transform={`translate(${th * 0.38} ${th * 0.2})`}>
            <rect x={0} y={0} width={4} height={size * 0.95} fill={ink} />
            <path d={`M 4 0 L ${size * 0.62} ${size * 0.2} L 4 ${size * 0.42} Z`} fill={ink} />
          </g>
        ) : null}
        <text x={icon === "none" ? 24 : th * 0.98} y={th * 0.68} fontFamily={FONT.display} fontWeight={760} fontSize={size} fill={ink} letterSpacing="-0.02em">
          {text}
        </text>
      </g>
    </g>
  );
};

export const TeleCircle: React.FC<{ f: number; at: number; x: number; y: number; rx: number; ry: number; color?: string; dur?: number; outAt?: number }> = ({ f, at, x, y, rx, ry, color = G.gold, dur = 12, outAt }) => {
  if (f < at) return null;
  const p = tween(f, at, at + dur, EASE.inOut);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8);
  if (o >= 1) return null;
  const len = Math.PI * (rx + ry) * 1.12;
  const d = `M ${x - rx} ${y} A ${rx} ${ry} 0 1 1 ${x - rx + 1} ${y + 6} A ${rx * 1.04} ${ry * 1.06} 0 0 1 ${x - rx * 0.92} ${y - ry * 0.3}`;
  return (
    <g opacity={1 - o}>
      <path d={d} stroke="rgba(0,0,0,0.3)" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform="translate(5 7)" />
      <path d={d} stroke={color} strokeWidth={22} strokeOpacity={0.25} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path d={d} stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </g>
  );
};

export const TeleLine: React.FC<{ f: number; at: number; d: string; len: number; color?: string; dash?: boolean; dur?: number; outAt?: number; width?: number }> = ({ f, at, d, len, color = G.gold, dash = false, dur = 12, outAt, width = 9 }) => {
  if (f < at) return null;
  const p = tween(f, at, at + dur, EASE.inOut);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8);
  if (o >= 1) return null;
  return (
    <g opacity={1 - o}>
      <g mask={undefined}>
        <path d={d} stroke="rgba(0,0,0,0.28)" strokeWidth={width + 2} fill="none" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} transform="translate(4 6)" />
        <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dash ? `${width * 2.2} ${width * 1.8}` : `${len * p} ${len}`} strokeDashoffset={0} opacity={dash ? Math.min(1, p * 1.4) : 1} />
      </g>
    </g>
  );
};

export const Tracer: React.FC<{ lens: Lens; pts: V3[]; color?: string; width?: number; glow?: boolean }> = ({ lens, pts, color = G.red, width = 1, glow = true }) => {
  const d = linePath(lens, pts);
  if (!d) return null;
  const last = pts.length ? project(lens, pts[pts.length - 1]!) : null;
  const sw = Math.max(6, (last?.s ?? 100) * 0.06) * width;
  return (
    <g>
      {glow ? <path d={d} stroke={color} strokeOpacity={0.28} strokeWidth={sw * 3} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={sw * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const AimLine: React.FC<{ lens: Lens; pts: V3[]; f: number; at: number; color?: string; dur?: number }> = ({ lens, pts, f, at, color = "#FFFFFF", dur = 18 }) => {
  if (f < at) return null;
  const p = tween(f, at, at + dur, EASE.inOut);
  const n = Math.max(2, Math.round(pts.length * p));
  return (
    <g>
      {pts.slice(0, n).map((q, i) => {
        if (i % 2) return null;
        const a = project(lens, q);
        if (!a) return null;
        return <ellipse key={i} cx={a.x} cy={a.y} rx={Math.max(3, a.s * 0.045)} ry={Math.max(1.6, a.s * 0.045 * 0.4)} fill={color} opacity={0.92} />;
      })}
    </g>
  );
};

export const Splash: React.FC<{ lens: Lens; at: number; f: number; p: V3; big?: number }> = ({ lens, at, f, p, big = 1 }) => {
  const k = f - at;
  if (k < 0 || k > 60) return null;
  const c = project(lens, p);
  if (!c) return null;
  const s = c.s;
  const crown = k < 16 ? Math.sin((k / 16) * Math.PI) : 0;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const kk = k - i * 6;
        if (kk < 0) return null;
        const r = (0.15 + kk * 0.045) * big;
        return <ellipse key={i} cx={c.x} cy={c.y} rx={r * s} ry={r * s * 0.32} fill="none" stroke="#FFF3D2" strokeOpacity={Math.max(0, 0.75 - kk / 50)} strokeWidth={Math.max(2, s * 0.025)} />;
      })}
      {crown > 0 ? (
        <g>
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
            const u = s * big;
            const h = (0.22 + 0.3 * Math.cos(i * 0.45)) * u * crown;
            const bx = c.x + i * 0.05 * u;
            const tx = c.x + i * 0.1 * u;
            return <path key={`c${i}`} d={`M ${bx - 0.022 * u} ${c.y} L ${tx} ${c.y - h} L ${bx + 0.022 * u} ${c.y} Z`} fill="#F2FAF7" opacity={0.9} />;
          })}
          <ellipse cx={c.x} cy={c.y} rx={0.2 * s * big} ry={0.06 * s * big} fill="#FFFFFF" opacity={0.7 * crown} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = -Math.PI / 2 + (i - 4) * 0.32;
            const d = (0.2 + k * 0.05) * s * big;
            const y = c.y + Math.sin(a) * d * 1.2 + k * k * 0.012 * s * big;
            return <circle key={i} cx={c.x + Math.cos(a) * d} cy={y} r={Math.max(2, 0.035 * s * big)} fill="#FFFFFF" opacity={0.9} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

export const LiveBug: React.FC<{ f: number; name: string; marks: { at: number; kind: "spam" | "inbox" }[]; x?: number; y?: number; replay?: boolean }> = ({ f, name, marks, x = 60, y = 284, replay = false }) => {
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.12));
  return (
    <div style={{ position: "absolute", left: x, top: y, boxShadow: "10px 16px 34px rgba(0,0,0,0.35)", borderRadius: 14, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "stretch", height: 72, background: G.pine }}>
        <div style={{ width: 8, background: G.gold }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: replay ? G.gold : G.red, padding: "0 20px" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: replay ? G.pine : G.white, opacity: pulse }} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: replay ? G.pine : G.white, letterSpacing: "0.04em" }}>{replay ? "REPLAY" : "LIVE"}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 24px 0 22px" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, color: G.cream, marginRight: 6 }}>{name}</div>
          {marks.map((m, i) => {
            const on = f >= m.at;
            const p = on ? snap(f, m.at) : 0;
            return <div key={i} style={{ width: 28, height: 28, borderRadius: 14, border: `3px solid ${on ? (m.kind === "spam" ? G.red : G.go) : "rgba(248,242,226,0.35)"}`, background: on ? (m.kind === "spam" ? G.red : G.go) : "transparent", transform: `scale(${on ? Math.min(1.25, p) : 1})` }} />;
          })}
        </div>
      </div>
    </div>
  );
};

export const CornerChip: React.FC<{ f: number; at: number; text: string; color?: string; ink?: string; y?: number; outAt?: number }> = ({ f, at, text, color = G.gold, ink = G.pine, y = 284, outAt }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 10);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (o >= 1) return null;
  return (
    <div style={{ position: "absolute", right: 60, top: y, clipPath: `inset(0 0 0 ${(1 - p + o) * 100}%)`, display: "flex", alignItems: "center", gap: 14, height: 72, padding: "0 26px", background: color, borderRadius: 14, boxShadow: "10px 16px 34px rgba(0,0,0,0.3)" }}>
      <div style={{ width: 0, height: 0, borderTop: "13px solid transparent", borderBottom: "13px solid transparent", borderLeft: `20px solid ${ink}` }} />
      <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: ink, letterSpacing: "0.04em" }}>{text}</div>
    </div>
  );
};

export const LowerThird: React.FC<{ f: number; at: number; outAt?: number; title: string; sub?: string; color?: string; y?: number; x?: number; logo?: boolean }> = ({ f, at, outAt, title, sub, color = G.gold, y = 1000, x = 60, logo = false }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 12, EASE.out);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, maxWidth: 1080 - 2 * x, clipPath: `inset(-20px ${(1 - p + out) * 100}% -20px 0)`, display: "flex", boxShadow: "12px 18px 38px rgba(0,0,0,0.38)" }}>
      <div style={{ width: 22, background: color }} />
      <div style={{ background: G.cream, padding: "18px 38px 20px 30px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: Math.min(76, (1080 - 2 * x - 120 - (logo ? 260 : 0)) / Math.max(1, title.length * 0.72)), letterSpacing: "-0.035em", color: G.pine, lineHeight: 1, whiteSpace: "nowrap" }}>{title}</div>
          {logo ? <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 62 }} /> : null}
        </div>
        {sub ? <div style={{ fontFamily: FONT.ui, fontWeight: 620, fontSize: 44, color: "#3B4238", marginTop: 10 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

export const Slab: React.FC<{ f: number; at: number; lines: string[]; color?: string; ink?: string; y?: number; size?: number; outAt?: number; rot?: number }> = ({ f, at, lines, color = G.red, ink = G.white, y = 420, size = 160, outAt, rot = -3 }) => {
  if (f < at - 1) return null;
  const k = snap(f, at - 1);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (o >= 1) return null;
  const sc = 1.5 - 0.5 * Math.min(1, k);
  const shine = tween(f, at + 2, at + 18, EASE.inOut);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${sc * (1 - o * 0.15)}) rotate(${rot}deg)`, opacity: Math.min(1, k * 2) * (1 - o) }}>
      <div style={{ position: "relative", overflow: "hidden", background: color, padding: `${size * 0.08}px ${size * 0.34}px ${size * 0.16}px`, borderRadius: 24, boxShadow: "16px 24px 0 rgba(0,0,0,0.3)", textAlign: "center", border: `6px solid rgba(255,255,255,0.22)` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: size, color: ink, letterSpacing: "-0.05em", lineHeight: 1.02 }}>
            {l}
          </div>
        ))}
        <div style={{ position: "absolute", top: -40, bottom: -40, width: 120, left: `${-20 + shine * 140}%`, background: "rgba(255,255,255,0.35)", transform: "skewX(-20deg)" }} />
      </div>
    </div>
  );
};

export const ReplayWipe: React.FC<{ f: number; at: number; label?: string }> = ({ f, at, label = "REPLAY" }) => {
  const k = f - at;
  if (k < -11 || k > 11) return null;
  const u = (k + 11) / 23;
  const bands = [G.pine, G.gold, G.cream, G.pineDeep];
  const left = -2900 + u * 5200;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {bands.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: left + i * 330, top: -500, width: i === 3 ? 900 : 420, height: 2900, background: c, transform: "rotate(16deg)", boxShadow: "-24px 0 50px rgba(0,0,0,0.3)" }} />
      ))}
      {k >= -3 && k <= 3 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30, background: G.pine, border: `6px solid ${G.gold}`, padding: "14px 56px 26px", borderRadius: 28, transform: "skewX(-8deg)" }}>
            <svg width={70} height={110} viewBox="0 0 70 110">
              <rect x={6} y={4} width={7} height={104} fill={G.cream} />
              <path d="M 13 6 L 66 24 L 13 44 Z" fill={G.gold} />
            </svg>
            <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: 160, letterSpacing: "-0.05em", color: G.cream }}>{label}</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const Commentary: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1190 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(7,26,20,0.94)", borderRadius: 22, padding: "12px 32px 16px 22px", boxShadow: "8px 14px 30px rgba(0,0,0,0.35)", border: `2px solid ${G.pineLine}` }}>
        <svg width={30} height={48} viewBox="0 0 34 50">
          <rect x={8} y={2} width={18} height={30} rx={9} fill={G.gold} />
          <path d="M 3 22 C 3 40 31 40 31 22" stroke={G.gold} strokeWidth={4} fill="none" />
          <line x1={17} y1={38} x2={17} y2={48} stroke={G.gold} strokeWidth={4} />
        </svg>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 56, lineHeight: 1.15, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? G.cream : "rgba(248,242,226,0.38)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const WarmMeter: React.FC<{ f: number; at: number; y?: number; outAt?: number; label?: string; done?: string }> = ({ f, at, y = 330, outAt, label = "WARM-UP", done = "READY" }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 10);
  const o = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (o >= 1) return null;
  const n = 12;
  const fill = tween(f, at + 6, at + 40, EASE.inOut) * n;
  const ready = fill >= n - 0.01;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: p * (1 - o), transform: `translateY(${(1 - p) * 24}px)` }}>
      <div style={{ background: G.pine, borderRadius: 26, padding: "26px 34px 30px", boxShadow: "14px 22px 44px rgba(0,0,0,0.4)", border: `2px solid ${G.pineLine}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: 74, color: G.cream, letterSpacing: "-0.03em" }}>{label}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 44, color: ready ? G.white : "rgba(248,242,226,0.4)", background: ready ? G.go : "transparent", border: `3px solid ${ready ? G.go : "rgba(248,242,226,0.25)"}`, borderRadius: 16, padding: "6px 22px", transform: `scale(${ready ? Math.min(1.1, snap(f, at + 40)) : 1})` }}>{done}</div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
          {Array.from({ length: n }, (_, i) => {
            const on = Math.max(0, Math.min(1, fill - i));
            const col = i < 4 ? "#E8A23A" : i < 8 ? "#C9C042" : G.go;
            return <div key={i} style={{ flex: 1, height: 46, borderRadius: 10, background: "rgba(248,242,226,0.12)", overflow: "hidden" }}><div style={{ width: `${on * 100}%`, height: "100%", background: col }} /></div>;
          })}
        </div>
      </div>
    </div>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; msgAt: number; name: string; role: string; initials: string; message: string; subject: string; y?: number }> = ({ f, at, msgAt, name, role, initials, message, subject, y = 470 }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const m = tween(f, msgAt, msgAt + 12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, transform: `translateY(${(1 - p) * 140}px)`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ borderRadius: 30, overflow: "hidden", boxShadow: "18px 28px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: G.pine, padding: "22px 34px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: G.go }} />
            <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 56, color: G.cream, letterSpacing: "0.02em" }}>REPLY</div>
          </div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: G.gold }}>{subject}</div>
        </div>
        <div style={{ background: G.cream, padding: "34px 36px 40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 112, height: 112, borderRadius: 56, background: "#B5523B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, color: G.white }}>{initials}</div>
            <div>
              <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 66, color: G.pine, letterSpacing: "-0.03em", lineHeight: 1 }}>{name}</div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 42, color: "#4A5246", marginTop: 8 }}>{role}</div>
            </div>
          </div>
          <div style={{ marginTop: 30, fontFamily: FONT.display, fontWeight: 740, fontSize: 104, color: G.ink, letterSpacing: "-0.045em", lineHeight: 1.02, opacity: m, transform: `translateY(${(1 - m) * 20}px)` }}>{message}</div>
        </div>
      </div>
    </div>
  );
};

export type Plate = { at: number; text: string; color?: string; size?: number };

export const Leaderboard: React.FC<{ f: number; title: string; plates: Plate[]; marks?: ("go" | "gold")[]; x?: number; y?: number; w?: number; rowH?: number }> = ({ f, title, plates, marks = [], x = 50, y = 270, w = 980, rowH = 180 }) => {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ position: "absolute", left: 90, top: 300 + plates.length * rowH, width: 34, height: 700, background: "#1A1F18" }} />
      <div style={{ position: "absolute", right: 90, top: 300 + plates.length * rowH, width: 34, height: 700, background: "#1A1F18" }} />
      <div style={{ height: 46, margin: "0 -20px", background: "#0A1E17", borderRadius: "16px 16px 0 0", boxShadow: "0 10px 0 rgba(0,0,0,0.2)" }} />
      <div style={{ background: G.pine, border: `12px solid ${G.cream}`, borderTop: "none", padding: "24px 26px 34px", boxShadow: "22px 34px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ background: G.cream, borderRadius: 8, padding: "14px 0 18px", textAlign: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: 76, color: G.pine, lineHeight: 1, letterSpacing: "0.02em" }}>{title}</div>
        {plates.map((pl, i) => {
          const on = f >= pl.at;
          const p = on ? settle(f, pl.at) : 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: rowH - 18, marginTop: 18 }}>
              <div style={{ width: 66, height: rowH - 40, borderRadius: 8, background: "rgba(248,242,226,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={40} height={64} viewBox="0 0 40 64">
                  <rect x={6} y={2} width={5} height={60} fill={G.cream} />
                  <path d="M 11 4 L 38 14 L 11 26 Z" fill={on ? G.gold : "rgba(248,242,226,0.3)"} />
                </svg>
              </div>
              <div style={{ flex: 1, height: rowH - 40, borderRadius: 8, background: "rgba(0,0,0,0.28)", overflow: "hidden", position: "relative" }}>
                {on ? (
                  <div style={{ position: "absolute", inset: 0, background: G.cream, borderRadius: 8, display: "flex", alignItems: "center", paddingLeft: 26, transform: `translateX(${(1 - p) * 110}%)`, boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.12)" }}>
                    <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: pl.size ?? 112, color: pl.color ?? G.ink, letterSpacing: "-0.045em", whiteSpace: "nowrap" }}>{pl.text}</div>
                  </div>
                ) : null}
              </div>
              <div style={{ width: 66, display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
                {[0, 1].map((k) => {
                  const lit = on && f >= pl.at + 6 + k * 4;
                  const kind = marks[i] ?? "go";
                  return <div key={k} style={{ width: 40, height: 40, borderRadius: 20, background: lit ? (kind === "go" ? G.go : G.gold) : "rgba(248,242,226,0.14)" }} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Headcover: React.FC<{ color: string; band: string; pom?: string; tilt?: number; f: number; seed: number }> = ({ color, band, pom = G.cream, tilt = 0, f, seed }) => {
  const sway = Math.sin(f * 0.07 + seed) * 1.5;
  return (
    <g transform={`rotate(${tilt + sway})`}>
      <path d="M -46 0 Q -58 -120 -20 -170 Q 0 -190 20 -170 Q 58 -120 46 0 Z" fill={color} />
      <path d="M -50 -40 Q 0 -30 50 -40 L 52 -10 Q 0 0 -52 -10 Z" fill={band} />
      <path d="M -40 -90 Q 0 -82 40 -90 L 42 -70 Q 0 -62 -42 -70 Z" fill={band} opacity={0.9} />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={-40 + i * 11} y1={-150} x2={-44 + i * 12} y2={0} stroke="rgba(0,0,0,0.08)" strokeWidth={3} />
      ))}
      <circle cx={0} cy={-185} r={30} fill={pom} />
      <circle cx={-9} cy={-194} r={12} fill="#FFFFFF" opacity={0.4} />
      <path d="M -46 0 Q -58 -120 -20 -170" stroke="#FFE0A0" strokeWidth={5} fill="none" opacity={0.6} />
    </g>
  );
};

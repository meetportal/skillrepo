import { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { B, canvas, Card, type Ctx, Glow, HAND, hatch, lettering, once, Pop, type Print, roundRect, taper, texture, U, type V3 } from "../kits/fable-book-pro";
import { EASE, FONT, tween } from "../kits/premium";

const LOGO = ["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"];

export const logo = (c: Ctx, x: number, y: number, size: number, color: string, ink = color) => {
  c.save();
  c.translate(x, y);
  c.save();
  c.scale(size / 20, size / 20);
  c.translate(-2, -4);
  c.strokeStyle = color;
  c.lineWidth = 2.1;
  c.lineCap = "round";
  c.lineJoin = "round";
  LOGO.forEach((d) => c.stroke(new Path2D(d)));
  c.restore();
  lettering(c, "Mailinfra", size * 1.34, size * 0.745, size * 0.98, { color: ink, align: "left", font: `"${FONT.display}"`, weight: "680", gain: 0.1, track: -0.045 });
  c.restore();
};

const stone = (seed: string, tones: string[], line: string, bw = 118, bh = 58) => (c: Ctx, _d: string, b: { x: number; y: number; w: number; h: number }) => {
  const rows = Math.ceil(b.h / bh) + 1;
  for (let r = 0; r < rows; r++) {
    const y = b.y + b.h - (r + 1) * bh;
    let x = b.x - random(`${seed}o${r}`) * bw;
    let i = 0;
    while (x < b.x + b.w) {
      const bwid = bw * (0.66 + random(`${seed}w${r}-${i}`) * 0.72);
      c.fillStyle = tones[Math.floor(random(`${seed}c${r}-${i}`) * tones.length)]!;
      c.beginPath();
      c.roundRect(x + 2.5, y + 2.5, bwid - 5, bh - 5, 8);
      c.fill();
      c.fillStyle = line;
      const n = 5;
      for (let k = 0; k < n; k++) taper(c, x + bwid - 10 - k * 9, y + bh - 7 - k * 1.5, x + bwid - 9 - k * 9, y + bh * 0.6, x + bwid - 8 - k * 8, y + 14 + k * 8, 2.4 - k * 0.3);
      taper(c, x + 8, y + bh - 6, x + bwid / 2, y + bh - 3, x + bwid - 6, y + bh - 6, 2.4);
      c.fillStyle = "rgba(255,240,205,0.2)";
      taper(c, x + 8, y + 7, x + bwid / 2, y + 5, x + bwid - 14, y + 7, 2);
      x += bwid;
      i++;
    }
  }
};

const strands = (c: Ctx, list: [number, number, number, number, number, number, number][], color: string) => {
  c.fillStyle = color;
  list.forEach((s) => taper(c, ...s));
};

const FACE = "M-300 -480 C-326 -300 -312 -170 -232 -90 C-150 -30 150 -30 232 -90 C312 -170 326 -300 300 -480 Z M-248 -300 C-236 -400 -60 -410 -34 -296 C-60 -216 -220 -212 -248 -300 Z M38 -294 C60 -396 226 -396 246 -298 C222 -222 66 -222 38 -294 Z";
const NOSE = "M-34 -390 C-52 -300 -124 -250 -128 -186 C-130 -120 -70 -96 0 -96 C70 -96 134 -120 130 -186 C126 -250 62 -300 40 -390 Z";
const BEARD = "M-326 -350 C-404 -230 -430 -90 -392 40 C-350 4 -330 20 -322 78 C-282 40 -256 52 -238 112 C-204 66 -170 72 -140 134 C-104 84 -60 74 0 96 C60 74 104 84 140 134 C170 72 204 66 238 112 C256 52 282 40 322 78 C330 20 350 4 392 40 C430 -90 404 -230 326 -350 L252 -190 L-252 -190 Z";
const STACHE = (s: number) => `M0 -132 C${s * 60} -196 ${s * 170} -186 ${s * 246} -118 C${s * 300} -72 ${s * 356} -92 ${s * 372} -160 C${s * 404} -60 ${s * 340} 24 ${s * 236} 20 C${s * 140} 16 ${s * 50} -22 0 -74 Z`;
const BROW = (s: number) => `M${s * 14} -388 C${s * 60} -462 ${s * 190} -492 ${s * 296} -420 L${s * 270} -414 L${s * 292} -388 L${s * 252} -394 L${s * 258} -368 C${s * 180} -412 ${s * 90} -392 ${s * 30} -346 Z`;
const DOME = "M-352 -430 C-352 -700 -190 -842 0 -842 C190 -842 352 -700 352 -430 C230 -486 120 -500 0 -500 C-120 -500 -230 -486 -352 -430 Z";
const BAND = "M-376 -432 C-240 -508 -120 -526 0 -526 C120 -526 240 -508 376 -432 L372 -356 C240 -432 120 -452 0 -452 C-120 -452 -240 -432 -372 -356 Z";
const CHEEK = (s: number) => `M${s * 376} -396 L${s * 296} -404 C${s * 306} -270 ${s * 296} -170 ${s * 246} -86 C${s * 330} -110 ${s * 384} -230 ${s * 376} -396 Z`;
const PLUME = "M0 -812 C-66 -980 60 -1130 262 -1130 C430 -1130 520 -1010 486 -850 C452 -930 372 -968 290 -950 C180 -930 90 -880 44 -806 Z";
const CLOAK = "M-980 30 C-900 -60 -720 -130 -430 -186 L430 -186 C720 -130 900 -60 980 30 Z";
const LID = "M-170 -260 L170 -260 L170 0 C80 34 -80 34 -170 0 Z";
const LOWLID = "M-170 200 L170 200 L170 0 C80 -26 -80 -26 -170 0 Z";
const disc = (r: number) => `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z`;

export type Mood = { x?: number; y?: number; lidL?: number; lidR?: number; frown?: number; smile?: number; bow?: number; tilt?: number; lean?: number; glint?: number };

const faceArt = {
  ink: (c: Ctx, d: string) => {
    c.fillStyle = "rgba(170,60,30,0.24)";
    [-190, 192].forEach((x) => {
      c.save();
      c.filter = "blur(26px)";
      c.beginPath();
      c.ellipse(x, -170, 84, 56, 0, 0, 7);
      c.fill();
      c.restore();
    });
    hatch(c, d, { angle: 1.15, gap: 11, width: 3.4, color: "rgba(84,34,14,0.55)", box: [110, -480, 320, -40], fade: (t) => 0.2 + t * 0.9, seed: "f" });
    hatch(c, d, { angle: -1.1, gap: 13, width: 2.6, color: "rgba(84,34,14,0.38)", box: [-320, -480, -200, -40], seed: "g" });
    const wrinkles: [number, number, number, number, number, number, number][] = [];
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 5; i++) wrinkles.push([s * (30 + i * 5), -208 + i * 13, s * 140, -176 + i * 17, s * (244 - i * 8), -236 + i * 18, 4 - i * 0.4]);
      for (let i = 0; i < 4; i++) wrinkles.push([s * (256 + i * 9), -318 + i * 14, s * (276 + i * 5), -300 + i * 14, s * (300 + i * 2), -330 + i * 24, 3.4]);
    });
    strands(c, wrinkles, "rgba(70,26,10,0.75)");
  },
};

const hair = (n: number, paint: (i: number) => [number, number, number, number, number, number, number], dark: string, lit: string) => (c: Ctx) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 3 === 0 ? lit : dark;
    taper(c, ...paint(i));
  }
};

const beardArt = {
  ink: hair(
    150,
    (i) => {
      const x = -400 + (i / 149) * 800;
      const y0 = -300 + random(`by${i}`) * 180;
      const end = 60 + (1 - Math.abs(x) / 460) * 90;
      return [x * 0.86, y0, x * 0.98 + Math.sin(i) * 14, (y0 + end) / 2, x * 1.02 + Math.sin(i * 1.7) * 12, end + random(`be${i}`) * 40, 3.4 + random(`bw${i}`) * 4];
    },
    "rgba(74,22,6,0.72)",
    "rgba(255,176,88,0.62)",
  ),
};

const stacheArt = (s: number) => ({
  ink: hair(34, (i) => [s * 4, -128 + i * 1.5, s * (130 + i * 2), -196 + i * 7.6, s * (366 - i * 4), -150 + i * 5.2, 2.6 + (i % 3)], "rgba(96,32,8,0.72)", "rgba(255,196,110,0.75)"),
});

const helmetArt = {
  ink: (c: Ctx, d: string) => {
    hatch(c, d, { angle: 1.3, gap: 12, width: 3.8, color: "rgba(4,14,18,0.6)", box: [90, -850, 360, -420], fade: (t) => 0.25 + t, seed: "h" });
    hatch(c, d, { angle: -1.2, gap: 15, width: 2.2, color: "rgba(150,210,205,0.4)", box: [-300, -820, -110, -470], seed: "hl" });
  },
  foil: (c: Ctx, gold: string) => {
    c.strokeStyle = gold;
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(0, -850);
    c.lineTo(0, -490);
    c.stroke();
    c.lineWidth = 5;
    [-1, 1].forEach((s) => {
      c.beginPath();
      c.moveTo(s * 26, -840);
      c.quadraticCurveTo(s * 40, -640, s * 32, -490);
      c.stroke();
      c.beginPath();
      c.moveTo(s * 60, -820);
      c.bezierCurveTo(s * 250, -780, s * 300, -620, s * 306, -470);
      c.stroke();
    });
  },
};

const bandArt = {
  ink: (c: Ctx) => {
    c.strokeStyle = "rgba(60,24,4,0.75)";
    c.lineWidth = 4;
  },
  foil: (c: Ctx, gold: string) => {
    c.fillStyle = gold;
    c.fillRect(-400, -540, 800, 200);
  },
};

const rivets = (list: [number, number][], r = 11) =>
  list.map(([x, y], i) => (
    <mesh key={i} position={[x * U, -y * U, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <sphereGeometry args={[r * U, 16, 10]} />
      <meshStandardMaterial color="#E0A040" metalness={0.75} roughness={0.36} />
    </mesh>
  ));

const Eye: React.FC<{ side: number; x: number; y: number; r: number; look: [number, number]; lid: number; low: number; glint: number }> = ({ side, x, y, r, look, lid, low, glint }) => (
  <group position={[x * U, -y * U, 0]}>
    <Card id="eyeball" d={roundRect(-150, -130, 300, 260, 60)} color="#F6E7C4" at={[0, 0, -0.17]} res={2} t={0.02} art={{ ink: (c) => {
      c.fillStyle = "rgba(150,40,20,0.35)";
      for (let i = 0; i < 26; i++) {
        const a = random(`v${i}`) * 6.3;
        taper(c, Math.cos(a) * 140, Math.sin(a) * 120, Math.cos(a + 0.1) * 110, Math.sin(a + 0.1) * 90, Math.cos(a) * 82, Math.sin(a) * 70, 2.4);
      }
    } }} />
    <group position={[look[0] * 34 * U, -look[1] * 20 * U, -0.13]} scale={r}>
      <Card id="iris" d={disc(66)} color={B.goldDeep} t={0.02} res={3} art={{
        foil: (c, gold) => {
          c.strokeStyle = gold;
          for (let i = 0; i < 60; i++) {
            const a = (i / 60) * Math.PI * 2;
            c.lineWidth = i % 2 ? 4.4 : 2.6;
            c.beginPath();
            c.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
            c.lineTo(Math.cos(a + 0.06) * 62, Math.sin(a + 0.06) * 62);
            c.stroke();
          }
        },
      }} />
      <Card id="pupil" d={disc(34)} color="#07090A" at={[0, 0, 0.02]} t={0.012} edge="#0A0A0A" wear={0.2} />
      <mesh position={[-20 * U, 22 * U, 0.036]}>
        <circleGeometry args={[(9 + glint * 2) * U, 24]} />
        <meshBasicMaterial color={new THREE.Color("#FFE2A8").multiplyScalar(1.5)} toneMapped={false} />
      </mesh>
    </group>
    <Card id={`lid${side}`} d={LID} color="#A8623A" at={[0, (112 - lid * 172) * U, -0.075]} t={0.02} res={2} art={{ ink: (c, d) => hatch(c, d, { angle: 0.05, gap: 10, width: 3, color: "rgba(60,20,8,0.6)", box: [-170, -120, 170, 40], seed: "l" }) }} />
    <Card id={`low${side}`} d={LOWLID} color="#A8623A" at={[0, (-98 + low * 78) * U, -0.075]} t={0.02} res={2} />
  </group>
);

export const Giant: React.FC<{ f: number; mood: Mood }> = ({ f, mood }) => {
  const { x = 0, y = 0, lidL = 0, lidR = 0.5, frown = 0, smile = 0, bow = 0, tilt = 0, lean = 0, glint = 0 } = mood;
  const breath = Math.sin(f * 0.07) * 0.012;
  return (
    <>
      <Pop d={1.75}>
        <group position={[0, 420 * U + breath, 0]}>
          <Card id="cloak" d={CLOAK} color={B.madder} at={[0, 0, 0]} res={1} art={{
            ink: (c) => {
              for (let i = 0; i < 60; i++) {
                const s = i % 2 ? 1 : -1;
                const p = i / 60;
                c.fillStyle = i % 5 === 0 ? "rgba(255,120,90,0.3)" : "rgba(40,4,10,0.6)";
                taper(c, s * (150 + p * 300), -160 + p * 70, s * (240 + p * 420), 40, s * (220 + p * 780), 640, 7 + random(`cl${i}`) * 7);
              }
            },
            foil: (c, gold) => {
              c.strokeStyle = gold;
              c.lineWidth = 14;
              c.beginPath();
              c.moveTo(-960, 34);
              c.bezierCurveTo(-880, -34, -700, -104, -430, -160);
              c.moveTo(960, 34);
              c.bezierCurveTo(880, -34, 700, -104, 430, -160);
              c.stroke();
            },
          }} />
        </group>
      </Pop>
      <Pop d={2.72}>
        <group position={[0, (500 - bow * 70) * U + breath * 1.4, 0]} rotation={[0.05 + lean * 0.12 + bow * 0.2, 0, tilt]} scale={0.95 + lean * 0.05}>
          <Card id="plume" d={PLUME} color={B.madder} at={[0, 0, -0.12]} rot={[0, 0, Math.sin(f * 0.05) * 0.02 - bow * 0.08]} art={{ ink: hair(60, (i) => [30 + i * 1, -820 - i * 2, 80 + i * 5, -1040 - (i % 7) * 8, 120 + i * 6, -1100 + Math.abs(i - 30) * 5, 5], "rgba(50,4,12,0.6)", "rgba(255,130,100,0.5)") }} />
          <Card id="beard2" d={BEARD} color="#7E3412" at={[0, -0.09, -0.04]} rot={[0, 0, 0.03]} scale={1.05} art={beardArt} />
          <Card id="beard" d={BEARD} color={B.ginger} at={[0, 0, 0.03]} art={beardArt} res={1.6} />
          <group position={[0, 0, 0.13]}>
            <Eye side={-1} x={-142} y={-306} r={1.12} look={[x, y]} lid={lidL} low={lidL * 0.5 + smile * 0.5} glint={glint} />
            <Eye side={1} x={142} y={-302} r={1} look={[x, y]} lid={lidR} low={lidR * 0.75 + smile * 0.5} glint={glint} />
            <Card id="face" d={FACE} color={B.skin} art={faceArt} res={2.4} t={0.05} />
          </group>
          <Card id="cheekL" d={CHEEK(-1)} color={B.slate} at={[0, 0, 0.2]} art={helmetArt} />
          <Card id="cheekR" d={CHEEK(1)} color={B.slate} at={[0, 0, 0.2]} art={helmetArt} />
          {[-1, 1].map((s) => (
            <group key={s} position={[0, (-80 * U), 0.24]} rotation={[0, 0, s * (smile * 0.2 - frown * 0.05)]}>
              <Card id={`stache${s}`} d={STACHE(s)} color={B.gingerLit} at={[0, 80 * U, s * 0.004]} art={stacheArt(s)} res={2.2} />
            </group>
          ))}
          <Card id="nose" d={NOSE} color="#D89058" at={[0, 0, 0.31]} res={2.2} t={0.06} art={{
            ink: (c, d) => {
              c.save();
              c.filter = "blur(24px)";
              c.fillStyle = "rgba(190,50,24,0.36)";
              c.beginPath();
              c.ellipse(20, -160, 90, 50, 0, 0, 7);
              c.fill();
              c.restore();
              hatch(c, d, { angle: 1.2, gap: 10, width: 3.2, color: "rgba(80,28,12,0.6)", box: [30, -390, 134, -96], fade: (t) => 0.3 + t, seed: "n" });
              c.fillStyle = "rgba(60,16,8,0.85)";
              [-62, 62].forEach((nx) => {
                c.beginPath();
                c.ellipse(nx, -122, 24, 11, nx > 0 ? -0.3 : 0.3, 0, 7);
                c.fill();
              });
              c.fillStyle = "rgba(255,226,180,0.55)";
              taper(c, -30, -330, -62, -260, -84, -196, 7);
            },
          }} />
          {[-1, 1].map((s) => (
            <group key={`b${s}`} position={[s * 150 * U, (400 - frown * 34 + (s < 0 ? 24 : -6) * (1 - frown) + smile * 26) * U, 0.27]} rotation={[0, 0, s * (frown * 0.2 - smile * 0.12)]}>
              <group position={[-s * 150 * U, -400 * U, 0]}>
                <Card id={`brow${s}`} d={BROW(s)} color="#8E3A12" res={2.2} t={0.05} art={{ ink: hair(26, (i) => [s * (30 + i * 9), -366 - i * 1.6, s * (60 + i * 9), -420 - (i % 4) * 8, s * (96 + i * 8), -438 + (i % 5) * 8, 4], "rgba(50,14,2,0.7)", "rgba(255,170,90,0.6)") }} />
              </group>
            </group>
          ))}
          <Card id="dome" d={DOME} color={B.slate} at={[0, 0, 0.24]} art={helmetArt} res={1.6} t={0.05} />
          <Card id="band" d={BAND} color={B.gold} at={[0, 0, 0.33]} art={bandArt} t={0.05} edge="#C98B34" />
          <group position={[0, 0, 0.385]}>{rivets([[-330, -432], [-230, -466], [-120, -484], [0, -489], [120, -484], [230, -466], [330, -432]])}</group>
        </group>
      </Pop>
    </>
  );
};

const GLOVE = "M-120 -70 C-120 -120 -76 -132 -62 -98 C-52 -138 -6 -140 2 -100 C12 -136 58 -134 62 -94 C74 -122 118 -112 118 -66 L112 74 C108 104 70 104 64 74 C58 112 10 114 4 78 C-4 114 -52 110 -58 74 C-66 100 -112 98 -116 66 Z";
const Hand: React.FC<{ x: number; flip?: boolean; lift?: number }> = ({ x, flip, lift = 0 }) => (
  <Pop d={2.83}>
    <group position={[x * U, (470 + lift * 60) * U, 0]} rotation={[0, 0, (flip ? -1 : 1) * 0.06]}>
      <Card id={flip ? "gloveR" : "gloveL"} d={GLOVE} color={B.slateDark} t={0.07} res={2} art={{
        ink: (c, d) => hatch(c, d, { angle: 1.45, gap: 10, width: 3, color: "rgba(150,215,210,0.3)", box: [-120, -130, 120, 110], seed: "gl" }),
        foil: (c, gold) => {
          c.fillStyle = gold;
          [-90, -30, 32, 92].forEach((k) => {
            c.beginPath();
            c.roundRect(k - 22, -52, 42, 34, 12);
            c.fill();
          });
          c.strokeStyle = gold;
          c.lineWidth = 5;
          [-60, 2, 63].forEach((k) => {
            c.beginPath();
            c.moveTo(k, -90);
            c.lineTo(k, 70);
            c.stroke();
          });
        },
      }} />
    </group>
  </Pop>
);

export const Hands: React.FC<{ lift?: number }> = ({ lift = 0 }) => (
  <>
    <Hand x={-428} lift={lift} />
    <Hand x={428} flip lift={lift} />
  </>
);

const RING = "M-356 0 L-356 -156 C-356 -350 -196 -444 0 -444 C196 -444 356 -350 356 -156 L356 0 L290 0 L290 -150 C290 -300 160 -378 0 -378 C-160 -378 -290 -300 -290 -150 L-290 0 Z";
const WALL = `M-1000 0 L-1000 -640 L-900 -640 L-900 -560 L-800 -560 L-800 -640 L-690 -640 L-690 -560 L-590 -560 L-590 -470 L590 -470 L590 -560 L690 -560 L690 -640 L800 -640 L800 -560 L900 -560 L900 -640 L1000 -640 L1000 0 L290 0 L290 -150 C290 -300 160 -378 0 -378 C-160 -378 -290 -300 -290 -150 L-290 0 Z`;

const bars = [-258, -172, -86, 0, 86, 172, 258];
const rowsY = [-462, -368, -274, -180, -86];
const GRATE = (() => {
  let d = "M-286 -486 L286 -486 L286 -66";
  [...bars].reverse().forEach((x) => (d += ` L${x + 26} -66 L${x} 4 L${x - 26} -66`));
  d += " L-286 -66 Z";
  for (let i = 0; i < bars.length - 1; i++)
    for (let j = 0; j < rowsY.length - 1; j++) d += ` M${bars[i]! + 15} ${rowsY[j]! + 13} L${bars[i + 1]! - 15} ${rowsY[j]! + 13} L${bars[i + 1]! - 15} ${rowsY[j + 1]! - 13} L${bars[i]! + 15} ${rowsY[j + 1]! - 13} Z`;
  return d;
})();

const plaqueD = "M-250 -56 L250 -56 L226 0 L250 56 L-250 56 L-226 0 Z";

export const GateHouse: React.FC<{ f: number; close: number; shine: number; dawn?: boolean; sign?: number }> = ({ f, close, shine, dawn, sign = 1 }) => (
  <>
    <Pop d={1.1}>
      <Card id="town" d="M-520 20 L-520 -250 L-450 -330 L-390 -260 L-390 -340 L-330 -340 L-330 -230 L-250 -330 L-170 -240 L-170 -300 L-120 -410 L-70 -300 L-70 -210 L10 -300 L90 -210 L90 -350 L170 -350 L170 -240 L260 -340 L340 -250 L340 -190 L430 -270 L520 -190 L520 20 Z" color="#E58A22" shadow={false} glow={0.18 + shine * 0.34} edge="#FFB64A" art={{
        ink: (c) => {
          const g = c.createLinearGradient(0, -400, 0, 0);
          g.addColorStop(0, "#C25A14");
          g.addColorStop(1, "#FF9E30");
          c.fillStyle = g;
          c.fillRect(-600, -500, 1200, 600);
          c.fillStyle = "#FFF0B0";
          for (let i = 0; i < 34; i++) c.fillRect(-490 + (i % 17) * 60 + random(`tw${i}`) * 12, -190 + Math.floor(i / 17) * 76, 22, 34);
        },
      }} />
    </Pop>
    <Glow at={[0, 0.62, 1.4]} size={[3.4, 2.6]} color="#FF8420" opacity={0.25 + shine * 0.45} order={3} />
    <pointLight position={[0, 0.75, 2.2]} color="#FF9432" intensity={2.5 + shine * 10} distance={6} decay={2} />
    <Pop d={2.42}>
      <group position={[0, (1 - close) * 400 * U, 0]}>
        <Card id="grate" d={GRATE} color="#1B2A2E" t={0.07} res={1.8} edge="#46595C" art={{
          ink: (c, d) => hatch(c, d, { angle: 1.5, gap: 9, width: 2.6, color: "rgba(140,190,190,0.35)", box: [-290, -490, 290, 10], seed: "gr" }),
          foil: (c, gold) => {
            c.fillStyle = gold;
            bars.forEach((x) => rowsY.forEach((y) => {
              c.beginPath();
              c.arc(x, y, 8.5, 0, 7);
              c.fill();
            }));
          },
        }} />
      </group>
    </Pop>
    <Pop d={2.6}>
      <Card id="wall" d={WALL} color="#122F44" t={0.08} res={1.5} art={{ ink: stone("w", [B.slate, "#2E5C7E", "#3F7598", "#28526F"], "rgba(5,16,20,0.7)") }} />
      <Card id="ring" d={RING} color="#86A9B4" at={[0, 0, 0.09]} t={0.06} res={1.5} art={{
        ink: (c) => {
          c.strokeStyle = "rgba(8,26,30,0.85)";
          c.lineWidth = 5;
          for (let i = 0; i <= 14; i++) {
            const a = Math.PI + (i / 14) * Math.PI;
            c.beginPath();
            c.moveTo(Math.cos(a) * 280, -160 + Math.sin(a) * 206);
            c.lineTo(Math.cos(a) * 380, -160 + Math.sin(a) * 306);
            c.stroke();
          }
          [-1, 1].forEach((s) => [-54, -108].forEach((y) => {
            c.beginPath();
            c.moveTo(s * 280, y);
            c.lineTo(s * 370, y);
            c.stroke();
          }));
        },
        foil: (c, gold) => {
          c.strokeStyle = gold;
          c.lineWidth = 7;
          c.stroke(new Path2D("M-302 0 L-302 -152 C-302 -308 -166 -390 0 -390 C166 -390 302 -308 302 -152 L302 0"));
        },
      }} />
    </Pop>
    {sign > 0 ? <Pop d={dawn ? 3.3 : 3.02}>
      <group position={[0, 502 * U, 0]} rotation={[(1 - sign) * 1.5, 0, Math.sin(f * 0.05) * 0.004]}>
        <Card id={dawn ? "plaqueOpen" : "plaque"} at={[0, -56 * U, 0]} d={plaqueD} color={dawn ? B.green : B.night} t={0.05} res={2.4} art={{
          foil: (c, gold) => {
            c.strokeStyle = gold;
            c.lineWidth = 4;
            c.stroke(new Path2D("M-236 -44 L232 -44 L212 0 L232 44 L-236 44 L-212 0 Z"));
            lettering(c, "Inbox", 0, 32, 98, { color: gold, gain: 2.6, track: 0.03 });
          },
        }} />
      </group>
    </Pop> : null}
  </>
);

const chain = (x: number) => {
  let d = "";
  for (let i = 0; i < 4; i++) d += `M${x - 9} ${-32 * i - 34} L${x + 9} ${-32 * i - 34} L${x + 9} ${-32 * i} L${x - 9} ${-32 * i} Z M${x - 4} ${-32 * i - 28} L${x + 4} ${-32 * i - 28} L${x + 4} ${-32 * i - 6} L${x - 4} ${-32 * i - 6} Z `;
  return d;
};

export const SpamBoard: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f - at;
  if (k < -3) return null;
  const swing = k < 0 ? -1.7 * (1 - (k + 3) / 3) : -0.62 * Math.exp(-k / 7) * Math.cos(k * 0.55) - 0.02;
  return (
    <Pop d={3.1} x={0.24}>
      <group position={[0, 400 * U, 0]} rotation={[swing, 0, k > 0 ? 0.03 * Math.exp(-k / 9) * Math.sin(k * 0.6) : 0]}>
        <Card id="chainL" d={chain(-210)} color={B.gold} at={[0, -96 * U, 0]} t={0.02} />
        <Card id="chainR" d={chain(210)} color={B.gold} at={[0, -96 * U, 0]} t={0.02} />
        <group position={[0, -200 * U, 0]}>
          <Card id="spam" d={roundRect(-292, -112, 584, 224, 16)} color={B.spam} t={0.07} res={2.2} glow={0.22} edge="#F2D9B0" art={{
            ink: (c) => {
              c.strokeStyle = "#FFF0D2";
              c.lineWidth = 6;
              c.strokeRect(-272, -92, 544, 184);
              lettering(c, "Spam", 0, 37, 172, { color: "#FFF3DC", gain: 7, track: 0.03 });
            },
          }} />
        </group>
      </group>
    </Pop>
  );
};

const POCKET = "M-320 -205 L-24 34 Q0 54 24 34 L320 -205 L320 205 L-320 205 Z";
const FLAP = "M-320 -205 L320 -205 L26 62 Q0 86 -26 62 Z";
const flourish = (c: Ctx, gold: string, x: number, y: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.scale(s, Math.abs(s));
  c.strokeStyle = gold;
  c.lineWidth = 3;
  c.lineCap = "round";
  c.stroke(new Path2D("M0 0 C20 -26 52 -26 58 -2 C62 18 38 24 34 8 M0 0 C24 14 60 16 92 -4 C108 -16 124 -8 118 4"));
  c.restore();
};

const seal = () =>
  once("sealGeo", () => {
    const s = new THREE.Shape();
    const n = 72;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = (70 + Math.sin(a * 5 + 1) * 5 + Math.sin(a * 9) * 3.5) * U;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const outer = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelThickness: 0.022, bevelSize: 0.024, bevelOffset: -0.02, bevelSegments: 6, curveSegments: 4 });
    const crown = new THREE.Shape();
    ([[-30, -22], [-36, 20], [-16, 2], [0, 28], [16, 2], [36, 20], [30, -22]] as const).forEach(([x, y], i) => (i ? crown.lineTo(x * U, y * U) : crown.moveTo(x * U, y * U)));
    return { outer, crown: new THREE.ExtrudeGeometry(crown, { depth: 0.006, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3 }) };
  });

const Seal: React.FC<{ color: string; at: V3 }> = ({ color, at }) => {
  const g = seal();
  return (
    <group position={at}>
      <mesh geometry={g.outer} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.25} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, 0, 0.043]}>
        <torusGeometry args={[52 * U, 3.6 * U, 10, 56]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.7} envMapIntensity={1.7} />
      </mesh>
      <mesh geometry={g.crown} position={[0, 0, 0.042]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.8} envMapIntensity={1.9} />
      </mesh>
    </group>
  );
};

export type SheetText = { id: string; lines: { text: string; y: number; size: number; hand?: boolean; color?: string; x?: number }[] };

export const Letter: React.FC<{ at?: V3; rot?: V3; scale?: number; open?: number; rise?: number; glow?: number; sealColor?: string; from?: string; sheet?: SheetText; reach?: number; sheetScale?: number }> = ({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1, open = 0, rise = 0, glow = 0, sealColor = "#9C0F16", from = "willowrig.co", sheet, reach = 400, sheetScale = 1 }) => {
  const swing = open * 3.24;
  const behind = open > 0.55;
  return (
    <group position={at} rotation={rot} scale={scale}>
      <Card id="envBack" d={roundRect(-320, -205, 640, 410, 8)} color={B.madder} at={[0, 0, -0.03]} t={0.025} res={1.8} glow={glow * 0.5} art={{
        foil: (c, gold) => {
          c.fillStyle = gold;
          for (let i = 0; i < 90; i++) {
            const x = -300 + (i % 15) * 43 + (Math.floor(i / 15) % 2) * 21;
            const y = -190 + Math.floor(i / 15) * 40;
            c.beginPath();
            c.arc(x, y, 4, 0, 7);
            c.fill();
          }
        },
      }} />
      {sheet && rise > 0 ? (
        <group position={[0, rise * reach * U, 0.004]} scale={[sheetScale, sheetScale, 1]}>
          <Card id={`sheet-${sheet.id}`} d={roundRect(-288, -196, 576, 392, 4)} color="#FFF4DA" t={0.012} res={3} glow={0.12 + glow * 0.3} edge="#FFF6E2" art={{
            ink: (c) => sheet.lines.forEach((l) => lettering(c, l.text, l.x ?? -250, l.y, l.size, { color: l.color ?? B.ink, align: "left", gain: l.size * 0.012, font: l.hand === false ? undefined : HAND, weight: l.hand === false ? "" : "700", track: -0.02 })),
            foil: (c, gold) => {
              c.strokeStyle = gold;
              c.lineWidth = 3;
              c.strokeRect(-274, -182, 548, 364);
            },
          }} />
        </group>
      ) : null}
      <Card id={`pocket-${from}`} d={POCKET} color="#F6E7C6" at={[0, 0, 0.022]} t={0.022} res={3} glow={0.08 + glow * 0.55} edge="#FFF2D4" art={{
        ink: (c, d) => {
          c.strokeStyle = "rgba(120,78,30,0.45)";
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(-320, 205);
          c.lineTo(-40, 24);
          c.moveTo(320, 205);
          c.lineTo(40, 24);
          c.stroke();
          hatch(c, d, { angle: 0.7, gap: 12, width: 2, color: "rgba(130,84,34,0.34)", box: [190, -120, 320, 205], fade: (t) => t, seed: "e" });
          lettering(c, from, 0, 172, 98, { color: B.ink, gain: 3 });
        },
        foil: (c, gold) => {
          flourish(c, gold, -296, 178, 0.62);
          flourish(c, gold, 296, 178, -0.62);
        },
      }} />
      <group position={[0, 205 * U, behind ? -0.004 : 0.05]} rotation={[-swing, 0, 0]}>
        <group position={[0, -205 * U, 0]}>
          <Card id="flap" d={FLAP} color="#FCF0D4" t={0.02} res={2.4} glow={0.08 + glow * 0.55} edge="#FFF2D4" art={{
            ink: (c, d) => hatch(c, d, { angle: 0.68, gap: 13, width: 2, color: "rgba(130,84,34,0.3)", box: [60, -205, 320, 80], fade: (t) => t, seed: "fl" }),
            foil: (c, gold) => {
              c.strokeStyle = gold;
              c.lineWidth = 4;
              c.stroke(new Path2D("M-292 -192 L292 -192 L22 44 Q0 62 -22 44 Z"));
            },
          }} />
          <Card id="flapIn" d={FLAP} color={B.madder} at={[0, 0, -0.012]} t={0.01} res={1.4} shadow={false} art={{ foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 4; c.stroke(new Path2D("M-280 -186 L280 -186 L20 36 Q0 52 -20 36 Z")); } }} />
          <Seal color={sealColor} at={[0, -8 * U, 0.036]} />
        </group>
      </group>
    </group>
  );
};

const smallFaces = () =>
  once("smallFaces", () => {
    const front = canvas(640, 410);
    const c = front.getContext("2d")!;
    c.fillStyle = "#F4E4C2";
    c.fillRect(0, 0, 640, 410);
    c.strokeStyle = "rgba(110,70,26,0.75)";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 410);
    c.lineTo(290, 220);
    c.moveTo(640, 410);
    c.lineTo(350, 220);
    c.stroke();
    c.fillStyle = "#FFF1D2";
    c.shadowColor = "rgba(60,30,8,0.7)";
    c.shadowBlur = 16;
    c.shadowOffsetY = 8;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(640, 0);
    c.lineTo(320, 280);
    c.fill();
    c.fillStyle = "#A8161C";
    c.beginPath();
    c.arc(320, 235, 58, 0, 7);
    c.fill();
    c.shadowColor = "transparent";
    c.strokeStyle = "#E0584E";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(320, 235, 40, 0, 7);
    c.stroke();
    const face = new THREE.MeshStandardMaterial({ map: texture(front), roughness: 0.8 });
    const edge = new THREE.MeshStandardMaterial({ color: "#F0DDB4", roughness: 0.9 });
    return { mats: [edge, edge, edge, edge, face, face], geo: new THREE.BoxGeometry(0.92, 0.59, 0.016) };
  });

export type Post = { at: V3; rot: V3; s?: number };

export const Letters: React.FC<{ list: Post[] }> = ({ list }) => {
  const { mats, geo } = smallFaces();
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mats, 140);
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }, [geo, mats]);
  const place = () => {
    const o = new THREE.Object3D();
    list.slice(0, 140).forEach((p, i) => {
      o.position.set(...p.at);
      o.rotation.set(...p.rot);
      o.scale.setScalar(p.s ?? 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.count = Math.min(140, list.length);
    mesh.instanceMatrix.needsUpdate = true;
  };
  place();
  useLayoutEffect(place);
  return <primitive object={mesh} />;
};

const TREE = (s: number) => `M${s * -420} 40 L${s * -420} -1900 C${s * -200} -1860 ${s * -150} -1740 ${s * -190} -1640 C${s * -60} -1620 ${s * -40} -1480 ${s * -140} -1410 C${s * 10} -1370 ${s * 20} -1200 ${s * -110} -1150 C${s * 30} -1090 ${s * 10} -930 ${s * -130} -900 C${s * -40} -830 ${s * -70} -700 ${s * -210} -690 C${s * -230} -400 ${s * -210} -160 ${s * -110} 40 Z`;

export const Trees: React.FC<{ x?: number; color?: string }> = ({ x = 1.62, color = "#092740" }) => (
  <Pop d={4.3}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * (x + 0.72), 0, 0]}>
        <Card id={`tree${s}${color}`} d={TREE(-s)} color={color} res={0.8} t={0.05} edge="#C8A86E" art={{
          ink: (c) => {
            for (let i = 0; i < 130; i++) {
              const px = (random(`tx${i}`) * 420 - 60) * s;
              const py = -random(`ty${i}`) * 1800;
              c.fillStyle = i % 4 ? "rgba(46,120,116,0.42)" : "rgba(2,10,12,0.6)";
              taper(c, px, py, px + 20 * s, py - 26, px + 66 * s, py - 22, 9);
              taper(c, px, py, px + 6 * s, py - 34, px + 40 * s, py - 60, 8);
            }
          },
          foil: (c, gold) => {
            c.fillStyle = gold;
            for (let i = 0; i < 26; i++) {
              const px = -s * (10 + random(`gx${i}`) * 220) * -1 + (s < 0 ? -60 : 60);
              const py = -200 - random(`gy${i}`) * 1500;
              taper(c, px, py, px + 10, py - 12, px + 26, py - 24, 6);
            }
          },
        }} />
      </group>
    ))}
  </Pop>
);

const grad = (c: Ctx, stops: [number, string][]) => {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g;
  c.fillRect(-1000, 0, 2000, 1930);
};

const waves = (c: Ctx, cx: number, cy: number, color: string, from: number, gap: number, n: number, width: number) => {
  c.fillStyle = color;
  for (let r = 0; r < n; r++) {
    const rad = from + r * gap;
    let a = random(`wa${r}`) * 6.28;
    const end = a + Math.PI * 2;
    while (a < end) {
      const span = (90 + random(`ws${r}${a.toFixed(2)}`) * 190) / rad;
      const m = a + span / 2;
      const k = 1 / Math.cos(span / 2);
      taper(c, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, cx + Math.cos(m) * rad * k, cy + Math.sin(m) * rad * k, cx + Math.cos(a + span) * rad, cy + Math.sin(a + span) * rad, width);
      a += span * 1.06;
    }
  }
};

const star = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const q = i % 2 ? r * 0.3 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.fill();
};

export const NIGHT: Print = {
  key: "night",
  draw: (c) => {
    grad(c, [[0, "#04203A"], [0.5, "#0B4566"], [0.85, "#2A7F96"], [1, "#2A7F96"]]);
    waves(c, 520, 420, "rgba(90,180,210,0.42)", 150, 27, 60, 4.2);
  },
  foil: (c, gold) => {
    c.fillStyle = gold;
    c.beginPath();
    c.arc(520, 420, 104, 0, 7);
    c.arc(562, 392, 92, 0, 7, true);
    c.fill("evenodd");
    for (let i = 0; i < 64; i++) star(c, -920 + random(`sx${i}`) * 1840, 90 + random(`sy${i}`) * 1100, 7 + random(`sr${i}`) * 15);
  },
};

export const DAWN: Print = {
  key: "dawn",
  draw: (c) => {
    grad(c, [[0, "#7A1A20"], [0.32, "#C4481C"], [0.62, "#F09A2C"], [1, "#FFD069"]]);
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      c.fillStyle = i % 2 ? "rgba(255,214,120,0.3)" : "rgba(120,20,16,0.2)";
      c.beginPath();
      c.moveTo(0, 1180);
      c.lineTo(Math.cos(a) * 2200, 1180 + Math.sin(a) * 2200);
      c.lineTo(Math.cos(a + 0.142) * 2200, 1180 + Math.sin(a + 0.142) * 2200);
      c.fill();
    }
    waves(c, 0, 1180, "rgba(130,24,14,0.32)", 330, 46, 34, 4);
  },
  foil: (c, gold) => {
    c.fillStyle = gold;
    for (let i = 0; i < 22; i++) {
      const a = Math.PI + (i / 21) * Math.PI;
      taper(c, Math.cos(a) * 360, 1180 + Math.sin(a) * 360, Math.cos(a) * 700, 1180 + Math.sin(a) * 700, Math.cos(a) * (i % 2 ? 1250 : 980), 1180 + Math.sin(a) * (i % 2 ? 1250 : 980), 12);
    }
  },
};

const ground = (key: string, base: string, blade: string, roadColor: string, road: (y: number) => [number, number], roadFrom: number): Print => ({
  key,
  draw: (c) => {
    c.fillStyle = base;
    c.fillRect(-1000, 0, 2000, 1930);
    for (let i = 0; i < 900; i++) {
      const x = -980 + random(`gx${i}`) * 1960;
      const y = random(`gy${i}`) * 1920;
      c.fillStyle = i % 3 ? blade : "rgba(2,14,16,0.5)";
      taper(c, x, y, x + 6, y - 22, x + 14, y - 40, 5);
    }
    c.fillStyle = "#4A2E14";
    c.beginPath();
    for (let y = roadFrom; y <= 1930; y += 30) c.lineTo(road(y)[0] - road(y)[1], y);
    for (let y = 1930; y >= roadFrom; y -= 30) c.lineTo(road(y)[0] + road(y)[1], y);
    c.fill();
    c.save();
    c.clip();
    const tones = [roadColor, "#A97A3E", "#D2A866", "#8F6430", "#C2904C"];
    for (let k = 0, y = roadFrom; y < 1930; k++, y += 74) {
      const [m, h] = road(y);
      let x = m - h - random(`rc${k}`) * 60;
      for (let i = 0; x < m + h; i++) {
        const sw = 54 + random(`rs${k}-${i}`) * 48;
        const sy = y + (random(`rt${k}-${i}`) - 0.5) * 16;
        c.fillStyle = tones[Math.floor(random(`ro${k}-${i}`) * tones.length)]!;
        c.beginPath();
        c.roundRect(x + 4, sy + 4, sw - 8, 66, 26);
        c.fill();
        c.fillStyle = "rgba(255,236,190,0.35)";
        taper(c, x + 14, sy + 14, x + sw / 2, sy + 8, x + sw - 16, sy + 14, 4);
        c.fillStyle = "rgba(50,24,6,0.45)";
        taper(c, x + 12, sy + 60, x + sw / 2, sy + 68, x + sw - 12, sy + 58, 6);
        x += sw;
      }
    }
    c.restore();
  },
  foil: (c, gold) => {
    c.strokeStyle = gold;
    c.lineWidth = 7;
    [-1, 1].forEach((s) => {
      c.beginPath();
      for (let y = roadFrom; y <= 1930; y += 30) c.lineTo(road(y)[0] + s * (road(y)[1] + 10), y);
      c.stroke();
    });
  },
});

export const GROUND = {
  gate: ground("g-gate", "#123F42", "rgba(70,150,136,0.6)", "#B98A48", (y) => [0, 250 + (y - 700) * 0.06], 300),
  castle: ground("g-castle", "#143F3C", "rgba(80,150,120,0.6)", "#C0924E", (y) => [0, 190 + (y - 700) * 0.1], 300),
  houses: ground("g-houses", "#1C5148", "rgba(120,180,130,0.6)", "#C99C56", (y) => [Math.sin(y / 330) * 220, 150 + (y - 700) * 0.1], 500),
  last: ground("g-last", "#4A3A1E", "rgba(240,180,90,0.5)", "#D8A858", (y) => [0, 240 + (y - 700) * 0.1], 300),
};

const tower = (x: number, wd: number, top: number, teeth: number, hole = "", foot = "") => {
  const step = wd / (teeth * 2 - 1);
  let d = `M${x - wd / 2} 0 L${x - wd / 2} ${top + 36}`;
  for (let i = 0; i < teeth * 2 - 1; i++) {
    const y = i % 2 ? top + 36 : top;
    d += ` L${x - wd / 2 + i * step} ${y} L${x - wd / 2 + (i + 1) * step} ${y}`;
  }
  return `${d} L${x + wd / 2} 0 ${foot} Z ${hole}`;
};
const windowHole = (x: number, y: number, ww: number, wh: number) => `M${x - ww / 2} ${y} L${x - ww / 2} ${y - wh + ww / 2} A${ww / 2} ${ww / 2} 0 0 1 ${x + ww / 2} ${y - wh + ww / 2} L${x + ww / 2} ${y} Z `;
const roof = (x: number, wd: number, y: number, h: number) => `M${x - wd / 2} ${y} C${x - wd * 0.28} ${y - h * 0.3} ${x - wd * 0.1} ${y - h * 0.62} ${x} ${y - h} C${x + wd * 0.1} ${y - h * 0.62} ${x + wd * 0.28} ${y - h * 0.3} ${x + wd / 2} ${y} Q${x} ${y + 34} ${x - wd / 2} ${y} Z`;

const roofArt = {
  ink: (c: Ctx, d: string, b: { x: number; y: number; w: number; h: number }) => {
    c.clip(new Path2D(d));
    for (let y = b.y; y < b.y + b.h + 40; y += 34) {
      for (let x = b.x - 20; x < b.x + b.w + 20; x += 40) {
        const o = (Math.floor((y - b.y) / 34) % 2) * 20;
        c.strokeStyle = "rgba(40,4,10,0.75)";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x + o, y, 21, 0, Math.PI);
        c.stroke();
        c.strokeStyle = "rgba(255,150,110,0.35)";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x + o, y - 4, 19, 0.4, Math.PI - 1.2);
        c.stroke();
      }
    }
    hatch(c, d, { angle: 1.3, gap: 11, width: 4, color: "rgba(30,2,8,0.5)", box: [b.x + b.w * 0.55, b.y, b.x + b.w, b.y + b.h], seed: "rf" });
  },
};

const castleStone = stone("c", ["#D2A868", "#C2955A", "#DDB878", "#B4864C"], "rgba(70,34,10,0.62)", 104, 50);
const castleBack = stone("cb", ["#A87B4A", "#9A6D40", "#B58A56"], "rgba(50,22,8,0.62)", 96, 46);

const BANNER = "M-400 -84 L400 -84 L400 62 L330 96 L260 62 L180 96 L90 62 L0 96 L-90 62 L-180 96 L-260 62 L-330 96 L-400 62 Z";
const castleArch = "L172 0 L172 -230 C172 -330 96 -392 0 -392 C-96 -392 -172 -330 -172 -230 L-172 0";

const Pennant: React.FC<{ f: number; at: V3; size?: [number, number]; seed: number; color?: string }> = ({ f, at, size = [0.95, 0.42], seed, color = B.madder }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 18, 1), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const wave = Math.sin(u * 6 - f * 0.22 + seed) * 0.09 * u;
    const half = (size[1] / 2) * (1 - u * 0.82);
    [1, -1].forEach((s, r) => pos.setXYZ(r * 19 + i, u * size[0], s * half + wave * 0.8, Math.cos(u * 6 - f * 0.22 + seed) * 0.1 * u));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={at}>
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.9, 10]} />
        <meshStandardMaterial color="#D99A3A" metalness={1} roughness={0.3} />
      </mesh>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.75} />
      </mesh>
    </group>
  );
};

const Lit: React.FC<{ z: number; w: number; h: number; y: number; x?: number; power: number }> = ({ z, w, h, y, x = 0, power }) => (
  <mesh position={[x, y, z]}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial color={new THREE.Color("#FF9C2E").multiplyScalar(0.2 + power * 0.95)} toneMapped={false} />
  </mesh>
);

export const Castle: React.FC<{ f: number; power: number; doors?: number; banner?: number; unfurl?: number }> = ({ f, power, doors = 1, banner = 1 }) => {
  const keepHoles = windowHole(0, -820, 60, 120) + windowHole(-90, -640, 46, 96) + windowHole(90, -640, 46, 96);
  const sideHole = (x: number) => windowHole(x, -540, 52, 116) + windowHole(x, -330, 44, 90);
  return (
    <>
      <Pop d={0.9}>
        <Lit z={-0.03} w={0.86} h={1.1} y={2.5} power={power} />
        <Card id="keep" d={tower(0, 330, -1010, 5, keepHoles)} color="#5C3718" t={0.05} art={{ ink: castleBack }} />
        <Card id="keepRoof" d={roof(0, 400, -970, 380)} color={B.madder} at={[0, 0, 0.06]} art={roofArt} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Card id={`turret${s}`} d={tower(s * 330, 150, -850, 3, windowHole(s * 330, -700, 40, 90))} color="#5C3718" at={[0, 0, -0.06]} art={{ ink: castleBack }} />
            <Lit z={-0.09} w={0.3} h={0.5} x={s * 1.1} y={2.45} power={power} />
            <Card id={`turretRoof${s}`} d={roof(s * 330, 214, -820, 270)} color="#8C1B24" at={[0, 0, 0]} art={roofArt} />
          </group>
        ))}
        <Pennant f={f} at={[0, 4.78, 0.05]} seed={0} size={[1.1, 0.5]} />
      </Pop>
      <Pop d={1.6}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Lit z={-0.03} w={0.5} h={1.5} x={s * 1.6} y={1.4} power={power} />
            <Card id={`round${s}`} d={tower(s * 480, 260, -700, 5, sideHole(s * 480))} color="#5C3718" art={{ ink: castleBack }} />
            <Card id={`roundRoof${s}`} d={roof(s * 480, 320, -668, 330)} color={B.madder} at={[0, 0, 0.06]} art={roofArt} />
            <Pennant f={f + s * 9} at={[s * 1.6, 3.62, 0.05]} seed={s * 2} color={s < 0 ? "#D08A28" : B.madder} />
          </group>
        ))}
      </Pop>
      <Pop d={2.05}>
        <Card id="hall" d={roundRect(-210, -420, 420, 440, 4)} color="#FFB040" glow={0.4 + power * 0.4} shadow={false} at={[0, 0, 0]} t={0.02} art={{
          ink: (c) => {
            const g = c.createRadialGradient(0, -170, 20, 0, -170, 320);
            g.addColorStop(0, "#FFE9A0");
            g.addColorStop(1, "#D9721C");
            c.fillStyle = g;
            c.fillRect(-300, -500, 600, 600);
          },
        }} />
      </Pop>
      <Pop d={2.5}>
        <Card id="front" d={tower(0, 700, -540, 9, "", castleArch)} color="#6E451F" t={0.07} res={2} art={{ ink: castleStone }} />
        <Card id="archRing" d="M-216 0 L-216 -232 C-216 -354 -120 -438 0 -438 C120 -438 216 -354 216 -232 L216 0 L172 0 L172 -230 C172 -330 96 -392 0 -392 C-96 -392 -172 -330 -172 -230 L-172 0 Z" color="#E9CB8E" at={[0, 0, 0.08]} t={0.05} res={2.6} art={{
          ink: (c) => {
            c.strokeStyle = "rgba(90,46,12,0.8)";
            c.lineWidth = 4;
            for (let i = 0; i <= 12; i++) {
              const a = Math.PI + (i / 12) * Math.PI;
              c.beginPath();
              c.moveTo(Math.cos(a) * 160, -236 + Math.sin(a) * 148);
              c.lineTo(Math.cos(a) * 236, -236 + Math.sin(a) * 222);
              c.stroke();
            }
            [-1, 1].forEach((s) => [-60, -120, -180].forEach((y) => { c.beginPath(); c.moveTo(s * 166, y); c.lineTo(s * 222, y); c.stroke(); }));
          },
          foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 6; c.stroke(new Path2D("M-182 0 L-182 -231 C-182 -336 -102 -402 0 -402 C102 -402 182 -336 182 -231 L182 0")); },
        }} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <group position={[s * 172 * U, 0, 0.02]} rotation={[0, s * doors * 1.9, 0]}>
              <group position={[-s * 172 * U, 0, 0]}>
                <Card both id={`door${s}`} d={s < 0 ? "M-172 0 L-172 -230 C-172 -330 -96 -392 0 -392 L0 0 Z" : "M172 0 L172 -230 C172 -330 96 -392 0 -392 L0 0 Z"} color="#6B2A16" t={0.04} res={1.6} art={{ ink: (c) => { c.strokeStyle = "rgba(20,4,2,0.8)"; c.lineWidth = 5; for (let x = -160; x < 170; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -400); c.stroke(); } }, foil: (c, gold) => { c.fillStyle = gold; [-90, -250].forEach((y) => c.fillRect(-172, y, 344, 16)); } }} />
              </group>
            </group>
            <Card id={`guard${s}`} d={tower(s * 400, 190, -660, 4, windowHole(s * 400, -470, 56, 130))} color="#6E451F" at={[0, 0, 0.12]} t={0.07} res={1.6} art={{ ink: castleStone }} />
            <Lit z={0.1} w={0.24} h={0.5} x={s * 1.333} y={1.78} power={power} />
          </group>
        ))}
      </Pop>
      <pointLight position={[0, 0.8, 2.9]} color="#FFA63C" intensity={power * 9} distance={5} decay={2} />
      {banner > 0 ? (
        <Pop d={2.86}>
          <group position={[0, 505 * U, 0]} rotation={[(1 - banner) * 1.5 + Math.sin(f * 0.08) * 0.02, 0, 0]}>
            <Card id="banner" d={BANNER} color="#B11F28" t={0.03} res={2.4} glow={0.1} edge="#F0D8A8" art={{
              ink: (c, d) => hatch(c, d, { angle: 1.5, gap: 22, width: 5, color: "rgba(60,2,10,0.35)", box: [-400, -84, 400, 100], seed: "bn" }),
              foil: (c, gold) => {
                c.strokeStyle = gold;
                c.lineWidth = 5;
                c.strokeRect(-382, -70, 764, 118);
                lettering(c, "willowrig.co", 0, 34, 148, { color: gold, gain: 4.5, track: 0.012 });
              },
            }} />
          </group>
        </Pop>
      ) : null}
    </>
  );
};

export const Rays: React.FC<{ f: number; power: number; at: V3; scale?: number }> = ({ f, power, at, scale = 1 }) => (
  <group position={at} rotation={[0, 0, f * 0.008]} scale={scale}>
    <Card id="rays" d={(() => {
      const n = 22;
      let d = "";
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const r = i % 2 ? 110 : i % 4 ? 330 : 400;
        d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)} `;
      }
      return `${d}Z`;
    })()} color={B.gold} t={0.03} shadow={false} glow={power * 0.5} edge="#FFD98A" art={{ foil: (c, gold) => { c.fillStyle = gold; c.fillRect(-420, -420, 840, 840); } }} />
  </group>
);

const HOUSE = { w: 560, body: 262, roof: 116 };
export type HouseProps = { f: number; id: string; domain: string; wall: string; roofColor: string; door: string; lit: number; up: number; stampAt?: number };

const plaster = (c: Ctx, d: string, b: { x: number; y: number; w: number; h: number }) => {
  hatch(c, d, { angle: 1.25, gap: 13, width: 3.4, color: "rgba(70,30,8,0.42)", box: [b.x + b.w * 0.6, b.y, b.x + b.w, b.y + b.h], fade: (t) => 0.3 + t, seed: "pl" });
  c.strokeStyle = "rgba(66,28,8,0.75)";
  c.lineWidth = 13;
  c.strokeRect(b.x + 8, b.y + 4, b.w - 16, b.h);
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(b.x, b.y + 118);
  c.lineTo(b.x + b.w, b.y + 118);
  c.stroke();
};

export const House: React.FC<HouseProps> = ({ f, id, domain, wall, roofColor, door, lit, up }) => {
  const { w: hw, body, roof: rh } = HOUSE;
  const wins = [-190, 0, 190];
  const cx = id === "c" ? -170 : 170;
  const holes = wins.map((x) => windowHole(x, -body + 104, 84, 84)).join("");
  return (
    <group rotation={[(1 - up) * (Math.PI / 2), 0, 0]}>
      <mesh position={[0, (body - 60) * U, -0.03]}>
        <planeGeometry args={[(hw - 40) * U, 100 * U]} />
        <meshBasicMaterial color={new THREE.Color("#FF9A2A").multiplyScalar(0.06 + lit * 1.15)} toneMapped={false} />
      </mesh>
      <Card id={`chim-${id}`} d={`M${cx - 30} ${-body - 60} L${cx - 30} ${-body - rh - 24} L${cx - 42} ${-body - rh - 24} L${cx - 42} ${-body - rh - 46} L${cx + 42} ${-body - rh - 46} L${cx + 42} ${-body - rh - 24} L${cx + 30} ${-body - rh - 24} L${cx + 30} ${-body - 60} Z`} color={door} at={[0, 0, -0.05]} t={0.04} art={{ ink: stone(`ch${id}`, [door, "rgba(255,220,170,0.15)"], "rgba(30,8,4,0.6)", 40, 24) }} />
      <Card id={`body-${id}`} d={`M${-hw / 2} 0 L${-hw / 2} ${-body} L${hw / 2} ${-body} L${hw / 2} 0 Z ${holes}`} color={wall} t={0.06} res={2} art={{ ink: plaster }} />
      <Card id={`roof-${id}`} d={`M${-hw / 2 - 46} ${-body + 14} L${-hw / 2 + 74} ${-body - rh} L${hw / 2 - 74} ${-body - rh} L${hw / 2 + 46} ${-body + 14} Z`} color={roofColor} at={[0, 0, 0.09]} t={0.05} art={roofArt} />
      <Card id={`frames-${id}`} d={wins.map((x) => `${roundRect(x - 54, -body + 8, 108, 110, 8)} ${windowHole(x - 21, -body + 104, 36, 78)} ${windowHole(x + 21, -body + 104, 36, 78)}`).join(" ")} color="#F0DDB2" at={[0, 0, 0.065]} t={0.03} res={2} />
      <Card id={`door-${id}`} d={windowHole(0, 0, 92, 96)} color={door} at={[0, 0, 0.065]} t={0.03} res={2} />
      <Card id={`sign-${id}`} d={roundRect(-hw / 2 - 26, -body + 124, hw + 52, 138, 10)} color="#FFF1CF" at={[0, 0, 0.16]} t={0.05} res={2.6} glow={0.14 + lit * 0.12} edge="#FFF4DC" art={{
        ink: (c) => lettering(c, domain, 0, -body + 218, domain.length > 15 ? 92 : 98, { color: B.ink, gain: 3 }),
        foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 6; c.strokeRect(-hw / 2 - 14, -body + 135, hw + 28, 116); },
      }} />
      <Glow at={[0, (body - 60) * U, 0.2]} size={[2.4, 1.1]} color="#FF9C32" opacity={lit * 0.42} />
      {up > 0.98 && lit > 0.5 ? [0, 1, 2].map((i) => {
        const t = ((f * 0.012 + i / 3) % 1);
        return <Glow key={i} at={[(cx + Math.sin(t * 5 + i) * 14) * U, (body + rh + 60 + t * 150) * U, 0.02]} size={0.2 + t * 0.45} color="#C9D6CC" opacity={0.16 * Math.sin(t * Math.PI)} />;
      }) : null}
    </group>
  );
};

const hill = (pts: string) => `M-1000 40 ${pts} L1000 40 Z`;
export const HILLS = {
  far: hill("L-1000 -650 C-700 -740 -480 -712 -240 -704 C20 -696 300 -800 620 -790 C800 -770 900 -700 1000 -680"),
  mid: hill("L-1000 -420 C-760 -400 -560 -330 -320 -330 C-60 -340 60 -354 330 -354 C560 -354 760 -400 1000 -450"),
  near: hill("L-1000 -60 C-700 -90 -460 -8 -180 -6 C120 -4 340 -70 1000 -150"),
};

const ROADS = {
  far: "M-150 -690 C-140 -600 60 -590 330 -560 C520 -530 520 -440 470 -300",
  mid: "M190 -344 C190 -270 100 -240 -160 -210 C-430 -180 -470 -80 -420 60",
  near: "M-150 0 C-120 30 0 40 60 60",
};

const CYPRESS = "M-12 0 L-12 -40 C-62 -60 -66 -150 -40 -230 C-26 -280 -8 -310 0 -350 C8 -310 26 -280 40 -230 C66 -150 62 -60 12 -40 L12 0 Z";
export const Cypress: React.FC<{ list: { d: number; x: number; y: number; s: number }[] }> = ({ list }) => (
  <>
    {list.map((t, i) => (
      <Pop key={i} d={t.d} x={t.x} y={t.y}>
        <Card id={`cypress${i % 2}`} d={CYPRESS} color={i % 2 ? "#1F6F68" : "#154F58"} t={0.05} res={1.6} scale={t.s} art={{
          ink: (c) => {
            for (let k = 0; k < 46; k++) {
              const y = -46 - k * 6;
              c.fillStyle = k % 3 ? "rgba(3,24,30,0.55)" : "rgba(140,220,200,0.4)";
              const x = (random(`cy${i % 2}${k}`) - 0.5) * 80;
              taper(c, x, y, x + 8, y - 18, x + (x < 0 ? 12 : -6), y - 44, 4);
            }
          },
          foil: (c, gold) => {
            c.fillStyle = gold;
            taper(c, 0, -60, 7, -190, 0, -330, 3);
          },
        }} />
      </Pop>
    ))}
  </>
);

export const Hill: React.FC<{ id: keyof typeof HILLS; color: string; d: number; line: string }> = ({ id, color, d, line }) => (
  <Pop d={d}>
    <Card id={`hill-${id}-${color}`} d={HILLS[id]} color={color} t={0.05} res={1.1} art={{
      ink: (c, path) => {
        c.clip(new Path2D(path));
        for (let i = 0; i < 260; i++) {
          const x = -1000 + random(`hx${id}${i}`) * 2000;
          const y = -760 + random(`hy${id}${i}`) * 800;
          c.fillStyle = i % 3 ? line : "rgba(2,20,20,0.4)";
          taper(c, x, y, x + 60, y - 16 + Math.sin(x / 200) * 14, x + 130, y - 4, 5);
        }
        const road = new Path2D(ROADS[id]);
        c.lineCap = "round";
        ([["#E0A848", 112], ["#5A3514", 100], ["#C08C48", 90]] as const).forEach(([col, lw]) => {
          c.strokeStyle = col;
          c.lineWidth = lw;
          c.stroke(road);
        });
        c.setLineDash([26, 22]);
        c.lineCap = "butt";
        c.strokeStyle = "rgba(74,40,12,0.55)";
        c.lineWidth = 74;
        c.stroke(road);
        c.strokeStyle = "rgba(255,232,180,0.35)";
        c.lineWidth = 34;
        c.lineDashOffset = 20;
        c.stroke(road);
      },
    }} />
  </Pop>
);

export const Wheel: React.FC<{ turn: number }> = ({ turn }) => (
  <Pop d={0.45}>
    <group position={[0.55, 640 * U, 0]} rotation={[0, 0, turn]}>
      <Card id="wheel" d={disc(700)} color={B.night} t={0.05} res={1.3} glow={0.12} art={{
        ink: (c) => {
          c.save();
          c.beginPath();
          c.rect(-720, -720, 1440, 720);
          c.clip();
          const g = c.createRadialGradient(0, -380, 60, 0, -380, 760);
          g.addColorStop(0, "#FFC95C");
          g.addColorStop(0.5, "#EE8A24");
          g.addColorStop(1, "#B6321A");
          c.fillStyle = g;
          c.fillRect(-720, -720, 1440, 720);
          for (let i = 0; i < 32; i++) {
            const a = (i / 32) * Math.PI * 2;
            c.fillStyle = "rgba(255,226,140,0.42)";
            taper(c, Math.cos(a) * 130, -400 + Math.sin(a) * 130, Math.cos(a) * 300, -400 + Math.sin(a) * 300, Math.cos(a) * 620, -400 + Math.sin(a) * 620, 15);
          }
          c.restore();
          c.save();
          c.beginPath();
          c.rect(-720, 0, 1440, 720);
          c.clip();
          c.fillStyle = "#0C3B4A";
          c.fillRect(-720, 0, 1440, 720);
          waves(c, 0, 400, "rgba(100,190,190,0.45)", 150, 30, 26, 4);
          c.restore();
        },
        foil: (c, gold) => {
          c.fillStyle = gold;
          c.beginPath();
          c.arc(0, -400, 112, 0, 7);
          c.fill();
          c.save();
          c.translate(0, 400);
          c.rotate(Math.PI);
          c.beginPath();
          c.arc(0, 0, 112, 0, 7);
          c.arc(44, -28, 98, 0, 7, true);
          c.fill("evenodd");
          c.restore();
          for (let i = 0; i < 26; i++) star(c, -560 + random(`wx${i}`) * 1120, 60 + random(`wy${i}`) * 540, 9 + random(`wr${i}`) * 13);
          c.strokeStyle = gold;
          c.lineWidth = 12;
          c.beginPath();
          c.arc(0, 0, 684, 0, 7);
          c.stroke();
        },
      }} />
    </group>
  </Pop>
);

const spokes = (() => {
  const r = 92;
  let d = disc(r);
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2 + 0.13;
    const a1 = ((i + 1) / 8) * Math.PI * 2 - 0.13;
    d += ` M${Math.cos(a0) * 28} ${Math.sin(a0) * 28} L${Math.cos(a0) * 70} ${Math.sin(a0) * 70} L${Math.cos((a0 + a1) / 2) * 72} ${Math.sin((a0 + a1) / 2) * 72} L${Math.cos(a1) * 70} ${Math.sin(a1) * 70} L${Math.cos(a1) * 28} ${Math.sin(a1) * 28} Z`;
  }
  return d;
})();

export const Cart: React.FC<{ x: number; roll: number; bump: number }> = ({ x, roll, bump }) => (
  <group position={[x, 0, 0]}>
    <Contact2 />
    <group position={[0, 0.3, 0]} rotation={[0, 0, bump]}>
      <group position={[0, -0.3, 0]}>
        {[-150, -60, 40, 130].map((px, i) => (
          <Card key={px} id={`scroll${i}`} d={roundRect(px - 52, -470 - (i % 2) * 34, 104, 220, 6)} color={i % 2 ? "#FFF3D6" : "#EBD6A8"} at={[0, 0, -0.03 - i * 0.015]} rot={[0, 0, (i - 1.5) * -0.05]} t={0.02} art={{ ink: (c) => { c.fillStyle = "rgba(60,36,14,0.7)"; for (let k = 0; k < 4; k++) c.fillRect(px - 36, -446 - (i % 2) * 34 + k * 20, 72 - k * 9, 6); } }} />
        ))}
        <Card id="cartBody" d="M-322 -372 L322 -372 L276 -96 Q0 -62 -276 -96 Z" color={B.madder} t={0.08} res={2} art={{
          ink: (c, d) => { c.strokeStyle = "rgba(40,2,8,0.6)"; c.lineWidth = 5; [-330, -160].forEach((y) => { c.beginPath(); c.moveTo(-330, y); c.lineTo(330, y); c.stroke(); }); hatch(c, d, { angle: 1.4, gap: 12, width: 3.4, color: "rgba(40,2,8,0.5)", box: [140, -380, 330, -80], seed: "ct" }); },
          foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 11; c.stroke(new Path2D("M-306 -358 L306 -358 L264 -106 Q0 -76 -264 -106 Z")); },
        }} />
        <Card id="cartLabel" d={roundRect(-262, -326, 524, 166, 12)} color="#FFF1CF" at={[0, 0, 0.09]} t={0.04} res={2.8} glow={0.16} edge="#FFF4DC" art={{ ink: (c) => lettering(c, "Invoices", 0, -198, 158, { color: B.ink, gain: 5 }), foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 5; c.strokeRect(-250, -314, 500, 142); } }} />
        <Card id="crown" d="M-120 -372 L-146 -500 L-76 -440 L0 -540 L76 -440 L146 -500 L120 -372 Z" color={B.gold} at={[0, 0, 0.1]} t={0.05} res={2} glow={0.16} edge="#C98B34" art={{ foil: (c, gold) => { c.fillStyle = gold; c.fillRect(-160, -560, 320, 200); } }} />
        <group position={[0, 0, 0.16]}>{rivets([[-146, -504], [0, -546], [146, -504], [-60, -394], [0, -394], [60, -394]], 13)}</group>
        {[-190, 190].map((wx) => (
          <group key={wx} position={[wx * U, 92 * U, 0.15]} rotation={[0, 0, roll]}>
            <Card id="cartWheel" d={spokes} color={B.gold} t={0.06} res={2} edge="#8C5A1A" art={{ foil: (c, gold) => { c.fillStyle = gold; c.fillRect(-100, -100, 200, 200); } }} />
          </group>
        ))}
      </group>
    </group>
  </group>
);

const Contact2: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.03, 0.1]} renderOrder={2}>
    <planeGeometry args={[2.6, 0.7]} />
    <meshBasicMaterial color="#000" transparent opacity={0.35} depthWrite={false} />
  </mesh>
);

const SCROLL = "M-440 -330 L440 -330 L440 330 L-440 330 Z";
export const NameScroll: React.FC<{ names: string[]; ticks: number[]; roll: number }> = ({ names, ticks, roll }) => {
  if (roll >= 1) return null;
  const k = 1 - roll;
  return (
    <group>
      <group position={[0, 330 * U * (1 - k), 0]} scale={[1, k, 1]}>
        <Card id="names" d={SCROLL} color="#FBEBC6" t={0.03} res={2.2} glow={0.12} edge="#FFF4DC" art={{
          ink: (c) => names.forEach((n, i) => {
            lettering(c, n, -390, -156 + i * 206, 106, { color: B.ink, gain: 3, align: "left" });
            if (i < 2) { c.fillStyle = "rgba(110,66,20,0.5)"; taper(c, -400, -98 + i * 206, 0, -94 + i * 206, 400, -98 + i * 206, 5); }
          }),
        }} />
        {ticks.map((t, i) => (
          <group key={i} position={[340 * U, (188 - i * 206) * U, 0.035]} scale={0.6 + t * 0.4}>
            {t > 0 ? <Card id="tick" d="M-62 -4 L-34 -34 L-10 -8 L46 -70 L72 -42 L-10 44 Z" color={B.green} t={0.04} res={2.4} glow={0.25} edge="#8FD0A4" /> : null}
          </group>
        ))}
      </group>
      {[330, 330 - 660 * k].map((y, i) => (
        <mesh key={i} position={[0, y * U, 0.03]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 3.15, 24]} />
          <meshStandardMaterial color="#D8973A" metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

export const MakerPlate: React.FC<{ names: string[]; stamp: number; ticks: number[] }> = ({ names, stamp, ticks }) => (
  <group>
    <Card id="maker" d={roundRect(-480, -430, 960, 860, 26)} color="#FCECC8" t={0.09} res={2} glow={0.12} edge="#FFF4DC" art={{
      ink: (c) => {
        lettering(c, "Built by", 0, -284, 110, { color: B.ink, gain: 3 });
        names.forEach((n, i) => {
          lettering(c, n, -410, 96 + i * 132, 92, { color: B.ink, gain: 2.6, align: "left" });
          c.fillStyle = "rgba(110,66,20,0.45)";
          taper(c, -420, 0 + i * 132, 0, 4 + i * 132, 420, 0 + i * 132, 5);
        });
      },
      foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 9; c.strokeRect(-452, -402, 904, 804); c.lineWidth = 3; c.strokeRect(-436, -386, 872, 772); },
    }} />
    {stamp > 0 ? (
      <group position={[0, 142 * U, 0.09 + (1 - stamp) * 1.6]} rotation={[0, 0, (1 - stamp) * 0.1]}>
        <Card id="makerLogo" d={roundRect(-414, -96, 828, 192, 20)} color={B.brand} t={0.05} res={2.4} glow={0.16} edge="#BFD2F2" art={{ ink: (c) => logo(c, -336, -58, 122, "#FFF6E2") }} />
      </group>
    ) : null}
    {ticks.map((t, i) => (t > 0 ? (
      <group key={i} position={[360 * U, (-62 - i * 132) * U, 0.095]} scale={0.5 + t * 0.32}>
        <Card id="tick" d="M-62 -4 L-34 -34 L-10 -8 L46 -70 L72 -42 L-10 44 Z" color={B.green} t={0.04} res={2.4} glow={0.25} edge="#8FD0A4" />
      </group>
    ) : null))}
  </group>
);

const OFFER_FREE = 292;
const PAGE_D = "M-486 470 L-486 -330 C-300 -350 -170 -420 0 -470 C170 -420 300 -350 486 -330 L486 470 Z";
export const OfferPage: React.FC<{ f: number; at: { start: number; free: number; url: number; pay: number } }> = ({ f, at }) => {
  const press = (t: number) => tween(f, t - 2, t + 5, EASE.out);
  return (
    <group>
      <Card id="offer" d={PAGE_D} color="#FBEAC4" t={0.09} res={2.4} glow={0.1} edge="#FFF4DC" art={{
        ink: (c) => logo(c, -146, 362, 60, B.brand, B.ink),
        foil: (c, gold) => {
          c.strokeStyle = gold;
          c.lineWidth = 10;
          c.stroke(new Path2D("M-460 444 L-460 -308 C-290 -326 -164 -392 0 -440 C164 -392 290 -326 460 -308 L460 444 Z"));
          c.lineWidth = 3;
          c.stroke(new Path2D("M-444 428 L-444 -294 C-284 -312 -160 -376 0 -422 C160 -376 284 -312 444 -294 L444 428 Z"));
          flourish(c, gold, 14, -344, 1.1);
          flourish(c, gold, -14, -344, -1.1);
        },
      }} />
      <Word id="oInitial" p={press(at.start)} x={-318} y={-138} w={230} h={262} initial />
      <Word id="oStart" p={press(at.start)} x={-6} y={-128} w={400} h={220} text="tart" size={222} align="left" />
      <Word id="oFree" p={press(at.free)} x={OFFER_FREE} y={-128} w={330} h={220} text="free" size={222} align="left" />
      <Word id="oUrl" p={press(at.url)} x={0} y={108} w={900} h={230} text="mailinfra.co" size={200} color={B.brand} />
      <Word id="oPay" p={press(at.pay)} x={0} y={276} w={900} h={170} text="Pay once it works." size={134} />
    </group>
  );
};

const Word: React.FC<{ id: string; p: number; x: number; y: number; w: number; h: number; text?: string; size?: number; color?: string; initial?: boolean; align?: CanvasTextAlign }> = ({ id, p, x, y, w, h, text = "", size = 100, color = B.ink, initial, align = "center" }) => {
  if (p <= 0) return null;
  if (initial)
    return (
      <group position={[x * U, -y * U, 0.09 + (1 - p) * 0.7]}>
        <Card id="initial" d={roundRect(-118, -132, 236, 264, 14)} color="#9C1D26" t={0.05} res={2.6} glow={0.1} edge="#F2D9A8" art={{
          ink: (c) => { c.strokeStyle = "rgba(60,2,10,0.7)"; for (let i = 0; i < 9; i++) { c.lineWidth = 3; c.beginPath(); c.arc(-118 + (i % 3) * 118, -132 + Math.floor(i / 3) * 132, 52, 0, 7); c.stroke(); } },
          foil: (c, gold) => { c.strokeStyle = gold; c.lineWidth = 6; c.strokeRect(-104, -118, 208, 236); lettering(c, "S", 0, 84, 248, { color: gold, gain: 8 }); },
        }} />
      </group>
    );
  const map = once(`word-${id}`, () => {
    const c = canvas(w * 2.4, h * 2.4);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(2.4, 0, 0, 2.4, (align === "left" ? 14 : w / 2) * 2.4, 0);
    lettering(ctx, text, 0, h * 0.78, size, { color, gain: size * 0.022, align, track: 0.004 });
    return texture(c);
  });
  return (
    <mesh position={[x * U, -y * U, 0.095]} receiveShadow renderOrder={4}>
      <planeGeometry args={[w * U, h * U]} />
      <meshStandardMaterial map={map} transparent opacity={p} roughness={0.7} depthWrite={false} envMapIntensity={0.4} />
    </mesh>
  );
};

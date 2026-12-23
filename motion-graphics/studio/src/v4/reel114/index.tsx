import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { Book, clamp01, Dust, Flash, Glow, lerp, LOOK, Lying, type Look, mixLook, Pop, type Spec, type Spread, Stage, StoryStrip, track, type V3 } from "../kits/fable-book-pro";
import { EASE, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import { Cart, Castle, Cypress, DAWN, GateHouse, Giant, GROUND, Hands, Hill, House, Letter, Letters, MakerPlate, type Mood, NameScroll, NIGHT, OfferPage, type Post, Rays, SpamBoard, Trees, Wheel } from "./art";
import { BURST, EYE, FLAG, HOUSES, LETTER, MAKER, NAMES, OFFER, PULL, REFUSED, REPLY, SLAM, SPAM, STORY, TURN, w, wEnd } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"] as const;
const r = (k: string) => random(k);

const flameAt = (f: number) => {
  const base = 1 + Math.sin(f * 0.37) * 0.025 + Math.sin(f * 0.83 + 1) * 0.02 + Math.sin(f * 0.19 + 2) * 0.025;
  const k = f - SLAM;
  if (k < 0 || k > 40) return base;
  return base * (1 - 0.62 * Math.exp(-k / 8) * (0.75 + 0.25 * Math.cos(k * 1.7)));
};

const HITS = [
  { at: SLAM, amp: 0.13, tail: 6 },
  { at: SPAM + 4, amp: 0.03, tail: 3 },
  { at: REFUSED.stop, amp: 0.018, tail: 3 },
  { at: MAKER.stamp + 3, amp: 0.022, tail: 3 },
  ...Object.values(TURN).map((t) => ({ at: t.to - 1, amp: 0.022, tail: 3 })),
];

const shakeAt = (f: number): [number, number, number] => {
  let x = 0;
  let y = 0;
  HITS.forEach(({ at, amp, tail }) => {
    const k = f - at;
    if (k < 0 || k > tail * 6) return;
    const a = amp * Math.exp(-k / tail);
    x += a * Math.sin(k * 2.3 + 0.5) * 0.55;
    y += a * Math.cos(k * 2.8);
  });
  return [x, y, x * 0.08];
};

const swayAt = (f: number) => (d: number) => {
  let a = Math.sin(f * 0.045 + d * 1.7) * 0.004;
  const lag = d * 1.1;
  const k = f - SLAM - lag * 0.6;
  if (k > 0 && k < 50) a += 0.085 * Math.exp(-k / 9) * Math.sin(k * 0.85);
  Object.values(TURN).forEach((t) => {
    const j = f - t.to - lag * 0.5;
    if (j > 0 && j < 40) a += 0.05 * Math.exp(-j / 7) * Math.sin(j * 0.75);
  });
  return a;
};

const PILE: Post[] = Array.from({ length: 30 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const row = Math.floor(i / 2);
  return { at: [side * ((side < 0 ? 1.86 : 1.4) + r(`px${i}`) * 0.7), 0.03 + (row % 5) * 0.045, 2.95 + r(`pz${i}`) * 1.5], rot: [-Math.PI / 2 + 0.06 + r(`pr${i}`) * 0.2, (r(`pq${i}`) - 0.5) * 0.3, r(`pw${i}`) * 3], s: 0.62 };
});

PILE.push(
  { at: [-1.62, 0.02, 4.05], rot: [-Math.PI / 2, 0, 0.5], s: 0.6 },
  { at: [-1.14, 0.02, 4.42], rot: [-Math.PI / 2, 0, -0.3], s: 0.6 },
  { at: [-1.7, 0.04, 4.75], rot: [-Math.PI / 2, 0, 2.6], s: 0.6 },
);

const DESK: Post[] = [
  { at: [-1.5, -0.235, 8.1], rot: [-Math.PI / 2, 0, 0.5], s: 0.9 },
  { at: [-0.9, -0.215, 8.35], rot: [-Math.PI / 2, 0, -0.22], s: 0.9 },
  { at: [1.35, -0.235, 7.6], rot: [-Math.PI / 2, 0, 0.24], s: 0.9 },
];

const nightMood = (f: number): Mood => {
  if (f < TURN.gate.from) return { x: 0.05 + Math.sin(f * 0.05) * 0.05, y: keys(f, [[3, 1], [13, 0.12]], EASE.out), lidL: f > 20 && f < 25 ? 0.5 : 0.02, lidR: 0.62, frown: 0.5, lean: 0.4 + tween(f, 0, 30) * 0.35, tilt: -0.05, glint: 1 };
  const n = tween(f, EYE.narrow, EYE.narrow + 9, EASE.inOut);
  const shut = tween(f, SLAM - 2, SLAM + 2);
  const down = tween(f, REFUSED.down, REFUSED.down + 14, EASE.inOut);
  return {
    x: keys(f, [[TURN.gate.to - 2, 0.9], [TURN.gate.to + 8, -0.95], [EYE.narrow - 10, 0.7], [EYE.narrow, 0.02]]) - down * 0.3,
    y: keys(f, [[TURN.gate.to, 0.5], [EYE.narrow - 10, 0.35], [EYE.narrow, 0.1]]) + down * 0.7,
    lidL: 0.04 + n * 0.36 + shut * 0.12,
    lidR: 0.4 + n * 0.28,
    frown: 0.35 + n * 0.65,
    lean: 0.45 + n * 0.35 + shut * 0.3,
    tilt: -0.05 - n * 0.02,
    glint: 1,
  };
};

const gateClose = (f: number) => {
  if (f < TURN.gate.from) return 0.45 + Math.sin(f * 0.5) * 0.004;
  if (f < SLAM - 9) return 0.345 + Math.sin(f * 0.09) * 0.006;
  if (f < SLAM - 3) return 0.345 - 0.12 * tween(f, SLAM - 9, SLAM - 4, EASE.out);
  const drop = tween(f, SLAM - 3, SLAM, EASE.in);
  const k = f - SLAM;
  return lerp(0.225, 1, drop) - (k > 0 && k < 14 ? Math.abs(Math.sin(k * 0.62)) * 0.035 * Math.exp(-k / 4) : 0);
};

const NightGate: React.FC<{ f: number }> = ({ f }) => {
  const hop = f - SLAM;
  const u = clamp01(hop / 13);
  const fly = hop > 0;
  const lx = lerp(0, -1.16, EASE.out(u));
  const lz = f < TURN.gate.from ? 2.26 : lerp(2.64, 3.2, u);
  const ly = lerp(0.41, 0.4, u) + (fly ? Math.sin(u * Math.PI) * 0.75 : 0);
  const spin = fly ? lerp(-0.06, 0.2, u) + Math.sin(u * Math.PI) * 0.7 : -0.06 + Math.sin(f * 0.11) * 0.008;
  const light = f < TURN.gate.from ? 0.8 : 0.75 * (1 - tween(f, REFUSED.dark, REFUSED.dark + 14, EASE.inOut));
  const roll = tween(f, REFUSED.cart, REFUSED.stop, (x) => 1 - Math.pow(1 - x, 1.9));
  const cartX = lerp(3.3, 0.42, roll);
  const bk = f - REFUSED.stop;
  const bump = bk > 0 ? 0.07 * Math.exp(-bk / 6) * Math.cos(bk * 0.55) * (bk < 1 ? 0 : 1) : 0;
  return (
    <>
      <Giant f={f} mood={nightMood(f)} />
      <GateHouse f={f} close={gateClose(f)} shine={0.75 * (1 - tween(f, SLAM, SLAM + 10) * 0.75)} sign={f < TURN.castle.to + 5 ? 1 : f < EYE.settle - 14 ? 0 : clamp01(snap(f, EYE.settle - 14))} />
      <Hands lift={-tween(f, SLAM - 4, SLAM, EASE.in) + tween(f, SLAM + 2, SLAM + 16)} />
      <Trees />
      <SpamBoard f={f} at={SPAM} />
      <Lying><Letters list={f >= TURN.gate.from ? PILE : PILE.slice(0, 12)} /></Lying>
      <Pop d={lz}>
      <Letter at={[lx, ly, 0]} rot={[fly ? -0.12 * u : 0, 0, spin]} scale={lerp(0.62, 0.5, u)} glow={light} />
      <Glow at={[lx, ly, -0.14]} size={[2.6, 2]} opacity={light * 0.5} />
      </Pop>
      {light > 0.02 ? <pointLight position={[lx, ly + 0.1, lz + 0.7]} color="#FFC05A" intensity={light * 2.4} distance={3} decay={2} /> : null}
      {f >= REFUSED.cart - 4 && f < TURN.houses.to ? <Pop d={3.75}><Cart x={cartX} roll={cartX * 3.2} bump={bump} /></Pop> : null}
      <Dust f={f} at={SLAM} origin={[0, 0.05, 3.1]} color="#E2B68A" count={34} spread={2} />
      <Dust f={f} at={REFUSED.stop} origin={[-0.4, 0, 3.9]} color="#D9B48A" count={8} spread={0.7} />
    </>
  );
};

const stream = (f: number): Post[] => {
  const n = 104;
  const end = BURST.away + 6;
  const out: Post[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = BURST.from + (end - BURST.from) * Math.pow(i / n, 0.62) - 3;
    const u = (f - t0) / (24 + r(`sd${i}`) * 12);
    if (u <= 0 || u >= 1) continue;
    const a = r(`sa${i}`) * Math.PI * 2;
    const x = Math.cos(a) * (1.1 + r(`sr${i}`) * 1.2);
    const y = 2.3 + Math.sin(a) * (1.5 + r(`st${i}`) * 1.2);
    const e = u * u * 0.55 + u * 0.45;
    const px = lerp((r(`so${i}`) - 0.5) * 0.5, x, e) - 0.12;
    const py = lerp(0.55, y, e) + Math.sin(u * Math.PI) * 0.35 - 1;
    const pz = lerp(2.25, 10.2, e);
    const near = Math.max(0.05, Math.hypot(px / 1.15, py / 0.95));
    const clear = lerp(1, Math.max(1, 1 / near), clamp01((pz - 3.4) / 1.3));
    out.push({
      at: [0.12 + px * clear, 1 + py * clear, pz],
      rot: [(r(`sx${i}`) - 0.5) * 2 * u - 0.2, (r(`sy${i}`) - 0.5) * 3 * u, (r(`sz${i}`) - 0.5) * 4 * u],
      s: 0.42 + u * 0.3,
    });
  }
  return out;
};

const FOLD_SHEET = {
  id: "kind",
  lines: [
    { text: "Dear Maya,", y: -84, size: 84 },
    { text: "one small idea", y: 6, size: 80 },
    { text: "for you.", y: 92, size: 80 },
  ],
};

const CastleSpread: React.FC<{ f: number }> = ({ f }) => {
  const up = snap(f, LETTER.pop - 3);
  const open = tween(f, LETTER.open - 4, LETTER.open + 7, EASE.inOut) * (1 - tween(f, LETTER.close + 5, LETTER.close + 14, EASE.inOut));
  const rise = tween(f, LETTER.open + 4, LETTER.open + 16, EASE.out) * (1 - tween(f, LETTER.close, LETTER.close + 9, EASE.inOut));
  const go = tween(f, LETTER.go, BURST.from + 6, EASE.inOut);
  const away = tween(f, BURST.away - 6, BURST.away + 12, EASE.in);
  const bob = Math.sin(f * 0.13) * 0.05 * go;
  const pos: V3 = [lerp(0, 0.12, go) + away * 2.8 + Math.sin(f * 0.07) * 0.1 * go, 0.64 + go * 0.36 + bob + away * 1.6, lerp(3.3, 5, go)];
  const rays = clamp01(up) * (1 - tween(f, PULL.from, PULL.from + 18, EASE.inOut));
  return (
    <>
      <Castle f={f} power={0.9} doors={1} banner={f >= FLAG - 6 ? clamp01(snap(f, FLAG - 4)) : 0} />
      <Trees x={2.05} />
      {rays > 0.02 ? <Rays f={f} power={0.8} at={[0, 0.66, 3.08]} scale={rays * 0.98} /> : null}
      <Letters list={stream(f)} />
      {away < 1 ? (
        <>
          <group position={[pos[0], 0, pos[2]]} rotation={[(1 - up) * 1.5, 0, 0]}>
            <Letter at={[0, pos[1], 0]} rot={[-go * 0.1 + Math.sin(f * 0.1) * 0.03 * go, go * -0.16, go * (-0.07 + Math.sin(f * 0.09) * 0.04) - away * 0.6]} scale={lerp(0.47, 0.62, go)} open={open} rise={rise} reach={290} sheet={FOLD_SHEET} glow={0.55} />
          </group>
          <Glow at={[pos[0], pos[1], pos[2] - 0.2]} size={[2.8, 2.2]} opacity={0.42 * clamp01(up) * (1 - away)} />
          <pointLight position={[pos[0], pos[1] + 0.1, pos[2] + 0.9]} color="#FFC766" intensity={1.8 * clamp01(up)} distance={3.4} decay={2} />
        </>
      ) : null}
      <Dust f={f} at={BURST.from} origin={[0, 0.1, 2.9]} color="#E8BE86" count={14} spread={1.2} />
    </>
  );
};

const LANDS: { id: string; d: number; x: number; y: number; wall: string; roof: string; door: string }[] = [
  { id: "a", d: 1.12, x: -0.58, y: 2.42, wall: "#D99A44", roof: "#A3222A", door: "#1F5A60" },
  { id: "b", d: 1.94, x: 0.54, y: 1.14, wall: "#C9553A", roof: "#1F5A60", door: "#7A1A20" },
  { id: "c", d: 2.78, x: -0.46, y: 0.0, wall: "#2F7F7C", roof: "#B8402A", door: "#7A1A20" },
];

const sent = (f: number): Post[] => {
  const out: Post[] = [];
  const add = (h: number, t0: number, k: number) => {
    const u = (f - t0) / 40;
    if (u <= 0 || u >= 1) return;
    const land = LANDS[h]!;
    const e = u;
    out.push({
      at: [land.x + lerp(0.1, 2.5 + k * 0.1, e * e * 0.5 + e * 0.5), land.y + 0.7 + Math.sin(e * Math.PI) * 0.4 - e * 0.35 + k * 0.05, land.d + 0.35 + e * 2.6],
      rot: [-0.1, -0.35 * e, -0.22 + Math.sin(u * 7 + k) * 0.16],
      s: 0.5 * Math.min(1, u * 6),
    });
  };
  HOUSES.send.forEach((t, h) => [0, 9].forEach((o, k) => add(h, t + o, k)));
  for (let i = 0; i < 15; i++) add(i % 3, HOUSES.days + i * 3.6, i % 4);
  return out;
};

const HousesSpread: React.FC<{ f: number; day?: boolean }> = ({ f, day }) => {
  const turn = day ? 0.12 : 2.7 - tween(f, HOUSES.days - 2, HOUSES.daysEnd, EASE.inOut) * (Math.PI * 2 + 2.7 - 0.1);
  const stamp = tween(f, MAKER.stamp - 2, MAKER.stamp + 3, EASE.in);
  return (
    <>
      <Wheel turn={turn} />
      <Hill id="far" d={1.02} color="#23657A" line="rgba(140,215,220,0.42)" />
      <Hill id="mid" d={1.84} color="#1A5064" line="rgba(120,200,210,0.4)" />
      <Hill id="near" d={2.68} color="#123C4E" line="rgba(110,180,190,0.4)" />
      <Cypress list={[
        { d: 1.06, x: 0.98, y: 2.5, s: 0.72 },
        { d: 1.09, x: 1.3, y: 2.42, s: 0.95 },
        { d: 1.88, x: -1.28, y: 1.16, s: 0.95 },
        { d: 1.91, x: -0.98, y: 1.12, s: 0.7 },
        { d: 2.74, x: 1.36, y: 0.16, s: 1.05 },
        { d: 2.77, x: 1.0, y: 0.1, s: 0.78 },
      ]} />
      {LANDS.map((h, i) => {
        const up = day ? 1 : snap(f, HOUSES.pop[i]! - 2);
        const lit = day ? 1 : tween(f, HOUSES.send[i]! - 5, HOUSES.send[i]! + 1);
        if (up < 0.02) return null;
        return (
          <Pop key={h.id} d={h.d} x={h.x} y={h.y}>
            <House f={f} id={h.id} domain={DOMAINS[i]!} wall={h.wall} roofColor={h.roof} door={h.door} lit={lit} up={up} />
          </Pop>
        );
      })}
      <Letters list={sent(f)} />
      {day ? (
        <Pop d={3.9} up={snap(f, MAKER.rise)}>
          <group position={[0, 1.62, 0]}>
            <MakerPlate names={[...DOMAINS]} stamp={stamp} ticks={MAKER.ticks.map((t) => clamp01(snap(f, t)))} />
          </group>
        </Pop>
      ) : null}
    </>
  );
};

const REPLY_SHEET = {
  id: "reply",
  lines: [
    { text: "Come and", y: -78, size: 116 },
    { text: "see us.", y: 26, size: 116 },
    { text: "Maya Chen", y: 128, size: 72, hand: false, color: "#A3222A" },
  ],
};

const DawnGate: React.FC<{ f: number }> = ({ f }) => {
  const lift = tween(f, NAMES.lift, NAMES.lift + 24, EASE.inOut);
  const bow = tween(f, NAMES.lift - 2, NAMES.lift + 16, EASE.inOut) * (1 - 0.45 * tween(f, REPLY.land, REPLY.land + 20, EASE.inOut));
  const come = tween(f, REPLY.from, REPLY.land, EASE.out);
  const open = tween(f, REPLY.open - 9, REPLY.open + 1, EASE.inOut);
  const rise = tween(f, REPLY.open - 4, REPLY.open + 9, EASE.out);
  const mood: Mood = { x: keys(f, [[NAMES.ticks[0], -0.4], [NAMES.ticks[2], 0.3], [NAMES.lift, 0]]), y: 0.75 - bow * 0.35, lidL: 0.18 + bow * 0.2, lidR: 0.26 + bow * 0.12, frown: 0, smile: 0.35 + tween(f, NAMES.ticks[2], NAMES.lift + 8) * 0.65, lean: 0.4, bow, tilt: 0.03 };
  const at: V3 = [lerp(0.1, 0, come), lerp(0.7, 1.02, come) + Math.sin(come * Math.PI) * 0.25 + Math.sin(f * 0.08) * 0.015, lerp(1.7, 4.6, come)];
  return (
    <>
      <Giant f={f} mood={mood} />
      <GateHouse f={f} close={0.96 - lift * 0.96} shine={0.35 + lift * 0.65} dawn />
      <Hands lift={lift * 0.5} />
      <Trees color="#3A2418" />
      <Letters list={PILE.slice(0, 0)} />
      {f < NAMES.roll + 16 ? (
        <Pop d={3.35}>
          <group position={[0, 1.5 + tween(f, NAMES.roll + 4, NAMES.roll + 15, EASE.in) * 4.4, 0]}>
            <NameScroll names={[...DOMAINS]} ticks={NAMES.ticks.map((t) => clamp01(snap(f, t)))} roll={tween(f, NAMES.roll, NAMES.roll + 9, EASE.inOut) * 0.96} />
          </group>
        </Pop>
      ) : null}
      {come > 0 ? (
        <>
          <Letter at={at} rot={[0, (1 - come) * 0.5, (1 - come) * -0.4 + 0.015]} scale={lerp(0.42, 1.06, come)} open={open} rise={rise} reach={300} glow={0.3} from="To Sam" sealColor="#C98A1E" sheet={REPLY_SHEET} />
          <Glow at={[at[0], at[1] + 0.3, at[2] - 0.4]} size={[5, 4.4]} opacity={0.5 * come} />
        </>
      ) : null}
    </>
  );
};

const LastSpread: React.FC<{ f: number }> = ({ f }) => {
  const homes: Post[] = Array.from({ length: 12 }, (_, i) => {
    const u = (((f - OFFER.start) * 0.006 + r(`hm${i}`)) % 1 + 1) % 1;
    const side = i % 2 ? 1 : -1;
    return { at: [side * lerp(0.5, 2.1, u), lerp(1.8, 4.6, u) + Math.sin(u * 9 + i) * 0.12, lerp(2.7, 3.4, u)], rot: [0.1, side * 0.4, Math.sin(f * 0.07 + i) * 0.3], s: 0.4 * Math.min(1, Math.min(u, 1 - u) * 6) };
  });
  return (
    <>
      <Castle f={f} power={1} doors={1} banner={0} />
      {f >= OFFER.start ? <Letters list={homes} /> : null}
      <Trees x={1.95} color="#3A2418" />
      <Pop d={4.1}>
        <group position={[0, 1.6, 0]}>
          <OfferPage f={f} at={OFFER} />
        </group>
      </Pop>
    </>
  );
};

const SPREADS = {
  hook: (f: number): Spread => ({ back: NIGHT, floor: GROUND.gate, scene: <NightGate f={f} />, glow: 0.14 }),
  castle: (f: number): Spread => ({ back: NIGHT, floor: GROUND.castle, scene: <CastleSpread f={f} />, glow: 0.16 }),
  houses: (f: number, day?: boolean): Spread => ({ back: DAWN, floor: GROUND.houses, scene: <HousesSpread f={f} day={day} />, glow: 0.12 }),
  dawn: (f: number): Spread => ({ back: DAWN, floor: GROUND.gate, scene: <DawnGate f={f} />, glow: 0.3 }),
  last: (f: number): Spread => ({ back: DAWN, floor: GROUND.last, scene: <LastSpread f={f} />, glow: 0.34 }),
};

const CAM: Record<string, Spec> = {
  hookA: { at: [0, 0, 2.6], screen: [540, 1118], ppu: 322, eye: [0.25, 1.9] },
  hookB: { at: [0, 0, 2.6], screen: [540, 1118], ppu: 336, eye: [0.1, 1.9] },
  book: { at: [0, 1.2, 2.5], screen: [540, 760], ppu: 212, eye: [0.5, 3.1] },
  letter: { at: [0, 0.64, 3.3], screen: [540, 850], ppu: 830, eye: [0.05, 1.2] },
  letterB: { at: [0, 0.64, 3.3], screen: [540, 856], ppu: 862, eye: [-0.05, 1.2] },
  castle: { at: [0, 0, 2.5], screen: [540, 1120], ppu: 276, eye: [0, 2.2] },
  castleB: { at: [0, 0, 2.5], screen: [540, 1120], ppu: 262, eye: [0.2, 2.2] },
  gateWide: { at: [0, 0, 2.6], screen: [540, 1078], ppu: 290, eye: [-0.2, 2.1] },
  eye: { at: [-0.34, 2.66, 3], screen: [540, 610], ppu: 720, eye: [-0.5, 2.5] },
  eyeB: { at: [-0.3, 2.66, 3], screen: [540, 620], ppu: 800, eye: [-0.35, 2.5] },
  gate: { at: [0, 0, 2.6], screen: [540, 1108], ppu: 306, eye: [0.1, 1.9] },
  slam: { at: [0, 0, 2.6], screen: [576, 1108], ppu: 316, eye: [0, 1.9] },
  fallen: { at: [-1.38, 0, 3.2], screen: [540, 1062], ppu: 600, eye: [0.1, 1.1] },
  cart: { at: [0.4, 0, 3.8], screen: [540, 1072], ppu: 412, eye: [-0.3, 1.3] },
  cartB: { at: [0.4, 0, 3.8], screen: [540, 1072], ppu: 424, eye: [-0.2, 1.3] },
  houses: { at: [0, 0, 2.7], screen: [540, 1108], ppu: 306, eye: [-0.3, 2.4] },
  housesB: { at: [0, 0, 2.7], screen: [540, 1108], ppu: 314, eye: [0.35, 2.4] },
  names: { at: [0, 0, 2.6], screen: [540, 1118], ppu: 300, eye: [0.1, 2] },
  dawn: { at: [0, 0, 2.6], screen: [540, 1118], ppu: 304, eye: [-0.1, 2] },
  reply: { at: [0, 1.02, 4.6], screen: [540, 858], ppu: 366, eye: [0, 2] },
  replyB: { at: [0, 1.02, 4.6], screen: [540, 862], ppu: 380, eye: [0.08, 2] },
  maker: { at: [0, 1.62, 3.9], screen: [540, 706], ppu: 290, eye: [0.25, 2.3] },
  makerB: { at: [0, 1.62, 3.9], screen: [540, 706], ppu: 302, eye: [0.1, 2.3] },
  last: { at: [0, 1.6, 4.1], screen: [540, 760], ppu: 282, eye: [0.3, 2.3] },
  lastB: { at: [0, 1.6, 4.1], screen: [540, 756], ppu: 304, eye: [0, 2.3] },
};
const C = (k: keyof typeof CAM) => CAM[k]!;

const specAt = (f: number): Spec => {
  if (f >= MAKER.cut)
    return track(f, [
      [MAKER.cut, C("maker")],
      [TURN.offer.from, C("makerB")],
      [TURN.offer.to + 4, C("last")],
      [OFFER.url, C("lastB")],
      [1350, { ...C("lastB"), ppu: 310 }],
    ]);
  return track(f, [
    [0, C("hookA")],
    [TURN.castle.from - 3, C("hookB")],
    [TURN.castle.from + 13, C("book")],
    [LETTER.pop + 16, C("letter")],
    [PULL.from, C("letterB")],
    [PULL.to, C("castle")],
    [TURN.gate.from, C("castleB")],
    [EYE.push, C("gateWide")],
    [EYE.push + 22, C("eye")],
    [EYE.back, C("eyeB")],
    [EYE.settle, C("gate")],
    [SLAM - 4, C("gate")],
    [SLAM + 10, C("slam")],
    [REFUSED.down, C("slam")],
    [REFUSED.down + 17, C("fallen")],
    [REFUSED.cart, C("fallen")],
    [REFUSED.cart + 24, C("cart")],
    [TURN.houses.from, C("cartB")],
    [TURN.houses.to + 4, C("houses")],
    [TURN.dawn.from, C("housesB")],
    [TURN.dawn.to, C("names")],
    [NAMES.roll, C("dawn")],
    [REPLY.from, C("dawn")],
    [REPLY.land + 6, C("reply")],
    [MAKER.cut, C("replyB")],
  ]);
};

const lookAt = (f: number): Look => {
  if (f < TURN.houses.from) {
    const red = tween(f, SLAM, SLAM + 5) * (1 - 0.35 * tween(f, REFUSED.down, REFUSED.cart, EASE.inOut));
    return mixLook(LOOK.night, LOOK.alarm, red);
  }
  if (f < TURN.dawn.from) return mixLook(LOOK.night, LOOK.dawn, 0.25 + 0.6 * tween(f, TURN.houses.from, TURN.houses.to, EASE.inOut));
  if (f < MAKER.cut) return mixLook(LOOK.dawn, LOOK.gold, tween(f, NAMES.lift, REPLY.land, EASE.inOut));
  return mixLook(LOOK.dawn, LOOK.gold, tween(f, TURN.offer.from, TURN.offer.to));
};

const pagesAt = (f: number): { now: Spread; next?: Spread; turn?: { from: number; to: number } } => {
  if (f <= TURN.castle.to) return { now: SPREADS.hook(f), next: SPREADS.castle(f), turn: TURN.castle };
  if (f <= TURN.gate.to) return { now: SPREADS.castle(f), next: SPREADS.hook(f), turn: TURN.gate };
  if (f <= TURN.houses.to) return { now: SPREADS.hook(f), next: SPREADS.houses(f), turn: TURN.houses };
  if (f <= TURN.dawn.to) return { now: SPREADS.houses(f), next: SPREADS.dawn(f), turn: TURN.dawn };
  if (f < MAKER.cut) return { now: SPREADS.dawn(f) };
  if (f <= TURN.offer.to) return { now: SPREADS.houses(f, true), next: SPREADS.last(f), turn: TURN.offer };
  return { now: SPREADS.last(f) };
};

export const Gatekeeper: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fable fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#07090A" }} />;
  const flame = flameAt(f);
  const red = f >= SLAM && f < SLAM + 6 ? 0.42 * (1 - (f - SLAM) / 6) : 0;
  return (
    <AbsoluteFill style={{ background: "#07090A", overflow: "hidden" }}>
      <Stage f={f} spec={specAt(f)} look={lookAt(f)} flame={flame} shake={shakeAt(f)}>
        <Letters list={DESK} />
        <Book f={f} {...pagesAt(f)} sway={swayAt(f)} />
      </Stage>
      <Vignette strength={0.42} />
      <Flash color="#FF3A1E" opacity={red} />
      <StoryStrip f={f} lines={STORY} flame={flame} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

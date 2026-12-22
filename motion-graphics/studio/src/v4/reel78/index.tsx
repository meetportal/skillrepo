import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  Block,
  BLOCK,
  type Cam,
  clamp01,
  Dust,
  Envelope,
  FilmCaptions,
  Floor,
  type Grade,
  L,
  lens,
  LightWall,
  logoReady,
  type Look,
  mix,
  mix3,
  mixCam,
  OwnTile,
  type Pool,
  ReplyCard,
  Road,
  Room,
  Sign,
  type Slot,
  Sparks,
  Stage,
  type V3,
  type WallState,
} from "../kits/launch-film-pro";
import { EASE, Grain, settle, tween, Vignette } from "../kits/premium";
import { BUILT, CAPTIONS, CHECK, DOLLY, HOOK, NAME, OFFER, PACE, SLOTS, WARM, WIDE, WRITE, YOURS } from "./timing";

const OWN = "sam@willowrig.co";
const SENDING = "sam@trywillowrig.com";
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const LINEAR = (x: number) => x;

type Shot = { cam: Cam; look: Look; grade: Grade; node: ReactNode };

const ROAD_LOOK: Look = {
  env: "road",
  envPower: 0.32,
  envTurn: 0,
  key: "#FFF4E6",
  keyPower: 120,
  keyAt: [-2.6, 5.4, 5.2],
  keyTo: [0, 1.4, 0.8],
  rim: "#9FC0FF",
  rimPower: 60,
  rimAt: [3.4, 3.4, -1.4],
  back: L.cool,
  backPower: 3,
  backAt: [0, 1.5, -0.35],
  hot: "#FF2A10",
  hotPower: 0,
  hotAt: [0.35, 1.4, 0.1],
  lamp: 1,
};

const STUDIO_LOOK: Look = {
  env: "studio",
  envPower: 1,
  envTurn: 0,
  key: "#FFF6EA",
  keyPower: 90,
  keyAt: [-3.2, 5.2, 4.6],
  keyTo: [0, 1, 0.4],
  rim: "#B9D2FF",
  rimPower: 70,
  rimAt: [3.6, 3.2, -2.6],
  back: L.cool,
  backPower: 0,
  backAt: [0, 3, -3],
  hot: L.white,
  hotPower: 0,
  hotAt: [0, 1, 3],
  lamp: 0,
};

const GRADE: Grade = { bloom: 0.1, flash: 0, flashColor: "#FFFFFF", exposure: 1 };

const pulse = (f: number, at: number, tail: number) => (f < at ? 0 : Math.exp(-(f - at) / tail));

const Set: React.FC<{ f: number; wall: WallState; room: number; road: number; lead?: number; pool?: Pool; dust?: V3; children: ReactNode }> = ({ f, wall, room, road, lead = 1, pool, dust = [0, 1.7, 0.8], children }) => (
  <>
    <Floor a={{ at: [0, -4], size: [2.6, 2.2], color: "#6B3512", power: 0.32 * room }} b={pool ?? { at: [0, 0], size: [3.4, 0.55], color: L.cool, power: 0.1 * wall.power }} />
    <Room power={room} />
    <Road from={9} to={-3.3} power={road} lead={lead} />
    <LightWall f={f} state={wall} word="A filter." />
    <Dust f={f} center={dust} size={[3, 2.6, 3]} color="#CFE0FF" power={0.5} />
    {children}
  </>
);

const HOOK_CAM = lens({ pos: [5.6, 1.95, 3.7], tgt: [0, 1.5, 0.62], ppu: 455, at: [640, 900], blur: 9 });
const HOOK_END = lens({ pos: [5.3, 1.86, 3.45], tgt: [0, 1.5, 0.6], ppu: 478, at: [648, 900], blur: 9 });
const PLATE: V3 = [0, 1.27, -4.2];
const PLATE_CAM = lens({ pos: [0.62, 1.72, -0.75], tgt: PLATE, ppu: 455, at: [540, 880], blur: 30 });
const PLATE_END = lens({ pos: [0.3, 1.68, -1.05], tgt: PLATE, ppu: 478, at: [540, 880], blur: 30 });

const Opening = (f: number): Shot => {
  const k = EASE.inOut(clamp01((f - DOLLY.from) / (DOLLY.to - DOLLY.from)));
  const a = mixCam(HOOK_CAM, HOOK_END, tween(f, 0, DOLLY.from + 10, LINEAR));
  const b = mixCam(PLATE_CAM, PLATE_END, tween(f, DOLLY.to - 20, WIDE.cut, LINEAR));
  const cam: Cam = { ...mixCam(a, b, k, [1.35, 1.72, 1.35]), tgt: mix3(a.tgt, b.tgt, EASE.out(k)), focus: mix3(a.focus, b.focus, EASE.out(k)) };
  const near = Math.exp(-Math.abs(cam.pos[2]) * 9);
  const strain = Math.sin(f * 1.7) * 0.004 + Math.sin(f * 2.9) * 0.003;
  const heat = (1 + 0.18 * Math.sin(f * 0.7) + 0.1 * Math.sin(f * 1.9)) * (1 - tween(f, DOLLY.from + 16, DOLLY.from + 34));
  const gap = mix(0.075, 0.045, tween(f, 0, DOLLY.from, LINEAR));
  return {
    cam,
    look: { ...ROAD_LOOK, hotPower: 3.6 * heat, hotAt: [0.34, 1.52, 0.16], keyPower: 105, keyAt: [4.4, 5.2, 4.2], rimAt: [-3, 3.4, 1.2], rimPower: 34 },
    grade: { ...GRADE, flash: near * 1.5, flashColor: "#E4ECFF" },
    node: (
      <Set f={f} road={0.35} room={mix(0.75, 1.1, k)} wall={{ power: mix(0.72, 0.5, k), red: 0.04, open: 0, contact: [0, 1.52], reach: 0.36, heat: 0.9 * heat, wordOn: 0 }} dust={[1, 1.7, 0.6]}>
        <Envelope f={f} sender={OWN} pos={[0, 1.48 + strain, ENVELOPE_HALF + gap]} rot={[0, -Math.PI / 2 + strain, 0.1 + strain]} burn={1.15 * heat} />
        <Sparks f={f} at={[0, 1.52, 0.03]} spread={0.9} amount={heat} />
        <Sign f={f} rows={[[{ text: "This is", at: -60 }], [{ text: "an inbox.", at: -60 }]]} at={[0, 2.68, 1.84]} rot={[0, Math.PI / 2, 0]} em={0.4} off={HOOK.off} />
      </Set>
    ),
  };
};

const ENVELOPE_HALF = 0.8;

const WIDE_A = lens({ pos: [0, 3.5, 7.6], tgt: [0, 1.5, 0], ppu: 350, at: [540, 800], blur: 9 });
const WIDE_B = lens({ pos: [0, 2.7, 6.5], tgt: [0, 1.6, 0], ppu: 420, at: [540, 720], blur: 9 });

const Between = (f: number): Shot => {
  const cam = mixCam(WIDE_A, WIDE_B, tween(f, WIDE.cut, CHECK.cut, EASE.inOut));
  const on = tween(f, WIDE.a - 2, WIDE.slam + 1, EASE.in);
  const hit = pulse(f, WIDE.slam, 6);
  return {
    cam,
    look: { ...ROAD_LOOK, backPower: 1 + on * 7, back: L.cool, keyPower: 80, lamp: 1 - on },
    grade: { ...GRADE, flash: hit * 0.12, flashColor: "#DCE8FF" },
    node: (
      <Set f={f} road={0.8} room={mix(1.4, 0, on)} wall={{ power: 0.05 + on * 1.5 + hit * 0.8, solid: on, red: 0, open: 0, contact: [0, 1.5], reach: 0.5, heat: 0, wordOn: on }}>
        <Envelope f={f} sender={OWN} pos={[0, 0.72 + Math.sin(f * 0.05) * 0.015, mix(3.2, 2.7, tween(f, WIDE.cut, CHECK.cut))]} rot={[-0.22, Math.PI, 0.04]} scale={0.86} />
      </Set>
    ),
  };
};

const FACE_AT: V3 = [0, 1.62, 1.3];
const CHECK_A = lens({ pos: [-0.75, 1.95, 5.6], tgt: FACE_AT, ppu: 520, at: [540, 770], blur: 22 });
const CHECK_B = lens({ pos: [0, 1.72, 5.4], tgt: FACE_AT, ppu: 612, at: [540, 770], blur: 22 });
const CHECK_C = lens({ pos: [0.12, 1.72, 5.2], tgt: FACE_AT, ppu: 626, at: [540, 770], blur: 22 });

const Checked = (f: number): Shot => {
  const cam = mixCam(mixCam(CHECK_A, CHECK_B, tween(f, CHECK.cut, CHECK.scan, EASE.inOut)), CHECK_C, tween(f, CHECK.scan, BUILT.cut, LINEAR));
  const turn = tween(f, CHECK.turn, CHECK.faced, EASE.inOut);
  const read = tween(f, CHECK.scan, CHECK.read, EASE.inOut);
  const held = tween(f, CHECK.held, CHECK.held + 5);
  const jolt = pulse(f, CHECK.held, 5) * Math.sin((f - CHECK.held) * 1.6);
  return {
    cam,
    look: { ...ROAD_LOOK, keyPower: mix(118, 74, held), backPower: 5 + held * 9, back: held > 0 ? "#FF4A30" : L.cool, hot: "#FF2A10", hotPower: read > 0 ? 0.5 + held * 0.5 : 0, hotAt: [mix(-0.8, 0.8, read), 1.7, 1.75] },
    grade: { ...GRADE, flash: pulse(f, CHECK.held, 4) * 0.1, flashColor: "#FF3A20" },
    node: (
      <Set f={f} road={0.4} room={0.4} wall={{ power: 0.6 + held * 0.5, red: mix(0.12, 0.95, held), open: 0, contact: [0, 1.6], reach: 1.1, heat: held * 0.25, wordOn: 0 }}>
        <Envelope
          f={f}
          sender={OWN}
          pos={[FACE_AT[0] + jolt * 0.015, FACE_AT[1] + Math.sin(f * 0.05) * 0.012, FACE_AT[2] + jolt * 0.04]}
          rot={[Math.sin(turn * Math.PI) * 0.16 + 0.02, Math.PI * (1 - turn), mix(0.05, -0.012, turn) + jolt * 0.008]}
          scan={f >= CHECK.scan ? { at: read * 1.04 - 0.01, beam: 1 - tween(f, CHECK.read, CHECK.read + 5), color: "#E8160A", light: "#FF3018", power: 1.05 } : undefined}
        />
      </Set>
    ),
  };
};

const SCAN_GO = "#0FA35A";
const WRITE_A = lens({ pos: [0.1, 1.72, 5.3], tgt: FACE_AT, ppu: 612, at: [540, 770], blur: 20 });
const WRITE_B = lens({ pos: [0, 1.78, 5.0], tgt: FACE_AT, ppu: 590, at: [540, 770], blur: 20 });
const WRITE_FAR = { ...WRITE_B, focus: [0, 1.5, -3.6] as V3, blur: 16 };

const Passing = (f: number): Shot => {
  const read = tween(f, WRITE.scan, WRITE.read, EASE.inOut);
  const away = tween(f, WRITE.go, WRITE.home + 2, EASE.inOut);
  const back = tween(f, WRITE.reply, WRITE.landed, EASE.out);
  const open = tween(f, WRITE.cross - 2, WRITE.cross + 26, (x) => 1 - (1 - x) * (1 - x));
  const cam = mixCam(mixCam(mixCam(WRITE_A, WRITE_B, tween(f, WRITE.cut, WRITE.go, LINEAR)), WRITE_FAR, tween(f, WRITE.go, WRITE.home, EASE.inOut)), WRITE_B, tween(f, WRITE.reply, WRITE.reply + 9));
  const pos = mix3(FACE_AT, [0, 1.6, -4.72], away);
  const reply = mix3([0, 1.6, -4.4], [0, 1.62 + Math.sin(f * 0.06) * 0.01, 1.3], back);
  return {
    cam,
    look: { ...ROAD_LOOK, keyPower: 118, backPower: 5 * (1 - tween(f, WRITE.go, WRITE.cross - 2)), hot: "#9CFFC8", hotPower: read > 0 && read < 1 ? 0.3 : 0, hotAt: [mix(-0.8, 0.8, read), 1.7, 1.75] },
    grade: { ...GRADE, flash: pulse(f, WRITE.cross, 3) * 0.07, flashColor: "#FFF4E0" },
    node: (
      <Set f={f} road={mix(0.5, 2.4, open)} lead={mix(0.62, 1, tween(f, WRITE.go, WRITE.home))} room={mix(0.6, 1.45, open)} wall={{ power: 0.6, red: 0, open, contact: [0, 1.62], reach: 0.5, heat: 0, wordOn: 0 }}>
        <Envelope
          f={f}
          sender={SENDING}
          pos={[pos[0], pos[1] + Math.sin(away * Math.PI) * 0.22, pos[2]]}
          rot={[Math.sin(away * Math.PI) * -0.22 + 0.02, 0, -0.012]}
          scan={f >= WRITE.scan ? { at: read * 1.04 - 0.01, beam: 1 - tween(f, WRITE.read, WRITE.read + 5), color: SCAN_GO, light: "#C8FFE0", power: 0.9 } : undefined}
        />
        {f >= WRITE.reply ? <ReplyCard pos={[reply[0], reply[1] + Math.sin(back * Math.PI) * 0.18, reply[2]]} rot={[Math.sin(back * Math.PI) * 0.2, 0, mix(0.12, 0.014, back)]} /> : null}
      </Set>
    ),
  };
};

const slots = (out: number[], heat: number[], name: number[]): Slot[] => [0, 1, 2].map((i) => ({ out: out[i]!, heat: heat[i]!, name: name[i]! }));

const Studio: React.FC<{ f: number; pool?: Pool; under?: number; road?: number; children: ReactNode }> = ({ f, pool, under = 0, road = 0, children }) => (
  <>
    <Floor a={pool ?? { at: [0, 0.4], size: [2.6, 1.9], color: "#3A3F4A", power: 0.16 }} b={{ at: [0, 1.6], size: [1.3, 1.1], color: "#FFFFFF", power: under }} />
    {road > 0 ? <Road from={0.8} to={9} power={road} /> : null}
    <Dust f={f} center={[0, 1.8, 1]} size={[4, 3, 4]} color="#DCE6FF" power={0.35} />
    {children}
  </>
);

const REVEAL_A = lens({ pos: [-2.9, 1.9, 6.4], tgt: [0, 1, 0.3], ppu: 372, at: [540, 1180], blur: 14 });
const REVEAL_B = lens({ pos: [-2.1, 1.8, 6.4], tgt: [0, 1, 0.3], ppu: 392, at: [540, 1180], blur: 14 });

const Built = (f: number): Shot => {
  const k = tween(f, BUILT.cut, SLOTS.cut, EASE.inOut);
  const light = tween(f, BUILT.cut, BUILT.cut + 64, EASE.inOut);
  const [so, we, built, the, part, it, checks] = BUILT.words as [number, number, number, number, number, number, number];
  return {
    cam: mixCam(REVEAL_A, REVEAL_B, k),
    look: { ...STUDIO_LOOK, envPower: mix(0.5, 1.05, light), envTurn: mix(-1.5, 0.1, light), keyPower: mix(0, 60, light), rimPower: mix(160, 80, light) },
    grade: { ...GRADE },
    node: (
      <Studio f={f}>
        <Block slots={slots([0, 0, 0], [0.02, 0.02, 0.02], [0, 0, 0])} names={DOMAINS} logo={mix(0.02, 0.5, light)} />
        <Sign
          f={f}
          rows={[
            [{ text: "So", at: so }, { text: "we", at: we }, { text: "built", at: built }],
            [{ text: "the", at: the }, { text: "part", at: part }],
            [{ text: "it", at: it }, { text: "checks.", at: checks }],
          ]}
          at={[-1.16, 3.08, -0.2]}
          rot={[0, -0.36, 0]}
          em={0.43}
          lead={0.94}
        />
      </Studio>
    ),
  };
};

const SLOT_A = lens({ pos: [1.5, 2.5, 6.6], tgt: [0, 1.0, 0.7], ppu: 400, at: [540, 730], blur: 16 });
const SLOT_B = lens({ pos: [0.9, 2.2, 6.4], tgt: [0, 0.98, 0.8], ppu: 418, at: [540, 730], blur: 16 });

const Slotted = (f: number): Shot => {
  const out = SLOTS.out.map((at) => settle(f, at));
  const lit = SLOTS.out.map((at) => tween(f, at, at + 8));
  return {
    cam: mixCam(SLOT_A, SLOT_B, tween(f, SLOTS.cut, YOURS.cut)),
    look: { ...STUDIO_LOOK, envTurn: mix(0.1, 0.3, tween(f, SLOTS.cut, YOURS.cut, LINEAR)) },
    grade: GRADE,
    node: (
      <Studio f={f} under={0.03}>
        <Block slots={slots(out, lit.map((l) => 0.02 + l * 0.98), lit)} names={DOMAINS} logo={0.6} />
      </Studio>
    ),
  };
};

const TILE: V3 = [0, 0, 3.4];
const YOURS_A = lens({ pos: [-1.5, 1.7, 9.0], tgt: [0, 0.33, 3.65], ppu: 440, at: [540, 960], blur: 26 });
const YOURS_B = lens({ pos: [-0.7, 1.6, 8.8], tgt: [0, 0.33, 3.65], ppu: 452, at: [540, 960], blur: 26 });

const Yours = (f: number): Shot => ({
  cam: mixCam(YOURS_A, YOURS_B, tween(f, YOURS.cut, WARM.cut)),
  look: { ...STUDIO_LOOK, keyTo: [0, 0.4, 3.4], keyAt: [-2.6, 4.6, 7], keyPower: 130 },
  grade: GRADE,
  node: (
    <Studio f={f} pool={{ at: [0, 3.5], size: [1.8, 1.1], color: "#5A6070", power: 0.4 }}>
      <Block at={[0.1, 0.03, -2.4]} slots={slots([1, 1, 1], [1, 1, 1], [1, 1, 1])} names={DOMAINS} logo={0.6} />
      <OwnTile text="willowrig.co" at={TILE} yaw={0.1} lit={1} />
    </Studio>
  ),
});

const WARM_A = lens({ pos: [-2.5, 1.5, 5.4], tgt: [0, 0.98, 1.2], ppu: 428, at: [566, 740], blur: 26 });
const WARM_B = lens({ pos: [-1.5, 1.35, 5.3], tgt: [0, 0.98, 1.2], ppu: 444, at: [556, 740], blur: 26 });

const Warming = (f: number): Shot => {
  const heat = WARM.white.map((at, i) => {
    const ember = 0.2 + 0.22 * tween(f, WARM.ember + i * 4, WARM.ember + 18 + i * 4, EASE.inOut) + Math.sin(f * 0.6 + i * 2) * 0.012;
    return mix(ember, 1, tween(f, at, at + 24, EASE.inOut));
  });
  return {
    cam: mixCam(WARM_A, WARM_B, tween(f, WARM.cut, PACE.cut, EASE.inOut)),
    look: { ...STUDIO_LOOK, envPower: mix(0.34, 0.95, tween(f, WARM.white[0]!, WARM.ready + 14, EASE.inOut)), keyPower: mix(10, 70, tween(f, WARM.white[0]!, WARM.ready + 14, EASE.inOut)), rimPower: 60, envTurn: 0.25 },
    grade: { ...GRADE, bloom: 0.13 },
    node: (
      <Studio f={f} under={0.05}>
        <Block slots={slots([1, 1, 1], heat, [1, 1, 1])} names={DOMAINS} logo={0.35} />
      </Studio>
    ),
  };
};

const PACE_A = lens({ pos: [2.1, 5.0, 8.9], tgt: [0, 0.9, 1.5], ppu: 350, at: [560, 990], blur: 22 });
const PACE_B = lens({ pos: [1.6, 4.9, 9.0], tgt: [0, 0.9, 1.5], ppu: 360, at: [556, 990], blur: 22 });

const Mail: React.FC<{ f: number; at: number; slot: number }> = ({ f, at, slot }) => {
  const u = f - at;
  if (u < 0 || u > 150) return null;
  const face = BLOCK.d / 2 + 0.46;
  const z = face - 0.42 + u * 0.09;
  const rise = tween(u, 8, 34, EASE.inOut);
  const y = mix(BLOCK.slots[slot]! - 0.098, 0.8, rise);
  return <Envelope f={f} sender={SENDING} pos={[0, y, z]} rot={[mix(-Math.PI / 2, -0.42, rise), 0, 0]} scale={0.68} thin={mix(0.4, 1, rise)} />;
};

const Drift: React.FC<{ f: number; at: number; slot: number }> = ({ f, at, slot }) => {
  const u = f - at;
  if (u < 0 || u > 90) return null;
  const tip = tween(u, 13, 46, EASE.inOut);
  return <Envelope f={f} sender={SENDING} pos={[0, mix(BLOCK.slots[slot]! - 0.098, BLOCK.slots[slot]! - 1.5, tip), BLOCK.d / 2 + 0.04 + u * 0.064]} rot={[mix(-Math.PI / 2, -0.7, tip), 0, 0]} scale={0.8} thin={mix(0.4, 1, tip)} />;
};

const mails = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ at: from + i * PACE.every, slot: i % 3 }));

const Pacing = (f: number): Shot => {
  const list = mails(PACE.first, 12);
  const kick = list.reduce((m, x) => m + pulse(f, x.at + 5, 4), 0);
  return {
    cam: mixCam(PACE_A, PACE_B, tween(f, PACE.cut, WRITE.cut, LINEAR)),
    look: { ...STUDIO_LOOK, envTurn: 0.3, envPower: 0.8, keyPower: 62, keyTo: [0, 1, 2.4], keyAt: [-3, 5, 7] },
    grade: GRADE,
    node: (
      <Studio f={f} under={0.05} road={1.4 + kick * 0.8} pool={{ at: [0, 2.4], size: [1.6, 4], color: "#4A5160", power: 0.22 }}>
        <Block slots={slots([1, 1, 1], [1, 1, 1], [1, 1, 1])} names={DOMAINS} logo={0.7} />
        {list.map((x) => (
          <Mail key={x.at} f={f} at={x.at} slot={x.slot} />
        ))}
      </Studio>
    ),
  };
};

const NAME_A = lens({ pos: [-1.5, 2.05, 4.2], tgt: [0, 1.74, 0.75], ppu: 640, at: [540, 760], blur: 26 });
const NAME_B = lens({ pos: [-0.75, 1.95, 4.3], tgt: [0, 1.74, 0.75], ppu: 664, at: [540, 760], blur: 26 });
const OFFER_A = lens({ pos: [0, 2.35, 7.6], tgt: [0, 1.755, 0.75], ppu: 452, at: [540, 1212], blur: 12 });
const OFFER_B = lens({ pos: [0, 2.35, 7.5], tgt: [0, 1.755, 0.75], ppu: 460, at: [540, 1212], blur: 12 });

const Offer = (f: number): Shot => {
  const move = tween(f, OFFER.move, OFFER.move + 26, EASE.inOut);
  const cam = mixCam(mixCam(NAME_A, NAME_B, tween(f, NAME.cut, OFFER.move + 10, LINEAR)), mixCam(OFFER_A, OFFER_B, tween(f, OFFER.move, 1141, LINEAR)), move);
  const lit = tween(f, NAME.cut, NAME.cut + 14);
  return {
    cam,
    look: { ...STUDIO_LOOK, envTurn: mix(-0.7, 0.35, tween(f, NAME.cut, NAME.cut + 60, EASE.inOut)) + Math.sin((f - NAME.cut) * 0.018) * 0.14, keyPower: mix(80, 42, move) },
    grade: GRADE,
    node: (
      <Studio f={f} under={0.05}>
        <Block slots={slots([1, 1, 1].map((x) => x * move), [1, 1, 1], [1, 1, 1])} names={DOMAINS} logo={mix(0.1, 0.95, lit)} />
        {Array.from({ length: 6 }, (_, i) => (
          <Drift key={i} f={f} at={OFFER.url + 14 + i * 30} slot={i % 2} />
        ))}
        {f >= OFFER.start - 1 ? (
          <Sign
            f={f}
            rows={[
              [{ text: "Start", at: OFFER.start }, { text: "free", at: OFFER.free }],
              [{ text: "mailinfra.co", at: OFFER.url, color: "#3C86F2" }],
              [{ text: "You only pay", at: OFFER.pay }],
              [{ text: "once it's working.", at: OFFER.once }],
            ]}
            at={[-1.02, 3.6, 0.3]}
            em={[0.464, 0.382, 0.25, 0.25]}
            gaps={[0, 0.01, 0.1, 0]}
          />
        ) : null}
      </Studio>
    ),
  };
};

const shot = (f: number): Shot => {
  if (f < WIDE.cut) return Opening(f);
  if (f < CHECK.cut) return Between(f);
  if (f < BUILT.cut) return Checked(f);
  if (f < SLOTS.cut) return Built(f);
  if (f < YOURS.cut) return Slotted(f);
  if (f < WARM.cut) return Yours(f);
  if (f < PACE.cut) return Warming(f);
  if (f < WRITE.cut) return Pacing(f);
  if (f < NAME.cut) return Passing(f);
  return Offer(f);
};

export const TheRoad: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("film assets"));
  useEffect(() => {
    Promise.all([fontsReady, logoReady()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: L.void }} />;
  const s = shot(f);
  return (
    <AbsoluteFill style={{ background: L.void, overflow: "hidden" }}>
      <Stage cam={s.cam} look={s.look} grade={s.grade}>
        {s.node}
      </Stage>
      <Vignette strength={0.34 * (1 - Math.min(1, s.grade.flash))} />
      <FilmCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

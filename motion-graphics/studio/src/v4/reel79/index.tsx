import { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { Bedside, BUTTON, type Cam, mixCam, mixMood, MOOD, type Mood, PetCaptions, Thumb, type ThumbPose, Toy, type V3 } from "../kits/pocket-pet-pro";
import { EASE, Grain, settle, tween, Vignette } from "../kits/premium";
import { GRID, Px } from "./pixels";
import { paintScreen } from "./screens";
import { CAPTIONS, CARE, DURATION, HOOK, INVOICE, MASH, NEST, OFFER, POUR, REPLY, SICK, SIREN, SLEEP, SOOTHE, TREAT, w } from "./timing";

const LINEAR = (x: number) => x;
const FRONT: Cam = { at: [0, 0], to: [540, 742], ppu: 456 };

const drift = (f: number, from: number, to: number, a: Partial<Cam>, b: Partial<Cam>, ease = LINEAR): Cam => mixCam({ ...FRONT, ...a }, { ...FRONT, ...b }, ease(Math.max(0, Math.min(1, (f - from) / (to - from)))));

const pressOf = (f: number, at: number, down = 3, hold = 3, up = 6) => tween(f, at - down, at, EASE.in) * (1 - tween(f, at + hold, at + hold + up, EASE.out));

const HITS: { at: number; amp: number; tail: number }[] = [
  ...TREAT.presses.map((at) => ({ at, amp: 0.008, tail: 3 })),
  ...MASH.presses.map((at) => ({ at, amp: 0.022, tail: 2.5 })),
  { at: SICK.burst, amp: 0.035, tail: 6 },
  { at: SIREN.hit, amp: 0.1, tail: 6 },
  { at: INVOICE.stamp, amp: 0.07, tail: 4 },
  { at: CARE.clunk, amp: 0.05, tail: 3.5 },
  { at: OFFER.tap, amp: 0.008, tail: 3 },
];

const rattle = (f: number): V3 => {
  let x = 0;
  let y = 0;
  let r = 0;
  HITS.forEach(({ at, amp, tail }) => {
    const k = f - at;
    if (k < 0 || k > tail * 6) return;
    const a = amp * Math.exp(-k / tail);
    x += a * Math.sin(k * 2.1 + 0.4) * 0.7;
    y -= a * Math.cos(k * 2.6);
    r += a * Math.sin(k * 1.9) * 0.4;
  });
  if (f >= POUR.cut && f < SICK.cut) {
    x += Math.sin(f * 2.3) * 0.009;
    r += Math.sin(f * 1.7) * 0.006;
  }
  return [x, y, r];
};

type View = { cam: Cam; mood: Mood; hand?: ThumbPose; press?: Partial<Record<keyof typeof BUTTON, number>>; cartridge?: number; lens?: number };

const tapping = (f: number, kind: keyof typeof BUTTON, presses: number[], from: number, until: number, rest = 0.1): Pick<View, "hand" | "press"> => {
  const p = Math.max(0, ...presses.map((at) => pressOf(f, at, 3, 2, 4)));
  const away = 2.4 * (1 - tween(f, from, from + 10)) + 2.4 * tween(f, until, until + 10, EASE.in);
  return { hand: { on: BUTTON[kind], lift: rest * (1 - p) - p * 0.115 + away * 0.1, away }, press: { [kind]: p } };
};

const view = (f: number): View => {
  if (f < TREAT.cut) {
    const kick = settle(f, HOOK.back);
    return { cam: drift(f, 0, TREAT.cut, { yaw: -0.1 + kick * 0.05, ppu: 476 - kick * 24 }, { yaw: 0.07, ppu: 492 }, EASE.inOut), mood: mixMood(MOOD.blue, MOOD.evening, 0.5 + 0.5 * tween(f, HOOK.back, HOOK.happy + 6)) };
  }
  if (f < MASH.cut) return { cam: drift(f, TREAT.cut, MASH.cut, { yaw: 0.26, ppu: 440, pitch: 0.1 }, { yaw: 0.15, ppu: 456, pitch: 0.08 }), mood: MOOD.evening, ...tapping(f, "feed", TREAT.presses, TREAT.cut, TREAT.presses[2]! + 12) };
  if (f < POUR.cut)
    return {
      cam: drift(f, MASH.cut, POUR.cut, { at: BUTTON.feed, to: [452, 1030], ppu: 640, yaw: -0.26, pitch: 0.03, dist: 7 }, { at: BUTTON.feed, to: [440, 1040], ppu: 690, yaw: -0.16, pitch: 0.05, dist: 7 }),
      mood: MOOD.evening,
      ...tapping(f, "feed", MASH.presses, MASH.cut - 6, 9999, f < MASH.ask ? 0.24 + Math.sin(f * 0.25) * 0.03 : 0.15),
    };
  if (f < SICK.cut) return { cam: drift(f, POUR.cut, SICK.cut, { yaw: 0.05, ppu: 448, roll: 0.025 }, { yaw: -0.03, ppu: 480, roll: -0.01 }), mood: MOOD.evening };
  if (f < SICK.turn) return { cam: drift(f, SICK.cut, SICK.turn - 6, { yaw: -0.04, ppu: 600, to: [540, 700] }, { yaw: 0.03, ppu: 760, to: [540, 612] }, EASE.inOut), mood: MOOD.evening };
  if (f < SIREN.cut) return { cam: drift(f, SICK.turn, SIREN.cut, { yaw: 0.05, ppu: 462 }, { yaw: -0.01, ppu: 488 }), mood: mixMood(MOOD.evening, MOOD.blue, tween(f, SICK.turn, SICK.turn + 14)) };
  if (f < INVOICE.cut) {
    const on = f >= SIREN.hit ? 1 : Math.floor((f - SIREN.cut) / 5) % 2 ? 0.35 : 0.9;
    return { cam: drift(f, SIREN.cut, SIREN.hit + 6, { yaw: 0.04, ppu: 420, pitch: 0.02 }, { yaw: -0.02, ppu: 470, pitch: 0.05 }, EASE.inOut), mood: { ...MOOD.alarm, spill: MOOD.alarm.spill * on }, lens: 0.5 };
  }
  if (f < SOOTHE.cut) return { cam: drift(f, INVOICE.cut, SOOTHE.cut, { yaw: -0.16, ppu: 452 }, { yaw: -0.07, ppu: 474 }), mood: { ...MOOD.alarm, spill: f >= INVOICE.stamp ? 10 : 5 }, lens: 0.6 };
  if (f < NEST.cut)
    return {
      cam: drift(f, SOOTHE.cut, NEST.cut, { at: [0, -0.35], to: [540, 940], ppu: 346, yaw: 0.2, pitch: 0.12 }, { at: [0, -0.2], to: [540, 895], ppu: 375, yaw: 0.05, pitch: 0.09 }, EASE.inOut),
      mood: mixMood(MOOD.blue, MOOD.evening, tween(f, SOOTHE.steps[0]!, SOOTHE.steps[4]!, EASE.inOut)),
      ...tapping(f, "heart", [SOOTHE.press], SOOTHE.cut + 2, SOOTHE.steps[1]!),
    };
  if (f < SLEEP.cut) return { cam: drift(f, NEST.cut, SLEEP.cut, { yaw: 0.14, ppu: 446 }, { yaw: -0.07, ppu: 474 }), mood: MOOD.evening };
  if (f < REPLY.cut) return { cam: drift(f, SLEEP.cut, REPLY.cut, { yaw: 0.13, ppu: 462, to: [540, 738] }, { yaw: 0.05, ppu: 500, to: [540, 724] }), mood: mixMood(MOOD.blue, MOOD.night, tween(f, SLEEP.cut + 6, SLEEP.dim, EASE.inOut)), lens: 0.8 };
  if (f < REPLY.open) return { cam: drift(f, REPLY.cut, REPLY.open, { yaw: -0.14, ppu: 440 }, { yaw: -0.07, ppu: 452 }), mood: MOOD.evening };
  if (f < CARE.cut) return { cam: drift(f, REPLY.open - 2, REPLY.open + 14, { yaw: -0.07, ppu: 452 }, { yaw: 0.02, ppu: 492, to: [540, 722] }, EASE.out), mood: MOOD.evening };
  if (f < OFFER.cut) {
    const k = f - CARE.cut;
    const fall = EASE.in(Math.min(1, k / (CARE.clunk - CARE.cut)));
    const y = 2.82 - fall * 1.12 + (f > CARE.clunk ? Math.exp(-(f - CARE.clunk) / 3) * Math.sin((f - CARE.clunk) * 1.4) * 0.03 : 0);
    return {
      cam: drift(f, CARE.tilt, CARE.tilt + 15, { at: [0, 1.62], to: [540, 900], ppu: 500, yaw: -0.2, pitch: 0.12 }, { at: [0, 0], to: [540, 800], ppu: 430, yaw: -0.02 }, EASE.inOut),
      mood: MOOD.evening,
      cartridge: y,
    };
  }
  const rest = pressOf(f, OFFER.tap, 3, 4, 7);
  const away = 2.4 * (1 - tween(f, OFFER.url - 4, OFFER.url + 12));
  return { cam: drift(f, OFFER.cut, DURATION, { yaw: 0.05, ppu: 456 }, { yaw: -0.035, ppu: 474 }), mood: MOOD.evening, cartridge: 1.88, hand: { on: BUTTON.sleep, lift: 0.015 - rest * 0.115 + away * 0.1, angle: 0.3, away }, press: { sleep: rest }, lens: 0.8 };
};

export const DomainPet: React.FC = () => {
  const f = useCurrentFrame();
  const px = useMemo(() => new Px(), []);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("toy fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0C0709" }} />;
  const glass = paintScreen(px, f);
  const v = view(f);
  const flash = f >= SIREN.hit && f < SIREN.hit + 4 ? 0.4 * (1 - (f - SIREN.hit) / 4) : 0;
  return (
    <AbsoluteFill style={{ background: "#0C0709", overflow: "hidden" }}>
      <Bedside f={f} cam={v.cam} mood={v.mood} sway={rattle(f)} hand={v.hand ? <Thumb {...v.hand} /> : null}>
        <Toy data={px.d} res={GRID} glass={glass} press={v.press ?? {}} lens={v.lens ?? 1} cartridge={v.cartridge} />
      </Bedside>
      <Vignette strength={0.3} />
      {flash > 0 ? <AbsoluteFill style={{ background: "#FF3A22", opacity: flash, mixBlendMode: "screen" }} /> : null}
      <PetCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};

import { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { type Cam, Computer, develop, DIM, HOPE, mixCam, mixMood, type Mood, NIGHT, NightDesk, onGlass, TipCaptions, type V3 } from "../kits/retro-desktop-pro";
import { EASE, Grain, tween, Vignette } from "../kits/premium";
import { Os } from "./pixels";
import { CLICKS, ERRORS, paintScreen } from "./screens";
import { BLOCKED, CAPTIONS, CHECK, DURATION, HOOK, INSTALL, INVOICE, LOCK, MAKER, OFFER, REPLY, SETUP, SPAM, STOP, TEASE, TREE } from "./timing";

const LINEAR = (x: number) => x;
const FRONT: Cam = { at: [0, 0], to: [540, 627], ppu: 456, pitch: 0.06 };

const glide = (f: number, from: number, to: number, a: Partial<Cam>, b: Partial<Cam>, ease = LINEAR): Cam => mixCam({ ...FRONT, ...a }, { ...FRONT, ...b }, ease(Math.max(0, Math.min(1, (f - from) / (to - from)))));

const HITS: { at: number; amp: number; tail: number }[] = [
  { at: -1, amp: 0.03, tail: 4 },
  { at: SPAM.hit, amp: 0.05, tail: 5 },
  { at: BLOCKED.hit, amp: 0.075, tail: 5 },
  { at: BLOCKED.bar, amp: 0.035, tail: 3 },
  { at: INVOICE.hit, amp: 0.115, tail: 6 },
  { at: INVOICE.bounce, amp: 0.03, tail: 3 },
  { at: TREE.root, amp: 0.08, tail: 6 },
  { at: CHECK.bad + 16, amp: 0.045, tail: 4 },
  { at: LOCK.snap, amp: 0.05, tail: 3.5 },
  { at: TEASE.rise, amp: 0.085, tail: 5 },
  { at: REPLY.turn, amp: 0.05, tail: 4 },
  ...CLICKS.map((at) => ({ at, amp: 0.006, tail: 2 })),
];

const rattle = (f: number): V3 => {
  let [x, y, r] = [0, 0, 0];
  HITS.forEach(({ at, amp, tail }) => {
    const k = f - at;
    if (k < 0 || k > tail * 6) return;
    const a = amp * Math.exp(-k / tail);
    x += a * Math.sin(k * 2.1 + 0.4) * 0.6;
    y -= a * Math.cos(k * 2.6);
    r += a * Math.sin(k * 1.9) * 0.22;
  });
  if (f >= TREE.climb && f < TREE.root) x += Math.sin(f * 2.4) * 0.007;
  return [x, y, r];
};

const thump = (f: number, at: number, amount: number) => (f < at ? 0 : amount * Math.exp(-(f - at) / 5));

const view = (f: number): { cam: Cam; mood: Mood } => {
  const ok = (i: number) => onGlass(ERRORS[i]!.ok[0] + ERRORS[i]!.ok[2] / 2, ERRORS[i]!.ok[1] + 26);
  if (f < HOOK.stall) return { cam: glide(f, 0, HOOK.stall, { yaw: -0.1, ppu: 468 + thump(f, 0, 14) }, { yaw: 0.07, ppu: 456 }, EASE.inOut), mood: NIGHT };
  if (f < SPAM.hit) return { cam: glide(f, HOOK.stall, SPAM.hit, { yaw: 0.07, ppu: 456 }, { yaw: 0.04, ppu: 520, to: [540, 610] }, EASE.inOut), mood: mixMood(NIGHT, DIM, 0.5 * tween(f, HOOK.stall, SPAM.hit)) };
  if (f < SPAM.close) return { cam: glide(f, SPAM.hit, SPAM.close, { yaw: -0.08, ppu: 452 + thump(f, SPAM.hit, 26) }, { yaw: 0.05, ppu: 476 }), mood: mixMood(NIGHT, DIM, 0.5) };
  if (f < BLOCKED.front) return { cam: glide(f, SPAM.close, BLOCKED.front, { at: ok(0), to: [625, 520], ppu: 880, yaw: 0.42, pitch: 0.12 }, { at: ok(0), to: [610, 520], ppu: 920, yaw: 0.3, pitch: 0.1 }), mood: mixMood(NIGHT, DIM, 0.5) };
  if (f < BLOCKED.close) return { cam: glide(f, BLOCKED.front, BLOCKED.close, { yaw: 0.14, ppu: 456 + thump(f, BLOCKED.hit, 34), roll: -0.012 }, { yaw: -0.04, ppu: 482 }), mood: mixMood(NIGHT, DIM, 0.75) };
  if (f < INVOICE.front) return { cam: glide(f, BLOCKED.close, INVOICE.front, { at: ok(1), to: [560, 500], ppu: 940, yaw: -0.4, pitch: 0.02 }, { at: ok(1), to: [560, 500], ppu: 1010, yaw: -0.3, pitch: 0.04 }), mood: mixMood(NIGHT, DIM, 0.75) };
  if (f < STOP.cut) return { cam: glide(f, INVOICE.front, STOP.cut, { yaw: -0.12, ppu: 458 + thump(f, INVOICE.hit, 44), roll: 0.02 }, { yaw: 0.06, ppu: 480, roll: -0.006 }), mood: DIM };
  if (f < STOP.slide) return { cam: glide(f, STOP.cut, STOP.slide, { at: onGlass(264, 364), to: [540, 560], ppu: 850, yaw: 0.16, pitch: 0.03 }, { at: onGlass(264, 364), to: [540, 560], ppu: 900, yaw: 0.12, pitch: 0.03 }), mood: DIM };
  if (f < TREE.open) return { cam: glide(f, STOP.slide, STOP.slide + 14, { at: onGlass(264, 364), to: [540, 560], ppu: 900, yaw: 0.12, pitch: 0.03 }, { at: onGlass(180, 340), to: [540, 860], ppu: 476, yaw: -0.05 }, EASE.inOut), mood: DIM };
  if (f < TREE.climb) return { cam: glide(f, TREE.open, TREE.climb, { at: onGlass(180, 340), to: [540, 860], ppu: 476, yaw: -0.05 }, { at: onGlass(180, 290), to: [540, 770], ppu: 488, yaw: -0.16, pitch: 0.02 }, EASE.inOut), mood: DIM };
  if (f < TREE.wide) return { cam: glide(f, TREE.climb, TREE.root, { at: onGlass(180, 290), to: [540, 770], ppu: 488, yaw: -0.16, pitch: 0.02 }, { at: onGlass(180, 138), to: [540, 400], ppu: 488 + thump(f, TREE.root, 30), yaw: 0.08, pitch: 0.05 }, EASE.inOut), mood: DIM };
  if (f < CHECK.cut) return { cam: glide(f, TREE.wide, TREE.wide + 24, { at: onGlass(180, 138), to: [540, 400], ppu: 488, yaw: 0.08, pitch: 0.05 }, { yaw: 0.02, ppu: 460 }, EASE.inOut), mood: DIM };
  if (f < SETUP.cut) return { cam: glide(f, CHECK.push, CHECK.bad + 10, { at: [0, 0.02], to: [510, 770], ppu: 300 + (f - CHECK.cut) * 0.25, yaw: 0.22, pitch: 0.12 }, { yaw: -0.03, ppu: 470 }, EASE.inOut), mood: mixMood(HOPE, NIGHT, tween(f, CHECK.push, CHECK.bad)) };
  if (f < INSTALL.cut) return { cam: glide(f, SETUP.cut, INSTALL.cut, { yaw: 0.1, ppu: 462 }, { yaw: 0.03, ppu: 500 }), mood: NIGHT };
  if (f < LOCK.cut) return { cam: glide(f, INSTALL.cut, LOCK.cut, { yaw: 0.12, ppu: 452 }, { yaw: -0.09, ppu: 474 }), mood: mixMood(NIGHT, HOPE, tween(f, INSTALL.cut, LOCK.cut, LINEAR)) };
  if (f < TEASE.cut) return { cam: glide(f, LOCK.cut, TEASE.cut, { yaw: -0.16, ppu: 456 + thump(f, LOCK.snap, 14) }, { yaw: -0.05, ppu: 478 + thump(f, LOCK.snap, 14) }), mood: HOPE };
  if (f < TEASE.rise) return { cam: glide(f, TEASE.cut, TEASE.rise, { yaw: 0.02, ppu: 440 }, { yaw: 0, ppu: 486 }, EASE.inOut), mood: mixMood(HOPE, { ...DIM, lamp: 9, room: 0.2, rim: 12, fill: 0.09 }, tween(f, TEASE.dip, TEASE.rise, EASE.inOut)) };
  if (f < REPLY.turn) return { cam: glide(f, TEASE.rise, REPLY.turn, { yaw: 0.03, ppu: 460 + thump(f, TEASE.rise, 40) }, { yaw: -0.02, ppu: 484 }), mood: { ...DIM, lamp: 9, room: 0.2, rim: 12, fill: 0.09 } };
  if (f < MAKER.cut) return { cam: glide(f, REPLY.turn, MAKER.cut, { yaw: -0.05, ppu: 458 + thump(f, REPLY.turn, 30) }, { yaw: 0.05, ppu: 474 }), mood: mixMood(DIM, HOPE, tween(f, REPLY.turn, REPLY.turn + 8)) };
  if (f < OFFER.cut) return { cam: glide(f, MAKER.cut, OFFER.cut, { yaw: 0.14, ppu: 450 }, { yaw: 0.02, ppu: 470 }), mood: HOPE };
  return { cam: glide(f, OFFER.cut, DURATION, { yaw: -0.05, ppu: 456 }, { yaw: 0.03, ppu: 474 }), mood: HOPE };
};

const LED = { red: "#FF2A18", green: "#3BFF7C", amber: "#FFB02A" };

export const OpenDetails: React.FC = () => {
  const f = useCurrentFrame();
  const os = useMemo(() => new Os(), []);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("desktop fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#08070B" }} />;
  const sig = paintScreen(os, f);
  const picture = develop(os.c);
  const v = view(f);
  const drop = Math.max(0, f - REPLY.turn - 5) / 20;
  return (
    <AbsoluteFill style={{ background: "#08070B", overflow: "hidden" }}>
      <NightDesk f={f} cam={v.cam} mood={v.mood} tone={picture.tone} power={sig.power} rattle={rattle(f)}>
        <Computer picture={picture} power={sig.power} time={f} tear={sig.tear} room={0.5 + v.mood.room * 0.6} spill={v.mood.spill} led={LED[sig.led]} note={{ fall: Math.min(2.2, drop) }} />
      </NightDesk>
      <Vignette strength={0.3} />
      <TipCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};


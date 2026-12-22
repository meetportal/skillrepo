import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  brandArt,
  Burst,
  Buzzer,
  C,
  type Cam,
  Card,
  CARD,
  type ClaimFace,
  Console,
  DOME,
  type Face,
  InfraPanel,
  logosReady,
  Mallet,
  MALLET_HALF,
  mixMood,
  MOOD,
  type Mood,
  offerArt,
  PANEL,
  Posts,
  ShowCaptions,
  type Spot,
  Stage,
  type V3,
  type WallArt,
  wordArt,
} from "../kits/myth-or-fact-pro";
import { EASE, Grain, keys, settle, tween, Vignette } from "../kits/premium";
import { BRAND, CAPTIONS, COSTLY, DARK, DURATION, FACT, HOOK, MAIN, NEXT, OFFER, PANEL as FIX, REPLY, SENDER, SLAM_ONE, SLAM_TWO, TRAP, WARM } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const CHECKS = ["Domains", "Warm-up", "Replies"];

const CLAIM_COPY: ClaimFace = { kind: "claim", lead: "Cold email spam mein jaata hai...", lines: ["kyunki *copy", "*kharab hai."] };
const CLAIM_LIST: ClaimFace = { kind: "claim", lead: "Naya inbox liya,", lines: ["aaj hi *poori", "*list ko bhej do."] };
const CLAIM_MAIN: ClaimFace = { kind: "claim", lines: ["*Main~domain", "se bhejo, trust", "zyada milega?"] };

const lit = (face: ClaimFace, f: number, at: readonly number[]): ClaimFace => ({ ...face, hot: at.filter((t) => f >= t - 1).length });

const LINEAR = (x: number) => x;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

const level = (o: { x?: number; aim?: number; eye: number; z: number; focal: number; hy: number }): Cam => ({
  pos: [o.x ?? 0, o.eye, o.z],
  tgt: [o.aim ?? o.x ?? 0, o.eye, -1.3],
  fov: (2 * Math.atan(960 / o.focal) * 180) / Math.PI,
  shift: 960 - o.hy,
});

const dolly = (f: number, from: number, to: number, a: Cam, b: Cam, ease = EASE.inOut): Cam => {
  const k = ease(Math.max(0, Math.min(1, (f - from) / (to - from))));
  return { pos: lerp3(a.pos, b.pos, k), tgt: lerp3(a.tgt, b.tgt, k), fov: mix(a.fov, b.fov, k), shift: mix(a.shift ?? 0, b.shift ?? 0, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) };
};

const MYTHS = [SLAM_ONE.hit, SLAM_TWO.hit, COSTLY.hit];

const SHAKES: { at: number; amp: number; tail: number }[] = [
  { at: SLAM_ONE.hit, amp: 0.085, tail: 4 },
  { at: NEXT.land, amp: 0.03, tail: 3 },
  { at: SLAM_TWO.hit, amp: 0.13, tail: 4.5 },
  { at: MAIN.land, amp: 0.03, tail: 3 },
  { at: COSTLY.hit, amp: 0.16, tail: 5.5 },
  { at: TRAP.invoice + 7, amp: 0.03, tail: 3 },
  { at: TRAP.shut, amp: 0.05, tail: 3 },
  { at: FACT.hit, amp: 0.045, tail: 4 },
];

const shaken = (f: number, c: Cam): Cam => {
  let x = 0;
  let y = 0;
  SHAKES.forEach(({ at, amp, tail }) => {
    const k = f - at;
    if (k < 0 || k > tail * 6) return;
    const a = amp * Math.exp(-k / tail);
    x += a * Math.sin(k * 2.3 + 0.6) * 0.55;
    y -= a * Math.cos(k * 2.7);
  });
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.6, c.tgt[1] + y * 0.6, c.tgt[2]], roll: (c.roll ?? 0) + x * 0.14 };
};

const REST = 10;

const pressed = (f: number, hit: number) => {
  const k = f - hit;
  if (k < 0) return 0;
  if (k < REST) return 1;
  return Math.exp(-(k - REST) / 3.2) * Math.cos((k - REST) * 1.05);
};

const domeTop = (press: number) => DOME.y - 0.04 - press * 0.1 + DOME.h * (1 - press * 0.42);

const swing = (f: number, hit: number, side: number, hover: V3, wind = 9): { at: V3; tilt: number } => {
  const press = pressed(f, hit);
  const down: V3 = [side * DOME.x, domeTop(Math.max(0, press)) + MALLET_HALF + 0.03, 0.04];
  const drift = Math.sin(f * 0.13) * 0.035;
  const base: V3 = [hover[0], hover[1] + drift, hover[2]];
  const up = tween(f, hit - 5 - wind, hit - 5, EASE.inOut);
  const raised: V3 = [base[0] + up * 0.2, base[1] + up * 0.55, base[2] - up * 0.2];
  if (f < hit) {
    const k = tween(f, hit - 5, hit, EASE.in);
    return { at: lerp3(raised, down, k), tilt: mix(0.42 + up * 0.4, 0, k) };
  }
  const back = tween(f, hit + REST - 1, hit + REST + 13, EASE.inOut);
  return { at: lerp3(down, [hover[0] - 1.6, hover[1] + 0.6, hover[2] + 0.4], back), tilt: back * 0.7 };
};

const HOVER: V3 = [-1.86, 3.12, 1.62];
const NEAR: V3 = [-0.96, 2.05, 0.56];
const NEAR_FACT: V3 = [0.86, 2.05, 0.56];

const wander = (f: number, stops: [number, V3][], dur = 16): V3 => {
  let at = stops[0]![1];
  stops.slice(1).forEach(([t, to]) => {
    const k = tween(f, t, t + dur, EASE.inOut);
    at = lerp3(at, to, k);
    at = [at[0], at[1] + Math.sin(k * Math.PI) * 0.16, at[2]];
  });
  return at;
};

const mythLit = (f: number) => {
  const hit = [...MYTHS].reverse().find((h) => f >= h);
  if (hit === undefined) return 0;
  const k = f - hit;
  return (0.78 + 0.55 * Math.exp(-k / 5)) * (k > 4 && k < 14 && Math.floor(k / 2) % 2 ? 0.72 : 1);
};

const show = (f: number): { mood: Mood; myth: number; fact: number; pm: number; pf: number; wave: number; waveTint: string } => {
  const pm = MYTHS.reduce((m, h) => (f >= h ? pressed(f, h) : m), 0);
  const pf = f >= FACT.hit ? pressed(f, FACT.hit) : 0;
  const last = [...MYTHS, FACT.hit].reverse().find((h) => f >= h);
  const wave = last === undefined ? 0 : (f - last) * 0.36;
  const waveTint = last === FACT.hit ? C.greenHot : C.redHot;
  const base = { pm, pf, wave, waveTint, myth: 0, fact: 0 };
  const names = f < HOOK.lean ? tween(f, HOOK.myth - 4, HOOK.myth + 2) * (1 - tween(f, HOOK.fact - 8, HOOK.fact)) : 0;
  const tease = f < HOOK.lean ? tween(f, HOOK.fact - 2, HOOK.fact + 3) * (1 - tween(f, HOOK.fact + 18, HOOK.fact + 34)) : 0;
  if (f < SLAM_ONE.hit) return { ...base, mood: MOOD.show, myth: names * 0.75, fact: tease * 0.6 };
  if (f < SENDER.cut) return { ...base, mood: MOOD.red, myth: mythLit(f) };
  if (f < SLAM_TWO.hit) return { ...base, mood: MOOD.show };
  if (f < WARM.cut) return { ...base, mood: MOOD.red, myth: mythLit(f) };
  if (f < COSTLY.cut) return { ...base, mood: MOOD.show, fact: 0.55 * tween(f, MAIN.tempt + 12, MAIN.tempt + 18) };
  if (f < COSTLY.hit) return { ...base, mood: mixMood(MOOD.show, { ...MOOD.dark, power: 150, fill: 0.24 }, tween(f, COSTLY.cut, COSTLY.hit - 8, EASE.inOut)) };
  if (f < TRAP.cut) return { ...base, mood: MOOD.red, myth: mythLit(f) };
  if (f < DARK.cut) return { ...base, mood: MOOD.alarm, myth: 0.4 };
  if (f < FACT.hit) return { ...base, mood: MOOD.dark };
  if (f < BRAND.cut) return { ...base, mood: mixMood(MOOD.dark, MOOD.green, tween(f, FACT.hit, FACT.hit + 7)), fact: 0.62 + 0.8 * Math.exp(-(f - FACT.hit) / 6) };
  return { ...base, mood: MOOD.finale, fact: 0.6 + 0.09 * Math.sin((f - BRAND.cut) * 0.21) };
};

const spin = (f: number, at: number, dur = 13) => ({ turn: tween(f, at, at + dur, EASE.inOut) * Math.PI, lift: RAISE + Math.sin((f - at) * 0.05) * 0.015, rods: true });

const landing = (f: number, land: number, from = 4.4, dur = 11) => {
  if (f < land) return from * (1 - tween(f, land - dur, land, EASE.in));
  const k = f - land;
  return k < 8 ? Math.sin((k / 8) * Math.PI) * 0.07 : 0;
};

const sinking = (f: number, at: number, from = 0, dur = 9) => from - (CARD.h + 0.2 + from) * tween(f, at, at + dur, EASE.in);

const hatch = (f: number, at: number, hold = 12) => tween(f, at - 3, at + 1) * (1 - tween(f, at + hold, at + hold + 4));

const STAND = 0.46;
const WIDE = { eye: 3.95, focal: 2086, hy: 394 };
const READ = { eye: 3.95, focal: 2086, hy: 622 };
const RAISE = 1.36;

const CLOSE_MYTH: [Cam, Cam] = [
  { pos: [-0.35, 3.7, 3.7], tgt: [-0.9, 1.3, 0], fov: 38, shift: 170 },
  { pos: [-0.5, 3.55, 3.5], tgt: [-0.9, 1.3, 0], fov: 38, shift: 170 },
];

const CAMS = {
  hook: (f: number) => dolly(f, 0, SLAM_ONE.cut, level({ ...WIDE, x: 0.42, aim: 0.06, z: 7.05 }), level({ ...WIDE, x: 0.05, aim: 0, z: 6.72 }), LINEAR),
  slamOne: (f: number) => dolly(f, SLAM_ONE.cut, SENDER.cut, ...CLOSE_MYTH, LINEAR),
  sender: (f: number) => dolly(f, SENDER.cut, NEXT.cut, level({ ...READ, x: -0.35, aim: -0.04, z: 7.0 }), level({ ...READ, x: 0.12, aim: 0.02, z: 6.86 }), LINEAR),
  next: (f: number) => dolly(f, NEXT.cut, WARM.cut, level({ ...WIDE, x: -0.5, aim: -0.06, z: 7.05 }), level({ ...WIDE, x: -0.1, aim: 0, z: 6.86 }), LINEAR),
  warm: (f: number) => dolly(f, WARM.cut, MAIN.cut, level({ ...READ, x: 0.3, aim: 0.04, z: 7.0 }), level({ ...READ, x: -0.1, aim: 0, z: 6.86 }), LINEAR),
  main: (f: number) => dolly(f, MAIN.cut, COSTLY.cut, level({ ...WIDE, x: 0.95, aim: 0.12, z: 7.0 }), level({ ...WIDE, x: 0.45, aim: 0.05, z: 6.84 }), LINEAR),
  costly: (f: number) => dolly(f, COSTLY.cut, TRAP.cut, { pos: [-1.7, 3.95, 3.5], tgt: [-0.86, 1.36, 0], fov: 37, shift: 300, roll: 0.09 }, { pos: [-1.5, 3.7, 3.1], tgt: [-0.88, 1.36, 0], fov: 37, shift: 300, roll: 0.05 }, LINEAR),
  trap: (f: number) => dolly(f, TRAP.cut, DARK.cut, { pos: [0.55, 5.3, 5.3], tgt: [0.03, 2.2, -1.3], fov: 56, shift: 250 }, { pos: [0.2, 5.2, 5.1], tgt: [0, 2.2, -1.3], fov: 56, shift: 250 }, LINEAR),
  dark: (f: number) => dolly(f, DARK.cut, FIX.cut, { pos: [1.5, 2.75, 4.6], tgt: [0.88, 1.36, 0], fov: 42, shift: 215 }, { pos: [1.2, 2.55, 4.05], tgt: [0.88, 1.36, 0], fov: 42, shift: 215 }, LINEAR),
  panel: (f: number) => dolly(f, FIX.cut, REPLY.cut, level({ ...READ, x: 0.4, aim: 0.05, z: 7.0 }), level({ ...READ, x: -0.1, aim: 0, z: 6.86 }), LINEAR),
  reply: (f: number) => dolly(f, REPLY.cut, BRAND.cut, level({ ...READ, x: -0.3, aim: -0.04, z: 7.05 }), level({ ...READ, x: 0.1, aim: 0.01, z: 6.86 }), LINEAR),
  finale: (f: number) => dolly(f, BRAND.cut, DURATION, level({ x: 0.5, aim: 0.05, eye: 2.95, focal: 2826, hy: 1078, z: 9.35 }), level({ x: 0, eye: 2.95, focal: 2896, hy: 1078, z: 9.0 }), EASE.out),
};

type View = { cam: Cam; node: ReactNode; spot?: Spot; art?: WallArt; artMix?: number };

const FALL: Face = { ...CLAIM_MAIN, hot: 1 };

const view = (f: number, mood: Mood): View => {
  const hub = (open: number, pitLevel: number, extra: { pit?: string; sign?: number } = {}) => <Console f={f} mood={mood} open={open} pitLevel={pitLevel} {...extra} />;
  if (f < SLAM_ONE.cut) {
    const m = swing(f, SLAM_ONE.hit, -1, wander(f, [[0, NEAR], [HOOK.dip, [NEAR[0], NEAR[1] - 0.12, NEAR[2]]], [HOOK.dip + 9, NEAR]], 12));
    return { cam: CAMS.hook(f), node: <>{hub(0, 0)}<Card front={lit(CLAIM_COPY, f, HOOK.hot)} lift={STAND} rods /><Mallet {...m} /></> };
  }
  if (f < SENDER.cut) {
    const m = swing(f, SLAM_ONE.hit, -1, [-1.3, 2.7, 0.62], 4);
    return { cam: CAMS.slamOne(f), node: <>{hub(0, 0)}<Mallet {...m} /></> };
  }
  if (f < NEXT.cut) {
    const s = spin(f, SENDER.flip);
    return { cam: CAMS.sender(f), node: <>{hub(0, 0)}<Card front={{ ...CLAIM_COPY, hot: 2 }} back={{ kind: "sender", scan: tween(f, SENDER.scan, SENDER.from, EASE.inOut), mark: tween(f, SENDER.from - 2, SENDER.from + 8, EASE.inOut) }} {...s} /></> };
  }
  if (f < WARM.cut) {
    const m = swing(f, SLAM_TWO.hit, -1, wander(f, [[0, HOVER], [NEXT.land + 10, NEAR]]));
    const lift = STAND + (f < SLAM_TWO.hit ? landing(f, NEXT.land) : Math.max(0, pressed(f, SLAM_TWO.hit)) * 0.05);
    return {
      cam: CAMS.next(f),
      art: f < NEXT.land + 4 ? wordArt("Agla") : undefined,
      node: (
        <>
          {hub(hatch(f, NEXT.cut, 9), f < NEXT.land ? 0.9 * hatch(f, NEXT.cut, 9) : 0)}
          <Card front={{ ...CLAIM_COPY, hot: 2 }} back={{ kind: "sender", mark: 1 }} turn={Math.PI} lift={sinking(f, NEXT.cut, STAND)} rods />
          {f >= NEXT.land - 14 && f < NEXT.land ? <Posts height={STAND * tween(f, NEXT.land - 14, NEXT.land - 8)} /> : null}
          <Card front={lit(CLAIM_LIST, f, NEXT.hot)} lift={lift} rods={f >= NEXT.land} />
          <Burst f={f} at={NEXT.fire} count={46} tint={f >= SLAM_TWO.hit ? "#FFB9A8" : "#FFFFFF"} />
          <Mallet {...m} />
        </>
      ),
    };
  }
  if (f < MAIN.cut) {
    const s = spin(f, WARM.flip);
    return { cam: CAMS.warm(f), node: <>{hub(0, 0)}<Card front={{ ...CLAIM_LIST, hot: 2 }} back={{ kind: "warm", steps: WARM.steps.map((t) => tween(f, t, t + 9, EASE.inOut)) }} {...s} /></> };
  }
  if (f < COSTLY.cut) {
    const m = swing(f, COSTLY.hit, -1, wander(f, [[0, HOVER], [MAIN.land + 4, NEAR], [MAIN.tempt, NEAR_FACT]], 20));
    return {
      cam: CAMS.main(f),
      node: (
        <>
          {hub(hatch(f, MAIN.cut, 5), 0)}
          <Card front={{ ...CLAIM_LIST, hot: 2 }} back={{ kind: "warm", steps: [1, 1, 1, 1, 1, 1, 1] }} turn={Math.PI} lift={sinking(f, MAIN.cut - 5, STAND, 8)} rods />
          {f >= MAIN.land - 8 && f < MAIN.land ? <Posts height={STAND * tween(f, MAIN.land - 8, MAIN.land - 3)} /> : null}
          <Card front={lit(CLAIM_MAIN, f, MAIN.hot)} lift={STAND + landing(f, MAIN.land, 4.4, 9)} rods={f >= MAIN.land} />
          <Mallet {...m} />
        </>
      ),
    };
  }
  if (f < TRAP.cut) {
    const m = swing(f, COSTLY.hit, -1, [-1.5, 2.55 + tween(f, COSTLY.cut, COSTLY.hit - 14, EASE.inOut) * 0.35, 0.85], 11);
    return { cam: CAMS.costly(f), node: <>{hub(0, 0)}<Mallet {...m} /></> };
  }
  if (f < DARK.cut) {
    const open = hatch(f, TRAP.email, 10) + tween(f, TRAP.drop - 3, TRAP.drop + 1) * (1 - tween(f, TRAP.shut - 4, TRAP.shut, EASE.in));
    const inn = landing(f, TRAP.invoice + 7, 4.2, 12);
    const teeter = f >= TRAP.invoice + 7 ? Math.sin((f - TRAP.invoice - 7) * 0.42) * 0.035 * Math.min(1, (f - TRAP.invoice - 7) / 8) : 0;
    const tip = tween(f, TRAP.tip, TRAP.drop, EASE.in);
    const gone = f >= TRAP.drop ? -(CARD.h + 0.3) * tween(f, TRAP.drop, TRAP.drop + 12, EASE.in) : 0;
    return {
      cam: CAMS.trap(f),
      node: (
        <>
          {hub(open, Math.max(0.25, open), { sign: 0.84 + 0.16 * open * (0.88 + 0.12 * Math.sin(f * 0.9)) })}
          <Card front={FALL} lift={sinking(f, TRAP.email, 0, 13)} roll={-0.05 * tween(f, TRAP.email, TRAP.email + 13)} />
          <Card front={{ kind: "invoice" }} glow={0.36} lift={inn + gone + 0.02} roll={teeter * (1 - tip) - tip * 0.1} lean={-0.05 * (1 - tip)} />
        </>
      ),
    };
  }
  if (f < FIX.cut) {
    const m = swing(f, FACT.hit, 1, [-0.2, 3.6, 2.0], 6);
    const on = f >= DARK.spot ? (f < DARK.spot + 4 && (f - DARK.spot) % 2 ? 0.35 : 1) : 0;
    const spot: Spot | undefined = f < FACT.hit + 1 ? { from: [-0.7, 7.2, 2.6], to: [DOME.x, 1.1, 0], color: "#FFF0D8", power: 170 * on, angle: 0.165, penumbra: 0.45 } : undefined;
    return { cam: CAMS.dark(f), spot, node: <>{hub(0, 0)}<Mallet {...m} /></> };
  }
  if (f < REPLY.cut) {
    const up = tween(f, FIX.rise - 2, FIX.rise + 17, EASE.out);
    return {
      cam: CAMS.panel(f),
      node: (
        <>
          {hub(1, 0.8 * (1 - tween(f, FIX.rise + 20, FIX.rise + 40)) + 0.2, { pit: C.greenHot })}
          <InfraPanel lift={-PANEL.h * 0.92 + (PANEL.h * 0.92 + 0.24) * up} domains={DOMAINS} state={{ rows: FIX.rows.map((r) => tween(f, r, r + 6)), toggle: tween(f, FIX.toggle, FIX.toggle + 5, EASE.inOut), steps: FIX.steps.map((t) => tween(f, t, t + 14, EASE.inOut)) }} />
        </>
      ),
    };
  }
  if (f < BRAND.cut) {
    const drop = 3.0 * (1 - tween(f, REPLY.lower - 4, REPLY.lower + 26, EASE.out));
    const s = spin(f, REPLY.flip, 12);
    const sway = Math.sin((f - REPLY.lower) * 0.16) * 0.03 * (1 - tween(f, REPLY.lower + 14, REPLY.flip));
    return {
      cam: CAMS.reply(f),
      node: (
        <>
          {hub(0, 0)}
          <Card front={{ kind: "envelope" }} back={{ kind: "reply", name: "Priya Nair", text: ["Sure, Thursday", "works?"] }} lift={drop + s.lift} turn={s.turn} rods={f >= REPLY.flip} roll={sway} />
          <Burst f={f} at={REPLY.flip + 6} count={40} seed="r" front={0} />
        </>
      ),
    };
  }
  const art =
    f < OFFER.cut
      ? brandArt({ logo: tween(f, BRAND.cut - 3, BRAND.cut + 4), rows: BRAND.rows.map((r) => tween(f, r, r + 8)) }, CHECKS)
      : offerArt({ free: tween(f, OFFER.cut - 4, OFFER.cut + 7), start: tween(f, OFFER.start - 3, OFFER.start + 7), url: settle(f, OFFER.url), pay: tween(f, OFFER.pay - 2, OFFER.pay + 9), kare: tween(f, OFFER.kare - 2, OFFER.kare + 9), press: keys(f, [[DURATION - 42, 0], [DURATION - 36, 1], [DURATION - 24, 0]]) });
  return { cam: CAMS.finale(f), art, node: hub(0, 0) };
};

export const MythBuzzer: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("stage assets"));
  useEffect(() => {
    Promise.all([fontsReady, logosReady()]).then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#060609" }} />;
  const s = show(f);
  const v = view(f, s.mood);
  const last = [...MYTHS, FACT.hit].reverse().find((h) => f >= h);
  const flash = last !== undefined && f < last + 6 ? (last === FACT.hit ? 0.2 : 0.3) * (1 - (f - last) / 6) : 0;
  return (
    <AbsoluteFill style={{ background: "#060609", overflow: "hidden" }}>
      <Stage f={f} cam={shaken(f, v.cam)} mood={s.mood} art={v.art} artMix={v.artMix} wave={s.wave} waveTint={s.waveTint} spot={v.spot}>
        {f >= TRAP.cut && f < DARK.cut ? null : (
          <>
            <Buzzer kind="myth" f={f} mood={s.mood} state={{ press: s.pm, lit: s.myth }} />
            <Buzzer kind="fact" f={f} mood={s.mood} state={{ press: s.pf, lit: s.fact }} />
          </>
        )}
        {v.node}
      </Stage>
      <Vignette strength={0.3} />
      {flash > 0 ? <AbsoluteFill style={{ background: s.waveTint, opacity: flash, mixBlendMode: "screen" }} /> : null}
      <ShowCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

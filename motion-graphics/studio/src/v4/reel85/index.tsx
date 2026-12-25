import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  C,
  type Cam,
  Chute,
  CHUTE,
  dolly,
  DOMAIN_TINT,
  FeedStream,
  FIX_STRIP,
  InvoiceCard,
  kismatFace,
  landOn,
  leverAngle,
  lerp3,
  logoFace,
  M,
  type MachineState,
  MelaCaptions,
  MelaStage,
  melaReady,
  mixMood,
  MOOD,
  type Mood,
  offerFace,
  Payout,
  PROBLEM_STRIP,
  reelLook,
  ReplyCard,
  type SignState,
  SlotMachine,
  SpamBin,
  TexturePreload,
  type Spin,
  type Sym,
  triTurn,
  type V3,
} from "../kits/mela-slot-pro";
import { EASE, Grain, settle, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CAPTIONS, DIAL, DROP, DURATION, FEED, GOV, HOOK, INBOX, JACKPOT, KISMAT, OFFER, OPEN, PLATES, PULL1, PULL2, PULL3, REPLY, SHUT } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const LABELS = ["try.", "get.", ".email"];
const REPLY_LINES = ["Perfect timing.", "Kal call karein?"];

const REST = [3.5, 6.5, 0.5];

const buildSpins = () => {
  const plan: { start: number; stops: number[]; sym: Sym[]; strip: Sym[]; loops: number }[] = [
    { start: HOOK.start, stops: HOOK.stops, sym: ["env", "flower", "env"], strip: PROBLEM_STRIP, loops: 2 },
    { start: PULL1.start, stops: PULL1.stops, sym: ["spam", "spam", "spam"], strip: PROBLEM_STRIP, loops: 2 },
    { start: PULL2.start, stops: PULL2.stops, sym: ["blocked", "blocked", "blocked"], strip: PROBLEM_STRIP, loops: 1 },
    { start: PULL3.start, stops: PULL3.stops, sym: ["invoice", "invoice", "invoice"], strip: PROBLEM_STRIP, loops: 2 },
    { start: INBOX.start, stops: INBOX.stops, sym: ["inbox", "inbox", "inbox"], strip: FIX_STRIP, loops: 2 },
    { start: JACKPOT.start, stops: JACKPOT.stops, sym: ["reply", "reply", "reply"], strip: FIX_STRIP, loops: 1 },
  ];
  return [0, 1, 2].map((i) => {
    let at = REST[i]!;
    return plan.map((p): Spin => {
      at = landOn(p.strip, p.sym[i]!, at + 2, p.loops + (i === 2 ? 1 : 0), i);
      return { start: p.start, stop: p.stops[i]!, land: at };
    });
  });
};

const SPINS = buildSpins();
const LANDS = [HOOK.stops[2]!, PULL1.stops[2]!, PULL2.stops[2]!, PULL3.stops[2]!, INBOX.stops[2]!, JACKPOT.stops[2]!];
const PULLS = [HOOK.pull, PULL1.pull, PULL2.pull, PULL3.pull, INBOX.pull, JACKPOT.pull];

const GOLD = "#FFC24A";

const sign = (f: number): SignState => {
  const pulse = 0.88 + 0.12 * Math.sin(f * 0.12);
  const res = (at: number, text: string, color: string): SignState => ({ text, color, level: Math.min(1, tween(f, at - 1, at + 3)) * (0.86 + 0.14 * Math.exp(-(f - at) / 8)) * pulse });
  if (f < PULL1.start) return { text: "DAAV LAGAO", color: GOLD, level: 0.8 * pulse };
  if (f < PULL1.stops[2]!) return { text: "DAAV LAGAO", color: GOLD, level: 0.3 };
  if (f < PULL2.start) return res(PULL1.stops[2]!, "SPAM", C.spamHot);
  if (f < PULL2.stops[2]!) return { text: "SPAM", color: C.spamHot, level: 0.22 };
  if (f < PULL3.start) return res(PULL2.stops[2]!, "BLOCKED", C.spamHot);
  if (f < PULL3.stops[2]!) return { text: "BLOCKED", color: C.spamHot, level: 0.22 };
  if (f < OPEN.cut) return res(PULL3.stops[2]!, "INVOICE GAYA", C.spamHot);
  if (f < INBOX.stops[2]!) return { text: "", color: GOLD, level: 0 };
  if (f < JACKPOT.start) return res(INBOX.stops[2]!, "INBOX", C.inboxHot);
  if (f < JACKPOT.stops[2]!) return { text: "INBOX", color: C.inboxHot, level: 0.3 };
  return res(JACKPOT.stops[2]!, "JACKPOT", GOLD);
};

const payline = (f: number): { color: string; level: number } => {
  const last = [...LANDS].reverse().find((t) => f >= t);
  if (last === undefined || last === LANDS[0]) return { color: GOLD, level: 0.15 };
  const color = last >= INBOX.stops[2]! ? (last >= JACKPOT.stops[2]! ? GOLD : C.inboxHot) : C.spamHot;
  return { color, level: 0.55 + 0.45 * Math.exp(-(f - last) / 10) };
};

const mood = (f: number): Mood => {
  if (f < PULL1.stops[2]!) return MOOD.fair;
  if (f < KISMAT.fade) return mixMood(MOOD.fair, MOOD.lose, tween(f, PULL1.stops[2]!, PULL1.stops[2]! + 10));
  if (f < OPEN.cut) return mixMood(MOOD.lose, MOOD.dim, tween(f, KISMAT.fade, KISMAT.faded, EASE.inOut));
  if (f < SHUT.cut) return mixMood(MOOD.dim, MOOD.fix, tween(f, OPEN.latch, OPEN.swung));
  if (f < INBOX.stops[2]!) return MOOD.fix;
  if (f < JACKPOT.stops[2]!) return mixMood(MOOD.fix, MOOD.win, 0.5 * tween(f, INBOX.stops[2]!, INBOX.stops[2]! + 12));
  if (f < BRAND.cut) return mixMood(MOOD.fix, MOOD.win, 0.5 + 0.5 * tween(f, JACKPOT.stops[2]!, JACKPOT.stops[2]! + 10));
  return { ...MOOD.win, marquee: 0.16 + 0.74 * tween(f, BRAND.turn, BRAND.turn + 20) };
};

const doorOpen = (f: number) => {
  if (f < OPEN.latch) return 0;
  if (f < OPEN.swing) return 0.015 * Math.sin(((f - OPEN.latch) / 2) * Math.PI);
  if (f < SHUT.close) {
    const k = tween(f, OPEN.swing, OPEN.swung, EASE.inOut);
    const bounce = f > OPEN.swung ? 0.012 * Math.exp(-(f - OPEN.swung) / 4) * Math.sin((f - OPEN.swung) * 0.9) : 0;
    return k + bounce;
  }
  return 1 - tween(f, SHUT.close, SHUT.thud, EASE.in);
};

const machine = (f: number): MachineState => {
  const fixed = f >= PLATES.swap;
  const pl = payline(f);
  const reels = SPINS.map((spins, i) => {
    const look = reelLook(f, spins, REST[i]!);
    const last = [...LANDS].reverse().find((t) => f >= t);
    const flashLevel = last !== undefined && last !== LANDS[0] ? 0.12 * Math.exp(-(f - last) / 12) : 0;
    return { ...look, strip: fixed ? FIX_STRIP : PROBLEM_STRIP, edge: fixed ? DOMAIN_TINT[i] : undefined, flash: pl.color, flashLevel };
  });
  const gov = { spin: f < GOV.spin ? 0 : Math.pow(Math.max(0, f - GOV.spin), 1.35) * 0.06, rise: f < GOV.cut ? 0.35 * tween(f, GOV.spin, GOV.cut) : 0.35 + 0.65 * tween(f, GOV.cut, GOV.limit, EASE.inOut), limit: tween(f, GOV.limit - 2, GOV.limit + 3) * (0.8 + 0.2 * Math.sin(f * 0.2)) };
  return {
    locked: f >= PLATES.swap,
    reels,
    sign: sign(f),
    lever: leverAngle(f, PULLS),
    door: doorOpen(f),
    gleam: tween(f, FEED.gleam - 2, FEED.gleam + 6) * (1 - tween(f, FEED.gleam + 30, FEED.gleam + 50)),
    labels: SHUT.labels.map((t) => tween(f, t, t + 5)),
    payline: pl.color,
    paylineLevel: pl.level,
    comp: {
      plates: PLATES.at.map((t) => settle(f, t - 3) * (f >= t - 3 ? 1 : 0)),
      cables: PLATES.at.map((t) => tween(f, t + 2, t + 16, EASE.inOut)),
      dial: 0.08 + DIAL.steps.reduce((v, t) => v + 0.1 * settle(f, t) * (f >= t ? 1 : 0), 0),
      days: DIAL.steps.reduce((v, t) => v + (f >= t + 2 ? 1 / 6 : 0), 0),
      gov,
      lamp: tween(f, OPEN.latch, OPEN.swung) * (1 - tween(f, SHUT.close, SHUT.thud)),
    },
    faces: [kismatFace(), logoFace(), offerFace({ free: tween(f, OFFER.free - 6, OFFER.free + 6), start: tween(f, OFFER.start - 2, OFFER.start + 8), url: tween(f, OFFER.url - 2, OFFER.url + 6), pay: tween(f, OFFER.pay - 2, OFFER.pay + 9), kare: tween(f, OFFER.kare - 2, OFFER.kare + 12) })],
    turn: triTurn(f, [BRAND.turn, OFFER.turn], 1.5, 12),
  };
};

const cam = (pos: V3, tgt: V3, fov: number, roll = 0): Cam => ({ pos, tgt, fov, roll });

const HERO = cam([1.6, 2.55, 3.45], [0.26, 2.36, 0], 42);
const WINDOW_A = cam([0.62, 2.4, 3.8], [0.1, 2.29, 0], 40);
const WINDOW_B = cam([0.42, 2.36, 3.6], [0.08, 2.29, 0], 40);
const REPLY_CAM = cam([0.1, 1.08, 3.15], [0.06, 0.96, 0.42], 40);

const SHOTS = {
  hook: (f: number) => dolly(f, 0, FEED.cut, cam([1.72, 2.6, 3.6], [0.28, 2.38, 0], 42), HERO, (x) => x),
  feed: (f: number) => dolly(f, FEED.cut, PULL1.cut, cam([0.74, 1.66, 1.5], [0.3, 1.42, 0], 38), cam([0.64, 1.62, 1.38], [0.32, 1.42, 0], 38), (x) => x),
  pull1: (f: number) => dolly(f, PULL1.cut, PULL1.stops[0]!, cam([2.1, 2.75, 3.0], [0.42, 2.45, 0], 42), WINDOW_A),
  pulls: (f: number) => dolly(f, PULL1.stops[0]!, DROP.cut, WINDOW_A, WINDOW_B, (x) => x),
  drop: (f: number) => dolly(f, DROP.cut, KISMAT.cut, cam([-0.8, 1.12, 2.2], [-0.84, 0.4, 0.42], 50), cam([-0.84, 1.06, 2.08], [-0.86, 0.38, 0.42], 50), (x) => x),
  kismat: (f: number) => dolly(f, KISMAT.cut, KISMAT.arrive + 14, cam([0.4, 2.5, 4.6], [0.05, 2.45, 0], 40), cam([0.22, 3.95, 4.45], [0, 3.95, 0], 40)),
  kismatHold: (f: number) => dolly(f, KISMAT.arrive + 14, OPEN.cut, cam([0.22, 3.95, 4.45], [0, 3.95, 0], 40), cam([0.12, 3.95, 4.3], [0, 3.95, 0], 40), (x) => x),
  open: (f: number) => dolly(f, OPEN.cut, OPEN.push, cam([0.5, 1.62, 4.1], [0.02, 1.38, 0], 38), cam([0.4, 1.58, 3.9], [0.0, 1.36, 0], 38), (x) => x),
  push: (f: number) => dolly(f, OPEN.push, PLATES.at[0]! + 6, cam([0.4, 1.58, 3.9], [0.0, 1.36, 0], 38), cam([-0.18, 1.4, 2.05], [-0.22, 1.33, -0.45], 38)),
  plates: (f: number) => dolly(f, PLATES.at[0]! + 6, DIAL.cut, cam([-0.18, 1.4, 2.05], [-0.22, 1.33, -0.45], 38), cam([-0.12, 1.38, 1.92], [-0.21, 1.33, -0.45], 38), (x) => x),
  dial: (f: number) => dolly(f, DIAL.cut, GOV.cut, cam([0.52, 1.42, 1.3], [0.47, 1.41, -0.42], 38), cam([0.49, 1.41, 1.18], [0.47, 1.41, -0.42], 38), (x) => x),
  gov: (f: number) => dolly(f, GOV.cut, SHUT.cut, cam([0.47, 1.03, 0.98], [0.45, 0.97, -0.31], 38), cam([0.46, 1.02, 0.9], [0.45, 0.97, -0.31], 38), (x) => x),
  shut: (f: number) => dolly(f, SHUT.cut, INBOX.stops[0]!, HERO, WINDOW_A),
  inbox: (f: number) => dolly(f, INBOX.stops[0]!, JACKPOT.stops[2]!, WINDOW_A, WINDOW_B, (x) => x),
  tray: (f: number) => dolly(f, JACKPOT.tilt, REPLY.pop + 10, WINDOW_B, REPLY_CAM),
  reply: (f: number) => dolly(f, REPLY.pop + 10, BRAND.cut, REPLY_CAM, cam([0.09, 1.07, 3.02], [0.07, 0.97, 0.42], 40), (x) => x),
  brand: (f: number) => dolly(f, BRAND.cut, OFFER.turn, cam([0.2, 3.93, 4.4], [0, 3.92, 0], 38), cam([0.08, 3.92, 4.25], [0, 3.92, 0], 38), (x) => x),
  offer: (f: number) => dolly(f, OFFER.turn, DURATION, cam([0.08, 3.92, 4.25], [0, 3.92, 0], 38), cam([0, 3.9, 4.12], [0, 3.91, 0], 38), EASE.out),
};

const shotCam = (f: number): Cam => {
  if (f < FEED.cut) return SHOTS.hook(f);
  if (f < PULL1.cut) return SHOTS.feed(f);
  if (f < PULL1.stops[0]!) return SHOTS.pull1(f);
  if (f < DROP.cut) return SHOTS.pulls(f);
  if (f < KISMAT.cut) return SHOTS.drop(f);
  if (f < KISMAT.arrive + 14) return SHOTS.kismat(f);
  if (f < OPEN.cut) return SHOTS.kismatHold(f);
  if (f < OPEN.push) return SHOTS.open(f);
  if (f < PLATES.at[0]! + 6) return SHOTS.push(f);
  if (f < DIAL.cut) return SHOTS.plates(f);
  if (f < GOV.cut) return SHOTS.dial(f);
  if (f < SHUT.cut) return SHOTS.gov(f);
  if (f < INBOX.stops[0]!) return SHOTS.shut(f);
  if (f < JACKPOT.tilt) return SHOTS.inbox(f);
  if (f < REPLY.pop + 10) return SHOTS.tray(f);
  if (f < BRAND.cut) return SHOTS.reply(f);
  if (f < OFFER.turn) return SHOTS.brand(f);
  return SHOTS.offer(f);
};

const HITS = [...LANDS.slice(1).map((t, i) => ({ at: t, amp: i < 3 ? 0.012 : 0.008 })), { at: SHUT.thud, amp: 0.01 }, { at: OPEN.latch, amp: 0.004 }];

const shaken = (f: number, c: Cam): Cam => {
  let x = 0;
  let y = 0;
  HITS.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 20) return;
    const a = amp * Math.exp(-k / 3.5);
    x += a * Math.sin(k * 2.1 + 0.5) * 0.5;
    y -= a * Math.cos(k * 2.6);
  });
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.5, c.tgt[1] + y * 0.5, c.tgt[2]] };
};

const invoicePose = (f: number): { at: V3; rot: V3 } | null => {
  if (f < DROP.out || f > DROP.bin + 12) return null;
  const mouth: V3 = [-0.12, M.mouth.y0 + 0.1, -0.12];
  const tray: V3 = [-0.24, M.trayY + 0.035, 0.18];
  const top: V3 = [CHUTE.from[0], CHUTE.from[1] + 0.03, CHUTE.from[2]];
  const end: V3 = [CHUTE.to[0], CHUTE.to[1] + 0.03, CHUTE.to[2]];
  const sunk: V3 = [CHUTE.to[0] - 0.02, M.bin.h - 0.25, M.bin.z];
  if (f < DROP.tray) {
    const k = tween(f, DROP.out, DROP.tray, EASE.in);
    const p = lerp3(mouth, tray, k);
    return { at: [p[0], p[1] + Math.sin(k * Math.PI) * 0.12, p[2]], rot: [-Math.PI / 2 * k - 0.2 * (1 - k), 0.2 * k, 0.3 * k] };
  }
  if (f < DROP.chute) return { at: lerp3(tray, top, tween(f, DROP.tray, DROP.chute, EASE.inOut)), rot: [-Math.PI / 2, 0.2, 0.3] };
  if (f < DROP.bin) {
    const k = tween(f, DROP.chute, DROP.bin, EASE.in);
    return { at: lerp3(top, end, k), rot: [-Math.PI / 2 + 0.25 * k, 0.2 + 0.4 * k, 0.3 - 0.5 * k] };
  }
  const k = tween(f, DROP.bin, DROP.bin + 10, EASE.in);
  return { at: lerp3(end, sunk, k), rot: [-Math.PI / 2 + 0.25 + k * 1.1, 0.6, -0.2] };
};

export const KismatKaKhel: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("mela assets"));
  useEffect(() => {
    Promise.all([fontsReady, melaReady()]).then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0A0612" }} />;
  const md = mood(f);
  const m = machine(f);
  const inv = invoicePose(f);
  const extras: ReactNode = (
    <>
      {f >= FEED.stream - 2 && f < PULL1.cut ? <FeedStream f={f} at={FEED.stream} count={FEED.count} every={FEED.every} /> : null}
      {inv ? <InvoiceCard {...inv} /> : null}
      {f >= JACKPOT.pour ? <Payout f={f} at={JACKPOT.pour} count={46} /> : null}
      <ReplyCard f={f} pop={f >= REPLY.pop - 2 ? settle(f, REPLY.pop - 2) : 0} name="Arjun Mehta" lines={REPLY_LINES} />
    </>
  );
  const lastLand = [...LANDS].reverse().find((t) => f >= t);
  const glow = lastLand !== undefined && lastLand >= INBOX.stops[2]! && f < lastLand + 10 ? 0.12 * (1 - (f - lastLand) / 10) : 0;
  return (
    <AbsoluteFill style={{ background: "#0A0612", overflow: "hidden" }}>
      <TexturePreload />
      <MelaStage f={f} cam={shaken(f, shotCam(f))} mood={md}>
        <SlotMachine f={f} mood={md} m={m} domains={DOMAINS} labels={LABELS} />
        <Chute />
        <SpamBin />
        {extras}
      </MelaStage>
      <Vignette strength={0.34} />
      {glow > 0 ? <AbsoluteFill style={{ background: lastLand === JACKPOT.stops[2] ? "#FFC24A" : C.inboxHot, opacity: glow, mixBlendMode: "screen" }} /> : null}
      {f >= BRAND.mark ? <Wordmark f={f} at={BRAND.mark} x={70} y={150} width={200} variant="white" /> : null}
      <MelaCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};


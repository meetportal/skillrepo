import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import {
  abs,
  ArcadeRoom,
  BackWall,
  C,
  Cabinet,
  type Cam,
  Carriage,
  ClawPlate,
  ChuteBack,
  ChuteFront,
  ClawCaptions,
  ClawRig,
  DisplayCase,
  DOMAIN,
  FloorGlow,
  G,
  GlassFront,
  type Lane,
  LANE_COLOR,
  LedStrip,
  M,
  MarqueeBrand,
  MarqueeOffer,
  Pile,
  type PileItem,
  Place,
  Plush,
  Rail,
  ReplyCard,
  rig,
  ring,
  rotatePoint,
  RuleCard,
  SettingsTag,
  shakeAt,
  SideCabinet,
  World,
} from "../kits/claw-machine-pro";
import { BRAND, CAPTIONS, DAYS, DROP, GRAB, HOOK, INTRO, INVOICE, LIFT, MAIN, OFFER, REPLY, RULE, SPLIT, WIN } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (x: number, y: number, zoom: number, rot = 0): Cam => ({ x, y, zoom, rot });

const PIT_X = G.pit.x + G.pit.w / 2;
const CHUTE_X = G.chute.x + G.chute.w / 2;

const OLD_PILE: PileItem[] = [
  { x: 40, y: 590, rot: -8, s: 0.92, kind: "main", dim: 0.18 },
  { x: 250, y: 560, rot: 6, s: 0.92, kind: "main", dim: 0.18 },
  { x: 450, y: 620, rot: -4, s: 0.9, kind: "main", dim: 0.18 },
  { x: 130, y: 690, rot: 10, s: 1, kind: "main" },
  { x: 380, y: 710, rot: -6, s: 1, kind: "main" },
  { x: 20, y: 820, rot: -12, s: 1.05, kind: "main" },
  { x: 250, y: 830, rot: 4, s: 1.05, kind: "main" },
  { x: 470, y: 840, rot: -10, s: 1, kind: "main" },
  { x: 170, y: 480, rot: -14, s: 0.95, kind: "main" },
  { x: 390, y: 470, rot: 12, s: 0.95, kind: "main" },
  { x: 430, y: 560, rot: 18, s: 0.95, kind: "invoice" },
  { x: 280, y: 530, rot: -2, s: 1, kind: "main" },
  { x: 200, y: 390, rot: 8, s: 0.9, kind: "main" },
  { x: 360, y: 390, rot: -8, s: 0.9, kind: "main" },
];
const BUNDLE = [8, 9, 10, 11, 12, 13];
const INVOICE_I = 10;
const OLD_HIDE = new Set(BUNDLE);

const NEW_PILE: PileItem[] = [
  { x: 40, y: 650, rot: -8, s: 0.92, kind: "get", dim: 0.18 },
  { x: 250, y: 640, rot: 6, s: 0.92, kind: "email", dim: 0.18 },
  { x: 440, y: 670, rot: -4, s: 0.9, kind: "try", dim: 0.18 },
  { x: 130, y: 740, rot: 10, s: 1, kind: "try" },
  { x: 380, y: 750, rot: -6, s: 1, kind: "get" },
  { x: 20, y: 840, rot: -12, s: 1.05, kind: "email" },
  { x: 250, y: 850, rot: 4, s: 1.05, kind: "try" },
  { x: 460, y: 850, rot: -10, s: 1, kind: "email" },
  { x: 150, y: 640, rot: -10, s: 0.95, kind: "try" },
  { x: 360, y: 630, rot: 8, s: 0.95, kind: "get" },
  { x: 480, y: 650, rot: -6, s: 0.95, kind: "email" },
  { x: 260, y: 660, rot: -4, s: 1, kind: "reply" },
];
const LANES: Lane[] = ["try", "get", "email"];
const HOME = [187, 560, 933];
const PLATE_UP = [30, 96, 30];
const TARGET = [8, 9, 10];
const REPLY_I = 11;
const SMALL = 0.8;
const PARK = 190;
const CARRY = 190;
const HOLD_Y = 265;
const GO_OF = [2, 1, 0];

const BIG_GRAB = { x: 280, y: 130 };
const BIG_HOME = { x: 860, y: 50 };
const BIG_UP = 40;

type Claw = { x: number; y: number; open: number; swing: number; jitter: number };

const bigClaw = (f: number): Claw => {
  if (f < INTRO.cut) return { x: PIT_X, y: 70, open: 0.55, swing: 3.2 * Math.sin(f * 0.16) + ring(f, HOOK.slips[0], 2.4) + ring(f, HOOK.slips[1], 2.4), jitter: 1.5 * Math.sin(f * 1.9) };
  if (f < GRAB.cut) return { x: BIG_HOME.x, y: BIG_HOME.y, open: 0.25, swing: 0.6 * Math.sin(f * 0.08), jitter: 0 };
  if (f < LIFT.rise) {
    const mv = tween(f, GRAB.cut + 2, GRAB.cut + 30, EASE.inOut);
    const down = tween(f, GRAB.down, GRAB.down + 30, EASE.inOut);
    const open = f < GRAB.close ? lerp(0.25, 1, tween(f, GRAB.down, GRAB.down + 20)) : lerp(1, 0.55, tween(f, GRAB.close, GRAB.close + 10, EASE.in));
    return { x: lerp(BIG_HOME.x, BIG_GRAB.x, mv), y: lerp(BIG_HOME.y, BIG_GRAB.y, down), open, swing: ring(f, GRAB.cut + 2, -3, 0.25, 14) + ring(f, GRAB.cut + 30, 4, 0.25, 18), jitter: 0 };
  }
  const up = tween(f, LIFT.rise, LIFT.rise + 32, EASE.inOut);
  const mv = tween(f, LIFT.move, LIFT.move + 38, EASE.inOut);
  const strain = f < DROP.at ? 3.2 * Math.sin(f * 1.7) * (0.5 + 0.5 * Math.sin(f * 0.21)) : 0;
  const open = f < DROP.at ? 0.55 : lerp(0.55, 1, tween(f, DROP.at, DROP.at + 8, EASE.out));
  const swing = ring(f, LIFT.move, -7, 0.24, 26) + ring(f, LIFT.move + 36, 9, 0.24, 30) + ring(f, DROP.at, 4, 0.3, 30) + 0.8 * Math.sin(f * 0.07);
  return { x: lerp(BIG_GRAB.x, PIT_X, mv), y: lerp(BIG_GRAB.y, BIG_UP, up), open, swing, jitter: strain };
};

const bundleRel = (i: number, f: number) => {
  const it = OLD_PILE[i]!;
  const raw = { x: it.x - BIG_GRAB.x, y: it.y - BIG_GRAB.y };
  if (f < INTRO.cut) return { x: raw.x * 0.72, y: raw.y * 0.9 - 6 };
  const c = tween(f, GRAB.close, GRAB.close + 12, EASE.inOut);
  return { x: raw.x * lerp(1, 0.72, c), y: raw.y * lerp(1, 0.9, c) - 6 * c };
};

const releaseOf = (i: number) => {
  const order: Record<number, number> = { 11: 2, 8: 5, 9: 8, 12: 11, 13: 14 };
  return i === INVOICE_I ? INVOICE.fall : DROP.at + (order[i] ?? 0);
};

const hookRelease = (i: number) => (i === 11 ? HOOK.slips[0] : i === 8 ? HOOK.slips[1] : Infinity);

const pendulum = (f: number) => ring(f, DROP.at, 26, 0.2, 40) + ring(f, INVOICE.push, -10, 0.24, 30) + 3 * Math.sin(f * 0.11);

const invoiceRel = (f: number) => {
  const base = bundleRel(INVOICE_I, f);
  if (f < DROP.at) return { ...base, rot: OLD_PILE[INVOICE_I]!.rot };
  const tipA = ((12 - 40) * Math.PI) / 180;
  const tip = { x: 62 + 20 * Math.cos(tipA) - 256 * Math.sin(tipA), y: 172 + 20 * Math.sin(tipA) + 256 * Math.cos(tipA) };
  const p = pendulum(f);
  const hang = rotatePoint(0, 96, p);
  const k = tween(f, DROP.at, DROP.at + 8, EASE.out);
  return { x: lerp(base.x, tip.x + hang.x, k), y: lerp(base.y, tip.y + hang.y, k), rot: lerp(OLD_PILE[INVOICE_I]!.rot, p + 10, k) };
};

const toGlass = (c: Claw, rx: number, ry: number) => {
  const p = rotatePoint(c.jitter + rx, c.y - G.rail + ry, c.swing);
  return { x: c.x + p.x, y: G.rail + p.y };
};

const fall = (x0: number, y0: number, t: number, tx: number) => ({ x: x0 + (tx - x0) * 0.85 * EASE.out(Math.min(1, t / 12)), y: y0 + 1.8 * t * t });

type SmallClaw = { x: number; y: number; open: number; holding: number; swing: number };

const smallClaw = (f: number, k: number): SmallClaw => {
  const home = HOME[k]!;
  const target = NEW_PILE[TARGET[k]!]!;
  const dip = SPLIT.dips[k]!;
  const go = DAYS.go[GO_OF[k]!]!;
  const grabY = target.y - HOLD_Y;
  let x = home;
  let y = PARK;
  let open = 0.35;
  let holding = -1;
  let swing = 0.5 * Math.sin(f * 0.07 + k);
  if (f >= dip) {
    const d = tween(f, dip, dip + 10, EASE.inOut);
    const u = tween(f, dip + 14, dip + 26, EASE.inOut);
    y = lerp(lerp(PARK, grabY, d), CARRY, u);
    x = lerp(lerp(home, target.x, d), home, u);
    open = f < dip + 11 ? lerp(0.35, 0.95, tween(f, dip, dip + 8)) : lerp(0.95, 0.38, tween(f, dip + 11, dip + 14, EASE.in));
    if (f >= dip + 12) holding = TARGET[k]!;
  }
  if (f >= go) {
    const m = tween(f, go, go + 18, EASE.inOut);
    const back = tween(f, go + 26, go + 46, EASE.inOut);
    x = lerp(lerp(home, CHUTE_X, m), home, back);
    y = lerp(CARRY, PARK, back);
    open = f < go + 18 ? 0.38 : lerp(lerp(0.38, 0.95, tween(f, go + 18, go + 22)), 0.35, back);
    swing += ring(f, go, -4, 0.3, 14) + ring(f, go + 18, 5, 0.3, 18);
    if (f >= go + 19) holding = -1;
  }
  if (k === 0 && f >= WIN.cut) {
    const reply = NEW_PILE[REPLY_I]!;
    const toX = tween(f, WIN.cut, WIN.down, EASE.inOut);
    const d = tween(f, WIN.down, WIN.down + 22, EASE.inOut);
    const u = tween(f, WIN.grab + 3, WIN.grab + 15, EASE.inOut);
    const carry = tween(f, WIN.carry, WIN.carry + 18, EASE.inOut);
    const ret = tween(f, WIN.carry + 26, WIN.carry + 48, EASE.inOut);
    x = lerp(lerp(lerp(home, reply.x, toX), CHUTE_X, carry), home, ret);
    y = lerp(lerp(PARK, reply.y - HOLD_Y, d), CARRY, u);
    open = f < WIN.grab ? lerp(0.35, 0.95, d) : f < WIN.carry + 19 ? lerp(0.95, 0.36, tween(f, WIN.grab, WIN.grab + 4, EASE.in)) : lerp(lerp(0.36, 0.95, tween(f, WIN.carry + 19, WIN.carry + 23)), 0.35, ret);
    holding = f >= WIN.grab + 2 && f < WIN.carry + 20 ? REPLY_I : -1;
    swing = 0.5 * Math.sin(f * 0.07) + ring(f, WIN.carry, -3, 0.3, 14) + ring(f, WIN.carry + 18, 4, 0.3, 18);
  }
  return { x, y, open, holding, swing };
};

const releasedSmall = (f: number) => {
  const list: { i: number; r: number; k: number }[] = [];
  LANES.forEach((_, k) => list.push({ i: TARGET[k]!, r: DAYS.go[GO_OF[k]!]! + 19, k }));
  list.push({ i: REPLY_I, r: WIN.carry + 20, k: 0 });
  return list.filter((e) => f >= e.r);
};

const camera = (f: number): Cam => {
  if (f < INTRO.cut) return rig(f, at(800, 1300, 1.42), [{ at: 0, dur: INTRO.cut, ease: LIN, cam: { zoom: 1.46 } }]);
  if (f < GRAB.cut) return rig(f, at(620, 930, 0.9), [{ at: INTRO.cut, dur: GRAB.cut - INTRO.cut, ease: LIN, cam: { zoom: 0.94, y: 960 } }]);
  if (f < LIFT.move)
    return rig(f, at(500, 1290, 1.24), [
      { at: GRAB.cut, dur: GRAB.down - GRAB.cut, ease: LIN, cam: { zoom: 1.27 } },
      { at: GRAB.down, dur: 40, cam: { x: 440, y: 1300, zoom: 1.38 } },
      { at: GRAB.down + 40, dur: LIFT.move - GRAB.down - 40, ease: LIN, cam: { zoom: 1.42, y: 1290 } },
    ]);
  if (f < INVOICE.push)
    return rig(f, at(440, 1290, 1.42), [
      { at: LIFT.move, dur: 44, cam: { x: 790, y: 1300, zoom: 1.38 } },
      { at: LIFT.move + 44, dur: INVOICE.push - LIFT.move - 44, ease: LIN, cam: { zoom: 1.42 } },
    ]);
  if (f < RULE.cut)
    return rig(f, at(790, 1300, 1.42), [
      { at: INVOICE.push, dur: 36, cam: { x: 920, y: 1280, zoom: 1.62 } },
      { at: INVOICE.fall, dur: 24, cam: { x: 800, y: 1300, zoom: 1.4 } },
    ]);
  if (f < SPLIT.cut) return rig(f, at(620, 1200, 1.04), [{ at: RULE.cut, dur: SPLIT.cut - RULE.cut, ease: LIN, cam: { zoom: 1.07 } }]);
  if (f < WIN.cut)
    return rig(f, at(560, 1305, 1.3), [
      { at: SPLIT.cut, dur: DAYS.go[0] - 12 - SPLIT.cut, ease: LIN, cam: { zoom: 1.33 } },
      { at: DAYS.go[0] - 12, dur: 30, cam: { x: 700, y: 1305, zoom: 1.3 } },
      { at: MAIN.pan, dur: 45, cam: { x: 1700, y: 1200, zoom: 1.42 } },
      { at: MAIN.pan + 45, dur: WIN.cut - MAIN.pan - 45, ease: LIN, cam: { zoom: 1.46 } },
    ]);
  if (f < BRAND.cut)
    return rig(f, at(400, 1280, 1.34), [
      { at: WIN.cut, dur: WIN.carry - WIN.cut, ease: LIN, cam: { zoom: 1.38 } },
      { at: WIN.carry, dur: 20, cam: { x: 790, y: 1290, zoom: 1.3 } },
      { at: REPLY.follow, dur: 24, cam: { x: 760, y: 2010, zoom: 1.05 } },
      { at: REPLY.follow + 24, dur: BRAND.cut - REPLY.follow - 24, ease: LIN, cam: { zoom: 1.08 } },
    ]);
  return rig(f, at(620, 1300, 1.0), [
    { at: BRAND.cut, dur: OFFER.cut - BRAND.cut, ease: LIN, cam: { zoom: 1.03 } },
    { at: OFFER.cut, dur: 34, cam: { x: 620, y: 660, zoom: 1.0 } },
    { at: OFFER.cut + 34, dur: 400, ease: LIN, cam: { zoom: 1.03 } },
  ]);
};

const shake = (f: number) => {
  const list = [shakeAt(f, GRAB.close + 4, 5, 10), shakeAt(f, DROP.at, 8, 14), shakeAt(f, DROP.spam, 12, 16), shakeAt(f, INVOICE.fall + 14, 9, 14), shakeAt(f, WIN.grab, 4, 8)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const stripState = (f: number): { text: string; color: string; pips?: number[] } => {
  if (f < INTRO.cut) return { text: "SPAM", color: C.red };
  if (f < INTRO.try) return { text: "Inaam jeeto", color: C.amber };
  if (f < GRAB.cut) return { text: "PAKDO!", color: C.amber };
  if (f < LIFT.rise) return { text: "Poori list", color: C.amber };
  if (f < DROP.at) return { text: "Bhaari!", color: C.amber };
  if (f < SPLIT.cut) return { text: "SPAM", color: C.red };
  const days = DAYS.go.filter((g) => f >= g + 20).length;
  if (f >= WIN.carry + 20) return { text: "Reply!", color: C.green };
  if (days === 0) return { text: "Ready", color: C.green };
  return { text: ["Mon", "Tue", "Wed"][days - 1]!, color: C.green, pips: [0, 1, 2, 3, 4].map((n) => (n < days ? 1 : 0)) };
};

export const ClawGrab: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: C.room }} />;

  const cam = camera(f);
  const isNew = f >= SPLIT.cut;

  const spamPulse = f < INTRO.cut ? 0.55 + 0.15 * Math.sin(f * 0.12) : f >= DROP.spam ? Math.max(0.3, Math.exp(-(f - DROP.spam) / 30)) * tween(f, DROP.spam - 4, DROP.spam + 6) : 0;
  const invoicePulse = f >= INVOICE.fall + 14 ? 0.6 * Math.exp(-(f - INVOICE.fall - 14) / 20) : 0;
  const pitGlow = isNew ? 0.08 : Math.min(1, spamPulse + invoicePulse);
  const landings = [...DAYS.go.map((g) => g + 32), WIN.carry + 34];
  const chuteGlow = isNew ? Math.min(1, 0.2 + landings.reduce((a, t) => a + (f >= t ? 0.8 * Math.exp(-(f - t) / 18) : 0), 0)) : 0.2;

  const glass: React.ReactNode[] = [];
  glass.push(<BackWall key="bw" f={f} tint={isNew ? undefined : "rgba(255,40,30,1)"} tintO={isNew ? 0 : 0.14 * pitGlow} />);
  glass.push(<ChuteBack key="pb" tone="spam" glow={pitGlow} />, <ChuteBack key="cb" tone="inbox" glow={chuteGlow} />);

  const falling: React.ReactNode[] = [];

  if (!isNew) {
    glass.push(<Pile key="pile" items={OLD_PILE} hide={f < INTRO.cut || f >= GRAB.close ? OLD_HIDE : undefined} id="op" />);
    glass.push(<Rail key="rail" y={G.rail} />);
    const c = bigClaw(f);
    const holding = f < INTRO.cut || f >= GRAB.close;
    const rel = (i: number, t: number) => (i === INVOICE_I ? invoiceRel(t) : { ...bundleRel(i, t), rot: OLD_PILE[i]!.rot });
    const rOf = (i: number) => (f < INTRO.cut ? hookRelease(i) : releaseOf(i));
    const held: React.ReactNode[] = [];
    if (holding) {
      BUNDLE.forEach((i) => {
        const it = OLD_PILE[i]!;
        const r = rOf(i);
        if (f < r) {
          const p = rel(i, f);
          const wob = Math.sin(f * 0.3 + i) * (f >= LIFT.rise && f < DROP.at ? 3 : 1.2);
          held.push(
            <Place key={`h${i}`} x={p.x} y={p.y} rot={p.rot + wob} s={it.s}>
              <Plush kind={it.kind} mood={f < INTRO.cut || f >= LIFT.move ? "dizzy" : "happy"} id={`h${i}`} />
            </Place>,
          );
        } else {
          const t = f - r;
          const cr = bigClaw(r);
          const pr = rel(i, r);
          const g0 = toGlass(cr, pr.x, pr.y);
          const p = fall(g0.x, g0.y, t, PIT_X);
          if (p.y < 1250)
            falling.push(
              <Place key={`f${i}`} x={p.x} y={p.y} rot={pr.rot + cr.swing + t * (i % 2 ? 7 : -6)} s={it.s * (1 - Math.min(0.15, t * 0.01))}>
                <Plush kind={it.kind} mood="dizzy" id={`f${i}`} />
              </Place>,
            );
        }
      });
    }
    const order = holding ? [...held].reverse() : held;
    glass.push(<ClawRig key="big" x={c.x} drop={c.y} open={c.open} swing={c.swing} jitter={c.jitter} band={C.red} id="big" held={<>{order}</>} />);
  } else {
    glass.push(<Pile key="pile" items={NEW_PILE} hide={new Set([...TARGET.filter((t, k) => f >= SPLIT.dips[k]! + 12), ...(f >= WIN.grab + 2 ? [REPLY_I] : [])])} id="np" />);
    const claws = LANES.map((_, k) => smallClaw(f, k));
    const order = [0, 1, 2].sort((a, b) => {
      const act = (k: number) => (claws[k]!.x !== HOME[k] || claws[k]!.y !== PARK ? 1 : 0);
      return act(a) - act(b) || a - b;
    });
    glass.push(<Rail key="rail" y={G.rail} />);
    order.forEach((k) => {
      const c = claws[k]!;
      const lane = LANES[k]!;
      const litAt = SPLIT.lit[k]!;
      const lit = f >= litAt ? tween(f, litAt, litAt + 6) : 0;
      const pop = f >= litAt ? Math.min(1.08, snap(f, litAt)) : 1;
      const it = c.holding >= 0 ? NEW_PILE[c.holding]! : null;
      const shift = Math.min(Math.max(c.x, 335), 785) - c.x;
      glass.push(
        <ClawRig
          key={`s${k}`}
          x={c.x}
          drop={c.y}
          open={c.open}
          swing={c.swing}
          s={SMALL}
          band={LANE_COLOR[lane]}
          id={`s${k}`}
          carriage={<Carriage w={120} color={LANE_COLOR[lane]} />}
          plateUp={PLATE_UP[k]}
          plate={
            <div style={{ transform: `scale(${pop})`, transformOrigin: "50% 100%" }}>
              <ClawPlate text={DOMAIN[lane]} color={LANE_COLOR[lane]} lit={lit} shift={shift} />
            </div>
          }
          held={
            it ? (
              <Place x={0} y={HOLD_Y} rot={it.rot * 0.4} s={it.s * 0.78}>
                <Plush kind={it.kind} mood="calm" id={`sh${k}`} />
              </Place>
            ) : null
          }
        />,
      );
    });
    releasedSmall(f).forEach((e) => {
      const it = NEW_PILE[e.i]!;
      const t = f - e.r;
      const p = { x: CHUTE_X, y: CARRY + HOLD_Y };
      const q = fall(p.x, p.y, t, CHUTE_X);
      if (q.y < 1250)
        falling.push(
          <Place key={`sf${e.i}`} x={q.x} y={q.y} rot={it.rot * 0.4 + t * 2} s={it.s * 0.78}>
            <Plush kind={it.kind} mood="calm" id={`sf${e.i}`} />
          </Place>,
        );
    });
  }

  glass.push(...falling);
  glass.push(<ChuteFront key="pf" tone="spam" glow={pitGlow} />, <ChuteFront key="cf" tone="inbox" glow={chuteGlow} />);
  glass.push(<GlassFront key="gf" f={f} />);

  const strip = stripState(f);
  const marquee = f >= OFFER.cut ? <MarqueeOffer free={settle(f, OFFER.free)} url={settle(f, OFFER.url)} under={tween(f, OFFER.under, OFFER.under + 16, EASE.inOut)} pay={tween(f, OFFER.pay, OFFER.payEnd, LIN)} /> : <MarqueeBrand f={f} />;

  const tilt = !isNew
    ? f >= GRAB.cut && f < GRAB.cut + 30
      ? -18
      : f >= LIFT.move && f < LIFT.move + 38
        ? 20
        : 0
    : 0;
  const press = f >= INTRO.press - 2 && f < INTRO.press + 8 ? Math.sin(((f - INTRO.press + 2) / 10) * Math.PI) : 0;
  const door = isNew ? tween(f, REPLY.flap, REPLY.flap + 10, EASE.out) * (1 - tween(f, BRAND.cut + 30, BRAND.cut + 50, EASE.inOut)) : 0;
  const doorGlow = isNew && f >= REPLY.flap - 6 ? tween(f, REPLY.flap - 6, REPLY.flap + 8) * (1 - 0.6 * tween(f, BRAND.cut, BRAND.cut + 30)) : 0;

  const world: React.ReactNode[] = [];
  world.push(<ArcadeRoom key="room" f={f} glow={isNew ? "rgba(69,227,255,1)" : "rgba(255,79,180,1)"} glowO={0.2} />);
  world.push(
    <div key="left" style={abs(-1000, 0, 0, 0)}>
      <SideCabinet f={f} w={900} color={C.amber} title="WIN" />
    </div>,
    <div key="right" style={abs(2160, 0, 0, 0)}>
      <SideCabinet f={f + 40} w={900} color={C.cyan} title="PLAY" />
    </div>,
    <FloorGlow key="fg" color={isNew ? "rgba(69,227,255,0.45)" : pitGlow > 0.3 ? `rgba(255,59,48,${0.3 + 0.3 * pitGlow})` : "rgba(255,79,180,0.4)"} />,
  );
  world.push(
    <div key="case" style={abs(1340, 700, 0, 0)}>
      <DisplayCase f={f} lock={tween(f, MAIN.lock - 6, MAIN.lock + 4, EASE.inOut)} sign={f >= MAIN.sign ? snap(f, MAIN.sign) : 0} glow={isNew ? 0.6 + 0.4 * tween(f, MAIN.pan + 20, MAIN.pan + 50) : 0.5} />
    </div>,
  );
  world.push(
    <div key="machine" style={abs(0, 0, M.w, M.h)}>
      <Cabinet
        f={f}
        marquee={marquee}
        strip={<LedStrip f={f} text={strip.text} color={strip.color} pips={strip.pips} />}
        glass={glass}
        tilt={tilt}
        press={press}
        buttonGlow={f >= INTRO.press && f < GRAB.cut ? 1 : 0.45}
        door={door}
        doorGlow={doorGlow}
        neon={isNew ? C.cyan : C.pink}
      />
    </div>,
  );

  if (isNew && f >= REPLY.flap) {
    const pop = settle(f, REPLY.flap);
    world.push(
      <Place key="rplush" x={M.door.x + M.door.w / 2} y={lerp(M.door.y + 120, M.door.y + 40, pop)} s={0.85} rot={-6 + 4 * pop}>
        <Plush kind="reply" mood="happy" id="door" />
      </Place>,
    );
  }

  if (isNew && f >= REPLY.rise - 2) {
    const p = settle(f, REPLY.rise);
    const out = tween(f, BRAND.cut, BRAND.cut + 20, EASE.in);
    world.push(
      <Place key="reply" x={lerp(760, 640, Math.min(1, p))} y={lerp(2150, 1880, Math.min(1, p)) + out * 900} s={lerp(0.4, 1, Math.min(1, p))} rot={lerp(-8, -1.5, Math.min(1, p))} o={1 - out}>
        <ReplyCard name="Arjun Mehta" initials="AM" subject="Re: quick question about onboarding" text="Bilkul! Demo kab dikhaoge?" w={860} tick={f >= REPLY.tick ? Math.min(1.1, snap(f, REPLY.tick)) : 0} />
      </Place>,
    );
  }

  if (isNew && f >= BRAND.tag - 4) {
    const p = settle(f, BRAND.tag);
    const out = tween(f, OFFER.cut, OFFER.cut + 16, EASE.in);
    world.push(
      <Place key="tag" x={620 + out * 1500} y={lerp(300, 1180, p)} rot={lerp(-8, 1.2, p) + Math.sin(f * 0.07) * 0.6}>
        <SettingsTag rows={BRAND.rows.map((t) => tween(f, t, t + 6))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 8)} />
      </Place>,
    );
  }

  if (f >= RULE.cut && f < SPLIT.cut) {
    const p = settle(f, RULE.cut - 2);
    world.push(
      <Place key="rule" x={640} y={1150} s={lerp(1.08, 1, p)} rot={lerp(-5, -1.5, p)}>
        <RuleCard rows={[tween(f, RULE.jaldi - 4, RULE.jaldi + 6), tween(f, RULE.aaram, RULE.aaram + 10)]} marks={[f >= RULE.nahi ? snap(f, RULE.nahi) : 0, f >= RULE.ok ? snap(f, RULE.ok) : 0]} />
      </Place>,
    );
  }

  const warm = f >= REPLY.flap ? 0.1 * tween(f, REPLY.flap, REPLY.flap + 20) : 0;

  return (
    <AbsoluteFill style={{ background: C.room }}>
      <World cam={cam} shake={shake(f)}>
        {world}
      </World>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 70% at 12% 0%, rgba(255,245,250,0.12) 0%, rgba(255,245,250,0) 60%)" }} />
      {warm > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(160,255,200,1) 0%, rgba(160,255,200,0) 60%)", opacity: warm }} /> : null}
      <Vignette strength={0.45} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /> : null}
      {f < OFFER.cut ? <ClawCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};


import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  along,
  BIG_BODY,
  BIG_SNAKE,
  Blob,
  BoardCaptions,
  type Cam,
  type CamKey,
  CtaPaint,
  curve,
  Die,
  DomainTag,
  InvoiceCard,
  LadderGlow,
  LADDERS,
  pathCell,
  ReplyCard,
  rig,
  RulesCard,
  SMALL_SNAKE,
  SnakeHead,
  SpamSquare,
  type Sprite,
  Svg,
  Token,
  type TokenKind,
  Tray,
  TRAY,
  World,
} from "../kits/snakes-ladders-pro";
import { EASE, Grain, keys, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ASK, BOARD, BRAND, CAPTIONS, CLIMB, DICE, DURATION, HOOK, INVOICE, LOOK, MAIN, OFFER, ONE, RACE, REPLY, SAME, SLIDE, SNAP, THREE, TWO } from "./timing";

const LIN = (t: number) => t;

const HOP_TO = pathCell(21);
const ON_SPAM = { x: 1040, y: 2700 };
const REST = { x: 190, y: 4650 };
const CARD_REST = { x: -210, y: 4540 };

const ROUTE = curve(
  [
    { x: 2160, y: 4640 },
    { x: 1680, y: 4640 },
    { x: 1200, y: 4640 },
    { x: 1200, y: 3560 },
    { x: 2160, y: 3560 },
    { x: 2160, y: 2580 },
    { x: 1680, y: 2580 },
    { x: 1680, y: 1600 },
    { x: 1930, y: 1330 },
  ],
  1,
);

const leadS = (f: number) =>
  keys(
    f,
    [
      [ONE.climb, 960],
      [TWO.cut - 4, 2040],
      [TWO.days[0] + 6, 2040],
      [TWO.days[0] + 20, 3000],
      [TWO.days[1] + 4, 3000],
      [TWO.days[1] + 16, 3490],
      [TWO.days[2] + 4, 3490],
      [TWO.days[2] + 18, 3980],
      [THREE.day + 6, 3980],
      [THREE.day + 26, 4540],
      [CLIMB.up, 4540],
      [CLIMB.top, 5440],
      [CLIMB.arrive, ROUTE.len],
    ],
    EASE.inOut,
  );

const gapS = (f: number) => 480 * (1 - tween(f, CLIMB.up, CLIMB.arrive, EASE.inOut));

const KINDS: TokenKind[] = ["try", "get", "email"];

const sendTokens = (f: number, sprites: Sprite[], decals: React.ReactNode[]) => {
  if (f < ONE.drops[0] - 14 || f >= MAIN.cut && f < CLIMB.cut) return;
  const lead = leadS(f);
  const leadPrev = leadS(f - 1);
  const gap = gapS(f);
  const settled = tween(f, CLIMB.arrive - 10, CLIMB.arrive + 6, EASE.out);
  KINDS.forEach((kind, i) => {
    const drop = ONE.drops[i]!;
    if (f < drop - 14) return;
    const s = Math.max(0, lead - i * gap);
    const moving = Math.abs(lead - leadPrev) > 0.5;
    const p = along(ROUTE, s / ROUTE.len);
    const fall = f < drop ? 1100 * (1 - EASE.in(tween(f, drop - 14, drop, LIN))) : 0;
    const bounce = moving ? 46 * Math.abs(Math.sin((s * Math.PI) / 240)) : 0;
    const z = fall + bounce;
    const x = p.x + (i - 1) * 210 * settled;
    const y = p.y + (i === 1 ? 40 : 0) * settled;
    const land = f >= drop ? Math.max(0, Math.sin(Math.min(1, (f - drop) / 8) * Math.PI)) * (1 - tween(f, drop + 4, drop + 10)) : 0;
    sprites.push({ id: `tok-${kind}`, x, y, z, scale: 0.72, node: <Token kind={kind} squash={land} glint={f >= CLIMB.arrive ? Math.max(0, Math.sin((f - CLIMB.arrive - i * 6) * 0.18)) * (f < REPLY.pop + 40 ? 1 : 0.4) : 0} /> });
    decals.push(<Blob key={`sh-${kind}`} x={x + 30 + z * 0.25} y={y + 20 + z * 0.15} w={230 * (1 - Math.min(0.6, z / 1800))} o={0.45 * (1 - Math.min(0.7, z / 1500))} />);
    if (f < ONE.cut + 200 && f < TWO.cut) {
      const tag = settle(f, drop + 2) * (1 - tween(f, TWO.cut - 6, TWO.cut));
      sprites.push({ id: `tag-${kind}`, x: 1690, y: 4650, z: 380 + (2 - i) * 210, node: <DomainTag kind={kind} p={tag} /> });
    }
  });
};

export const mainToken = (f: number) => {
  if (f < BOARD.cut) return { x: HOP_TO.x, y: HOP_TO.y, z: 0, rot: Math.sin(f * 0.21) * 1.2, squash: 0 };
  if (f < RACE.start) return { x: REST.x, y: REST.y, z: 0, rot: 0, squash: 0 };
  if (f < RACE.land) {
    const t = ((f - RACE.start) / (RACE.land - RACE.start)) * 22;
    const k = Math.floor(t);
    const fr = t - k;
    const a = k === 0 ? REST : pathCell(k);
    const b = k + 1 >= 22 ? ON_SPAM : pathCell(k + 1);
    return { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr, z: Math.sin(fr * Math.PI) * 140, rot: (b.x - a.x) * 0.02, squash: 0 };
  }
  if (f < SLIDE.start) {
    const k = f - RACE.land;
    const shake = f >= SNAP.hit ? Math.exp(-(f - SNAP.hit) / 5) * Math.sin((f - SNAP.hit) * 2.4) * 6 : 0;
    return { x: ON_SPAM.x, y: ON_SPAM.y, z: 0, rot: shake, squash: k < 8 ? Math.sin((k / 8) * Math.PI) : 0 };
  }
  if (f < SLIDE.home + 10) {
    const into = tween(f, SLIDE.start, SLIDE.start + 6, EASE.in);
    const u = tween(f, SLIDE.start + 5, SLIDE.home - 4, EASE.inOut);
    const out = tween(f, SLIDE.home - 4, SLIDE.home + 6, EASE.out);
    const head = along(BIG_SNAKE, 0);
    const p = along(BIG_SNAKE, u);
    const tail = along(BIG_SNAKE, 1);
    let x = ON_SPAM.x + (head.x - ON_SPAM.x) * into;
    let y = ON_SPAM.y + (head.y - ON_SPAM.y) * into;
    if (f >= SLIDE.start + 5) {
      x = p.x;
      y = p.y;
    }
    if (f >= SLIDE.home - 4) {
      x = tail.x + (REST.x - tail.x) * out;
      y = tail.y + (REST.y - tail.y) * out;
    }
    const prev = along(BIG_SNAKE, tween(f - 2, SLIDE.start + 5, SLIDE.home - 4, EASE.inOut));
    const land = f >= SLIDE.home + 2 ? Math.sin(Math.min(1, (f - SLIDE.home - 2) / 8) * Math.PI) : 0;
    return { x, y, z: 0, rot: Math.max(-22, Math.min(22, (x - prev.x) * 0.25)), squash: land };
  }
  if (f < MAIN.lift) return { x: REST.x, y: REST.y, z: 0, rot: 0, squash: 0 };
  const k = tween(f, MAIN.lift, MAIN.land, EASE.inOut);
  const land = f >= MAIN.land ? Math.sin(Math.min(1, (f - MAIN.land) / 8) * Math.PI) * (1 - tween(f, MAIN.land + 6, MAIN.land + 9)) : 0;
  return { x: REST.x + (TRAY.x - REST.x) * k, y: REST.y + (TRAY.y + 120 - REST.y) * k, z: Math.sin(k * Math.PI) * 480, rot: Math.sin(k * Math.PI) * -10, squash: land };
};

const DICE_SET = Array.from({ length: 6 }, (_, i) => ({
  from: { x: 2600 + random(`dfx${i}`) * 400, y: 3600 + random(`dfy${i}`) * 500 },
  to: { x: 620 + (i % 3) * 330 + random(`dtx${i}`) * 110, y: 3900 + Math.floor(i / 3) * 300 + random(`dty${i}`) * 120 },
  delay: i * 2,
  spin: (random(`ds${i}`) - 0.5) * 900,
}));

const dice = (f: number, sprites: Sprite[], decals: React.ReactNode[]) => {
  if (f < DICE.throw || f >= SLIDE.cut) return;
  DICE_SET.forEach((d, i) => {
    const t0 = DICE.throw + d.delay;
    const k = tween(f, t0, DICE.land + d.delay, EASE.out);
    const x = d.from.x + (d.to.x - d.from.x) * k;
    const y = d.from.y + (d.to.y - d.from.y) * k;
    const z = Math.abs(Math.sin(k * Math.PI * 2.5)) * 520 * (1 - k) + (f < t0 ? 900 : 0);
    const rolling = k < 0.97;
    const v = rolling ? 1 + Math.floor(random(`dv${i}-${Math.floor(f / 2)}`) * 6) : 6;
    sprites.push({ id: `die${i}`, x, y, z, scale: 1.35, rot: d.spin * (1 - k), node: <Die front={v} top={rolling ? ((v + 2) % 6) + 1 : 5} side={rolling ? ((v + 3) % 6) + 1 : 3} /> });
    decals.push(<Blob key={`dsh${i}`} x={x + 40 + z * 0.2} y={y + 20 + z * 0.15} w={260 * (1 - Math.min(0.6, z / 1500))} o={0.4} />);
  });
};

const follow = (f: number, lag = 5) => {
  const a = mainToken(f - lag);
  return { x: a.x + 20, y: a.y - 260 };
};

const START: Cam = { x: 1010, y: 2760, tilt: 52, zoom: 1.06, yaw: 10, sy: 880 };

export const camera = (f: number): Cam => {
  if (f < BOARD.cut) return rig(f, START, [{ at: 0, dur: BOARD.cut, ease: LIN, cam: { zoom: 1.12 } }]);
  if (f < RACE.start)
    return rig(f, { x: 1200, y: 2500, tilt: 26, zoom: 0.33, yaw: 0, sy: 930 }, [
      { at: BOARD.cut, dur: 24, ease: LIN, cam: { zoom: 0.34 } },
      { at: BOARD.cut + 24, dur: 46, cam: { x: 520, y: 4250, tilt: 46, zoom: 0.8, sy: 980 } },
      { at: LOOK.at, dur: 54, cam: { x: 560, y: 3700, tilt: 60, zoom: 0.54, sy: 760 } },
      { at: DICE.throw, dur: 40, cam: { x: 720, y: 4000, tilt: 50, zoom: 0.6, sy: 820 } },
    ]);
  if (f < RACE.land - 6) {
    const base = rig(f, { x: 720, y: 4000, tilt: 50, zoom: 0.6, yaw: 0, sy: 820 }, []);
    const t = follow(f, 2);
    const k = tween(f, RACE.start - 2, RACE.start + 14, EASE.inOut);
    return { ...base, x: base.x + (t.x - base.x) * k, y: base.y + (t.y - base.y) * k, tilt: 50 - 4 * k };
  }
  if (f < SLIDE.cut) {
    const t = follow(RACE.land - 6, 2);
    return rig(f, { x: t.x, y: t.y, tilt: 46, zoom: 0.6, yaw: 0, sy: 860 }, [
      { at: RACE.land - 6, dur: 30, cam: { x: 1080, y: 2800, tilt: 54, zoom: 1.08, sy: 900, yaw: 11 } },
      { at: RACE.land + 24, dur: SNAP.hit - RACE.land - 24, ease: LIN, cam: { zoom: 1.16 } },
    ]);
  }
  if (f < INVOICE.cut) {
    const a = mainToken(f - 1);
    const b = mainToken(f - 3);
    const t = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const k = tween(f, SLIDE.home, SLIDE.home + 14, EASE.inOut);
    return { x: t.x + 260 - 40 * k, y: t.y - 220 - 60 * k, tilt: 42, zoom: 0.66 + 0.08 * k, yaw: 0, sy: 860 };
  }
  if (f < SAME.cut) {
    const a = invoicePos(f);
    const b = invoicePos(f - 2);
    return { x: (a.x + b.x) / 2 + 120, y: (a.y + b.y) / 2 - 240, tilt: 42, zoom: 0.66, yaw: 0, sy: 860 };
  }
  if (f < ASK.cut) return rig(f, { x: -70, y: 4430, tilt: 32, zoom: 0.92, yaw: 0, sy: 820 }, [{ at: SAME.cut, dur: ASK.cut - SAME.cut, ease: LIN, cam: { zoom: 0.96 } }]);
  if (f < ONE.cut) return rig(f, { x: 950, y: 3250, tilt: 28, zoom: 0.33, yaw: 0, sy: 900 }, [{ at: ASK.cut, dur: ONE.cut - ASK.cut, ease: LIN, cam: { zoom: 0.34, x: 900 } }]);
  if (f < TWO.cut) return rig(f, { x: 1640, y: 4180, tilt: 36, zoom: 0.58, yaw: 0, sy: 860 }, [{ at: ONE.cut, dur: TWO.cut - ONE.cut, ease: LIN, cam: { zoom: 0.61 } }]);
  if (f < THREE.cut) return rig(f, { x: 1820, y: 3260, tilt: 36, zoom: 0.6, yaw: 0, sy: 800 }, [{ at: TWO.cut, dur: THREE.cut - TWO.cut, ease: LIN, cam: { zoom: 0.63, y: 3200 } }]);
  if (f < MAIN.cut) return rig(f, { x: 1640, y: 2450, tilt: 36, zoom: 0.55, yaw: 0, sy: 860 }, [{ at: THREE.cut, dur: MAIN.cut - THREE.cut, ease: LIN, cam: { zoom: 0.58 } }]);
  if (f < CLIMB.cut) return rig(f, { x: -460, y: 4500, tilt: 32, zoom: 0.55, yaw: 0, sy: 800 }, [{ at: MAIN.cut, dur: CLIMB.cut - MAIN.cut, ease: LIN, cam: { zoom: 0.57 } }]);
  if (f < BRAND.cut)
    return rig(f, { x: 1700, y: 2350, tilt: 38, zoom: 0.6, yaw: 0, sy: 860 }, [
      { at: CLIMB.up + 6, dur: CLIMB.arrive - CLIMB.up, cam: { x: 1930, y: 1250, tilt: 24, zoom: 0.72, sy: 900 } },
      { at: CLIMB.arrive + 10, dur: BRAND.cut - CLIMB.arrive - 10, ease: LIN, cam: { zoom: 0.75 } },
    ]);
  if (f < OFFER.cut) return rig(f, { x: 700, y: 1950, tilt: 26, zoom: 0.8, yaw: 0, sy: 980 }, [{ at: BRAND.cut, dur: OFFER.cut - BRAND.cut, ease: LIN, cam: { zoom: 0.83 } }]);
  return rig(f, { x: 700, y: 760, tilt: 14, zoom: 0.65, yaw: 0, sy: 780 }, [{ at: OFFER.cut, dur: DURATION - OFFER.cut, ease: EASE.out, cam: { zoom: 0.67, x: 696 } }]);
};

const SHAKES = [
  { at: RACE.land, amp: 8 },
  { at: SNAP.hit, amp: 30 },
  { at: SLIDE.home + 2, amp: 10 },
  { at: INVOICE.stamp, amp: 9 },
  { at: MAIN.land, amp: 7 },
  { at: REPLY.pop, amp: 6 },
];

const shake = (f: number) => {
  let x = 0;
  let y = 0;
  SHAKES.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 24) return;
    const a = amp * Math.exp(-k / 4);
    x += a * Math.sin(k * 2.3 + 0.6);
    y += a * Math.cos(k * 2.9);
  });
  return { x, y, r: x * 0.04 };
};

const dusk = (f: number) => {
  const nights = [...TWO.days, THREE.day];
  return nights.reduce((m, d) => Math.max(m, tween(f, d - 8, d, EASE.inOut) * (1 - tween(f, d + 2, d + 12, EASE.inOut))), 0);
};

const flick = (f: number, at: number) => (f >= at && f < at + 10 ? Math.sin(((f - at) / 10) * Math.PI) : 0);

const headState = (f: number) => {
  const tongue = Math.max(...HOOK.flick.map((t) => flick(f, t)), flick(f, RACE.land + 6), flick(f, THREE.lit + 20), flick(f, THREE.day + 24));
  let open = (f < BOARD.cut ? 0.62 : 0.35) + 0.05 * Math.sin(f * 0.15);
  if (f >= SNAP.open - 10 && f < SNAP.hit) open = 0.35 + 0.65 * tween(f, SNAP.open - 10, SNAP.open + 4, EASE.out);
  if (f >= SNAP.hit) open = Math.max(0, 1 - tween(f, SNAP.hit - 2, SNAP.hit + 1, EASE.in));
  if (f >= SLIDE.start) open = 0.6 * tween(f, SLIDE.start - 2, SLIDE.start + 3) * (1 - tween(f, SLIDE.start + 14, SLIDE.start + 24));
  if (f >= INVOICE.drop - 4) open = 0.55 * tween(f, INVOICE.drop - 6, INVOICE.drop) * (1 - tween(f, INVOICE.drop + 10, INVOICE.drop + 18));
  if (f >= INVOICE.drop + 18) open = 0.25;
  const eye = f < SNAP.eye ? 0.45 : 1 - 0.4 * tween(f, SLIDE.home + 30, SLIDE.home + 60);
  return { open, eye, tongue };
};

const invoicePos = (f: number) => {
  const head = along(BIG_SNAKE, 0.01);
  const u = tween(f, INVOICE.drop + 6, INVOICE.home - 6, EASE.inOut);
  const p = along(BIG_SNAKE, u);
  const tail = along(BIG_SNAKE, 1);
  const out = tween(f, INVOICE.home - 6, INVOICE.home + 4, EASE.out);
  if (f < INVOICE.drop + 6) return head;
  if (f < INVOICE.home - 6) return p;
  return { x: tail.x + (CARD_REST.x - tail.x) * out, y: tail.y + (CARD_REST.y - tail.y) * out };
};

const invoice = (f: number) => {
  if (f < INVOICE.drop) return null;
  const head = along(BIG_SNAKE, 0.01);
  const fall = 1 - tween(f, INVOICE.drop, INVOICE.drop + 6, EASE.in);
  const u = tween(f, INVOICE.drop + 6, INVOICE.home - 6, EASE.inOut);
  const tail = along(BIG_SNAKE, 1);
  const out = tween(f, INVOICE.home - 6, INVOICE.home + 4, EASE.out);
  const p = along(BIG_SNAKE, u);
  let x = f < INVOICE.drop + 6 ? head.x : p.x;
  let y = f < INVOICE.drop + 6 ? head.y : p.y;
  if (f >= INVOICE.home - 6) {
    x = tail.x + (CARD_REST.x - tail.x) * out;
    y = tail.y + (CARD_REST.y - tail.y) * out;
  }
  const rot = f >= INVOICE.home - 6 ? -16 + 22 * out : -16 + Math.sin(u * 9) * 18;
  return <InvoiceCard x={x} y={y} rot={rot} scale={(1 + fall * 0.7) * (f < INVOICE.home - 6 ? 0.78 : 0.78 + 0.22 * out)} stamp={tween(f, INVOICE.stamp - 3, INVOICE.stamp + 2, EASE.in)} mark={tween(f, SAME.card, SAME.card + 10)} />;
};

export const SaanpSeedhi: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#1C120B" }} />;

  const cam = camera(f);
  const sprites: Sprite[] = [];
  const decals: React.ReactNode[] = [];

  const m = mainToken(f);
  const onBoard = f < OFFER.cut;
  if (onBoard) {
    sprites.push({ id: "main", x: m.x, y: m.y, z: m.z, rot: m.rot, node: <Token kind="main" squash={m.squash} glint={f < BOARD.cut ? Math.max(0, Math.sin((f - HOOK.glint) * 0.2)) * (f > HOOK.glint ? 1 : 0) : f >= MAIN.safe ? Math.max(0, Math.sin((f - MAIN.safe) * 0.16)) : 0} mark={tween(f, SAME.token, SAME.token + 10)} /> });
    decals.push(<Blob key="msh" x={m.x + 40 + m.z * 0.25} y={m.y + 26 + m.z * 0.2} w={380 * (1 - Math.min(0.6, m.z / 1600))} o={0.5 * (1 - Math.min(0.7, m.z / 1400))} />);
  }
  dice(f, sprites, decals);
  sendTokens(f, sprites, decals);

  if (f >= REPLY.pop && f < OFFER.cut) {
    const p = snap(f, REPLY.pop);
    sprites.push({ id: "reply", x: 1930, y: 1240, z: 420 + 200 * (1 - Math.min(1, p)), scale: 0.3 + 0.7 * p, node: <ReplyCard tick={snap(f, REPLY.pop + 6)} /> });
  }
  if (f >= BRAND.cut && f < OFFER.cut) {
    const p = settle(f, BRAND.cut - 2);
    sprites.push({ id: "rules", x: 700, y: 2130, z: -700 * (1 - p), scale: 1.12, node: <RulesCard rows={BRAND.rows.map((r) => tween(f, r, r + 6))} toggle={tween(f, BRAND.toggle, BRAND.toggle + 5, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 14)} /> });
  }

  const safe = tween(f, MAIN.safe - 2, MAIN.safe + 8, EASE.out);
  const hs = headState(f);
  const spamHot = f >= SNAP.hit ? Math.max(0.55, 1 - (f - SNAP.hit) / 40) : 0;
  const pulse = f >= SNAP.hit ? 0.5 + 0.5 * Math.sin((f - SNAP.hit) * 0.35) : 0;

  const lit = [ONE.lit, TWO.lit, THREE.lit].map((t) => tween(f, t, t + 10, EASE.out));
  const shown = [f < TWO.cut, f < THREE.cut, f < BRAND.cut];
  const plankWords = [ONE.words, TWO.words, THREE.words].map((ws, i) => ws.map((t) => (shown[i] ? tween(f, t - 2, t + 9, EASE.inOut) : 0)));
  const shimmer = [0, 1, 2].map((i) => tween(f, ASK.shimmer + i * 6, ASK.shimmer + i * 6 + 22, LIN));

  const plane = (
    <>
      <SpamSquare hot={spamHot} pulse={pulse} />
      {BIG_BODY}
      <Svg>
        <SnakeHead c={SMALL_SNAKE} size={210} open={0.3} eye={0.7} tongue={flick(f, 40) + flick(f, 600) + flick(f, 1110)} color="#5E8F3E" />
        <SnakeHead c={BIG_SNAKE} size={360} open={hs.open} eye={hs.eye} tongue={hs.tongue} />
      </Svg>
      {LADDERS.map((l, i) => (
        <LadderGlow key={i} l={l} lit={lit[i]!} words={plankWords[i]!} shimmer={f < ONE.cut ? shimmer[i] : 0} />
      ))}
      <Tray safe={safe} glow={safe * (0.6 + 0.4 * Math.sin((f - MAIN.safe) * 0.2))} />
      {decals}
      {invoice(f)}
      {f >= OFFER.cut ? <CtaPaint f={f} free={tween(f, OFFER.free, OFFER.free + 12, EASE.inOut)} start={tween(f, OFFER.start, OFFER.start + 12, EASE.inOut)} url={settle(f, OFFER.url)} pay={tween(f, OFFER.pay, OFFER.pay + 12, EASE.inOut)} kare={tween(f, OFFER.kare, OFFER.kare + 12, EASE.inOut)} /> : null}
    </>
  );

  const flash = (f >= SNAP.hit && f < SNAP.hit + 8 ? 0.35 * (1 - (f - SNAP.hit) / 8) : 0);
  const hideCaptions = f >= OFFER.cut;

  return (
    <AbsoluteFill style={{ background: "#1C120B" }}>
      <World cam={cam} plane={plane} sprites={sprites} light={{ dusk: dusk(f), shift: 0.04 * Math.sin(f * 0.01) }} shake={shake(f)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,214,160,0.16) 0%, rgba(255,214,160,0) 22%)", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: "#E5432D", opacity: flash, mixBlendMode: "screen" }} /> : null}
      <Vignette strength={0.36} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={70} y={150} width={250} variant="white" /> : null}
      {hideCaptions ? null : <BoardCaptions f={f} lines={CAPTIONS} />}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

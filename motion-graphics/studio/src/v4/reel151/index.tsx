import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  BetLine,
  type Cam,
  CHIP,
  ChipStack,
  type ChipLook,
  DaySlots,
  DOMAIN,
  Felt,
  FlatChip,
  focus,
  Hand,
  LampLight,
  LampPool,
  Place,
  PlayingCard,
  Plaque,
  PrintRing,
  Puck,
  Rack,
  Rail,
  RankFace,
  ReplyFace,
  rig,
  SafeTab,
  SpamFace,
  Stand,
  T,
  TableCaptions,
  TableCard,
  World,
} from "../kits/poker-table-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BETS, BRAND, CALL, CAPTIONS, DEAL, HOOK, INVOICE, LIST, LOSE, OFFER, PROS, PUSH, RAIL, REPLY, STACKS, SWEEP } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const MAIN = { x: 0, y: 420 };
const POT = { x: 0, y: -480 };
const BOARD_Y = -1500;
const BOARD_X = [-660, -330, 330, 660, 0];
const BC = { w: 300, h: 425 };
const FILTER_Y = { from: -2350, to: -2050 };
const X2 = 6000;
const ROWS = [-860, -440, -20];
const RACK_Y = 780;
const RAIL2 = { x: X2 + 1500, y: 640 };
const REST = [
  { x: -330, y: 860, rot: 10 },
  { x: 330, y: 860, rot: -10 },
];
const X3 = 12000;
const X4 = 18000;
const REPLY_AT = { x: X3, y: 0 };
const POT3 = [
  { x: X3 - 430, y: -640, look: CHIP.try, n: 9 },
  { x: X3 - 80, y: -720, look: CHIP.get, n: 11 },
  { x: X3 + 280, y: -650, look: CHIP.email, n: 8 },
  { x: X3 + 560, y: -540, look: CHIP.try, n: 6 },
  { x: X3 - 640, y: -470, look: CHIP.email, n: 5 },
];

const TOWERS = [
  { dx: -300, dy: -170, n: 14 },
  { dx: 20, dy: -210, n: 16 },
  { dx: 330, dy: -160, n: 13 },
  { dx: -160, dy: 80, n: 11, invoice: true },
  { dx: 190, dy: 90, n: 12 },
];
const TD = 290;

const camera = (f: number): Cam => {
  if (f < PROS.cut) {
    if (f >= INVOICE.cut) {
      const p = invoicePos(f);
      return rig(f, focus(p.x + 40, p.y - 60, 1.62, 30, 900), [{ at: INVOICE.cut, dur: PROS.cut - INVOICE.cut, ease: LIN, cam: { zoom: 1.7 } }]);
    }
    if (f >= SWEEP.cut)
      return rig(f, focus(90, -620, 0.86, 38, 1050), [
        { at: SWEEP.cut, dur: SWEEP.go - SWEEP.cut, ease: LIN, cam: { zoom: 0.87 } },
        { at: SWEEP.go + 6, dur: 34, cam: focus(90, -820, 0.84, 38, 1050) },
      ]);
    if (f >= LOSE.cut) return rig(f, focus(BOARD_X[4]!, BOARD_Y, 1.74, 38, 660), [{ at: LOSE.cut, dur: SWEEP.cut - LOSE.cut, ease: LIN, cam: { zoom: 1.82 } }]);
    return rig(f, focus(MAIN.x, MAIN.y + 40, 1.42, 48, 820), [
      { at: 0, dur: PUSH.go, ease: LIN, cam: { zoom: 1.47 } },
      { at: PUSH.go, dur: 44, cam: focus(0, -230, 0.98, 44, 940) },
      { at: PUSH.go + 44, dur: LIST.move - PUSH.go - 44, ease: LIN, cam: { zoom: 1.0 } },
      { at: LIST.move, dur: 46, cam: focus(0, -1000, 0.84, 32, 900) },
      { at: LIST.move + 46, dur: CALL.move - LIST.move - 46, ease: LIN, cam: { zoom: 0.86 } },
      { at: CALL.move, dur: 40, cam: focus(0, -1950, 0.84, 36, 640) },
      { at: CALL.move + 40, dur: LOSE.cut - CALL.move - 40, ease: LIN, cam: { zoom: 0.86 } },
    ]);
  }
  if (f < DEAL.cut) {
    if (f >= RAIL.cut)
      return rig(f, focus(X2 + 60, 100, 0.9, 38, 1150), [
        { at: RAIL.cut, dur: 54, cam: focus(RAIL2.x, RAIL2.y + 360, 1.1, 44, 1160) },
        { at: RAIL.cut + 54, dur: DEAL.cut - RAIL.cut - 54, ease: LIN, cam: { zoom: 1.13 } },
      ]);
    return rig(f, focus(X2, RACK_Y - 40, 1.62, 30, 960), [
      { at: PROS.cut, dur: PROS.lift - PROS.cut, ease: LIN, cam: { zoom: 1.66 } },
      { at: PROS.lift, dur: 56, cam: focus(X2 + 20, 100, 0.86, 38, 1150) },
      { at: PROS.lift + 56, dur: BETS.move - PROS.lift - 56, ease: LIN, cam: { zoom: 0.87 } },
      { at: BETS.move, dur: 40, cam: focus(X2 + 60, 100, 0.89, 38, 1150) },
      { at: BETS.move + 40, dur: RAIL.cut - BETS.move - 40, ease: LIN, cam: { zoom: 0.9 } },
    ]);
  }
  if (f < OFFER.cut)
    return rig(f, focus(REPLY_AT.x, REPLY_AT.y - 60, 1.36, 34, 780), [
      { at: DEAL.cut, dur: REPLY.flip - DEAL.cut, ease: LIN, cam: { zoom: 1.42 } },
      { at: REPLY.flip, dur: 30, cam: focus(REPLY_AT.x, REPLY_AT.y + 20, 1.72, 20, 860) },
      { at: REPLY.push, dur: 40, cam: focus(X3 + 60, 150, 0.96, 30, 760) },
      { at: BRAND.cut, dur: 40, cam: focus(X3 + 1300, -40, 0.85, 16, 720) },
      { at: BRAND.cut + 40, dur: OFFER.cut - BRAND.cut - 40, ease: LIN, cam: { zoom: 0.87 } },
    ]);
  return rig(f, focus(X4, -60, 1.0, 14, 800), [{ at: OFFER.cut, dur: 240, ease: LIN, cam: { zoom: 1.03 } }]);
};

const invoicePos = (f: number) => {
  const drag = tween(f, INVOICE.slide + 6, INVOICE.stop + 30, EASE.in);
  return { x: -230 + 60 * drag, y: -330 - 560 * drag };
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.04 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, PUSH.land, 10, 14), shakeAt(f, PUSH.allin + 10, 6, 10), shakeAt(f, CALL.slam, 12, 14), shakeAt(f, LOSE.face, 22, 22), shakeAt(f, SWEEP.go + 4, 8, 12), ...STACKS.land.map((t) => shakeAt(f, t + 10, 3, 8))];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

type TowerState = { dx: number; dy: number; lean: number; o: number };

const MainStack: React.FC<{ x: number; y: number; tilt: number; seed: number; f: number; glow?: number; sub?: number; invoice?: boolean; states?: TowerState[]; plaque?: TowerState; badge?: number }> = ({ x, y, tilt, seed, f, glow = 0, sub = 1, invoice = true, states, plaque, badge = 0 }) => (
  <>
    {TOWERS.map((t, i) => {
      const s = states?.[i] ?? { dx: 0, dy: 0, lean: 0, o: 1 };
      if (s.o <= 0) return null;
      const shine = glow > 0 ? glow * (0.6 + 0.4 * Math.sin(f * 0.12 + i)) : 0;
      return (
        <Stand key={`t${i}`} x={x + t.dx + s.dx} y={y + t.dy + s.dy + TD / 2} tilt={tilt} lean={s.lean}>
          <ChipStack n={t.n} d={TD} tilt={tilt} seed={seed * 10 + i} look={CHIP.main} topLook={t.invoice && invoice ? CHIP.invoice : undefined} top={t.invoice && invoice ? { label: "Invoice", glow: shine } : { glow: shine }} />
        </Stand>
      );
    })}
    <Stand key="plaque" x={x + (plaque?.dx ?? 0)} y={y + 360 + (plaque?.dy ?? 0)} tilt={tilt} lean={plaque?.lean ?? 0}>
      <div style={{ position: "relative" }}>
        <Plaque text={DOMAIN.main} sub="company domain" subOn={sub} look={CHIP.main} w={660} size={72} glow={glow} />
        {badge > 0 ? (
          <div style={{ position: "absolute", left: 40, top: -120 }}>
            <SafeTab p={badge} />
          </div>
        ) : null}
      </div>
    </Stand>
  </>
);

const HandAt: React.FC<{ x: number; y: number; rot: number; glove?: boolean; mirror?: boolean; sleeve?: string; cuff?: string; len?: number; z?: number }> = ({ x, y, rot, glove = true, mirror = false, sleeve, cuff, len = 1500, z = 3 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `translateZ(${z}px) rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", left: -170, top: -48 }}>
      <Hand glove={glove} mirror={mirror} sleeve={sleeve} cuff={cuff} len={len} />
    </div>
  </div>
);

type HandPose = { x: number; y: number; rot: number };

const PlayerHands: React.FC<{ left: HandPose; right: HandPose; drop?: number }> = ({ left, right, drop = 0 }) =>
  drop >= 1 ? null : (
    <>
      <HandAt x={left.x} y={left.y + 1400 * drop} rot={left.rot} glove={false} sleeve="#22314F" cuff="#EDEBE4" mirror len={1150} />
      <HandAt x={right.x} y={right.y + 1400 * drop} rot={right.rot} glove={false} sleeve="#22314F" cuff="#EDEBE4" len={1150} />
    </>
  );

const boardFace = (i: number) => {
  if (i === 4) return <SpamFace w={BC.w} h={BC.h} />;
  const ranks = ["A", "K", "J", "Q"];
  const colors = [T.ink, T.ink, "#9E1C22", "#9E1C22"];
  return <RankFace rank={ranks[i]!} suit="mail" color={colors[i]} w={BC.w} h={BC.h} />;
};

const dealAt = (i: number) => (i < 3 ? LIST.deal + i * 4 : i === 3 ? CALL.turn : CALL.river);
const flipAt = (i: number) => (i < 3 ? LIST.flips[i]! : i === 3 ? CALL.turn + 10 : LOSE.flip);

const SCATTER = Array.from({ length: 18 }, (_, i) => ({
  tower: i % 5,
  sx: (random(`sx${i}`) - 0.5) * 900,
  sy: -200 - random(`sy${i}`) * 900,
  delay: Math.floor(random(`sd${i}`) * 8),
  rot: random(`sr${i}`) * 360,
  spin: (random(`ss${i}`) - 0.5) * 500,
  look: i % 4 === 0 ? CHIP.filter : CHIP.main,
}));

const STRAYS = [
  { x: -800, y: 760, r: 20 },
  { x: 820, y: 800, r: -30 },
  { x: 20, y: 820, r: 50 },
];

export const AllIn: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: T.room }} />;

  const cam = camera(f);
  const tilt = cam.tilt;
  const items: ReactNode[] = [];

  if (f < PROS.cut) {
    const push = tween(f, PUSH.go, PUSH.land, EASE.inOut);
    const cx = lerp(MAIN.x, POT.x, push);
    const cy = lerp(MAIN.y, POT.y, push);
    items.push(
      <Rail key="rail" x={-3000} y={900} w={6000} cups={[-760, 760]} />,
      <BetLine key="line" x={-1500} y={-40} w={3000} bow={240} />,
      <PrintRing key="pot" x={POT.x} y={POT.y} rx={760} ry={480} label="cold email" glow={f >= PUSH.cold ? Math.sin(tween(f, PUSH.cold, PUSH.cold + 40, LIN) * Math.PI) + (f >= PUSH.cold + 20 ? 0.25 : 0) : 0} size={70} />,
      <PrintRing key="boardRing" x={0} y={BOARD_Y} rx={940} ry={330} dashed />,
    );
    if (f < LIST.move + 60) {
      items.push(
        <Place key="holeA" x={-640} y={560} rot={14}>
          <PlayingCard w={BC.w} h={BC.h} flip={0} f={f} />
        </Place>,
        <Place key="holeB" x={-700} y={600} rot={4} z={1.2}>
          <PlayingCard w={BC.w} h={BC.h} flip={0} f={f} />
        </Place>,
      );
      items.push(
        <Stand key="dealer" x={-700} y={130} tilt={tilt}>
          <Puck text="DEALER" tilt={tilt} d={300} />
        </Stand>,
      );
      STRAYS.forEach((s, i) => {
        const go = tween(f, LIST.whole + i * 4, LIST.whole + i * 4 + 24, EASE.inOut);
        items.push(
          <Place key={`stray${i}`} x={lerp(s.x, (i - 1) * 520, go)} y={lerp(s.y, POT.y + 260, go)} rot={s.r + go * 90} z={1.4}>
            <FlatChip look={CHIP.main} d={210} />
          </Place>,
        );
      });
    }

    const aiP = f < PUSH.allin ? 0 : tween(f, PUSH.allin, PUSH.allin + 10, EASE.out);
    const aiX = lerp(1250, 470, aiP);
    const aiY = lerp(200, -160, aiP);
    const aiS = f >= PUSH.allin + 10 ? snap(f, PUSH.allin + 10) : 1 + Math.sin(aiP * Math.PI) * 0.25;
    if (f < LOSE.cut || f >= SWEEP.cut) {
      items.push(
        <Stand key="allin" x={aiX} y={aiY} tilt={tilt} s={f >= PUSH.allin + 10 ? 0.9 + 0.1 * aiS : aiS}>
          <Puck text="ALL IN" tilt={tilt} d={330} color={T.red} ink="#FFFFFF" rim={T.redDeep} glow={f >= PUSH.allin + 10 && f < PUSH.allin + 40 ? 1 - tween(f, PUSH.allin + 10, PUSH.allin + 40) : 0} />
        </Stand>,
      );
    }

    const sweepK = tween(f, SWEEP.go, SWEEP.out, EASE.in);
    const states: TowerState[] = TOWERS.map((t, i) => {
      if (f < SWEEP.go) {
        const lag = tween(f, PUSH.go + i * 2, PUSH.land + i * 2, EASE.inOut) - push;
        return { dx: 0, dy: lag * -900, lean: f >= PUSH.go && f < PUSH.land + 12 ? Math.sin((f - PUSH.go) * 0.5) * 1.5 * (1 - tween(f, PUSH.land, PUSH.land + 12)) : 0, o: 1 };
      }
      const k = tween(f, SWEEP.go + 2 + i * 2, SWEEP.out + i * 2, EASE.inOut);
      return { dx: t.dx * 0.5 * k, dy: -2600 * k, lean: (t.dx >= 0 ? 1 : -1) * 24 * Math.min(1, k * 3), o: k >= 1 ? 0 : 1 };
    });
    const plaqueState: TowerState = f < SWEEP.go ? { dx: 0, dy: 0, lean: 0, o: 1 } : { dx: 0, dy: -2600 * tween(f, SWEEP.go + 6, SWEEP.out + 8, EASE.inOut), lean: -10 * tween(f, SWEEP.go + 6, SWEEP.go + 20), o: 1 };
    if (f < INVOICE.cut) {
      items.push(<MainStack key="main" x={cx} y={cy} tilt={tilt} seed={1} f={f} glow={f >= HOOK.domain && f < HOOK.domain + 40 ? Math.sin(tween(f, HOOK.domain, HOOK.domain + 40, LIN) * Math.PI) : 0} sub={tween(f, HOOK.domain, HOOK.domain + 12)} invoice={f < SWEEP.go + 6} states={states} plaque={plaqueState} />);
      const grab = tween(f, PUSH.hands, PUSH.go, EASE.inOut);
      const pose = (side: number): HandPose => {
        const r = REST[side < 0 ? 0 : 1]!;
        return { x: lerp(r.x, cx + side * 250, grab), y: lerp(r.y, cy + 430, grab), rot: lerp(r.rot, -side * 8, grab) };
      };
      items.push(<PlayerHands key="hands" left={pose(-1)} right={pose(1)} drop={tween(f, CALL.move + 6, CALL.move + 30, EASE.in)} />);
    }

    if (f >= SWEEP.go) {
      SCATTER.forEach((s, i) => {
        const t0 = SWEEP.go + 6 + s.delay;
        if (f < t0) return;
        const k = tween(f, t0, t0 + 30, EASE.in);
        const tw = TOWERS[s.tower]!;
        items.push(
          <Place key={`sc${i}`} x={POT.x + tw.dx + s.sx * Math.min(1, k * 2)} y={POT.y + tw.dy + s.sy * Math.min(1, k * 1.5) - 2200 * k * k} rot={s.rot + s.spin * k} z={1.6}>
            <FlatChip look={s.look} d={200} />
          </Place>,
        );
      });
    }

    BOARD_X.forEach((bx, i) => {
      const t0 = dealAt(i);
      if (f < t0) return;
      const u = tween(f, t0, t0 + 12, EASE.out);
      const flip = tween(f, flipAt(i), flipAt(i) + 12, EASE.inOut);
      const lift = Math.sin(flip * Math.PI) * 0.6;
      items.push(
        <Place key={`board${i}`} x={lerp(0, bx, u)} y={lerp(-2500, BOARD_Y, u)} rot={lerp(20, 0, u)} z={2}>
          <PlayingCard f={f} w={BC.w} h={BC.h} flip={flip} lift={lift} face={i === 4 ? <SpamFace w={BC.w} h={BC.h} heat={f >= LOSE.face ? 0.6 + 0.3 * Math.sin(f * 0.15) : 0} /> : boardFace(i)} />
        </Place>,
      );
    });

    const dealIdx = [0, 1, 2, 3, 4].filter((i) => f >= dealAt(i) - 8).pop();
    if (dealIdx !== undefined && f < LOSE.cut) {
      const t0 = dealAt(dealIdx);
      const into = tween(f, t0 - 8, t0 + 12, EASE.out);
      const away = tween(f, t0 + 14, t0 + 30, EASE.in);
      const bx = BOARD_X[dealIdx]!;
      if (away < 1) items.push(<HandAt key="dealHand" x={lerp(0, bx, into) + 40} y={lerp(-2800, BOARD_Y - BC.h / 2 + 60, into) - 1400 * away} rot={180} cuff={T.red} z={4} />);
    }

    if (f >= CALL.move - 30 && f < LOSE.cut + 4) {
      const p = tween(f, CALL.push, CALL.slam, EASE.inOut);
      const fy = lerp(FILTER_Y.from, FILTER_Y.to, p);
      const handsIn = tween(f, CALL.move - 20, CALL.push, EASE.out);
      const handsOut = tween(f, CALL.slam + 8, CALL.slam + 30, EASE.in);
      [-1, 1].forEach((side) => {
        items.push(
          <Stand key={`red${side}`} x={side * 330} y={fy + TD / 2} tilt={tilt}>
            <ChipStack n={15} d={TD} tilt={tilt} seed={40 + side} look={CHIP.filter} top={{ icon: "lens" }} />
          </Stand>,
        );
        if (handsOut < 1) items.push(<HandAt key={`fh${side}`} x={side * 330} y={fy - TD / 2 - 60 - 1600 * (1 - handsIn) - 1600 * handsOut} rot={180 + side * -6} cuff={T.red} mirror={side > 0} z={3} />);
      });
      items.push(
        <Stand key="filterPlaque" x={0} y={fy + 300} tilt={tilt}>
          <Plaque text="Spam filter" metal="red" w={520} size={68} />
        </Stand>,
      );
    }

    if (f >= SWEEP.cut && f < INVOICE.cut) {
      const into = tween(f, SWEEP.cut - 2, SWEEP.go + 2, EASE.out);
      const pull = tween(f, SWEEP.go + 2, SWEEP.out + 4, EASE.inOut);
      [-1, 1].forEach((side) => {
        items.push(<HandAt key={`sh${side}`} x={POT.x + side * (500 - 100 * pull)} y={lerp(-2600, POT.y - 60, into) - 2600 * pull} rot={180 + side * 14} cuff={T.red} mirror={side > 0} z={5} />);
      });
      if (f >= SWEEP.go + 6) {
        const k = tween(f, SWEEP.go + 6, SWEEP.out + 30, EASE.inOut);
        items.push(
          <Place key="invFall" x={lerp(POT.x - 160, -230, k)} y={lerp(POT.y + 80, -330, k)} rot={lerp(0, -40, k)} z={1.8}>
            <FlatChip look={CHIP.invoice} d={300} label="Invoice" />
          </Place>,
        );
      }
    }

    if (f >= INVOICE.cut) {
      const p = invoicePos(f);
      const red = tween(f, INVOICE.slide + 10, INVOICE.slide + 20);
      items.push(
        <Place key="inv" x={p.x} y={p.y} z={1.8}>
          <FlatChip look={CHIP.invoice} d={320} label="Invoice" red={red} rot={-40 - 50 * tween(f, INVOICE.slide + 6, INVOICE.stop + 30, EASE.in)} />
        </Place>,
        <Place key="invB" x={190} y={-150} rot={30} z={1.6}>
          <FlatChip look={CHIP.main} d={220} red={tween(f, INVOICE.slide + 14, INVOICE.slide + 24)} />
        </Place>,
        <Place key="invC" x={-560} y={-560} rot={-70} z={1.6}>
          <FlatChip look={CHIP.main} d={220} red={tween(f, INVOICE.slide + 18, INVOICE.slide + 28)} />
        </Place>,
        <Place key="invD" x={260} y={-720} rot={10} z={1.6}>
          <FlatChip look={CHIP.filter} d={220} />
        </Place>,
      );
      const into = tween(f, INVOICE.cut, INVOICE.slide + 6, EASE.out);
      items.push(<HandAt key="invHand" x={p.x + 30} y={lerp(-1800, p.y - 150, into)} rot={186} cuff={T.red} z={5} />);
    }
  } else if (f < DEAL.cut) {
    items.push(
      <Rail key="rail2" x={X2 - 3000} y={1320} w={7000} cups={[X2 - 900, X2 + 2300]} />,
      <BetLine key="line2" x={X2 - 1600} y={-1500} w={3200} bow={200} />,
    );
    const take = [0, 1, 2].map((r) => (f >= STACKS.land[r]! - 12 ? 7 : 0));
    items.push(
      <Place key="rack" x={X2} y={RACK_Y} z={1}>
        <Rack looks={[CHIP.try, CHIP.get, CHIP.email, CHIP.try, CHIP.get, CHIP.email, CHIP.try]} rows={7} w={1180} take={[...take, 0, 0, 0, 0]} />
      </Place>,
    );
    const kinds = ["try", "get", "email"] as const;
    kinds.forEach((k, i) => {
      const y = ROWS[i]!;
      const t0 = STACKS.land[i]!;
      if (f >= t0 - 12) {
        const u = tween(f, t0 - 12, t0, EASE.in);
        const drop = (1 - u) * 320;
        items.push(
          <Stand key={`s${k}`} x={X2 - 450} y={y + 130} tilt={tilt}>
            <div style={{ transform: `translateY(${-drop}px)`, opacity: Math.min(1, u * 3) }}>
              <ChipStack n={7} d={260} tilt={tilt} seed={60 + i} look={CHIP[k]} top={{ icon: "mail", glow: f >= STACKS.cold ? Math.max(0, Math.sin(tween(f, STACKS.cold + i * 4, STACKS.cold + i * 4 + 40, LIN) * Math.PI)) : 0 }} />
            </div>
          </Stand>,
        );
      }
      const pt = STACKS.plaques[i]!;
      if (f >= t0 - 2) {
        const p = snap(f, t0 - 2);
        const name = tween(f, pt, pt + 8);
        items.push(
          <Stand key={`p${k}`} x={X2 + 10} y={y + 120} tilt={tilt} s={0.7 + 0.3 * p}>
            <Plaque text={DOMAIN[k]} textOn={name} sub="cold email only" subOn={tween(f, STACKS.cold + i * 4, STACKS.cold + i * 4 + 12)} look={CHIP[k]} w={580} size={60} glow={f >= pt && f < pt + 24 ? Math.sin(((f - pt) / 24) * Math.PI) : 0} />
          </Stand>,
        );
      }
      const fills = [BETS.first[i]!, BETS.day[1]! + i * 3, BETS.day[2]! + i * 3].map((t) => tween(f, t, t + 12, EASE.out));
      items.push(
        <Place key={`slots${k}`} x={X2 + 465} y={y + 20} z={1}>
          <DaySlotsSlide look={CHIP[k]} fill={fills} lock={f >= BETS.day[2]! + 10 ? Math.sin(tween(f, BETS.day[2]! + 10, BETS.day[2]! + 40, LIN) * Math.PI) : 0} />
        </Place>,
      );
    });
    items.push(<MainStack key="main2" x={RAIL2.x} y={RAIL2.y} tilt={tilt} seed={2} f={f} glow={f >= RAIL.never ? 0.35 + 0.25 * Math.sin(f * 0.1) : 0} badge={f >= RAIL.safe ? snap(f, RAIL.safe) : 0} />);
    items.push(
      <Place key="hole2a" x={RAIL2.x + 640} y={RAIL2.y + 380} rot={-12}>
        <PlayingCard w={BC.w} h={BC.h} flip={0} f={f} />
      </Place>,
      <Stand key="dealer2" x={RAIL2.x - 680} y={RAIL2.y + 300} tilt={tilt}>
        <Puck text="DEALER" tilt={tilt} d={300} />
      </Stand>,
      <PlayerHands key="hands2" left={{ x: RAIL2.x - 360, y: 1200, rot: 10 }} right={{ x: RAIL2.x + 360, y: 1200, rot: -10 }} />,
    );
  } else if (f < OFFER.cut) {
    const pushK = tween(f, REPLY.push, REPLY.pot + 10, EASE.inOut);
    const dy = 150 * pushK;
    items.push(
      <Rail key="rail3" x={X3 - 3000} y={800} w={7000} cups={[X3 - 800, X3 + 900]} />,
      <PrintRing key="pot3" x={X3} y={-380} rx={900} ry={560} />,
      <BetLine key="line3" x={X3 - 1600} y={420} w={3200} bow={200} />,
    );
    POT3.forEach((p, i) => {
      items.push(
        <Stand key={`pot${i}`} x={p.x} y={p.y + dy + 140} tilt={tilt}>
          <ChipStack n={p.n} d={280} tilt={tilt} seed={80 + i} look={p.look} top={{ icon: "mail" }} />
        </Stand>,
      );
    });
    const slideIn = tween(f, DEAL.cut - 20, DEAL.slide + 10, EASE.out);
    const flip = tween(f, REPLY.flip, REPLY.flip + 14, EASE.inOut);
    const lift = Math.sin(flip * Math.PI) * 0.7;
    items.push(
      <Place key="reply" x={REPLY_AT.x} y={lerp(-700, REPLY_AT.y, slideIn) + dy} rot={lerp(-8, -2, slideIn)} z={3}>
        <PlayingCard f={f} w={560} h={790} flip={flip} lift={lift} face={<ReplyFace w={560} h={790} from="Priya Nair" text={["Love this.", "Send a time?"]} glow={f >= REPLY.face ? 0.5 + 0.2 * Math.sin(f * 0.12) : 0} />} />
      </Place>,
    );
    const handOut = tween(f, DEAL.slide + 14, DEAL.slide + 34, EASE.in);
    if (handOut < 1) items.push(<HandAt key="dh3" x={REPLY_AT.x + 40} y={lerp(-700, REPLY_AT.y, slideIn) - 395 + 40 - 1600 * handOut} rot={182} cuff={T.red} z={5} />);
    if (f >= REPLY.push - 16 && f < BRAND.cut + 30) {
      const into = tween(f, REPLY.push - 16, REPLY.push, EASE.out);
      const out = tween(f, REPLY.pot + 14, REPLY.pot + 34, EASE.in);
      [-1, 1].forEach((side) => {
        items.push(<HandAt key={`ph${side}`} x={X3 + side * 560} y={-1000 + dy - 1600 * (1 - into) - 1600 * out} rot={180 + side * 10} cuff={T.red} mirror={side > 0} z={5} />);
      });
    }
    items.push(
      <Stand key="dealer3" x={X3 - 680} y={560} tilt={tilt}>
        <Puck text="DEALER" tilt={tilt} d={300} />
      </Stand>,
      <PlayerHands key="hands3" left={{ x: X3 - 260, y: 570, rot: 10 - 4 * pushK }} right={{ x: X3 + 260, y: 570, rot: -10 + 4 * pushK }} />,
      <Stand key="mine1" x={X3 + 640} y={300} tilt={tilt}>
        <ChipStack n={7} d={260} tilt={tilt} seed={86} look={CHIP.try} top={{ icon: "mail" }} />
      </Stand>,
      <Stand key="mine2" x={X3 + 1960} y={260} tilt={tilt}>
        <ChipStack n={8} d={260} tilt={tilt} seed={87} look={CHIP.get} top={{ icon: "mail" }} />
      </Stand>,
      ...[
        { x: 880, y: 640, r: 20, look: CHIP.try },
        { x: 1110, y: 690, r: -40, look: CHIP.email },
        { x: 1350, y: 650, r: 70, look: CHIP.get },
        { x: 1590, y: 700, r: 10, look: CHIP.try },
        { x: 1800, y: 640, r: -20, look: CHIP.email },
      ].map((c, i) => (
        <Place key={`win${i}`} x={X3 + c.x} y={c.y} rot={c.r} z={1.4}>
          <FlatChip look={c.look} d={220} />
        </Place>
      )),
    );
    if (f >= BRAND.cut - 4) {
      const p = settle(f, BRAND.cut + 2);
      items.push(
        <Place key="table" x={X3 + 1300 + 900 * (1 - p)} y={-40} rot={1.5 + 6 * (1 - p)} z={4}>
          <TableCard rows={BRAND.rows.map((r) => tween(f, r, r + 8))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} safe={tween(f, BRAND.safe, BRAND.safe + 8)} />
        </Place>,
      );
    }
  } else {
    items.push(
      <Rail key="rail4" x={X4 - 3000} y={640} w={7000} cups={[X4 - 860, X4 + 900]} />,
      <PlayerHands key="hands4" left={{ x: X4 - 420, y: 580, rot: 12 }} right={{ x: X4 + 420, y: 580, rot: -12 }} />,
      <Place key="print" x={X4} y={-150} z={0.4}>
        <OfferPrint f={f} />
      </Place>,
      <Place key="replyO" x={X4 - 500} y={-930} rot={-14} z={2}>
        <PlayingCard f={f} w={460} h={650} face={<ReplyFace w={460} h={650} from="Priya Nair" text={["Love this.", "Send a time?"]} glow={0.3} />} />
      </Place>,
      <Stand key="oA" x={X4 + 330} y={-780} tilt={tilt}>
        <ChipStack n={9} d={260} tilt={tilt} seed={91} look={CHIP.try} top={{ icon: "mail" }} />
      </Stand>,
      <Stand key="oB" x={X4 + 600} y={-700} tilt={tilt}>
        <ChipStack n={7} d={260} tilt={tilt} seed={92} look={CHIP.get} top={{ icon: "mail" }} />
      </Stand>,
      <Stand key="oC" x={X4 + 560} y={-1040} tilt={tilt}>
        <ChipStack n={8} d={260} tilt={tilt} seed={93} look={CHIP.email} top={{ icon: "mail" }} />
      </Stand>,
      <Place key="oD" x={X4 - 470} y={390} rot={20} z={1.4}>
        <FlatChip look={CHIP.try} d={230} />
      </Place>,
      <Place key="oE" x={X4 + 480} y={400} rot={-30 + f * 0.4} z={1.4}>
        <FlatChip look={CHIP.email} d={230} />
      </Place>,
    );
  }

  const light = { x: cam.x - 300, y: cam.y - 500, r: 1700 + 700 / cam.zoom };
  const redGlow = f >= LOSE.face && f < PROS.cut ? 0.32 * tween(f, LOSE.face, LOSE.face + 10) * (0.9 + 0.1 * Math.sin(f * 0.2)) : 0;
  const hideCaptions = f >= OFFER.cut;

  return (
    <AbsoluteFill style={{ background: T.room }}>
      <World cam={cam} shake={shake(f)}>
        <Felt />
        <LampPool x={light.x} y={light.y} r={light.r} />
        {items}
      </World>
      <LampLight red={redGlow} />
      <Vignette strength={0.45} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /> : null}
      {hideCaptions ? null : <TableCaptions f={f} lines={CAPTIONS} />}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};

const DaySlotsSlide: React.FC<{ look: ChipLook; fill: number[]; lock: number }> = ({ look, fill, lock }) => (
  <div style={{ position: "relative", filter: lock > 0 ? `drop-shadow(0 0 ${30 * lock}px rgba(255,226,150,${0.8 * lock}))` : undefined }}>
    <DaySlots look={look} fill={fill} w={380} />
  </div>
);

const OfferPrint: React.FC<{ f: number }> = ({ f }) => {
  const free = settle(f, OFFER.cut - 8);
  const url = settle(f, OFFER.url);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.payEnd, LIN);
  const W = 1020;
  const H = 1020;
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <svg width={W} height={H} viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <ellipse rx={W / 2 - 10} ry={H / 2 - 10} fill="none" stroke={T.printSolid} strokeWidth={10} opacity={0.8} />
        <ellipse rx={W / 2 - 40} ry={H / 2 - 40} fill="none" stroke={T.printSolid} strokeWidth={4} strokeDasharray="26 18" opacity={0.6} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 140, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 170, letterSpacing: "-0.05em", color: "#FFF7E4", lineHeight: 1, transform: `translateY(${(1 - free) * 40}px)`, opacity: Math.min(1, free * 1.5), textShadow: "0 4px 0 rgba(0,0,0,0.25)" }}>Start free</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 128, letterSpacing: "-0.05em", color: T.printSolid, lineHeight: 1, transform: `translateY(${(1 - url) * 40}px)`, opacity: Math.min(1, url * 1.5), textShadow: "0 4px 0 rgba(0,0,0,0.25)" }}>mailinfra.co</div>
      <div style={{ position: "absolute", left: (W - 640) / 2, top: 500, width: 640 * under, height: 12, borderRadius: 6, background: T.printSolid }} />
      {["You only pay", "once it's working."].map((line, i) => {
        const k = Math.min(1, Math.max(0, pay * 2 - i));
        return (
          <div key={line} style={{ position: "absolute", left: 0, right: 0, top: 570 + i * 112, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 108, color: "#FFF7E4", lineHeight: 1.04, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>{line}</div>
          </div>
        );
      })}
    </div>
  );
};

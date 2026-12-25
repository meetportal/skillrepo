import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, Grain, settle, tween, Vignette, Wordmark } from "../kits/premium";
import {
  Backdrop,
  Ball,
  BallLabel,
  type CamKey,
  clamp01,
  Cup,
  Cushion,
  DOMAIN,
  Dome,
  ENAMEL,
  FeltCaptions,
  FeltFolds,
  FeltSpot,
  GoldLetters,
  GoldRule,
  Hand,
  itemPos,
  lerp,
  MailinfraPlate,
  type Pose,
  Preload,
  ReplyCard,
  rig,
  shakeAt,
  Shelf,
  Spill,
  shuffleState,
  type Slot,
  SpamTin,
  SpotHaze,
  Table,
  TableRipple,
  World,
  X0,
  XW,
} from "../kits/street-shell-pro";
import { CAPTIONS, DURATION, END, FAST, HOOK, PLAY, REPLY, SAFE, SHUFFLE, SLOW, SPAM, TRICK } from "./timing";

type Pt = { x: number; y: number };

const SLOTS: Slot[] = [
  { x: 188, y: 1080 },
  { x: 540, y: 1080 },
  { x: 892, y: 1080 },
];
const MAIN = 1;
const TIN = { x: 800, y: 1398 };
const SHELF_Y = -300;
const ON_CUSHION = -335;
const LIFT_UP = 330;

const CAM: CamKey[] = [
  { at: 0, s: 1.2, x: 540, y: 905, dur: 0 },
  { at: HOOK.lift, s: 1.23, y: 902, dur: 40 },
  { at: HOOK.down - 2, s: 1.06, x: 540, y: 975, dur: 34 },
  { at: FAST.f1, s: 1.09, y: 965, dur: 60 },
  { at: FAST.stop, s: 1.13, y: 950, dur: 50 },
  { at: SPAM.cut, s: 1.55, x: 800, y: 1440, dur: 0 },
  { at: SPAM.cut + 1, s: 1.62, dur: 70, ease: EASE.out },
  { at: TRICK.cut, s: 1.06, x: 540, y: 970, dur: 0 },
  { at: TRICK.glint - 6, s: 1.14, y: 950, dur: 45 },
  { at: SAFE.carry + 2, s: 1.7, y: -390, dur: 56 },
  { at: PLAY.cut, s: 1.08, x: 540, y: 975, dur: 0 },
  { at: PLAY.warm[0], s: 1.11, y: 965, dur: 80 },
  { at: END.front, s: 1.0, y: 960, dur: 40 },
  { at: END.cta, s: 1.0, dur: 0 },
  { at: END.cta + 2, s: 1.03, y: 950, dur: DURATION - END.cta },
];

const HITS = [
  { at: HOOK.drop + 6, amp: 4 },
  ...SHUFFLE.filter((s) => s.at >= FAST.f2).map((s) => ({ at: s.at, amp: 3, len: 8 })),
  { at: SPAM.cut, amp: 7, len: 16 },
  { at: SAFE.domeLand, amp: 4 },
];

const grip = (p: { x: number; y: number; s?: number }, lift = 0): Pt => ({ x: p.x, y: p.y - lift - 300 * (p.s ?? 1) });

const hookLift = (f: number) => {
  if (f < HOOK.drop) return 80;
  if (f < HOOK.lift) return 80 * (1 - tween(f, HOOK.drop, HOOK.drop + 7, EASE.in));
  if (f < HOOK.down) return LIFT_UP * tween(f, HOOK.lift, HOOK.lift + 14);
  return LIFT_UP * (1 - tween(f, HOOK.down, HOOK.down + 8, EASE.in));
};
const spamLiftAt = SPAM.lift - 4;
const act1Lift = (f: number, item: number) => {
  if (item !== MAIN) return 0;
  if (f < spamLiftAt) return hookLift(f);
  return 300 * tween(f, spamLiftAt, spamLiftAt + 10);
};
const hookTilt = (f: number) => (f < HOOK.drop ? -7 : f < HOOK.lift ? -7 * (1 - tween(f, HOOK.drop, HOOK.drop + 7)) : f < HOOK.down ? -4 * tween(f, HOOK.lift, HOOK.lift + 14) : 0);

const act1Pos = (f: number, item: number) => itemPos(f, item, SHUFFLE, SLOTS, 74);
const act1Grip = (f: number, item: number) => grip(act1Pos(f, item), act1Lift(f, item));

const shuffleHand = (f: number, side: 1 | -1): Pt => {
  let i = -1;
  for (let k = 0; k < SHUFFLE.length; k++) if (SHUFFLE[k]!.at - 5 <= f) i = k;
  const pick = (k: number) => {
    const sw = SHUFFLE[k]!;
    const order = shuffleState(sw.at, SHUFFLE, 3);
    return order[side < 0 ? Math.min(sw.a, sw.b) : Math.max(sw.a, sw.b)]!;
  };
  const initial = side < 0 ? 0 : MAIN;
  if (i < 0) return act1Grip(f, initial);
  const prev = i === 0 ? initial : pick(i - 1);
  const cur = pick(i);
  const p = EASE.inOut(clamp01((f - (SHUFFLE[i]!.at - 5)) / 5));
  const a = act1Grip(f, prev);
  const b = act1Grip(f, cur);
  return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) };
};

const propL = (f: number) => {
  const e = tween(f, TRICK.out, TRICK.out + 22, EASE.in);
  return { x: SLOTS[0]!.x - e * 760, y: SLOTS[0]!.y, s: 1, lift: 300 * tween(f, TRICK.liftL, TRICK.liftL + 12) + e * 60, flip: tween(f, TRICK.flipL, TRICK.flipL + 14, EASE.inOut), tilt: -26 * e };
};
const propR = (f: number) => {
  const e = tween(f, TRICK.out, TRICK.out + 22, EASE.in);
  return { x: SLOTS[2]!.x + e * 760, y: SLOTS[2]!.y, s: 1, lift: 300 * tween(f, TRICK.liftR, TRICK.liftR + 12) + e * 60, flip: tween(f, TRICK.flipR, TRICK.flipR + 14, EASE.inOut), tilt: 26 * e };
};
const mainCarry = (f: number) => {
  const up = tween(f, SAFE.lift, SAFE.carry);
  const move = tween(f, SAFE.carry, SAFE.land, EASE.inOut);
  const down = tween(f, SAFE.land, SAFE.lower, EASE.out);
  return { x: SLOTS[1]!.x, y: lerp(SLOTS[1]!.y, ON_CUSHION, move), s: 1, lift: 160 * up * (1 - down) };
};

const slideIn = (f: number, i: number) => 1 - settle(f, PLAY.slides[i]!);
const forward = (f: number) => tween(f, END.front, END.front + 26, EASE.inOut);
const act3Pos = (f: number, item: number) => {
  const p = itemPos(f, item, SLOW, SLOTS, 60);
  const fw = forward(f);
  return { x: p.x + slideIn(f, item) * 1050, y: lerp(p.y, 1450, fw), s: p.s * (1 + 0.06 * fw), depth: p.depth };
};
const act3Lift = (f: number, item: number) => {
  if (item === 0) return 380 * (tween(f, REPLY.lift1, REPLY.lift1 + 14) - tween(f, REPLY.down1, REPLY.down1 + 10, EASE.inOut));
  if (item === 1) return 380 * (tween(f, REPLY.lift2, REPLY.lift2 + 14) - tween(f, REPLY.down2, REPLY.down2 + 10, EASE.inOut));
  return 0;
};
const act3Grip = (f: number, item: number) => grip(act3Pos(f, item), act3Lift(f, item));

type HKey = { at: number; to: (f: number) => Pt; pose?: Pose; blend?: number };

const follow = (f: number, list: HKey[]) => {
  let i = 0;
  for (let k = 0; k < list.length; k++) if (list[k]!.at <= f) i = k;
  const cur = list[i]!;
  const prev = list[Math.max(0, i - 1)]!;
  const p = i === 0 || cur.blend === 0 ? 1 : EASE.inOut(clamp01((f - cur.at) / Math.max(1, cur.blend ?? 8)));
  const a = prev.to(f);
  const b = cur.to(f);
  const po = (k: HKey) => ((k.pose ?? "grip") === "open" ? 1 : 0);
  return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), open: lerp(po(prev), po(cur), p) };
};

const at = (x: number, y: number) => () => ({ x, y });

const PRESENT_L = at(250, 470);
const PRESENT_R = at(830, 470);

const LEFT: HKey[] = [
  { at: 0, to: (f) => act1Grip(f, 0) },
  { at: SHUFFLE[0]!.at - 6, to: (f) => shuffleHand(f, -1), blend: 1 },
  { at: TRICK.cut, to: (f) => grip(propL(f), propL(f).lift), blend: 0 },
  { at: TRICK.out + 23, to: at(-700, 500), blend: 1 },
  { at: PLAY.cut, to: PRESENT_L, pose: "open", blend: 0 },
  { at: PLAY.swap - 26, to: (f) => act3Grip(f, 0), blend: 16 },
  { at: REPLY.regrip, to: (f) => act3Grip(f, 1), blend: 9 },
  { at: END.front - 2, to: at(392, 300), pose: "open", blend: 16 },
  { at: END.cta, to: at(150, 262), pose: "open", blend: 18 },
];

const RIGHT: HKey[] = [
  { at: 0, to: (f) => act1Grip(f, MAIN) },
  { at: SHUFFLE[0]!.at - 6, to: (f) => shuffleHand(f, 1), blend: 1 },
  { at: TRICK.cut, to: (f) => grip(propR(f), propR(f).lift), blend: 0 },
  { at: SAFE.grip, to: (f) => grip(mainCarry(f), mainCarry(f).lift), blend: 14 },
  { at: SAFE.release, to: at(1500, -760), blend: 20 },
  { at: PLAY.cut, to: (f) => act3Grip(f, 0), blend: 0 },
  { at: Math.max(PLAY.slides[1], PLAY.cut + 1), to: (f) => act3Grip(f, 1), blend: 7 },
  { at: PLAY.slides[2], to: (f) => act3Grip(f, 2), blend: 7 },
  { at: PLAY.slides[2] + 30, to: PRESENT_R, pose: "open", blend: 14 },
  { at: PLAY.swap - 24, to: (f) => act3Grip(f, 1), blend: 16 },
  { at: REPLY.regrip, to: (f) => act3Grip(f, 0), blend: 9 },
  { at: END.front - 2, to: at(688, 300), pose: "open", blend: 16 },
  { at: END.cta, to: at(930, 262), pose: "open", blend: 18 },
];

const CARD_TEXT = [
  { name: "Leah Morgan", initials: "LM", text: "This is timely. Free for a call?", tone: "#14877F" },
  { name: "Victor Lin", initials: "VL", text: "Love it. Send me the details.", tone: "#C27612" },
];

const cardState = (f: number, i: 0 | 1) => {
  const lift = i === 0 ? REPLY.lift1 : REPLY.lift2;
  const rise = i === 0 ? REPLY.card1 : REPLY.card2;
  const down = i === 0 ? REPLY.down1 : REPLY.down2;
  if (f < lift + 3) return null;
  const cup = act3Pos(f, i);
  const out = i === 0 ? down : END.front;
  if (f > out + 16) return null;
  const under = { x: cup.x, y: cup.y - 50, s: 0.4 };
  const hero = { x: 540, y: 868, s: 1.1 };
  const gone = { x: i === 0 ? -520 : 1600, y: 820, s: 1.1 };
  const r = settle(f, rise);
  const d = tween(f, out, out + 16, EASE.in);
  const mix = (a: typeof hero, b: typeof hero, t: number) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) });
  let p = f < rise ? under : mix(under, hero, r);
  if (f >= out) p = mix(hero, gone, d);
  const glow = f < rise ? 0.7 + 0.3 * Math.sin(f * 0.4) : 1;
  return { ...p, glow, appear: tween(f, lift + 3, lift + 7) };
};

export const FollowTheCup: React.FC = () => {
  const f = useCurrentFrame();
  const cam = rig(f, CAM);
  const shake = shakeAt(f, HITS);
  const inAct1 = f < TRICK.cut;
  const inAct2 = f >= TRICK.cut && f < PLAY.cut;
  const inAct3 = f >= PLAY.cut;

  const seeWall = cam.y - 960 / cam.s < 40;
  const onStage = (p: Pt) => p.x > -420 && p.x < 1500;
  const L = follow(f, LEFT);
  const R = follow(f, RIGHT);

  const fastAmp = f >= FAST.f1 && f < FAST.stop + 10 ? 0.5 * tween(f, FAST.f1, FAST.f1 + 10) + 0.5 * tween(f, FAST.f2, FAST.f2 + 8) - tween(f, FAST.stop, FAST.stop + 10) : 0;

  const tinOpen = tween(f, SPAM.open, SPAM.open + 10) - tween(f, SPAM.close, SPAM.close + 9, EASE.in);
  const tinDim = tween(f, SPAM.sorry, SPAM.sorry + 14);

  const act1Cups = [0, 1, 2]
    .map((item) => {
      const p = act1Pos(f, item);
      const q = act1Pos(f - 1, item);
      return { item, p, vx: f >= SHUFFLE[0]!.at ? p.x - q.x : 0 };
    })
    .sort((a, b) => a.p.y - b.p.y);

  const act3Cups = [0, 1, 2]
    .map((item) => {
      const p = act3Pos(f, item);
      const q = act3Pos(f - 1, item);
      return { item, p, vx: p.x - q.x };
    })
    .sort((a, b) => a.p.y - b.p.y);

  const warmOf = (i: number) => {
    const on = tween(f, PLAY.warm[i]!, PLAY.warm[i]! + 18);
    return on * (1 - 0.38 * tween(f, PLAY.glow + 12, PLAY.glow + 42)) + on * 0.06 * Math.sin(f * 0.15 + i * 2);
  };
  const act3Text = [DOMAIN.try, DOMAIN.get, DOMAIN.email];
  const act3Enamel = [ENAMEL.try, ENAMEL.get, ENAMEL.email];

  const dome = tween(f, SAFE.dome, SAFE.domeLand, EASE.in);
  const mc = mainCarry(f);
  const cards = inAct3 ? ([0, 1] as const).map((i) => ({ i, st: cardState(f, i) })) : [];

  return (
    <AbsoluteFill style={{ background: "#130D09" }}>
      <Preload />
      <World cam={cam} shake={shake}>
        {seeWall ? (
          <>
            <Backdrop f={f} />
            <Shelf y={SHELF_Y} plaque={tween(f, SAFE.plaque, SAFE.plaque + 12)} />
            <Cushion y={SHELF_Y - 12} />
          </>
        ) : (
          <div style={{ position: "absolute", left: X0, top: -80, width: XW, height: 150, background: "linear-gradient(180deg, #3A1A10 0%, #2A120B 100%)" }} />
        )}
        <Table f={f} decor={f < END.front}>
          {!inAct3 ? SLOTS.map((s, i) => <FeltSpot key={i} x={s.x} y={s.y} />) : null}
          {inAct1 ? <TableRipple y={SLOTS[0]!.y} amp={fastAmp} f={f} /> : null}
          {inAct1 ? <FeltFolds items={act1Cups.map((c) => ({ x: c.p.x, y: c.p.y, vx: c.vx }))} /> : null}
          {!inAct3 ? <SpamTin x={TIN.x} y={TIN.y} open={tinOpen} dim={tinDim} ball={f >= SPAM.cut ? 1 : 0} /> : null}
          {inAct1 && f < SHUFFLE[0]!.at ? <Ball x={SLOTS[1]!.x} y={SLOTS[1]!.y} /> : null}
          {inAct1
            ? act1Cups.map(({ item, p, vx }) => (
                <Cup
                  key={item}
                  x={p.x}
                  y={p.y}
                  s={p.s}
                  vx={vx}
                  lift={act1Lift(f, item)}
                  tilt={item === MAIN ? hookTilt(f) : 0}
                  text={item === MAIN ? DOMAIN.main : undefined}
                  enamel={item === MAIN ? ENAMEL.main : undefined}
                />
              ))
            : null}
          {inAct1 && f < HOOK.lift + 4 ? <Spill x={SLOTS[1]!.x + 20} y={SLOTS[1]!.y} a={Math.min(1, hookLift(f) / 80) * (0.85 + 0.15 * Math.sin(f * 0.5))} /> : null}
          {inAct1 ? <BallLabel f={f} at={HOOK.label} x={SLOTS[1]!.x} y={1094} outAt={HOOK.down - 6} /> : null}
          {inAct2 ? (
            <>
              <Cup x={propL(f).x} y={propL(f).y} lift={propL(f).lift} flip={propL(f).flip} tilt={propL(f).tilt} />
              <Cup x={propR(f).x} y={propR(f).y} lift={propR(f).lift} flip={propR(f).flip} tilt={propR(f).tilt} />
              <Cup x={mc.x} y={mc.y} lift={mc.lift} text={DOMAIN.main} enamel={ENAMEL.main} glint={(f - TRICK.glint) / 26} drop={f >= SAFE.carry && f < SAFE.land ? 1 : 0} />
            </>
          ) : null}
          {inAct3
            ? act3Cups.map(({ item, p, vx }) => (
                <Cup key={item} x={p.x} y={p.y} s={p.s} vx={0 * vx} lift={act3Lift(f, item)} text={act3Text[item]} enamel={act3Enamel[item]} warm={warmOf(item)} />
              ))
            : null}
          {inAct3 ? (
            <>
              <div style={{ position: "absolute", left: 90, top: 470, width: 900 }}>
                <MailinfraPlate f={f} at={END.plate} outAt={END.cta - 4} rows={["Sending domains ready", "Slow, steady warm-up", "Main domain kept safe"]} />
              </div>
              <GoldLetters f={f} at={END.cta} text="Start free" x={540} y={438} size={178} dur={16} />
              <GoldLetters f={f} at={END.url} text="mailinfra.co" x={540} y={650} size={150} dur={20} />
              <GoldRule f={f} at={END.url + 14} x={540} y={820} w={780} />
              <GoldLetters f={f} at={END.pay} text="Pay once it works." x={540} y={862} size={128} serif dur={18} />
            </>
          ) : null}
        </Table>
        {f >= SAFE.carry - 20 && f < PLAY.cut ? <Dome y={SHELF_Y + 10} drop={dome} glint={(f - SAFE.domeLand) / 30} /> : null}
        {onStage(R) ? <Hand x={R.x} y={R.y} side={1} pose={R.open > 0.5 ? "open" : "grip"} open={R.open} /> : null}
        {onStage(L) ? <Hand x={L.x} y={L.y} side={-1} pose={L.open > 0.5 ? "open" : "grip"} open={L.open} /> : null}
        {cards.map(({ i, st }) =>
          st ? (
            <div key={i} style={{ position: "absolute", left: st.x, top: st.y, width: 0, height: 0 }}>
              <div style={{ position: "absolute", left: -340, top: -135, transform: `scale(${st.s})`, transformOrigin: "340px 135px", opacity: st.appear }}>
                <ReplyCard {...CARD_TEXT[i]!} glow={st.glow} />
              </div>
            </div>
          ) : null,
        )}
      </World>
      <SpotHaze f={f} strength={f >= SPAM.cut && f < TRICK.cut ? 0.6 : 1} />
      <FeltCaptions f={f} lines={CAPTIONS} />
      <Wordmark f={f} at={END.brand} x={435} y={140} width={210} variant="white" />
      <Vignette strength={0.3} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

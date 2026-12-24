import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  AmbientSmoke,
  Banner,
  type Cam,
  CARD,
  CardFace,
  CaseLid,
  Candle,
  Crystal,
  CrystalBall,
  DOMAIN,
  Envelope,
  focus,
  Hand,
  HermitArt,
  IncenseBowl,
  type Kind,
  Lantern,
  Letter,
  LightPool,
  NameTag,
  Petals,
  Place,
  ReadingCaptions,
  ReadingSlip,
  ReplyCard,
  rig,
  StarArt,
  T,
  TarotCard,
  TowerArt,
  Velvet,
  World,
} from "../kits/tarot-pro";
import { EASE, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CAPTIONS, FUTURE, HOOK, INVOICE, LANTERNS, OFFER, PAST, PRESENT, REPLY, SAFE, STAR, TOWER } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const PX = { past: -1050, present: 0, future: 1050 };
const CY = CARD.h / 2;
const LETTER = { x: 80, y: 1900 };
const DECK = { x: 300, y: 1330 };
const SLIP = { x: 2250, y: 760 };
const ROWS = [1800, 2100, 2400];
const LANTERN_X = 760;
const TAG_X = 1215;
const KINDS: Kind[] = ["try", "get", "email"];

const WIDE = focus(0, 0, 0.38, 300);
const HOOK_CAM = focus(80, 1880, 1.0, 700);

const camera = (f: number): Cam => {
  if (f < FUTURE.cut)
    return rig(f, HOOK_CAM, [
      { at: 0, dur: HOOK.pull, ease: LIN, cam: { zoom: 1.04 } },
      { at: HOOK.pull, dur: 44, cam: WIDE },
      { at: HOOK.pull + 44, dur: PAST.move - HOOK.pull - 44, ease: LIN, cam: { zoom: 0.39 } },
      { at: PAST.move, dur: 42, cam: focus(PX.past, 0, 1.0, 270) },
      { at: PAST.move + 42, dur: TOWER.push - PAST.move - 42, ease: LIN, cam: { zoom: 1.02 } },
      { at: TOWER.push, dur: 55, cam: focus(PX.past, 580, 1.22, 735) },
      { at: INVOICE.move, dur: 34, cam: focus(PX.past, 650, 1.28, 770) },
      { at: PRESENT.move, dur: 44, cam: focus(PX.present, 0, 1.0, 270) },
      { at: PRESENT.move + 44, dur: PRESENT.push - PRESENT.move - 44, ease: LIN, cam: { zoom: 1.02 } },
      { at: PRESENT.push, dur: 58, cam: focus(PX.present, 600, 1.2, 760) },
    ]);
  if (f < SAFE.cut)
    return rig(f, focus(PX.future, 0, 1.0, 270), [
      { at: FUTURE.cut, dur: FUTURE.pan - FUTURE.cut, ease: LIN, cam: { zoom: 1.035 } },
      { at: FUTURE.pan, dur: 44, cam: focus(1080, 2100, 1.0, 760) },
      { at: FUTURE.pan + 44, dur: SAFE.cut - FUTURE.pan - 44, ease: LIN, cam: { zoom: 1.03 } },
    ]);
  if (f < STAR.cut)
    return rig(f, focus(PX.past, CY, 0.92, 790), [
      { at: SAFE.cut, dur: SAFE.push - SAFE.cut, ease: LIN, cam: { zoom: 0.94 } },
      { at: SAFE.push, dur: 50, cam: focus(PX.past, 820, 1.08, 760) },
    ]);
  return rig(f, focus(PX.future, 0, 1.0, 270), [
    { at: STAR.cut, dur: BRAND.cut - STAR.cut, ease: LIN, cam: { zoom: 1.03 } },
    { at: BRAND.cut, dur: 40, cam: focus(SLIP.x, SLIP.y, 1.0, 720) },
    { at: BRAND.cut + 40, dur: OFFER.cut - BRAND.cut - 40, ease: LIN, cam: { zoom: 1.02 } },
    { at: OFFER.cut, dur: 34, cam: focus(PX.future, 0, 0.9, 250) },
    { at: OFFER.cut + 34, dur: 240, ease: LIN, cam: { zoom: 0.925 } },
  ]);
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.04 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, TOWER.strike, 28, 24), shakeAt(f, SAFE.lid, 8, 12), shakeAt(f, SAFE.seal, 5, 10), shakeAt(f, INVOICE.land, 6, 10)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const Base: React.FC<{ x: number; y: number; children: ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -100%)" }}>{children}</div>
  </div>
);

type HandPose = { x: number; y: number; rot: number; curl: number } | null;

const flipHand = (f: number, cx: number, at: number, flipAt: number, dur = 16): HandPose => {
  const out = flipAt + dur;
  if (f < at || f > out + 18) return null;
  const edgeY = 640;
  if (f < flipAt) {
    const p = tween(f, at, flipAt, EASE.out);
    return { x: lerp(cx + 700, cx + 440, p), y: lerp(-1300, edgeY, p), rot: lerp(30, 14, p), curl: 0.2 + 0.4 * p };
  }
  if (f < out) {
    const p = tween(f, flipAt, out, EASE.inOut);
    return { x: cx + 440 * Math.cos(Math.PI * p), y: edgeY - Math.sin(Math.PI * p) * 80, rot: lerp(14, -18, p), curl: 0.6 };
  }
  const p = tween(f, out, out + 18, EASE.in);
  return { x: lerp(cx - 440, cx - 800, p), y: lerp(edgeY, -1400, p), rot: lerp(-18, -30, p), curl: 0.3 };
};

const STARS_UP = Array.from({ length: 9 }, (_, i) => ({ row: i % 3, k: Math.floor(i / 3), dx: (random(`ux${i}`) - 0.3) * 180 }));

export const ThreeCards: React.FC = () => {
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

  const items: ReactNode[] = [];

  items.push(
    <Place key="ball" x={-640} y={-420}>
      <CrystalBall d={420} f={f} glow={0.4 + (f >= FUTURE.hm && f < FUTURE.pan + 30 ? 0.6 * tween(f, FUTURE.hm, FUTURE.hm + 20) : 0)} />
    </Place>,
    <Place key="incense" x={520} y={-300}>
      <IncenseBowl w={280} f={f} />
    </Place>,
    <Base key="candleTL" x={-1600} y={-60}>
      <Candle w={230} h={600} f={f} phase={0.3} />
    </Base>,
    <Base key="candleTR" x={1620} y={-40}>
      <Candle w={210} h={540} f={f} phase={2.1} />
    </Base>,
    <Place key="petals1" x={-1000} y={1740} rot={8}>
      <Petals seed={1} />
    </Place>,
    <Place key="petals2" x={1180} y={1620} rot={-20}>
      <Petals seed={4} />
    </Place>,
    <Base key="crystal1" x={-1330} y={1960}>
      <Crystal w={340} />
    </Base>,
    <Place key="petals3" x={2150} y={1380} rot={30}>
      <Petals seed={6} />
    </Place>,
    <Base key="crystal2" x={1980} y={1720}>
      <Crystal w={300} hue="clear" />
    </Base>,
    <Base key="crystal3" x={250} y={2840}>
      <Crystal w={340} />
    </Base>,
    <Place key="petals4" x={1150} y={2700} rot={-8}>
      <Petals seed={2} />
    </Place>,
  );

  items.push(
    <Place key="letter" x={LETTER.x} y={LETTER.y} rot={-2}>
      <Letter stamp={1} tap={f >= HOOK.tap && f < HOOK.tap + 8 ? 1 : 0} />
    </Place>,
    <Place key="petals5" x={120} y={2470} rot={14}>
      <Petals seed={3} />
    </Place>,
  );

  const slots = [PX.past, PX.present, PX.future];
  const rest = [-1.6, 0.8, 1.8];
  const cardState = (i: number) => {
    const t = HOOK.deal[i]!;
    const d = f < t ? 0 : settle(f, t);
    const fly = tween(f, t, t + 18, EASE.out);
    return {
      show: f >= t,
      x: lerp(DECK.x, slots[i]!, fly),
      y: lerp(DECK.y, CY, fly),
      s: lerp(0.4, 1, Math.min(1, d * 1.05)),
      rot: lerp(12, rest[i]!, fly),
    };
  };

  const towerFace = (
    <CardFace title="THE TOWER" place="the past" titleGlow={0}>
      <TowerArt
        f={f}
        stream={Array.from({ length: 12 }, (_, i) => tween(f, TOWER.stream + i * 5, TOWER.stream + i * 5 + 30, EASE.inOut))}
        plaque={Math.max(tween(f, TOWER.plaque, TOWER.plaque + 8) * (1 - tween(f, TOWER.strike, TOWER.strike + 10)), f >= SAFE.glow ? tween(f, SAFE.glow, SAFE.glow + 10) : 0)}
        strike={tween(f, TOWER.strike, TOWER.strike + 16, LIN)}
        fall={tween(f, TOWER.strike + 2, TOWER.strike + 40, LIN)}
        spam={tween(f, TOWER.spam, TOWER.spam + 8)}
        invoice={tween(f, INVOICE.drop, INVOICE.land, LIN)}
        invoiceLand={tween(f, INVOICE.land, INVOICE.land + 6)}
      />
    </CardFace>
  );
  const hermitFace = (
    <CardFace title="THE HERMIT" place="the present" titleSize={96}>
      <HermitArt f={f} sign={f >= PRESENT.sign ? 1 : 0} />
    </CardFace>
  );
  const starFace = (
    <CardFace title="THE STAR" place="the future">
      <StarArt f={f} lit={[0, 1, 2].map((i) => tween(f, STAR.flip + 10 + i * 5, STAR.flip + 24 + i * 5))} letter={tween(f, REPLY.rise, REPLY.rise + 5)} shine={0.5 + 0.5 * tween(f, STAR.flip + 6, STAR.flip + 26)} />
    </CardFace>
  );

  const faces = [towerFace, hermitFace, starFace];
  const flips = [tween(f, PAST.flip, PAST.flip + 16, EASE.inOut), tween(f, PRESENT.flip, PRESENT.flip + 16, EASE.inOut), tween(f, STAR.flip, STAR.flip + 16, EASE.inOut)];
  const backGlow = f >= FUTURE.hm && f < STAR.flip ? 0.5 + 0.5 * tween(f, FUTURE.hm, FUTURE.hm + 20) * (0.8 + 0.2 * Math.sin(f * 0.15)) : 0;

  [0, 1, 2].forEach((i) => {
    const c = cardState(i);
    if (!c.show) return;
    if (i === 0 && f >= SAFE.lid + 14) return;
    items.push(
      <Place key={`card${i}`} x={c.x} y={c.y} rot={c.rot} s={c.s}>
        <TarotCard f={f} flip={flips[i]} face={faces[i]} glow={i === 2 ? backGlow : 0} />
      </Place>,
    );
  });

  if (f >= LANTERNS.drop[0] - 14) {
    KINDS.forEach((k, i) => {
      const t = LANTERNS.drop[i]!;
      if (f < t - 14) return;
      const p = tween(f, t - 14, t, EASE.out);
      const land = f >= t ? settle(f, t) : 0;
      const warm = tween(f, LANTERNS.warm[i]!, LANTERNS.warm[i]! + 54, EASE.inOut);
      const y = ROWS[i]!;
      items.push(
        <Place key={`lantern${k}`} x={LANTERN_X} y={lerp(y - 700, y, p) - 40} s={1 + 0.04 * (1 - land)}>
          <Lantern w={250} warm={warm} f={f} phase={i * 1.3} id={`ln${i}`} />
        </Place>,
      );
      const tagAt = t + 4;
      if (f >= tagAt) {
        const s = settle(f, tagAt);
        items.push(
          <Place key={`tag${k}`} x={TAG_X + 260 * (1 - s)} y={y - 40} rot={[-1.5, 1, -0.8][i]!} o={Math.min(1, s * 2)}>
            <NameTag
              name={DOMAIN[k]}
              sub="cold email only"
              subP={tween(f, LANTERNS.cold + i * 6, LANTERNS.cold + i * 6 + 16, LIN)}
              pips={[0, 1, 2].map((n) => tween(f, LANTERNS.few + i * 4 + n * 9, LANTERNS.few + i * 4 + n * 9 + 5))}
              warm={warm}
            />
          </Place>,
        );
      }
    });
    if (f >= LANTERNS.few && f < SAFE.cut) {
      items.push(
        <svg key="upenv" width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {STARS_UP.map((e, n) => {
            const t0 = LANTERNS.few + e.row * 4 + e.k * 9;
            const u = tween(f, t0, t0 + 44, LIN);
            if (u <= 0 || u >= 1) return null;
            return <Envelope key={n} x={LANTERN_X + 40 + e.dx * u} y={ROWS[e.row]! - 200 - u * 260} w={70} rot={-10 + 20 * u} o={Math.sin(u * Math.PI)} />;
          })}
        </svg>,
      );
    }
  }

  if (f >= SAFE.lid - 16) {
    const p = tween(f, SAFE.lid - 16, SAFE.lid, EASE.out);
    items.push(
      <Place key="lid" x={PX.past} y={lerp(-1100, CY, p)} rot={lerp(-6, -1.2, p)} s={1 + 0.03 * (1 - p)}>
        <CaseLid seal={f >= SAFE.seal ? snap(f, SAFE.seal) : 0} lock={tween(f, SAFE.lock, SAFE.lock + 8, EASE.inOut)} glow={f >= SAFE.seal ? 0.6 + 0.4 * Math.sin((f - SAFE.seal) * 0.12) : 0} />
      </Place>,
    );
  }

  items.push(
    <Base key="gap0" x={-1585} y={560}>
      <Candle w={150} h={420} f={f} phase={1.1} />
    </Base>,
    <Base key="gap1" x={-528} y={400}>
      <Candle w={140} h={380} f={f} phase={2.7} />
    </Base>,
    <Base key="gap2" x={528} y={460}>
      <Candle w={150} h={400} f={f} phase={0.6} />
    </Base>,
    <Base key="gap3" x={1585} y={420}>
      <Candle w={160} h={440} f={f} phase={3.3} />
    </Base>,
    <Base key="gapR" x={1730} y={2240}>
      <Candle w={200} h={520} f={f} phase={1.9} />
    </Base>,
    <Base key="slipL" x={1760} y={1240}>
      <Candle w={180} h={480} f={f} phase={4.1} />
    </Base>,
    <Base key="slipR" x={2790} y={640}>
      <Candle w={220} h={560} f={f} phase={0.9} />
    </Base>,
  );

  if (f >= REPLY.rise) {
    const p = tween(f, REPLY.rise, REPLY.land, EASE.out);
    const down = tween(f, OFFER.cut, OFFER.cut + 22, EASE.inOut);
    const y = lerp(lerp(572, 420, p), 1420, down);
    items.push(
      <Place key="reply" x={PX.future + 4 * (1 - p)} y={y} s={lerp(0.1, 1, p) * (1 - 0.04 * down)} rot={lerp(10, -1.5, p) + 1.5 * down}>
        <ReplyCard name="Nora Lind" initials="NL" subject="Re: quick question about onboarding" lines={["Perfect timing.", "Let's talk."]} seal={f >= REPLY.seal ? snap(f, REPLY.seal) : 0} />
      </Place>,
    );
  }

  if (f >= BRAND.cut - 4) {
    const p = settle(f, BRAND.cut + 6);
    items.push(
      <Place key="slip" x={SLIP.x + 700 * (1 - p)} y={SLIP.y} rot={2 + 6 * (1 - p)}>
        <ReadingSlip rows={BRAND.rows.map((r) => tween(f, r, r + 8))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 8)} />
      </Place>,
    );
  }

  if (f >= OFFER.open) {
    items.push(
      <Place key="banner" x={PX.future} y={394} rot={-1}>
        <Banner open={tween(f, OFFER.open, OFFER.open + 14, EASE.out)} free={settle(f, OFFER.free)} url={settle(f, OFFER.url)} under={tween(f, OFFER.under, OFFER.under + 16, EASE.inOut)} pay={tween(f, OFFER.pay, OFFER.payEnd, LIN)} />
      </Place>,
    );
  }

  const hands: HandPose[] = [];
  if (f < HOOK.deal[2] + 40) {
    const out = tween(f, HOOK.deal[2] + 8, HOOK.deal[2] + 40, EASE.in);
    items.push(
      <Place key="deck" x={DECK.x} y={DECK.y - out * 1500} rot={12} s={0.4}>
        <div style={{ position: "relative", width: CARD.w + 30, height: CARD.h + 30 }}>
          {[2, 1, 0].map((n) => (
            <div key={n} style={{ position: "absolute", left: n * 14, top: n * 14 }}>
              <TarotCard f={f} shadow={n === 2 ? 1 : 0.2} />
            </div>
          ))}
        </div>
      </Place>,
    );
    const flick = HOOK.deal.reduce((m, t) => Math.max(m, f >= t - 2 && f < t + 8 ? Math.sin(((f - t + 2) / 10) * Math.PI) : 0), 0);
    hands.push({ x: DECK.x - 20 + Math.sin(f * 0.05) * 8, y: DECK.y - 40 - out * 1500 - flick * 20, rot: 16 + flick * 6, curl: 0.5 });
  }
  hands.push(flipHand(f, PX.past, PAST.hand, PAST.flip));
  hands.push(flipHand(f, PX.present, PRESENT.hand, PRESENT.flip));
  hands.push(flipHand(f, PX.future, STAR.hand, STAR.flip));
  if (f >= FUTURE.hand && f < FUTURE.pan + 16) {
    const p = tween(f, FUTURE.hand, FUTURE.hand + 18, EASE.out);
    const out = tween(f, FUTURE.pan - 4, FUTURE.pan + 16, EASE.in);
    const tap = f >= FUTURE.tap && f < FUTURE.tap + 8 ? Math.sin(((f - FUTURE.tap) / 8) * Math.PI) : 0;
    const hover = f >= FUTURE.hm ? Math.sin((f - FUTURE.hm) * 0.12) * 30 : 0;
    hands.push({ x: lerp(PX.future + 700, PX.future + 200, p) + hover + out * 500, y: lerp(-1200, 760, p) - 30 * tap + hover * 0.4 - out * 1700, rot: 18, curl: 0.3 + 0.4 * tap });
  }
  if (f >= LANTERNS.drop[0] - 14 && f < LANTERNS.drop[0] + 18) {
    const t = LANTERNS.drop[0];
    const p = tween(f, t - 14, t, EASE.out);
    const out = tween(f, t + 2, t + 18, EASE.in);
    hands.push({ x: LANTERN_X + 10 + out * 120, y: lerp(ROWS[0]! - 700, ROWS[0]!, p) - 205 - out * 1400, rot: -4, curl: 0.8 });
  }
  if (f >= SAFE.lid - 16 && f < SAFE.lid + 22) {
    const p = tween(f, SAFE.lid - 16, SAFE.lid, EASE.out);
    const out = tween(f, SAFE.lid + 2, SAFE.lid + 22, EASE.in);
    hands.push({ x: PX.past + 220 + out * 200, y: lerp(-1100, CY, p) - 700 - out * 1500, rot: 10, curl: 0.7 });
  }
  hands.forEach((h, i) => {
    if (!h) return;
    items.push(
      <Place key={`hand${i}`} x={h.x} y={h.y} rot={h.rot}>
        <Hand curl={h.curl} />
      </Place>,
    );
  });

  items.push(
    <Base key="candleHook" x={-380} y={2900}>
      <Candle w={300} h={760} f={f} phase={4.6} />
    </Base>,
    <Base key="candleHookR" x={520} y={2980}>
      <Candle w={270} h={700} f={f} phase={2.9} />
    </Base>,
    <Base key="candleFarL" x={-760} y={4300}>
      <Candle w={420} h={1000} f={f} phase={5.2} />
    </Base>,
    <Place key="ballFar" x={820} y={3900}>
      <CrystalBall d={620} f={f} glow={0.35} />
    </Place>,
    <Base key="candleBL" x={-1420} y={2900}>
      <Candle w={280} h={680} f={f} phase={2.4} />
    </Base>,
    <Base key="candleBR" x={1460} y={3250}>
      <Candle w={260} h={620} f={f} phase={1.4} />
    </Base>,
    <Base key="candleB" x={1130} y={3360}>
      <Candle w={240} h={600} f={f} phase={3.7} />
    </Base>,
    <Base key="candleS" x={2380} y={2120}>
      <Candle w={260} h={640} f={f} phase={0.2} />
    </Base>,
  );

  const strikeFlash = f >= TOWER.strike && f < TOWER.strike + 10 ? 0.55 * (1 - (f - TOWER.strike) / 10) : 0;
  const redGlow = f >= TOWER.spam && f < PRESENT.move ? 0.35 * tween(f, TOWER.spam, TOWER.spam + 10) * (0.8 + 0.2 * Math.sin(f * 0.3)) : 0;
  const warmGlow = f >= STAR.flip ? 0.12 * tween(f, STAR.flip + 6, STAR.flip + 30) : 0;
  const light = { x: cam.x - 320, y: cam.y - 520, r: 1500 + 700 / cam.zoom };

  return (
    <AbsoluteFill style={{ background: T.room }}>
      <World cam={cam} shake={shake(f)}>
        <Velvet />
        {items}
        <LightPool x={light.x} y={light.y} r={light.r} />
      </World>
      <AmbientSmoke f={f} />
      {strikeFlash > 0 ? <AbsoluteFill style={{ background: "#DCE8FF", opacity: strikeFlash, mixBlendMode: "screen" }} /> : null}
      {redGlow > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 60%, rgba(255,40,20,0) 40%, rgba(255,40,20,0.6) 100%)", opacity: redGlow }} /> : null}
      {warmGlow > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,210,130,1) 0%, rgba(255,210,130,0) 60%)", opacity: warmGlow }} /> : null}
      <Vignette strength={0.45} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /> : null}
      {f < OFFER.cut ? <ReadingCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  Binder,
  Body,
  type Cam,
  CARD,
  CardCaptions,
  CardFace,
  CommonArt,
  DeckBox,
  DeckList,
  DeckPile,
  Dice,
  DOMAIN,
  Embers,
  FillerCard,
  focus,
  type Kind,
  LightPool,
  MailToken,
  Mat,
  MatRing,
  MatSlot,
  Place,
  POCKET,
  RareArt,
  ReplyArt,
  rig,
  SafeTab,
  SleeveBox,
  Smoke,
  SpamStamp,
  SpareStack,
  T,
  Token,
  TONE,
  TradingCard,
  World,
} from "../kits/trading-cards-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ART, BINDER, BRAND, BURN, CAPTIONS, COMMON, DECK, DRAW, HOOK, LEVEL, OFFER, PLAY, SPAM, SPAMMING } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const X2 = 4200;
const X3 = 9000;
const X4 = 13000;
const ART_Y = -CARD.h / 2 + 250 + 232;
const COL = [
  { x: X2 - 30, y: -820 + CARD.h / 2, rot: -1.4 },
  { x: X2 + 24, y: -560 + CARD.h / 2, rot: 1.1 },
  { x: X2 - 12, y: -300 + CARD.h / 2, rot: -0.6 },
];
const KINDS: Kind[] = ["try", "get", "email"];
const BOX_A = { x: -760, y: -1180 };
const BOX_B = { x: X2 - 760, y: 820 };
const PILE = { x: X4, y: 300 };
const DRAWN = { x: X4, y: -40 };
const SHEET = { x: X4 + 1020, y: -20 };
const CTA = { x: X4 + 40, y: 2010 };
const CTA_TOP = CTA.y - 670 + 50;
const POCKET_AT = { x: X3, y: 0 };
const BINDER_AT = { x: X3 - 2634 + 2084, y: 0 - 667 + 1352 };

const camera = (f: number): Cam => {
  if (f < DECK.cut)
    return rig(f, focus(0, 0, 1.12, 900), [
      { at: 0, dur: HOOK.pull, ease: LIN, cam: { zoom: 1.14 } },
      { at: HOOK.pull, dur: 46, cam: focus(-60, -150, 0.84, 900) },
      { at: HOOK.pull + 46, dur: PLAY.main - HOOK.pull - 46, ease: LIN, cam: { zoom: 0.855 } },
      { at: PLAY.main, dur: 40, cam: focus(0, 0, 0.9, 860) },
      { at: ART.push, dur: 48, cam: focus(0, ART_Y, 1.4, 640) },
      { at: ART.push + 48, dur: SPAMMING.pull - ART.push - 48, ease: LIN, cam: { zoom: 1.43 } },
      { at: SPAMMING.pull, dur: 40, cam: focus(0, 0, 0.84, 800) },
      { at: SPAMMING.pull + 40, dur: BURN.start - SPAMMING.pull - 40, ease: LIN, cam: { zoom: 0.86 } },
      { at: BURN.start, dur: 60, cam: focus(0, -30, 0.94, 790) },
      { at: SPAM.stamp, dur: 30, ease: EASE.out, cam: focus(0, 60, 0.8, 800) },
      { at: SPAM.stamp + 30, dur: DECK.cut - SPAM.stamp - 30, ease: LIN, cam: { zoom: 0.815 } },
    ]);
  if (f < BINDER.cut)
    return rig(f, focus(X2, -820, 0.92, 300), [
      { at: DECK.cut, dur: LEVEL.push - DECK.cut, ease: LIN, cam: { zoom: 0.935 } },
      { at: LEVEL.push, dur: 60, cam: focus(X2, -820, 0.95, 290) },
    ]);
  if (f < DRAW.cut)
    return rig(f, focus(POCKET_AT.x, POCKET_AT.y, 0.84, 770), [{ at: BINDER.cut, dur: DRAW.cut - BINDER.cut, ease: LIN, cam: { zoom: 0.87 } }]);
  if (f < OFFER.cut)
    return rig(f, focus(PILE.x, PILE.y, 0.86, 1010), [
      { at: DRAW.cut, dur: DRAW.draw - DRAW.cut, ease: LIN, cam: { zoom: 0.87 } },
      { at: DRAW.draw, dur: 40, cam: focus(DRAWN.x, DRAWN.y, 0.9, 800) },
      { at: DRAW.draw + 40, dur: BRAND.cut - DRAW.draw - 40, ease: LIN, cam: { zoom: 0.92 } },
      { at: BRAND.cut, dur: 40, cam: focus(SHEET.x, SHEET.y, 0.95, 760) },
      { at: BRAND.cut + 40, dur: OFFER.cut - BRAND.cut - 40, ease: LIN, cam: { zoom: 0.965 } },
    ]);
  return rig(f, focus(CTA.x, CTA_TOP, 0.97, 300), [{ at: OFFER.cut, dur: 230, ease: LIN, cam: { zoom: 0.995 } }]);
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.04 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, PLAY.slam, 12, 14), ...SPAMMING.slams.map((t, i) => shakeAt(f, t, 5 + i * 1.6, 10)), shakeAt(f, SPAM.stamp, 28, 24), shakeAt(f, BINDER.land, 6, 10), ...DECK.deal.map((t) => shakeAt(f, t + 16, 3, 8))];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const SCATTER = (() => {
  const pts: { x: number; y: number }[] = [];
  [-700, -340, 20, 380].forEach((y) => pts.push({ x: -575, y }, { x: 575, y: y + 120 }));
  [-330, 0, 330].forEach((x) => pts.push({ x, y: -770 }));
  [-450, -150, 150, 450].forEach((x) => pts.push({ x, y: 760 }));
  [-300, 0, 300].forEach((x) => pts.push({ x: x + 60, y: 960 }));
  [-450, -150, 150, 450].forEach((x) => pts.push({ x: x - 40, y: 1160 }));
  return pts.slice(0, 24).map((p, i) => ({
    x: p.x + (random(`scx${i}`) - 0.5) * 70,
    y: p.y + (random(`scy${i}`) - 0.5) * 60,
    rot: (random(`scr${i}`) - 0.5) * 50,
    slam: i % SPAMMING.slams.length,
    d: Math.hypot(p.x, p.y),
  }));
})();
const TOUCH_ORDER = [...SCATTER.keys()].sort((a, b) => SCATTER[a]!.d - SCATTER[b]!.d);

const rareFace = (f: number, o: { holo: number; invoice?: number; contract?: number; char?: number; gem?: number; type?: number }) => (
  <CardFace
    f={f}
    name={DOMAIN.main}
    nameSize={74}
    type="Main domain"
    rarity="rare"
    rarityWord="Rare"
    tone={TONE.main}
    stars={[1, 1, 1]}
    art={<RareArt f={f} invoice={o.invoice ?? 0} contract={o.contract ?? 0} char={o.char ?? 0} />}
    body={<Body lines={["Carries every invoice,", "contract and client."]} flavor="The only one you have." />}
    holo={o.holo}
    gemGlow={o.gem ?? 0}
    typeGlow={o.type ?? 0}
  />
);

const commonFace = (f: number, k: Kind, i: number, o: { stars: number[]; pips: number[]; cold: number; gem: number; warm: number }) => (
  <CardFace
    f={f}
    name={DOMAIN[k]}
    nameSize={k === "try" ? 64 : 66}
    type="Sending domain"
    rarity="common"
    rarityWord="Common"
    tone={TONE[k]}
    stars={o.stars}
    meter={{ label: "cold email", pips: o.pips }}
    meterGlow={o.cold}
    art={<CommonArt kind={k} f={f} warm={o.warm} phase={i * 2} />}
    body={<Body lines={["Cold email only.", "Levels up slowly."]} flavor="Easy to replace." />}
    holo={0.25}
    gemGlow={o.gem}
  />
);

const replyFace = (f: number, holo: number) => (
  <CardFace
    f={f}
    name="Reply"
    nameSize={84}
    type="Daniel Okafor"
    rarity="reply"
    rarityWord="Holo"
    tone={{ panel: "#2B3F8C", deep: "#163A52" }}
    stars={[1, 1, 1]}
    art={<ReplyArt f={f} rise={tween(f, DRAW.holo, DRAW.holo + 20)} />}
    body={<Body lines={["This is great.", "Call Friday?"]} size={60} flavor="Re: quick question about onboarding" />}
    holo={holo}
    fullHolo
    gemGlow={holo}
  />
);

const Prop: React.FC<{ x: number; y: number; rot?: number; s?: number; children: ReactNode }> = (p) => <Place {...p} />;

export const RareCard: React.FC = () => {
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

  if (f < DECK.cut) {
    items.push(
      <MatRing key="ring" x={0} y={0} r={860} f={f} />,
      <Prop key="boxA" x={BOX_A.x} y={BOX_A.y} rot={-9}>
        <DeckBox w={700} h={960} f={f} />
      </Prop>,
      <Prop key="diceA" x={640} y={-1000} rot={14}>
        <Dice size={260} pips={6} />
      </Prop>,
      <Prop key="diceB" x={900} y={-700} rot={-20}>
        <Dice size={220} pips={3} color="#2E6FC4" />
      </Prop>,
      <Prop key="pileA" x={-470} y={1060} rot={-14}>
        <DeckPile f={f} n={8} />
      </Prop>,
      <Prop key="tokA" x={-120} y={790}>
        <Token d={280} />
      </Prop>,
      <Prop key="tokB" x={-560} y={720}>
        <Token d={240} color="#D9A441" />
      </Prop>,
      <Prop key="diceC" x={330} y={800} rot={18}>
        <Dice size={320} pips={4} />
      </Prop>,
      <Prop key="sleeves" x={560} y={1220} rot={9}>
        <SleeveBox w={640} h={480} />
      </Prop>,
      <Prop key="tokC" x={40} y={1180}>
        <Token d={300} color="#D9A441" />
      </Prop>,
    );

    SCATTER.forEach((e, i) => {
      const t = SPAMMING.slams[e.slam]!;
      if (f < t) return;
      const u = tween(f, t, t + 18, EASE.out);
      const x = lerp(0, e.x, u);
      const y = lerp(-80, e.y, u) - Math.sin(u * Math.PI) * 220;
      const order = TOUCH_ORDER.indexOf(i);
      const tt = SPAM.touch + (order / SCATTER.length) * (SPAM.touchEnd - SPAM.touch);
      const spam = f >= tt ? tween(f, tt, tt + 8) : 0;
      items.push(
        <Prop key={`env${i}`} x={x} y={y} s={lerp(0.5, 1, u)}>
          <MailToken w={180} rot={e.rot * u} spam={spam} />
        </Prop>,
      );
    });

    const playLift = f >= PLAY.lift && f < PLAY.slam ? tween(f, PLAY.lift, PLAY.slam - 4, EASE.out) : f >= PLAY.slam && f < PLAY.slam + 4 ? 1 - (f - PLAY.slam) / 4 : 0;
    const slamLift = SPAMMING.slams.reduce((m, t, i) => {
      const up = i < 3 ? 10 : 6;
      if (f >= t - up && f < t) return Math.max(m, tween(f, t - up, t - 2, EASE.out));
      return m;
    }, 0);
    const lift = Math.max(playLift, slamLift);
    const played = SPAMMING.slams.filter((t) => f >= t).length;
    const wear = played / SPAMMING.slams.length;
    const burn = tween(f, BURN.start, BURN.end, EASE.inOut);
    const hot = f < BURN.start ? 0 : f < BURN.end ? tween(f, BURN.start, BURN.start + 10) : 0.35 + 0.15 * Math.sin(f * 0.6) - 0.2 * tween(f, BURN.end, BURN.end + 60);
    const grey = tween(f, BURN.start + 8, BURN.end + 8, EASE.inOut);
    const smoulder = f < BURN.start ? 0.25 + 0.35 * wear : 0;
    const wob = slamLift > 0 ? Math.sin(f * 0.9) * 2 * slamLift : 0;
    items.push(
      <Prop key="rare" x={0} y={-lift * 40} rot={-1 + wob}>
        <TradingCard
          f={f}
          face={rareFace(f, {
            holo: 1 - 0.85 * wear,
            invoice: f >= ART.invoice && f < SPAMMING.pull ? settle(f, ART.invoice) : 0,
            contract: f >= ART.contract && f < SPAMMING.pull ? settle(f, ART.contract) : 0,
            char: tween(f, BURN.peak, BURN.end + 10),
            gem: f >= ART.gem && f < ART.gem + 40 ? Math.sin(((f - ART.gem) / 40) * Math.PI) : 0,
            type: f >= PLAY.main && f < ART.push + 10 ? tween(f, PLAY.main, PLAY.main + 8) * (1 - tween(f, ART.push, ART.push + 10)) : 0,
          })}
          lift={lift}
          wear={wear}
          smoulder={smoulder}
          burn={burn}
          hot={Math.max(0, hot)}
          grey={grey}
        />
      </Prop>,
    );
    if (f >= PLAY.slam && f < PLAY.slam + 16) {
      const u = tween(f, PLAY.slam, PLAY.slam + 16, EASE.out);
      items.push(
        <div key="ringfx" style={{ position: "absolute", left: -(CARD.w / 2 + 40 + 200 * u), top: -(CARD.h / 2 + 40 + 200 * u), width: CARD.w + 80 + 400 * u, height: CARD.h + 80 + 400 * u, borderRadius: 60, border: `10px solid rgba(255,226,150,${0.7 * (1 - u)})` }} />,
      );
    }
    if (f >= BURN.start) {
      items.push(
        <Prop key="embers" x={0} y={0}>
          <div style={{ position: "relative", width: CARD.w, height: CARD.h }}>
            <Smoke f={f} amount={tween(f, BURN.start, BURN.start + 20) * (1 - 0.5 * tween(f, BURN.end + 30, BURN.end + 90))} />
            <Embers f={f} amount={tween(f, BURN.start, BURN.start + 10) * (1 - 0.6 * tween(f, BURN.end, BURN.end + 50))} inset={burn * 80} />
          </div>
        </Prop>,
      );
    }
    if (f < BURN.start && smoulder > 0) {
      items.push(
        <Prop key="wisp" x={CARD.w / 2 - 80} y={CARD.h / 2 - 80 - lift * 40}>
          <div style={{ position: "relative", width: 200, height: 200 }}>
            <Embers f={f} amount={0.6} inset={0} />
          </div>
        </Prop>,
      );
    }
    if (f >= SPAM.stamp) {
      items.push(
        <Prop key="stamp" x={10} y={-40}>
          <SpamStamp p={snap(f, SPAM.stamp)} w={760} />
        </Prop>,
      );
    }
  } else if (f < BINDER.cut) {
    items.push(
      <MatSlot key="slotA" x={X2 - 20} y={COL[2]!.y} h={CARD.h + 640} rot={-0.5} />,
      <Prop key="boxB" x={BOX_B.x} y={BOX_B.y} rot={8}>
        <DeckBox w={700} h={960} f={f} open={tween(f, DECK.cut - 10, DECK.cut + 10)} />
      </Prop>,
      <Prop key="diceR" x={X2 + 560} y={-620} rot={-12}>
        <Dice size={280} pips={5} color="#2E6FC4" />
      </Prop>,
      <Prop key="tokR" x={X2 + 560} y={260}>
        <Token d={260} />
      </Prop>,
      <Prop key="tokL" x={X2 - 560} y={-160}>
        <Token d={260} color="#D9A441" />
      </Prop>,
      <Prop key="diceL" x={X2 - 540} y={-620} rot={20}>
        <Dice size={260} pips={2} />
      </Prop>,
      <Prop key="sleeveR" x={X2 + 600} y={980} rot={-8}>
        <SleeveBox w={640} h={480} color="#1E5E6A" />
      </Prop>,
      <Prop key="tokB2" x={X2 + 140} y={1180}>
        <Token d={300} />
      </Prop>,
    );
    KINDS.forEach((k, i) => {
      const t = DECK.deal[i]!;
      if (f < t) return;
      const u = tween(f, t, t + 16, EASE.out);
      const c = COL[i]!;
      const x = lerp(BOX_B.x, c.x, u);
      const y = lerp(BOX_B.y - 200, c.y, u);
      const spare = tween(f, COMMON.spare + i * 4, COMMON.spare + i * 4 + 14, EASE.out);
      const flip = tween(f, COMMON.flip[i]!, COMMON.flip[i]! + 16, EASE.inOut);
      const stars = [0, 1, 2].map((j) => {
        const at = LEVEL.stars + i * 5 + j * 24;
        return f < at ? 0 : Math.min(1, (f - at) / 10);
      });
      const pips = [0, 1, 2, 3].map((n) => (n < 3 ? tween(f, LEVEL.few + i * 4 + n * 12, LEVEL.few + i * 4 + n * 12 + 6) : 0));
      const cold = f >= COMMON.cold && f < COMMON.tag ? Math.sin(tween(f, COMMON.cold + i * 4, COMMON.cold + i * 4 + 40, LIN) * Math.PI) : 0;
      const gem = f >= COMMON.tag ? Math.sin(tween(f, COMMON.tag + i * 4, COMMON.tag + i * 4 + 36, LIN) * Math.PI) : 0;
      if (spare > 0) {
        items.push(
          <Prop key={`spare${k}`} x={c.x + 4} y={c.y + 6} rot={c.rot}>
            <div style={{ position: "relative", width: CARD.w + 140, height: CARD.h + 60, marginLeft: 140 }}>
              <SpareStack p={spare} />
            </div>
          </Prop>,
        );
      }
      items.push(
        <Prop key={`common${k}`} x={x} y={y} rot={lerp(16, c.rot, u)} s={lerp(0.55, 1, u)}>
          <TradingCard f={f} flip={flip} lift={u < 1 ? 0.6 * (1 - u) : 0} face={commonFace(f, k, i, { stars, pips, cold, gem, warm: tween(f, LEVEL.stars + i * 5, LEVEL.day + 20) })} />
        </Prop>,
      );
    });
  } else if (f < DRAW.cut) {
    const pockets: (ReactNode | null)[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i === 4 ? null : <FillerCard key={i} seed={i + 1} f={f} />));
    const slide = tween(f, BINDER.slide, BINDER.land, EASE.out);
    const bounce = f >= BINDER.land ? Math.sin(Math.min(1, (f - BINDER.land) / 8) * Math.PI) * 14 * (1 - tween(f, BINDER.land, BINDER.land + 8)) : 0;
    if (f >= BINDER.slide) {
      pockets[4] = (
        <div style={{ position: "relative", width: CARD.w, height: CARD.h, transform: `translateY(${lerp(-1500, 0, slide) - bounce}px)` }}>
          <TradingCard f={f} shadow={0.5} face={rareFace(f, { holo: 1, gem: f >= BINDER.safe ? 0.6 + 0.4 * Math.sin(f * 0.15) : 0 })} />
        </div>
      );
    }
    items.push(
      <Prop key="binder" x={BINDER_AT.x} y={BINDER_AT.y}>
        <Binder pockets={pockets} f={f} />
      </Prop>,
    );
    if (f >= BINDER.safe) {
      items.push(
        <Prop key="safe" x={POCKET_AT.x + 170} y={POCKET_AT.y + POCKET.h / 2 - 160} rot={-3}>
          <SafeTab p={snap(f, BINDER.safe)} />
        </Prop>,
      );
    }
  } else {
    items.push(
      <MatRing key="ringD" x={DRAWN.x} y={DRAWN.y} r={900} f={f} />,
      <Prop key="diceD1" x={X4 - 560} y={-640} rot={-14}>
        <Dice size={260} pips={6} />
      </Prop>,
      <Prop key="tokD1" x={X4 - 560} y={720}>
        <Token d={260} />
      </Prop>,
      <Prop key="tokD2" x={X4 + 560} y={980}>
        <Token d={240} color="#D9A441" />
      </Prop>,
      <Prop key="diceD2" x={X4 - 420} y={1200} rot={22}>
        <Dice size={280} pips={1} color="#2E6FC4" />
      </Prop>,
      <Prop key="sleeveD" x={SHEET.x + 120} y={SHEET.y + 980} rot={-6}>
        <SleeveBox w={700} h={520} color="#5A2A82" />
      </Prop>,
      <Prop key="diceD3" x={SHEET.x + 560} y={-760} rot={8}>
        <Dice size={250} pips={4} />
      </Prop>,
      <Prop key="tokD3" x={SHEET.x - 380} y={SHEET.y + 900}>
        <Token d={280} />
      </Prop>,
      <Prop key="diceD4" x={SHEET.x + 470} y={SHEET.y + 760} rot={-18}>
        <Dice size={260} pips={3} color="#2E6FC4" />
      </Prop>,
      <Prop key="pile" x={PILE.x + 10} y={PILE.y + 20} rot={2}>
        <DeckPile f={f} n={10} />
      </Prop>,
    );
    if (f >= BRAND.cut - 4) {
      const p = settle(f, BRAND.cut + 4);
      items.push(
        <Prop key="sheet" x={SHEET.x + 700 * (1 - p)} y={SHEET.y} rot={1.5 + 5 * (1 - p)}>
          <DeckList rows={BRAND.rows.map((r) => tween(f, r, r + 8))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} safe={tween(f, BRAND.safe, BRAND.safe + 8)} />
        </Prop>,
      );
    }
    items.push(
      <Prop key="fanA" x={CTA.x - 520} y={CTA.y + 1180} rot={-16}>
        <TradingCard f={f} flip={0} />
      </Prop>,
      <Prop key="fanB" x={CTA.x - 180} y={CTA.y + 1260} rot={-6}>
        <TradingCard f={f} flip={0} />
      </Prop>,
      <Prop key="boxCTA" x={CTA.x} y={CTA.y}>
        <DeckBox f={f}>
          <OfferPlate f={f} />
        </DeckBox>
      </Prop>,
    );
    const u = tween(f, DRAW.draw, DRAW.draw + 32, EASE.inOut);
    const toFan = tween(f, OFFER.cut - 6, OFFER.cut, LIN);
    const drawn = f >= DRAW.draw;
    const pos = toFan >= 1 ? { x: CTA.x + 420, y: CTA.y + 1150, rot: 9, lift: 0 } : { x: lerp(PILE.x, DRAWN.x, u), y: lerp(PILE.y, DRAWN.y, u), rot: lerp(2, -1.5, u), lift: drawn ? Math.sin(u * Math.PI) * 0.8 + 0.25 * u : 0 };
    if (drawn) {
      items.push(
        <Prop key="drawn" x={pos.x} y={pos.y} rot={pos.rot}>
          <TradingCard f={f} flip={toFan >= 1 ? 1 : tween(f, DRAW.flip, DRAW.flip + 16, EASE.inOut)} lift={pos.lift} face={replyFace(f, toFan >= 1 ? 1 : tween(f, DRAW.holo, DRAW.holo + 14))} />
        </Prop>,
      );
    }
    if (f >= DRAW.holo && f < DRAW.holo + 20) {
      const k = tween(f, DRAW.holo, DRAW.holo + 20, EASE.out);
      items.push(
        <div key="burst" style={{ position: "absolute", left: DRAWN.x - 900, top: DRAWN.y - 900, width: 1800, height: 1800, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,250,220,${0.55 * (1 - k)}) 0%, rgba(160,240,255,${0.3 * (1 - k)}) 40%, rgba(255,255,255,0) 70%)`, transform: `scale(${0.6 + 0.6 * k})` }} />,
      );
    }
  }

  const light = { x: cam.x - 360, y: cam.y - 560, r: 1500 + 700 / cam.zoom };
  const redGlow = f >= SPAM.stamp && f < DECK.cut ? 0.4 * tween(f, SPAM.stamp, SPAM.stamp + 10) * (0.85 + 0.15 * Math.sin(f * 0.3)) : 0;
  const burnGlow = f >= BURN.start && f < SPAM.stamp ? 0.3 * tween(f, BURN.start, BURN.peak) : 0;
  const hideCaptions = f >= OFFER.cut;

  return (
    <AbsoluteFill style={{ background: T.room }}>
      <World cam={cam} shake={shake(f)}>
        <Mat />
        {items}
        <LightPool x={light.x} y={light.y} r={light.r} />
      </World>
      {burnGlow > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,140,40,0.0) 30%, rgba(255,110,30,0.7) 100%)", opacity: burnGlow, mixBlendMode: "screen" }} /> : null}
      {redGlow > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,40,20,0) 40%, rgba(255,40,20,0.6) 100%)", opacity: redGlow }} /> : null}
      <Vignette strength={0.42} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /> : null}
      {hideCaptions ? null : <CardCaptions f={f} lines={CAPTIONS} />}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};

const OfferPlate: React.FC<{ f: number }> = ({ f }) => {
  const free = settle(f, OFFER.free);
  const url = settle(f, OFFER.url);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.payEnd, LIN);
  const open = tween(f, OFFER.cut, OFFER.cut + 12, EASE.out);
  return (
    <div style={{ position: "absolute", left: 70, top: 130, width: 760, height: 860, borderRadius: 22, background: `linear-gradient(180deg, ${T.cream}, ${T.creamDeep})`, boxShadow: `inset 0 0 0 8px ${T.gold}, inset 0 0 0 16px ${T.cream}, inset 0 0 0 18px rgba(140,98,24,0.45), 10px 16px 30px rgba(0,0,0,0.5)`, transform: `scale(${0.94 + 0.06 * open})`, opacity: Math.min(1, open * 1.6) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 142, letterSpacing: "-0.05em", color: T.ink, lineHeight: 1, transform: `translateY(${(1 - free) * 40}px)`, opacity: Math.min(1, free * 1.5) }}>Start free</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 112, letterSpacing: "-0.05em", color: T.brand, lineHeight: 1, transform: `translateY(${(1 - url) * 40}px)`, opacity: Math.min(1, url * 1.5) }}>mailinfra.co</div>
      <div style={{ position: "absolute", left: 120, top: 408, width: 520 * under, height: 10, borderRadius: 5, background: T.gold }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 470, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 84, color: T.ink, lineHeight: 1.08, clipPath: `inset(-10% ${(1 - pay) * 100}% -10% 0)` }}>
        You only pay once it's working.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", gap: 30 }}>
        {[0, 1, 2].map((i) => (
          <svg key={i} width={70} height={70} viewBox="-35 -35 70 70">
            <path d="M 0 -30 L 9 -9 L 30 0 L 9 9 L 0 30 L -9 9 L -30 0 L -9 -9 Z" fill={T.gold} opacity={0.7 + 0.3 * Math.sin(f * 0.1 + i)} />
          </svg>
        ))}
      </div>
    </div>
  );
};

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  B,
  BackCover,
  Deboss,
  BookBed,
  BookCaptions,
  type Cam,
  Choice,
  CrossroadsArt,
  Desk,
  Die,
  DomainsArt,
  EndTitle,
  Env,
  Eraser,
  Foil,
  Folio,
  HomeArt,
  Invoice,
  LampLight,
  LimitArt,
  MailinfraCard,
  MeadowArt,
  Mug,
  NotePad,
  PAGE,
  Page,
  PageTitle,
  PencilAt,
  Pin,
  Place,
  ReplyCard,
  Ribbon,
  rig,
  RunningHead,
  RushPage,
  Stamp,
  StormArt,
  TurningSheet,
  Verso,
  WarmArt,
  World,
} from "../kits/choose-path-pro";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ASK, BACK, BRAND, CAPTIONS, CHOSE, DOMAINS, END, GOOD, HOME, INVOICE, LIMIT, OFFER, SETUP, STORM, WARM } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type PageId = "choice" | "storm" | "invoice" | "rush0" | "rush1" | "end" | "domains" | "warm" | "limit" | "home" | "good";
type Turn = { at: number; dur: number; to: PageId };

const RACE = [END.race, END.race + 8, END.race + 16];
const RIFFLE = [0, 1, 2, 3, 4].map((i) => BACK.riffle + i * 6);

const TURNS: Turn[] = [
  { at: CHOSE.turn, dur: 14, to: "storm" },
  { at: INVOICE.turn, dur: 14, to: "invoice" },
  { at: RACE[0]!, dur: 8, to: "rush0" },
  { at: RACE[1]!, dur: 8, to: "rush1" },
  { at: RACE[2]!, dur: 8, to: "end" },
  { at: RIFFLE[0]!, dur: 6, to: "rush1" },
  { at: RIFFLE[1]!, dur: 6, to: "rush0" },
  { at: RIFFLE[2]!, dur: 6, to: "invoice" },
  { at: RIFFLE[3]!, dur: 6, to: "storm" },
  { at: RIFFLE[4]!, dur: 6, to: "choice" },
  { at: SETUP.turn, dur: 14, to: "domains" },
  { at: WARM.turn, dur: 14, to: "warm" },
  { at: LIMIT.turn, dur: 14, to: "limit" },
  { at: HOME.turn, dur: 14, to: "home" },
  { at: GOOD.turn, dur: 14, to: "good" },
];

const ORDER: PageId[] = ["choice", "storm", "invoice", "rush0", "rush1", "end", "domains", "warm", "limit", "home", "good"];

const bookAt = (f: number) => {
  let page: PageId = "choice";
  for (const t of TURNS) {
    if (f < t.at) break;
    if (f < t.at + t.dur) {
      const p = EASE.inOut((f - t.at) / t.dur);
      const forward = ORDER.indexOf(t.to) > ORDER.indexOf(page);
      return forward ? { under: t.to, sheet: { front: page, p } } : { under: page, sheet: { front: t.to, p: 1 - p } };
    }
    page = t.to;
  }
  return { under: page, sheet: null as null | { front: PageId; p: number } };
};

const HOOK_CAM: Cam = { x: 500, y: 790, zoom: 1.0 };
const ASK_CAM: Partial<Cam> = { x: 500, y: 1180, zoom: 1.0 };
const OUT_CAM: Partial<Cam> = { x: 500, y: 780, zoom: 1.0 };

const camera = (f: number): Cam => {
  if (f >= OFFER.cut)
    return rig(f, { x: 500, y: 770, zoom: 1.05 }, [
      { at: OFFER.cut, dur: 50, cam: { zoom: 0.985 } },
      { at: OFFER.cut + 50, dur: 260, ease: LIN, cam: { zoom: 0.97 } },
    ]);
  return rig(f, HOOK_CAM, [
    { at: 0, dur: ASK.move, ease: LIN, cam: { zoom: 1.03 } },
    { at: ASK.move, dur: 54, cam: ASK_CAM },
    { at: ASK.move + 54, dur: CHOSE.turn - ASK.move - 54, ease: LIN, cam: { zoom: 1.03 } },
    { at: CHOSE.turn, dur: 40, cam: OUT_CAM },
    { at: CHOSE.turn + 40, dur: INVOICE.turn - CHOSE.turn - 40, ease: LIN, cam: { zoom: 1.03 } },
    { at: INVOICE.turn, dur: 30, cam: { zoom: 1.0 } },
    { at: INVOICE.turn + 30, dur: END.race - INVOICE.turn - 30, ease: LIN, cam: { zoom: 1.04 } },
    { at: END.race, dur: 24, cam: { zoom: 1.0 } },
    { at: END.race + 24, dur: BACK.riffle - END.race - 24, ease: LIN, cam: { zoom: 1.03 } },
    { at: BACK.riffle, dur: 40, cam: ASK_CAM },
    { at: BACK.riffle + 40, dur: SETUP.turn - BACK.riffle - 40, ease: LIN, cam: { zoom: 1.03 } },
    { at: SETUP.turn, dur: 40, cam: OUT_CAM },
    { at: SETUP.turn + 40, dur: GOOD.turn - SETUP.turn - 40, ease: LIN, cam: { zoom: 1.035 } },
    { at: GOOD.turn, dur: 30, cam: { zoom: 1.0 } },
    { at: GOOD.turn + 30, dur: BRAND.card - GOOD.turn - 30, ease: LIN, cam: { zoom: 1.03 } },
    { at: BRAND.card, dur: 46, cam: { y: 1290, zoom: 1.0 } },
    { at: BRAND.card + 46, dur: OFFER.cut - BRAND.card - 46, ease: LIN, cam: { zoom: 1.025 } },
  ]);
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, STORM.spam, 18, 20), shakeAt(f, END.stamp, 12, 16), shakeAt(f, INVOICE.land, 7, 12), shakeAt(f, END.pin, 5, 10)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const CHOICE_A = { x: 80, y: 990 };
const CHOICE_B = { x: 80, y: 1212 };
const BOX = (c: { x: number; y: number }) => ({ x: c.x + 99, y: c.y + 98 });
const ART = { x: 70, y: 300 };

type PenKey = [number, number, number, number, number];

const penPath = (): PenKey[] => {
  const a = BOX(CHOICE_A);
  const b = BOX(CHOICE_B);
  const rest: [number, number, number, number] = [330, 1730, 172, 0];
  return [
    [0, a.x + 70, a.y - 40, 125, 1],
    [ASK.today, a.x + 40, a.y - 20, 123, 1],
    [ASK.setup - 8, a.x + 40, a.y - 10, 123, 1],
    [ASK.setup + 6, b.x + 40, b.y - 20, 121, 1],
    [CHOSE.reach, b.x + 50, b.y - 30, 121, 1],
    [CHOSE.tick - 8, a.x + 30, a.y - 30, 123, 1],
    [CHOSE.tick - 2, a.x - 30, a.y + 10, 123, 0],
    [CHOSE.tick + 2, a.x - 8, a.y + 26, 123, 0],
    [CHOSE.tick + 6, a.x + 34, a.y - 28, 123, 0],
    [CHOSE.tick + 12, a.x + 60, a.y - 60, 123, 1],
    [CHOSE.turn + 30, ...rest],
    [BACK.riffle + 28, ...rest],
    [BACK.strike - 6, a.x - 60, a.y + 20, 127, 1],
    [BACK.strike, a.x - 70, a.y + 30, 127, 0],
    [BACK.strike + 14, a.x + 760, a.y - 40, 131, 0],
    [BACK.strike + 22, a.x + 640, a.y - 80, 129, 1],
    [SETUP.reach, b.x + 60, b.y - 50, 123, 1],
    [SETUP.tick - 6, b.x + 20, b.y - 20, 123, 1],
    [SETUP.tick - 2, b.x - 30, b.y + 10, 123, 0],
    [SETUP.tick + 2, b.x - 8, b.y + 26, 123, 0],
    [SETUP.tick + 6, b.x + 34, b.y - 28, 123, 0],
    [SETUP.tick + 12, b.x + 70, b.y - 60, 123, 1],
    [SETUP.turn + 30, ...rest],
  ];
};

const PEN = penPath();

const penAt = (f: number) => {
  const pick = (k: number) => keys(f, PEN.map((p) => [p[0], p[k]!] as [number, number]), EASE.inOut);
  return { x: pick(1), y: pick(2), rot: pick(3), lift: pick(4) };
};

const END_ENVS: [number, number, number][] = [[90, 520, -24], [930, 600, 18], [70, 1120, 14], [940, 1180, -20], [180, 1400, 8], [820, 1420, -12]];

const flyTimes = Array.from({ length: 14 }, (_, i) => STORM.fly + i * 3);

const choicePage = (f: number) => {
  const aHot = f >= ASK.today && f < ASK.setup ? tween(f, ASK.today, ASK.today + 8) : f >= CHOSE.reach && f < CHOSE.tick ? tween(f, CHOSE.reach, CHOSE.reach + 8) : 0;
  const bHot = f >= ASK.setup && f < CHOSE.reach ? tween(f, ASK.setup, ASK.setup + 8) : f >= SETUP.reach && f < SETUP.tick ? tween(f, SETUP.reach, SETUP.reach + 8) : 0;
  const aTick = tween(f, CHOSE.tick - 2, CHOSE.tick + 6, LIN);
  const aFill = tween(f, CHOSE.tick + 2, CHOSE.tick + 12, EASE.out);
  const bTick = tween(f, SETUP.tick - 2, SETUP.tick + 6, LIN);
  const bFill = tween(f, SETUP.tick + 2, SETUP.tick + 12, EASE.out);
  const strike = tween(f, BACK.strike, BACK.strike + 14, EASE.inOut);
  const subLine = f >= ASK.domain ? tween(f, ASK.domain, ASK.domain + 10) : 0;
  return (
    <>
      <RunningHead text="chapter one" />
      <PageTitle text="The Campaign" y={124} size={124} />
      <div style={{ position: "absolute", left: ART.x, top: 270 }}>
        <CrossroadsArt f={f} h={540} chosen={f >= SETUP.tick ? "setup" : f >= CHOSE.tick && f < BACK.riffle ? "today" : null} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 838, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 62, lineHeight: 1.08, color: B.ink }}>You're about to send your first cold email campaign.</div>
      <div style={{ position: "absolute", left: CHOICE_A.x, top: CHOICE_A.y }}>
        <Choice label="Send it all today" sub="from willowrig.co" tone="red" icon="storm" w={860} state={{ hot: aHot, tick: aTick, fill: aFill, strike }} />
        {subLine > 0 && f < CHOSE.tick ? <div style={{ position: "absolute", left: 192, top: 166, width: 340 * subLine, height: 6, background: B.red, borderRadius: 3 }} /> : null}
      </div>
      <div style={{ position: "absolute", left: CHOICE_B.x, top: CHOICE_B.y }}>
        <Choice label="Set it up properly" sub="take the slow road" tone="green" icon="sun" w={860} state={{ hot: bHot, tick: bTick, fill: bFill }} />
      </div>
    </>
  );
};

const outcome = (head: string, title: string, art: ReactNode, color: string = B.ink) => (
  <>
    <RunningHead text={head} color={color === B.ink ? B.inkSoft : color} />
    <PageTitle text={title} y={140} size={112} color={color} />
    <div style={{ position: "absolute", left: ART.x, top: ART.y }}>{art}</div>
    <Folio />
  </>
);

const renderPage = (id: PageId, f: number): ReactNode => {
  switch (id) {
    case "choice":
      return choicePage(f);
    case "storm":
      return outcome(
        "the storm road",
        "All of it, today.",
        <StormArt f={f} fly={flyTimes.map((t) => tween(f, t, t + 26, LIN))} spam={f >= STORM.spam ? snap(f, STORM.spam) : 0} />,
      );
    case "invoice": {
      const drop = tween(f, INVOICE.drop, INVOICE.land, EASE.inOut);
      const landed = f >= INVOICE.land ? snap(f, INVOICE.land) : 0;
      return (
        <>
          {outcome("the storm road", "The invoices too.", <StormArt f={f} fly={flyTimes.map(() => 1)} spam={1} sign={false} dim={0.12} />)}
          <Place x={lerp(560, 540, drop)} y={lerp(560, 960, drop) + Math.sin(drop * Math.PI * 3) * 20} rot={lerp(-18, 8, drop) + Math.sin(drop * 9) * 6} s={lerp(1, 0.78, drop)}>
            <Invoice w={380} stamp={landed} />
          </Place>
        </>
      );
    }
    case "rush0":
      return <RushPage k={0} />;
    case "rush1":
      return <RushPage k={1} />;
    case "end": {
      const fall = tween(f, END.page + 2, END.stamp, EASE.in);
      const pin = f >= END.pin ? snap(f, END.pin) : 0;
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(201,48,42,0.05) 30%, rgba(201,48,42,0.3) 100%)" }} />
          <svg width={PAGE.w} height={PAGE.h} style={{ position: "absolute", left: 0, top: 0 }}>
            {END_ENVS.map(([x, y, r], i) => (
              <Env key={i} x={x} y={y} w={170} rot={r} tone="#F1CFC8" />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150 }}>
            <EndTitle text="THE END" color={B.red} p={f >= RACE[2]! ? snap(f, RACE[2]!) : 0} size={236} />
          </div>
          <Place x={500} y={lerp(-420, 800, fall)} rot={lerp(-25, -6, fall)} s={lerp(1.2, 1, fall) * (1 + 0.04 * (f >= END.stamp ? 1 - snap(f, END.stamp) : 0))} o={fall > 0 ? 1 : 0}>
            <div style={{ position: "relative" }}>
              <Invoice w={560} stamp={1} />
              {pin > 0 ? (
                <div style={{ position: "absolute", left: 220, top: -50, transform: `scale(${1.8 - 0.8 * pin})`, opacity: Math.min(1, pin * 3) }}>
                  <Pin s={1} />
                </div>
              ) : null}
            </div>
          </Place>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1186, textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 84, color: B.redDeep, opacity: tween(f, END.pin, END.pin + 12) }}>Bad ending.</div>
        </>
      );
    }
    case "domains":
      return outcome(
        "the sunny road",
        "Separate domains.",
        <DomainsArt f={f} boards={DOMAINS.boards.map((t) => (f >= t ? settle(f, t) : 0))} cold={tween(f, DOMAINS.cold, DOMAINS.cold + 10)} />,
      );
    case "warm":
      return outcome("the sunny road", "A slow warm-up.", <WarmArt f={f} climb={tween(f, WARM.climb, LIMIT.turn + 4, EASE.inOut)} flags={WARM.flags.map((t) => (f >= t ? settle(f, t) : 0))} />);
    case "limit":
      return outcome(
        "the sunny road",
        "A daily limit.",
        <LimitArt f={f} sign={f >= LIMIT.sign ? settle(f, LIMIT.sign) : 0} pass={LIMIT.pass.map((t) => tween(f, t, t + 14, EASE.inOut))} shut={tween(f, LIMIT.shut, LIMIT.shut + 8, EASE.inOut)} />,
      );
    case "home":
      return outcome(
        "the sunny road",
        "Kept out of it.",
        <HomeArt f={f} mail={tween(f, HOME.turn + 14, HOME.turn + 38, EASE.inOut)} lock={tween(f, HOME.lock, HOME.lock + 10)} shield={f >= HOME.shield ? snap(f, HOME.shield) : 0} />,
      );
    case "good": {
      const card = f >= GOOD.reply ? settle(f, GOOD.reply) : 0;
      const stamp = f >= GOOD.stamp ? snap(f, GOOD.stamp) : 0;
      return (
        <>
          <RunningHead text="the sunny road" />
          <PageTitle text="A little later" y={140} size={112} p={1 - Math.min(1, stamp * 2)} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 128, display: "flex", justifyContent: "center" }}>
            <Stamp text="GOOD ENDING" color={B.green} p={stamp} size={100} rot={-3} />
          </div>
          <div style={{ position: "absolute", left: ART.x, top: ART.y }}>
            <MeadowArt f={f} sun={tween(f, GOOD.turn, GOOD.reply, EASE.inOut)} flag={tween(f, GOOD.land, GOOD.land + 10, EASE.out)} letter={tween(f, GOOD.sun, GOOD.reply + 4, EASE.inOut)} />
          </div>
          {card > 0 ? (
            <Place x={lerp(560, 500, card)} y={lerp(640, 600, card)} rot={lerp(8, -2, card)} s={lerp(0.3, 1, card)} o={Math.min(1, card * 3)}>
              <div style={{ position: "relative" }}>
                <ReplyCard name="Daniel Okafor" initials="DO" subject="Re: quick question about onboarding" lines={["Sounds good.", "Send me a time."]} w={860} tick={f >= GOOD.land + 6 ? snap(f, GOOD.land + 6) : 0} />
                <div style={{ position: "absolute", left: 60, top: -46 }}>
                  <Pin color={B.green} />
                </div>
              </div>
            </Place>
          ) : null}
          <Folio />
        </>
      );
    }
  }
};

const Props: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Place x={1000} y={1790} rot={0}>
      <Mug r={240} f={f} />
    </Place>
    <Place x={170} y={1690} rot={-14}>
      <Die size={170} pips={5} />
    </Place>
    <Place x={-140} y={1960} rot={9}>
      <NotePad w={430} f={f} />
    </Place>
    <Place x={560} y={1980} rot={-4}>
      <Eraser w={280} />
    </Place>
    <Place x={780} y={-150} rot={6}>
      <Eraser w={240} />
    </Place>
    <Place x={1240} y={300} rot={74}>
      <NotePad w={400} f={f} />
    </Place>
  </>
);

const BackProps: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Place x={1010} y={1720} rot={0}>
      <Mug r={240} f={f} />
    </Place>
    <Place x={80} y={1700} rot={-14}>
      <Die size={170} pips={3} />
    </Place>
    <PencilAt x={150} y={-110} rot={-4} />
    <Place x={1180} y={-60} rot={-12}>
      <div style={{ transform: "scale(0.62)" }}>
        <ReplyCard name="Daniel Okafor" initials="DO" subject="Re: quick question about onboarding" lines={["Sounds good.", "Send me a time."]} w={860} />
      </div>
    </Place>
  </>
);

const Book: React.FC<{ f: number }> = ({ f }) => {
  const st = bookAt(f);
  const tug = f >= BACK.tug && f < BACK.riffle + 34 ? Math.sin(Math.min(1, (f - BACK.tug) / 34) * Math.PI) : 0;
  const onChoice = st.under === "choice" && !st.sheet;
  const pen = penAt(f);
  const red = st.under !== "choice" && ORDER.indexOf(st.under) <= ORDER.indexOf("end") ? 1 : 0;
  return (
    <>
      <BookBed pagesLeft={1 + ORDER.indexOf(st.under) * 0.15} pagesRight={1.6 - ORDER.indexOf(st.under) * 0.12} />
      <div style={{ position: "absolute", left: -PAGE.w, top: 0 }}>
        <Page side="left">
          <Verso seed={ORDER.indexOf(st.under)} />
        </Page>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <Page side="right">{renderPage(st.under, f)}</Page>
      </div>
      {!onChoice ? <Ribbon onPage={false} tug={tug} f={f} /> : null}
      {st.sheet ? <TurningSheet p={st.sheet.p} front={renderPage(st.sheet.front, f)} back={<Verso seed={7} />} /> : null}
      {onChoice ? <Ribbon onPage tug={tug} f={f} /> : null}
      <PencilAt x={pen.x} y={pen.y} rot={pen.rot} lift={pen.lift} />
      {red > 0 && f >= STORM.spam ? <div style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h, background: "rgba(150,20,10,0.06)", pointerEvents: "none" }} /> : null}
    </>
  );
};

const Cover: React.FC<{ f: number }> = ({ f }) => {
  const free = settle(f, OFFER.free);
  const url = settle(f, OFFER.url);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.pay + 16, EASE.out);
  const sweep = ((f - OFFER.cut) % 90) / 90;
  return (
    <div style={{ position: "absolute", left: -30, top: -35 }}>
      <BackCover>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 380 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          <Deboss size={190}>Start free</Deboss>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", justifyContent: "center" }}>
          <Deboss size={128} weight={680}>
            mailinfra.co
          </Deboss>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center" }}>
          <Deboss size={112} family={FONT.serif} weight={400} italic>
            Pay once it works.
          </Deboss>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: free, transform: `translateY(${(1 - free) * 30}px) scale(${0.94 + 0.06 * free})` }}>
          <Foil size={190} f={f} sweep={sweep}>
            Start free
          </Foil>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", flexDirection: "column", alignItems: "center", opacity: url, transform: `translateY(${(1 - url) * 24}px)` }}>
          <Foil size={128} f={f} color={B.cream} weight={680}>
            mailinfra.co
          </Foil>
          <div style={{ width: 720 * under, height: 12, background: B.gold, borderRadius: 6, marginTop: 14 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center", opacity: pay, transform: `translateY(${(1 - pay) * 20}px)` }}>
          <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 112, lineHeight: 1.02, letterSpacing: "-0.01em", color: B.goldLight, filter: "drop-shadow(3px 5px 0px rgba(0,0,0,0.35))" }}>Pay once it works.</div>
        </div>
        <div style={{ position: "absolute", left: 130, top: 1030, opacity: 0.95 }}>
          <svg width={840} height={441} viewBox="0 0 800 420">
            <path d="M 0 360 Q 200 300 400 330 Q 600 360 800 320" stroke={B.gold} strokeWidth={6} fill="none" />
            <path d="M 330 420 L 390 330 L 300 200 M 470 420 L 410 330 L 560 190" stroke={B.gold} strokeWidth={6} fill="none" />
            <rect x={388} y={70} width={24} height={270} fill={B.gold} />
            <path d="M 412 100 L 640 100 L 690 145 L 640 190 L 412 190 Z" fill={B.green} stroke={B.gold} strokeWidth={6} />
            <text x={540} y={160} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={46} fill={B.cream}>
              GOOD
            </text>
            <path d="M 388 210 L 180 210 L 130 252 L 180 294 L 388 294 Z" fill="none" stroke={B.gold} strokeWidth={6} opacity={0.55} />
            <g transform={`translate(640 ${250 + Math.sin(f * 0.08) * 8})`}>
              <rect x={-60} y={-40} width={120} height={80} rx={6} fill={B.cream} stroke={B.gold} strokeWidth={5} />
              <path d="M -60 -40 L 0 6 L 60 -40" fill="none" stroke={B.gold} strokeWidth={5} />
            </g>
          </svg>
        </div>
      </BackCover>
    </div>
  );
};

export const TwoEndings: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: B.desk }} />;

  const cam = camera(f);
  const back = f >= OFFER.cut;
  const card = f >= BRAND.card - 2 && !back ? settle(f, BRAND.card) : 0;
  const redGlow = f >= STORM.spam && f < BACK.riffle + 20 ? 0.28 * tween(f, STORM.spam, STORM.spam + 10) * (1 - tween(f, BACK.riffle, BACK.riffle + 20)) : 0;
  const warm = f >= GOOD.turn && !back ? 0.1 * tween(f, GOOD.turn, GOOD.turn + 30) : 0;

  return (
    <AbsoluteFill style={{ background: B.desk }}>
      <World cam={cam} shake={shake(f)}>
        <Desk />
        {back ? (
          <>
            <BackProps f={f} />
            <Ribbon onPage={false} f={f} />
            <Cover f={f} />
          </>
        ) : (
          <>
            <Props f={f} />
            <Book f={f} />
            {card > 0 ? (
              <Place x={500 + 40 * (1 - card)} y={lerp(2300, 1130, card)} rot={lerp(8, 1.5, card)}>
                <MailinfraCard rows={BRAND.rows.map((t) => tween(f, t, t + 8))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 8)} w={880} />
              </Place>
            ) : null}
          </>
        )}
        <LampLight x={cam.x - 380} y={cam.y - 620} r={1700} />
      </World>
      {redGlow > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, rgba(200,30,20,0) 45%, rgba(200,30,20,0.7) 100%)", opacity: redGlow }} /> : null}
      {warm > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 30%, rgba(255,220,140,1) 0%, rgba(255,220,140,0) 60%)", opacity: warm }} /> : null}
      <Vignette strength={0.4} />
      {f >= BRAND.logo && !back ? <Wordmark f={f} at={BRAND.logo} x={70} y={1760} width={230} variant="white" /> : null}
      {!back ? <BookCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

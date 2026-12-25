import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import {
  camTransform,
  GlassSheen,
  LedHub,
  LedLine,
  LedStop,
  LedTicker,
  lerpBox,
  LineBadge,
  MapKey,
  MapLabel,
  mix,
  PanelBase,
  PlatformClock,
  panelCam,
  Pill,
  pillW,
  poseAt,
  Preload,
  PulseRing,
  ReplyCard,
  SignName,
  StationSign,
  StatusLegend,
  TP,
  track,
  type Box,
  type Pt,
  type TickerRun,
} from "../kits/transit-panel-pro";
import { ARRIVE, BRAND, COLD, CTA, HELD, MAIN, NEW, ONE, TRACK, w, WORDS } from "./timing";

const O: Pt = [-200, 1200];
const J: Pt = [1900, 1200];
const S: Pt = [2120, 1200];
const K: Pt = [2040, 1340];
const IB: Pt = [2040, 2330];
const IBX = 2040;
const HUBX = 1060;
const LY = [2400, 2550, 2700];
const LC = [TP.blue, TP.orange, TP.violet];
const LN = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const PS = 64;
const MAIN_W = 72;

const TRUNK = track([O, J]);
const SPUR = track([J, S]);
const BRANCH = track([J, K, IB], 70);
const MAIN_INBOX = track([O, J, K, IB], 70);
const SIDING = track([[-300, 1330], [470, 1330], [600, 1200]], 50);
const COLD_PATH = track([[-300, 1330], [470, 1330], [600, 1200], S], 50);
const NEWL = LY.map((y) => track([[HUBX, y], [IBX, y]]));

const DECOR = [
  { t: track([[-400, 860], [1000, 860], [1340, 520], [3300, 520]], 80), c: TP.teal, stops: [[620, 860, "ARCHIVE", "above"], [1720, 520, "DRAFTS", "above"], [2350, 520, "SENT", "above"]] },
  { t: track([[2600, -400], [2600, 900], [2760, 1060], [2760, 1700], [3100, 2040], [3100, 4800]], 80), c: TP.pink, stops: [[2600, 660, "CALENDAR", "left"], [2760, 1500, "CONTACTS", "left"]] },
  { t: track([[1100, 900], [3300, 900]]), c: "#45C4E8", stops: [[1500, 900, "OUTBOX", "above"], [2250, 900, "IMPORTANT", "above"]] },
  { t: track([[-400, 1700], [200, 1700], [460, 1960], [460, 4800]], 80), c: TP.olive, stops: [[-60, 1700, "STARRED", "below"], [460, 2400, "SCHEDULED", "right"]] },
  { t: track([[-400, 1900], [760, 1900]]), c: "#E07B5A", stops: [[220, 1900, "TEMPLATES", "below"]] },
  { t: track([[-400, 3060], [2200, 3060]]), c: TP.sage, stops: [[300, 3060, "SNOOZED", "below"], [1990, 3060, "ALL MAIL", "above"]] },
  { t: track([[-400, 3780], [3300, 3780]]), c: TP.lavender, stops: [[1500, 3780, "LABELS", "below"], [2600, 3780, "FILTERS", "below"]] },
] as { t: ReturnType<typeof track>; c: string; stops: [number, number, string, string][] }[];

const RIVER = "M -400 3300 C 500 3200, 1000 3400, 1300 3600 S 2600 3900 3300 3850";
const PARKS: [number, number, number, number][] = [
  [180, 240, 560, 320],
  [2230, 1720, 380, 300],
  [1300, 4000, 700, 300],
  [-300, 2560, 600, 300],
];

const LEG = { x: 600, y: 1520, w: 1160 };
const KEY = { x: 1060, y: 2900, w: 720 };
const CLOCK = { x: 2540, y: 3260, r: 210 };
const CARD = { x: 2180, y: 2400, w: 760 };

const FLIP = COLD.everyone + 13;
const SPAMF = HELD.spam;
const SPEED = 0.25;
const GAP = 22;

const MAINP = [
  { label: "SALES", flash: TRACK.sales, pile: [1900, -70, -5], back: 1700 },
  { label: "BILLING", flash: TRACK.billing, pile: [1880, 70, 4], back: 1240 },
  { label: "HIRING", flash: TRACK.hiring, pile: [1500, -70, -3], back: 780 },
];
const MAIN_X0 = (() => {
  const xs = [1650];
  for (let i = 1; i < MAINP.length; i++) xs.push(xs[i - 1]! - (pillW(MAINP[i - 1]!.label, PS) + pillW(MAINP[i]!.label, PS)) / 2 - GAP);
  return xs;
})();
const COLD_W = pillW("COLD EMAIL", PS, false);

const dOnTrunk = (x: number) => COLD_PATH.len - (S[0] - x);
const COLD_PILE: [number, number, number] = [1460, 70, 3];
const CARS: [number, number, number][] = [
  [1800, -182, -4],
  [1840, 180, -3],
  [1650, -178, 5],
  [1690, 182, 6],
  [1500, -180, -6],
  [1540, 178, -6],
  [1420, 180, 4],
];
const CAR_W = 140;
const CAR_H = 76;
const CAR_SPEED = 20;
const carSpawn = (i: number) => COLD.brought + 4 + i * 5;
const carArrive = (i: number) => SPAMF + 14 + i * 2;

const HERO = { launch: NEW.gently - 1, arrive: ARRIVE.inbox };
const TRAINS = [
  [800, 890, 980, 1070, 1160, 1250],
  [722, 812, 902, 992, 1082, 1172, 1262],
  [748, 838, 928, 1018, 1108, 1198, 1288],
];
const T_START = HUBX + 76;
const T_END = IBX - 78;
const CARD_AT = ARRIVE.someone;

const CHUNKS: { a: number; b: number; tone?: "red" | "green"; blink?: boolean; at?: number }[] = [
  { a: 3, b: 4, at: -10 },
  { a: 5, b: 8 },
  { a: 9, b: 10 },
  { a: 11, b: 13 },
  { a: 14, b: 16 },
  { a: 17, b: 18 },
  { a: 19, b: 22 },
  { a: 23, b: 24 },
  { a: 25, b: 27 },
  { a: 28, b: 31, tone: "red" },
  { a: 32, b: 34, tone: "red", blink: true },
  { a: 35, b: 40, tone: "red" },
  { a: 41, b: 42 },
  { a: 43, b: 45 },
  { a: 46, b: 47 },
  { a: 48, b: 51 },
  { a: 52, b: 54 },
  { a: 55, b: 60 },
  { a: 61, b: 63 },
  { a: 64, b: 65, tone: "green" },
  { a: 66, b: 68, tone: "green" },
  { a: 69, b: 71, tone: "green" },
  { a: 72, b: 73 },
  { a: 74, b: 76 },
  { a: 77, b: 81 },
  { a: 82, b: 82 },
];

const toneColor = (t?: "red" | "green") => (t === "red" ? "#FF4A3D" : t === "green" ? "#4BEA8E" : TP.led);
const word = (i: number) => WORDS[i]!.text.toUpperCase();

const tickerState = (f: number) => {
  if (f >= BRAND.pay - 2) {
    const c = TP.led;
    const run = (i: number, tail = " "): TickerRun => ({ text: word(i) + tail, color: f >= w(i) - 1 ? c : mix(c, "#000000", 0.74) });
    return { rows: [[run(87), run(88, "")], [run(89), run(90, "")]], since: BRAND.pay - 2, lamp: c, blink: false, size: 112 };
  }
  if (f >= CTA) {
    const c = "#4BEA8E";
    return { rows: [[{ text: "NOW BOARDING", color: c }], [{ text: "ALL LINES", color: c }]], since: CTA - 6, lamp: c, blink: false, size: 112 };
  }
  let k = 0;
  while (k + 1 < CHUNKS.length && f >= w(CHUNKS[k + 1]!.a) - 2) k++;
  const ch = CHUNKS[k]!;
  const c = toneColor(ch.tone);
  const runs: TickerRun[] = [];
  for (let i = ch.a; i <= ch.b; i++) runs.push({ text: word(i) + (i < ch.b ? " " : ""), color: ch.at !== undefined || f >= w(i) - 1 ? c : mix(c, "#000000", 0.74) });
  return { rows: [runs], since: ch.at ?? w(ch.a) - 2, lamp: c, blink: !!ch.blink, size: 66 };
};

const SIGN_SMALL: Box = { x: 50, y: 34, w: 980, h: 212 };
const SIGN_BIG: Box = { x: 36, y: 280, w: 1008, h: 600 };
const TICK_SMALL: Box = { x: 40, y: 1114, w: 1000, h: 176 };
const TICK_BIG: Box = { x: 36, y: 944, w: 1008, h: 340 };

const flashOf = (f: number, at: number) => tween(f, at, at + 3) * (1 - tween(f, at + 4, at + 22));

const Comet: React.FC<{ f: number; at: number; dur: number }> = ({ f, at, dur }) => {
  if (f < at || f > at + dur + 6) return null;
  const p = EASE.inOut(Math.min(1, (f - at) / dur));
  const fade = 1 - tween(f, at + dur, at + dur + 6);
  const d0 = TRUNK.len * 0.3;
  const span = TRUNK.len * 0.7;
  return (
    <g opacity={fade}>
      {[0, 1, 2, 3, 4].map((k) => {
        const q = poseAt(TRUNK, d0 + (p - k * 0.025) * span);
        return <circle key={k} cx={q.x} cy={q.y} r={34 - k * 5} fill="#FFFFFF" opacity={k === 0 ? 0.95 : 0.35 - k * 0.06} />;
      })}
      <circle cx={poseAt(TRUNK, d0 + p * span).x} cy={O[1]} r={90} fill="#FFFFFF" opacity={0.12} />
    </g>
  );
};

export const ServiceAnnouncement: React.FC = () => {
  const f = useCurrentFrame();

  const cam = panelCam(f, [
    { at: 0, x: 1830, y: 1200, s: 1.6 },
    { at: ONE.all, x: 1290, y: 1200, s: 0.98, dur: 80 },
    { at: TRACK.sales - 12, x: 1660, y: 1200, s: 1.5, dur: 80 },
    { at: TRACK.sales + 40, x: 1000, y: 1200, s: 1.5, dur: 40 },
    { at: TRACK.same - 4, x: 1290, y: 1200, s: 0.98, dur: 45 },
    { at: COLD.cold - 34, x: 400, y: 1250, s: 1.45, dur: 40 },
    { at: COLD.cold + 22, x: 820, y: 1220, s: 1.35, dur: 60 },
    { at: FLIP - 6, x: 1680, y: 1200, s: 1.12, dur: 50 },
    { at: SPAMF, x: 1680, y: 1200, s: 1.16, dur: 80 },
    { at: NEW.please, x: 1400, y: 2550, s: 1.45, dur: 55 },
    { at: NEW.open, x: 1410, y: 2555, s: 1.48, dur: 80 },
    { at: MAIN.your, x: 1680, y: 1200, s: 1.2, dur: 45 },
    { at: MAIN.running + 6, x: 1600, y: 1260, s: 1.2, dur: 50 },
    { at: ARRIVE.next, x: 1800, y: 2550, s: 1.4, dur: 36 },
    { at: ARRIVE.someone - 12, x: 2520, y: 2560, s: 1.15, dur: 28 },
    { at: BRAND.these, x: 1180, y: 1840, s: 0.9, dur: 40 },
    { at: CTA - 1, x: 2300, y: 2600, s: 1.2, dur: 1 },
    { at: CTA + 2, x: 2310, y: 2605, s: 1.25, dur: 220 },
  ]);
  const drift = 1 + 0.006 * Math.sin(f / 55);
  const c = { x: cam.x + Math.sin(f / 80) * 6, y: cam.y + Math.cos(f / 95) * 5, s: cam.s * drift };
  const shakeT = f - SPAMF;
  const shakeAmp = shakeT >= 0 && shakeT < 16 ? (1 - shakeT / 16) ** 2 * 18 : 0;
  const sx = Math.sin(shakeT * 1.05) * shakeAmp;
  const sy = Math.sin(shakeT * 1.05 + 1.3) * shakeAmp * 0.6;

  const green = TP.green;
  const amber = TP.amber;
  const red = TP.red;
  const jamC = mix(mix(green, amber, tween(f, COLD.brought, COLD.brought + 10)), red, tween(f, FLIP, FLIP + 18));
  const recovered = f >= MAIN.running;
  const sweep = tween(f, MAIN.running, MAIN.running + 20, EASE.inOut);
  const branchSweep = tween(f, MAIN.running + 20, MAIN.running + 40, EASE.inOut);
  const jammed = f >= FLIP && f < MAIN.running;

  const spamLit = f < HELD.we ? 0 : f < MAIN.running ? ((f - HELD.we) % 24 < 15 ? 1 : 0.28) : 1 - tween(f, MAIN.running, MAIN.running + 10);
  const spamFlare = f >= HELD.we ? 1 - tween(f, HELD.we, HELD.we + 14) : 0;

  const newDraw = [0, 1, 2].map((i) => tween(f, NEW.please + 18 + i * 10, NEW.please + 78 + i * 10, EASE.inOut));
  const newLit = 0.6 + 0.4 * tween(f, NEW.open, NEW.open + 50);
  const hubLit = tween(f, NEW.please + 12, NEW.please + 22);
  const badgePop = [0, 1, 2].map((i) => settle(f, NEW.separate + i * 10));
  const coldOnly = tween(f, NEW.cold, NEW.cold + 10);

  const inboxFlare = f >= ARRIVE.inbox ? tween(f, ARRIVE.inbox, ARRIVE.inbox + 4) * (1 - tween(f, ARRIVE.inbox + 4, ARRIVE.inbox + 40)) : 0;
  const inboxLit = f < ARRIVE.inbox ? 0.55 : 1;

  const mainPose = (i: number) => {
    const m = MAINP[i]!;
    const x0 = MAIN_X0[i]!;
    const flowX = x0 + SPEED * Math.min(f, FLIP);
    if (!recovered) {
      if (f < FLIP) return { x: flowX, y: O[1], rot: 0, op: 1 };
      const p = tween(f, FLIP, SPAMF, EASE.inOut);
      const pb = tween(f, SPAMF - 12, SPAMF + 3, EASE.out);
      const jit = f >= SPAMF ? (random(`j${i}${Math.floor(f / 3)}`) - 0.5) * 2.4 : 0;
      return { x: flowX + (m.pile[0]! - flowX) * p + jit, y: O[1] + m.pile[1]! * pb, rot: m.pile[2]! * pb, op: 1 };
    }
    const r = tween(f, MAIN.running, MAIN.running + 24, EASE.inOut);
    const ry = tween(f, MAIN.running + 16, MAIN.running + 36, EASE.inOut);
    const d = m.back - O[0] + 2.4 * (f - MAIN.running);
    const q = poseAt(MAIN_INBOX, d);
    const op = 1 - tween(d, MAIN_INBOX.len - 90, MAIN_INBOX.len - 10);
    return { x: m.pile[0]! + (q.x - m.pile[0]!) * r, y: O[1] + m.pile[1]! + (q.y - O[1] - m.pile[1]!) * ry, rot: m.pile[2]! * (1 - ry), op };
  };

  const hiringAt372 = MAIN_X0[2]! + SPEED * FLIP;
  const coldAt = (g: number) =>
    keys(
      g,
      [
        [COLD.cold - 17, 330],
        [COLD.cold + 7, 700],
        [COLD.cold + 21, 700],
        [FLIP, dOnTrunk(hiringAt372 - (pillW("HIRING", PS) + COLD_W) / 2 - 10)],
        [SPAMF, dOnTrunk(COLD_PILE[0])],
      ],
      EASE.inOut,
    );
  const coldD = coldAt(f);
  const coldPb = tween(f, SPAMF - 12, SPAMF + 3, EASE.out);
  const coldQ = poseAt(COLD_PATH, coldD);
  const carD = (i: number, g: number): number => {
    const t0 = Math.min(g, SPAMF);
    const free = 330 + CAR_SPEED * Math.max(0, t0 - carSpawn(i));
    const lead = i === 0 ? coldAt(t0) - (COLD_W + CAR_W) / 2 - 10 : carD(i - 1, t0) - CAR_W - 10;
    return Math.min(free, lead);
  };
  const showCold = f >= COLD.cold - 17 && f < NEW.please + 40;

  const mainColor = recovered ? green : jamC;
  const pillDot = recovered ? mix(red, green, sweep) : jamC;

  const t = tickerState(f);
  const ctaP = tween(f, CTA, CTA + 14, EASE.inOut);
  const signBox = lerpBox(SIGN_SMALL, SIGN_BIG, ctaP);
  const tickBox = lerpBox(TICK_SMALL, TICK_BIG, ctaP);

  const startIn = settle(f, BRAND.start);
  const urlIn = settle(f, BRAND.url);

  const mainStatus = f < COLD.brought ? ["Good service", green] : f < FLIP ? ["Delays", amber] : f < MAIN.running ? ["Held at Spam", red] : ["Good service", green];
  const legendRows = [
    { name: "willowrig.co", color: "#1FA85E", status: mainStatus[0]!, statusColor: mainStatus[1]!, at: -20 },
    ...LN.map((n, i) => {
      const on = NEW.lines + i * 8;
      const good = f >= NEW.open + i * 6;
      return { name: n, color: LC[i]!, status: f < on ? "Planned" : good ? "Good service" : "Opening", statusColor: f < on ? "#8792A8" : good ? green : amber, at: on };
    }),
  ];

  const cs = f - CARD_AT;
  const cardLit = cs < 0 ? 0 : cs < 2 ? 0.7 : cs < 4 ? 0.3 : cs < 6 ? 0.85 : 1;
  const cardPop = cs < 0 ? 0 : settle(f, CARD_AT);

  return (
    <AbsoluteFill style={{ background: TP.acrylic, overflow: "hidden" }}>
      <Preload srcs={["r6/grain-0.png", "r6/grain-1.png", "r6/grain-2.png", "r6/grain-3.png", "r6/grain-4.png", "r6/grain-5.png", "logos/mailinfra-logo-white.svg"]} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformOrigin: "0 0", transform: camTransform(c, sx, sy) }}>
        <svg width={3800} height={5600} viewBox="-400 -400 3800 5600" style={{ position: "absolute", left: -400, top: -400, overflow: "visible" }}>
          <PanelBase x0={-400} y0={-400} w={3800} h={5600} river={RIVER} parks={PARKS} />
          {DECOR.map((d, i) => (
            <LedLine key={i} id={`dc${i}`} f={f} t={d.t} color={d.c} width={26} lit={0.72} chase={1.1} />
          ))}
          {DECOR.flatMap((d, i) =>
            d.stops.map(([x, y, label, side], k) => (
              <g key={`${i}-${k}`}>
                <LedStop x={x} y={y} color={d.c} r={22} lit={0.75} />
                <MapLabel
                  x={side === "left" ? x - 50 : side === "right" ? x + 50 : x}
                  y={side === "above" ? y - 56 : side === "below" ? y + 96 : y + 22}
                  text={label}
                  size={64}
                  anchor={side === "left" ? "end" : side === "right" ? "start" : "middle"}
                  color="#C2CCDC"
                  weight={720}
                />
              </g>
            )),
          )}

          {NEWL.map((l, i) => (
            <LedLine key={i} id={`nl${i}`} f={f} t={l} color={LC[i]!} width={52} lit={newLit} draw={newDraw[i]!} chase={newDraw[i]! >= 1 ? 1.6 + newLit : 0} />
          ))}

          <LedLine id="br" f={f} t={BRANCH} color={green} width={MAIN_W} lit={recovered ? 1 : 1 - tween(f, FLIP, FLIP + 8)} draw={recovered ? branchSweep : 1} chase={2.4} />
          <LedLine id="sp" f={f} t={SPUR} color={red} width={MAIN_W} lit={f < FLIP ? 0 : recovered ? 1 - tween(f, MAIN.running, MAIN.running + 14) : tween(f, FLIP, FLIP + 8)} jam={1} chase={-0.5} />
          <LedLine id="sd" f={f} t={SIDING} color={mainColor} width={56} lit={0.85} chase={f < COLD.brought || recovered ? 1.8 : 0.6} jam={jammed ? 1 : 0} />
          {!recovered || sweep < 1 ? <LedLine id="tk" f={f} t={TRUNK} color={recovered ? red : jamC} width={MAIN_W} lit={1} chase={f < COLD.brought ? 2.4 : f < FLIP ? 1.2 : -0.5} jam={jammed || recovered ? 1 : 0} /> : null}
          {recovered ? <LedLine id="tg" f={f} t={TRUNK} color={green} width={MAIN_W} lit={1} draw={sweep} chase={2.4} housing={false} /> : null}

          <Comet f={f} at={ONE.one - 2} dur={34} />
          <Comet f={f} at={TRACK.same - 2} dur={30} />

          <LedStop x={1150} y={O[1]} color={mainColor} r={30} />
          <LedStop x={370} y={1330} color={mainColor} r={30} />
          <LedStop x={S[0]} y={S[1]} color={red} r={48} lit={spamLit} ring={f >= HELD.we && !recovered ? "#FFD2CC" : "#F4F7FB"} />
          {spamFlare > 0 ? <PulseRing x={S[0]} y={S[1]} p={tween(f, HELD.we, HELD.we + 24)} color={red} r={260} /> : null}
          <MapLabel x={2170} y={1060} text="SPAM" size={96} anchor="end" color={TP.red} lit={f < HELD.we ? 0.55 : spamLit} weight={800} />
          <MapLabel x={1150} y={1110} text="PLATFORM A" size={64} anchor="middle" lit={0.85} />
          <MapLabel x={370} y={1446} text="PLATFORM B" size={64} anchor="middle" lit={0.85} />
          <LineBadge x={700} y={1310} text="willowrig.co" color={mainColor} size={60} />

          <LedHub x={HUBX} y1={2340} y2={2760} w={100} color="#FFFFFF" lit={hubLit} core={0.04} />
          <MapLabel x={1010} y={2262} text="COLD EMAIL ONLY" size={64} lit={coldOnly} />
          {LN.map((n, i) => (
            <LineBadge key={n} x={1140} y={LY[i]! - 86} text={n} color={LC[i]!} pop={badgePop[i]!} size={60} lit={newLit} />
          ))}

          <line x1={IBX + 70} y1={2560} x2={CARD.x + 10} y2={2560} stroke={mix("#3A4252", TP.green, cardLit)} strokeWidth={12} strokeLinecap="round" opacity={cardPop * (1 - tween(f, CTA - 8, CTA))} />
          <LedHub x={IBX} y1={2330} y2={2770} w={124} color="#DFFFEA" lit={inboxLit} flare={inboxFlare} core={f < ARRIVE.inbox ? 0.06 : 0.85} />
          <PulseRing x={IBX} y={2550} p={tween(f, ARRIVE.inbox, ARRIVE.inbox + 30)} color="#BFFFD8" r={360} />
          <MapLabel x={1985} y={2322} text="INBOX" size={92} anchor="end" lit={0.6 + 0.4 * tween(f, ARRIVE.inbox, ARRIVE.inbox + 8)} weight={800} color="#F2FFF6" />

          <PlatformClock f={f} x={CLOCK.x} y={CLOCK.y} r={CLOCK.r} />
          {TRAINS.flatMap((list, li) =>
            list.map((t0) => {
              if (f < t0) return null;
              const x = T_START + 3.2 * (f - t0);
              if (x >= T_END) return null;
              const op = tween(f, t0, t0 + 10) * (1 - tween(x, T_END - 60, T_END));
              return <Pill key={`${li}-${t0}`} x={x} y={LY[li]!} fill={LC[li]!} text="#FFFFFF" w={150} h={76} glyph scale={0.7 + 0.3 * tween(f, t0, t0 + 10)} opacity={op} />;
            }),
          )}
          {f >= HERO.launch
            ? (() => {
                const x = keys(f, [[HERO.launch, T_START], [HERO.arrive, T_END]], EASE.inOut);
                const op = tween(f, HERO.launch, HERO.launch + 10) * (1 - tween(f, HERO.arrive + 26, HERO.arrive + 40));
                return <Pill x={x} y={LY[0]!} fill={TP.blue} text="#FFFFFF" w={176} h={88} glyph opacity={op} flash={flashOf(f, HERO.arrive)} />;
              })()
            : null}

          {showCold
            ? CARS.map((car, i) => {
                const sp = carSpawn(i);
                if (f < sp) return null;
                const target = dOnTrunk(car[0]);
                const d = carD(i, f);
                const arr = carArrive(i);
                const q = poseAt(COLD_PATH, f < SPAMF ? d : d + (target - d) * tween(f, SPAMF, arr, EASE.out));
                const pb = tween(f, arr - 10, arr + 2, EASE.out);
                const jit = f >= arr ? (random(`cj${i}${Math.floor(f / 3)}`) - 0.5) * 2.4 : 0;
                return <Pill key={i} x={q.x + jit} y={q.y + car[1] * pb} rot={car[2] * pb} fill="#E5352F" text="#FFFFFF" w={CAR_W} h={CAR_H} glyph />;
              })
            : null}
          {showCold ? <Pill x={coldQ.x} y={coldQ.y + COLD_PILE[1] * coldPb} rot={COLD_PILE[2] * coldPb} label="COLD EMAIL" size={PS} fill="#E5352F" text="#FFFFFF" scale={0.6 + 0.4 * snap(f, COLD.cold - 17)} flash={flashOf(f, COLD.cold)} /> : null}
          {f < CTA
            ? [2, 1, 0].map((i) => {
                const m = MAINP[i]!;
                const p = mainPose(i);
                return <Pill key={m.label} x={p.x} y={p.y} rot={p.rot} label={m.label} size={PS} dot={pillDot} flash={flashOf(f, m.flash)} opacity={p.op} />;
              })
            : null}
        </svg>
        <StatusLegend f={f} x={LEG.x} y={LEG.y} w={LEG.w} title="LINE STATUS" logoAt={BRAND.mailinfra} rows={legendRows} />
        <MapKey
          x={KEY.x}
          y={KEY.y}
          w={KEY.w}
          title="MAP KEY"
          rows={[
            { kind: "stop", label: "Station", color: "#8FB4FF" },
            { kind: "hub", label: "Interchange", color: "#FFFFFF" },
            { kind: "train", label: "Train", color: TP.blue },
            { kind: "held", label: "Service held", color: TP.red },
          ]}
        />
        <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - tween(f, CTA - 8, CTA) }}>
        <ReplyCard
          x={CARD.x}
          y={CARD.y}
          w={CARD.w}
          lit={cardLit}
          pop={cardPop}
          name="Grace Okafor"
          initials="GO"
          subject="Re: quick question about onboarding"
          body="Great timing. Can we talk this week?"
          tag="Replied"
        />
        </div>
      </div>

      <GlassSheen cx={c.x * c.s} cy={c.y * c.s} />

      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx * 0.4}px, ${sy * 0.4}px)` }}>
        <StationSign
          f={f}
          box={signBox}
          pages={[
            { at: 0, tone: green, node: <SignName text="WILLOWRIG.CO" bullets={[green]} /> },
            { at: HELD.we, tone: red, blink: true, node: <SignName text="SPAM" bullets={[red]} /> },
            { at: NEW.please + 7, tone: TP.blue, node: <SignName text="NEW LINES" bullets={LC} /> },
            { at: MAIN.your + 5, tone: green, node: <SignName text="WILLOWRIG.CO" bullets={[green]} /> },
            { at: ARRIVE.next + 1, tone: "#7DFFB2", node: <SignName text="INBOX" bullets={[...LC, green]} /> },
            {
              at: BRAND.mailinfra,
              tone: TP.blue,
              node: (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 50, paddingBottom: 8 }}>
                  <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 470 }} />
                </div>
              ),
            },
            {
              at: CTA,
              tone: green,
              node: (
                <div style={{ position: "absolute", left: 0, top: 0, width: SIGN_BIG.w - 24, height: SIGN_BIG.h - 24, transformOrigin: "0 0", transform: `scale(${(signBox.h - 24) / (SIGN_BIG.h - 24)})`, padding: "0 60px 26px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 270 }} />
                  <div style={{ marginTop: 22, fontFamily: FONT.display, fontWeight: 720, fontSize: 168, letterSpacing: "-0.045em", lineHeight: 1, color: "#FFFFFF", transform: `scale(${1 + 0.04 * startIn * (1 - tween(f, BRAND.start + 8, BRAND.start + 20))})`, transformOrigin: "0 50%", textShadow: "0 0 30px rgba(190,220,255,0.35)" }}>Start free</div>
                  <div style={{ marginTop: 26, fontFamily: FONT.display, fontWeight: 680, fontSize: 116, letterSpacing: "-0.04em", lineHeight: 1, color: mix("#3F8F68", "#7CF2B2", urlIn), textShadow: `0 0 ${26 * urlIn}px rgba(80,240,150,0.45)` }}>mailinfra.co</div>
                </div>
              ),
            },
          ]}
        />
        <LedTicker f={f} id="tkr" box={tickBox} rows={t.rows} since={t.since} size={t.size} lamp={t.lamp} blink={t.blink} pitch={f >= CTA ? 8 : 6} />
      </div>

      <Vignette strength={0.5} color="2,4,10" />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

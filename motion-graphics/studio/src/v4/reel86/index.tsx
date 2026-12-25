import type { ReactNode } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import {
  Board,
  type Cam,
  CardBack,
  CardFront,
  Chunky,
  Cracks,
  Dust,
  GoldFace,
  gripPoint,
  Hand,
  InkStamp,
  handState,
  type HandSeg,
  heroCam,
  heroSpot,
  IconDomain,
  IconLimit,
  IconMonday,
  IconSplit,
  IconSubject,
  IconWarm,
  InvoiceSheet,
  LitPrint,
  MarkerNote,
  MarkerRing,
  MiniFlame,
  MiniLimit,
  MiniSplit,
  PanelFace,
  type Pose,
  type PoseKey,
  poseAt,
  ReplyFace,
  rig,
  rowCam,
  rowCenter,
  rowY,
  shakeAt,
  Sparks,
  squashAt,
  Stage,
  Sticker,
  StudioLight,
  Table,
  TB,
  TextureWait,
  TILE_S,
  tileAt,
} from "../kits/tier-board-pro";
import { Captions, EASE, FONT, Grain, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, C, CTA, D, F, HIDE, HOOK, R, S, WORDS } from "./timing";

const SENDING = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const WIDE: Cam = { x: 540, y: 1080, s: 0.92 };
const HERO_C = heroCam(rowCenter(3) - 230);
const HERO_D = heroCam(rowCenter(4) - 230);
const HERO_F = heroCam(rowCenter(5) - 230);
const HERO_S = heroCam(1000);
const ROW_C = rowCam(3);
const ROW_D = rowCam(4);
const ROW_F = rowCam(5, 1.4, 1000);
const ROW_S = rowCam(0);
const FOOT: Cam = { x: 540, y: 3077, s: 1.08 };
const deckPose = (i: number): Pose => ({ x: 800 + i * 3, y: 2960 - i * 7, s: 0.8, r: -5 + i * 1.2, lift: 0.15, flip: 1 });
const DECK_IDS = ["setup", "warm", "split", "domain", "monday"];

const camAt = (f: number) =>
  rig(f, WIDE, [
    { at: HOOK.push, dur: 80, x: 540, y: 1110, s: 0.97 },
    { at: C.pick - 4, dur: 28, ...HERO_C },
    { at: C.drop, dur: 18, ...ROW_C },
    { at: C.land + 18, dur: 70, s: ROW_C.s + 0.03 },
    { at: D.pick - 4, dur: 28, ...HERO_D },
    { at: D.drop, dur: 18, ...ROW_D },
    { at: D.land + 18, dur: 70, s: ROW_D.s + 0.03 },
    { at: F.pick - 4, dur: 28, ...HERO_F },
    { at: F.invoice - 10, dur: 60, s: 1.14 },
    { at: F.drop - 2, dur: 16, ...ROW_F },
    { at: F.land + 20, dur: 50, s: ROW_F.s + 0.03 },
    { at: S.up, dur: 45, ...HERO_S },
    { at: S.drop, dur: 18, ...ROW_S },
    { at: R.rise - 4, dur: 20, ...HERO_S },
    { at: R.fly, dur: 16, ...ROW_S },
    { at: BRAND.at + 2, dur: 22, ...HERO_S },
    { at: CTA.at - 6, dur: 66, ...FOOT },
    { at: CTA.works + 4, dur: 100, s: 1.1, ease: (t: number) => t },
  ]);

const offscreen = (cam: Cam, dx = 380, r = 16): Pose => {
  const h = heroSpot(cam);
  return { x: h.x + dx, y: h.y + 1150, s: 1, r, lift: 1, flip: 1 };
};

const SPOT_C = heroSpot(HERO_C);
const SPOT_D = heroSpot(HERO_D);
const SPOT_F = heroSpot(HERO_F);
const SPOT_S = heroSpot(HERO_S);
const T_C = tileAt(3, 0);
const T_D = tileAt(4, 0);
const T_F = tileAt(5, 0);
const T_S = tileAt(0, 0);
const T_R = tileAt(0, 1);

type Card = { id: string; row: number; start: Pose; keys: PoseKey[]; land: number[]; power?: number; hideFrom?: number };

const CARDS: Card[] = [
  {
    id: "subject",
    row: 3,
    start: { x: 720, y: 1830, s: 0.78, r: 9, lift: 0.7, flip: 1 },
    keys: [{ at: C.pick }, { at: C.pick + 20, ...SPOT_C, s: 1, r: -2, lift: 1, flip: 0, ease: EASE.out }, { at: C.drop, r: -3 }, { at: C.drop + 4, y: SPOT_C.y - 24, s: 1.03, ease: EASE.out }, { at: C.land, ...T_C, s: TILE_S, r: -1.5, lift: 0, ease: EASE.in }],
    land: [C.land],
  },
  {
    id: "monday",
    row: 4,
    start: deckPose(4),
    keys: [{ at: D.pick }, { at: D.pick + 18, ...SPOT_D, s: 1, r: 2, flip: 0, ease: EASE.out }, { at: D.drop, r: 3 }, { at: D.drop + 4, y: SPOT_D.y - 24, s: 1.03, ease: EASE.out }, { at: D.land, ...T_D, s: TILE_S, r: 1.5, lift: 0, ease: EASE.in }],
    land: [D.land],
  },
  {
    id: "domain",
    row: 5,
    start: deckPose(3),
    keys: [
      { at: F.pick },
      { at: F.pick + 18, ...SPOT_F, s: 1, r: -2, flip: 0, ease: EASE.out },
      { at: F.invoice },
      { at: F.invoice + 8, y: SPOT_F.y + 30, r: 2, ease: EASE.out },
      { at: F.lift },
      { at: F.drop, y: SPOT_F.y - 46, s: 1.05, r: -3, ease: EASE.out },
      { at: F.land, ...T_F, s: TILE_S, r: -2.5, lift: 0, ease: EASE.in },
    ],
    land: [F.land],
    power: 1.7,
  },
  {
    id: "split",
    row: 0,
    start: offscreen(HERO_S, 380, 14),
    keys: [
      { at: S.one },
      { at: S.one + 18, ...SPOT_S, s: 1, r: -1, flip: 0, ease: EASE.out },
      { at: S.two + 4 },
      { at: S.two + 18, x: SPOT_S.x - 36, y: SPOT_S.y - 42, s: 0.95, r: -5 },
      { at: S.three + 4 },
      { at: S.three + 18, x: SPOT_S.x - 70, y: SPOT_S.y - 82, s: 0.9, r: -8 },
      { at: S.square },
      { at: S.square + 8, ...SPOT_S, s: 1, r: 0 },
    ],
    land: [],
    hideFrom: S.flip + 6,
  },
  {
    id: "warm",
    row: 0,
    start: offscreen(HERO_S, 420, 18),
    keys: [{ at: S.two }, { at: S.two + 18, ...SPOT_S, s: 1, r: 1, flip: 0, ease: EASE.out }, { at: S.three + 4 }, { at: S.three + 18, x: SPOT_S.x - 36, y: SPOT_S.y - 42, s: 0.95, r: -4 }, { at: S.square }, { at: S.square + 8, ...SPOT_S, s: 1, r: 0 }],
    land: [],
    hideFrom: S.flip + 6,
  },
  {
    id: "setup",
    row: 0,
    start: offscreen(HERO_S, 360, 12),
    keys: [
      { at: S.three },
      { at: S.three + 18, ...SPOT_S, s: 1, r: -1, flip: 0, ease: EASE.out },
      { at: S.square },
      { at: S.square + 8, ...SPOT_S, r: 0 },
      { at: S.flip },
      { at: S.flip + 12, flip: 1, s: 1.04 },
      { at: S.drop },
      { at: S.land, ...T_S, s: TILE_S, r: -1, lift: 0, ease: EASE.in },
      { at: BRAND.at + 4 },
      { at: BRAND.at + 22, ...SPOT_S, s: 1, r: 0, lift: 1, flip: 2, ease: EASE.out },
      { at: BRAND.back },
      { at: BRAND.down, ...T_S, s: TILE_S, r: -1, lift: 0, flip: 3, ease: EASE.in },
    ],
    land: [S.land, BRAND.down],
    power: 1.2,
  },
  {
    id: "reply",
    row: 0,
    start: { x: SPOT_S.x - 140, y: SPOT_S.y + 1250, s: 1, r: -14, lift: 1, flip: 0 },
    keys: [{ at: R.rise }, { at: R.hero, ...SPOT_S, s: 1, r: 2, ease: EASE.out }, { at: R.fly }, { at: R.fly + 7, x: 690, y: 560, s: 0.62, r: 8, lift: 0.6, ease: EASE.out }, { at: R.land, ...T_R, s: TILE_S, r: 2.5, lift: 0, ease: EASE.in }],
    land: [R.land],
    power: 0.8,
  },
  {
    id: "more1",
    row: -1,
    start: { x: 230, y: 4500, s: 0.7, r: -20, lift: 1, flip: 0 },
    keys: [{ at: CTA.more[0] }, { at: CTA.more[0] + 18, x: 250, y: 3640, s: 0.7, r: -9, lift: 0, ease: EASE.out }],
    land: [CTA.more[0] + 18],
    power: 0.6,
  },
  {
    id: "more2",
    row: -1,
    start: { x: 850, y: 4550, s: 0.7, r: 22, lift: 1, flip: 0 },
    keys: [{ at: CTA.more[1] }, { at: CTA.more[1] + 18, x: 830, y: 3660, s: 0.7, r: 9, lift: 0, ease: EASE.out }],
    land: [CTA.more[1] + 18],
    power: 0.6,
  },
  {
    id: "more3",
    row: -1,
    start: { x: 540, y: 4600, s: 0.7, r: -6, lift: 1, flip: 0 },
    keys: [{ at: CTA.more[2] }, { at: CTA.more[2] + 18, x: 545, y: 3600, s: 0.72, r: 2, lift: 0, ease: EASE.out }],
    land: [CTA.more[2] + 18],
    power: 0.6,
  },
];

const poseOf = (c: Card, f: number) => poseAt(f, c.start, c.keys);
const cardById = (id: string) => CARDS.find((c) => c.id === id)!;

const HANDS: HandSeg[] = [
  { from: -100, grab: -60, release: C.land, to: C.land + 18, at: (f) => gripPoint(poseOf(cardById("subject"), f)) },
  { from: D.pick - 12, grab: D.pick, release: D.land, to: D.land + 18, at: (f) => gripPoint(poseOf(cardById("monday"), f)) },
  { from: F.pick - 12, grab: F.pick, release: F.land, to: F.land + 18, at: (f) => gripPoint(poseOf(cardById("domain"), f)) },
  { from: S.one - 12, grab: S.one, release: S.one + 20, to: S.one + 36, at: (f) => gripPoint(poseOf(cardById("split"), f)) },
  { from: S.two - 12, grab: S.two, release: S.two + 20, to: S.two + 36, at: (f) => gripPoint(poseOf(cardById("warm"), f)) },
  { from: S.three - 12, grab: S.three, release: S.three + 20, to: S.three + 34, at: (f) => gripPoint(poseOf(cardById("setup"), f)) },
  { from: S.square - 10, grab: S.square, release: S.land, to: S.land + 18, at: (f) => gripPoint(poseOf(cardById("setup"), f)) },
];

const faces = (id: string, f: number): ReactNode[] => {
  switch (id) {
    case "subject":
      return [<CardFront key="a" accent={["#7484A6", "#46536F"]} icon={<IconSubject f={f} />} title={["Boring", "subject line"]} size={88} />, <CardBack key="b" />];
    case "monday":
      return [<CardFront key="a" accent={["#F6B454", "#D9822B"]} icon={<IconMonday />} title={["Sent on", "a Monday"]} size={100} />, <CardBack key="b" />];
    case "domain":
      return [<CardFront key="a" accent={["#F0685A", "#B0261C"]} icon={<IconDomain f={f} label="willowrig.co" />} title={["Main", "domain"]} size={112} />, <CardBack key="b" />];
    case "split":
      return [<CardFront key="a" accent={["#3CC3B2", "#16806F"]} icon={<IconSplit domains={SENDING} f={f} at={S.one + 12} />} title={["Separate", "domains"]} size={104} />, <CardBack key="b" />];
    case "warm":
      return [<CardFront key="a" accent={["#FF9F55", "#D9632A"]} icon={<IconWarm f={f} fill={0.12 + 0.5 * tween(f, S.two + 12, S.two + 70, EASE.inOut)} />} title={["Warmed up,", "slowly"]} size={100} />, <CardBack key="b" />];
    case "setup": {
      const gold = <GoldFace key="g" icons={[<MiniSplit key="s" />, <MiniFlame key="f" />, <MiniLimit key="l" />]} glint={f >= S.easy - 4 && f <= S.easy + 16 ? (f - S.easy + 4) / 20 : -1} />;
      return [<CardFront key="a" accent={["#55CB82", "#1E8E4F"]} icon={<IconLimit fill={0.18 + 0.77 * tween(f, S.three + 14, S.three + 44, EASE.out)} />} title={["Under safe", "limits"]} size={100} />, gold, <PanelFace key="p" f={f} at={BRAND.at + 14} domains={SENDING} />, gold];
    }
    case "reply":
      return [<ReplyFace key="a" name="Priya Nair" initial="P" subject="Re: quick question" body={["Agreed.", "Let's talk", "this week."]} />];
    case "more1":
      return [<ReplyFace key="a" name="Daniel Okafor" initial="D" subject="Re: quick question" body={["Yes. Send", "me the", "details."]} tone={["#7D8BE0", "#4A55A8"]} />];
    case "more3":
      return [<ReplyFace key="a" name="Arjun Mehta" initial="A" subject="Re: quick question" body={["Love this.", "Call next", "week?"]} tone={["#55CB82", "#1E8E4F"]} />];
    default:
      return [<ReplyFace key="a" name="Maya Chen" initial="M" subject="Re: quick question" body={["Perfect", "timing.", "Let's chat."]} tone={["#F6B454", "#C9701F"]} />];
  }
};

const edgeOf = (id: string, f: number) => {
  if (id === "setup") return { edge: f >= S.flip + 6 ? "#9A6A12" : TB.edge, thick: f >= S.flip + 6 ? 34 : 16 };
  if (id === "domain") return { edge: TB.edge, thick: f >= F.invoice ? 26 : 16 };
  if (id.startsWith("more") || id === "reply") return { edge: "#C8D0D6", thick: 16 };
  return { edge: TB.edge, thick: 16 };
};

const Invoice: React.FC<{ f: number }> = ({ f }) => {
  if (f < F.invoice - 4) return null;
  const p = tween(f, F.invoice - 4, F.invoice + 6, EASE.in);
  const bounce = f >= F.invoice + 6 ? Math.sin((f - F.invoice - 6) * 1.3) * Math.pow(Math.max(0, 1 - (f - F.invoice - 6) / 12), 2) * 0.06 : 0;
  return (
    <div style={{ position: "absolute", left: 410 + (1 - p) * 420, top: -120 - (1 - p) * 260, transform: `rotate(${14 + 20 * (1 - p)}deg) scale(${1 + 0.4 * (1 - p) + bounce})`, opacity: Math.min(1, p * 3) }}>
      <InvoiceSheet w={270} />
    </div>
  );
};

const CardView: React.FC<{ c: Card; f: number }> = ({ c, f }) => {
  if (c.hideFrom !== undefined && f >= c.hideFrom) return null;
  const pose = poseOf(c, f);
  const held = pose.lift;
  const falling = c.land.some((l) => f > l - 13 && f < l) ? 1 : 0;
  const wob = held * (Math.sin(f / 9) * 1.4 + Math.sin(f / 17) * 0.8);
  const squash = c.land.reduce((m, l) => m + squashAt(f, l, c.power ?? 1), 0);
  const { edge, thick } = edgeOf(c.id, f);
  return (
    <Chunky
      pose={{ ...pose, r: pose.r + wob }}
      faces={faces(c.id, f)}
      squash={squash}
      bend={held * 4 * Math.sin(f / 11) + falling * 9}
      sway={held * 5 * Math.sin(f / 14)}
      edge={edge}
      thick={thick}
      extra={c.id === "domain" ? <Invoice f={f} /> : undefined}
    />
  );
};

const landed = (c: Card, f: number) => {
  if (c.hideFrom !== undefined && f >= c.hideFrom) return false;
  const started = f >= (c.keys[0]?.at ?? 0) || c.start.lift < 0.01;
  return started && poseOf(c, f).lift <= 0.001;
};

const WOBBLES = [
  { row: 3, at: C.land, amp: 9 },
  { row: 4, at: D.land, amp: 9 },
  { row: 5, at: F.land, amp: 30, len: 28 },
  { row: 0, at: S.land, amp: 12 },
  { row: 0, at: R.land, amp: 6 },
  { row: 0, at: BRAND.down, amp: 5 },
];

export const HonestRankings: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const shake = shakeAt(f, [
    { at: C.land, amp: 6 },
    { at: D.land, amp: 6 },
    { at: F.land, amp: 22, len: 18 },
    { at: S.land, amp: 10 },
    { at: R.land, amp: 4 },
    { at: CTA.more[0] + 18, amp: 3 },
    { at: CTA.more[1] + 18, amp: 3 },
  ]);
  const hand = handState(f, HANDS);
  const hidden = HIDE.some(([a, b]) => f >= a && f < b);
  const noteOut = CTA.at - 12;

  const rowCards = (row: number) => CARDS.filter((c) => c.row === row && landed(c, f)).map((c) => <CardView key={c.id} c={c} f={f} />);
  const flying = CARDS.filter((c) => c.row >= 0 && !landed(c, f) && (f >= (c.keys[0]?.at ?? 0) - 1 || c.id === "subject"));
  const tableCards = CARDS.filter((c) => c.row < 0 && f >= (c.keys[0]?.at ?? 0));

  const rows: Partial<Record<number, ReactNode>> = {
    0: (
      <>
        {rowCards(0)}
        <MarkerNote f={f} at={S.easy} lines={["easily"]} x={566} y={rowY(0) + 96} size={80} color={TB.gold} outAt={R.rise} rot={-6} />
        <Sparks f={f} at={S.land} x={T_S.x} y={T_S.y} n={30} spread={460} />
        <Sparks f={f} at={R.land} x={T_R.x} y={T_R.y} n={16} spread={280} colors={["#FFFFFF", TB.greenLight, TB.gold]} />
        <Dust f={f} at={S.land} x={T_S.x} y={rowY(0) + 330} spread={220} n={10} color="255,226,150" />
      </>
    ),
    3: (
      <>
        {rowCards(3)}
        <Dust f={f} at={C.land} x={T_C.x} y={rowY(3) + 330} />
        <MarkerNote f={f} at={C.note} lines={["not the", "problem"]} x={572} y={rowY(3) + 80} size={68} outAt={noteOut} />
      </>
    ),
    4: (
      <>
        {rowCards(4)}
        <Dust f={f} at={D.land} x={T_D.x} y={rowY(4) + 330} />
        <MarkerNote f={f} at={D.note} lines={["nobody", "cares"]} x={576} y={rowY(4) + 80} size={68} rot={3} outAt={noteOut} />
      </>
    ),
    5: (
      <>
        {f >= F.land ? <div style={{ position: "absolute", left: 40, top: rowY(5) + 200, width: 1000, height: 700, background: `radial-gradient(ellipse 520px 330px at 40% 30%, rgba(229,72,60,${(0.3 + 0.06 * Math.sin((f - F.land) / 6)) * tween(f, F.land, F.land + 10) * (1 - tween(f, CTA.at - 30, CTA.at))}) 0%, rgba(229,72,60,0) 100%)` }} /> : null}
        <Cracks f={f} at={F.land} x={T_F.x + 100} y={T_F.y + 110} />
        {rowCards(5)}
        <Dust f={f} at={F.land} x={T_F.x} y={rowY(5) + 330} spread={360} n={18} />
        <MarkerRing f={f} at={F.note - 8} x={T_F.x} y={T_F.y} rx={196} ry={206} outAt={noteOut} />
        <InkStamp f={f} at={F.land + 8} x={320} y={2810} text="SPAM" size={120} outAt={CTA.at - 44} />
        <MarkerNote f={f} at={F.note} lines={["that's", "the one"]} x={572} y={rowY(5) + 84} size={66} color="#FF6A5A" outAt={noteOut} />
      </>
    ),
  };

  const ghost = tween(f, CTA.at - 40, CTA.at - 4);
  const footer = (
    <>
      <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: 100, top: 2708, width: 300, opacity: 0.12 * ghost + (1 - 0.12 * ghost) * tween(f, CTA.at, CTA.at + 14) }} />
      <LitPrint f={f} ghost={ghost} line={{ text: "Start free", at: CTA.at + 6, x: 94, y: 2780, size: 168 }} />
      <LitPrint f={f} ghost={ghost} line={{ text: "mailinfra.co", at: CTA.url, x: 100, y: 2968, size: 116, weight: 700 }} />
      <div style={{ position: "absolute", left: 104, top: 3094, width: 700 * tween(f, CTA.url + 4, CTA.url + 20), height: 8, borderRadius: 4, background: TB.gold, boxShadow: "0 0 18px rgba(244,196,67,0.6)" }} />
      <LitPrint f={f} ghost={ghost} line={{ text: "Pay once it works.", at: CTA.pay, x: 100, y: 3112, size: 96, font: "serif", color: TB.gold, glow: "244,196,67" }} />
    </>
  );

  const header = (
    <Sticker f={f} at={HOOK.sticker} x={884} y={398} size={256}>
      <div style={{ textAlign: "center", color: "#3A2604", marginTop: -6 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 42, letterSpacing: "0.06em" }}>RANKED</div>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 76, lineHeight: 0.95 }}>honestly.</div>
      </div>
    </Sticker>
  );

  return (
    <AbsoluteFill style={{ background: TB.room }}>
      <TextureWait />
      <Stage cam={cam} shake={shake}>
        <Table />
        <Board
          f={f}
          cam={cam}
          title={["Why nobody's", "replying"]}
          flares={[
            { row: 3, at: C.land },
            { row: 4, at: D.land },
            { row: 5, at: F.land, power: 1.5 },
            { row: 0, at: S.top, power: 0.8 },
            { row: 0, at: S.land, power: 1.3 },
            { row: 0, at: R.land, power: 0.7 },
          ]}
          glows={[
            { row: 5, at: F.land, color: "229,72,60" },
            { row: 0, at: S.land, color: "255,200,70" },
          ]}
          wobbles={WOBBLES}
          rows={rows}
          header={header}
          footer={footer}
        />
        {DECK_IDS.map((id, i) => {
          const c = cardById(id);
          if (f >= (c.keys[0]?.at ?? 0)) return null;
          return <Chunky key={`deck-${id}`} pose={deckPose(i)} faces={[<CardBack key="b" />]} />;
        })}
        {tableCards.map((c) => (
          <CardView key={c.id} c={c} f={f} />
        ))}
        {flying.map((c) => (
          <CardView key={c.id} c={c} f={f} />
        ))}
        {hand ? <Hand x={hand.x} y={hand.y} s={hand.s} grip={hand.grip} r={hand.r} opacity={hand.opacity} /> : null}
      </Stage>
      <StudioLight />
      {!hidden ? <Captions f={f} words={WORDS} voAt={0.2} y={1190} size={56} color="#FFFFFF" dim="rgba(255,255,255,0.42)" panel="rgba(12,12,14,0.88)" /> : null}
      <Wordmark f={f} at={BRAND.at} x={800} y={292} width={210} variant="white" />
      <Vignette strength={0.24} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

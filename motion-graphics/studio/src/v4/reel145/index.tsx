import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  cellBox,
  ClueColumn,
  clueLayout,
  type ClueSpec,
  CoffeeCup,
  CoffeeRing,
  ColumnText,
  camAt,
  type Entry,
  FountainPen,
  type Geo,
  Grid,
  InkLayer,
  inkEntry,
  linePts,
  loopPts,
  type Mark,
  measure,
  MorningLight,
  Napkin,
  Newsprint,
  panelBoxes,
  penAt,
  PhoneFlat,
  PuzzleHeader,
  type Rest,
  script,
  type Shot,
  SponsorPanel,
  stroke,
  Table,
  tickPts,
  World,
  XW,
} from "../kits/crossword-pro";
import { EASE, FONT, Grain, snap, tween, Vignette } from "../kits/premium";
import { BRAND, CLUE1, CLUE2, DURATION, FIX, HOOK, INV, LAST, MAIN, OFFER, REPLY, SPAM } from "./timing";

const GEO: Geo = { x: 40, y: 320, cell: 124, rows: 11, cols: 9 };

const E = {
  main: { word: "MAINDOMAIN", r: 0, c: 0, dir: "D" },
  inbox: { word: "INBOX", r: 0, c: 4, dir: "A" },
  invoices: { word: "INVOICES", r: 0, c: 4, dir: "D" },
  warm: { word: "WARMUP", r: 1, c: 2, dir: "D" },
  domains: { word: "DOMAINS", r: 4, c: 0, dir: "A" },
  limits: { word: "LIMITS", r: 5, c: 7, dir: "D" },
  spam: { word: "SPAM", r: 7, c: 4, dir: "A" },
} satisfies Record<string, Entry>;
const ENTRIES: Entry[] = Object.values(E);

const SPEC: ClueSpec = {
  x: 1210,
  y: 330,
  w: 630,
  size: 44,
  sections: [
    {
      title: "ACROSS",
      clues: [
        { n: 2, lines: ["Where the next", "email lands"] },
        { n: 4, lines: ["The fix"] },
        { n: 6, lines: ["Where emails go when", "they're all sent from", "one domain"] },
      ],
    },
    {
      title: "DOWN",
      clues: [
        { n: 1, lines: ["What you never use", "for cold email"] },
        { n: 2, lines: ["What else goes", "there with them"] },
        { n: 3, lines: ["The fix, part two"] },
        { n: 5, lines: ["The fix, part three"] },
      ],
    },
  ],
};

const PANEL = { x: 1200, y: 1420, w: 650, h: 430, rows: ["Sending domains set up", "Warm-up on", "Main domain kept safe"] };
const CUP = { x: 1525, y: 1635, r: 330 };
const PHONE = { x: 700, y: 2250, w: 470, rot: -5 };
const CTA = { free: { x: 110, y: -590, size: 190 }, url: { x: 120, y: -405, size: 150 }, pay: { x: 128, y: -250, size: 110 } };
const TITLE = { x: 70, y: 10, size: 190 };

const PRIYA = { name: "Priya Nair", initials: "PN", subject: "Re: quick question about onboarding", body: "Love this. Coffee next week?" };
const DANIEL = { name: "Daniel Okafor", initials: "DO", subject: "Re: quick question about onboarding", body: "Yes, send me a few times." };

const WEATHER =
  "Bright start across town with a light breeze by noon. Cafés along the river expect a busy morning as the sun stays out until late afternoon. A few clouds drift in after lunch, nothing that should spoil a walk. Evening turns cool, so bring a light jacket. Tomorrow looks much the same, clear and calm, with the best light just after sunrise. ";

const build = () => {
  const L = clueLayout(SPEC);
  const line = (section: number, n: number, i: number) => L.lines.find((l) => l.section === section && l.n === n && l.i === i)!;
  const under = (id: string, at: number, dur: number, section: number, n: number, i: number) => {
    const l = line(section, n, i);
    return stroke(id, at, dur, linePts(l.x0 - 4, l.y + 12, l.x1 + 6, l.y + 9, id, 3), 7, XW.blue);
  };
  const done = new Set<string>();
  const marks: Mark[] = [];
  const titleW = measure("Cold Email", TITLE.size, 850, FONT.ui) - TITLE.size * 0.055 * 10;
  marks.push(stroke("title", HOOK.title, 20, linePts(TITLE.x + 4, TITLE.y + 278, TITLE.x + titleW, TITLE.y + 272, "title", 5), 10, XW.blue));
  marks.push(under("c6a", CLUE1.lines[0], 24, 0, 6, 0), under("c6b", CLUE1.lines[1], 24, 0, 6, 1), under("c6c", CLUE1.lines[2], 12, 0, 6, 2));
  marks.push(...inkEntry(GEO, E.spam, SPAM.ink, SPAM.step, XW.red, done));
  marks.push(under("c2a", CLUE2.lines[0], 16, 1, 2, 0), under("c2b", CLUE2.lines[1], 14, 1, 2, 1));
  marks.push(...inkEntry(GEO, E.invoices, INV.ink, INV.step, XW.red, done));
  const s = cellBox(GEO, 7, 4);
  marks.push(stroke("sloop", INV.loop, 16, loopPts(s.cx, s.cy, 84, 80, "sloop"), 8, XW.red));
  marks.push(under("c4", FIX.line, 12, 0, 4, 0));
  marks.push(...inkEntry(GEO, E.domains, FIX.domains, FIX.step, XW.blue, done));
  marks.push(...inkEntry(GEO, E.warm, FIX.warm, FIX.step, XW.blue, done));
  marks.push(...inkEntry(GEO, E.limits, FIX.limits, FIX.step, XW.blue, done));
  marks.push(under("c1a", MAIN.lines[0], 22, 1, 1, 0), under("c1b", MAIN.lines[1], 16, 1, 1, 1));
  marks.push(...inkEntry(GEO, E.main, MAIN.ink, MAIN.step, XW.blue, done));
  const top = cellBox(GEO, 0, 0);
  const bot = cellBox(GEO, 9, 0);
  marks.push(stroke("strike", MAIN.strike, 14, linePts(top.cx + 4, top.y + 16, bot.cx - 6, bot.y + GEO.cell - 14, "strike", 10), 11, XW.red));
  marks.push(under("c2xa", LAST.lines[0], 18, 0, 2, 0), under("c2xb", LAST.lines[1], 14, 0, 2, 1));
  marks.push(...inkEntry(GEO, E.inbox, LAST.ink, LAST.step, XW.green, done));
  const a = cellBox(GEO, 0, 4);
  const b = cellBox(GEO, 0, 8);
  marks.push(stroke("iloop", LAST.loop, 18, loopPts((a.cx + b.cx) / 2, a.cy, (b.cx - a.cx) / 2 + 58, 84, "iloop", 1.08), 9, XW.green));
  panelBoxes(PANEL.x, PANEL.y, PANEL.rows.length).forEach((bx, i) => {
    marks.push(stroke(`tick${i}`, BRAND.ticks[i]!, 9, tickPts(bx.x + bx.s / 2, bx.y + bx.s / 2, bx.s * 1.1), 9, XW.blue));
  });
  marks.push(script("free", OFFER.free, 26, "Start free", CTA.free.x, CTA.free.y, CTA.free.size, XW.blue, -3));
  marks.push(script("url", OFFER.url, 34, "mailinfra.co", CTA.url.x, CTA.url.y, CTA.url.size, XW.blue, -2));
  const urlW = [..."mailinfra.co"].reduce((sum, ch) => sum + measure(ch, CTA.url.size), 0);
  marks.push(stroke("uline", OFFER.under, 11, linePts(CTA.url.x, CTA.url.y + 34, CTA.url.x + urlW, CTA.url.y + 6, "uline", 6), 11, XW.green));
  marks.push(script("pay", OFFER.pay, 34, "Pay once it works.", CTA.pay.x, CTA.pay.y, CTA.pay.size, XW.blue, -2));
  const mid = (section: number, n: number, count: number) => (line(section, n, 0).y + line(section, n, count - 1).y) / 2 - 20;
  const shots: Shot[] = [
    { at: 0, x: 520, y: 600, z: 1.15, cut: true, push: 0 },
    { at: HOOK.push, dur: 70, x: 515, y: 590, z: 1.18 },
    { at: CLUE1.cam, dur: 40, x: 1520, y: mid(0, 6, 3), z: 1.55 },
    { at: SPAM.cam, dur: 38, x: 598, y: 930, z: 1.0 },
    { at: CLUE2.cam, dur: 36, x: 1520, y: mid(1, 2, 2), z: 1.55 },
    { at: INV.cam, dur: 30, x: 598, y: 900, z: 1.0 },
    { at: FIX.cam, dur: 24, x: 1520, y: mid(0, 4, 1) + 80, z: 1.55 },
    { at: FIX.row, dur: 24, x: 482, y: 1090, z: 1.22 },
    { at: FIX.wide, dur: 34, x: 598, y: 1000, z: 1.0 },
    { at: MAIN.clue, dur: 34, x: 1520, y: mid(1, 1, 2), z: 1.55 },
    { at: MAIN.cam, dur: 30, x: 430, y: 960, z: 1.05 },
    { at: LAST.clue, dur: 32, x: 1520, y: mid(0, 2, 2) + 120, z: 1.55 },
    { at: LAST.cam, dur: 34, x: 610, y: 780, z: 0.96 },
    { at: REPLY.cut, x: PHONE.x - 6, y: 2200, z: 1.9, cut: true },
    { at: BRAND.cam, dur: 26, x: 1520, y: 1800, z: 1.45 },
    { at: OFFER.cut, dur: 36, x: 560, y: -380, z: 1.04 },
    { at: OFFER.pull, dur: 60, x: 600, y: -60, z: 0.98, push: 0.00012 },
  ];
  const rests: Rest[] = [{ from: INV.loop + 18, to: FIX.line - 20, x: 1010, y: 1560 }, { from: REPLY.cut - 2, to: BRAND.ticks[0] - 14, x: 1150, y: 1320 }, { from: OFFER.rest, to: DURATION + 10, x: 980, y: -150 }];
  return { L, marks, shots, rests };
};

export const InboxSolved: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  const scene = useMemo(() => (ready ? build() : null), [ready]);
  if (!scene) return <AbsoluteFill style={{ background: XW.paper }} />;

  const cam = camAt(f, scene.shots);
  const pen = penAt(f, scene.marks, scene.rests);
  const lit = tween(f, REPLY.lit, REPLY.lit + 6);
  const card = f >= REPLY.card ? snap(f, REPLY.card) : 0;
  const card2 = f >= REPLY.second ? snap(f, REPLY.second) : 0;
  const buzz = f >= REPLY.lit && f < REPLY.lit + 14 ? Math.sin(f * 2.6) * 3 * (1 - (f - REPLY.lit) / 14) : 0;
  const cupOut = tween(f, BRAND.cup, BRAND.cup + 26, EASE.inOut);

  return (
    <AbsoluteFill style={{ background: XW.woodDeep }}>
      <World cam={cam}>
        <Table x={-3000} y={-3000} w={8000} h={8000} />
        <Newsprint x={-440} y={-1060} w={2480} h={3480} crease={[1623]} />
        <CoffeeRing x={1150} y={-520} r={150} seed="top" o={0.8} />
        <ColumnText x={-400} y={330} w={390} head="Weather" body={WEATHER.repeat(3)} lines={30} />
        <PuzzleHeader x={TITLE.x} y={TITLE.y} w={1770} kicker="Today's puzzle" title="Cold Email" size={TITLE.size} />
        <Grid geo={GEO} entries={ENTRIES} />
        <ClueColumn spec={SPEC} />
        <SponsorPanel x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} headline="fills in the hard ones." rows={PANEL.rows.map((text) => ({ text }))} />
        <CoffeeRing x={1760} y={1470} r={130} seed="panel" o={0.9} />
        <ColumnText x={90} y={1740} w={1040} head="Answers tomorrow" body={WEATHER.repeat(2)} lines={10} />
        <ColumnText x={1200} y={1900} w={650} head="Word of the day" body="Deliverability. How often your email reaches the inbox instead of the spam folder. Best discussed over a second coffee, ideally before the invoices go out. Say it slowly, it has seven syllables and no shortcuts. " lines={9} size={34} />
        <InkLayer f={f} marks={scene.marks} />
        <PhoneFlat x={PHONE.x} y={PHONE.y} w={PHONE.w} rot={PHONE.rot} lit={lit} cards={[{ notice: PRIYA, p: card }, { notice: DANIEL, p: card2 }]} buzz={buzz} />
        <Napkin x={CUP.x + cupOut * 1100} y={CUP.y - cupOut * 60} w={780} h={560} rot={-4} />
        <CoffeeCup x={CUP.x + cupOut * 1100} y={CUP.y - cupOut * 60} r={CUP.r} f={f} />
        <FountainPen s={pen} />
        <MorningLight x={-1500} y={-2000} w={5000} h={6000} f={f} />
      </World>
      <Vignette strength={0.3} color="30,16,6" />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

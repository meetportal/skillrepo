import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { EASE, FONT, Grain, settle, tween, Vignette } from "../kits/premium";
import {
  BrandResult,
  camAt,
  type CamKey,
  Column,
  countAt,
  CtaResult,
  DeskFront,
  DomainSigns,
  Dropdown,
  FixCard,
  HistoryRow,
  Laptop,
  LoadDiagram,
  NS,
  Page,
  ReplyResult,
  ReplyRow,
  Room,
  SandTimer,
  SearchBox,
  SearchCaptions,
  SpeedDial,
  SuggestRow,
  tilesFor,
  TopResult,
  TrickResult,
  WallTile,
  worldStyle,
} from "../kits/night-search-pro";
import {
  BRAND,
  CAPTIONS,
  CARDS,
  CTA,
  CTA_CARD,
  CTA_ENTER,
  DIAGRAM,
  DURATION,
  FIX,
  FIX_ENTER,
  FIX_Q,
  HOOK,
  MORNING,
  OLD_Q,
  PAY,
  PRESSES,
  RESULT,
  SUGG,
  TYPE1,
  TYPE2,
  TYPE3,
  WALL,
} from "./timing";

const CLOSE = { s: 1.03, x: 900, y: 690 };
const HOME = { x: 900, y: 820 };

const PATH: CamKey[] = [
  { at: 0, s: 1.05, x: 900, y: 684 },
  { at: HOOK.pushEnd, ...CLOSE },
  { at: WALL.pull, s: 1.045, x: 900, y: 686 },
  { at: WALL.pullEnd, s: 0.047, x: 900, y: 820 },
  { at: WALL.push, s: 0.044, x: 900, y: 820 },
  { at: WALL.pushEnd, ...CLOSE },
  { at: FIX.out, s: 1.04, x: 900, y: 688 },
  { at: MORNING.pull, s: 1.045, x: 900, y: 686 },
  { at: MORNING.pullEnd, s: 0.66, x: 900, y: 770 },
  { at: MORNING.push, s: 0.675, x: 900, y: 772 },
  { at: MORNING.pushEnd, ...CLOSE },
  { at: DURATION, s: 1.055, x: 900, y: 692 },
];

const lastBefore = (times: number[], f: number) => {
  let t = -99;
  for (const x of times) if (x <= f) t = x;
  return t;
};

const caretFor = (times: number[], f: number) => (f - lastBefore(times, f) < 9 ? "solid" : "blink");

const SUGGESTIONS = [
  { text: "go to spam", hot: "spam" },
  { text: "get no replies", hot: "no replies" },
  { text: "stop working", hot: "stop working" },
];

const HookPage: React.FC<{ f: number }> = ({ f }) => {
  const n = countAt(TYPE1.times, f);
  const text = f < HOOK.clear ? OLD_Q : TYPE1.text.slice(0, n);
  const caret = f < HOOK.clear ? "blink" : caretFor([HOOK.clear, ...TYPE1.times], f);
  const hist = 1 - tween(f, SUGG.histOut, SUGG.histOut + 10, EASE.inOut);
  const wipe = tween(f, HOOK.clear, HOOK.clear + 12, EASE.inOut);
  const shown = SUGG.rows.filter((at) => f >= at).length;
  return (
    <Page>
      <Column top={80}>
        <SearchBox f={f} text={text} size={100} caret={caret} selected={f >= HOOK.select && f < HOOK.clear} open />
        <Dropdown>
          {hist > 0 ? (
            <>
              <div style={{ height: 70 * hist, overflow: "hidden", padding: "0 50px", display: "flex", alignItems: "flex-end", fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: NS.muted, opacity: hist }}>Recent searches</div>
              <HistoryRow text="cold emails going to spam" when="an hour ago" p={hist} h={150 + 24 * wipe} />
              <HistoryRow text="why are my emails in spam" when="last night" p={hist} h={150 + 24 * wipe} />
              <HistoryRow text="cold email no replies fix" when="yesterday" p={Math.min(hist, wipe)} h={174} />
            </>
          ) : null}
          {SUGGESTIONS.map((s, k) => (
            <SuggestRow key={s.text} prefix="why do my cold emails" text={s.text} hot={s.hot} p={f < SUGG.rows[k]! ? 0 : settle(f, SUGG.rows[k]!)} hotP={tween(f, SUGG.hot[k]!, SUGG.hot[k]! + 10)} active={shown === k + 1} />
          ))}
          <div style={{ height: 18 }} />
        </Dropdown>
      </Column>
    </Page>
  );
};

const topResult = (f: number) => (
  <TopResult
    f={f}
    at={RESULT.top}
    openAt={RESULT.open}
    words={[
      { text: "It's", at: RESULT.words[0] },
      { text: "your", at: RESULT.words[1] },
      { text: "setup.", at: RESULT.words[2], accent: true },
    ]}
    snippet="Not your copy. Not your list."
    snippetAt={RESULT.snippet}
    diagramAt={DIAGRAM.grow}
    footer="One domain, doing everything."
    footerAt={DIAGRAM.footer}
    diagram={
      <LoadDiagram
        f={f}
        nodeAt={DIAGRAM.node}
        overAt={DIAGRAM.over}
        loads={[
          { label: "Cold email", kind: "mail", at: DIAGRAM.loads[0], x: 140, y: 262 },
          { label: "Invoices", kind: "receipt", at: DIAGRAM.loads[1], x: 732, y: 262 },
          { label: "Hiring", kind: "person", at: DIAGRAM.loads[2], x: 290, y: 422 },
          { label: "Support", kind: "chat", at: DIAGRAM.loads[3], x: 582, y: 422 },
        ]}
      />
    }
  />
);

const ResultsPage: React.FC<{ f: number }> = ({ f }) => {
  const scroll = tween(f, DIAGRAM.grow, DIAGRAM.grow + 22, EASE.inOut) * 150;
  return (
    <Page>
      <Column top={80 - scroll} gap={30}>
        <SearchBox f={f} text={OLD_Q} size={50} />
        {f >= RESULT.top ? topResult(f) : null}
        {f >= RESULT.trick ? <TrickResult f={f} at={RESULT.trick} strikeAt={RESULT.strike} outAt={RESULT.trickOut} /> : null}
        {f >= RESULT.trick + 5 ? <TrickResult f={f} at={RESULT.trick + 5} strikeAt={RESULT.strike + 4} outAt={RESULT.open - 6} source="cold email hacks" title="Ten subject lines that always land" /> : null}
      </Column>
    </Page>
  );
};

const FixPage: React.FC<{ f: number }> = ({ f }) => {
  const grow = tween(f, FIX.grow, FIX.grow + 16, EASE.inOut);
  const shrink = tween(f, FIX_ENTER, FIX_ENTER + 14, EASE.inOut);
  const size = f < FIX_ENTER ? 50 + 68 * grow : 118 - 68 * shrink;
  const top = f < FIX_ENTER ? -70 + 320 * grow : 250 - 170 * shrink;
  const deleted = countAt(FIX.del, f);
  const typed = countAt(TYPE2.times, f);
  const text = typed > 0 ? TYPE2.text.slice(0, typed) : OLD_Q.slice(0, OLD_Q.length - deleted);
  const keys = [...FIX.del, ...TYPE2.times];
  const caret = f >= FIX_ENTER ? "none" : caretFor(keys, f);
  const out = tween(f, FIX.out, FIX.out + 9, EASE.in);
  return (
    <Page>
      <Column top={top} gap={30}>
        <SearchBox f={f} text={text} size={size} caret={caret} />
        {out < 1 ? <div style={{ transform: `translateY(${out * 900}px)`, opacity: 1 - out }}>{topResult(f)}</div> : null}
        {f >= CARDS.at[0] ? (
          <div>
            <FixCard f={f} at={CARDS.at[0]} checkAt={CARDS.check[0]} icon={<DomainSigns f={f} at={CARDS.at[0] + 4} />} title="Separate sending domains" snippet="Cold email stays off willowrig.co" />
            <FixCard f={f} at={CARDS.at[1]} checkAt={CARDS.check[1]} icon={<SandTimer f={f} at={CARDS.at[1] + 2} />} title="A slow warm-up" snippet="A little more mail each day" />
            <FixCard f={f} at={CARDS.at[2]} checkAt={CARDS.check[2]} icon={<SpeedDial f={f} at={CARDS.at[2] + 2} />} title="Safe limits" snippet="A steady pace, never a flood" />
          </div>
        ) : null}
      </Column>
    </Page>
  );
};

const LENA = { name: "Lena Park", initials: "LP", subject: "Re: quick question about onboarding", body: "Funny timing, we were just talking about this. Call next week?" };

const DayPage: React.FC<{ f: number }> = ({ f }) => {
  const grow = tween(f, CTA.grow, CTA.grow + 16, EASE.inOut);
  const shrink = tween(f, CTA_ENTER, CTA_ENTER + 14, EASE.inOut);
  const size = f < CTA_ENTER ? 50 + 50 * grow : 100 - 50 * shrink;
  const top = 80;
  const typed = countAt(TYPE3.times, f);
  const text = typed > 0 ? TYPE3.text.slice(0, typed) : FIX_Q;
  const caret = f < CTA.select ? "none" : f >= CTA_ENTER ? "none" : caretFor([CTA.select, ...TYPE3.times], f);
  const out = tween(f, CTA.out, CTA.out + 12, EASE.in);
  const label = settle(f, MORNING.wake + 2);
  return (
    <Page day>
      <Column top={top} gap={24}>
        <SearchBox f={f} text={text} size={size} caret={caret} selected={f >= CTA.select && typed === 0} day />
        {out < 1 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 16, height: 60 * (1 - out), overflow: "hidden", fontFamily: FONT.ui, fontWeight: 650, fontSize: 46, color: NS.green, letterSpacing: "-0.02em", opacity: label * (1 - out), transform: `translateX(${(1 - label) * -20}px)` }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: NS.green }} />
            One new result
          </div>
        ) : null}
        {f < CTA_CARD ? <ReplyResult f={f} at={MORNING.card} replyAt={MORNING.reply} name={LENA.name} initials={LENA.initials} subject={LENA.subject} body={LENA.body} /> : null}
        {out < 1 ? <div style={{ transform: `translateY(${out * 600}px)`, opacity: 1 - out }}><BrandResult f={f} at={BRAND.at} items={["Domains", "Warm-up", "Limits"]} /></div> : null}
        {f >= CTA_CARD ? (
          <>
            <CtaResult
              f={f}
              at={CTA_CARD}
              items={["Sending domains", "Warm-up", "Safe limits"]}
              pay={[
                { text: "Pay", at: PAY[0] },
                { text: "once", at: PAY[1] },
                { text: "it", at: PAY[2] },
                { text: "works.", at: PAY[3], accent: true },
              ]}
            />
            <ReplyRow f={f} at={CTA_CARD + 2} name={LENA.name} initials={LENA.initials} body={LENA.body} />
          </>
        ) : null}
      </Column>
    </Page>
  );
};

const Screen: React.FC<{ f: number }> = ({ f }) => {
  if (f < WALL.flip) return <HookPage f={f} />;
  if (f < FIX.out) return <ResultsPage f={f} />;
  if (f < MORNING.wake) return <FixPage f={f} />;
  return <DayPage f={f} />;
};

export const SearchTheFix: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, PATH);
  const dawn = tween(f, MORNING.dawnFrom, MORNING.dawnTo, EASE.inOut);
  const sleep = f < MORNING.wake ? 0.9 * tween(f, MORNING.sleep, MORNING.sleep + 14, EASE.inOut) : 0.9 * (1 - tween(f, MORNING.wake, MORNING.wake + 10));
  const light = (1 - sleep) * (1 - dawn * 0.5);
  const room = f < WALL.pull + 4 || f >= MORNING.pull - 2;
  const wall = f >= WALL.pull && f <= WALL.pushEnd;
  return (
    <AbsoluteFill style={{ background: NS.night, overflow: "hidden" }}>
      <div style={worldStyle(cam)}>
        {room ? <Room f={f} dawn={dawn} screen={light} /> : null}
        {wall ? tilesFor(cam, HOME).map((t) => <WallTile key={t.seed} f={f} t={t} query={OLD_Q} flipAt={WALL.flip} home={HOME} />) : null}
        <Laptop f={f} presses={PRESSES} light={light} dawn={dawn} sleep={sleep}>
          <Screen f={f} />
        </Laptop>
        {room ? <DeskFront f={f} dawn={dawn} screen={light} /> : null}
      </div>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Img key={k} src={staticFile(`r6/grain-${k}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }} />
      ))}
      <SearchCaptions f={f} lines={CAPTIONS} y={1178} />
      <Vignette strength={0.34} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

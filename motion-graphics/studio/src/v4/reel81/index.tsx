import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import {
  abs,
  BlockCursor,
  CheckRow,
  Chip,
  DeskLamp,
  DeskTop,
  DepTree,
  DOMAIN,
  keyFor,
  keyGlow,
  Laptop,
  LID_SHUT,
  MailinfraPanel,
  Mug,
  Notebook,
  PhoneFlat,
  MONO,
  NightCaptions,
  NT,
  OfficeBack,
  PhoneOnDesk,
  PromptMark,
  shakeAt,
  shownAt,
  TermWindow,
  TEXT,
  Typed,
  WarmupRow,
  worldStyle,
  type Cam,
} from "../kits/night-terminal-pro";
import { EASE, Grain, keys, settle, tween, Vignette } from "../kits/premium";
import { ASK, ASK_TEXT, CAPTIONS, CHECK, CLOSE, CTA, FIX, FIX_TEXT, HOOK, MORNING, OPEN, PHONE, TREE } from "./timing";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Key = { at: number; s: number; x: number; y: number };

const camPath = (f: number, path: Key[], ease = EASE.inOut): Cam => {
  if (f <= path[0]!.at) return path[0]!;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (f <= b.at) {
      const t = ease((f - a.at) / Math.max(1, b.at - a.at));
      const ls = lerp(Math.log(a.s), Math.log(b.s), t);
      const k = Math.abs(Math.log(b.s) - Math.log(a.s)) < 1e-4 ? t : (ls - Math.log(a.s)) / (Math.log(b.s) - Math.log(a.s));
      return { s: Math.exp(ls), x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
    }
  }
  return path[path.length - 1]!;
};

const WIDE = { s: 0.42, x: 540, y: 1240 };
const TERM = { s: 1, x: 540, y: 960 };

const NIGHT_PATH: Key[] = [
  { at: 0, s: 1.06, x: 540, y: 805 },
  { at: HOOK.reveal, s: 1.03, x: 540, y: 800 },
  { at: HOOK.revealEnd, ...WIDE },
  { at: HOOK.drift, s: 0.44, x: 540, y: 1215 },
  { at: HOOK.pushEnd, ...TERM },
  { at: CHECK.stall, ...TERM },
  { at: CHECK.stop + 10, s: 1.035, x: 540, y: 940 },
  { at: TREE.scroll + 6, ...TERM },
  { at: TREE.up, ...TERM },
  { at: TREE.rootRed + 10, s: 1.03, x: 540, y: 930 },
  { at: FIX.enter, ...TERM },
  { at: CLOSE.pull, s: 1.015, x: 540, y: 955 },
  { at: CLOSE.pullEnd, ...WIDE },
  { at: PHONE.cut, s: 0.435, x: 540, y: 1225 },
];

const MORNING_PATH: Key[] = [
  { at: OPEN.cut, s: 0.7, x: 540, y: 1420 },
  { at: OPEN.pushEnd, ...TERM },
  { at: OPEN.pushEnd + 200, s: 1.025, x: 540, y: 955 },
];

const PRESSES = [
  ...ASK_TEXT.split("").map((c, i) => ({ at: ASK.times[i]!, key: keyFor(c) })),
  { at: ASK.enter, key: "enter" },
  ...FIX_TEXT.split("").map((c, i) => ({ at: FIX.times[i]!, key: keyFor(c) })),
  { at: FIX.enter, key: "enter" },
];

const SCROLL1 = 620;
const SCROLL2 = 1272;
const SCROLL3 = 2201;

const scrollAt = (f: number) => {
  const a = tween(f, ASK.enter + 2, ASK.enter + 22, EASE.inOut) * SCROLL1;
  const b = tween(f, TREE.scroll, TREE.scroll + 22, EASE.inOut) * (SCROLL2 - SCROLL1);
  const c = tween(f, FIX.enter + 2, FIX.enter + 24, EASE.inOut) * (SCROLL3 - SCROLL2);
  return a + b + c;
};

const Row: React.FC<{ y: number; children: React.ReactNode; h?: number; style?: React.CSSProperties }> = ({ y, children, h = 90, style }) => <div style={abs(TEXT.x, y, TEXT.right - TEXT.x, h, { display: "flex", alignItems: "center", whiteSpace: "pre", ...style })}>{children}</div>;

const Q_SIZE = 84;
const Q_BREAK = ASK_TEXT.indexOf("nobody") + "nobody".length;

const NightScreen: React.FC<{ f: number }> = ({ f }) => {
  const sc = scrollAt(f);
  const askN = shownAt(ASK.times, f);
  const typingAsk = askN > 0 && f < ASK.enter;
  const askCursor = f < ASK.enter ? (typingAsk ? "solid" : "blink") : "none";
  const line1 = ASK_TEXT.slice(0, Q_BREAK);
  const line2 = ASK_TEXT.slice(Q_BREAK + 1);
  const n1 = Math.min(askN, line1.length);
  const n2 = Math.max(0, askN - Q_BREAK - 1);
  const onLine2 = askN > Q_BREAK;
  const fixN = shownAt(FIX.times, f);
  const warmP = 0.05 + 0.24 * tween(f, FIX.warm + 4, CLOSE.lid, (t) => t);
  const glow = 0.45 + 0.15 * Math.sin(f / 9);
  return (
    <TermWindow title="outbound">
      <div style={abs(0, -sc, 1080, 4400)}>
        <Row y={262}>
          <PromptMark size={64} color="rgba(255,182,72,0.6)" />
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 64, color: NT.dim }}>send --all</span>
        </Row>
        <Row y={352} h={80}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 56, color: NT.dim }}>  sent to the whole list</span>
        </Row>
        <Row y={440} h={190}>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 170, color: NT.ink, letterSpacing: "-0.02em", textShadow: "0 0 40px rgba(238,242,248,0.25)" }}>replies</span>
        </Row>
        <Row y={640} h={190}>
          <Chip text="none" size={160} bg={NT.red} ink={NT.redInk} style={{ boxShadow: `0 0 90px rgba(255,75,71,${glow})` }} />
        </Row>
        <Row y={870} h={110}>
          <PromptMark size={Q_SIZE} />
          <Typed text={line1} n={n1} size={Q_SIZE} f={f} cursor={onLine2 ? "none" : askCursor} />
        </Row>
        <Row y={980} h={110} style={{ paddingLeft: Q_SIZE * 0.6 * 2 }}>
          {onLine2 ? <Typed text={line2} n={n2} size={Q_SIZE} f={f} cursor={askCursor} /> : null}
        </Row>
        <CheckRow f={f} y={1100} size={100} label="copy" at={CHECK.copy} doneAt={CHECK.copyDone} />
        <CheckRow f={f} y={1310} size={100} label="list" at={CHECK.list} doneAt={CHECK.listDone} />
        <CheckRow f={f} y={1520} size={100} label="domain" at={CHECK.domain} doneAt={TREE.rootRed} result="risk" tone="red" stallAt={CHECK.stall} stopAt={CHECK.stop} />
        <DepTree
          f={f}
          y={1662}
          root={DOMAIN.main}
          rootAt={TREE.root}
          joinAt={TREE.join}
          rootSize={104}
          kidSize={72}
          gap={205}
          tagSize={56}
          tagsBelow
          kids={[
            { label: "cold email", at: TREE.kids[0], tag: "flagged", tagAt: TREE.flag, flag: true },
            { label: "invoices", at: TREE.kids[1], tag: "at risk", tagAt: TREE.tags[0] },
            { label: "password resets", at: TREE.kids[2], tag: "at risk", tagAt: TREE.tags[1] },
          ]}
          flagAt={TREE.flag}
          upAt={TREE.up}
          rootRedAt={TREE.rootRed}
          downAt={TREE.down}
        />
        {f >= FIX.prompt ? (
          <Row y={2437} h={110}>
            <PromptMark size={Q_SIZE} />
            <Typed text={FIX_TEXT} n={fixN} size={Q_SIZE} f={f} cursor={f < FIX.enter ? (fixN > 0 ? "solid" : "blink") : "none"} />
          </Row>
        ) : null}
        <MailinfraPanel
          f={f}
          y={2547}
          at={FIX.panel}
          size={66}
          recSize={62}
          stride={196}
          domains={[
            { name: DOMAIN.try, at: FIX.bars[0], len: FIX.barLen[0], recordsAt: FIX.records[0] },
            { name: DOMAIN.get, at: FIX.bars[1], len: FIX.barLen[1], recordsAt: FIX.records[1] },
            { name: DOMAIN.email, at: FIX.bars[2], len: FIX.barLen[2], recordsAt: FIX.records[2] },
          ]}
        />
        <WarmupRow f={f} y={3273} at={FIX.warm} p={warmP} />
      </div>
    </TermWindow>
  );
};

const typedCount = (f: number, at: number, len: number, per: number) => Math.max(0, Math.min(len, Math.floor((f - at) / per) + 1));
const pulse = (f: number, at: number) => (f >= at && f < at + 14 ? 1 + 0.05 * (1 - (f - at) / 14) : 1);

const MorningScreen: React.FC<{ f: number }> = ({ f }) => {
  const logo = settle(f, CTA.typeLogo);
  const freeN = typedCount(f, CTA.typeFree, 10, 1);
  const urlN = typedCount(f, CTA.typeUrl, 12, 1);
  const payN = typedCount(f, CTA.typePay, 8, 1.1);
  const itN = typedCount(f, CTA.typeIt, 9, 1.1);
  const under = tween(f, CTA.url, CTA.url + 14, EASE.out);
  const lastLine = itN > 0 ? 3 : payN > 0 ? 2 : urlN > 0 ? 1 : freeN > 0 ? 0 : -1;
  const hero = 124;
  const line = (at: number): React.CSSProperties => ({ transform: `scale(${pulse(f, at)})`, transformOrigin: "0% 50%" });
  return (
    <TermWindow title="outbound" tint={NT.green}>
      <Row y={282} h={120}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color: NT.ink }}>replies </span>
        <Chip text="Nora Lind" size={80} bg={NT.green} ink={NT.greenInk} style={{ boxShadow: "0 0 50px rgba(62,220,142,0.35)" }} />
      </Row>
      {f >= CTA.typeLogo ? (
        <div style={abs(TEXT.x, 438, 700, 110, { opacity: Math.min(1, logo * 1.4), transform: `translateY(${(1 - logo) * 18}px) scale(${pulse(f, CTA.logo)})`, transformOrigin: "0% 50%" })}>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ height: 100, display: "block" }} />
        </div>
      ) : null}
      <Row y={566} h={160} style={line(CTA.free)}>
        <Typed text="start free" n={freeN} size={hero} weight={800} f={f} cursor={lastLine === 0 ? "solid" : "none"} />
      </Row>
      <div style={abs(TEXT.x, 736, TEXT.right - TEXT.x, 170, line(CTA.url))}>
        <div style={{ display: "flex", alignItems: "center", height: 160 }}>
          <Typed text="mailinfra.co" n={urlN} size={hero} weight={800} color={NT.blue} f={f} cursor={lastLine === 1 ? "solid" : "none"} cursorColor={NT.blue} />
        </div>
        <div style={abs(0, 150, 12 * hero * 0.6 * under, 12, { background: NT.blue, borderRadius: 6 })} />
      </div>
      <Row y={930} h={120} style={line(CTA.pay)}>
        <Typed text="pay once" n={payN} size={100} weight={700} color={NT.green} f={f} cursor={lastLine === 2 ? "solid" : "none"} />
      </Row>
      <Row y={1050} h={120} style={line(CTA.it)}>
        <Typed text="it works." n={itN} size={100} weight={700} color={NT.green} f={f} cursor="none" />
        {lastLine === 3 ? <BlockCursor f={f - CTA.typeIt} size={100} color={NT.green} solid={f < CTA.typeIt + 16} /> : null}
      </Row>
    </TermWindow>
  );
};

const RoomScene: React.FC<{ f: number; morning: boolean }> = ({ f, morning }) => {
  const c = morning ? camPath(f, MORNING_PATH) : camPath(f, NIGHT_PATH);
  const lid = morning ? keys(f, [[OPEN.cut, LID_SHUT + 52], [OPEN.cut + 13, 0]], EASE.out) : keys(f, [[CLOSE.lid, 0], [CLOSE.shut, LID_SHUT]], EASE.in);
  const screen = morning ? 0.75 + 0.25 * tween(f, OPEN.cut, OPEN.cut + 6) : 1 - tween(f, CLOSE.lid + 14, CLOSE.shut - 4);
  const lamp = morning ? 0 : 1 - tween(f, MORNING.lampOff, MORNING.lampOff + 3);
  const dawn = morning ? 1 : tween(f, MORNING.dawn, MORNING.dawnEnd, EASE.inOut);
  const shake = morning ? { x: 0, y: 0 } : (() => {
    const a = shakeAt(f, TREE.rootRed, 10);
    const b = shakeAt(f, CLOSE.shut, 7);
    return { x: a.x + b.x, y: a.y + b.y };
  })();
  const bgS = 1 + (c.s - WIDE.s) * 0.3;
  const bgY = (c.y - WIDE.y) * 0.12;
  return (
    <AbsoluteFill style={{ background: "#07080B", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(540px, 960px) scale(${bgS}) translate(-540px, ${-960 - bgY}px)` }}>
        <OfficeBack f={f} dawn={dawn} />
      </AbsoluteFill>
      <div style={worldStyle(c, shake)}>
        <DeskTop dawn={dawn} lamp={lamp} screen={screen} />
        <DeskLamp on={lamp} dawn={dawn} />
        <Laptop lid={lid} screen={screen} dawn={dawn} lamp={lamp} keyLit={(k) => keyGlow(f, PRESSES, k)}>
          {morning ? <MorningScreen f={f} /> : <NightScreen f={f} />}
        </Laptop>
        <Notebook u={-60} d={2150} dawn={dawn} lamp={lamp} />
        <PhoneFlat u={1020} d={2050} dawn={dawn} />
        <Mug u={1480} d={1720} dawn={dawn} lamp={lamp} steam={morning ? 1 : 0} f={f} />
      </div>
    </AbsoluteFill>
  );
};

export const NobodyReplying: React.FC = () => {
  const f = useCurrentFrame();
  const phone = f >= PHONE.cut && f < OPEN.cut;
  const push = tween(f, PHONE.cut, OPEN.cut, (t) => t);
  return (
    <AbsoluteFill style={{ background: "#07080B" }}>
      {phone ? (
        <AbsoluteFill style={{ transform: `scale(${1 + push * 0.045})`, transformOrigin: "540px 760px" }}>
          <PhoneOnDesk f={f} wake={0.42 + 0.58 * tween(f, PHONE.wake, PHONE.wake + 8)} cardAt={PHONE.card} buzzAt={PHONE.card} name="Nora Lind" subject="Re: quick question" body="Funny timing, we need this. Call Monday?" day="Thursday" clock="Seven" />
        </AbsoluteFill>
      ) : (
        <RoomScene f={f} morning={f >= OPEN.cut} />
      )}
      <Vignette strength={0.3} />
      <Grain f={f} opacity={0.13} />
      <NightCaptions f={f} lines={CAPTIONS} />
    </AbsoluteFill>
  );
};

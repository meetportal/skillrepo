import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, FONT, Grain, keys, settle, tween, Vignette, Wordmark } from "../kits/premium";
import {
  BarLabel,
  BrandFace,
  Chip,
  DOMAIN,
  type Face,
  FlipCard,
  IconBlast,
  IconChest,
  IconCobweb,
  IconDays,
  IconFilter,
  IconHourglass,
  IconInvoice,
  IconShield,
  IconTowers,
  KeyArt,
  LoadBar,
  LS,
  mix,
  PauseMenu,
  PressStart,
  ReplyFace,
  type Seg,
  Spinner,
  Star,
  StatusTitle,
  type Stream,
  TipFace,
  type TitleState,
  TONE,
  Warn,
} from "../kits/loading-screen-pro";
import { BRAND, CTA, DONE, DURATION, FILTER, HOOK, INVOICE, MENU, ONCE, range, REPLY, SAFE, SPLIT, TIP, WAIT, WARM, wd } from "./timing";

const CARD = { x: 60, w: 960 };
const A1 = { cardY: 630, cardH: 460, labelY: 1118, barY: 1180, barH: 112 };
const A2 = { cardY: 620, cardH: 410, labelY: 1052, barY: 1112, barH: 100 };

const slam = (f: number, at: number, amp = 12) => {
  if (f < at || f > at + 14) return 0;
  const d = 1 - (f - at) / 14;
  return Math.sin((f - at) * 2.3) * amp * d;
};

const pre = (text: string): { text: string; at: number } => ({ text, at: -100 });

const STREAM: Stream["path"] = [
  [330, 1780],
  [560, 1560],
  [860, 1440],
  [1180, 1330],
];
const SPAM_PATH: Stream["path"] = [
  [330, 1780],
  [560, 1560],
  [920, 1520],
  [820, 1765],
];

const TOWER_TOPS: [number, number, string][] = [
  [640, 1470, LS.mint],
  [800, 1370, LS.sky],
  [960, 1470, LS.violet],
];

const streams = (f: number): Stream[] => {
  if (f < MENU.cut) {
    return [
      { path: STREAM, from: -400, to: ONCE.flip, every: 4, life: 80, color: LS.cream, size: 1.35, seed: "calm", spread: 50 },
      { path: STREAM, from: ONCE.flip, to: FILTER.flip + 10, every: 1.2, life: 60, color: LS.cream, size: 1.35, seed: "rush", spread: 80 },
      { path: SPAM_PATH, from: FILTER.flip - 1, to: MENU.cut, every: 2, life: 60, color: LS.cream, size: 1.3, seed: "spam", spread: 50 },
      { path: SPAM_PATH, from: INVOICE.refill - 20, to: MENU.cut, every: 5, life: 62, color: LS.amber, size: 1.45, seed: "inv", spread: 40 },
    ];
  }
  const list: Stream[] = TOWER_TOPS.map(([x, y, c], k) => ({ path: [[x, y - 30], [x + 60, y - 200], [x + 200, y - 260], [x + 440, y - 300]] as Stream["path"], from: SPLIT.cut - 120 + k * 11, to: DURATION, every: 26, life: 95, color: c, size: 1.25, seed: `tw${k}`, spread: 20 }));
  list.push({ path: [[1160, 1240], [900, 1300], [520, 1560], [300, 1820]], from: REPLY.flip - 10, to: DURATION, every: 22, life: 58, color: LS.gold, size: 1.25, seed: "reply", spread: 30, flap: LS.goldDeep });
  return list;
};

const spinAngle = (f: number) => {
  let a = 0;
  for (let t = 0; t < f; t++) {
    if (t < FILTER.snap) a += t >= ONCE.flip ? 11 : 6;
    else if (t < MENU.cut) a += Math.max(0, 9 * (1 - (t - FILTER.snap) / 18));
    else a += 6;
  }
  return a;
};

const act1Faces = (f: number): Face[] => {
  const { w, cardH: h } = { w: CARD.w, cardH: A1.cardH };
  return [
    { at: -100, node: <TipFace f={f} tone={TONE.tip} header="Tip" icon={<IconHourglass f={f} />} words={"Replies may take a while to load.".split(" ").map(pre)} w={w} h={h} size={60} /> },
    { at: WAIT.flip, node: <TipFace f={f} tone={TONE.tip} header="Tip" icon={<IconCobweb f={f} />} words={range(3, 12)} w={w} h={h} size={56} /> },
    { at: TIP.flip, node: <TipFace f={f} tone={TONE.pro} header="Pro tip" badge={<Star color={LS.ink} />} icon={<IconChest f={f} open={tween(f, TIP.open, TIP.open + 16)} />} words={range(13, 18)} w={w} h={h} size={66} /> },
    {
      at: ONCE.flip,
      node: (
        <TipFace
          f={f}
          tone={TONE.pro}
          header="Pro tip"
          badge={<Star color={LS.ink} />}
          icon={<IconBlast f={f} at={ONCE.flip + 2} />}
          words={range(19, 27, (i) => (i === 24 || i === 25 ? { color: LS.gold } : i >= 26 ? { color: LS.amber } : {}))}
          w={w}
          h={h}
          size={56}
          foot={<Chip text={`From ${DOMAIN.main}`} color={LS.gold} />}
        />
      ),
    },
    { at: FILTER.flip, node: <TipFace f={f} tone={TONE.warn} header="Warning" badge={<Warn color={LS.cream} />} icon={<IconFilter f={f} stamp={f < FILTER.snap ? 0 : settle(f, FILTER.snap)} />} words={range(28, 34, (i) => (i === 34 ? { color: LS.red } : {}))} w={w} h={h} size={64} /> },
    { at: INVOICE.flip, node: <TipFace f={f} tone={TONE.warn} header="Now loading in spam" badge={<Warn color={LS.cream} />} icon={<IconInvoice stamp={f < INVOICE.stamp ? 0 : settle(f, INVOICE.stamp)} />} words={range(35, 42, (i) => (i === 38 ? { color: LS.red } : {}))} w={w} h={h} size={58} /> },
  ];
};

const act2Faces = (f: number): Face[] => {
  const w = CARD.w;
  const h = A2.cardH;
  const passed = WARM.steps.filter((s) => f >= s).length;
  return [
    { at: SPLIT.cut - 10, node: <TipFace f={f} tone={TONE.tip} header="Tip" icon={<IconTowers f={f} lit={SPLIT.lit.map((t) => (f >= t ? 1 : 0))} />} words={range(45, 50)} w={w} h={h} size={60} /> },
    { at: WARM.flip, node: <TipFace f={f} tone={TONE.tip} header="Tip" icon={<IconDays f={f} n={Math.min(5, Math.ceil((passed * 5) / 10))} />} words={range(51, 56)} w={w} h={h} size={62} /> },
    { at: SAFE.flip, node: <TipFace f={f} tone={TONE.tip} header="Tip" icon={<IconShield f={f} p={tween(f, SAFE.shield, SAFE.shield + 16)} />} words={range(57, 63, (i) => (i === 58 || i === 59 ? { color: LS.gold } : {}))} w={w} h={h} size={58} foot={<Chip text={`${DOMAIN.main} stays safe`} color={LS.shield} />} /> },
    { at: REPLY.flip, node: <ReplyFace f={f} w={w} h={h} header={range(66, 69)} name="Daniel Okafor" subject="Re: quick question about onboarding" body="Perfect timing. Friday?" bodyAt={REPLY.body} /> },
    {
      at: BRAND.flip,
      node: (
        <BrandFace
          f={f}
          w={w}
          h={h}
          rows={[
            { label: DOMAIN.try, state: "Healthy", at: BRAND.rows[0] },
            { label: DOMAIN.get, state: "Healthy", at: BRAND.rows[1] },
            { label: DOMAIN.email, state: "Healthy", at: BRAND.rows[2] },
            { label: DOMAIN.main, state: "Protected", at: BRAND.rows[3], color: LS.shield },
          ]}
        />
      ),
    },
  ];
};

const TITLES: TitleState[] = [
  { at: -100, lines: [[pre("Sending...")]], color: LS.cream, size: 150 },
  { at: HOOK.still, lines: [[wd(1)], [wd(2)]], color: LS.cream, size: 146 },
  { at: ONCE.flip, lines: [[{ text: "Sending", at: ONCE.flip }], [{ text: "everything...", at: ONCE.flip + 3 }]], color: LS.cream, size: 136 },
  { at: ONCE.full, lines: [[{ text: "Finishing...", at: ONCE.full }]], color: LS.gold, size: 136 },
  { at: FILTER.snap, lines: [[{ text: "Spam.", at: FILTER.snap }]], color: LS.red, size: 200 },
];

const TITLES2: TitleState[] = [
  { at: SPLIT.cut - 10, lines: [[{ text: "Loading...", at: SPLIT.cut - 10 }]], color: LS.cream, size: 140 },
  { at: WARM.flip, lines: [[{ text: "Warming", at: WARM.flip }], [{ text: "up...", at: WARM.flip + 3 }]], color: LS.cream, size: 140 },
  { at: DONE.at, lines: [[wd(64)], [wd(65)]], color: LS.green, size: 140 },
  { at: BRAND.flip, lines: [[wd(70, { color: "#9CCBFF" }), wd(71), wd(72)], [wd(73, { color: LS.gold }), wd(74), wd(75)]], color: LS.cream, size: 104 },
];

const act1Bar = (f: number) => {
  const fill = f < FILTER.snap ? keys(f, [[0, 0.56], [ONCE.flip, 0.66], [ONCE.main, 0.8], [ONCE.rush, 0.84], [ONCE.full, 1]], (t) => t) : f < INVOICE.refill ? 1 - tween(f, FILTER.snap, FILTER.snap + 6, EASE.in) : keys(f, [[INVOICE.refill, 0], [INVOICE.refill + 30, 0.28], [MENU.cut, 0.5]], EASE.out);
  const red = f >= FILTER.snap;
  const color = red ? LS.red : LS.amber;
  const right = f >= INVOICE.flip ? "Loading in spam" : f >= FILTER.snap ? "Failed" : f >= ONCE.full ? "Finishing" : f >= ONCE.flip ? "All at once" : "Almost there";
  const left = f >= INVOICE.flip ? "Invoices" : `From ${DOMAIN.main}`;
  const ghost = f >= FILTER.snap && f < INVOICE.refill ? { from: 1, o: 1 - tween(f, FILTER.snap + 4, FILTER.snap + 24), color: LS.red } : undefined;
  const glow = f >= ONCE.full && f < FILTER.snap ? 0.35 + 0.25 * Math.sin((f - ONCE.full) * 0.12) : 0;
  return (
    <>
      <BarLabel x={CARD.x + 6} y={A1.labelY} w={CARD.w - 12} left={left} right={right} color={red ? "#FF8A80" : LS.gold} />
      <LoadBar f={f} x={CARD.x} y={A1.barY} w={CARD.w} h={A1.barH} segs={[{ fill, color }]} ghost={ghost} shake={slam(f, FILTER.snap, 14)} glow={glow} glowColor="rgba(246,164,37,0.6)" />
    </>
  );
};

const SEG_COLORS = [LS.mint, LS.sky, LS.violet];
const SEG_LABELS: [string, string][] = [
  ["trywillowrig", ".com"],
  ["getwillowrig", ".io"],
  ["willowrig", ".email"],
];

const act2Bar = (f: number, cta = false) => {
  const done = tween(f, DONE.at, DONE.full, EASE.inOut);
  const green = tween(f, DONE.full, DONE.full + 10);
  const segs: Seg[] = SEG_COLORS.map((c, i) => {
    const base = WARM.steps.reduce((s, t) => s + tween(f, t + i * 3, t + i * 3 + 7) / 12, 0);
    return { fill: base + (1 - base) * done, color: mix(c, LS.green, green), label: cta ? undefined : SEG_LABELS[i], lit: tween(f, SPLIT.lit[i]!, SPLIT.lit[i]! + 6) * (1 - green) };
  });
  const right = f >= BRAND.flip ? "Ready" : f >= DONE.at ? "Complete" : f >= SAFE.flip ? "Main domain safe" : f >= WARM.flip ? "A little each day" : "Restarting";
  const glow = f >= DONE.full ? 0.25 + 0.35 * (1 - tween(f, DONE.full, DONE.full + 40)) : 0;
  const y0 = cta ? 1152 : A2.labelY;
  return (
    <>
      <BarLabel x={CARD.x + 6} y={y0} w={CARD.w - 12} left="Cold email" right={right} color={f >= DONE.at ? "#8FF5BE" : LS.mint} />
      <LoadBar f={f} x={CARD.x} y={y0 + 60} w={CARD.w} h={cta ? 92 : A2.barH} segs={segs} glow={glow} glowColor="rgba(60,203,130,0.55)" />
    </>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const url = tween(f, CTA.cut - 2, CTA.cut + 8, EASE.out);
  const line = tween(f, CTA.url, CTA.url + 18, EASE.inOut);
  const pay = range(80, 85);
  return (
    <>
      <StatusTitle f={f} x={70} y={286} width={940} states={[{ at: CTA.cut - 10, lines: [[{ text: "Start", at: CTA.cut - 3 }, { text: "free", at: CTA.cut - 1 }]], color: LS.cream, size: 196 }]} />
      <div style={{ position: "absolute", left: 74, top: 516, overflow: "hidden", paddingBottom: 18 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 124, letterSpacing: "-0.05em", color: LS.gold, lineHeight: 1, transform: `translateY(${(1 - url) * 170}%)`, textShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>mailinfra.co</div>
        <div style={{ height: 10, borderRadius: 5, background: LS.gold, width: `${line * 100}%`, marginTop: 10 }} />
      </div>
      <div style={{ position: "absolute", left: 74, top: 690, width: 940, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 98, lineHeight: 1.02, color: LS.cream, textShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>
        {pay.map((w, k) => {
          return (
            <span key={k} style={{ display: "inline-block", marginRight: "0.22em", color: f >= w.at - 2 ? LS.cream : "rgba(255,244,226,0.38)" }}>
              {w.text}
            </span>
          );
        })}
      </div>
      <PressStart f={f} x={60} y={946} w={960} text="Press to start" p={1} />
      {act2Bar(f, true)}
    </>
  );
};

export const StillLoading: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: LS.ink }} />;

  const dawn = tween(f, MENU.dawn, SPLIT.cut + 4, EASE.inOut);
  const spam = tween(f, FILTER.snap, FILTER.snap + 26) * (1 - dawn);
  const vortex = tween(f, FILTER.filter - 4, FILTER.snap + 8, EASE.out) * (1 - dawn);
  const shield = f >= SPLIT.cut ? tween(f, SAFE.shield, SAFE.shield + 22) : 0;
  const act1 = f < MENU.cut;
  const menu = f >= MENU.cut && f < SPLIT.cut;
  const act2 = f >= SPLIT.cut && f < CTA.cut;
  const cta = f >= CTA.cut;
  const push = 1.03 + 0.015 * Math.sin(f * 0.004);
  const angle = spinAngle(f);
  const spinColor = f >= FILTER.snap && act1 ? LS.red : act1 ? LS.amber : LS.mint;

  return (
    <AbsoluteFill style={{ background: LS.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "30% 90%" }}>
        <KeyArt f={f} dawn={dawn} spam={spam} streams={streams(f)} shield={shield} towers={f >= SPLIT.cut ? 1 : 0} vortex={vortex} gate={f >= SPLIT.cut ? 0.4 : 1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,20,0.22) 0px, rgba(8,6,20,0) 240px)" }} />
      {menu ? <AbsoluteFill style={{ background: "rgba(6,4,16,0.42)" }} /> : null}
      {act1 ? (
        <>
          <StatusTitle f={f} states={TITLES} width={760} />
          <Spinner x={846} y={300} size={176} angle={angle} color={spinColor} done={0} />
          <FlipCard f={f} faces={act1Faces(f)} x={CARD.x} y={A1.cardY} />
          {act1Bar(f)}
        </>
      ) : null}
      {menu ? <PauseMenu f={f} select={MENU.select} press={MENU.press} options={["Resume", "Restart", "Quit"]} from={0} to={1} /> : null}
      {act2 ? (
        <>
          <StatusTitle f={f} states={TITLES2} width={f >= BRAND.flip ? 940 : 760} />
          {f < BRAND.flip ? <Spinner x={846} y={300} size={176} angle={angle} color={spinColor} done={tween(f, DONE.full, DONE.full + 12)} /> : null}
          <FlipCard f={f} faces={act2Faces(f)} x={CARD.x} y={A2.cardY} />
          {act2Bar(f)}
        </>
      ) : null}
      {cta ? <Cta f={f} /> : null}
      {f >= BRAND.flip - 4 ? <Wordmark f={f} at={BRAND.flip - 4} x={70} y={150} width={230} variant="white" /> : null}
      <Vignette strength={0.24} color="6,4,16" />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

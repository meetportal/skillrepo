import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, snap, tween, Vignette } from "../kits/premium";
import {
  BackWall,
  type Cam,
  ChaiGlass,
  ChitSpike,
  Counter,
  crossMarks,
  Ink,
  InkText,
  InvoiceSlip,
  JarRow,
  K,
  Ledger,
  LedgerCaptions,
  MailinfraCard,
  type Mark,
  Page,
  PAGE,
  PenHand,
  penAt,
  type Pt,
  PushPin,
  ReplyNote,
  rig,
  RubberStamp,
  Sack,
  shakeAt,
  Spectacles,
  Star,
  Tab,
  tallyMarks,
  textMark,
  textW,
  tickMark,
  underline,
  World,
} from "../kits/kirana-ledger-pro";
import { BRAND, CAPTIONS, DURATION, FIX, HIDDEN, HOOK, INV, MANA, OFFER, REPLY, ROZ, SPAM, TRUST } from "./timing";

const LIN = (t: number) => t;
const line = (k: number) => PAGE.firstLine + PAGE.line * k - 12;
const LX = PAGE.lx0 + 96;
const RX = PAGE.rx0 + 98;
const RCOL = PAGE.rx1 - 145;
const LCOL = PAGE.lx1 - 100;

const Shop: React.FC<{ children: ReactNode }> = ({ children }) => (
  <g>
    <BackWall x0={-1600} x1={1600} y0={-2400} y1={-790} />
    <JarRow x0={-820} base={-790} />
    <Counter x0={-1600} x1={1600} y0={-800} y1={900} />
    <rect x={-1600} y={900} width={3200} height={46} fill={K.woodDark} />
    <rect x={-1600} y={946} width={3200} height={1400} fill="#3A2416" />
    <Sack x={-470} y={1130} r={250} grain="rice" seed="s1" />
    <Sack x={430} y={1150} r={250} grain="dal" seed="s2" />
    {children}
  </g>
);

const REGULARS: [string, number][] = [
  ["Arjun bhai, atta", 0],
  ["Maya ji, doodh", 1],
  ["Nora ji, sabun", 2],
  ["Daniel ji, chai patti", 3],
  ["Arjun bhai, chawal", 4],
  ["Maya ji, biscuit", 5],
  ["Nora ji, namkeen", 6],
  ["Daniel ji, cheeni", 7],
];

const PRE = -200;

const LEFT_A: Mark[] = [
  textMark("la-h", "Shubh Labh", -370 - 150, line(0) - 70, 66, PRE, { color: K.red, dur: 1 }),
  ...REGULARS.flatMap(([t, k]) => [textMark(`la-${k}`, t, LX, line(k + 1), 46, PRE, { dur: 1 }), tickMark(`la-t${k}`, LCOL, line(k + 1) - 16, 50, PRE, 1)]),
];

const ITEMS = ["Chawal, poora bora", "Daal, poori bori", "Cheeni, poora dabba", "Tel, poora peepa", "Atta, poori bori", "Ghee, poora dabba", "Toffee, poora jar", "Biscuit, saare dabbe", "Sabun, poori peti"];
const tagStart = (i: number) => (i < 4 ? PRE : -6 + (i - 4) * 22);

const rightA = (): Mark[] => {
  const marks: Mark[] = [
    textMark("ra-h", "Naya grahak", RX, line(0) - 64, 74, PRE, { dur: 1 }),
    underline("ra-hu", RX, RX + textW("Naya grahak", 74), line(0) - 44, PRE, 1, K.red, 6),
  ];
  ITEMS.forEach((t, i) => {
    marks.push(textMark(`ra-i${i}`, t, RX, line(i + 1), 48, PRE, { dur: 1 }));
    marks.push(textMark(`ra-u${i}`, "udhaar", RCOL, line(i + 1), 42, tagStart(i), { dur: i < 4 ? 1 : 12, color: K.red }));
  });
  const y1 = line(10) + 4;
  const y2 = line(12) - 6;
  marks.push(textMark("ra-b1", "Poora saamaan,", RX, y1, 74, HOOK.poora, { dur: 18 }));
  marks.push(textMark("ra-b2", "udhaar!", RX, y2, 112, HOOK.udhaar, { dur: 18, color: K.red }));
  const uw = textW("udhaar!", 112);
  marks.push(underline("ra-bu1", RX - 6, RX + uw + 10, y2 + 22, HOOK.udhaar + 19, 5, K.red, 7));
  marks.push(underline("ra-bu2", RX + 10, RX + uw + 20, y2 + 40, HOOK.udhaar + 25, 5, K.red, 7));
  marks.push(...crossMarks("ra-x", { x0: RX - 20, y0: line(0) - 20, x1: PAGE.rx1 - 40, y1: y2 + 40 }, MANA.cross, 7, K.red, 24));
  const mw = textW("MANA!", 250);
  marks.push(textMark("ra-mana", "MANA!", 375 - mw / 2, -90, 250, MANA.word, { dur: 18, color: K.red, rot: -9, halo: true }));
  return marks;
};

const fitTo = (text: string, size: number, max: number) => Math.min(size, (size * max) / textW(text, size));
const BIG_TALLY = (id: string, x: number, bottom: number, n: number, at: number, dur: number) => tallyMarks(id, x, bottom, n, at, dur, K.ink, 108, 28, 58, 10);
const SPAM_ROWS = [-190, -50, 170, 310, 450];

const leftB = (): Mark[] => {
  const hs = fitTo("Spam filter", 152, 550);
  const marks: Mark[] = [
    textMark("lb-h", "Spam filter", LX, -560, hs, PRE, { dur: 1 }),
    underline("lb-hu", LX, LX + textW("Spam filter", hs), -528, PRE, 1, K.red, 9),
    textMark("lb-s", "bhi Lala ji jaisa", LX, -425, fitTo("bhi Lala ji jaisa", 102, 570), PRE, { dur: 1 }),
    textMark("lb-n", "Naya domain:", LX, -305, fitTo("Naya domain:", 92, 600), PRE, { dur: 1 }),
  ];
  const t0 = SPAM.cut + 2;
  const per = (SPAM.listEnd - t0) / (SPAM_ROWS.length - 1);
  SPAM_ROWS.forEach((b, r) => {
    const at = r === 0 ? PRE : t0 + (r - 1) * per;
    marks.push(...BIG_TALLY(`lb-t${r}`, LX + 10, b, 15, at, r === 0 ? 1 : per - 1));
  });
  marks.push(...crossMarks("lb-x", { x0: LX - 30, y0: -370, x1: PAGE.lx1 - 50, y1: 470 }, SPAM.mana, 6, K.red, 26));
  return marks;
};

const NAYA_UNDERLINE = (f: number) => {
  const hs = fitTo("Naya domain:", 92, 600);
  const m = underline("lb-nu", LX, LX + textW("Naya domain:", hs), -282, SPAM.naya + 2, 8, K.red, 7);
  return <Ink marks={[m]} f={f} />;
};

const rightB = (): Mark[] => {
  const hs = fitTo("willowrig.co", 140, 600);
  const marks: Mark[] = [
    textMark("rb-h", "willowrig.co", RX, -560, hs, PRE, { dur: 1 }),
    underline("rb-hu", RX, RX + textW("willowrig.co", hs), -528, PRE, 1, K.ink, 8),
    textMark("rb-s", "company ka domain", RX, -440, fitTo("company ka domain", 76, 590), PRE, { dur: 1 }),
    ...BIG_TALLY("rb-p0", RX + 10, -300, 15, PRE, 1),
    ...BIG_TALLY("rb-p1", RX + 10, -165, 15, PRE, 1),
  ];
  const per = (INV.cross - 1 - INV.dom) / 2;
  for (let r = 0; r < 2; r++) marks.push(...BIG_TALLY(`rb-t${r}`, RX + 10, -30 + r * 135, 15, INV.dom + r * per, per - 1));
  marks.push(...crossMarks("rb-x", { x0: RX - 20, y0: -640, x1: PAGE.rx1 - 40, y1: 120 }, INV.cross, 5, K.red, 22));
  return marks;
};

const DOMS = [
  { dom: "trywillowrig.com", color: K.try },
  { dom: "getwillowrig.io", color: K.get },
  { dom: "willowrig.email", color: K.email },
];
const DAYS = ["Som", "Mangal", "Budh", "Guru"];
const BAND_T = (b: number) => -612 + 60 + b * 244;
const DAY_X = (k: number) => RX + k * 140;

const rightC = (): Mark[] => {
  const marks: Mark[] = [
    textMark("rc-h", "Samajhdaar grahak", RX, line(0) - 64, 66, FIX.title, { dur: 28 }),
    underline("rc-hu", RX, RX + textW("Samajhdaar grahak", 66), line(0) - 44, FIX.title + 30, 8, K.green, 7),
  ];
  DOMS.forEach((d, b) => {
    const t = BAND_T(b);
    marks.push({ kind: "line", id: `rc-r${b}`, pts: [{ x: PAGE.rx0 + 30, y: t }, { x: PAGE.rx1 - 30, y: t + 2 }], color: K.margin, width: 6, at: PRE, dur: 1 });
    marks.push(textMark(`rc-d${b}`, d.dom, RX, t + 70, 60, FIX.doms[b]!, { dur: 15, color: d.color }));
    DAYS.forEach((day, k) => {
      const at = ROZ.days + k * 12 + b * 4;
      marks.push(textMark(`rc-day${b}${k}`, day, DAY_X(k), t + 128, 38, at, { dur: 3 }));
      marks.push(...tallyMarks(`rc-tl${b}${k}`, DAY_X(k) + 6, t + 182, 2, at + 3, 2, K.ink, 38, 14));
    });
  });
  DAYS.forEach((_, k) =>
    DOMS.forEach((__, b) => {
      const t = BAND_T(b);
      marks.push(tickMark(`rc-tk${b}${k}`, DAY_X(k) + 64, t + 166, 40, ROZ.ticks + (k * 3 + b) * 2.6, 3, K.green, 7));
    }),
  );
  return marks;
};

const LEFT_C: Mark[] = [
  textMark("lc-h", "willowrig.co", LX, line(0) - 64, 74, PRE, { dur: 1 }),
  textMark("lc-1", "Invoice", LX, line(1), 50, PRE, { dur: 1 }),
  textMark("lc-2", "Client mail", LX, line(2), 50, PRE, { dur: 1 }),
  tickMark("lc-t1", LCOL, line(1) - 16, 50, PRE, 1),
  tickMark("lc-t2", LCOL, line(2) - 16, 50, PRE, 1),
  textMark("lc-safe", "Safe", -580, line(3) + 10, 84, PRE, { dur: 1, color: K.green }),
];

const CTA_RULE = 212;
const ctaMarks = (): Mark[] => {
  const fit = (t: string, size: number, max: number) => Math.min(size, (size * max) / textW(t, size));
  const s1 = fit("Free mein start karo.", 64, 620);
  const s2 = fit("mailinfra.co", 120, 640);
  const s3 = fit("Paise tab, jab kaam kare.", 56, 620);
  const w1 = textW("Free mein start karo.", s1);
  const w2 = textW("mailinfra.co", s2);
  const w3 = textW("Paise tab, jab kaam kare.", s3);
  const cx = -372;
  return [
    textMark("cta-1", "Free mein start karo.", cx - w1 / 2, 312, s1, OFFER.free + 1, { dur: 30 }),
    textMark("cta-2", "mailinfra.co", cx - w2 / 2, 452, s2, OFFER.url, { dur: 16, color: K.red }),
    underline("cta-u1", cx - w2 / 2 - 10, cx + w2 / 2 + 10, 480, OFFER.url + 17, 5, K.red, 8),
    underline("cta-u2", cx - w2 / 2 + 10, cx + w2 / 2 + 20, 498, OFFER.url + 23, 5, K.red, 8),
    textMark("cta-3", "Paise tab, jab kaam kare.", cx - w3 / 2, 582, s3, OFFER.pay, { dur: OFFER.payEnd - OFFER.pay - 2 }),
  ];
};

const camera = (f: number): Cam => {
  if (f < SPAM.cut)
    return rig(f, { x: 370, y: -460, z: 1.22 }, [
      { at: 0, dur: HOOK.glide, ease: LIN, cam: { z: 1.28 } },
      { at: HOOK.glide, dur: 50, cam: { x: 370, y: -60, z: 1.08 } },
      { at: HOOK.glide + 50, dur: MANA.cross - HOOK.glide - 50, ease: LIN, cam: { z: 1.11 } },
      { at: MANA.cross, dur: 30, cam: { z: 1.06, y: -70 } },
      { at: MANA.cross + 30, dur: SPAM.cut - MANA.cross - 30, ease: LIN, cam: { z: 1.08 } },
    ]);
  if (f < FIX.cut)
    return rig(f, { x: -370, y: -300, z: 1.2 }, [
      { at: SPAM.cut, dur: INV.glide - SPAM.cut, ease: LIN, cam: { z: 1.22 } },
      { at: INV.glide, dur: 40, cam: { x: 370, y: -150, z: 1.15 } },
      { at: INV.glide + 40, dur: FIX.cut - INV.glide - 40, ease: LIN, cam: { z: 1.18 } },
    ]);
  return rig(f, { x: 370, y: -80, z: 1.1 }, [
    { at: FIX.cut, dur: REPLY.hold - FIX.cut, ease: LIN, cam: { z: 1.15 } },
    { at: REPLY.hold, dur: BRAND.glide - REPLY.hold, ease: LIN, cam: { z: 1.17 } },
    { at: BRAND.glide, dur: 40, cam: { x: -400, y: -130, z: 1.1 } },
    { at: BRAND.glide + 40, dur: OFFER.glide - BRAND.glide - 40, ease: LIN, cam: { z: 1.12 } },
    { at: OFFER.glide, dur: 42, cam: { x: -330, y: 400, z: 1.4 } },
    { at: OFFER.glide + 42, dur: DURATION - OFFER.glide - 42, ease: LIN, cam: { z: 1.44, y: 395 } },
  ]);
};

const restBetween = (f: number, at: number, a: Pt, b: Pt) => {
  const t = tween(f, at, at + 36, EASE.inOut);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
};

const Hand: React.FC<{ marks: Mark[]; f: number; rest: Pt }> = ({ marks, f, rest }) => {
  const st = penAt(marks, f, rest);
  return <PenHand x={st.x} y={st.y} down={st.down} ink={st.color} f={f} />;
};

const SceneHook: React.FC<{ f: number }> = ({ f }) => {
  const right = rightA();
  const sh = shakeAt(f, MANA.cross, 9, 16);
  return (
    <World cam={camera(f)} shake={sh}>
      <Shop>
        <Ledger
          left={
            <Page side="left">
              <Ink marks={LEFT_A} f={f} />
            </Page>
          }
          right={
            <Page side="right">
              <Ink marks={right} f={f} />
            </Page>
          }
        />
        <ChitSpike x={-500} y={470} r={130} />
        <ChaiGlass x={235} y={330} r={112} f={f} />
        <Spectacles x={540} y={500} rot={-14} s={0.85} />
        <Hand marks={right} f={f} rest={{ x: 640, y: 250 }} />
      </Shop>
    </World>
  );
};

const SceneSpam: React.FC<{ f: number }> = ({ f }) => {
  const left = leftB();
  const right = rightB();
  const slipIn = f >= INV.slip ? settle(f, INV.slip) : 0;
  const pin = f >= INV.pin ? snap(f, INV.pin) : 0;
  const stamp = f >= INV.stamp ? snap(f, INV.stamp) : 0;
  const sh = { x: shakeAt(f, SPAM.mana, 7, 14).x + shakeAt(f, INV.pin, 5, 10).x, y: shakeAt(f, SPAM.mana, 7, 14).y + shakeAt(f, INV.pin, 5, 10).y };
  const all = [...left, ...right];
  return (
    <World cam={camera(f)} shake={sh}>
      <Shop>
        <Ledger
          left={
            <Page side="left">
              <Ink marks={left} f={f} />
              {NAYA_UNDERLINE(f)}
            </Page>
          }
          right={
            <Page side="right">
              <Ink marks={right} f={f} />
            </Page>
          }
        />
        <ChitSpike x={-560} y={620} r={130} />
        <ChaiGlass x={200} y={560} r={112} f={f} />
        <Spectacles x={-240} y={660} rot={10} s={0.85} />
        <RubberStamp x={-370} y={40} text="MANA" p={f >= SPAM.mana + 15 ? snap(f, SPAM.mana + 15) : 0} rot={-12} size={180} />
        {slipIn > 0 ? (
          <g transform={`translate(${(1 - slipIn) * 700} 0)`}>
            <InvoiceSlip x={385} y={40} rot={4} from="from Willowrig" to="to Maya Chen" />
            <RubberStamp x={520} y={100} text="ATKA" p={stamp} rot={-14} size={84} />
          </g>
        ) : null}
        <PushPin x={360} y={-128} p={pin} />
        <Hand marks={all} f={f} rest={restBetween(f, INV.glide, { x: -100, y: 300 }, { x: 620, y: 330 })} />
      </Shop>
    </World>
  );
};

const SceneFix: React.FC<{ f: number }> = ({ f }) => {
  const right = rightC();
  const cta = ctaMarks();
  const flip = tween(f, FIX.cut, FIX.cut + 12, EASE.out);
  const note = f >= REPLY.note ? settle(f, REPLY.note) : 0;
  const pin = f >= REPLY.pin ? snap(f, REPLY.pin) : 0;
  const card = f >= BRAND.card ? settle(f, BRAND.card) : 0;
  const rows = DOMS.map((d, k) => ({ dom: d.dom, color: d.color, p: f >= BRAND.rows[k]! ? snap(f, BRAND.rows[k]!) : 0 }));
  const warm = tween(f, BRAND.warm, BRAND.warm + 8);
  const all = [...right, ...cta];
  const rest = restBetween(f, BRAND.glide, { x: 640, y: 300 }, { x: -110, y: 690 });
  return (
    <World cam={camera(f)}>
      <Shop>
        <Ledger
          flip={flip}
          left={
            <Page side="left" lastLine={CTA_RULE}>
              <Ink marks={LEFT_C} f={f} />
              <ellipse cx={-512} cy={line(3) - 16} rx={110} ry={56} fill="none" stroke={K.green} strokeWidth={7} transform={`rotate(-6 -512 ${line(3) - 16})`} />
              <Ink marks={cta} f={f} />
            </Page>
          }
          right={
            <Page side="right">
              <Ink marks={right} f={f} />
              {DOMS.map((d, b) => {
                const t = BAND_T(b);
                const outline = 1;
                return (
                  <g key={d.dom}>
                    <InkText m={textMark(`rc-bh${b}`, "Bharosa", RX, t + 238, 38, 0, { dur: 1, color: K.ink })} p={outline} />
                    {[0, 1, 2, 3, 4].map((s) => {
                      const at = TRUST.stars + s * 11 + b * 3;
                      return <Star key={s} x={RX + 210 + s * 70} y={t + 224} r={27} outline={outline} fill={f >= at ? snap(f, at) : 0} />;
                    })}
                  </g>
                );
              })}
            </Page>
          }
        />
        {DOMS.map((d, b) => (
          <Tab key={d.dom} x={PAGE.rx1} y={BAND_T(b) + 24} color={d.color} p={f >= FIX.tabs[b]! ? snap(f, FIX.tabs[b]!) : 0} />
        ))}
        <ChaiGlass x={-600} y={680} r={104} f={f} />
        <Spectacles x={200} y={600} rot={-10} s={0.85} />
        <ChitSpike x={560} y={560} r={120} />
        <MailinfraCard x={-430} y={-50} p={card} rows={rows} warm={warm} s={0.9} />
        <ReplyNote x={395} y={-40} p={note} name="Priya Nair" initials="PN" role="Head of Sales, Kestrel" subject="Re: quick question about onboarding" text="Haan ji, demo bhejiye!" />
        <PushPin x={395} y={-235} p={pin} color={K.green} />
        <Hand marks={all} f={f} rest={rest} />
      </Shop>
    </World>
  );
};

export const Udhaar: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: K.wood }} />;

  let scene: ReactNode;
  if (f < SPAM.cut) scene = <SceneHook f={f} />;
  else if (f < FIX.cut) scene = <SceneSpam f={f} />;
  else scene = <SceneFix f={f} />;

  const mark = tween(f, BRAND.card + 8, BRAND.card + 22);
  return (
    <AbsoluteFill style={{ background: K.wood }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {scene}
      </svg>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 60% at 8% 0%, rgba(255,214,150,1) 0%, rgba(255,214,150,0) 62%)", opacity: 0.2, mixBlendMode: "screen" }} />
      <Vignette strength={0.36} color="30,14,4" />
      {f >= BRAND.card + 8 ? (
        <div style={{ position: "absolute", left: 848, top: 132, padding: "12px 16px", borderRadius: 16, background: "rgba(255,250,240,0.95)", opacity: mark, transform: `translateY(${(1 - mark) * 8}px)`, boxShadow: "6px 10px 20px rgba(20,10,2,0.35)" }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 170, display: "block" }} />
        </div>
      ) : null}
      <LedgerCaptions f={f} lines={CAPTIONS} y={f < CAPTIONS[2]!.from ? 462 : f < SPAM.cut ? 1385 : 1290} hidden={[...HIDDEN, [OFFER.free - 2, DURATION]]} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

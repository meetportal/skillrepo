import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { Captions, EASE, FONT, Grain, tween, Vignette } from "../kits/premium";
import {
  camAt,
  camCss,
  type CamKey,
  Desk,
  GREEN,
  Ink,
  Lamp,
  Logo,
  type Mark,
  measure,
  Moved,
  Paper,
  PaperClip,
  Pen,
  penAt,
  Pill,
  Print,
  Rule,
  Sheet,
  Smear,
  Stamp,
  TONER,
} from "../kits/red-pen-pro";
import { ADDRESS, BODY, buildMarks, CARD, INVOICE, L, PACE_Y, PAD, RESTS, SUBJECT, WARM_Y, Y } from "./marks";
import { DURATION, T, VO_AT, w, WORDS } from "./timing";

const PAGE = { w: 1080, h: 3920 };

const CAMS: CamKey[] = [
  { at: 0, cut: true, s: 0.94, x: 545, y: 726, r: -1.6, push: 0.0005 },
  { at: T.camSubject, dur: 40, s: 0.98, x: 540, y: 1905, r: 0.9 },
  { at: T.camFirst, dur: 36, s: 0.98, x: 542, y: 2620, r: -0.8 },
  { at: T.camAsk, dur: 32, s: 0.98, x: 540, y: 3420, r: 0.9 },
  { at: T.camAll, dur: 34, s: 0.7, x: 548, y: 2590, r: -2.2, push: 0.0004 },
  { at: T.whip, dur: 22, s: 0.99, x: 540, y: 1410, r: 1.1, push: 0.0003 },
  { at: T.camInvoice, dur: 30, s: 0.96, x: 542, y: 1640, r: -0.7 },
  { at: T.camCross, dur: 24, s: 0.98, x: 540, y: 1440, r: 1.4 },
  { at: T.camCard, dur: 34, s: 0.94, x: 556, y: 1676, r: -0.6 },
  { at: T.fresh, cut: true, s: 0.94, x: 545, y: 1500, r: -1.2, push: 0.0004 },
  { at: T.camBody, dur: 26, s: 0.96, x: 542, y: 2690, r: 0.8 },
  { at: T.payoff, cut: true, s: 0.95, x: 545, y: 700, r: -1.1, push: 0.00012 },
];

const CAPTION_SLOTS: [number, number][] = [
  [0, 992],
  [9, 1010],
  [14, 848],
  [19, 850],
  [24, 1206],
  [30, 850],
  [43, 1188],
  [50, 850],
  [67, 762],
  [71, 792],
  [74, 1206],
];

const HIDDEN: [number, number][] = [
  [T.short - 3, w(19) - 1],
  [T.perfect - 3, w(24) - 1],
  [T.camCard + 4, T.fresh - 1],
  [T.pad, DURATION + 1],
];

const Email: React.FC<{ from: string; size: number; highlight?: boolean }> = ({ from, size, highlight = false }) => (
  <Sheet>
    <Rule x0={L} x1={1000} y={Y.ruleTop} />
    <Print x={L} y={Y.fromLabel} size={46} weight={500} fill="#6E675F">From</Print>
    {highlight ? <path d={`M${L - 16} ${Y.address - size * 0.86} L996 ${Y.address - size * 0.94} L1002 ${Y.address + size * 0.24} L${L - 10} ${Y.address + size * 0.36} Z`} fill="#8BE3AE" /> : null}
    <Print x={L} y={Y.address} size={size} weight={ADDRESS.weight} tracking={ADDRESS.tracking}>{from}</Print>
    <Rule x0={L} x1={1000} y={Y.ruleFrom} />
    <Print x={L} y={Y.subjectLabel} size={46} weight={500} fill="#6E675F">Subject</Print>
    <Print x={L} y={Y.subject[0]} {...SUBJECT}>quick question</Print>
    <Print x={L} y={Y.subject[1]} {...SUBJECT}>about onboarding</Print>
    <Rule x0={L} x1={1000} y={Y.ruleSubject} />
    <Print x={L} y={Y.hi} {...BODY}>Hi Priya,</Print>
    <Print x={L} y={Y.first[0]} {...BODY}>Saw you're growing</Print>
    <Print x={L} y={Y.first[1]} {...BODY}>the team at Kestrel.</Print>
    <Print x={L} y={Y.mid[0]} {...BODY}>We help new hires</Print>
    <Print x={L} y={Y.mid[1]} {...BODY}>settle in faster.</Print>
    <Print x={L} y={Y.ask[0]} {...BODY}>Could we talk</Print>
    <Print x={L} y={Y.ask[1]} {...BODY}>on Thursday?</Print>
    <Print x={L} y={Y.sign} {...BODY}>Sam, Willowrig</Print>
  </Sheet>
);

const INVOICE_ROWS: [string, string][] = [
  ["Onboarding plan", "due Friday"],
  ["Team seats", "sent Monday"],
  ["Support", "included"],
];

const Invoice: React.FC<{ f: number; marks: Mark[] }> = ({ f, marks }) => {
  if (f < T.invoiceIn || f > T.invoiceOut + 14) return null;
  const inn = tween(f, T.invoiceIn, T.invoiceIn + 13);
  const out = tween(f, T.invoiceOut, T.invoiceOut + 12, EASE.in);
  const lift = 1 - inn + out;
  const { x, y, w, h, address, size } = INVOICE;
  return (
    <Moved x={(1 - inn) * 1250 + out * 1350} y={(1 - inn) * 260 + out * 120} r={1.3 + (1 - inn) * 9 + out * 10} s={1 + lift * 0.03} ox={x + w / 2} oy={y + h / 2}>
      <Paper x={x} y={y} w={w} h={h} tint="#FBFCFF">
        <Sheet>
          <g transform={`translate(${-x} ${-y})`}>
            <Print x={L + 10} y={y + 134} size={112} weight={760} tracking={-0.045}>Invoice</Print>
            <rect x={L + 10} y={y + 176} width={880} height={7} fill={TONER} />
            <Print x={L + 10} y={address} size={size} weight={600} tracking={-0.025}>billing@willowrig.co</Print>
            {INVOICE_ROWS.map(([t, state], i) => (
              <g key={t}>
                <Rule x0={L + 10} x1={962} y={address + 372 + i * 104} o={0.2} />
                <Print x={L + 10} y={address + 440 + i * 104} size={52}>{t}</Print>
                <Print x={962} y={address + 440 + i * 104} size={52} anchor="end" fill="#6E675F">{state}</Print>
              </g>
            ))}
          </g>
        </Sheet>
      </Paper>
      <Ink f={f} marks={marks} layer="invoice" />
    </Moved>
  );
};

const SetupCard: React.FC<{ f: number; marks: Mark[] }> = ({ f, marks }) => {
  if (f < T.cardIn) return null;
  const p = tween(f, T.cardIn, T.cardIn + 14);
  const { x, y, w, h, row, head } = CARD;
  const box = (cy: number) => <rect x={w - 52 - 78} y={cy - 38 - y} width={72} height={72} rx={12} fill="#fff" stroke={TONER} strokeWidth={5} />;
  return (
    <>
      <Moved x={(1 - p) * 1250} y={(1 - p) * 180} r={0.7 + (1 - p) * 8} s={1 + (1 - p) * 0.03} ox={x + w / 2} oy={y + h / 2}>
        <Paper x={x} y={y} w={w} h={h} radius={10}>
          <Logo x={48} y={38} h={86} />
          <Sheet>
            <rect x={0} y={head - 6} width={w} height={6} fill="#0000FF" />
            {["trywillowrig.com", "getwillowrig.io", "willowrig.email"].map((d, i) => (
              <g key={d} transform={`translate(0 ${head + i * row})`}>
                <Print x={52} y={83} size={68} weight={620} tracking={-0.03}>{d}</Print>
                <Pill x={w - 52 - 258} y={21} w={258} h={82} size={51}>Healthy</Pill>
                <Rule x0={52} x1={w - 52} y={row} o={0.16} />
              </g>
            ))}
            {box(WARM_Y)}
            {box(PACE_Y)}
            <Print x={52} y={WARM_Y + 23 - y} size={74} weight={680} tracking={-0.035}>Warm-up first</Print>
            <Print x={52} y={PACE_Y + 23 - y} size={74} weight={680} tracking={-0.035}>Safe daily pace</Print>
            {Array.from({ length: 7 }, (_, i) => {
              const bar = 14 + i * i * 1.55 + i * 2;
              return <rect key={i} x={w - 408 + i * 31} y={WARM_Y + 30 - y - bar} width={21} height={bar} rx={4} fill={GREEN} />;
            })}
            {Array.from({ length: 7 }, (_, i) => (
              <rect key={i} x={w - 408 + i * 31} y={PACE_Y - 14 - y} width={21} height={44} rx={4} fill={GREEN} />
            ))}
          </Sheet>
        </Paper>
        <Ink f={f} marks={marks} layer="card" />
      </Moved>
      {f >= T.clipIn ? <PaperClip x={1080} y={y + 84} r={-3} slide={(1 - tween(f, T.clipIn, T.clipIn + 7)) * 260} /> : null}
    </>
  );
};

const REPLIES = [
  { who: "Priya Nair", text: "Sure, Thursday works?", r: -1.4, dx: -8 },
  { who: "Daniel Okafor", text: "Interested, send details", r: 1.1, dx: 12 },
  { who: "Maya Chen", text: "Can we talk next week?", r: -0.8, dx: -2 },
];

const Slips: React.FC<{ f: number; pushed: number }> = ({ f, pushed }) => (
  <>
    {REPLIES.map((s, i) => {
      const hit = T.slips[i]!;
      if (f < hit - 8) return null;
      const u = tween(f, hit - 8, hit, EASE.in);
      const top = 486 + i * 153 + pushed * (646 + [0, 101, 107][i]!);
      const lift = 1 - u;
      return (
        <Moved key={s.who} x={s.dx + lift * (i % 2 ? 420 : -380)} y={-lift * 640} r={s.r + lift * (i % 2 ? 16 : -14) + pushed * (i - 1) * 0.8} s={1 + lift * 0.32} ox={540} oy={top + 75}>
          <Paper x={56} y={top} w={968} h={150} shadow={`${3 + lift * 60}px ${5 + lift * 90}px ${9 + lift * 60}px rgba(16,8,2,${0.42 - lift * 0.2}), ${12 + lift * 60}px ${18 + lift * 80}px ${30 + lift * 40}px rgba(16,8,2,0.3)`}>
            <Sheet>
              <rect x={0} y={0} width={16} height={150} fill={GREEN} />
              <Print x={52} y={54} size={41} weight={650} fill={GREEN}>{`${s.who} replied`}</Print>
              <Print x={52} y={121} size={69} weight={640} tracking={-0.03}>{s.text}</Print>
            </Sheet>
          </Paper>
        </Moved>
      );
    })}
  </>
);

const Tag: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.tag - 6) return null;
  const p = tween(f, T.tag - 6, T.tag + 6);
  return (
    <>
      <Moved y={-(1 - p) * 620} r={-0.6 - (1 - p) * 7} s={1 + (1 - p) * 0.05} ox={540} oy={84}>
        <Paper x={70} y={-10} w={940} h={186} radius={10}>
          <Logo x={50} y={56} h={86} />
          <Sheet>
            <Pill x={940 - 46 - 330} y={48} w={330} h={98} size={56}>Setup done</Pill>
          </Sheet>
        </Paper>
      </Moved>
      {f >= T.tagClip ? <PaperClip x={568} y={0} r={-92} slide={(1 - tween(f, T.tagClip, T.tagClip + 6)) * 240} /> : null}
    </>
  );
};

const Pad: React.FC<{ f: number; marks: Mark[]; p: number }> = ({ f, marks, p }) => {
  if (f < T.pad) return null;
  return (
    <Moved y={-(1 - p) * 1500} r={0.5 - (1 - p) * 3} ox={PAD.x + PAD.w / 2} oy={PAD.y + PAD.h / 2}>
      <Paper x={PAD.x} y={PAD.y} w={PAD.w} h={PAD.h} radius={8}>
        <Logo x={64} y={50} h={82} />
      </Paper>
      <Ink f={f} marks={marks} layer="pad" />
    </Moved>
  );
};

const useFonts = () => {
  const [handle] = useState(() => delayRender("print fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
    });
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready;
};

const shake = (f: number) => {
  const hits: [number, number][] = [
    [T.circle + 15, 5],
    [T.strikes[0] + 4, 9],
    [T.strikes[1] + 4, 9],
    [T.stamp, 15],
  ];
  return hits.reduce(
    ([x, y], [h, a]) => {
      const u = f - h;
      if (u < 0 || u > 9) return [x, y];
      const d = a * (1 - u / 9) ** 2;
      return [x + Math.sin(u * 2.6) * d * 0.6, y + Math.cos(u * 2.9) * d];
    },
    [0, 0],
  ) as [number, number];
};

export const RedPen: React.FC = () => {
  const f = useCurrentFrame();
  if (!useFonts()) return <AbsoluteFill style={{ background: "#14231E" }} />;
  const marks = buildMarks();
  const cam = camAt(f, CAMS);
  const next = camAt(f + 0.5, CAMS);
  const cut = f + 0.5 >= T.fresh && f < T.fresh;
  const vx = cut ? 0 : (cam.x - next.x) * cam.s * 2;
  const vy = cut ? 0 : (cam.y - next.y) * cam.s * 2;
  const [sx, sy] = shake(f);
  const fresh = f >= T.fresh;
  const padIn = tween(f, T.pad, T.pad + 13);
  const freshSize = (ADDRESS.size * 900) / measure("sam@trywillowrig.com", ADDRESS.size, ADDRESS.weight, FONT.ui, ADDRESS.tracking);
  const captionY = CAPTION_SLOTS.filter(([i]) => i === 0 || f / 30 - VO_AT >= WORDS[i]!.start - 0.08).pop()![1];
  const hidden = HIDDEN.find(([a, b]) => f >= a && f < b);
  return (
    <AbsoluteFill style={{ background: "#14231E", overflow: "hidden" }}>
      <Smear vx={vx} vy={vy}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transform: camCss(cam, sx, sy), transformOrigin: "0 0" }}>
          <Desk />
          <Moved r={1.7} ox={540} oy={1900}>
            <Paper x={26} y={26} w={PAGE.w} h={PAGE.h} tint="#EFE6D4" />
          </Moved>
          <Paper x={0} y={0} w={PAGE.w} h={PAGE.h} folds={[790, 2065, 3030]}>
            <Email from={fresh ? "sam@trywillowrig.com" : "sam@willowrig.co"} size={fresh ? freshSize : ADDRESS.size} highlight={fresh} />
          </Paper>
          {fresh ? (
            <>
              {f < T.payoff ? <Ink f={f} marks={marks} layer="fresh" /> : null}
              {f >= T.payoff ? (
                <>
                  <Stamp f={f} at={T.stamp} cx={540} cy={332} rot={-3.5} text="Replied" />
                  <Slips f={f} pushed={padIn} />
                  <Tag f={f} />
                  <Pad f={f} marks={marks} p={padIn} />
                </>
              ) : null}
            </>
          ) : (
            <>
              <Ink f={f} marks={marks} layer="page" />
              <Invoice f={f} marks={marks} />
              <SetupCard f={f} marks={marks} />
            </>
          )}
          <Pen s={penAt(f, marks, RESTS)} />
        </div>
      </Smear>
      <Lamp f={f} />
      <Vignette strength={0.3} color="18,8,0" />
      <AbsoluteFill style={{ filter: "drop-shadow(0 8px 16px rgba(20,8,0,0.35))" }}>
        <Captions f={f} words={WORDS} voAt={VO_AT} y={captionY} size={56} color="#FFFDF8" dim="rgba(255,253,248,0.42)" panel="#17171B" hideFrom={hidden?.[0]} hideUntil={hidden?.[1]} />
      </AbsoluteFill>
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};


import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import words from "../../../public/vo/111-english-vital-signs/words.json";
import {
  BrandPanel,
  Divider,
  DocIcon,
  EventRow,
  Header,
  Housing,
  Label,
  Ladder,
  lastBeat,
  MonitorCaptions,
  PH,
  PhosphorText,
  Pill,
  Preload,
  pulseK,
  RatePanel,
  ReplyCard,
  Room,
  Satellite,
  ScreenTabs,
  SpO2,
  StackIcon,
  Sweep,
  type Tint,
  tintAt,
} from "../kits/bedside-monitor-pro";
import { EASE, FONT, Grain, keys, settle, tween, Vignette } from "../kits/premium";
import { ECG, FLOW, SAT_A, SAT_B } from "./rhythms";
import { AGAIN, BRAND, CALM, CAPTION_SKIP, CTA, DURATION, HEAR, INVOICE, REPLY, RUN, SEND, SPAM, SPLIT, VO_AT } from "./timing";

const MAIN = { x: 40, y: 140, w: 1000, h: 1660, screen: { l: 40, t: 90, r: 40, b: 230 } };
const SW = MAIN.w - MAIN.screen.l - MAIN.screen.r;

const tints = (calm: string): Tint[] => [
  { at: -999, color: calm },
  { at: SPAM.one, color: PH.amber },
  { at: SPAM.two, color: PH.red },
  { at: SPLIT.off, color: calm },
];
const ECG_T = tints(PH.green);
const PLETH_T = tints(PH.mint);
const FLOW_T = tints(PH.lime);
const SAT_T: Tint[] = [{ at: -999, color: PH.cyan }];

const STATUS = [
  { at: -999, text: "STEADY", color: PH.green },
  { at: CALM.healthy, text: "HEALTHY", color: PH.green },
  { at: CALM.boring, text: "BORING", color: PH.green },
  { at: CALM.perfect, text: "PERFECT", color: PH.green },
  { at: SEND.now, text: "SENDING", color: PH.amber },
  { at: SPLIT.off, text: "STEADY", color: PH.green },
  { at: AGAIN.boring, text: "BORING", color: PH.green },
  { at: BRAND.steady, text: "STEADY", color: PH.green },
];

const ALARMS = [
  { at: SPAM.one, text: "SPAM REPORT", color: PH.amber, ink: "#1C1103" },
  { at: SPAM.two, text: "SPAM REPORT x2", color: PH.red, ink: "#FFF3F3" },
  { at: RUN.banner, text: "STILL RUNNING", color: PH.red, ink: "#FFF3F3" },
];

const RATE_WORDS = [
  { at: -999, text: "CALM" },
  { at: SEND.spike, text: "RAISED" },
  { at: SPAM.one, text: "HIGH" },
  { at: SPAM.two, text: "RACING" },
  { at: INVOICE.never, text: "ERRATIC" },
  { at: SPLIT.off, text: "SLOWING" },
  { at: SPLIT.calm, text: "CALM" },
];

const pick = <T extends { at: number }>(f: number, list: T[]) => {
  let cur = list[0]!;
  for (const x of list) if (f >= x.at) cur = x;
  return cur;
};

const rateLevel = (f: number) =>
  keys(f, [
    [0, 0.3],
    [SEND.now, 0.3],
    [SEND.spike + 6, 0.5],
    [SPAM.one, 0.5],
    [SPAM.one + 10, 0.7],
    [SPAM.two, 0.7],
    [SPAM.two + 10, 0.88],
    [INVOICE.never, 0.88],
    [INVOICE.never + 8, 0.97],
    [SPLIT.off, 0.97],
    [SPLIT.calm, 0.32],
    [REPLY.blip - 2, 0.32],
    [REPLY.blip + 6, 0.45],
    [REPLY.blip + 40, 0.32],
  ]);

const lampFor = (f: number) => {
  if (f < SPAM.one || f >= SPLIT.off + 8) return undefined;
  const k = pulseK(f, 40) * (f >= SPLIT.off ? 1 - (f - SPLIT.off) / 8 : 1);
  return { color: f < SPAM.two ? PH.amber : PH.red, k };
};

const mainCam = (f: number) => {
  const s = keys(f, [
    [0, 1.035],
    [120, 1.0],
    [SPAM.one - 10, 1.0],
    [RUN.running, 1.045],
    [SPLIT.pull, 1.045],
    [SPLIT.pull + 44, 0.97],
    [HEAR.back, 0.97],
    [HEAR.back + 40, 1.0],
    [CTA.start, 1.01],
    [DURATION, 1.0],
  ]);
  const fy = keys(f, [
    [0, 960],
    [SPAM.one - 10, 960],
    [RUN.running, 900],
    [SPLIT.pull, 900],
    [SPLIT.pull + 44, 960],
  ]);
  const jolt = f >= SEND.spike && f < SEND.spike + 8 ? (1 - (f - SEND.spike) / 8) * 7 : 0;
  const jx = jolt ? (random(`jx${f}`) - 0.5) * 2 * jolt : 0;
  const jy = jolt ? (random(`jy${f}`) - 0.5) * 2 * jolt : 0;
  const drift = Math.sin(f / 70) * 3;
  return { s, fy, jx: jx + drift, jy };
};

const Trends: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 20, top: 1178, width: SW - 40, height: 40, display: "flex", alignItems: "flex-end", gap: 4, opacity: 0.55 }}>
    {Array.from({ length: 64 }, (_, i) => {
      const hot = i > 40 && f > SPAM.one && f < SPLIT.calm;
      const hgt = 10 + random(`tr${i}`) * 14 + (hot ? (i - 40) * 0.9 : 0);
      return <div key={i} style={{ flex: 1, height: hgt, borderRadius: 2, background: hot ? (f < SPAM.two ? PH.amber : PH.red) : PH.green, opacity: 0.5 }} />;
    })}
  </div>
);

const MainScreen: React.FC<{ f: number }> = ({ f }) => {
  const ecgColor = tintAt(f, ECG_T);
  const plethColor = tintAt(f, PLETH_T);
  const flowColor = tintAt(f, FLOW_T);
  const beat = lastBeat(f, ECG);
  const status = pick(f, STATUS);
  const inAlarm = f >= SPAM.one && f < SPLIT.off;
  const alarm = inAlarm ? { ...pick(f, ALARMS), since: SPAM.one } : null;
  const cta = f >= CTA.start;
  const rows = !cta;
  const deliveryLow = f >= SPAM.one && f < SPLIT.calm;
  const plethK = Math.max(0, 1 - (f - beat - 5) / 14);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 28 }}>
        <Header f={f} w={SW} label="WILLOWRIG.CO" status={status} alarm={alarm} logoAt={BRAND.panel} />
      </div>
      <Divider y={142} x={16} w={SW - 32} />
      <Label x={26} y={156} color={ecgColor}>
        ECG
      </Label>
      <Sweep f={f} id="ecg" rhythm={ECG} wave="ecg" x={20} y={196} w={600} h={286} tints={ECG_T} gain={0.36} base={0.64} />
      <RatePanel f={f} x={648} y={166} w={248} beat={beat} color={ecgColor} label="HR" word={pick(f, RATE_WORDS)} level={rateLevel(f)} />
      {rows ? (
        <>
          <Divider y={494} x={16} w={SW - 32} />
          <div style={{ position: "absolute", left: 26, top: 504 }}>
            <SpO2 size={40} color={plethColor} />
          </div>
          <Sweep f={f} id="pleth" rhythm={ECG} wave="pleth" x={20} y={556} w={600} h={140} tints={PLETH_T} gain={0.6} base={0.86} phase={-6} stroke={4.5} />
          <div style={{ position: "absolute", left: 648, top: 520, width: 248, display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 64, letterSpacing: "-0.035em", color: plethColor, textShadow: `0 0 16px ${plethColor}aa` }}>{inAlarm ? (f < SPAM.two ? "FAIR" : "POOR") : "GOOD"}</div>
            <div style={{ flex: 1 }} />
            <Ladder level={0.25 + 0.75 * plethK} color={plethColor} n={6} w={30} h={130} dir="up" />
          </div>
          <Divider y={712} x={16} w={SW - 32} />
          <Label x={26} y={722} color={flowColor}>
            DELIVERY
          </Label>
          <Sweep f={f} id="flow" rhythm={FLOW} wave="flow" x={20} y={776} w={600} h={136} tints={FLOW_T} gain={0.62} base={0.86} phase={-30} stroke={4.5} />
          <div style={{ position: "absolute", left: 648, top: 738, width: 248, textAlign: "right" }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: deliveryLow ? 96 : 112, lineHeight: 1, letterSpacing: "-0.05em", color: flowColor, opacity: deliveryLow && f >= SPAM.two ? 0.75 + 0.25 * pulseK(f, 40) : 1, textShadow: `0 0 18px ${flowColor}aa, 0 0 44px ${flowColor}44` }}>{deliveryLow ? "LOW" : "99%"}</div>
            <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: flowColor, opacity: 0.8, letterSpacing: "0.05em" }}>{deliveryLow ? "FALLING" : "INBOX"}</div>
          </div>
          <Divider y={930} x={16} w={SW - 32} />
          <div style={{ position: "absolute", left: 16, top: 946 }}>
            <EventRow f={f} at={-30} out={INVOICE.row - 14} w={SW - 32} icon={<StackIcon color={f < SEND.now ? PH.amber : f < SPAM.one ? PH.amber : ecgColor} size={58} />} text="COLD CAMPAIGN" color={PH.white} right={<Pill text={f < SEND.now ? "QUEUED" : "SENDING"} color={f < SPAM.one ? PH.amber : ecgColor} solid={f >= SEND.now} size={42} p={f < SEND.now ? 1 : 0.6 + 0.4 * tween(f, SEND.now, SEND.now + 8)} />} />
            <EventRow
              f={f}
              at={INVOICE.row + 2}
              out={SPLIT.left + 30}
              w={SW - 32}
              icon={<DocIcon color={f >= INVOICE.stamp ? PH.red : PH.mint} size={46} />}
              text="INVOICE.PDF"
              color={PH.white}
              right={f >= INVOICE.stamp ? <Pill text="NOT DELIVERED" color={PH.red} solid size={42} p={settle(f, INVOICE.stamp)} /> : <Pill text="SENDING" color={PH.mint} size={42} />}
            />
            <EventRow f={f} at={HEAR.back + 10} out={REPLY.card} w={SW - 32} icon={<DocIcon color={PH.green} size={46} />} text="INVOICE.PDF" color={PH.white} right={f >= AGAIN.invoice ? <Pill text="DELIVERED" color={PH.green} solid size={42} p={settle(f, AGAIN.invoice)} /> : <Pill text="RESENDING" color={PH.mint} size={42} />} />
          </div>
          <div style={{ position: "absolute", left: 16, top: 724 }}>
            <ReplyCard f={f} at={REPLY.card} out={REPLY.out} w={SW - 32} name="Daniel Reyes" subject="Re: quick question about onboarding" body="Good timing, actually. Free for a call this week?" />
            <BrandPanel
              f={f}
              at={BRAND.panel}
              w={SW - 32}
              rows={[
                { name: "willowrig.co", state: "STEADY", color: PH.green },
                { name: "trywillowrig.com", state: "WARMING", color: PH.cyan },
                { name: "getwillowrig.io", state: "WARMING", color: PH.cyan },
              ]}
              beat={(i) => lastBeat(f, i === 0 ? ECG : i === 1 ? SAT_A : SAT_B)}
            />
          </div>
        </>
      ) : (
        <>
          <Divider y={494} x={16} w={SW - 32} />
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${170 * (1 - tween(f, CTA.url - 8, CTA.url + 10, EASE.inOut))}px)` }}>
            <PhosphorText f={f} at={CTA.start - 2} text="Start free" size={164} x={30} y={540} w={SW - 60} dur={10} />
          </div>
          <PhosphorText f={f} at={CTA.url} text="mailinfra.co" size={136} x={30} y={756} w={SW - 60} dur={16} />
          <div style={{ position: "absolute", left: 36, top: 936, width: 700 * tween(f, CTA.url + 14, CTA.url + 30, EASE.inOut), height: 8, borderRadius: 4, background: PH.green, boxShadow: `0 0 20px ${PH.green}` }} />
          <PhosphorText f={f} at={CTA.pay} text="Pay once it works." size={92} x={30} y={984} w={SW - 60} dur={18} weight={700} tracking="-0.03em" />
        </>
      )}
      <Trends f={f} />
      <ScreenTabs y={1228} w={SW} active={inAlarm ? 0 : 4} />
    </>
  );
};

export const Steady: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mainCam(f);
  const lamp = lampFor(f);
  const satIn = (at: number) => settle(f, at);
  const satOut = tween(f, HEAR.back, HEAR.back + 22, EASE.in);
  const showSats = f >= SPLIT.left - 2 && f < HEAR.back + 24;
  const warm = tween(f, SPLIT.domains, HEAR.back, (t) => t);
  const pillCaps = f >= SPLIT.left - 8 && f < HEAR.back + 16;
  return (
    <AbsoluteFill style={{ background: "#07090C", overflow: "hidden" }}>
      <Preload srcs={["r6/grain-0.png", "r6/grain-1.png", "r6/grain-2.png", "r6/grain-3.png", "r6/grain-4.png", "r6/grain-5.png", "logos/mailinfra-logo-white.svg"]} />
      <AbsoluteFill style={{ transform: `translate(540px, ${960 + (cam.fy - 960) * 0.1}px) scale(${1 + (cam.s - 1) * 0.35}) translate(-540px, -960px)` }}>
        <Room f={f} alarm={lamp} spill={tintAt(f, ECG_T)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${540 + cam.jx}px, ${960 + cam.jy}px) scale(${cam.s}) translate(-540px, ${-cam.fy}px)` }}>
        <div style={{ position: "absolute", left: MAIN.x, top: MAIN.y }}>
          <Housing w={MAIN.w} h={MAIN.h} screen={MAIN.screen} lamp={lamp} keys={["bell", "pause", "home", "menu"]} knob spill={tintAt(f, ECG_T)}>
            <MainScreen f={f} />
          </Housing>
        </div>
      </AbsoluteFill>
      {showSats ? (
        <>
          <div style={{ position: "absolute", left: 16 - (1 - satIn(SPLIT.left)) * 640, top: 1010 + satOut * 960 }}>
            <Satellite f={f} id="sat-a" domain="trywillowrig.com" rhythm={SAT_A} tints={SAT_T} tag="WARMING" tagColor={PH.amber} warm={warm} />
          </div>
          <div style={{ position: "absolute", left: 544 + (1 - satIn(SPLIT.right)) * 640, top: 1010 + satOut * 960 }}>
            <Satellite f={f} id="sat-b" domain="getwillowrig.io" rhythm={SAT_B} tints={SAT_T} tag="WARMING" tagColor={PH.amber} warm={warm * 0.9} phase={37} />
          </div>
        </>
      ) : null}
      {pillCaps ? (
        <MonitorCaptions f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} y={942} x={60} w={960} pill />
      ) : (
        <AbsoluteFill style={{ transform: `translate(${540 + cam.jx}px, ${960 + cam.jy}px) scale(${cam.s}) translate(-540px, ${-cam.fy}px)` }}>
          <MonitorCaptions f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} y={MAIN.y + MAIN.screen.t + 1086} x={MAIN.x + MAIN.screen.l} w={SW} hideFrom={CTA.start} />
        </AbsoluteFill>
      )}
      <Vignette strength={0.42} />
      <Grain f={f} opacity={0.1} />
    </AbsoluteFill>
  );
};

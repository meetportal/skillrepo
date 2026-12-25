import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import {
  abs,
  Body,
  BS,
  camAt,
  type Cam,
  type CamShot,
  camTransform,
  Caps,
  CheckStamp,
  clamp01,
  smooth01,
  correctionsRow,
  CorrectionsBox,
  DomainDiagram,
  Drop,
  Halftone,
  Headline,
  Masthead,
  MissingNotice,
  PAGE,
  PageTurn,
  PressCaptions,
  Prop,
  PullQuote,
  RedStamp,
  ReplyLetter,
  Rule,
  SecondReply,
  Sheet,
  SponsorAd,
  Stack,
  Table,
  Teaser,
  TEX,
  Text,
  TexturePreload,
  turnState,
  useBroadsheetReady,
  WindowLight,
} from "../kits/broadsheet-pro";
import { EASE, Grain, Vignette } from "../kits/premium";
import { AD, CAPTION_HIDE, FIX, HOOK, PROBE, TEASE, TOMORROW, TURN, VO_AT, WITNESS, WORDS } from "./timing";

const NAME = "The Morning Inbox";
const R0 = 170;
const NEW = { x: -220, y: 60, rot: 1.5 };
const CORR = { x: 60, y: 660, w: 1080 };

const toWorld = (lx: number, ly: number) => {
  const a = (NEW.rot * Math.PI) / 180;
  return { x: NEW.x + lx * Math.cos(a) - ly * Math.sin(a), y: NEW.y + lx * Math.sin(a) + ly * Math.cos(a) };
};
const onNew = (at: number, lx: number, ly: number, s: number, dur = 40): CamShot => ({ at, dur, ...toWorld(lx, ly), s, r: -2.6 });

const SHOTS: CamShot[] = [
  { at: 0, dur: 1, x: 655, y: 1150, s: 0.86, r: -1.2 },
  { at: 4, dur: 70, x: 648, y: 1130, s: 0.88 },
  { at: HOOK.headline, dur: 44, x: 600, y: 995, s: 1.0, r: -0.9 },
  { at: HOOK.photo, dur: 40, x: 600, y: 1335, s: 1.0 },
  { at: WITNESS.quote, dur: 46, x: 744, y: 1790, s: 1.25, r: -1.4 },
  { at: WITNESS.push, dur: 60, x: 748, y: 1800, s: 1.27 },
  { at: TURN.at + TURN.dur, dur: 1, x: -600, y: 1000, s: 1.0, r: -1.0 },
  { at: PROBE.domain, dur: 44, x: -600, y: 1390, s: 1.0 },
  { at: PROBE.invoices, dur: 44, x: -770, y: 1330, s: 1.22, r: -1.6 },
  { at: PROBE.lunch, dur: 36, x: -330, y: 1300, s: 1.3, r: -1.0 },
  { at: PROBE.missing, dur: 40, x: -600, y: 1735, s: 1.15, r: -1.2 },
  { at: FIX.pan, dur: 40, x: 600, y: 1320, s: 1.0, r: -0.8 },
  { at: FIX.step2, dur: 36, x: 600, y: 1520, s: 1.02 },
  { at: FIX.step3, dur: 36, x: 600, y: 1640, s: 1.04, r: -1.1 },
  onNew(TOMORROW.drop + 4, 600, 1040, 0.95, 34),
  onNew(TOMORROW.reply, 400, 840, 1.12, 30),
  onNew(TOMORROW.another, 690, 850, 1.12, 32),
  onNew(AD.at, 600, 1545, 0.94, 44),
  onNew(AD.start, 600, 1535, 0.96, 160),
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TURN_EASE = Easing.bezier(0.42, 0.0, 0.3, 1);

const camera = (f: number): { cam: Cam; t: number } => {
  const base = camAt(f, SHOTS);
  const drift = { x: Math.sin(f / 95) * 5, y: Math.sin(f / 120 + 1) * 4 };
  if (f < TURN.at) return { cam: { ...base, x: base.x + drift.x, y: base.y + drift.y }, t: 0 };
  if (f > TURN.at + TURN.dur) return { cam: { ...base, x: base.x + drift.x, y: base.y + drift.y }, t: 1 };
  const prog = clamp01((f - TURN.at) / TURN.dur);
  const t = TURN_EASE(prog);
  const st = turnState(t, PAGE.w, R0);
  const e = EASE.inOut(prog);
  const before = camAt(TURN.at - 1, SHOTS);
  const s = prog < 0.3 ? mix(before.s, 0.98, EASE.inOut(prog / 0.3)) : mix(0.98, 1.0, (prog - 0.3) / 0.7);
  const V = 1080 / s;
  const startLf = before.x - 540 / before.s;
  const follow = st.c + st.R * 0.6 - V * 0.62;
  const target = mix(Math.min(startLf, follow), -1140, smooth01((prog - 0.55) / 0.45));
  const lb = Math.min(0, st.edgeL + 36);
  const ub = 1176 - V;
  const lf = Math.max(lb, Math.min(ub, target));
  const half = 960 / s + 30;
  const y = Math.max(half, Math.min(PAGE.h - half, mix(before.y, 1000, EASE.inOut(clamp01((prog - 0.25) / 0.75)))));
  return { cam: { x: lf + V / 2 + drift.x * (1 - e), y, s, r: mix(before.r, -1.0, e) }, t };
};

const Running: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <>
    <Caps x={70} y={40} size={22}>
      {left}
    </Caps>
    <Caps x={70} y={40} w={1060} size={22} align="right">
      {right}
    </Caps>
    <Rule x={70} y={80} w={1060} weight={2} double />
  </>
);

export const PRINTS = { front: "broadsheet/84-front.jpg", two: "broadsheet/84-two.jpg" };

export const FrontPage: React.FC = () => (
  <Sheet gutter="left" seed={1}>
    <Masthead y={58} name={NAME} strip={["Morning edition", "Bright, with a chance of spam", "Price: free"]} />
    <Headline x={70} y={342} w={1060} lines={["Local company", "sends a great email."]} max={170} />
    <Text x={70} y={612} w={1060} size={96} weight={500} lh={1.05} style={{ letterSpacing: "-0.01em" }}>
      Nobody sees it.
    </Text>
    <Rule x={70} y={742} w={1060} weight={2} />
    <Halftone x={70} y={772} w={1060} h={649} src={TEX.envelope} caption="The email in question, photographed this morning. Still unopened." />
    <Rule x={70} y={1510} w={1060} weight={4} />
    <Body x={70} y={1540} w={350} h={1020} size={24} seed={0} dropCap lead="Willowrig, a small software company on the edge of town, sent its best email yet on Monday." />
    <div style={abs(440, 1540, 2, 1020, { background: BS.ink })} />
    <PullQuote x={470} y={1546} w={660} text={"The subject line was\u2026 actually quite good."} by="A witness, speaking this morning" size={66} />
    <Teaser x={470} y={1874} w={660} h={206} title="So what happened?" line="Turn the page" />
    <Body x={470} y={2110} w={660} h={450} cols={2} size={23} seed={2} />
  </Sheet>
);

const Brief: React.FC<{ x: number; title: string; seed: number }> = ({ x, title, seed }) => (
  <>
    <Text x={x} y={108} w={330} size={36} weight={800} lh={1.05}>
      {title}
    </Text>
    <Body x={x} y={196} w={330} h={70} size={21} seed={seed} />
  </>
);

export const PageTwo: React.FC = () => (
  <Sheet gutter="right" seed={2}>
    <Running left={NAME} right="Page two" />
    <Brief x={70} title="Bakery sells out early" seed={1} />
    <Brief x={435} title="Library extends hours" seed={3} />
    <Brief x={800} title="Mill Lane hedges trimmed" seed={5} />
    <Rule x={70} y={286} w={1060} weight={4} />
    <Caps x={70} y={304} size={28}>
      The investigation
    </Caps>
    <Headline x={70} y={352} w={1060} lines={["It went out from", "the main domain."]} max={150} />
    <Text x={70} y={652} w={1060} size={66} weight={500} lh={1.05}>
      The same one as the invoices.
    </Text>
    <DomainDiagram x={70} y={772} w={1060} h={597} domain="willowrig.co" />
    <Text x={70} y={1380} w={1060} size={24} italic>
      Fig. A: invoices and cold email left through the same door, and arrived in the same place.
    </Text>
    <MissingNotice
      x={70}
      y={1440}
      w={1060}
      h={600}
      lines={["Have you seen this invoice?", "Last seen leaving willowrig.co this morning, beside the cold email.", "If found, please reply."]}
    />
    <Body x={70} y={2080} w={1060} h={480} cols={3} size={23} seed={4} />
  </Sheet>
);

const CorrectionsFooter: React.FC = () => (
  <div style={abs(0, 20, 980, 100, { display: "flex", alignItems: "center", gap: 22 })}>
    <span style={{ fontFamily: "BroadsheetSerif", fontWeight: 700, fontSize: 26, letterSpacing: "0.14em", textTransform: "uppercase", whiteSpace: "nowrap" }}>Set up by</span>
    <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 230, display: "block" }} />
    <span style={{ fontFamily: "BroadsheetSerif", fontWeight: 500, fontSize: 30, marginLeft: 16 }}>willowrig.co now carries the invoices only.</span>
  </div>
);

const PageThree: React.FC<{ f: number }> = ({ f }) => (
  <Sheet
    gutter="left"
    seed={3}
    stamps={
      <>
        <RedStamp f={f} at={FIX.stamp} x={CORR.x + CORR.w / 2} y={CORR.y + 168} w={760} h={176} rot={-4} text="CORRECTION" />
        <CheckStamp f={f} at={FIX.one} x={CORR.x + 970} y={CORR.y + correctionsRow(0) + 150} size={140} rot={-10} />
        <CheckStamp f={f} at={FIX.two} x={CORR.x + 970} y={CORR.y + correctionsRow(1) + 150} size={140} rot={6} />
        <CheckStamp f={f} at={FIX.three} x={CORR.x + 970} y={CORR.y + correctionsRow(2) + 150} size={140} rot={-4} />
      </>
    }
  >
    <Running left="Page three" right={NAME} />
    <Caps x={70} y={108} size={26}>
      Around town
    </Caps>
    <Headline x={70} y={150} w={1060} lines={["Office kettle fixed at last"]} max={104} />
    <Body x={70} y={270} w={1060} h={350} cols={3} size={23} seed={5} />
    <CorrectionsBox
      x={CORR.x}
      y={CORR.y}
      w={CORR.w}
      kicker="A notice to readers"
      intro="Earlier editions said one domain could carry everything. It could not."
      fixes={[
        { icon: "signs", title: "Cold email should have its own domains.", sub: "trywillowrig.com, getwillowrig.io and willowrig.email do the outreach." },
        { icon: "hourglass", title: "Warmed up first.", sub: "A few more emails each day, for a few weeks." },
        { icon: "metronome", title: "Sent at a steady pace.", sub: "Small batches, every day. Never all at once." },
      ]}
      footer={<CorrectionsFooter />}
    />
    <Body x={70} y={2110} w={1060} h={450} cols={3} size={23} seed={1} />
  </Sheet>
);

const Tomorrow: React.FC = () => (
  <Sheet seed={4}>
    <Masthead y={36} name={NAME} strip={["Tomorrow's edition", "Replies inside", "Price: free"]} />
    <Headline x={70} y={320} w={1060} lines={["A reply."]} max={250} />
    <Rule x={70} y={588} w={1060} weight={3} />
    <ReplyLetter
      x={70}
      y={612}
      w={650}
      h={450}
      subject="Re: quick question about onboarding"
      text="Sam, this is exactly what we needed. Are you free on Friday?"
      from="Hannah Cole"
      role="Head of Operations"
      size={54}
    />
    <SecondReply x={770} y={612} w={360} h={450} title="And another" from="Daniel Okafor" text="Good timing. Send me the details?" />
    <SponsorAd x={70} y={1100} w={1060} h={800} kicker="This edition was brought to you by" start="Start free" site="mailinfra.co" offer="Pay once it works." />
    <Body x={70} y={1940} w={1060} h={620} cols={3} size={23} seed={3} />
  </Sheet>
);

export const FrontPageReel: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useBroadsheetReady();
  const { cam, t } = camera(f);
  const perspective = 2600 / cam.s;
  return (
    <AbsoluteFill style={{ background: "#2A1D12", overflow: "hidden" }}>
      <TexturePreload extra={f >= TURN.at - 24 && f <= TURN.at + TURN.dur + 6 ? [PRINTS.front, PRINTS.two] : []} />
      {ready ? (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: camTransform(cam) }}>
            <Table cam={cam} />
            <div style={abs(0, 0)}>
              <Stack />
            </div>
            <div style={abs(0, 0)}>
              <PageThree f={f} />
            </div>
            {t >= 1 ? (
              <div style={abs(-PAGE.w, 0)}>
                <PageTwo />
              </div>
            ) : null}
            <div style={abs(0, 0)}>
              {t <= 0 ? <FrontPage /> : t < 1 ? <PageTurn t={t} r0={R0} front={PRINTS.front} back={PRINTS.two} band={[cam.y - 960 / cam.s - 260, cam.y + 960 / cam.s + 260]} /> : null}
            </div>
            <Prop src={TEX.cup} x={1322} y={300} size={440} rot={-8} />
            <Prop src={TEX.napkin} x={1330} y={2250} size={560} rot={22} />
            <Drop f={f} at={TOMORROW.drop} dur={TOMORROW.dur} x={NEW.x} y={NEW.y} rot={NEW.rot} from={{ dx: 520, dy: -760, z: 1250, rot: -7 }} origin={[cam.x, cam.y]} perspective={perspective}>
              <Tomorrow />
            </Drop>
            <WindowLight x={-1700} y={-800} w={4600} h={3800} f={f} cam={cam} />
          </div>
          <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 12% 0%, rgba(255,226,180,0.16), rgba(255,226,180,0) 60%)", mixBlendMode: "soft-light", pointerEvents: "none" }} />
          <PressCaptions f={f} words={WORDS} voAt={VO_AT} hide={CAPTION_HIDE} y={1380} />
          <Vignette strength={0.26} color="34,20,8" />
          <Grain f={f} opacity={0.13} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

import type { ReactNode } from "react";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  ALERT_H,
  AlertCard,
  buzz,
  CampaignCard,
  campaignHeight,
  CLIENT_H,
  ClientCard,
  Clock,
  DomainCard,
  LockCaptions,
  OfferCard,
  offerHeight,
  PhoneChrome,
  ProductPanel,
  REPLY_H,
  ReplyCard,
  SOURCE_H,
  SourceCard,
  SpokenStatement,
  Stack,
  type StackItem,
  Touch,
  VERDICT_H,
  X,
} from "../kits/lock-screen-pro";
import { EASE, Grain, keys, settle, tween, Vignette } from "../kits/premium";
import { Dunes, type LookName, LOOKS, mixLook } from "./dunes";
import {
  CAPTIONS,
  CLOCK_ONE,
  CLOCK_REWIND,
  CLOCK_TWO,
  DURATION,
  FIX,
  HOOK_OUT,
  IN_SPAM,
  NINE_AGAIN,
  NOTE,
  OFFER,
  ONE,
  PAID,
  PAID_CUT,
  PANEL,
  REWIND_ONE,
  REWIND_TWO,
  SLEEP,
  SOURCE,
  SWIPED,
  TWO,
  w,
  WAKE,
} from "./timing";

const LIGHT: { at: number; dur: number; to: LookName }[] = [
  { at: -99, dur: 1, to: "crash" },
  { at: REWIND_ONE, dur: 34, to: "nine" },
  { at: w(13), dur: 60, to: "noon" },
  { at: w(15) + 10, dur: 40, to: "two" },
  { at: w(18), dur: 40, to: "crash" },
  { at: SLEEP - 2, dur: 9, to: "sleep" },
  { at: WAKE - 3, dur: 5, to: "crash" },
  { at: REWIND_TWO - 4, dur: 16, to: "two" },
  { at: REWIND_TWO + 10, dur: 14, to: "noon" },
  { at: REWIND_TWO + 22, dur: 24, to: "nine" },
  { at: TWO.second, dur: 66, to: "noon" },
  { at: PAID_CUT - 1, dur: 1, to: "calm" },
];

const lookAt = (f: number) => {
  let cur = LOOKS[LIGHT[0]!.to];
  for (const step of LIGHT) {
    if (f < step.at) break;
    cur = mixLook(cur, LOOKS[step.to], tween(f, step.at, step.at + step.dur, EASE.inOut));
  }
  const creep = keys(f, [[FIX, 0], [TWO.cut - 1, 7], [TWO.cut, 0], [PAID_CUT - 1, 3], [PAID_CUT, 0], [DURATION, 9]], (x) => x);
  return { ...cur, sun: [cur.sun[0] + creep, cur.sun[1]] as [number, number] };
};

const TOP = 558;
const CLOCK_Y = 236;
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const HITS = [ONE.failed + 3, ONE.failedAgain + 3, ONE.spam + 3, IN_SPAM + 1];

const At: React.FC<{ y: number; children: ReactNode; x?: number; scale?: number; opacity?: number; z?: number }> = ({ y, children, x = X, scale = 1, opacity = 1, z }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})`, opacity, zIndex: z }}>{children}</div>
);

const alerts = (f: number, when: { first: number; second: number; spam: number }, until?: typeof HOOK_OUT): StackItem[] => [
  { id: "spam", at: when.spam, until: until?.spam, h: ALERT_H.hero, node: <AlertCard hero title="Marked as spam" body="Maya Chen reported your email" mark="x" /> },
  { id: "fail2", at: when.second, until: until?.second, h: ALERT_H.row, node: <AlertCard title="Delivery failed" body="Arjun Mehta never got it" mark="bang" /> },
  { id: "fail1", at: when.first, until: until?.first, h: ALERT_H.row, node: <AlertCard title="Delivery failed" body="Daniel Okafor never got it" mark="bang" /> },
];

const DayOne: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Clock f={f} keys={CLOCK_ONE} size={300} y={CLOCK_Y} date={f < w(11) - 4 && f >= REWIND_ONE ? "Tuesday morning" : "Tuesday"} />
    <Stack
      f={f}
      top={TOP}
      items={[
        ...(f < 40
          ? alerts(f, { first: -30, second: -20, spam: -10 }, HOOK_OUT)
          : alerts(f, { first: ONE.failed, second: ONE.failedAgain, spam: ONE.spam })),
        { id: "reply", at: ONE.reply, h: REPLY_H.hero, node: <ReplyCard hero name="Priya Nair" text="Sure, sounds good" size={82} /> },
        {
          id: "campaign",
          at: ONE.card,
          h: campaignHeight(f, ONE.compact),
          node: <CampaignCard f={f} domain="willowrig.co" pressAt={ONE.press} doneAt={ONE.done} compactAt={ONE.compact} />,
        },
      ]}
    />
  </>
);

const Warning: React.FC<{ f: number }> = ({ f }) => (
  <SpokenStatement
    f={f}
    y={440}
    size={146}
    lines={[
      [{ text: "And", at: w(22) }, { text: "then", at: w(23) }],
      [{ text: "the", at: w(24) }, { text: "one", at: w(25) }],
      [{ text: "nobody", at: w(26), accent: true }, { text: "warns", at: w(27) }],
      [{ text: "you", at: w(28) }, { text: "about.", at: w(29) }],
    ]}
  />
);

const Client: React.FC<{ f: number }> = ({ f }) => {
  const p = settle(f, WAKE - 3);
  return (
    <At y={382} scale={0.96 + 0.04 * p} opacity={tween(f, WAKE - 3, WAKE)}>
      <ClientCard f={f} lines={["hey, never got", "the invoice?"]} verdictAt={IN_SPAM} verdict="spam" />
    </At>
  );
};

const GAP_SOURCE = 20;
const SOURCES = ["Your campaign", "Your invoice", "Your team’s email"];

const Source: React.FC<{ f: number }> = ({ f }) => {
  const g = tween(f, SOURCE.group, SOURCE.group + 16, EASE.inOut);
  const hero = settle(f, SOURCE.hero);
  const drag = tween(f, SOURCE.swipe, SWIPED, EASE.in);
  const grab = tween(f, SOURCE.touch + 6, SOURCE.touch + 11);
  const heroH = SOURCE_H + (510 - SOURCE_H) * hero;
  const top = 430;
  const dx = -1180 * drag;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${dx}px) scale(${1 - 0.015 * grab})` }}>
        {SOURCES.map((title, i) => {
          const enter = settle(f, SOURCE.cut - 3 + i * 3);
          const spread = i * (SOURCE_H + GAP_SOURCE);
          const tucked = i * 26 + heroH - SOURCE_H;
          return (
            <At key={title} y={top + spread * (1 - g) + tucked * g + (1 - enter) * 36} opacity={Math.max(0, Math.min(1, (f - SOURCE.cut + 5 - i * 3) / 2)) * (1 - (i ? 0.28 * i * g : 0))} scale={1 - i * 0.045 * g} z={10 - i}>
              <SourceCard title={title} />
            </At>
          );
        })}
        <At y={top} opacity={tween(f, SOURCE.hero - 1, SOURCE.hero + 4)} z={20}>
          <DomainCard h={heroH} />
        </At>
      </div>
      <Touch x={840 - 1000 * drag} y={top + 330} show={tween(f, SOURCE.touch, SOURCE.touch + 6) * (1 - tween(f, SWIPED - 3, SWIPED + 2))} press={grab} trail={420 * Math.sin(Math.min(1, drag * 1.1) * Math.PI)} />
    </>
  );
};
const Rewind: React.FC<{ f: number }> = ({ f }) => {
  const enter = tween(f, REWIND_TWO - 1, REWIND_TWO + 5);
  const out = tween(f, FIX - 7, FIX, EASE.in);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: enter * (1 - out), transform: `translateY(${-out * 260}px) scale(${1 - out * 0.3})`, transformOrigin: "50% 38%" }}>
      <Clock f={f} keys={CLOCK_REWIND} size={540} y={470} date={f < NINE_AGAIN ? "Tuesday" : "Tuesday morning, again"} roll={6} />
    </div>
  );
};

const Fix: React.FC<{ f: number }> = ({ f }) => {
  const p = settle(f, FIX);
  return (
    <At y={292 + (1 - p) * 420} opacity={tween(f, FIX, FIX + 5)}>
      <ProductPanel f={f} domains={DOMAINS} t={PANEL} />
    </At>
  );
};

const DayTwo: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Clock f={f} keys={CLOCK_TWO} size={300} y={CLOCK_Y} date={f < TWO.first ? "Tuesday morning, again" : "Tuesday, again"} />
    <Stack
      f={f}
      top={TOP}
      items={[
        { id: "r3", at: TWO.third, h: REPLY_H.hero, node: <ReplyCard hero name="Maya Chen" text="Can we talk Thursday?" size={68} /> },
        { id: "r2", at: TWO.second, h: REPLY_H.row, node: <ReplyCard name="Arjun Mehta" text="Interested, tell me more" /> },
        { id: "r1", at: TWO.first, h: REPLY_H.row, node: <ReplyCard name="Daniel Okafor" text="Yes, send details" /> },
        {
          id: "campaign",
          at: -20,
          h: campaignHeight(f, TWO.compact),
          node: <CampaignCard f={f} domain="trywillowrig.com" good pressAt={TWO.press} doneAt={TWO.done} compactAt={TWO.compact} />,
        },
      ]}
    />
  </>
);

const Payoff: React.FC<{ f: number }> = ({ f }) => {
  const enter = settle(f, PAID_CUT - 2);
  const arrive = settle(f, NOTE);
  const leave = tween(f, OFFER.grow - 7, OFFER.grow + 3, EASE.in);
  const h = offerHeight(f, OFFER);
  const cardH = CLIENT_H + VERDICT_H;
  const rest = 382 + (292 + h + 22 - 382) * arrive;
  return (
    <>
      {leave < 1 ? (
        <At y={rest + leave * 700} scale={0.97 + 0.03 * enter - 0.04 * leave} opacity={1 - tween(f, OFFER.grow - 2, OFFER.grow + 3)} z={1}>
          <div style={{ height: cardH }}>
            <ClientCard f={f} lines={["got the invoice,", "all good!"]} verdictAt={PAID} verdict="paid" />
          </div>
        </At>
      ) : null}
      {f >= NOTE ? (
        <At y={292 - (1 - arrive) * 130} opacity={tween(f, NOTE, NOTE + 3)} z={2}>
          <OfferCard f={f} t={OFFER} />
        </At>
      ) : null}
    </>
  );
};

export const SameDayTwice: React.FC = () => {
  const f = useCurrentFrame();
  const look = useMemo(() => lookAt(f), [f]);
  const shake = buzz(f, HITS);
  const asleep = tween(f, SLEEP - 2, SLEEP + 7, EASE.inOut) * (1 - tween(f, WAKE - 3, WAKE));
  const push = keys(f, [
    [0, 1.08],
    [REWIND_ONE + 40, 1.03],
    [ONE.spam, 1.07],
    [SLEEP, 1.09],
    [WAKE, 1.05],
    [SOURCE.swipe, 1.1],
    [REWIND_TWO + 45, 1.02],
    [TWO.cut, 1.05],
    [PAID_CUT, 1.08],
    [DURATION, 1.03],
  ]);
  return (
    <AbsoluteFill style={{ background: "#0B0A12", overflow: "hidden" }}>
      <Dunes look={look} drift={f * 0.0016} style={{ transform: `translateX(${-shake * 0.5}px) scale(${push})`, transformOrigin: "42% 62%" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,12,28,0.34), rgba(10,12,28,0.1) 34%, rgba(10,12,28,0) 60%)" }} />
      <Vignette strength={0.24} color="8,6,16" />
      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <PhoneChrome opacity={1 - 0.72 * asleep} />
        {f < SLEEP ? <DayOne f={f} /> : null}
        {f >= SLEEP - 2 && f < WAKE - 3 ? <Warning f={f} /> : null}
        {f >= WAKE - 3 && f < SOURCE.cut - 3 ? <Client f={f} /> : null}
        {f >= SOURCE.cut - 3 && f < SWIPED + 3 ? <Source f={f} /> : null}
        {f >= REWIND_TWO - 1 && f < FIX ? <Rewind f={f} /> : null}
        {f >= FIX && f < TWO.cut ? <Fix f={f} /> : null}
        {f >= TWO.cut && f < PAID_CUT ? <DayTwo f={f} /> : null}
        {f >= PAID_CUT ? <Payoff f={f} /> : null}
        <LockCaptions f={f} lines={CAPTIONS} />
      </AbsoluteFill>
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};

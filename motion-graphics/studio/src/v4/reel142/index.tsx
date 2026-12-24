import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  BigWord,
  BrandPanel,
  Confetti,
  DayBars,
  DOMAIN,
  Donut,
  drop,
  EnvelopeGrid,
  EnvelopeTower,
  FallingEnvelopes,
  Field,
  Holiday,
  InvoiceCard,
  LegendRow,
  MailCard,
  type MailRowData,
  MysteryCard,
  Podium,
  Progress,
  ReplyBubble,
  ShareButton,
  StatusBar,
  Sticker,
  StoryHeader,
  Sunrise,
  Tap,
  Thumb,
  Tray,
  Tumbleweed,
  WS,
  Words,
} from "../kits/wrapped-stories-pro";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import { BRAND, COVER, DECK_SEGS, DEST, DEST2, DURATION, FROM, GUEST, INBOX, NEXT, NOBODY, OFF, REPLY, SENT, SHARE, SLIDES, SPAM, SPLIT, TAPS, WARM, wd } from "./timing";

type Slide = { bg: ReactNode; body: ReactNode; shake?: { x: number; y: number } };

const slam = (f: number, at: number, amp = 12) => {
  if (f < at || f > at + 14) return { x: 0, y: 0 };
  const d = 1 - (f - at) / 14;
  return { x: Math.sin((f - at) * 2.3) * amp * d, y: Math.cos((f - at) * 1.9) * amp * 0.6 * d };
};

const cover = (f: number): Slide => ({
  bg: <Field f={f} color={WS.tangerine} pattern="rings" ox={940} oy={1560} />,
  body: (
    <>
      <EnvelopeTower f={f} cx={610} bottom={2010} w={700} count={6} step={150} lean={1} label={`From ${DOMAIN.main}`} stamp={WS.red} falling={3} />
      <Words f={f} y={280} size={176} lines={[[wd(0, { at: COVER.at - 20 }), wd(1, { at: COVER.at - 20 })], [wd(2, { at: COVER.at - 20 }), wd(3, { at: COVER.at - 20 })], [wd(4, { at: COVER.at - 20, accent: true, color: WS.ink })]]} />
    </>
  ),
});

const sent = (f: number): Slide => ({
  bg: <Field f={f} color={WS.magenta} pattern="stripes" />,
  body: (
    <>
      <EnvelopeGrid f={f} x={30} y={810} cols={6} rows={13} cw={170} ch={128} at={SENT.cut - 14} rate={2} scroll={Math.max(0, f - SENT.lot) * 5} stamp={WS.magenta} />
      <Words f={f} y={280} size={150} lines={[[wd(5), wd(6)], [wd(7, { accent: true, size: 270 }), wd(8, { accent: true, size: 270 })]]} accentColor={WS.cream} />
    </>
  ),
});

const from = (f: number): Slide => {
  const sweep = tween(f, FROM.ring, FROM.ring + 26, EASE.inOut);
  const name = f < FROM.name ? 0 : settle(f, FROM.name);
  return {
    bg: <Field f={f} color={WS.violet} pattern="rings" ox={540} oy={1170} />,
    body: (
      <>
        <Words f={f} y={280} size={122} lines={[[wd(9), wd(10), wd(11), wd(12)], [wd(13), wd(14)], [wd(15)]]} />
        <Donut cx={540} cy={1180} r={360} stroke={140} segs={[{ color: WS.cream, from: 0, to: sweep }]} track="rgba(255,255,255,0.16)">
          <div style={{ opacity: name > 0 ? 1 : 0, transform: `scale(${0.8 + 0.2 * name})`, textAlign: "center" }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 92, color: WS.cream, letterSpacing: "-0.05em", lineHeight: 1 }}>{DOMAIN.main}</div>
            <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: WS.cream, marginTop: 14 }}>Your company domain</div>
          </div>
        </Donut>
        <div style={abs(70, 1650, 940, 200)}>
          <LegendRow color={WS.cream} label={DOMAIN.main} value="All of it" p={f < FROM.legend[0] ? 0 : settle(f, FROM.legend[0])} size={48} />
          <LegendRow color={WS.cream} outline label="Anything else" value="None" p={f < FROM.legend[1] ? 0 : settle(f, FROM.legend[1])} size={48} />
        </div>
      </>
    ),
  };
};

const reveal = (f: number, opts: { cut: number; flip: number; grow: number; at: number; color: string; back: string; face: string; first: number }): Slide => {
  const shakeAmt = tween(f, opts.cut + 16, opts.flip, EASE.in) * 1.8;
  const flip = tween(f, opts.flip, opts.grow, EASE.inOut);
  const grow = tween(f, opts.grow, opts.at, EASE.in);
  return {
    bg: <Field f={f} color={opts.color} pattern="dots" />,
    body: (
      <>
        <Words f={f} y={280} size={128} lines={[[wd(opts.first), wd(opts.first + 1)], [wd(opts.first + 2)]]} />
        <MysteryCard f={f} cx={540} cy={1240 - grow * 280} w={860} h={1060} back={opts.back} face={opts.face} label="Top destination" shake={shakeAmt} flip={flip} scale={1 + grow * 1.9} />
      </>
    ),
  };
};

const dest = (f: number) => reveal(f, { cut: DEST.cut, flip: DEST.flip, grow: DEST.grow, at: DEST.spam, color: WS.burgundy, back: "#8C2149", face: WS.red, first: 16 });
const dest2 = (f: number) => reveal(f, { cut: DEST2.cut, flip: DEST2.flip, grow: DEST2.grow, at: DEST2.inbox, color: WS.forest, back: "#1B6B4B", face: WS.green, first: 60 });

const WarnIcon = () => (
  <svg width={110} height={100} viewBox="0 0 110 100" style={{ marginTop: 6 }}>
    <path d="M 55 6 L 104 92 L 6 92 Z" fill={WS.cream} strokeLinejoin="round" stroke={WS.cream} strokeWidth={8} />
    <path d="M 55 36 L 55 62" stroke={WS.wine} strokeWidth={11} strokeLinecap="round" />
    <circle cx={55} cy={78} r={6.5} fill={WS.wine} />
  </svg>
);

const TickIcon = () => (
  <svg width={110} height={110} viewBox="0 0 110 110" style={{ marginTop: 2 }}>
    <circle cx={55} cy={55} r={50} fill={WS.cream} />
    <path d="M 30 56 L 48 74 L 82 38" fill="none" stroke="#127A4A" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const spam = (f: number): Slide => ({
  bg: <Field f={f} color={WS.red} pattern="stripes" tone={-0.07} />,
  shake: slam(f, SPAM.at + 2, 14),
  body: (
    <>
      <Words f={f} y={290} size={70} weight={700} lines={[[{ text: "Your", at: -100 }, { text: "top", at: -100 }, { text: "destination", at: -100 }]]} />
      <Tray x={60} y={1470} w={960} h={560} color={WS.wine} label="Spam" icon={<WarnIcon />}>
        <FallingEnvelopes f={f} n={16} at={SPAM.rain} gap={2} x0={220} x1={860} yFrom={720} yTo={1330} w={300} dur={12} seed="sp" stamp={WS.red} />
      </Tray>
      <BigWord f={f} text="SPAM" at={SPAM.at - 1} size={350} y={400} shadow="12px 18px 0 rgba(90,10,14,0.35)" />
    </>
  ),
});

const GUEST_ROWS: MailRowData[] = [
  { from: "Sam at Willowrig", subject: "quick question about onboarding", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "following up on onboarding", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "one more thing", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "last try, promise", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "quick question about onboarding", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "checking in", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
  { from: "Sam at Willowrig", subject: "quick question about onboarding", initials: "S", color: WS.tangerine, tag: { text: "Spam", color: WS.red } },
];

const guest = (f: number): Slide => {
  const d = tween(f, GUEST.drop, GUEST.drop + 14, EASE.out);
  const stamp = f < GUEST.stamp ? 0 : settle(f, GUEST.stamp);
  const ring = tween(f, GUEST.ring, GUEST.ring + 8);
  const st = f < GUEST.sticker ? 0 : Math.min(1.06, snap(f, GUEST.sticker));
  return {
    bg: <Field f={f} color={WS.red} pattern="dots" tone={-0.07} />,
    shake: slam(f, GUEST.stamp + 2, 8),
    body: (
      <>
        <Words f={f} y={280} size={112} lines={[[wd(20), wd(21)], [wd(22), wd(23)], [wd(24)]]} />
        <MailCard f={f} x={50} y={660} w={980} title="Spam" dot={WS.red} rows={GUEST_ROWS} rowAt={[...GUEST.rows]} />
        {f >= GUEST.drop ? (
          <div style={{ position: "absolute", left: 120, top: -900 + d * 1830, transform: `rotate(${-5 + (1 - d) * 14}deg)` }}>
            <InvoiceCard w={840} to="To Priya Nair, Kestrel" from={DOMAIN.main} stamp={stamp} ring={ring} />
            {st > 0 ? (
              <div style={{ position: "absolute", left: -30, top: -128 }}>
                <Sticker text="Your own invoices." size={72} rot={-4} p={st} />
              </div>
            ) : null}
          </div>
        ) : null}
      </>
    ),
  };
};

const nobody = (f: number): Slide => {
  const rx = keys(f, [[NOBODY.roll, -200], [NOBODY.rollEnd, 1300]], (t) => t);
  const ry = keys(rx, [[-200, 1385], [300, 1385], [380, 1150], [470, 1175], [650, 1175], [720, 1400], [780, 1505], [1300, 1505]], EASE.inOut) - Math.abs(Math.sin(rx / 70)) * 30;
  return {
    bg: <Field f={f} color={WS.night} pattern="rings" tone={0.05} ox={540} oy={1250} />,
    body: (
      <>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <path d="M 470 0 L 610 0 L 760 1250 L 320 1250 Z" fill="rgba(255,240,220,0.1)" />
        </svg>
        <Podium tops={[1460, 1250, 1580]} tone={WS.cream} empty="rgba(255,245,230,0.75)" />
        {f >= NOBODY.roll && f <= NOBODY.rollEnd ? <Tumbleweed x={rx} y={ry} r={75} rot={rx * 0.9} /> : null}
        <Words f={f} y={280} size={140} lines={[[wd(28), wd(29)], [wd(30)]]} />
        <Words f={f} y={560} size={230} lines={[[wd(31, { accent: true })]]} accentColor={WS.pink} />
      </>
    ),
  };
};

const next = (f: number): Slide => {
  const sunY = keys(f, [[NEXT.sun - 40, 2000], [NEXT.sun + 50, 1680]], EASE.out);
  return {
    bg: <Field f={f} color={WS.teal} pattern="rays" tone={0.06} ox={540} oy={1680} />,
    body: (
      <>
        <Sunrise f={f} horizon={1680} sunY={sunY} r={700} sky={WS.teal} bands={["#0B3D3A", "#08302D"]} />
        <Words f={f} y={270} size={200} lines={[[wd(32)]]} />
        <Words f={f} y={480} size={230} lines={[[wd(33)], [wd(34)]]} />
      </>
    ),
  };
};

const SPLIT_COLORS = [WS.mint, WS.sun, WS.pink];
const SPLIT_DOMAINS = [DOMAIN.try, DOMAIN.get, DOMAIN.email];

const split = (f: number): Slide => {
  const crack = tween(f, SPLIT.crack, SPLIT.crack + 12, EASE.inOut);
  const cracked = f >= SPLIT.crack;
  const segs = [0, 1, 2].map((k) => ({ color: f >= SPLIT.legend[k]! ? SPLIT_COLORS[k]! : WS.cream, from: k / 3, to: (k + 1) / 3 }));
  return {
    bg: <Field f={f} color={WS.cobalt} pattern="rings" ox={540} oy={1060} />,
    body: (
      <>
        <Words f={f} y={280} size={106} lines={[[wd(35), wd(36), wd(37)], [wd(38), wd(39), wd(40), wd(41)], [wd(42), wd(43)]]} />
        <Donut cx={540} cy={1060} r={285} stroke={124} segs={segs} gap={crack * 46}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: cracked ? 84 : 72, color: WS.cream, letterSpacing: "-0.05em", lineHeight: 1 }}>{cracked ? "Cold" : DOMAIN.main}</div>
            {cracked ? <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 84, color: WS.cream, letterSpacing: "-0.05em", lineHeight: 1 }}>email</div> : null}
          </div>
        </Donut>
        <div style={abs(70, 1450, 940, 300)}>
          {SPLIT_DOMAINS.map((d, k) => (
            <LegendRow key={d} color={SPLIT_COLORS[k]!} label={d} p={f < SPLIT.legend[k]! ? 0 : settle(f, SPLIT.legend[k]!)} size={52} />
          ))}
        </div>
      </>
    ),
  };
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const warm = (f: number): Slide => ({
  bg: <Field f={f} color={WS.orange} pattern="stripes" tone={-0.06} />,
  body: (
    <>
      <DayBars f={f} x={50} base={1730} w={980} days={DAYS.map((label, i) => ({ label, count: i + 1, at: i === 0 ? WARM.cut - 20 : WARM.cut + i * 8 }))} chipH={150} step={164} limit={6} limitLabel="Daily limit" limitAt={WARM.cut - 18} stamp={WS.orange} />
      <Words f={f} y={280} size={136} lines={[[wd(44), wd(45)], [wd(46), wd(47)]]} />
      <Words f={f} y={572} size={80} lines={[[wd(48), wd(49), wd(50), wd(51), wd(52)]]} />
    </>
  ),
});

const off = (f: number): Slide => ({
  bg: <Field f={f} color={WS.sky} pattern="rays" tone={0.07} ox={1000} oy={760} />,
  body: (
    <>
      <Holiday f={f} horizon={1040} label={DOMAIN.main} sign="Out of office" p={f < OFF.chair ? 0 : settle(f, OFF.chair)} signP={f < OFF.sign ? 0 : Math.min(1, snap(f, OFF.sign))} />
      <Words f={f} y={280} size={120} lines={[[wd(53), wd(54)], [wd(55), wd(56)], [wd(57), wd(58), wd(59, { accent: true, color: WS.ink })]]} />
    </>
  ),
});

const inbox = (f: number): Slide => ({
  bg: <Field f={f} color={WS.green} pattern="rings" tone={-0.07} ox={540} oy={1500} />,
  body: (
    <>
      <Words f={f} y={290} size={70} weight={700} lines={[[{ text: "Your", at: -100 }, { text: "top", at: -100 }, { text: "destination", at: -100 }]]} />
      <Tray x={60} y={1470} w={960} h={560} color="#12754A" label="Inbox" icon={<TickIcon />}>
        <FallingEnvelopes f={f} n={11} at={INBOX.at + 1} gap={2} x0={330} x1={750} yFrom={720} yTo={1400} w={400} dur={11} seed="ib" stamp={WS.green} neat />
      </Tray>
      <BigWord f={f} text="INBOX" at={INBOX.at - 1} size={292} y={430} shadow="12px 18px 0 rgba(6,60,34,0.35)" />
    </>
  ),
});

const reply = (f: number): Slide => {
  const person = (at: number) => (f < at ? 0 : snap(f, at));
  return {
    bg: <Field f={f} color={WS.coral} pattern="rays" tone={0.06} ox={540} oy={1300} />,
    body: (
      <>
        <Podium
          tops={[1500, 1300, 1620]}
          tone={WS.cream}
          avatar={200}
          people={[
            { initials: "PN", name: "Priya Nair", color: WS.mint, p: person(REPLY.others[0]) },
            { initials: "DO", name: "Daniel Okafor", color: WS.sun, p: person(REPLY.daniel) },
            { initials: "MC", name: "Maya Chen", color: WS.pink, p: person(REPLY.others[1]) },
          ]}
        />
        <Confetti f={f} at={REPLY.confetti} n={30} />
        <Words f={f} y={280} size={120} lines={[[wd(65), wd(66), wd(67)]]} />
        <Words f={f} y={410} size={134} lines={[[wd(68), wd(69)]]} color={WS.ink} />
        <div style={abs(70, 610, 940, 340)}>
          <ReplyBubble name="Daniel Okafor" initials="DO" color={WS.sun} subject="Re: quick question about onboarding" body="Let's talk. Lunch next week?" p={f < REPLY.bubble ? 0 : settle(f, REPLY.bubble)} />
        </div>
      </>
    ),
  };
};

const brand = (f: number): Slide => {
  const p = settle(f, BRAND.cut - 12);
  return {
    bg: <Field f={f} color={WS.brand} pattern="rings" tone={-0.08} ox={540} oy={1700} />,
    body: (
      <>
        <Words f={f} y={280} size={124} lines={[[wd(72), wd(73)], [wd(74), wd(75)], [wd(76)]]} />
        <div style={{ position: "absolute", left: 60, top: 700, transform: `translateY(${(1 - p) * 200}px)` }}>
          <BrandPanel
            f={f}
            w={960}
            logoAt={BRAND.panel}
            rows={[
              { label: DOMAIN.try, state: "healthy", at: BRAND.rows[0] },
              { label: DOMAIN.get, state: "healthy", at: BRAND.rows[1] },
              { label: DOMAIN.email, state: "healthy", at: BRAND.rows[2] },
              { label: "Warm-up", state: "on", at: BRAND.rows[3] },
              { label: DOMAIN.main, state: "protected", at: BRAND.rows[4] },
            ]}
          />
        </div>
      </>
    ),
  };
};

const share = (f: number): Slide => {
  const card = settle(f, SHARE.cut - 14);
  const under = tween(f, SHARE.url + 14, SHARE.url + 30, EASE.inOut);
  const btn = f < SHARE.button ? 0 : settle(f, SHARE.button);
  const press = f >= SHARE.press && f < SHARE.press + 8 ? 1 - Math.abs(f - SHARE.press - 3) / 5 : 0;
  const sum = (at: number) => (f < at ? 0 : settle(f, at));
  return {
    bg: <Field f={f} color={WS.brand} pattern="rays" tone={0.05} ox={540} oy={1000} />,
    body: (
      <>
        <div style={{ position: "absolute", left: 50, top: 270, width: 980, height: 1330, background: WS.paper, borderRadius: 54, boxShadow: drop(1.8), transform: `translateY(${(1 - card) * 400}px) rotate(-1.2deg)` }}>
          <div style={abs(60, 56, 860, 90, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
            <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
            <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 40, color: WS.brand }}>Your next year</div>
          </div>
          <Words f={f} x={56} y={200} size={176} color={WS.ink} weight={760} lines={[[wd(77), wd(78)]]} />
          <Words f={f} x={56} y={420} size={136} color={WS.brand} weight={740} lines={[[wd(80)]]} />
          <div style={abs(60, 580, 800 * under, 14, { background: WS.brand, borderRadius: 7 })} />
          <Words f={f} x={56} y={640} size={104} color={WS.ink} lines={[[wd(81, { accent: true }), wd(82, { accent: true }), wd(83, { accent: true }), wd(84, { accent: true })]]} />
          <div style={abs(60, 860, 860, 3, { background: "rgba(23,18,29,0.1)" })} />
          {[
            { k: "Top destination", v: "Inbox", c: WS.green, at: SHARE.cut - 12 },
            { k: "Top reply", v: "Daniel Okafor", c: WS.sun, at: SHARE.cut - 9 },
            { k: "Sending domains", v: "Warmed up", c: WS.mint, at: SHARE.cut - 6 },
          ].map((r, i) => (
            <div key={r.k} style={abs(60, 910 + i * 120, 860, 100, { display: "flex", alignItems: "center", gap: 24, opacity: sum(r.at) > 0 ? 1 : 0, transform: `translateX(${(1 - sum(r.at)) * -40}px)` })}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: r.c }} />
              <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 600, fontSize: 44, color: "#5E5866" }}>{r.k}</div>
              <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 52, color: WS.ink, letterSpacing: "-0.04em" }}>{r.v}</div>
            </div>
          ))}
        </div>
        <div style={abs(160, 1660, 760, 140)}>
          <ShareButton text="Share your year" p={btn} press={press} />
        </div>
      </>
    ),
  };
};

const RENDER: Record<string, (f: number) => Slide> = { cover, sent, from, dest, spam, guest, nobody, next, split, warm, off, dest2, inbox, reply, brand, share };

const slideAt = (f: number) => {
  let k = 0;
  for (let i = 0; i < SLIDES.length; i++) if (f >= SLIDES[i]!.at) k = i;
  return k;
};

const segBounds = (k: number) => {
  const s = SLIDES[k]!;
  const first = SLIDES.findIndex((x) => x.deck === s.deck && x.seg === s.seg);
  const after = SLIDES.find((x, i) => i > k && (x.deck !== s.deck || x.seg !== s.seg));
  return { start: SLIDES[first]!.at, end: after ? after.at : DURATION - 20 };
};

const THUMBS = [SENT.cut, NEXT.cut];

const Hand: React.FC<{ f: number }> = ({ f }) => {
  for (const at of THUMBS) {
    if (f >= at - 14 && f <= at + 16) {
      const p = Math.min(tween(f, at - 14, at - 3, EASE.out), 1 - tween(f, at + 4, at + 16, EASE.in));
      const press = f >= at - 3 && f < at + 4 ? 1 : 0;
      return <Thumb x={940} y={1050} p={p} press={press} />;
    }
  }
  if (f >= SHARE.press - 16) {
    const p = Math.min(tween(f, SHARE.press - 16, SHARE.press - 3, EASE.out), 1 - tween(f, SHARE.press + 8, SHARE.press + 26, EASE.inOut));
    if (p <= 0) return null;
    const press = f >= SHARE.press && f < SHARE.press + 8 ? 1 : 0;
    return <Thumb x={870} y={1730} p={p} press={press} rot={-20} />;
  }
  return null;
};

export const YourYear: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: WS.tangerine }} />;

  const k = slideAt(f);
  const s = SLIDES[k]!;
  const slide = RENDER[s.id]!(f);
  const { start, end } = segBounds(k);
  const push = 1 + 0.025 * Math.min(1, (f - s.at) / Math.max(1, (SLIDES[k + 1]?.at ?? DURATION) - s.at));
  const sh = slide.shake ?? { x: 0, y: 0 };
  const n = DECK_SEGS[s.deck];
  const grow = s.deck === 1 ? Array.from({ length: n }, (_, i) => tween(f, NEXT.cut + 2 + i * 3, NEXT.cut + 12 + i * 3, EASE.out)) : undefined;
  const tap = TAPS.filter((t) => f >= t && f <= t + 16).pop();

  return (
    <AbsoluteFill style={{ background: WS.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {slide.bg}
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 42%" }}>{slide.body}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,20,0.28) 0px, rgba(10,6,20,0) 230px)" }} />
      <StatusBar />
      <Progress n={n} i={s.seg} p={(f - start) / (end - start)} grow={grow} />
      <StoryHeader title="Sam at Willowrig" sub={s.deck === 0 ? "This year in cold email" : "Next year in cold email"} />
      {tap !== undefined ? <Tap f={f} at={tap} /> : null}
      <Hand f={f} />
      <Vignette strength={0.26} color="10,6,20" />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

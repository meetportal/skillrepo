import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { clamp } from "../craft";
import { Burst, Cutout, SunDisc, EnvelopeArt, GaugeArt, HalftoneDefs, Headline, Host, IceBlock, Label, LetterArt, LogoPlate, MachineArt, MailboxArt, Masthead, P, PadlockArt, Page, Pinned, SpamBinArt, Stamp, TearAway, ThermoArt } from "../kits/collage-show";
import { onTwos } from "../kits/zine";
import { EndCard } from "../reel09/endcard";
import { END_AT, P_CAUSES, P_FIX, P_SETUP, P_SPAM, t } from "./timing";

const TEAR = 14;
const TITLE = "THE SENDING SHOW";
const KICKER = "SPECIAL ISSUE";

const COUNT = [
  { at: -4, word: "THREE", size: 118, bg: P.teal },
  { at: t(1) - 2, word: "TWO", size: 200, bg: P.tomato },
  { at: t(2) - 2, word: "ONE", size: 200, bg: P.teal },
  { at: t(3) - 2, word: "GO!", size: 230, bg: P.tomato },
];

const Countdown: React.FC<{ f: number }> = ({ f }) => {
  const cur = [...COUNT].reverse().find((c) => f >= c.at) ?? COUNT[0]!;
  return (
    <Page f={f} seed={11}>
      <SunDisc f={f} x={250} y={1240} size={980} colors={[P.teal, "#2A9F9B"]} seed={111} />
      <Masthead f={f} title={TITLE} kicker={KICKER} seed={1} />
      {COUNT.map((c, i) =>
        c === cur ? (
          <Cutout key={i} f={f} at={c.at} x={640} y={790} w={660} h={660} seed={20 + i} rot={-4 + i * 3}>
            <Burst size={660} colors={[c.bg, c.bg === P.teal ? "#2A9F9B" : "#EA5E4E"]} spin={Math.floor(f / 4) * 2} />
            <div style={{ position: "absolute", inset: 70, borderRadius: "50%", background: P.cream, border: `10px solid ${P.ink}` }} />
            <Headline f={f} at={c.at} x={330} y={340} size={c.size} seed={30 + i} font="serif" color={c.word === "GO!" ? P.tomato : P.ink}>
              {c.word}
            </Headline>
          </Cutout>
        ) : null,
      )}
      <Pinned f={f} x={400} y={480} seed={41} rot={-38} />
      <Host f={f} x={290} y={1980} scale={1.02} poses={[{ at: 0, arm: 128, hand: "point", face: "smile" }, { at: t(3) - 2, arm: 168, arm2: 40, hand: "thumb", face: "grin" }]} />
    </Page>
  );
};

const FALLING = [
  { x0: 980, y0: 420, r: 30, d: 0 },
  { x0: 640, y0: 380, r: -24, d: 4 },
  { x0: 880, y0: 300, r: 16, d: 8 },
  { x0: 720, y0: 260, r: -10, d: 12 },
];

const Spam: React.FC<{ f: number }> = ({ f }) => (
  <Page f={f} seed={12}>
    <SunDisc f={f} x={250} y={1240} size={980} colors={[P.tomato, "#EA5E4E"]} seed={112} />
    <Masthead f={f} title={TITLE} kicker={KICKER} seed={2} />
    <Headline f={f} at={t(4)} y={470} size={124} seed={51}>YOUR COLD EMAILS</Headline>
    <Headline f={f} at={t(8)} y={620} size={132} seed={52} font="serif" color={P.tomato} rot={-2}>LANDING IN SPAM.</Headline>
    <Cutout f={f} at={P_SPAM + 4} x={790} y={1330} w={440} h={560} seed={53} rot={3}>
      <SpamBinArt w={440} />
    </Cutout>
    {FALLING.map((e, i) => {
      const start = t(6) + e.d;
      if (f < start) return null;
      const p = clamp((onTwos(f) - start) / 14);
      if (p >= 1) return null;
      return (
        <Cutout key={i} f={f} x={e.x0 + (800 - e.x0) * p} y={e.y0 + (1090 - e.y0) * p * p} w={220} h={152} seed={60 + i} rot={e.r * (1 - p) + p * 70} lift={0.6}>
          <EnvelopeArt w={220} />
        </Cutout>
      );
    })}
    <Host f={f} x={290} y={1980} scale={1.02} poses={[{ at: 0, arm: 96, hand: "point", face: "smile" }, { at: t(8), arm: 100, hand: "point", face: "frown" }, { at: t(10), arm: 150, arm2: 150, hand: "open", face: "shock" }]} />
  </Page>
);

const Setup: React.FC<{ f: number }> = ({ f }) => (
  <Page f={f} seed={13}>
    <SunDisc f={f} x={250} y={1240} size={980} colors={[P.tomato, "#EA5E4E"]} seed={113} />
    <Masthead f={f} title={TITLE} kicker={KICKER} seed={3} />
    <Headline f={f} at={t(12)} y={470} size={140} seed={71} font="serif">NOT YOUR COPY.</Headline>
    <Headline f={f} at={t(18)} y={630} size={160} seed={72} color={P.tomato} rot={-2}>YOUR SETUP.</Headline>
    <Cutout f={f} at={t(11)} x={830} y={950} w={320} h={416} seed={73} rot={7}>
      <LetterArt w={320} />
      <Stamp f={f} at={t(15) + 2} x={170} y={300} text="FINE" size={66} />
    </Cutout>
    <Cutout f={f} at={t(16)} x={700} y={1380} w={470} h={540} seed={74} rot={-3}>
      <MachineArt w={470} f={f} />
    </Cutout>
    <Host f={f} x={260} y={1980} scale={1} poses={[{ at: 0, arm: 112, hand: "open", face: "smile" }, { at: t(16), arm: 78, hand: "point", face: "frown" }, { at: t(19), arm: 70, hand: "point", face: "shock" }]} />
  </Page>
);

const ROWS = [750, 1100, 1450];

const Causes: React.FC<{ f: number }> = ({ f }) => (
  <Page f={f} seed={14}>
    <SunDisc f={f} x={250} y={1240} size={980} colors={[P.tomato, "#EA5E4E"]} seed={114} />
    <Masthead f={f} title={TITLE} kicker={KICKER} seed={4} />
    <Headline f={f} at={P_CAUSES + 2} y={440} size={140} seed={80} font="serif" color={P.tomato}>WHAT BROKE IT</Headline>
    <Cutout f={f} at={t(20)} x={800} y={ROWS[0]! - 70} w={260} h={338} seed={81} rot={-4}>
      <MailboxArt w={260} color={P.tomato} stuffed={4} />
    </Cutout>
    <Label f={f} at={t(21)} x={770} y={ROWS[0]! + 140} lines={["ONE", "DOMAIN"]} color={P.tomato} seed={82} rot={-3} />
    <Cutout f={f} at={t(22)} x={800} y={ROWS[1]! - 70} w={300} h={300} seed={83} rot={5}>
      <IceBlock w={300}>
        <ThermoArt w={100} level={0.1} hot={false} />
      </IceBlock>
    </Cutout>
    <Label f={f} at={t(23)} x={770} y={ROWS[1]! + 140} lines={["NO", "WARM-UP"]} color={P.tomato} seed={84} rot={2} />
    <Cutout f={f} at={t(24)} x={800} y={ROWS[2]! - 70} w={230} h={288} seed={85} rot={-6}>
      <PadlockArt w={230} open />
    </Cutout>
    <Label f={f} at={t(25)} x={770} y={ROWS[2]! + 140} lines={["NO SPF,", "DKIM, DMARC"]} size={58} color={P.tomato} seed={86} rot={-2} />
    <Host
      f={f}
      x={250}
      y={1990}
      scale={1.08}
      poses={[
        { at: 0, arm: 120, hand: "point", face: "frown" },
        { at: t(22), arm: 96, hand: "point", face: "frown" },
        { at: t(24), arm: 72, hand: "point", face: "shock" },
        { at: t(28), arm: 30, arm2: 30, hand: "open", face: "frown" },
      ]}
    />
  </Page>
);

const Fix: React.FC<{ f: number }> = ({ f }) => {
  const swing = Math.floor(Math.max(0, onTwos(f) - t(38)) / 2);
  const needle = f < t(38) ? 62 : ([62, 30, -20, -64, -48, -56, -52][Math.min(6, swing)] ?? -52);
  return (
    <Page f={f} seed={15}>
      <SunDisc f={f} x={250} y={1240} size={980} colors={[P.teal, "#2A9F9B"]} seed={115} />
      <Masthead f={f} title={TITLE} kicker={KICKER} seed={5} />
      <LogoPlate f={f} at={t(29)} x={470} y={450} w={600} seed={91} rot={-3} />
      <Stamp f={f} at={t(33)} x={860} y={470} text="BUILT RIGHT" size={48} rot={-12} />
      {[
        { out: t(34), y: ROWS[0]! - 70, node: <MailboxArt w={240} color={P.tomato} stuffed={4} />, w: 240, h: 312 },
        { out: t(36), y: ROWS[1]! - 70, node: <IceBlock w={260}><ThermoArt w={86} level={0.1} hot={false} /></IceBlock>, w: 260, h: 260 },
        { out: t(38) - 4, y: ROWS[2]! - 70, node: <PadlockArt w={210} open />, w: 210, h: 262 },
      ].map((g, i) =>
        f < g.out ? (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: 0.45, filter: "grayscale(0.7)" }}>
            <Cutout f={f} x={800} y={g.y} w={g.w} h={g.h} seed={180 + i} rot={-4 + i * 4}>
              {g.node}
              <svg viewBox="0 0 100 100" width={g.w} height={g.h} style={{ position: "absolute", inset: 0 }} preserveAspectRatio="none">
                <path d="M 10 10 L 90 90 M 90 10 L 10 90" stroke={P.tomato} strokeWidth={9} strokeLinecap="round" />
              </svg>
            </Cutout>
          </div>
        ) : null,
      )}
      <Cutout f={f} at={t(34)} x={800} y={ROWS[0]! - 70} w={400} h={220} seed={92} rot={-2}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          {[0, 1, 2].map((i) => (
            <MailboxArt key={i} w={124} color={P.teal} />
          ))}
        </div>
      </Cutout>
      <Label f={f} at={t(35)} x={770} y={ROWS[0]! + 140} lines={["SEPARATE", "DOMAINS"]} color={P.teal} seed={93} rot={-3} />
      <Cutout f={f} at={t(36)} x={800} y={ROWS[1]! - 70} w={300} h={300} seed={94} rot={4}>
        <Burst size={300} colors={["#F2B8A8", P.tomato]} spin={Math.floor(f / 4) * 3} />
        <div style={{ position: "absolute", left: 100, top: 10 }}>
          <ThermoArt w={100} level={clamp((onTwos(f) - t(36)) / 16) * 0.9} hot />
        </div>
      </Cutout>
      <Label f={f} at={t(37)} x={770} y={ROWS[1]! + 140} lines={["WARM", "INBOXES"]} color={P.teal} seed={95} rot={2} />
      <Cutout f={f} at={t(38) - 4} x={800} y={ROWS[2]! - 60} w={360} h={234} seed={96} rot={-3}>
        <GaugeArt w={360} angle={needle} />
      </Cutout>
      <Label f={f} at={t(39)} x={770} y={ROWS[2]! + 140} lines={["SAFE", "LIMITS"]} color={P.teal} seed={97} rot={-2} />
      <Host
        f={f}
        x={250}
        y={1980}
        scale={1.08}
        poses={[
          { at: 0, arm: 168, arm2: 30, hand: "thumb", face: "grin" },
          { at: t(34), arm: 112, hand: "point", face: "smile" },
          { at: t(36), arm: 92, hand: "point", face: "smile" },
          { at: t(38), arm: 70, hand: "point", face: "smile" },
          { at: t(39) + 8, arm: 168, arm2: 40, hand: "thumb", face: "grin" },
        ]}
      />
    </Page>
  );
};

const PAGES: { from: number; to: number; C: React.FC<{ f: number }>; seed: number }[] = [
  { from: 0, to: P_SPAM, C: Countdown, seed: 3 },
  { from: P_SPAM, to: P_SETUP, C: Spam, seed: 7 },
  { from: P_SETUP, to: P_CAUSES, C: Setup, seed: 11 },
  { from: P_CAUSES, to: P_FIX, C: Causes, seed: 17 },
  { from: P_FIX, to: END_AT + 40, C: Fix, seed: 23 },
];

export const CollageShow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: P.ink, overflow: "hidden" }}>
      <HalftoneDefs />
      {[...PAGES].reverse().map((p) =>
        f >= p.from && f < p.to + TEAR ? (
          <TearAway key={p.from} f={f} at={p.to} dur={TEAR} seed={p.seed}>
            <p.C f={f} />
          </TearAway>
        ) : null,
      )}
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Your setup,", "built *right.*"]} proof={["Separate domains", "Warm inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

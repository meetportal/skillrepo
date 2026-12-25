import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/123-english-swiss-grid/words.json";
import { EASE, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import {
  Block,
  BodyCopy,
  COL,
  colX,
  Disc,
  EnvelopeRow,
  GROT,
  kick,
  Label,
  Meta,
  misreg,
  PosterCaption,
  Preload,
  QuoteMark,
  Rule,
  Sheet,
  Slab,
  SpecTable,
  spanW,
  spread,
  Strike,
  SW,
  TempBar,
  useSwissReady,
  Wall,
  X0,
  X1,
} from "../kits/swiss-poster-pro";
import { ADVICE, ARRIVE, BRAND, CAPTION_SKIP, CTA, ENVELOPES, FROM, HOOK, NOT, PACE, PANS, PART, QUIET, READ, SHEETS, VO_AT, WARM, WRITE } from "./timing";

const LOGO = "logos/mailinfra-logo-color.svg";

const COLOPHON = [
  { c: 0, span: 3, text: "Willowrig" },
  { c: 4, span: 4, text: "Sam, sending cold email from a quiet domain." },
  { c: 8, span: 4, text: "Screen printed in black and signal red on heavy stock." },
];

const FooterBand: React.FC<{ f: number; color: string; lines: string[]; at?: number }> = ({ f, color, lines, at = -40 }) => (
  <Block f={f} at={at} x={X0 - 6} y={1336} w={X1 - X0 + 12} h={270} color={color} len={10}>
    <div style={{ position: "absolute", left: 22, top: 28, fontFamily: GROT, fontWeight: 900, fontSize: 104, lineHeight: "94px", letterSpacing: "-0.05em", color: SW.paper, textShadow: spread(SW.paper) }}>
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  </Block>
);

const Hook: React.FC<{ f: number }> = ({ f }) => {
  if (f >= ADVICE.shorter) return null;
  const k = tween(f, HOOK.is - 3, HOOK.is + 11, EASE.inOut);
  const s = 1 - 0.58 * k;
  const lines = ["COLD", "EMAIL", "ADVICE"];
  const discX = keys(f, [
    [HOOK.is - 3, 800],
    [HOOK.is + 13, 790],
  ]);
  const discY = keys(f, [
    [HOOK.is - 3, 1050],
    [HOOK.is + 13, 800],
  ]);
  const discR = keys(f, [
    [HOOK.is - 3, 300],
    [HOOK.is + 13, 250],
  ]);
  return (
    <>
      <Disc f={f} at={-30} cx={discX} cy={discY} r={discR} />
      {lines.map((line, i) => (
        <div
          key={line}
          style={{
            position: "absolute",
            left: X0 - 8,
            top: 290 + i * (215 - 123 * k),
            fontFamily: GROT,
            fontWeight: 900,
            fontSize: 250,
            lineHeight: "215px",
            letterSpacing: "-0.05em",
            color: SW.ink,
            textShadow: spread(SW.ink),
            transform: `scale(${s})`,
            transformOrigin: "0 0",
            whiteSpace: "nowrap",
          }}
        >
          {line}
        </div>
      ))}
      <Slab f={f} at={HOOK.is + 4} lines={["is about"]} y={290 + 3 * 92} size={105} color={SW.red} enter="rise" weight={850} tracking={-0.04} />
      <Slab f={f} at={HOOK.words} lines={["WORDS."]} y={690} size={238} />
    </>
  );
};

const Advice: React.FC<{ f: number }> = ({ f }) => {
  if (f < ADVICE.shorter - 1 || f >= ARRIVE.but + 24) return null;
  const k = tween(f, ADVICE.fine - 6, ADVICE.fine + 5, EASE.inOut);
  const s = 1 - 0.72 * k;
  const dx = 56 * k;
  const dy = 612 * k;
  const out = ARRIVE.but;
  const o = tween(f, out + 1, out + 12, EASE.in);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx - o * 1250}px, ${dy}px) scale(${s})`, transformOrigin: `${X0 - 6}px 290px` }}>
        <Slab f={f} at={ADVICE.shorter} lines={["SHORTER."]} y={290} size={196} />
        <Slab f={f} at={ADVICE.friendlier} lines={["FRIEND-", "LIER."]} y={480} size={196} />
        <Slab f={f} at={ADVICE.joke} lines={["ADD A", "JOKE."]} y={839} size={196} color={SW.red} />
      </div>
      {k > 0.5 && (
        <div style={{ position: "absolute", left: X0 - 4, top: 890, fontFamily: GROT, fontWeight: 900, fontSize: 96, lineHeight: 1, color: SW.red, textShadow: spread(SW.red), transform: `${misreg(SW.red)} translateX(${-o * 1250}px)`, opacity: tween(f, ADVICE.fine + 6, ADVICE.fine + 9) }}>
          *
        </div>
      )}
      <Slab f={f} at={ADVICE.fine + 6} lines={["FINE."]} y={300} size={330} out={out} />
      {f >= ADVICE.fine + 8 && (
        <div style={{ position: "absolute", left: X0 + 752, top: 286, fontFamily: GROT, fontWeight: 900, fontSize: 210, lineHeight: 1, color: SW.red, textShadow: spread(SW.red), transform: `${misreg(SW.red)} scale(${0.6 + 0.4 * snap(f, ADVICE.fine + 8)}) translateX(${-tween(f, out + 2, out + 14, EASE.in) * 1250}px)`, transformOrigin: "0 0" }}>
          *
        </div>
      )}
    </>
  );
};

const Arrive: React.FC<{ f: number }> = ({ f }) => {
  if (f < ARRIVE.but + 5 || f >= PART.so - 3) return null;
  return (
    <>
      <Slab f={f} at={ARRIVE.but + 7} lines={["THE WORDS"]} y={300} size={138} leading={0.9} outline enter="rise" />
      <Slab f={f} at={ARRIVE.only} lines={["ONLY MATTER"]} y={426} size={138} leading={0.9} outline enter="rise" />
      <Slab f={f} at={ARRIVE.ifThey} lines={["IF THEY"]} y={552} size={138} leading={0.9} outline enter="rise" />
      <Slab f={f} at={ARRIVE.arrive} lines={["ARRIVE."]} y={700} size={240} leading={0.86} outline fillAt={ARRIVE.arrive + 10} enter="rise" />
      <Label f={f} at={ARRIVE.but + 9} x={colX(0)} y={1000} text="Layout, not yet printed." size={44} weight={600} color={SW.blue} />
    </>
  );
};

const Header: React.FC<{ f: number }> = ({ f }) => {
  if (f < PART.so - 6 || f >= FROM.where) return null;
  const at = PART.so - 3;
  const out = FROM.where;
  const valueStyle = { size: 84, weight: 650, tracking: -0.02, leading: 1.08, enter: "slam" as const };
  const redK = tween(f, PART.part, PART.part + 8);
  const boxK = tween(f, PART.part + 2, PART.part + 14, EASE.inOut);
  const boxOut = tween(f, out, out + 8, EASE.in);
  const blink = Math.floor((f - PART.part) / 14) % 2 === 0 ? 1 : 0;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-tween(f, out - 2, out + 6, EASE.in) * 1250}px)` }}>
        <Rule f={f} at={at - 2} y={300} h={6} len={8} />
        <Label f={f} at={at} x={colX(0)} y={330} text="To" size={48} weight={750} />
        <Slab f={f} at={at + 1} lines={["Ethan Park"]} x={colX(3) - 2} y={318} {...valueStyle} />
        <Rule f={f} at={at} y={470} h={6} len={8} />
        <Label f={f} at={at + 2} x={colX(0)} y={500} text="Subject" size={48} weight={750} />
        <Slab f={f} at={at + 3} lines={["quick question", "about onboarding"]} lineAt={[at + 3, at + 5]} x={colX(3) - 2} y={488} {...valueStyle} />
      </div>
      <Rule f={f} at={at + 2} y={760} h={6 + 6 * redK} color={redK > 0.5 ? SW.red : SW.ink} />
      {f < out && (
        <div style={{ position: "absolute", left: colX(0), top: 790, fontFamily: GROT, fontWeight: 750, fontSize: 48, color: redK > 0.5 ? SW.red : SW.ink, textShadow: spread(redK > 0.5 ? SW.red : SW.ink), opacity: tween(f, at + 4, at + 8), transform: misreg(redK > 0.5 ? SW.red : SW.ink) }}>From</div>
      )}
      {boxK > 0 && boxOut < 1 && (
        <div style={{ position: "absolute", left: colX(3), top: 790, width: spanW(9) * boxK, height: 300, border: `8px solid ${SW.red}`, transform: `${misreg(SW.red)}`, opacity: 1 - boxOut, boxShadow: `0 0 2px ${SW.red}` }}>
          <div style={{ position: "absolute", left: 36, top: 70, width: 14, height: 140, background: SW.red, opacity: blink }} />
        </div>
      )}
      <Rule f={f} at={at + 4} y={1120} h={6} />
    </>
  );
};

const FromPoster: React.FC<{ f: number }> = ({ f }) => {
  if (f < FROM.where) return null;
  const g = tween(f, FROM.where, FROM.where + 13, EASE.inOut);
  const s = 48 / 340 + (1 - 48 / 340) * g;
  const fx = colX(0) + (X0 - 12 - colX(0)) * g;
  const fy = 776 + (276 - 776) * g;
  const color = g < 0.5 ? SW.red : SW.ink;
  const q = tween(f, QUIET.a - 2, QUIET.a + 8, EASE.inOut);
  const lineTop = 752;
  return (
    <>
      <div style={{ position: "absolute", left: fx, top: fy, fontFamily: GROT, fontWeight: 900, fontSize: 340, lineHeight: "292px", letterSpacing: "-0.05em", color, textShadow: spread(color), transform: `scale(${s})`, transformOrigin: "0 0", whiteSpace: "nowrap" }}>FROM</div>
      <Rule f={f} at={FROM.where + 10} y={586} h={12} len={10} />
      <Slab f={f} at={FROM.sent - 6} lines={["sam@"]} y={610} size={165} tracking={-0.04} enter="set" rate={1.4} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${52 * q}px, ${(1084 - lineTop) * q}px) scale(${1 - 0.66 * q})`, transformOrigin: `${X0 - 6}px ${lineTop}px` }}>
        <Slab f={f} at={FROM.from - 8} lines={["willowrig.co"]} y={lineTop} size={165} tracking={-0.04} enter="set" rate={1.3} />
        <Strike f={f} at={NOT.main} x={X0 - 14} y={lineTop + 84} w={850} h={26} dur={8} />
        <Strike f={f} at={NOT.never} x={X0 - 4} y={lineTop + 100} w={830} h={22} dur={7} rot={1.4} />
      </div>
      {f < QUIET.a - 2 && <Label f={f} at={NOT.domain} x={colX(0)} y={930} text="your main domain" size={64} weight={800} color={SW.red} />}
      <Block f={f} at={NOT.never} x={X0 - 6} y={1018} w={X1 - X0 + 12} h={200} color={SW.red} len={5} out={QUIET.a - 2} outLen={0.01}>
        <div style={{ position: "absolute", left: 22, top: 4, fontFamily: GROT, fontWeight: 900, fontSize: 176, lineHeight: "192px", letterSpacing: "-0.05em", color: SW.paper, textShadow: spread(SW.paper) }}>NEVER.</div>
      </Block>
      <Slab f={f} at={QUIET.a + 9} lines={["trywillowrig", ".com"]} lineAt={[QUIET.a + 9, QUIET.a + 27]} y={lineTop} size={165} tracking={-0.04} enter="set" rate={1.45} accent={{ line: 0, from: 0, to: 3, color: SW.red }} />
    </>
  );
};

const SheetA = (f: number, live: boolean) => (
  <Sheet f={f} grid={{ at: -60, snaps: [ADVICE.shorter, ADVICE.fine, ARRIVE.but + 16, PART.so - 3, FROM.where, QUIET.a] }}>
    <Meta f={f} left="Cold email" leftSub="A poster series" mid="Where it's sent from" right="Sheet A: the words" />
    <Hook f={f} />
    <Advice f={f} />
    <Arrive f={f} />
    <Header f={f} />
    <FromPoster f={f} />
    <FooterBand f={f} color={SW.ink} lines={["Cold email,", "on paper."]} />
    <BodyCopy f={f} at={-40} y={1660} cols={COLOPHON} />
    {live && <PosterCaption f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} />}
  </Sheet>
);

const Warm: React.FC<{ f: number }> = ({ f }) => {
  const swap = PACE.human;
  const rowY = keys(f, [
    [swap - 2, 1086],
    [swap + 12, 936],
  ]);
  return (
    <>
      {f < WRITE.then && <Label f={f} at={SHEETS[1]!.from - 40} x={colX(0)} y={286} text="sam@trywillowrig.com" size={64} weight={800} />}
      <Slab f={f} at={SHEETS[1]!.from - 40} lines={["WARMED", "UP."]} y={372} size={206} enter="cut" out={swap} outTo="cut" />
      {f < swap && <TempBar f={f} at={SHEETS[1]!.from - 40} from={WARM.warmed + 6} to={PACE.sending + 16} y={760} />}
      <Slab f={f} at={swap} lines={["HUMAN", "PACE."]} y={372} size={236} out={WRITE.then} outTo="cut" />
      <EnvelopeRow f={f} times={ENVELOPES} y={rowY} hot={1} />
      <Slab f={f} at={WRITE.then} lines={["Shorter."]} x={colX(0) - 8} y={384} size={190} tracking={-0.045} enter="slam" />
      <Slab f={f} at={WRITE.then + 6} lines={["Friendlier."]} x={colX(2) - 6} y={566} size={170} weight={300} tracking={-0.035} enter="rise" />
      <Slab f={f} at={WRITE.write + 4} lines={["Add a joke."]} x={colX(0) - 8} y={740} size={170} tracking={-0.045} color={SW.red} enter="rise" />
    </>
  );
};

const SheetB = (f: number, live: boolean) => (
  <Sheet f={f} grid={{ at: SHEETS[1]!.from - 80, snaps: [PACE.human, WRITE.then] }}>
    <Meta f={f} left="Cold email" leftSub="A poster series" mid="Warm first, then slowly" right="Sheet B: the pace" />
    <Warm f={f} />
    <FooterBand f={f} color={SW.red} lines={["Warm first.", "Then send."]} />
    <BodyCopy f={f} at={-40} y={1660} cols={COLOPHON} />
    {live && <PosterCaption f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} />}
  </Sheet>
);

const Reply: React.FC<{ f: number }> = ({ f }) => {
  const out = BRAND.mailinfra;
  const logo = settle(f, out);
  const before = f < out;
  return (
    <>
      {before && <QuoteMark f={f} at={READ.now - 16} x={22} y={176} size={560} />}
      {before && <Slab f={f} at={READ.now} lines={["Read every", "word. Free", "next week?"]} lineAt={[READ.now, READ.now + 4, READ.now + 8]} y={480} size={160} leading={0.9} tracking={-0.045} enter="rise" />}
      {before && <Rule f={f} at={READ.now + 12} y={950} w={COL * 2 + 16} h={12} color={SW.red} len={8} />}
      {before && <Label f={f} at={READ.now + 14} x={colX(0)} y={984} text="Ethan Park" size={76} weight={850} />}
      {before && <Label f={f} at={READ.now + 18} x={colX(0)} y={1070} text="Re: quick question about onboarding" size={42} weight={500} />}
      {f >= out && <Img src={staticFile(LOGO)} style={{ position: "absolute", left: X0, top: 300, width: 600, transform: `translateY(${(1 - logo) * 30}px)` }} />}
      <SpecTable
        f={f}
        at={out + 1}
        y={520}
        stagger={3}
        rows={[
          { label: "Sending domain", value: "trywillowrig.com" },
          { label: "Warm-up", value: "On" },
          { label: "Pace", value: "Human" },
          { label: "SPF, DKIM, DMARC", value: "Pass" },
        ]}
      />
    </>
  );
};

const CornerLogo: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <Img src={staticFile(LOGO)} style={{ position: "absolute", left: colX(8), top: 126, width: spanW(4), opacity: tween(f, at, at + 12) }} />
);

const SheetC = (f: number, live: boolean) => (
  <Sheet f={f} grid={{ at: SHEETS[2]!.from - 80, snaps: [BRAND.mailinfra] }}>
    <Meta f={f} left="Cold email" leftSub="A poster series" mid="Now somebody's reading" right="" />
    <Reply f={f} />
    <FooterBand f={f} color={SW.ink} lines={["Replies,", "on paper."]} />
    <BodyCopy f={f} at={-40} y={1660} cols={COLOPHON} />
    {live && <PosterCaption f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} />}
  </Sheet>
);

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const replied = [2, 5, 7, 10].filter((_, i) => f >= CTA.works + 10 + i * 15);
  return (
    <>
      <Slab f={f} at={CTA.start} lines={["Start"]} x={X0 - 14} y={276} size={400} tracking={-0.055} />
      <Slab f={f} at={CTA.free} lines={["free."]} x={X0 - 14} y={620} size={400} tracking={-0.055} />
      <Slab f={f} at={CTA.url - 2} lines={["mailinfra.co"]} y={990} size={150} tracking={-0.04} enter="set" rate={1.5} />
      <Slab f={f} at={CTA.pay} lines={["Pay once it works."]} y={1146} size={104} weight={800} tracking={-0.03} color={SW.red} enter="rise" />
      <Disc f={f} at={SHEETS[3]!.from - 40} cx={870} cy={1610} r={240} />
      <EnvelopeRow f={f} times={ENVELOPES.map((_, i) => SHEETS[3]!.from - 40 + i)} y={1370} hot={0} replied={replied} />
      <BodyCopy f={f} at={-40} y={1660} cols={[{ c: 0, span: 3, text: "Mailinfra" }, { c: 4, span: 3, text: "Sets up the quiet domain, the warm-up and the pace." }]} />
    </>
  );
};

const SheetD = (f: number, live: boolean) => (
  <Sheet f={f} grid={{ at: SHEETS[3]!.from - 80, snaps: [CTA.start, CTA.free] }}>
    <Meta f={f} left="Cold email" leftSub="A poster series" mid="Start here" right="" />
    <CornerLogo f={f} at={-40} />
    <Cta f={f} />
    {live && <PosterCaption f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} />}
  </Sheet>
);

const SLAMS = [HOOK.words, ADVICE.shorter, ADVICE.friendlier, ADVICE.joke, ADVICE.fine + 6, FROM.where + 12, NOT.never, PACE.human, WRITE.then, CTA.start, CTA.free];

export const Poster: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useSwissReady();
  const ky = kick(f, SLAMS, 7);
  return (
    <AbsoluteFill style={{ background: SW.wall }}>
      <Preload extra={[LOGO]} />
      {ready && (
        <Wall
          f={f}
          pans={PANS}
          kickY={ky}
          sheets={[
            { ...SHEETS[0]!, render: SheetA },
            { ...SHEETS[1]!, render: SheetB },
            { ...SHEETS[2]!, render: SheetC },
            { ...SHEETS[3]!, render: SheetD },
          ]}
        />
      )}
      <Grain f={f} opacity={0.13} />
      <Vignette strength={0.14} />
    </AbsoluteFill>
  );
};

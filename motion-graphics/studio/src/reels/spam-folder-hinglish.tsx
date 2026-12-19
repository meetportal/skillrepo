import { AbsoluteFill, interpolate, random, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import words from "../../public/vo/01-hinglish-spam-folder/words.json";
import { Page, Line } from "../kinetic/page";
import { Backdrop, Camera, Grain, type Kick } from "../kinetic/stage";
import { KWord } from "../kinetic/word";
import { C, FPS } from "../lib/brand";
import { Badge, Chip } from "../lib/chip";
import { EndCard } from "../lib/end-card";
import { DrawIcon } from "../lib/icons";
import { Logo } from "../lib/logo";
import { SMOOTH, spr } from "../lib/motion";
import { SoundTrack, type Sfx } from "../lib/soundtrack";
import { TopLogo } from "../lib/top-logo";
import { type Word, wordAt } from "../lib/words";

const W = words as Word[];
const VO_OFFSET = 6;
const t = (i: number) => Math.round(wordAt(W, i).start * FPS) + VO_OFFSET;
const voEnd = Math.round(wordAt(W, W.length - 1).end * FPS) + VO_OFFSET;
const END_AT = t(46) + 16;
const END_LEN = 130;
export const spamFolderDuration = END_AT + END_LEN;

const kicks: Kick[] = [
  { at: t(1), amount: 0.03 },
  { at: t(4), amount: 0.05 },
  { at: t(7), amount: 0.09 },
  { at: t(13), amount: 0.03 },
  { at: t(19), amount: 0.04 },
  { at: t(23), amount: 0.06 },
  { at: t(26), amount: 0.05 },
  { at: t(39), amount: 0.07 },
  { at: t(43), amount: 0.05 },
];

const sfx: Sfx[] = [
  { at: t(0) - 2, name: "whoosh", volume: 0.25 },
  { at: t(1), name: "tick", volume: 0.35 },
  { at: t(4), name: "pop", volume: 0.35 },
  { at: t(6) - 3, name: "swoosh", volume: 0.22 },
  { at: t(7), name: "impact", volume: 0.42 },
  { at: t(12) - 3, name: "swoosh", volume: 0.22 },
  { at: t(13) + 6, name: "click", volume: 0.4 },
  { at: t(15) + 6, name: "click", volume: 0.4 },
  { at: t(17), name: "tick", volume: 0.3 },
  { at: t(18), name: "tick", volume: 0.3 },
  { at: t(19), name: "tick", volume: 0.3 },
  { at: t(19) + 8, name: "click", volume: 0.4 },
  { at: t(20) - 3, name: "whoosh", volume: 0.22 },
  { at: t(23), name: "pop", volume: 0.35 },
  { at: t(26) - 2, name: "whoosh", volume: 0.3 },
  { at: t(31) + 6, name: "ding", volume: 0.25 },
  { at: t(33) + 6, name: "ding", volume: 0.25 },
  { at: t(38) - 3, name: "swoosh", volume: 0.22 },
  { at: t(39), name: "impact", volume: 0.3 },
  { at: t(43), name: "pop", volume: 0.35 },
  { at: t(46), name: "tick", volume: 0.35 },
  { at: END_AT - 4, name: "whoosh", volume: 0.3 },
  { at: END_AT + 34, name: "ding", volume: 0.22 },
];

const Glitch: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const k = frame - at;
  const live = k >= 0 && k < 10;
  const dx = live ? (random(`gx${frame}`) - 0.5) * 26 * (1 - k / 10) : 0;
  const dy = live ? (random(`gy${frame}`) - 0.5) * 18 * (1 - k / 10) : 0;
  const split = live ? 10 * (1 - k / 10) : 0;
  return (
    <div
      style={{
        transform: `translate(${dx}px, ${dy}px)`,
        filter: split ? `drop-shadow(${split}px 0 0 ${C.danger}) drop-shadow(${-split}px 0 0 ${C.brandBlueOnDark})` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const Row: React.FC<{ at: number; verdictAt: number; children: React.ReactNode }> = ({ at, verdictAt, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at - 2, SMOOTH);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 28,
        opacity: frame < at - 2 ? 0 : 1,
        transform: `translateX(${(1 - p) * -40}px)`,
      }}
    >
      <Badge verdict="bad" at={verdictAt} size={78} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>{children}</div>
    </div>
  );
};

const LogoPop: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, { damping: 12, stiffness: 160, mass: 0.8 });
  const glow = interpolate(frame - at, [0, 8, 30], [0, 1, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "center", marginBottom: 40 }}>
      <div
        style={{
          position: "absolute",
          inset: -120,
          background: `radial-gradient(circle, ${C.brandBlueOnDark}66 0%, transparent 60%)`,
          opacity: glow,
        }}
      />
      <div style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2) }}>
        <Logo variant="white" width={640} />
      </div>
    </div>
  );
};

const tintAt = (frame: number) =>
  interpolate(frame, [t(7) - 2, t(7), t(12) - 4, t(12)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const SpamFolderHinglish: React.FC = () => {
  const frame = useCurrentFrame();
  const danger = tintAt(frame);
  const brand = interpolate(frame, [t(26) - 2, t(26) + 4, t(38) - 4, t(38)], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Backdrop tint={danger > 0 ? C.danger : brand > 0 ? C.brandBlueOnDark : C.accent} tintAmount={Math.max(danger, brand)} />
      <Camera kicks={kicks} beats={[t(3), t(6), t(12), t(20), t(26), t(38), t(43), t(46)]}>
        <Page from={t(0)} to={t(3)}>
          <DrawIcon name="mail" at={t(0)} size={190} color={C.accent} stroke={1.6} />
          <div style={{ height: 30 }} />
          <KWord text="Aapke" at={t(0)} size={100} weight={700} />
          <Line>
            <KWord text="cold" at={t(1)} size={128} entrance="slam" />
            <KWord text="emails" at={t(2)} size={128} entrance="slam" />
          </Line>
        </Page>

        <Page from={t(3)} to={t(6)}>
          <KWord text="bure" at={t(3)} size={150} />
          <KWord text="nahi" at={t(4)} size={210} accent entrance="pop" />
          <KWord text="hain." at={t(5)} size={150} />
        </Page>

        <Page from={t(6)} to={t(12)} exit="zoom">
          <KWord text="Bas" at={t(6)} size={100} weight={700} />
          <Glitch at={t(7)}>
            <KWord text="spam" caps at={t(7)} size={270} entrance="slam" color={C.danger} weight={900} tracking="-0.03em" />
          </Glitch>
          <Line gap={18}>
            <KWord text="mein" at={t(8)} size={92} weight={700} />
            <KWord text="ja" at={t(9)} size={92} weight={700} />
            <KWord text="rahe" at={t(10)} size={92} weight={700} />
            <KWord text="hain." at={t(11)} size={92} weight={700} />
          </Line>
        </Page>

        <Page from={t(12)} to={t(20)} gap={44}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 44 }}>
          <Row at={t(12)} verdictAt={t(13) + 6}>
            <KWord text="Ek" at={t(12)} size={118} weight={700} />
            <KWord text="domain." at={t(13)} size={118} />
          </Row>
          <Row at={t(14)} verdictAt={t(15) + 6}>
            <KWord text="No" at={t(14)} size={118} weight={700} />
            <KWord text="warm-up." at={t(15)} size={118} />
          </Row>
          <Row at={t(16)} verdictAt={t(19) + 8}>
            <KWord text="No" at={t(16)} size={118} weight={700} />
          </Row>
          <div style={{ display: "flex", gap: 20, paddingLeft: 8 }}>
            <Chip label="SPF" at={t(17)} size={64} />
            <Chip label="DKIM" at={t(18)} size={64} />
            <Chip label="DMARC" at={t(19)} size={64} />
          </div>
          </div>
        </Page>

        <Page from={t(20)} to={t(26)}>
          <DrawIcon name="eye" at={t(20)} size={200} color={C.accent} stroke={1.6} />
          <div style={{ height: 20 }} />
          <Line>
            <KWord text="Inbox" at={t(20)} size={112} />
            <KWord text="providers" at={t(21)} size={112} />
          </Line>
          <KWord text="sab" at={t(22)} size={96} weight={700} color={C.muted} />
          <KWord text="notice" at={t(23)} size={200} accent entrance="pop" />
          <Line gap={18}>
            <KWord text="karte" at={t(24)} size={96} weight={700} />
            <KWord text="hain." at={t(25)} size={96} weight={700} />
          </Line>
        </Page>

        <Page from={t(26)} to={t(38)} exit="left" gap={26}>
          <LogoPop at={t(26)} />
          <Line gap={18}>
            <KWord text="deta" at={t(28)} size={92} weight={700} color={C.muted} />
            <KWord text="hai" at={t(29)} size={92} weight={700} color={C.muted} />
          </Line>
          <div style={{ height: 10 }} />
          <Chip label="Warmed domains" icon="globe" at={t(30)} verdict="good" verdictAt={t(31) + 6} size={60} />
          <Chip label="Warmed inboxes" icon="inbox" at={t(32)} verdict="good" verdictAt={t(33) + 6} size={60} />
          <div style={{ height: 14 }} />
          <Line gap={20}>
            <KWord text="aapke" at={t(34)} size={96} weight={700} />
            <KWord text="liye" at={t(35)} size={96} weight={700} />
            <KWord text="set up." at={t(36)} size={120} accent entrance="pop" />
          </Line>
        </Page>

        <Page from={t(38)} to={t(43)}>
          <KWord text="Domains" at={t(38)} size={150} />
          <Line gap={24}>
            <DrawIcon name="flame" at={t(39)} size={170} color={C.danger} stroke={1.8} />
            <KWord text="burn" caps at={t(39)} size={200} entrance="slam" color={C.danger} weight={900} />
          </Line>
          <Line gap={40}>
            <KWord text="karna" at={t(40)} size={110} weight={700} />
            <KWord text="band" at={t(41)} size={140} accent entrance="pop" />
            <KWord text="karo." at={t(42)} size={110} weight={700} />
          </Line>
        </Page>

        <Page from={t(43)} to={t(46)} exit="zoom">
          <DrawIcon name="trendUp" at={t(43)} size={220} color={C.success} stroke={1.8} />
          <div style={{ height: 10 }} />
          <KWord text="Safely" at={t(43)} size={210} accent entrance="pop" />
          <Line gap={22}>
            <KWord text="scale" at={t(44)} size={150} entrance="slam" />
            <KWord text="karo." at={t(45)} size={150} />
          </Line>
        </Page>

        <Page from={t(46)} to={END_AT + 6} exit="zoom">
          <Line gap={0}>
            <KWord text="mailinfra" at={t(46)} size={132} entrance="slam" />
            <KWord text=".co" at={t(46) + 5} size={132} accent entrance="pop" underline={false} />
          </Line>
        </Page>
      </Camera>
      <TopLogo hidden={[[t(26) - 4, t(38)], [END_AT - 6, END_AT + END_LEN + 10]]} />
      <Grain />
      <Sequence from={END_AT}>
        <EndCard
          headline={["Stop burning domains.", "Start scaling *safely.*"]}
          proof={["Warmed inboxes and domains, set up for you", "SPF, DKIM and DMARC configured", "Safe sending limits per inbox"]}
        />
      </Sequence>
      <SoundTrack vo="vo/01-hinglish-spam-folder/vo.mp3" music="music/hear-what-they-say.mp3" voEndFrame={voEnd} sfx={sfx} />
    </AbsoluteFill>
  );
};

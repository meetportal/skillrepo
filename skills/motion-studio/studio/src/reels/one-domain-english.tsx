import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import words from "../../public/vo/02-english-one-domain/words.json";
import { CaptionBar, type CaptionPage, type Punch, UICamera, UICard } from "../cards/ui";
import {
  CheckRow,
  FlyingMail,
  Gauge,
  LimitRow,
  LineChart,
  ProgressRow,
  ReplyList,
  RiskBar,
  SplitDomains,
  Stack,
  Tile,
  fadeIn,
} from "../cards/widgets";
import { Backdrop, Grain } from "../kinetic/stage";
import { C, FPS, SANS } from "../lib/brand";
import { EndCard } from "../lib/end-card";
import { DrawIcon } from "../lib/icons";
import { Logo } from "../lib/logo";
import { EASE_OUT, ramp, spr } from "../lib/motion";
import { SoundTrack, type Sfx } from "../lib/soundtrack";
import { TopLogo } from "../lib/top-logo";
import { type Word, wordAt } from "../lib/words";

const W = words as Word[];
const VO_OFFSET = 6;
const t = (i: number) => Math.round(wordAt(W, i).start * FPS) + VO_OFFSET;
const voEnd = Math.round(wordAt(W, W.length - 1).end * FPS) + VO_OFFSET;
const END_AT = t(45) + 22;
const END_LEN = 130;
export const oneDomainDuration = END_AT + END_LEN;

const CARD_TOP = 560;
const CARD_H = 900;

const pages: CaptionPage[] = [
  { words: [0, 1, 2] },
  { words: [3, 4, 5], accent: [4] },
  { words: [6, 7, 8], accent: [8] },
  { words: [9, 10, 11], accent: [9] },
  { words: [12, 13], accent: [13] },
  { words: [14, 15], accent: [15] },
  { words: [16, 17, 18, 19], accent: [18] },
  { words: [20, 21], accent: [20] },
  { words: [22, 23], accent: [22] },
  { words: [24, 25, 26, 27, 28], accent: [28] },
  { words: [29, 30, 31, 32], accent: [29] },
  { words: [33, 34, 35] },
  { words: [36, 37, 38, 39, 40], accent: [36, 37] },
  { words: [41, 42], accent: [41] },
  { words: [43, 44], accent: [44] },
  { words: [45] },
];

const punches: Punch[] = [
  { at: t(13) - 4, hold: 26, scale: 1.12, x: 0, y: 60 },
  { at: t(27), hold: 24, scale: 1.06, x: 0, y: -30 },
  { at: t(43), hold: 30, scale: 1.08, x: 0, y: -40 },
];

const sfx: Sfx[] = [
  { at: t(0) - 2, name: "whoosh", volume: 0.25 },
  ...[0, 1, 2, 3].map((k) => ({ at: t(1) + k * 7 + 12, name: "tick", volume: 0.22 })),
  { at: t(6) - 2, name: "swoosh", volume: 0.22 },
  ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ at: t(7) + k * 5, name: "click", volume: 0.18 + k * 0.03 })),
  { at: t(12) - 2, name: "swoosh", volume: 0.22 },
  { at: t(13), name: "impact", volume: 0.34 },
  { at: t(15), name: "glitch", volume: 0.08, frames: 12 },
  { at: t(16) - 2, name: "whoosh", volume: 0.25 },
  { at: t(20), name: "pop", volume: 0.3 },
  { at: t(20) + 3, name: "pop", volume: 0.26 },
  { at: t(20) + 6, name: "pop", volume: 0.22 },
  { at: t(23) + 14, name: "ding", volume: 0.2 },
  { at: t(24) - 2, name: "swoosh", volume: 0.22 },
  { at: t(24) + 4, name: "tick", volume: 0.35 },
  { at: t(25) + 4, name: "tick", volume: 0.35 },
  { at: t(27) + 4, name: "tick", volume: 0.35 },
  { at: t(28), name: "ding", volume: 0.22 },
  { at: t(29) - 2, name: "swoosh", volume: 0.22 },
  { at: t(33) - 2, name: "whoosh", volume: 0.3 },
  { at: t(41) - 2, name: "swoosh", volume: 0.22 },
  { at: t(45), name: "tick", volume: 0.35 },
  { at: END_AT - 4, name: "whoosh", volume: 0.3 },
  { at: END_AT + 34, name: "ding", volume: 0.22 },
];

const LogoBlock: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, { damping: 12, stiffness: 160, mass: 0.8 });
  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "center", padding: "20px 0 36px" }}>
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: `radial-gradient(circle, ${C.brandBlueOnDark}55 0%, transparent 60%)`,
          opacity: ramp(frame, at, at + 10, EASE_OUT),
        }}
      />
      <div style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2) }}>
        <Logo variant="white" width={600} />
      </div>
    </div>
  );
};

const Column: React.FC<{ gap?: number; children: React.ReactNode }> = ({ gap = 22, children }) => (
  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap, height: "100%" }}>{children}</div>
);

export const OneDomainEnglish: React.FC = () => {
  const frame = useCurrentFrame();
  const single = 1 - fadeIn(frame, t(20) - 6);
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Backdrop tint={frame >= t(33) && frame < t(41) ? C.brandBlueOnDark : C.accent} tintAmount={0.25} />
      <UICamera punches={punches}>
        <UICard from={t(0)} to={t(6)} kicker="ONE DOMAIN" top={CARD_TOP} height={CARD_H}>
          <Column gap={0}>
            <div style={{ position: "relative", height: 380 }}>
              <FlyingMail from={t(1) - 6} count={6} every={6} targetY={400} />
            </div>
            <Tile at={t(0) + 4} icon="globe" text="yourbrand.com" sub="Every email sends from here" tone={C.accent} />
            <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 26, height: 64 }}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <DrawIcon key={k} name="mail" at={t(1) - 6 + k * 6 + 13} size={60} color={C.accent} stroke={2} draw={6} />
              ))}
            </div>
          </Column>
        </UICard>

        <UICard from={t(6)} to={t(12)} kicker="EVERY SEND" top={CARD_TOP} height={CARD_H}>
          <Column gap={60}>
            <Stack at={t(7)} every={5} count={7} />
            <RiskBar at={t(6) + 2} fullAt={t(10) + 4} title="Domain risk" low="Low" high="High" />
          </Column>
        </UICard>

        <UICard from={t(12)} to={t(16)} kicker="THE FALLOUT" kickerColor={C.danger} top={CARD_TOP} height={CARD_H}>
          <Column gap={30}>
            <Gauge at={t(12)} dropAt={t(13)} good="Healthy" bad="Burned" />
            <ReplyList at={t(14) - 4} vanishAt={t(15)} names={["Lead from demo", "Follow-up thread"]} />
          </Column>
        </UICard>

        <UICard from={t(16)} to={t(24)} kicker="SPREAD THE LOAD" top={CARD_TOP} height={CARD_H}>
          <Column gap={28}>
            <div style={{ position: "relative", height: 210 }}>
              <div style={{ position: "absolute", inset: 0, opacity: single, transform: `scale(${0.9 + 0.1 * single})` }}>
                <Tile at={t(16)} icon="globe" text="yourbrand.com" sub="One domain" tone={C.warning} />
              </div>
              {frame >= t(20) - 2 ? (
                <div style={{ position: "absolute", inset: 0 }}>
                  <SplitDomains at={t(20) - 2} names={["brand.co", "brand.io", "brand.net"]} />
                </div>
              ) : null}
            </div>
            <ProgressRow at={t(22) - 4} text="Inbox one" icon="inbox" fillFrom={t(22)} fillTo={t(23) + 14} done="Warmed" />
            <ProgressRow at={t(22) - 1} text="Inbox two" icon="inbox" fillFrom={t(22) + 3} fillTo={t(23) + 16} done="Warmed" />
            <ProgressRow at={t(22) + 2} text="Inbox three" icon="inbox" fillFrom={t(22) + 6} fillTo={t(23) + 18} done="Warmed" />
          </Column>
        </UICard>

        <UICard from={t(24)} to={t(29)} kicker="AUTHENTICATION" top={CARD_TOP} height={CARD_H}>
          <Column gap={26}>
            <CheckRow at={t(24) - 2} okAt={t(24) + 4} text="SPF" sub="Who can send for you" />
            <CheckRow at={t(24) + 1} okAt={t(25) + 4} text="DKIM" sub="Every email signed" />
            <CheckRow at={t(24) + 4} okAt={t(27) + 4} text="DMARC" sub="Policy in place" />
          </Column>
        </UICard>

        <UICard from={t(29)} to={t(33)} kicker="SAFE LIMITS" kickerColor={C.success} top={CARD_TOP} height={CARD_H}>
          <Column gap={52}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.muted, marginTop: 10 }}>
              Every inbox stays under its safe line
            </div>
            <LimitRow at={t(29)} text="Inbox one" level={0.6} />
            <LimitRow at={t(29) + 3} text="Inbox two" level={0.66} />
            <LimitRow at={t(29) + 6} text="Inbox three" level={0.55} />
            <LimitRow at={t(29) + 9} text="Inbox four" level={0.63} />
          </Column>
        </UICard>

        <UICard from={t(33)} to={t(41)} kicker="MAIL INFRA" kickerColor={C.brandBlueOnDark} top={CARD_TOP} height={CARD_H}>
          <Column gap={22}>
            <LogoBlock at={t(36)} />
            <Tile at={t(33)} icon="inbox" text="Warmed inboxes" tone={C.brandBlueOnDark} />
            <Tile at={t(33) + 4} icon="shield" text="SPF, DKIM, DMARC" tone={C.brandBlueOnDark} />
            <Tile at={t(33) + 8} icon="lock" text="Safe sending limits" tone={C.brandBlueOnDark} />
          </Column>
        </UICard>

        <UICard from={t(41)} to={END_AT - 4} kicker="THE RESULT" kickerColor={C.success} top={CARD_TOP} height={CARD_H}>
          <Column gap={40}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: C.text, marginTop: 20 }}>Sending that scales</div>
            <LineChart at={t(41) + 4} drawTo={t(44) + 12} />
            <div style={{ display: "flex", gap: 18 }}>
              <Tile at={t(42)} icon="shield" text="Safe" tone={C.success} width="50%" />
              <Tile at={t(43)} icon="trendUp" text="Scalable" tone={C.success} width="50%" />
            </div>
          </Column>
        </UICard>
      </UICamera>
      <CaptionBar words={W} pages={pages} offset={VO_OFFSET} endAt={END_AT} />
      <TopLogo hidden={[[END_AT - 6, END_AT + END_LEN + 10]]} />
      <Grain />
      <Sequence from={END_AT}>
        <EndCard
          headline={["Cold email,", "set up *right.*"]}
          proof={["Authorized Google Workspace reseller", "Warmed inboxes and domains, set up for you", "Safe sending limits per inbox"]}
        />
      </Sequence>
      <SoundTrack vo="vo/02-english-one-domain/vo.mp3" music="music/arpent.mp3" musicStart={2.3} voEndFrame={voEnd} sfx={sfx} />
    </AbsoluteFill>
  );
};

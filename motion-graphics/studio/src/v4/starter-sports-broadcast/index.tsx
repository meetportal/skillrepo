import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { along, AWAY, BAD, Ball, Banner, Broadcast, BroadcastFrame, camShot, Confetti, Goal, GOOD, LowerThird, Pitch, Player, Pt, ReplayWipe, ScoreBug, SpeedLines, Stand, TeleArrow, TeleChip, TeleCircle, TeleLane, HOME } from "../kits/sports-broadcast";
import { EndCard } from "../reel09/endcard";
import { DOWN_AT, END_AT, FAST_AT, GOAL_AT, PLAY_AT, REPLAY_AT, S_DOMAINS, S_LIMITS, S_SETUP, S_WARM, SHOT_AT, SPAM_AT, t } from "./timing";

const SPAM_GOAL: Pt = [540, 2850];
const INBOX_GOAL: Pt = [540, 150];
const B1: Pt = [330, 1560];
const B2: Pt = [760, 1240];
const B3: Pt = [400, 900];
const NET: Pt = [540, 190];
const DEFENDERS: Pt[] = [
  [640, 1460],
  [280, 1140],
  [720, 760],
];
const DEF_KIT = "#F08A2E";

const runnerY = (f: number) => 2380 - Math.min(f, FAST_AT) * 1.5 - Math.max(0, Math.min(f, DOWN_AT) - FAST_AT) * 3.4;

const runner = (f: number): Pt => {
  const y = runnerY(f);
  const slide = f > DOWN_AT ? Math.min(60, (f - DOWN_AT) * 5) : 0;
  return [560 + Math.sin(f * 0.04) * 30, y - slide];
};

const ballFirst = (f: number) => {
  if (f < DOWN_AT) {
    const r = runner(f);
    return { p: [r[0] + 58, r[1] + 18] as Pt, z: Math.abs(Math.sin(f * 0.5)) * 10 };
  }
  const start = runner(DOWN_AT);
  const loose: Pt = [start[0] + 50, start[1] + 140];
  if (f < SPAM_AT - 18) {
    const u = lin(f, DOWN_AT, SPAM_AT - 18);
    return { p: [start[0] + 58 + (loose[0] - start[0] - 58) * u, start[1] + 18 + (loose[1] - start[1] - 18) * u] as Pt, z: Math.abs(Math.sin(u * Math.PI * 1.5)) * 120 * (1 - u) };
  }
  const u = inOut(lin(f, SPAM_AT - 18, SPAM_AT));
  return { p: [loose[0] + (SPAM_GOAL[0] - loose[0]) * u, loose[1] + (SPAM_GOAL[1] - 40 - loose[1]) * u] as Pt, z: 0 };
};

const ballSecond = (f: number) => {
  const pass1 = lin(f, SHOT_AT, SHOT_AT + 8);
  const pass2 = lin(f, SHOT_AT + 9, SHOT_AT + 17);
  const shot = lin(f, SHOT_AT + 18, GOAL_AT);
  if (f < SHOT_AT) return { p: [B1[0] + 20, B1[1] - 40] as Pt, z: 0 };
  if (pass2 <= 0) return { p: along([[B1[0] + 20, B1[1] - 40], [B2[0] - 20, B2[1] - 30]], inOut(pass1)), z: 0 };
  if (shot <= 0) return { p: along([[B2[0] - 20, B2[1] - 30], [B3[0] + 20, B3[1] - 30]], inOut(pass2)), z: 0 };
  const u = inOut(shot);
  return { p: along([[B3[0] + 20, B3[1] - 30], [NET[0] + 40, NET[1] + 30]], u), z: Math.sin(u * Math.PI) * 160 };
};

export const SportsBroadcast: React.FC = () => {
  const f = useCurrentFrame();
  const firstHalf = f < PLAY_AT;
  const r = runner(f);
  const b1 = ballFirst(f);
  const b2 = ballSecond(f);
  const ball = firstHalf ? b1 : b2;
  const cam = firstHalf
    ? f < DOWN_AT
      ? { x: 540, y: r[1] - 80, s: 1.08 }
      : camShot(f, [
          { at: DOWN_AT, x: 540, y: runner(DOWN_AT)[1] - 80, s: 1.08 },
          { at: DOWN_AT + 4, x: 540, y: runner(DOWN_AT)[1] - 20, s: 1.16, dur: 12 },
          { at: SPAM_AT - 18, x: 540, y: 2410, s: 1.0, dur: 20 },
        ])
    : camShot(f, [
        { at: PLAY_AT, x: 540, y: 1250, s: 0.98 },
        { at: S_DOMAINS - 8, x: 540, y: 1230, s: 1.0, dur: 30 },
        { at: S_LIMITS - 6, x: 540, y: 760, s: 0.76, dur: 24 },
        { at: SHOT_AT, x: 540, y: 1120, s: 0.86, dur: 12 },
        { at: SHOT_AT + 16, x: 540, y: 760, s: 0.9, dur: 14 },
        { at: GOAL_AT - 10, x: 540, y: 500, s: 1.0, dur: 14 },
        { at: S_SETUP, x: 540, y: 540, s: 0.94, dur: 40 },
      ]);
  const shake = f >= DOWN_AT && f < DOWN_AT + 8 ? 12 * (1 - (f - DOWN_AT) / 8) : f >= SPAM_AT && f < SPAM_AT + 8 ? 10 * (1 - (f - SPAM_AT) / 8) : f >= GOAL_AT && f < GOAL_AT + 8 ? 10 * (1 - (f - GOAL_AT) / 8) : 0;
  const fall = clamp((f - DOWN_AT) / 8);
  const speed = f < FAST_AT ? 1 : f < DOWN_AT ? 1.8 : 0;
  const teleFade = 1 - lin(f, SHOT_AT + 20, SHOT_AT + 40);
  const celebrate = f >= GOAL_AT + 6;
  return (
    <AbsoluteFill style={{ background: "#0B1410" }}>
      <Broadcast cam={cam} shake={shake} f={f}>
        <Stand f={f} />
        <Pitch />
        {firstHalf ? (
          <>
            <Goal x={SPAM_GOAL[0]} y={SPAM_GOAL[1]} label="SPAM" color={BAD} f={f} rippleAt={SPAM_AT} />
            <Ball x={ball.p[0]} y={ball.p[1]} z={ball.z} f={f} scale={1.4} />
            <Player x={r[0]} y={r[1]} kit={HOME} f={f} pose={f < DOWN_AT ? "run" : "down"} speed={speed} fall={fall} scale={1.5} />
            {[[220, 2560], [860, 2500], [760, 1700]].map(([x, y], i) => (
              <Player key={i} x={x ?? 0} y={(y ?? 0) - (f > 60 ? Math.min(f - 60, 140) * 0.6 : 0)} kit={DEF_KIT} f={f + i * 7} pose="run" speed={0.7} scale={1.4} facing="down" />
            ))}
          </>
        ) : (
          <>
            <Goal x={INBOX_GOAL[0]} y={INBOX_GOAL[1]} label="INBOX" color={GOOD} f={f} rippleAt={GOAL_AT} />
            <TeleLane f={f} at={S_LIMITS} x={(B3[0] + NET[0]) / 2} y0={B3[1] - 60} y1={NET[1] + 300} w={380} fade={teleFade} />
            <TeleCircle f={f} at={S_DOMAINS} x={B1[0]} y={B1[1]} r={110} fade={teleFade} />
            <TeleCircle f={f} at={S_DOMAINS + 8} x={B2[0]} y={B2[1]} r={110} fade={teleFade} />
            <TeleCircle f={f} at={t(24)} x={B3[0]} y={B3[1]} r={110} fade={teleFade} />
            <TeleArrow f={f} at={S_WARM} from={[B1[0] + 60, B1[1] - 70]} to={[B2[0] - 70, B2[1] + 10]} bend={-90} dashed fade={teleFade} />
            <TeleArrow f={f} at={t(27) + 2} from={[B2[0] - 60, B2[1] - 70]} to={[B3[0] + 80, B3[1] + 10]} bend={90} dashed fade={teleFade} />
            <TeleArrow f={f} at={t(29)} from={[B3[0] + 30, B3[1] - 90]} to={[NET[0] + 20, NET[1] + 170]} bend={-60} dur={16} width={16} fade={teleFade} />
            {DEFENDERS.map(([x, y], i) => (
              <Player key={i} x={x} y={y} kit={DEF_KIT} f={f + i * 9} pose={f >= SHOT_AT && f < GOAL_AT + 30 ? "run" : "stand"} speed={0.6} scale={1.4} facing="down" />
            ))}
            {[B1, B2, B3].map(([x, y], i) => {
              const kickAt = [SHOT_AT, SHOT_AT + 9, SHOT_AT + 18][i] ?? 0;
              const kicking = f >= kickAt && f < kickAt + 6;
              const run = celebrate ? clamp((f - GOAL_AT - 6) / 40) : 0;
              const cx = x + ((NET[0] + (i - 1) * 160) - x) * inOut(run);
              const cy = y + (NET[1] + 520 + i * 40 - y) * inOut(run);
              return <Player key={i} x={cx} y={cy} kit={AWAY} f={f + i * 5} pose={celebrate ? (run < 1 ? "run" : "jump") : kicking ? "kick" : "stand"} scale={1.4} />;
            })}
            <Ball x={ball.p[0]} y={ball.p[1]} z={ball.z} f={f} scale={1.4} />
          </>
        )}
      </Broadcast>
      <SpeedLines f={f} amount={f >= FAST_AT && f < DOWN_AT ? 0.8 : 0} />
      <BroadcastFrame />
      <TeleChip f={f} at={PLAY_AT + 4} outAt={SHOT_AT} />
      <ScoreBug f={f} home={{ name: "INBOX", color: GOOD, balls: [GOAL_AT] }} away={{ name: "SPAM", color: BAD, balls: [SPAM_AT] }} />
      <LowerThird
        f={f}
        outAt={END_AT - 4}
        items={[
          { at: t(1), title: "THE CAMPAIGN", color: HOME },
          { at: t(5), title: "THE CAMPAIGN", sub: "ALL FROM ONE DOMAIN", color: HOME },
          { at: t(10), title: "TOO FAST", color: BAD },
          { at: t(15), title: "HE'S DOWN", color: BAD },
          { at: t(16), title: "STRAIGHT INTO SPAM", color: BAD },
          { at: t(20), title: "WATCH THIS PLAY", color: AWAY },
          { at: S_DOMAINS, title: "SEPARATE DOMAINS", color: AWAY },
          { at: S_WARM, title: "PROPER WARM-UP", color: AWAY },
          { at: S_LIMITS, title: "SAFE LIMITS", color: AWAY },
          { at: t(32), title: "IN THE INBOX!", color: GOOD },
          { at: S_SETUP, title: "WHAT A SETUP", color: AWAY },
          { at: t(39), title: "WHAT A SETUP", sub: "BY MAIL INFRA", color: AWAY, logo: true },
        ]}
      />
      <Banner f={f} at={SPAM_AT} text="SPAM!" color={BAD} len={30} />
      <Banner f={f} at={GOAL_AT} text="INBOX!" color={GOOD} len={36} y={1180} />
      <Confetti f={f} at={GOAL_AT} />
      <ReplayWipe f={f} at={REPLAY_AT} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["What a", "*setup.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

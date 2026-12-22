import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Cabinet, Casino, Confetti, FeedStream, GAMBLE, Glow, INFRA, Lever, LIGHT, LOSE, Payline, Payout, Rays, Rebuild, ResultPanel, Shake, SlotReel, Spin, slotCam, TrayPile, WIN } from "../kits/slot";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_GAMBLE, S_JACKPOT, S_PULLS, S_REBUILD, t } from "./timing";

const BLUE = "#9CC8FF";
const BAD = ["spam", "blocked", "bounce"];
const PULL_WORDS = [10, 12, 15];
const LAND_WORDS = [11, 14, 17];
const IDLE_LAND = ["envelope", "star", "gem"];
const FIX_LAND = ["domain", "warm", "limits"];
const FIX_WORDS = [26, 27, 30];

const spinsFor = (r: number): Spin[] => [
  ...PULL_WORDS.map((w, k) => ({ start: t(w) + 4, stop: t(LAND_WORDS[k] ?? 0) - 12 + r * 6, land: BAD[k] ?? "spam", loops: r === 0 ? 1 : 2 })),
  { start: t(18) + 10 + r * 4, stop: t(23) + r * 6, land: IDLE_LAND[r] ?? "star", loops: 1 },
  { start: t(FIX_WORDS[r] ?? 0) - 22, stop: t(FIX_WORDS[r] ?? 0), land: FIX_LAND[r] ?? "domain", loops: 1 },
  { start: t(31) + 4, stop: t(33) - 12 + r * 6, land: "inbox", loops: 2 },
];

const glowsFor = (r: number): Glow[] => [
  ...LAND_WORDS.map((w) => ({ at: t(w), end: t(w) + 30, color: LOSE })),
  { at: t(FIX_WORDS[r] ?? 0), end: t(31), color: WIN },
  { at: t(33) - 12 + r * 6, color: WIN },
];

export const SlotMachine: React.FC = () => {
  const f = useCurrentFrame();
  const jackpot = t(33);
  const cam = slotCam(f, [
    { at: 0, x: 525, y: 760, s: 1.24 },
    { at: S_GAMBLE, x: 525, y: 950, s: 1.0 },
    { at: S_PULLS, x: 545, y: 790, s: 1.13 },
    { at: S_REBUILD, x: 525, y: 950, s: 1.0 },
    { at: S_FIX - 4, x: 530, y: 790, s: 1.12 },
    { at: S_JACKPOT, x: 525, y: 1000, s: 1.0 },
    { at: jackpot + 16, x: 525, y: 980, s: 1.05, r: -1 },
  ]);
  const modes = [
    { at: 0, mode: "idle" as const },
    { at: t(7), mode: "win" as const },
    { at: t(7) + 30, mode: "idle" as const },
    ...LAND_WORDS.flatMap((w) => [
      { at: t(w), mode: "lose" as const },
      { at: t(w) + 28, mode: "idle" as const },
    ]),
    { at: S_REBUILD, mode: "off" as const },
    { at: S_REBUILD + 40, mode: "idle" as const },
    { at: jackpot, mode: "win" as const },
  ];
  const reels = [0, 1, 2].map((r) => <SlotReel key={r} f={f} idx={r} spins={spinsFor(r)} glows={glowsFor(r)} />);
  return (
    <AbsoluteFill style={{ background: "#0B0610", overflow: "hidden" }}>
      <Shake f={f} hits={[...LAND_WORDS.map(t), jackpot]} amount={11}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <Casino f={f} tint={f >= S_REBUILD + 20 ? "#0E2A5A" : "#3A0A22"} />
          <Rays f={f} at={jackpot} x={520} y={330} />
          <Rebuild f={f} at={S_REBUILD + 6} dur={40} from={<Cabinet f={f} theme={{ ...GAMBLE, title: "EK DOMAIN" }} modes={modes} />} to={<Cabinet f={f} theme={INFRA} modes={modes} />} />
          {reels}
          <Payline f={f} flashes={[...LAND_WORDS.map((w) => ({ at: t(w), color: LOSE })), ...FIX_WORDS.map((w) => ({ at: t(w), color: WIN })), { at: jackpot, color: WIN }]} />
          <ResultPanel
            f={f}
            blinkAt={LAND_WORDS.map(t)}
            items={[
              { at: t(0), text: "EK DOMAIN?" },
              { at: t(5), text: "YEH TOH JUA", color: "#FFD45C" },
              { at: t(9), text: "LEVER KHEENCHO" },
              { at: t(11), text: "SPAM", color: LOSE },
              { at: t(12), text: "PHIR SE" },
              { at: t(14), text: "BLOCKED", color: LOSE },
              { at: t(15), text: "PHIR SE" },
              { at: t(17), text: "BOUNCE", color: LOSE },
              { at: t(18), text: "MAIL INFRA", color: BLUE },
              { at: t(21), text: "KISMAT NAHI", color: BLUE },
              { at: t(23), text: "SETUP HAI", color: WIN },
              { at: t(25), text: "ALAG DOMAINS", color: BLUE },
              { at: t(27), text: "WARM-UP", color: "#FFC27A" },
              { at: t(29), text: "SAFE LIMITS", color: WIN },
              { at: t(31), text: "HAR BAAR", color: LIGHT },
              { at: jackpot, text: "INBOX", color: WIN },
            ]}
          />
          <Lever f={f} pulls={[...PULL_WORDS.map(t), t(31)]} knob={f >= S_REBUILD + 26 ? "#4A8EDB" : LOSE} />
          <FeedStream f={f} at={t(2)} count={16} every={2} />
          <Payout f={f} at={jackpot + 2} count={33} />
          <TrayPile f={f} at={jackpot} count={10} />
        </AbsoluteFill>
      </Shake>
      <Confetti f={f} at={jackpot + 4} count={70} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Kismat nahi,", "*setup.*"]} proof={["Alag domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

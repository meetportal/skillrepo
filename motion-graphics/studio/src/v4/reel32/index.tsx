import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Backplate, BLUE, GREEN, ICON_PATHS, Jolt, Mount, NeonPath, NeonText, PINK, Pool, RED, Sparks, Wall, WHITE, Wires } from "../kits/neon";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BREAK, S_PAY, t } from "./timing";

const ROWS = [
  { text: "SEPARATE DOMAINS", at: t(24), y: 760 },
  { text: "WARM-UP", at: t(26), y: 960 },
  { text: "SAFE LIMITS", at: t(28), y: 1160 },
];

export const NeonSign: React.FC = () => {
  const f = useCurrentFrame();
  const breakAt = t(17);
  const SPAM_OFF = t(20) + 2;
  const tint = f < breakAt ? PINK : f < SPAM_OFF + 8 ? RED : f < S_PAY ? BLUE : GREEN;
  const lit = f < t(4) ? 0 : f >= SPAM_OFF && f < t(21) ? 0.3 : f >= S_PAY - 4 && f < t(31) ? 0.3 : 1;
  const push = 1 + f * 0.00007;
  return (
    <AbsoluteFill style={{ background: "#0B080D", overflow: "hidden" }}>
      <Jolt f={f} at={breakAt} amount={14}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <Wall tint={tint} amount={lit} />
          <Wires x={[250, 830]} to={330} />
          <Backplate f={f} x={540} y={855} w={960} h={930} />
          <AbsoluteFill style={{ transform: "translateY(60px)" }}>
          <Mount f={f} from={0} to={breakAt + 16}>
          <Pool f={f} x={540} y={760} w={900} h={700} color={PINK} power={{ at: t(6), offAt: breakAt, seed: "hookpool" }} />
          <NeonPath f={f} {...ICON_PATHS.envelope} x={540} y={740} w={440} h={308} color={PINK} width={7} power={{ at: t(6), offAt: breakAt, seed: "env" }} drawAt={t(3)} drawLen={16} />
          <NeonText f={f} text="cold email" font="script" color={PINK} size={170} y={1110} power={{ at: t(4), offAt: breakAt + 2, seed: "cold" }} stagger={1} />
          </Mount>
          <Mount f={f} from={breakAt + 10} to={SPAM_OFF + 10}>
            <NeonPath f={f} {...ICON_PATHS.envelope} x={540} y={740} w={440} h={308} color={PINK} width={7} power={{ at: 99999, seed: "envdead" }} />
          </Mount>
          <Mount f={f} from={S_BREAK} to={SPAM_OFF + 10}>
          <NeonText f={f} text="ONE DOMAIN" color={WHITE} size={88} y={440} power={{ at: t(11), offAt: SPAM_OFF, buzz: f >= t(15) ? 0.22 : 0, seed: "one" }} stagger={1} />
          <Sparks f={f} at={breakAt} x={330} y={620} />
          <Sparks f={f} at={breakAt + 3} x={760} y={880} />
          <Sparks f={f} at={breakAt + 6} x={600} y={1120} n={18} />
          <Pool f={f} x={540} y={1110} w={900} h={500} color={RED} power={{ at: t(19), offAt: SPAM_OFF, buzz: 0.12, seed: "spampool" }} />
          </Mount>
          <Mount f={f} from={breakAt + 14} to={SPAM_OFF + 10}>
          <NeonText f={f} text="SPAM" color={RED} size={230} y={1110} power={{ at: t(19), offAt: SPAM_OFF, buzz: 0.12, seed: "spam" }} stagger={1} tracking={0.08} />
          </Mount>
          <Mount f={f} from={SPAM_OFF + 8} to={S_PAY}>
          <NeonText f={f} text="MAIL INFRA" color={BLUE} size={118} y={470} power={{ at: t(21) - 2, offAt: S_PAY - 6, seed: "brand" }} stagger={1} tracking={0.06} />
          {ROWS.map((r, i) => (
            <div key={r.text}>
              <NeonPath f={f} {...ICON_PATHS.check} x={150} y={r.y} w={92} h={92} color={GREEN} width={9} power={{ at: r.at, offAt: S_PAY - 6, seed: `chk${i}` }} drawAt={r.at - 2} drawLen={8} />
              <NeonText f={f} text={r.text} color={WHITE} size={66} x={220} y={r.y} anchor="left" power={{ at: r.at + 2, offAt: S_PAY - 6, seed: `row${i}` }} stagger={0} />
            </div>
          ))}
          </Mount>
          <Mount f={f} from={S_PAY}>
          <Pool f={f} x={540} y={900} w={980} h={760} color={GREEN} power={{ at: t(33), seed: "inboxpool" }} />
          <NeonPath f={f} {...ICON_PATHS.frame} x={540} y={880} w={900} h={560} color={BLUE} width={8} power={{ at: t(31), seed: "frame" }} drawAt={t(31) - 4} drawLen={18} />
          <NeonPath f={f} {...ICON_PATHS.envelope} x={540} y={790} w={250} h={175} color={GREEN} width={7} power={{ at: t(31) + 4, seed: "env2" }} />
          <NeonText f={f} text="INBOX" color={GREEN} size={200} y={1010} power={{ at: t(33) - 2, seed: "inbox" }} stagger={2} tracking={0.08} />
          </Mount>
          </AbsoluteFill>
        </AbsoluteFill>
      </Jolt>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email that", "*shines.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

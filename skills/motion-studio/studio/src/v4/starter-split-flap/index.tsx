import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { expoOut, inOut, jit, lin } from "../craft";
import { AMBER, Board, BoardingPass, FlapLine, type FlapStep, GREEN, Hall, Lamp, RED, RowRule, Stamp } from "../kits/flap";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BOARD, S_FAIL, S_FIX, S_FLIGHT, t } from "./timing";

const COLS = 10;
const CW = 82;
const PITCH = 152;
const CH = 132;

const ROWS: FlapStep[][] = [
  [{ text: "", at: 0 }, { text: "COLD EMAIL", at: t(5) }, { text: "", at: S_FIX }, { text: "DOMAINS", at: t(29) }, { text: "YOUR EMAILS", at: S_BOARD }],
  [{ text: "IS YOUR", at: t(0) }, { text: "", at: S_FLIGHT }, { text: "TO: INBOX", at: t(9) }, { text: "TO: SPAM", at: t(20), color: RED }, { text: "", at: S_FIX }, { text: "ON TIME", at: t(30), color: GREEN }, { text: "BOARD", at: t(37) }],
  [{ text: "MAIL", at: t(2) }, { text: "", at: S_FLIGHT }, { text: "VIA: ONE", at: t(12) }, { text: "", at: S_FIX }, { text: "EVERY SEND", at: t(24) }, { text: "WARM-UP", at: t(31) }, { text: "", at: S_BOARD }, { text: "ON TIME", at: t(38), color: GREEN }],
  [{ text: "LANDING?", at: t(3), color: AMBER }, { text: "", at: S_FLIGHT }, { text: "DOMAIN", at: t(14) }, { text: "", at: S_FIX }, { text: "OWN RUNWAY", at: t(27), color: AMBER }, { text: "ON TIME", at: t(32), color: GREEN }, { text: "", at: S_BOARD }],
  [{ text: "", at: 0 }, { text: "BOARDING", at: t(10), color: GREEN }, { text: "DELAYED", at: t(17), color: AMBER }, { text: "CANCELLED", at: t(19), color: RED }, { text: "", at: S_FIX }, { text: "SAFE LIMIT", at: t(33) }, { text: "", at: S_BOARD }],
  [{ text: "", at: 0 }, { text: "ON TIME", at: t(34), color: GREEN }, { text: "", at: S_BOARD }],
];

const LAMPS: { row: number; color: string; from: number; to: number; blink?: boolean }[] = [
  { row: 4, color: GREEN, from: t(10), to: t(17) },
  { row: 4, color: AMBER, from: t(17), to: t(19), blink: true },
  { row: 4, color: RED, from: t(19), to: S_FIX, blink: true },
  { row: 1, color: GREEN, from: t(30), to: S_BOARD },
  { row: 3, color: GREEN, from: t(32), to: S_BOARD },
  { row: 5, color: GREEN, from: t(34), to: S_BOARD },
];

export const SplitFlap: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f >= t(20) && f < t(20) + 10 ? (1 - (f - t(20)) / 10) * 14 : 0;
  const push = 1 + inOut(lin(f, 0, S_FAIL)) * 0.03 - inOut(lin(f, S_FIX - 6, S_FIX + 10)) * 0.03 + inOut(lin(f, S_BOARD - 4, S_BOARD + 14)) * 0.02;
  const dim = expoOut(lin(f, S_BOARD, S_BOARD + 12)) * 0.25;
  const title: FlapStep[] = [{ text: "DEPARTURES", at: 2 }, { text: "MAIL INFRA", at: t(21), color: AMBER }];
  return (
    <AbsoluteFill style={{ background: "#0A0E14" }}>
      <Hall glow={f >= S_FAIL && f < S_FIX ? "rgba(239,75,63,0.14)" : f >= S_FIX ? "rgba(54,199,122,0.10)" : undefined} />
      <AbsoluteFill style={{ transform: `translate(${jit(f, "shx", shake, 1)}px, ${jit(f, "shy", shake, 1)}px) scale(${push})`, transformOrigin: "50% 40%", filter: `brightness(${1 - dim})` }}>
        <Board f={f} y={280} h={1120} title={title}>
          {ROWS.map((steps, r) => (
            <div key={r}>
              {r > 0 && <RowRule y={r * PITCH - 10} />}
              <FlapLine f={f} steps={steps} cols={COLS} cw={CW} ch={CH} gap={6} seed={`r${r}`} x={0} y={r * PITCH} />
            </div>
          ))}
          {LAMPS.filter((l) => f >= l.from && f < l.to).map((l) => (
            <div key={`${l.row}-${l.from}`} style={{ position: "absolute", left: COLS * (CW + 6) + 12, top: l.row * PITCH + (CH - 34) / 2 }}>
              <Lamp f={f} color={l.color} blink={l.blink} />
            </div>
          ))}
        </Board>
        {f < S_FIX - 2 && <Stamp f={f} at={t(20)} text="SPAM" color={RED} x={640} y={1290} rot={-8} />}
      </AbsoluteFill>
      <BoardingPass f={f} at={t(36)} from="YOU" to="INBOX" fields={[["GATE", "PRIMARY"], ["STATUS", "ON TIME"]]} outAt={END_AT} />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Every email,", "*on time.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

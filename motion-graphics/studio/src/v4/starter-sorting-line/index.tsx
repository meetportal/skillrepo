import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { expoOut, inOut, jit, lin } from "../craft";
import { BLUE, Beacon, Belt, Bin, Chute, Door, Envelope, FactoryWall, GREEN, Hopper, INK, Machine, ORANGE, RED, STEEL_DARK, Scanner, TitlePlate, YELLOW, beltItems, spawnTimes } from "../kits/factory";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_INBOX, S_RUSH, S_SPLIT, t } from "./timing";

const BY = 1100;
const SP = 7;
const X0 = 135;
const SCAN_X = 600;
const RED_AT = t(16);
const SPAWNS = [...spawnTimes(-80, S_RUSH, 24), ...spawnTimes(S_RUSH, S_FIX, 9)];
const reach = (s: number) => s + (SCAN_X - 55 - X0) / SP;

const LANES = [
  { y: 720, seal: BLUE },
  { y: 1010, seal: GREEN },
  { y: 1300, seal: ORANGE },
];
const LANE_SP = 6;

const LineOne: React.FC<{ f: number }> = ({ f }) => {
  const fe = Math.min(f, S_FIX);
  const red = f >= RED_AT;
  const items = beltItems(fe, SPAWNS, X0, SP, 1200);
  const fallen = items.filter((it) => reach(it.spawn) >= RED_AT && fe - reach(it.spawn) > 12).length;
  return (
    <>
      <Belt f={f} x={-40} y={BY} w={1160} speed={SP} offset={fe * SP} />
      <Chute x={SCAN_X} y={BY + 44} h={180} open={red ? expoOut(lin(f, RED_AT, RED_AT + 6)) : 0} />
      <Bin f={f} x={450} y={1340} label="SPAM" fill={Math.min(14, fallen)} flashAt={t(19)} />
      {items.map((it) => {
        const r = reach(it.spawn);
        if (r >= RED_AT && fe > r) {
          const k = fe - r;
          if (k > 12) return null;
          return <Envelope key={it.id} x={SCAN_X - 55 + k * 1.5} y={BY - 72 + k * k * 3.4} rot={k * 6} />;
        }
        if (it.x > 900) return null;
        return <Envelope key={it.id} x={it.x} y={BY - 72 - (it.spawn >= S_RUSH ? (it.id % 2) * 22 : 0)} rot={it.spawn >= S_RUSH ? ((it.id * 7) % 12) - 6 : 0} />;
      })}
      <Hopper f={f} x={40} y={840} w={300} h={220} label="ONE DOMAIN" shake={f >= S_RUSH && f < S_FIX ? 6 : 0} />
      <Scanner f={f} x={SCAN_X} y={BY} h={330} state={red ? "red" : "idle"} label="FILTER" />
      <Door f={f} x={900} y={780} w={180} h={320} open={1 - lin(f, RED_AT, RED_AT + 8)} label="INBOX" lamp={red ? RED : GREEN} />
      <Beacon f={f} x={690} y={560} on={f >= S_RUSH && f < S_FIX} />
    </>
  );
};

const LineTwo: React.FC<{ f: number }> = ({ f }) => (
  <>
    {LANES.map((lane, i) => {
      const k = expoOut(lin(f, S_SPLIT + 4 + i * 4, S_SPLIT + 20 + i * 4));
      const spawns = spawnTimes(t(28) + i * 8, END_AT + 20, 34);
      return (
        <div key={lane.y} style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - k) * -1100}px)` }}>
          <Belt f={f} x={60} y={lane.y} w={860} speed={LANE_SP} legs={false} />
          {beltItems(f, spawns, 65, LANE_SP, 880).map((it) => (
            <Envelope key={it.id} x={it.x} y={lane.y - 60} w={90} seal={lane.seal} tint={it.x > 520 && f >= t(29) ? "rgba(232,136,56,0.9)" : undefined} />
          ))}
          <Hopper f={f} at={t(27) + i * 4} x={0} y={lane.y - 170} w={220} h={160} label="DOMAIN" color={lane.seal} />
        </div>
      );
    })}
    <Machine f={f} at={t(29)} x={300} y={520} w={200} h={940} label="WARM-UP" color={ORANGE} kind="oven" lanes={LANES.map((l) => l.y)} />
    <Machine f={f} at={t(31)} x={590} y={520} w={220} h={940} label="LIMITS" color={YELLOW} kind="gate" lanes={LANES.map((l) => l.y)} />
    <Door f={f} x={880} y={600} w={200} h={760} open={expoOut(lin(f, S_SPLIT + 10, S_SPLIT + 24))} label="INBOX" labelAt={S_SPLIT + 14} popAt={t(36)} lamp={f >= t(36) ? GREEN : STEEL_DARK} />
  </>
);

export const SortingLine: React.FC = () => {
  const f = useCurrentFrame();
  const out = inOut(lin(f, S_SPLIT, S_SPLIT + 14));
  const shake = f >= t(19) && f < t(19) + 10 ? (1 - (f - t(19)) / 10) * 12 : 0;
  const push = 1 + inOut(lin(f, S_INBOX, S_INBOX + 30)) * 0.04;
  return (
    <AbsoluteFill style={{ background: "#F1E9DA" }}>
      <AbsoluteFill style={{ transform: `translate(${jit(f, "fx", shake, 1)}px, ${jit(f, "fy", shake, 1)}px) scale(${push})`, transformOrigin: "80% 55%" }}>
        <FactoryWall />
        {out < 1 && (
          <AbsoluteFill style={{ transform: `translateY(${out * 900}px)`, opacity: 1 - out }}>
            <LineOne f={f} />
          </AbsoluteFill>
        )}
        {f >= S_SPLIT && <LineTwo f={f} />}
      </AbsoluteFill>
      <TitlePlate f={f} at={2} text={f < S_FIX ? "SENDING LINE" : "MAIL INFRA LINE"} color={f < S_FIX ? INK : BLUE} />
      {f >= S_FIX && f < S_FIX + 6 && <AbsoluteFill style={{ background: "#fff", opacity: 0.4 * (1 - (f - S_FIX) / 6) }} />}
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Har email,", "*inbox mein.*"]} secondary="Link bio mein hai" proof={["Alag domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};


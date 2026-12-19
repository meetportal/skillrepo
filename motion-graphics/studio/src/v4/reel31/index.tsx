import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { boardCam, Caption, Cork, FIXED, IndexCard, Lamp, NOTE_GREEN, Pin, Polaroid, Pt, Shake, Stamp, Sticky, StringLine } from "../kits/board";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_CASE, S_CLUES, S_FIX, S_SUSPECT, t } from "./timing";

const VICTIM: Pt = [420, 712];
const SUSPECT: Pt = [640, 742];
const CLUES = [
  { x: 330, y: 820, rot: 2, text: "ONE DOMAIN", at: t(10), type: t(16), fix: "SEPARATE\nDOMAINS", fixAt: t(34) },
  { x: 760, y: 990, rot: -2, text: "NO WARM-UP", at: t(18), type: t(19), fix: "WARM-UP", fixAt: t(36) },
  { x: 330, y: 1160, rot: 1.5, text: "NO LIMITS", at: t(21), type: t(22), fix: "SAFE\nLIMITS", fixAt: t(37) },
];
const pinOf = (i: number): Pt => {
  const c = CLUES[i];
  return c ? [c.x, c.y + 16] : [540, 960];
};

const Envelope: React.FC = () => (
  <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: "14%" }}>
    <rect x={10} y={24} width={80} height={54} rx={4} fill="#E9E2CF" />
    <path d="M10 26 L50 56 L90 26" fill="none" stroke="#9A927F" strokeWidth={4} />
    <text x={50} y={20} textAnchor="middle" fontSize={22} fontWeight={800} fill="#E9E2CF" fontFamily="BoardMono">?</text>
  </svg>
);

const Silhouette: React.FC<{ reveal: number }> = ({ reveal }) => (
  <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
    <circle cx={50} cy={40} r={17} fill="#15161B" />
    <path d="M18 100 C18 72 32 62 50 62 C68 62 82 72 82 100 Z" fill="#15161B" />
    <text x={50} y={50} textAnchor="middle" fontSize={28} fontWeight={800} fill="#C8202C" fontFamily="BoardMono" opacity={1 - reveal}>?</text>
    <g opacity={reveal}>
      <circle cx={50} cy={40} r={11} fill="none" stroke="#C8202C" strokeWidth={4} />
      <circle cx={50} cy={40} r={4} fill="#C8202C" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x={48} y={24} width={4} height={6} fill="#C8202C" transform={`rotate(${a} 50 40)`} />
      ))}
    </g>
  </svg>
);

export const EvidenceBoard: React.FC = () => {
  const f = useCurrentFrame();
  const cam = boardCam(f, [
    { at: 0, x: 310, y: 560, s: 1.5, r: -2 },
    { at: S_CASE, x: 400, y: 640, s: 1.25, r: -1 },
    { at: S_CLUES, x: 440, y: 860, s: 1.15 },
    { at: t(18) - 6, x: 640, y: 960, s: 1.1 },
    { at: t(21) - 6, x: 480, y: 1060, s: 1.12 },
    { at: S_SUSPECT, x: 555, y: 905, s: 1.06 },
    { at: S_FIX + 20, x: 555, y: 905, s: 1.08, r: 1 },
  ]);
  const guiltyAt = t(28);
  const closedAt = t(33);
  return (
    <AbsoluteFill style={{ background: "#1A120A", overflow: "hidden" }}>
      <Shake f={f} at={f >= closedAt ? closedAt : guiltyAt} amount={f >= closedAt ? 12 : 8}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <Cork />
          <Polaroid f={f} at={t(0)} x={310} y={520} w={360} rot={-4} caption="MISSING">
            <Envelope />
          </Polaroid>
          <Stamp f={f} at={t(9)} x={310} y={470} text="CASE OPEN" size={62} rot={-12} outAt={t(33)} />
          <Stamp f={f} at={t(33)} x={310} y={470} text="CASE CLOSED" size={54} rot={-12} color={FIXED} />
          {CLUES.map((c, i) => (
            <IndexCard key={i} f={f} at={c.at} x={c.x} y={c.y} w={470} rot={c.rot} title="CLUE" lines={[c.text]} typeFrom={c.type} strikeAt={t(30) + i * 4} />
          ))}
          <Polaroid f={f} at={t(25)} x={770} y={560} w={360} rot={3} tone="#3A3D46" caption={f >= t(27) ? "YOUR SETUP" : "SUSPECT"}>
            <Silhouette reveal={Math.min(1, Math.max(0, (f - t(27)) / 8))} />
          </Polaroid>
          <Stamp f={f} at={guiltyAt} x={770} y={500} text="GUILTY" size={74} rot={10} />
          <StringLine f={f} at={t(11)} from={VICTIM} to={pinOf(0)} recolorAt={t(34)} />
          <StringLine f={f} at={t(18) + 4} from={pinOf(0)} to={pinOf(1)} recolorAt={t(36)} />
          <StringLine f={f} at={t(21) + 4} from={pinOf(1)} to={pinOf(2)} recolorAt={t(37)} />
          {CLUES.map((c, i) => (
            <StringLine key={i} f={f} at={t(26) + i * 5} dur={14} from={pinOf(i)} to={SUSPECT} sag={40} recolorAt={c.fixAt} />
          ))}
          {CLUES.map((c, i) => (
            <Sticky key={i} f={f} at={c.fixAt} x={c.x} y={c.y + 96} w={450} h={200} text={c.fix} color={NOTE_GREEN} rot={-c.rot} />
          ))}
          <Pin f={f} at={t(11)} x={VICTIM[0]} y={VICTIM[1]} color="#D9A62F" />
          <Pin f={f} at={t(26)} x={SUSPECT[0]} y={SUSPECT[1]} color="#D9A62F" />
        </AbsoluteFill>
      </Shake>
      <Lamp />
      <Caption
        f={f}
        outAt={END_AT - 6}
        items={[
          { at: t(0), text: "MISSING: COLD EMAILS" },
          { at: S_CASE + 6, text: "CASE OPENED" },
          { at: t(10), text: "FIRST CLUE" },
          { at: t(18), text: "SECOND CLUE" },
          { at: t(21), text: "THIRD CLUE" },
          { at: t(25), text: "THE SUSPECT" },
          { at: t(29), text: "MAIL INFRA TAKES THE CASE" },
          { at: closedAt, text: "CASE CLOSED", color: "#7FE0AE" },
        ]}
      />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "case *closed.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

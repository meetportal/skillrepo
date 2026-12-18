import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { expoOut, inOut, jit, lin } from "../craft";
import { BLUE, GREEN, INK, MapPaper, MapTitle, ORANGE, type Pt, RED, Route, Station, StatusBoard, Train, AMBER, mapCam, offsetLine } from "../kits/metro";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_ARRIVE, S_FIX, S_JAM, S_LINE, S_SPAM, t } from "./timing";

const OLD: Pt[] = [[200, 480], [600, 480], [860, 740], [860, 850]];
const OLD_END: Pt[] = [[860, 850], [860, 960]];
const OLD_FULL: Pt[] = [[200, 480], [600, 480], [860, 740], [860, 960]];
const TRUNK: Pt[] = [[200, 480], [200, 760], [520, 1080], [780, 1080], [780, 1330]];
const GAP = 44;
const NEW = [
  { pts: offsetLine(TRUNK, GAP), color: BLUE, at: S_FIX + 6 },
  { pts: TRUNK, color: GREEN, at: S_FIX + 10 },
  { pts: offsetLine(TRUNK, -GAP), color: ORANGE, at: S_FIX + 14 },
];

export const MetroMap: React.FC = () => {
  const f = useCurrentFrame();
  const oldDraw = inOut(lin(f, t(5), t(13)));
  const ride = Math.min(0.8, Math.max(0, oldDraw * 0.889 - 0.05));
  const crawl = f < S_JAM ? 0 : lin(f, S_JAM, S_SPAM) * 0.06 + (f < S_SPAM ? Math.max(0, jit(f, "crawl", 0.006, 4)) : 0);
  const toSpam = inOut(lin(f, t(20), t(22)));
  const trainP = ride + crawl + toSpam * (1 - 0.86);
  const shake = f >= t(22) && f < t(22) + 10 ? (1 - (f - t(22)) / 10) * 12 : 0;
  const dim = lin(f, S_FIX, S_FIX + 12) * 0.8;
  const cam = mapCam(f, [
    { at: 0, x: 430, y: 640, s: 1.22 },
    { at: S_LINE, x: 540, y: 760, s: 1.06 },
    { at: S_JAM, x: 740, y: 800, s: 1.28 },
    { at: S_SPAM, x: 740, y: 880, s: 1.2 },
    { at: S_FIX, x: 540, y: 900, s: 1 },
    { at: S_ARRIVE, x: 540, y: 900, s: 1 },
  ]);
  const pulse = f >= t(37) ? expoOut(lin(f, t(37), t(37) + 18)) : 0;
  return (
    <AbsoluteFill style={{ background: "#E9E4D8" }}>
      <AbsoluteFill style={{ transform: `translate(${jit(f, "sx", shake, 1)}px, ${jit(f, "sy", shake, 1)}px)` }}>
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
          <MapPaper />
          <Route pts={OLD} color={RED} f={f} at={t(5)} dur={t(13) - t(5)} jam={f >= S_JAM && f < S_SPAM} dim={dim} />
          <Route pts={OLD_END} color={RED} f={f} at={t(20)} dur={8} dim={dim} />
          {NEW.map((l) => (
            <Route key={l.color} pts={l.pts} color={l.color} f={f} at={l.at} dur={30} />
          ))}
          <Station f={f} at={t(0)} x={200} y={480} kind="terminal" label="YOU" side="above" size={56} />
          <Station f={f} at={t(11)} x={400} y={480} color={RED} label="SEND" fadeAt={S_FIX} side="below" />
          <Station f={f} at={t(12)} x={730} y={610} color={RED} label="BULK" fadeAt={S_FIX} side="left" />
          <Station f={f} at={t(13)} x={860} y={850} color={RED} label="FOLLOW-UP" fadeAt={S_FIX} side="left" />
          <Station f={f} at={t(21)} x={860} y={960} kind="closed" label="SPAM" side="below" size={56} labelColor={RED} />
          <Station f={f} at={t(28)} x={200} y={640} kind="interchange" span={170} label={"SEPARATE\nDOMAINS"} />
          <Station f={f} at={t(30)} x={360} y={920} kind="interchange" span={170} rot={-45} label="WARM-UP" />
          <Station f={f} at={t(31)} x={650} y={1080} kind="interchange" span={170} rot={90} label="SAFE LIMITS" side="below" />
          <Station f={f} at={S_FIX + 40} x={780} y={1330} kind="interchange" span={176} label="INBOX" side="left" size={64} />
          {pulse > 0 && pulse < 1 && <div style={{ position: "absolute", left: 780 - 150 * pulse, top: 1330 - 150 * pulse, width: 300 * pulse, height: 300 * pulse, borderRadius: "50%", border: `8px solid ${GREEN}`, opacity: 1 - pulse }} />}
          <Train pts={OLD_FULL} p={trainP} color={trainP > 0.99 ? RED : INK} hide={f < t(3) || f >= S_FIX + 6} />
          {NEW.map((l, i) => (
            <Train key={l.color} pts={l.pts} p={inOut(lin(f, S_ARRIVE + i * 3, t(37) + i * 2))} color={l.color} hide={f < S_ARRIVE} />
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
      <MapTitle f={f} at={2} text="COLD EMAIL LINES" colors={f < S_FIX ? [RED] : [BLUE, GREEN, ORANGE]} />
      <StatusBoard
        f={f}
        at={S_LINE}
        outAt={END_AT - 6}
        items={[
          { at: S_LINE, text: "GOOD SERVICE", color: GREEN },
          { at: t(16), text: "MAJOR DELAYS", color: AMBER },
          { at: t(22), text: "ENDS AT SPAM", color: RED },
          { at: t(25), text: "NEW LINES OPEN", color: BLUE },
          { at: t(35), text: "ARRIVING AT INBOX", color: GREEN },
        ]}
      />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Every email,", "*arrives.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

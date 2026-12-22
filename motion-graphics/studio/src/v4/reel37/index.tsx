import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { TicketRail, Counter, feeding, followCam, InkStamp, kick, OK_GREEN, paperLength, Printer, Receipt, Row, rowHeight, THERMAL_RED, Vignette } from "../kits/receipt";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_TEAR, t } from "./timing";

const BLAST: Row[] = [
  { at: -12, kind: "title", text: "RECEIPT", size: 128 },
  { at: t(4), kind: "text", text: "SENDING EVERYTHING", size: 54 },
  { at: t(6), kind: "text", text: "FROM ONE DOMAIN", size: 70 },
  { at: t(8) + 6, kind: "rule" },
  { at: t(9), kind: "item", label: "BULK BLAST", value: "DONE", valueAt: t(11) },
  { at: t(12), kind: "item", label: "WARM-UP", value: "SKIPPED", valueAt: t(13), color: THERMAL_RED },
  { at: t(14), kind: "item", label: "LIMITS", value: "IGNORED", valueAt: t(15), color: THERMAL_RED },
  { at: t(15) + 10, kind: "rule", double: true },
  { at: t(16), kind: "total", label: "TOTAL", value: "BURNED DOMAIN", valueAt: t(18), color: THERMAL_RED, size: 66 },
  { at: t(19), kind: "gap", h: 170 },
];

const FIXED: Row[] = [
  { at: t(25) - 4, kind: "logo" },
  { at: t(27), kind: "text", text: "RECEIPT", size: 56 },
  { at: t(27) + 8, kind: "rule" },
  { at: t(28), kind: "item", label: "SEPARATE DOMAINS", check: true, valueAt: t(29) },
  { at: t(30), kind: "item", label: "WARM-UP", check: true, valueAt: t(30) + 8 },
  { at: t(31), kind: "item", label: "SAFE LIMITS", check: true, valueAt: t(32) },
  { at: t(32) + 10, kind: "rule", double: true },
  { at: t(33), kind: "total", label: "TOTAL", value: "INBOX", valueAt: t(34), color: OK_GREEN, size: 110 },
];

const STAMP_Y = BLAST.slice(0, -1).reduce((y, r) => y + rowHeight(r), 34) + 85;

export const ReceiptPrinter: React.FC = () => {
  const f = useCurrentFrame();
  const cam = followCam(f, (g) => (g < S_FIX + 8 ? paperLength(g, BLAST) : paperLength(g, FIXED)), { lag: 18 });
  const busy = feeding(f, f < S_TEAR ? BLAST : FIXED);
  const led = f >= t(18) && f < S_FIX ? "#FF4D5A" : "#3BE08F";
  return (
    <AbsoluteFill style={{ background: "#0E1426", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <AbsoluteFill style={{ transform: kick(f, [t(20), S_TEAR + 2, t(34)], 7) }}>
        <Counter />
        <TicketRail f={f} />
        <Printer f={f} part="back" busy={busy} led={led} />
        <Receipt f={f} rows={BLAST} tearAt={S_TEAR + 2} crumpleAt={S_TEAR + 8} seed="blast">
          <InkStamp f={f} at={t(20)} x={380} y={STAMP_Y} text="PAID IN SPAM" size={80} rot={-7} />
        </Receipt>
        <Receipt f={f} rows={FIXED} glowAt={t(34)} seed="fixed" />
        <Printer f={f} part="front" busy={busy} led={led} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Vignette />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "total: *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

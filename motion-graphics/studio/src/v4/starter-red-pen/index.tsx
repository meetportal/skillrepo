import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { expoOut, inOut, lin } from "../craft";
import { Desk, deskCam, Envelope, FOLD_LEN, foldProgress, FoldPage, InboxTray, Ink, InkLayer, kick, Lamp, loopPath, PAGE, Paperclip, Pen, penAt, Pt, Stamp, strikePath, Typed, underlinePath } from "../kits/redpen";
import { EndCard } from "../reel09/endcard";
import { END_AT, FOLD_AT, S_APPROVED, S_SECOND, S_WRITE, t } from "./timing";

const INKS: Ink[] = [
  { kind: "path", at: t(3), dur: 12, d: underlinePath(60, 214, 690, "title") },
  { kind: "path", at: t(7), dur: 22, d: loopPath(440, 372, 422, 116, "first") },
  { kind: "path", at: t(12), dur: 8, d: strikePath(40, 335, 850, "s1a", -5), width: 11 },
  { kind: "path", at: t(13) + 2, dur: 7, d: strikePath(110, 417, 640, "s1b", 4), width: 11 },
  { kind: "path", at: t(16), dur: 20, d: loopPath(440, 622, 422, 116, "second", 1.08) },
  { kind: "path", at: t(22), dur: 7, d: strikePath(35, 572, 855, "s2a", -8), width: 14 },
  { kind: "path", at: t(23), dur: 6, d: strikePath(40, 594, 860, "s2b", 9), width: 14 },
  { kind: "path", at: t(24) + 2, dur: 6, d: strikePath(110, 666, 500, "s2c", -4), width: 14 },
  { kind: "write", at: t(26), dur: 16, x: 70, y: 850, text: "Instead:", size: 74 },
  { kind: "path", at: t(27) + 6, dur: 8, d: underlinePath(70, 872, 380, "instead"), width: 8 },
  { kind: "write", at: t(29), dur: 24, x: 110, y: 990, text: "separate domains", size: 86 },
  { kind: "write", at: t(32), dur: 18, x: 110, y: 1115, text: "a slow warm-up", size: 86 },
  { kind: "write", at: t(34), dur: 24, x: 110, y: 1240, text: "safe daily limits", size: 86 },
];

const REST: Pt = [720, 150];
const PEN_EXIT = t(34) + 30;
const WRAP_AT = FOLD_AT + FOLD_LEN;
const DROP_AT = WRAP_AT + 16;

const PageContent: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Typed x={60} y={100} text="COLD EMAIL PLAN" size={70} />
    <Typed x={46} y={290} text="- SEND EVERYTHING FROM" size={60} />
    <Typed x={46} y={372} text="  MY MAIN DOMAIN" size={60} />
    <Typed x={46} y={540} text="- BLAST THE WHOLE LIST" size={60} />
    <Typed x={46} y={622} text="  ON DAY ONE" size={60} />
    {[1004, 1129, 1254].map((y) => (
      <div key={y} style={{ position: "absolute", left: 60, right: 60, top: y, height: 3, background: "rgba(60,90,160,0.28)" }} />
    ))}
    <Typed x={60} y={1310} text="SIGNED OFF:" size={44} weight={700} color="rgba(42,38,34,0.75)" />
    <div style={{ position: "absolute", left: 390, right: 60, top: 1362, borderTop: "4px dotted rgba(42,38,34,0.5)" }} />
    <InkLayer f={f} inks={INKS} />
    <Stamp f={f} at={t(37)} x={560} y={1330} text="APPROVED" size={100} rot={-8} />
    <Paperclip x={140} y={0} />
  </>
);

export const RedPen: React.FC = () => {
  const f = useCurrentFrame();
  const cam = deskCam(f, [
    { at: 0, x: 540, y: 700, s: 1.13, r: -1 },
    { at: S_SECOND, x: 540, y: 780, s: 1.13, r: 0 },
    { at: t(22) - 2, x: 540, y: 790, s: 1.15, r: -0.5 },
    { at: S_WRITE, x: 540, y: 1120, s: 1.1, r: 0.6 },
    { at: S_APPROVED, x: 540, y: 1180, s: 1.08, r: 0 },
    { at: FOLD_AT, x: 540, y: 990, s: 1.0, r: 0 },
    { at: DROP_AT, x: 540, y: 1000, s: 1.03, r: -0.6 },
  ]);
  const pen = penAt(f, INKS, REST, PEN_EXIT);
  const third = PAGE.h / 3;
  const fold = foldProgress(f, FOLD_AT);
  const lift = inOut(lin(f, DROP_AT, DROP_AT + 6));
  const land = expoOut(lin(f, DROP_AT + 6, DROP_AT + 16));
  const groupScale = 1 + 0.06 * lift - 0.13 * land;
  const groupY = 30 * land;
  const shadowTop = third * fold.top;
  const shadowBottom = PAGE.h - third * fold.bottom;
  return (
    <AbsoluteFill style={{ background: "#160F0C", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <AbsoluteFill style={{ transform: kick(f, [t(22), t(23), t(37), DROP_AT + 8], 7) }}>
          <Desk />
          <InboxTray f={f} at={WRAP_AT} y={990} h={1220} glowAt={t(39)} />
          <div style={{ position: "absolute", left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, transformOrigin: "50% 50%", transform: `translateY(${groupY}px) rotate(${-0.8 + 1.6 * land}deg) scale(${groupScale})` }}>
            {f < WRAP_AT + 10 ? (
              <>
                <div style={{ position: "absolute", left: 0, right: 0, top: shadowTop, height: Math.max(0, shadowBottom - shadowTop), boxShadow: "0 30px 60px rgba(0,0,0,0.55), 0 6px 12px rgba(0,0,0,0.35)" }} />
                <FoldPage f={f} foldAt={FOLD_AT} w={PAGE.w} h={PAGE.h}>
                  <PageContent f={f} />
                </FoldPage>
              </>
            ) : null}
            <div style={{ position: "absolute", left: 0, top: third, width: PAGE.w, height: third, filter: `drop-shadow(0 ${30 - 16 * land + 20 * lift}px ${30 + 20 * lift}px rgba(0,0,0,${0.45 - 0.15 * land}))` }}>
              <Envelope f={f} at={WRAP_AT} w={PAGE.w} h={third} sealAt={t(39)} />
            </div>
            <Pen x={pen.x} y={pen.y} lift={pen.lift} show={pen.show} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Lamp />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email plan,", "*approved.*"]} proof={["Separate domains", "Slow warm-up", "Safe daily limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

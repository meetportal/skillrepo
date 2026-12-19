import { AbsoluteFill } from "remotion";
import brand from "../../brand.json";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { paperFill, Scrap, shadowOf, slap, SPECK, Strip, Tape, WHITE } from "./paper";

const PROOF = ["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"];

export const PILL_AT = 30;
export const PULSE_AT = 60;

export const ZineEnd = ({ f }: { f: number }) => {
  const pill = slap(f, PILL_AT, 1);
  const pulse = f >= PULSE_AT && f < PULSE_AT + 6 ? [1.07, 0.97, 1.0][Math.floor((f - PULSE_AT) / 2)] ?? 1 : 1;
  return (
    <AbsoluteFill style={{ background: paperFill(C.cream), overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: SPECK, opacity: 0.45 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(60,36,12,0.16) 100%)" }} />
      <Scrap f={f} at={-6} x={540} y={320} w={780} h={230} color={WHITE} rot={-1.5} seed={400} rough={6} boilAmount={0}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Logo variant="color" width={600} />
        </div>
      </Scrap>
      <Tape f={f} at={-2} x={172} y={226} rot={-32} seed={401} w={150} />
      <Tape f={f} at={0} x={912} y={420} rot={-32} seed={402} w={150} />
      <Strip f={f} at={8} x={540} y={580} seed={410} width={660} rot={-1.2} parts={[{ text: "Cold email," }]} size={72} />
      <Strip f={f} at={12} x={560} y={725} seed={411} width={620} rot={1.4} parts={[{ text: "set up" }, { text: "right.", accent: C.brandOrange }]} size={72} />
      {PROOF.map((line, i) => (
        <Scrap key={line} f={f} at={16 + i * 4} x={540 + (i % 2 ? 14 : -14)} y={880 + i * 124} w={880} h={112} color={WHITE} rot={i % 2 ? 0.7 : -0.7} seed={420 + i} rough={5} edges={[true, false, true, false]} boilAmount={0}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, paddingLeft: 44, fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink }}>
            <svg width={54} height={54} viewBox="0 0 24 24">
              <path d="M4 12.5 L10 18 L20 6" fill="none" stroke={C.success} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {line}
          </div>
        </Scrap>
      ))}
      {pill && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1235, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", transform: `rotate(${-2 + pill.r}deg) scale(${pill.s * pulse})`, filter: shadowOf(pill.lift, 1.2) }}>
            <div style={{ background: paperFill(C.ctaGold, false), color: C.ctaInk, borderRadius: 34, padding: "20px 64px", fontFamily: SANS, fontWeight: 800, fontSize: 100, letterSpacing: "-0.01em", lineHeight: 1.2 }}>{brand.cta.url}</div>
          </div>
        </div>
      )}
      <Tape f={f} at={PILL_AT + 6} x={112} y={1248} rot={-30} seed={430} w={130} />
      <Tape f={f} at={PILL_AT + 8} x={968} y={1392} rot={-30} seed={431} w={130} />
      {f >= PILL_AT + 10 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: C.ink }}>Link bio mein hai</div>
      )}
    </AbsoluteFill>
  );
};

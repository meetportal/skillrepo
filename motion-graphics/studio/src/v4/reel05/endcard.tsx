import { AbsoluteFill, useCurrentFrame } from "remotion";
import brand from "../../brand.json";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { clamp, expoOut, pop } from "../../v3/motion";

export const ChatEnd = ({ proof, hitAt, origin }: { proof: string[]; hitAt: number; origin: [number, number] }) => {
  const f = useCurrentFrame();
  const settle = expoOut(clamp(f / 12));
  const logoIn = pop(f + 2);
  const head = (i: number) => expoOut(clamp((f - 3 - i * 4) / 14));
  const pill = pop(f - 14);
  const hit = Math.sin(Math.PI * clamp((f - hitAt) / 10));
  const loop = (f - 44) / 40;
  const shine = loop - Math.floor(loop);
  const breathe = 1 + Math.sin(f * 0.12) * 0.01;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${origin[0]}% ${origin[1]}%, rgba(244,180,120,${0.55 * (1 - settle * 0.6)}) 0%, rgba(244,216,188,0) ${36 + settle * 20}%), radial-gradient(circle at ${84 - f * 0.02}% ${10 + f * 0.01}%, ${C.creamGlowBlue} 0%, rgba(200,212,236,0) 42%), radial-gradient(circle at ${12 + f * 0.02}% ${92 - f * 0.01}%, ${C.creamGlowPeach} 0%, rgba(244,216,188,0) 46%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, paddingRight: 100, transform: `scale(${1.04 - 0.04 * settle})` }}>
        <div style={{ transform: `scale(${(0.9 + logoIn * 0.1) * (1 + hit * 0.03)})`, opacity: clamp(logoIn * 1.5) }}>
          <Logo variant="color" width={600} />
        </div>
        <div style={{ height: 80 }} />
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 74, lineHeight: 1.16, color: C.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          <div style={{ opacity: head(0), transform: `translateY(${(1 - head(0)) * 50}px)` }}>Stop burning domains.</div>
          <div style={{ opacity: head(1), transform: `translateY(${(1 - head(1)) * 50}px)` }}>
            Start scaling <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, color: C.brandOrange, fontSize: 84 }}>safely.</span>
          </div>
        </div>
        <div style={{ height: 80 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 800 }}>
          {proof.map((line, i) => {
            const p = expoOut(clamp((f - 11 - i * 4) / 14));
            return (
              <div key={line} style={{ opacity: p, transform: `translateX(${(1 - p) * 70}px)`, display: "flex", alignItems: "center", gap: 28, background: "rgba(255,255,255,0.88)", borderRadius: 26, padding: "26px 34px", boxShadow: "0 12px 32px rgba(20,24,40,0.08)" }}>
                <div style={{ width: 62, height: 62, borderRadius: 16, background: C.success, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, flexShrink: 0 }}>✓</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink, lineHeight: 1.15 }}>{line}</div>
              </div>
            );
          })}
        </div>
        <div style={{ height: 96 }} />
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            transform: `scale(${(0.86 + 0.14 * pill) * (1 + hit * 0.07) * breathe})`,
            opacity: clamp(pill * 1.5),
            background: C.ctaGold,
            color: C.ctaInk,
            borderRadius: 34,
            padding: "26px 70px",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 96,
            letterSpacing: "-0.01em",
            boxShadow: `0 ${20 + hit * 14}px ${44 + hit * 20}px rgba(26,26,26,${0.18 + hit * 0.08})`,
          }}
        >
          {brand.cta.url}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 160 - 40}%, rgba(255,255,255,0.45) ${shine * 160 - 22}%, rgba(255,255,255,0) ${shine * 160 - 4}%)` }} />
        </div>
        <div style={{ height: 34 }} />
        <div style={{ opacity: clamp(pill * 1.5), fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink }}>Link bio mein hai</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

import { AbsoluteFill, useCurrentFrame } from "remotion";
import brand from "../../brand.json";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { clamp, expoOut, inOut, pop } from "../../v3/motion";
import { PAL } from "./plan";

const Dots = ({ f }: { f: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 7 }).map((_, i) => {
      const k = ((f * 0.006 + i / 7) % 1 + 1) % 1;
      const a = Math.PI * (0.15 + k * 0.7);
      const cx = 540 - Math.cos(a) * 470;
      const cy = 1820 - Math.sin(a) * 150;
      return <circle key={i} cx={cx} cy={cy} r={6} fill={PAL.safe} opacity={0.35 * Math.sin(Math.PI * k)} />;
    })}
    <path d="M 70 1820 Q 540 1520 1010 1820" fill="none" stroke={C.brandBlue} strokeWidth={2.5} strokeDasharray="6 14" opacity={0.28} strokeDashoffset={-f * 0.8} />
  </svg>
);

export const EndCard08 = ({ origin, proof, hitAt }: { origin: [number, number]; proof: string[]; hitAt: number }) => {
  const f = useCurrentFrame();
  const iris = inOut(clamp(f / 18));
  const logoIn = pop(f - 6);
  const head = (i: number) => expoOut(clamp((f - 10 - i * 4) / 14));
  const pill = pop(f - 14);
  const hit = Math.sin(Math.PI * clamp((f - hitAt) / 10));
  const logoHit = Math.sin(Math.PI * clamp((f - hitAt + 2) / 12));
  const loop = (f - 40) / 46;
  const shine = loop - Math.floor(loop);
  const breathe = 1 + Math.sin(f * 0.11) * 0.008;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${iris * 130}% at ${origin[0]}% ${origin[1]}%)`, background: C.cream }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${origin[0]}% ${origin[1]}%, #FFF6E6 0%, rgba(255,246,230,0) ${30 + iris * 30}%), radial-gradient(circle at ${84 - f * 0.02}% ${10 + f * 0.01}%, ${C.creamGlowBlue} 0%, rgba(200,212,236,0) 42%), radial-gradient(circle at ${12 + f * 0.02}% ${92 - f * 0.01}%, ${C.creamGlowPeach} 0%, rgba(244,216,188,0) 46%)`,
        }}
      />
      <Dots f={f} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <div style={{ transform: `scale(${(0.9 + logoIn * 0.1) * (1 + logoHit * 0.04)})`, opacity: clamp(logoIn * 1.5) }}>
          <Logo variant="color" width={660} />
        </div>
        <div style={{ height: 120 }} />
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 118, lineHeight: 1.08, color: C.ink, letterSpacing: "-0.02em" }}>
          <div style={{ opacity: head(0), transform: `translateY(${(1 - head(0)) * 50}px)` }}>Cold email,</div>
          <div style={{ opacity: head(1), transform: `translateY(${(1 - head(1)) * 50}px)` }}>
            set up <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, color: C.brandOrange, fontSize: 130 }}>right.</span>
          </div>
        </div>
        <div style={{ height: 96 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 860 }}>
          {proof.map((line, i) => {
            const p = expoOut(clamp((f - 18 - i * 4) / 14));
            return (
              <div key={line} style={{ opacity: p, transform: `translateX(${(1 - p) * 70}px)`, display: "flex", alignItems: "center", gap: 28, background: "rgba(255,255,255,0.88)", borderRadius: 26, padding: "28px 34px", boxShadow: "0 12px 32px rgba(20,24,40,0.08)" }}>
                <div style={{ width: 62, height: 62, borderRadius: 16, background: C.success, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, flexShrink: 0 }}>✓</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink, lineHeight: 1.15 }}>{line}</div>
              </div>
            );
          })}
        </div>
        <div style={{ height: 110 }} />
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
            fontSize: 104,
            letterSpacing: "-0.01em",
            boxShadow: `0 ${20 + hit * 14}px ${44 + hit * 20}px rgba(26,26,26,${0.18 + hit * 0.08})`,
          }}
        >
          {brand.cta.url}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 160 - 40}%, rgba(255,255,255,0.45) ${shine * 160 - 22}%, rgba(255,255,255,0) ${shine * 160 - 4}%)` }} />
        </div>
        <div style={{ height: 36 }} />
        <div style={{ opacity: clamp(pill * 1.5), fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink }}>{brand.cta.secondary}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

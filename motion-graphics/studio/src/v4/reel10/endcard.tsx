import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import brand from "../../brand.json";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { EASE_IN_OUT, SMOOTH, ramp, spr } from "../../lib/motion";

const PROOF_TINTS = [C.success, C.success, C.success, C.success];

const Headline: React.FC<{ lines: string[]; at: number }> = ({ lines, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let index = 0;
  return (
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, color: C.ink, textAlign: "center", lineHeight: 1.18 }}>
      {lines.map((line) => (
        <div key={line}>
          {line.split(/(\*[^*]+\*)/u).filter(Boolean).flatMap((part) => {
            const accent = part.startsWith("*");
            return part
              .replace(/\*/gu, "")
              .split(" ")
              .filter(Boolean)
              .map((word) => {
                const p = spr(frame, fps, at + index++ * 3, SMOOTH);
                return (
                  <span
                    key={`${line}-${word}-${index}`}
                    style={{
                      display: "inline-block",
                      margin: "0 0.13em",
                      opacity: p,
                      transform: `translateY(${(1 - p) * 40}px)`,
                      fontFamily: accent ? SERIF : SANS,
                      fontStyle: accent ? "italic" : "normal",
                      fontWeight: accent ? 700 : 700,
                      color: accent ? C.brandOrange : C.ink,
                      fontSize: accent ? 76 : 70,
                    }}
                  >
                    {word}
                  </span>
                );
              });
          })}
        </div>
      ))}
    </div>
  );
};

export const EndCard: React.FC<{ headline: string[]; proof?: string[]; origin?: [number, number]; secondary?: string; reveal?: "circle" | "dissolve" | "fade"; pulseAt?: number }> = ({ headline, proof = [], origin = [50, 60], secondary = brand.cta.secondary, reveal = "circle", pulseAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = ramp(frame, 0, 8, EASE_IN_OUT);
  const logo = 1;
  const logoIn = spr(frame, fps, 0, SMOOTH);
  const pill = spr(frame, fps, 12, SMOOTH);
  const shine = interpolate(frame, [30, 56], [-0.4, 1.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const drift = frame * 0.35;
  return (
    <AbsoluteFill style={reveal === "circle" ? { clipPath: `circle(${wipe * 125}% at ${origin[0]}% ${origin[1]}%)`, background: C.cream } : { background: C.cream, opacity: reveal === "fade" ? wipe : 1 }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${82 - drift * 0.05}% ${12 + drift * 0.03}%, ${C.creamGlowBlue} 0%, rgba(200,212,236,0) 42%), radial-gradient(circle at ${12 + drift * 0.04}% ${90 - drift * 0.03}%, ${C.creamGlowPeach} 0%, rgba(244,216,188,0) 45%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, gap: 0, transform: `scale(${(reveal !== "circle" ? 1.05 - 0.05 * wipe : 1) * (1 + frame * 0.00022)})`, opacity: reveal !== "circle" ? 0.35 + 0.65 * wipe : 1, filter: reveal !== "circle" && wipe < 1 ? `blur(${(1 - wipe) * 7}px)` : undefined }}>
        <div style={{ opacity: logo, transform: `scale(${0.96 + logoIn * 0.04})` }}>
          <Logo variant="color" width={620} />
        </div>
        <div style={{ height: 70 }} />
        <Headline lines={headline} at={4} />
        <div style={{ height: 56 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 760 }}>
          {proof.map((line, i) => {
            const p = spr(frame, fps, 9 + i * 3, SMOOTH);
            return (
              <div
                key={line}
                style={{
                  opacity: p,
                  transform: `translateX(${(1 - p) * 60}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  background: "rgba(255,255,255,0.86)",
                  borderRadius: 22,
                  padding: "22px 28px",
                  boxShadow: "0 10px 30px rgba(20,24,40,0.08)",
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    background: PROOF_TINTS[i % PROOF_TINTS.length],
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: 32,
                    flexShrink: 0,
                  }}
                >
                  ✓
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.ink, lineHeight: 1.2 }}>{line}</div>
              </div>
            );
          })}
        </div>
        <div style={{ height: 64 }} />
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            transform: `scale(${(0.92 + 0.08 * pill) * (1 - 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - 38) / 10)))) * (pulseAt === undefined ? 1 : 1 - 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - pulseAt) / 10))))})`,
            opacity: pill,
            background: C.ctaGold,
            color: C.ctaInk,
            borderRadius: 28,
            padding: "22px 56px",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 80,
            letterSpacing: "-0.01em",
            boxShadow: "0 18px 40px rgba(26,26,26,0.18)",
          }}
        >
          {brand.cta.url}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 100 - 18}%, rgba(255,255,255,0.3) ${shine * 100}%, rgba(255,255,255,0) ${shine * 100 + 18}%)`,
            }}
          />
        </div>
        <div style={{ height: 26 }} />
        <div style={{ opacity: pill, fontFamily: SANS, fontWeight: 600, fontSize: 50, color: C.ink }}>
          {secondary}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

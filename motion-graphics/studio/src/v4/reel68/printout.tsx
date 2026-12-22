import React from "react";
import { Img, staticFile } from "remotion";
import { EASE, FONT } from "../kits/premium";

const GREEN = "#1E8549";
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const AUTH = ["SPF", "DKIM", "DMARC"];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const Check: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <circle cx={12} cy={12} r={12} fill={GREEN} />
    <path d="M6.6 12.4 L10.3 16 L17.6 8.4" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Tape: React.FC<{ f: number; at: number; left: number; top: number; rot: number }> = ({ f, at, left, top, rot }) => {
  const k = EASE.out(clamp01((f - at) / 5));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: 250,
        height: 84,
        transform: `rotate(${rot}deg) scaleX(${0.2 + 0.8 * k})`,
        transformOrigin: "0% 50%",
        opacity: Math.min(1, k * 1.6),
        background: "linear-gradient(180deg, rgba(246,241,224,0.86), rgba(232,225,203,0.82))",
        clipPath: "polygon(0% 6%, 4% 0%, 8% 9%, 12% 1%, 88% 2%, 92% 10%, 96% 0%, 100% 8%, 100% 92%, 96% 100%, 92% 90%, 88% 99%, 12% 98%, 8% 91%, 4% 100%, 0% 93%)",
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.5)",
        filter: "drop-shadow(2px 3px 2px rgba(40,36,28,0.16))",
      }}
    />
  );
};

export const Printout: React.FC<{ f: number; at: number; tapes: [number, number]; x: number; y: number; rot: number }> = ({ f, at, tapes, x, y, rot }) => {
  if (f < at) return null;
  const p = EASE.out(clamp01((f - at) / 13));
  const settle = clamp01((f - at - 9) / 10);
  const lift = (1 - p) * 0.8 + (1 - settle) * 0.2;
  const dx = (1 - p) * 900;
  const dy = (1 - p) * 1500;
  const r = rot + (1 - p) * 9;
  const sc = 1 + lift * 0.05;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + dy, width: 0, height: 0 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translate(-50%, -50%) rotate(${r}deg) scale(${sc})`,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: 26,
            borderRadius: 5,
            background: "linear-gradient(150deg, #FDFDFB 0%, #F7F7F3 60%, #F1F1EC 100%)",
            boxShadow: `${8 + lift * 40}px ${12 + lift * 60}px ${20 + lift * 60}px rgba(28,30,38,${0.2 - lift * 0.06}), 2px 3px 4px rgba(28,30,38,0.2)`,
          }}
        >
          <div
            style={{
              width: 1560,
              boxSizing: "border-box",
              background: "#FFFFFF",
              border: "3px solid #E3E5EA",
              borderRadius: 24,
              padding: "24px 36px 10px",
              fontFamily: FONT.ui,
              filter: "saturate(0.9) contrast(0.97)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 22, borderBottom: "3px solid #EDEFF2" }}>
              <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 92 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
                {AUTH.map((a) => (
                  <div key={a} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 66, fontWeight: 650, color: "#1A1C22", letterSpacing: "-0.01em" }}>
                    <Check size={60} />
                    {a}
                  </div>
                ))}
              </div>
            </div>
            {DOMAINS.map((d, i) => (
              <div key={d} style={{ display: "flex", alignItems: "center", height: 108, borderBottom: i < DOMAINS.length - 1 ? "2px solid #F0F1F4" : "none" }}>
                <div style={{ width: 590, fontSize: 68, fontWeight: 600, color: "#15171C", letterSpacing: "-0.015em" }}>{d}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#DDF2E5", color: "#16713F", fontSize: 66, fontWeight: 650, padding: "4px 28px", borderRadius: 999 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 11, background: GREEN }} />
                  Healthy
                </div>
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 18, fontSize: 66, fontWeight: 550, color: "#2E3139" }}>
                  <div style={{ width: 92, height: 52, borderRadius: 26, background: GREEN, position: "relative" }}>
                    <div style={{ position: "absolute", right: 5, top: 5, width: 42, height: 42, borderRadius: 21, background: "#fff" }} />
                  </div>
                  Warm-up on
                </div>
              </div>
            ))}
          </div>
          <Tape f={f} at={tapes[0]} left={-196} top={70} rot={10} />
          <Tape f={f} at={tapes[1]} left={1556} top={46} rot={-10} />
        </div>
      </div>
    </div>
  );
};

import { AbsoluteFill, random } from "remotion";
import { C, SANS, SERIF } from "../../lib/brand";
import { CUTOUT, SHADOW, halftone, jit, step } from "../craft";

export const PINK = "#E8337A";
export const SKY = "#7FB2D9";
export const TANGERINE = "#F2622E";
export const RED = "#D8283C";
export const INK = "#151515";

export const Suit: React.FC<{ w?: number; cloth?: [string, string] }> = ({ w = 640, cloth = ["#2A2A2E", "#4A4A50"] }) => (
  <svg width={w} height={w * 0.78} viewBox="0 0 640 500" style={{ display: "block", overflow: "visible" }}>
    <defs>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r="1.5" fill="rgba(0,0,0,0.35)" />
      </pattern>
      <linearGradient id="cloth" x1="0" x2="1">
        <stop offset="0" stopColor={cloth[0]} />
        <stop offset="0.5" stopColor={cloth[1]} />
        <stop offset="1" stopColor={cloth[0]} />
      </linearGradient>
    </defs>
    <clipPath id="jacket">
      <path d="M30 500 L48 250 Q60 186 150 168 L270 112 L370 112 L490 168 Q580 186 592 250 L610 500 Z" />
    </clipPath>
    <path d="M30 500 L48 250 Q60 186 150 168 L270 112 L370 112 L490 168 Q580 186 592 250 L610 500 Z" fill="url(#cloth)" />
    <path d="M270 110 L320 300 L370 110 Z" fill="#F1F1EE" />
    <path d="M305 130 L320 118 L335 130 L328 150 L346 290 L320 330 L294 290 L312 150 Z" fill="#1C1C20" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${300 + i * 2} ${170 + i * 30} L${340 - i * 2} ${158 + i * 30}`} stroke="#8A8A90" strokeWidth={5} />
    ))}
    <path d="M270 110 L230 160 L300 330 Z" fill="#3C3C42" />
    <path d="M370 110 L410 160 L340 330 Z" fill="#3C3C42" />
    <circle cx="320" cy="380" r="9" fill="#151517" />
    <circle cx="320" cy="440" r="9" fill="#151517" />
    <path d="M150 300 L230 290 L232 300 L152 310 Z" fill="#1E1E22" />
    <path d="M420 292 L470 280 L478 300 L428 306 Z" fill="#F1F1EE" />
    <path d="M150 260 L150 500 M490 260 L490 500" stroke="rgba(0,0,0,0.35)" strokeWidth={6} />
  </svg>
);

export const TV: React.FC<{ w: number; children: React.ReactNode; glitch?: number }> = ({ w, children, glitch = 0 }) => {
  const h = w * 0.72;
  return (
    <div style={{ position: "relative", width: w, height: h, filter: CUTOUT }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.07, background: "linear-gradient(160deg, #E9E4DA, #B9B2A6)", boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.12)" }} />
      <div style={{ position: "absolute", left: w * 0.06, top: h * 0.09, width: w * 0.66, height: h * 0.8, borderRadius: w * 0.06, background: "#111", padding: w * 0.025 }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.05, overflow: "hidden", transform: `translateX(${glitch * 10}px)` }}>
          {children}
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 5px)" }} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.28), transparent 55%)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", right: w * 0.05, top: h * 0.12, width: w * 0.18, display: "flex", flexDirection: "column", gap: h * 0.05, alignItems: "center" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: "100%", height: h * 0.025, background: "#6E675E", borderRadius: 4 }} />
        ))}
        {[0, 1].map((i) => (
          <div key={i} style={{ width: w * 0.1, height: w * 0.1, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #5A5550, #1E1C1A)", border: "4px solid #8E877C" }} />
        ))}
      </div>
    </div>
  );
};

export const Pattern: React.FC<{ word: string; f: number; size?: number; color?: string; outline?: string }> = ({ word, f, size = 64, color = "#F7F3EA", outline = RED }) => (
  <AbsoluteFill style={{ background: SKY, overflow: "hidden" }}>
    {Array.from({ length: 30 }).map((_, row) => (
      <div
        key={row}
        style={{
          whiteSpace: "nowrap",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.12,
          color,
          WebkitTextStroke: `${size * 0.04}px ${outline}`,
          paintOrder: "stroke fill",
          textShadow: `${size * 0.06}px ${size * 0.06}px 0 ${outline}`,
          transform: `translateX(${(row % 2 ? -1 : 1) * (step(f, 2) * 2.2) - 300}px)`,
        }}
      >
        {Array.from({ length: 10 }).map(() => `${word} `).join("")}
      </div>
    ))}
  </AbsoluteFill>
);

export const Crowd: React.FC<{ f: number }> = ({ f }) => {
  const rows = 11;
  return (
    <AbsoluteFill style={{ background: "#1A1A1A", overflow: "hidden" }}>
      {Array.from({ length: rows }).map((_, r) => {
        const scale = 0.55 + r * 0.09;
        const y = 120 + r * r * 13 + r * 60 - step(f, 2) * 0.4;
        const n = Math.ceil(1180 / (150 * scale)) + 1;
        return (
          <div key={r} style={{ position: "absolute", left: -60 + (r % 2) * 50 * scale, top: y, display: "flex", gap: 14 * scale }}>
            {Array.from({ length: n }).map((__, i) => {
              const tone = 70 + Math.floor(random(`p${r}-${i}`) * 70);
              return (
                <svg key={i} width={140 * scale} height={190 * scale} viewBox="0 0 140 190">
                  <path d="M10 190 Q10 120 70 112 Q130 120 130 190 Z" fill={`rgb(${tone - 30},${tone - 30},${tone - 28})`} />
                  <path d="M58 116 L70 150 L82 116 Z" fill="#EDEDED" />
                  <ellipse cx="70" cy="70" rx="38" ry="46" fill={`rgb(${tone + 70},${tone + 66},${tone + 62})`} />
                  <path d="M32 58 Q70 20 108 58 Q100 30 70 26 Q40 30 32 58 Z" fill={`rgb(${tone - 40},${tone - 40},${tone - 40})`} />
                  <rect x="36" y="60" width="30" height="18" rx="5" fill="#FAFAFA" />
                  <rect x="74" y="60" width="30" height="18" rx="5" fill="#FAFAFA" />
                  <rect x="64" y="66" width="12" height="4" fill="#FAFAFA" />
                </svg>
              );
            })}
          </div>
        );
      })}
      <AbsoluteFill style={{ ...halftone("rgba(0,0,0,0.25)", 6) }} />
    </AbsoluteFill>
  );
};

export const Megaphone: React.FC<{ f: number; x?: number; y?: number; scale?: number }> = ({ f, x = 40, y = 1500, scale = 1 }) => {
  const sf = step(f, 2);
  const shout = Math.sin(sf * 0.9) * 0.5 + 0.5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 520, height: 360, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 300, height: 300, borderRadius: "50%", background: RED }} />
      <svg width={520} height={360} viewBox="0 0 520 360" style={{ position: "absolute", inset: 0, filter: CUTOUT, overflow: "visible" }}>
        <path d="M60 150 L250 70 L250 290 L60 210 Z" fill="#D9D6CF" />
        <path d="M60 150 L250 70 L250 110 L60 170 Z" fill="#F2F0EA" />
        <rect x={20} y={140} width={50} height={80} rx={10} fill="#3A3A3A" />
        <rect x={110} y={200} width={34} height={90} rx={8} fill="#3A3A3A" />
        <ellipse cx={250} cy={180} rx={24} ry={110} fill="#1E1E1E" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${300 + i * 40} ${180 - 60 - i * 20} Q${330 + i * 40} 180 ${300 + i * 40} ${180 + 60 + i * 20}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.4 + shout * 0.6} />
        ))}
      </svg>
    </div>
  );
};

export type StackWord = { at: number; word: string; color?: string };

export const WordStackPhone: React.FC<{ f: number; words: StackWord[]; rows?: number; enter?: number; seed?: string }> = ({ f, words, rows = 11, enter = 1, seed = "ph" }) => {
  const cur = [...words].reverse().find((w) => f >= w.at);
  const sf = step(f, 2);
  return (
    <div style={{ position: "absolute", left: 540 - 300, top: 330, width: 600, height: 1220, borderRadius: 86, background: "#111", padding: 22, transform: `translateY(${(1 - enter) * 1400}px) rotate(${jit(sf, seed, 0.5)}deg)`, filter: CUTOUT }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 66, overflow: "hidden", background: "#E9E5DC" }}>
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(40,40,40,0.18) 0 3px, transparent 3px 14px)", opacity: 0.8 }} />
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(90deg, transparent 49%, rgba(40,40,40,0.25) 49% 50%, transparent 50%)" }} />
        {cur && (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 8, paddingTop: 30 }}>
            {Array.from({ length: rows }).map((_, i) => (
              <div key={`${cur.word}-${i}`} style={{ fontFamily: SANS, fontWeight: 900, fontSize: cur.word.length > 8 ? 74 : 88, lineHeight: 1, color: cur.color ?? INK, letterSpacing: "-0.02em", opacity: f - cur.at - i * 0.8 >= 0 ? 1 : 0, background: "rgba(233,229,220,0.85)", padding: "0 10px" }}>
                {cur.word}
              </div>
            ))}
          </AbsoluteFill>
        )}
        <div style={{ position: "absolute", left: "50%", top: 14, width: 170, height: 40, marginLeft: -85, borderRadius: 20, background: "#111" }} />
      </div>
    </div>
  );
};

export const RansomWord: React.FC<{ text: string; f: number; size?: number; colors?: [string, string][]; seed?: string }> = ({ text, f, size = 112, colors = [[C.brandBlue, "#F7F3EA"], ["#F7F3EA", C.brandBlue], [INK, "#F7F3EA"]], seed = "L" }) => {
  const sf = step(f, 2);
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
      {text.split("").map((ch, i) =>
        ch === " " ? (
          <div key={i} style={{ width: size * 0.27 }} />
        ) : (
          <div key={i} style={{ background: colors[i % colors.length]![0], color: colors[i % colors.length]![1], fontFamily: i % 2 ? SERIF : SANS, fontStyle: i % 2 ? "italic" : "normal", fontWeight: 900, fontSize: size, lineHeight: 1, padding: `${size * 0.09}px ${size * 0.11}px ${size * 0.12}px`, transform: `rotate(${(random(`${seed}${i}`) - 0.5) * 12 + jit(sf, `${seed}${i}`, 1.2)}deg) translateY(${(random(`${seed}y${i}`) - 0.5) * 24}px)`, filter: SHADOW }}>
            {ch}
          </div>
        ),
      )}
    </div>
  );
};

export const TVText: React.FC<{ w: number; text: string; bg: string; color?: string }> = ({ w, text, bg, color = "#fff" }) => {
  const inner = w * 0.6;
  const size = Math.min(w * 0.5, (inner / Math.max(1, text.length)) * 1.55);
  return (
    <AbsoluteFill style={{ background: bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, textShadow: [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `${x! * size * 0.025}px ${y! * size * 0.025}px 0 #151515`).concat(`${size * 0.05}px ${size * 0.05}px 0 #151515`).join(", "), lineHeight: 1, letterSpacing: "-0.02em" }}>{text}</div>
    </AbsoluteFill>
  );
};

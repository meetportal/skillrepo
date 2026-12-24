import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const N = {
  red: "#D3121F",
  redDeep: "#8E0A14",
  maroon: "#3B070C",
  night: "#0B0F22",
  navy: "#12204A",
  gold: "#F4B62E",
  goldDeep: "#B97A0C",
  cream: "#FFF4DA",
  white: "#FFFFFF",
  ink: "#16070A",
  green: "#17A35E",
  greenDeep: "#0B6B3C",
  grey: "#6B6470",
};

export const WIN = { x: 40, y: 268, w: 1000, h: 794 };

export const Envelope: React.FC<{ w: number; color?: string; line?: string; style?: React.CSSProperties }> = ({ w, color = N.cream, line = N.ink, style }) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 100 68" style={style}>
    <rect x={3} y={3} width={94} height={62} rx={7} fill={color} stroke={line} strokeWidth={5} />
    <path d="M6 8 L50 40 L94 8" fill="none" stroke={line} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const Emblem: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={47} fill={N.gold} />
    <circle cx={50} cy={50} r={39} fill={N.red} />
    <rect x={24} y={33} width={52} height={36} rx={5} fill={N.cream} />
    <path d="M26 36 L50 54 L74 36" fill="none" stroke={N.red} strokeWidth={5} strokeLinejoin="round" />
    <path d="M14 50 A36 36 0 0 1 50 14" fill="none" stroke={N.cream} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
  </svg>
);

export const TopBand: React.FC<{ f: number; logoAt?: number }> = ({ f, logoAt }) => {
  const live = Math.floor(f / 18) % 2 === 0;
  const logo = logoAt === undefined ? 0 : tween(f, logoAt, logoAt + 14);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 262, overflow: "hidden", background: `linear-gradient(180deg, ${N.redDeep} 0%, ${N.red} 70%, ${N.redDeep} 100%)` }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(115deg, rgba(255,255,255,0.07) 0 26px, rgba(0,0,0,0) 26px 70px)`, backgroundPosition: `${(f * 1.2) % 140}px 0` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 12, background: N.gold }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, height: 4, background: N.ink, opacity: 0.4 }} />
      <div style={{ position: "absolute", left: 50, top: 108, display: "flex", alignItems: "center", gap: 18 }}>
        <Emblem size={104} />
        <div style={{ lineHeight: 0.92 }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 60, color: N.white, letterSpacing: "-0.03em" }}>DAAK</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 40, color: N.gold, letterSpacing: "0.12em" }}>SAMACHAR</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 50, top: 128, display: "flex", alignItems: "center", gap: 14, background: N.ink, borderRadius: 10, padding: "10px 22px", opacity: 1 - logo }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: live ? "#FF3B3B" : "#5A1015", boxShadow: live ? "0 0 16px #FF3B3B" : "none" }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 46, color: N.white, letterSpacing: "0.04em" }}>LIVE</div>
      </div>
      {logoAt !== undefined && <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", right: 50, top: 140, width: 230, opacity: logo, transform: `translateY(${(1 - logo) * 10}px)` }} />}
    </div>
  );
};

export type WallMode = "live" | "spam" | "calm" | "reply";
export type WallChange = { at: number; mode: WallMode };

const modeAt = (f: number, changes: WallChange[], delay: number) => {
  let m: WallMode = changes[0]!.mode;
  let at = -999;
  for (const c of changes) if (f >= c.at + delay) {
    m = c.mode;
    at = c.at + delay;
  }
  return { m, at };
};

const MonitorFace: React.FC<{ mode: WallMode; f: number; seed: number }> = ({ mode, f, seed }) => {
  if (mode === "spam")
    return (
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${N.red}, ${N.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <svg width={46} height={38} viewBox="0 0 46 38">
          <path d="M2 6 Q2 2 6 2 L17 2 L21 7 L40 7 Q44 7 44 11 L44 33 Q44 36 40 36 L6 36 Q2 36 2 32 Z" fill={N.cream} />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 48, color: N.white, letterSpacing: "-0.02em" }}>SPAM</div>
      </div>
    );
  if (mode === "reply")
    return (
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${N.green}, ${N.greenDeep})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <Envelope w={56} color={N.white} line={N.greenDeep} />
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 44, color: N.white, letterSpacing: "-0.02em" }}>REPLY</div>
      </div>
    );
  if (mode === "calm")
    return (
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${N.navy}, ${N.night})` }}>
        <div style={{ position: "absolute", left: 18, top: 22, width: 120, height: 14, borderRadius: 7, background: N.gold, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 18, top: 50, width: 180, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.35)" }} />
        <Envelope w={64} color={N.cream} line={N.navy} style={{ position: "absolute", right: 18, bottom: 16 }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${((f * 0.6 + seed * 37) % 100)}%`, background: N.gold }} />
      </div>
    );
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${N.redDeep}, ${N.maroon})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Emblem size={74} />
      <div style={{ position: "absolute", left: 0, right: 0, top: `${(f * 2.4 + seed * 23) % 120 - 10}%`, height: 6, background: "rgba(244,182,46,0.45)" }} />
    </div>
  );
};

export const ScreenWall: React.FC<{ f: number; changes: WallChange[]; top?: number; bg?: string }> = ({ f, changes, top = 200, bg = N.ink }) => {
  const cw = 262;
  const ch = 168;
  const cols = 5;
  const rows = Math.ceil((1920 - top) / ch) + 1;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = -120 + c * cw + (r % 2) * 0;
        const y = top + r * ch;
        const delay = r * 2 + c * 1 + Math.floor(random(`wd${i}`) * 3);
        const { m, at } = modeAt(f, changes, delay);
        const flip = f - at < 6 ? Math.abs(Math.cos(((f - at) / 6) * Math.PI)) : 1;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw - 12, height: ch - 12, borderRadius: 8, background: "#050203", padding: 7, boxShadow: "6px 9px 16px rgba(0,0,0,0.5)" }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 4, overflow: "hidden", transform: `scaleY(${flip})` }}>
              <MonitorFace mode={m} f={f} seed={i} />
              <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 38%)" }} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Rays: React.FC<{ f: number; a: string; b: string; speed?: number }> = ({ f, a, b, speed = 0.15 }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 75%)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -600, top: -800, width: 2200, height: 2200, background: `repeating-conic-gradient(from ${f * speed}deg at 50% 50%, rgba(255,255,255,0.07) 0deg 7deg, rgba(255,255,255,0) 7deg 18deg)` }} />
  </div>
);

export const Window: React.FC<{ f: number; children: React.ReactNode; tone?: "red" | "navy" | "green"; push?: number }> = ({ f, children, tone = "red", push = 1 }) => {
  const [a, b] = tone === "red" ? ["#9C111C", N.maroon] : tone === "green" ? ["#14824C", "#062A18"] : ["#1F3570", N.night];
  return (
    <div style={{ position: "absolute", left: WIN.x - 8, top: WIN.y - 8, width: WIN.w + 16, height: WIN.h + 16, borderRadius: 14, background: `linear-gradient(135deg, ${N.gold}, ${N.goldDeep} 60%, ${N.gold})`, boxShadow: "10px 16px 36px rgba(0,0,0,0.55)" }}>
      <div style={{ position: "absolute", left: 8, top: 8, width: WIN.w, height: WIN.h, borderRadius: 8, overflow: "hidden" }}>
        <Rays f={f} a={a} b={b} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 45%" }}>{children}</div>
      </div>
    </div>
  );
};

export const Slab: React.FC<{ f: number; at: number; faces: [string, string, string, string]; land?: number; w?: number; h?: number; size?: number; color?: string; text?: string; edge?: string; from?: number }> = ({
  f,
  at,
  faces,
  land = 0,
  w = 920,
  h = 210,
  size = 168,
  color = N.red,
  text = N.white,
  edge = N.gold,
  from = -2.25,
}) => {
  const p = settle(f, at);
  const turns = from + (land - from) * Math.min(1.04, p);
  const angle = turns * 90;
  return (
    <div style={{ width: w, height: h, perspective: 1600 }}>
      <div style={{ position: "relative", width: w, height: h, transformStyle: "preserve-3d", transform: `translateZ(${-h / 2}px) rotateX(${angle}deg)` }}>
        {faces.map((t, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              transform: `rotateX(${-k * 90}deg) translateZ(${h / 2}px)`,
              background: k % 2 === 0 ? `linear-gradient(180deg, ${color} 0%, ${color} 62%, rgba(0,0,0,0.25) 100%), ${color}` : `linear-gradient(180deg, ${edge}, ${N.goldDeep})`,
              border: `6px solid ${k % 2 === 0 ? edge : color}`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT.display,
              fontWeight: 760,
              fontSize: k % 2 === 0 ? size : size * 0.78,
              letterSpacing: "-0.035em",
              color: k % 2 === 0 ? text : N.ink,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            {t}
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: `${((f * 14 + k * 300) % 1600) - 300}px`, background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)", transform: "skewX(-18deg)" }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export type SuperWord = { text: string; at: number };

export const Super: React.FC<{ f: number; tag: string; tagColor?: string; words?: SuperWord[]; text?: string; at: number; y?: number }> = ({ f, tag, tagColor = N.gold, words, text, at, y = 1076 }) => {
  const p = settle(f, at);
  const tagIn = snap(f, at);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 218 }}>
      <div style={{ position: "absolute", left: 40, top: 0, height: 66, padding: "0 26px", background: tagColor, borderRadius: "10px 10px 0 0", display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 44, letterSpacing: "0.02em", color: N.ink, transform: `scaleX(${Math.min(1, tagIn)})`, transformOrigin: "0 50%", boxShadow: "6px 8px 16px rgba(0,0,0,0.35)" }}>
        {tag}
      </div>
      <div style={{ position: "absolute", left: 40, top: 66, width: 1000, height: 150, background: N.white, borderRadius: "0 10px 10px 10px", overflow: "hidden", boxShadow: "8px 12px 24px rgba(0,0,0,0.45)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: N.red }} />
        <div style={{ position: "absolute", left: 46, right: 30, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 62, lineHeight: 1.06, letterSpacing: "-0.03em", color: N.ink, transform: `translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 1.5) }}>
          <div>
            {text}
            {words?.map((w, k) => (
              <span key={k} style={{ opacity: f >= w.at - 2 ? 1 : 0, color: /spam/i.test(w.text) ? N.red : N.ink }}>
                {w.text}
                {k < words.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Ticker: React.FC<{ f: number; label: string; items: string[]; y?: number; color?: string; speed?: number; changeAt?: number }> = ({ f, label, items, y = 1306, color = N.redDeep, speed = 5, changeAt = 0 }) => {
  const line = items.join("   \u2022   ") + "   \u2022   ";
  const k = Math.max(0, f - changeAt);
  const offset = (k * speed) % (line.length * 26);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 86, background: color, borderTop: `4px solid ${N.gold}`, borderBottom: `4px solid ${N.gold}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 270 - offset, top: 0, height: 78, display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: FONT.display, fontWeight: 650, fontSize: 46, color: N.white, letterSpacing: "-0.01em" }}>
        {line}
        {line}
        {line}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 250, height: 78, background: N.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 40, color: N.ink, letterSpacing: "0.02em", boxShadow: "8px 0 14px rgba(0,0,0,0.35)" }}>{label}</div>
    </div>
  );
};

export const Stinger: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 18 }) => {
  const k = f - at;
  if (k < 0 || k > len) return null;
  const p = EASE.inOut(k / len);
  const bands = [N.gold, N.red, N.cream, N.redDeep, N.gold];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {bands.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: -1400 + p * 3600 - i * 160, top: -400, width: 420, height: 2800, background: c, transform: "rotate(18deg)", boxShadow: "0 0 40px rgba(0,0,0,0.4)" }} />
      ))}
    </AbsoluteFill>
  );
};

export const Stamp: React.FC<{ f: number; at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ f, at, text, color = N.red, x, y, rot = -8, size = 120 }) => {
  if (f < at) return null;
  const p = snap(f, at);
  const s = 1.8 - 0.8 * Math.min(1, p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, (f - at) / 3), padding: `${size * 0.08}px ${size * 0.3}px ${size * 0.12}px`, border: `${size * 0.07}px solid ${N.white}`, outline: `${size * 0.05}px solid ${color}`, background: color, borderRadius: size * 0.12, fontFamily: FONT.display, fontWeight: 780, fontSize: size, letterSpacing: "-0.03em", color: N.white, whiteSpace: "nowrap", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
      {text}
    </div>
  );
};

export const MailScreen: React.FC<{ f: number; flipAt: number; item: string; w: number; h: number; to?: "spam" | "reply" }> = ({ f, flipAt, item, w, h, to = "spam" }) => {
  const k = f - flipAt;
  const flipped = k >= 4;
  const sx = k >= 0 && k < 8 ? Math.abs(Math.cos((k / 8) * Math.PI)) : 1;
  const head = flipped ? (to === "spam" ? N.red : N.green) : N.navy;
  const body = flipped ? (to === "spam" ? "#FCE1DE" : "#DDF5E7") : N.cream;
  return (
    <div style={{ width: w, height: h, borderRadius: 10, background: "#050203", padding: 8, boxShadow: "8px 12px 22px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 5, overflow: "hidden", background: body, transform: `scaleX(${sx})` }}>
        <div style={{ height: 70, background: head, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, color: N.white }}>
          {flipped && to === "spam" ? (
            <svg width={44} height={36} viewBox="0 0 46 38">
              <path d="M2 6 Q2 2 6 2 L17 2 L21 7 L40 7 Q44 7 44 11 L44 33 Q44 36 40 36 L6 36 Q2 36 2 32 Z" fill={N.cream} />
            </svg>
          ) : (
            <Envelope w={50} color={N.cream} line={head} />
          )}
          {flipped ? (to === "spam" ? "Spam" : "Inbox") : "Inbox"}
        </div>
        <div style={{ padding: "18px 22px", display: "flex", alignItems: "center", gap: 18 }}>
          <Envelope w={78} color={N.white} line={flipped && to === "spam" ? N.red : N.ink} />
          <div>
            <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: N.ink, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{item}</div>
            <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 40, color: flipped && to === "spam" ? N.red : N.grey, letterSpacing: "-0.01em" }}>willowrig.co</div>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 40%)" }} />
      </div>
    </div>
  );
};

export const Bin: React.FC<{ kind: "spam" | "inbox"; hot: number; w?: number }> = ({ kind, hot, w = 250 }) => {
  const c = kind === "spam" ? N.red : N.green;
  return (
    <div style={{ position: "relative", width: w, height: w * 0.62, transform: `scale(${1 + hot * 0.08})` }}>
      <svg width={w} height={w * 0.62} viewBox="0 0 250 155" style={{ position: "absolute", inset: 0 }}>
        <path d="M6 22 Q6 8 20 8 L86 8 L104 28 L230 28 Q244 28 244 42 L244 138 Q244 150 230 150 L20 150 Q6 150 6 138 Z" fill={c} stroke={N.white} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.17, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: w * 0.24, color: N.white, letterSpacing: "-0.02em" }}>{kind === "spam" ? "SPAM" : "INBOX"}</div>
    </div>
  );
};

export const FeedRow: React.FC<{ f: number; at: number; tag: string; item: string; sub: string; kind: "spam" | "inbox"; travel?: number; repeat?: number; every?: number; tagColor?: string; enterAt?: number; children?: React.ReactNode }> = ({
  f,
  at,
  tag,
  item,
  sub,
  kind,
  travel = 22,
  repeat = 1,
  every = 40,
  tagColor = N.gold,
  enterAt,
  children,
}) => {
  const enter = settle(f, enterAt ?? at - 8);
  const lands = Array.from({ length: repeat }, (_, i) => at + i * every + travel);
  const hot = lands.reduce((m, l) => Math.max(m, f >= l && f < l + 10 ? 1 - (f - l) / 10 : 0), 0);
  const c = kind === "spam" ? N.red : N.green;
  return (
    <div style={{ position: "relative", width: 1000, height: 250, opacity: Math.min(1, enter * 1.4), transform: `translateX(${(1 - enter) * -80}px)` }}>
      <div style={{ position: "absolute", left: 22, top: 18, right: 22, bottom: 10, borderRadius: 14, background: "rgba(10,4,6,0.55)", border: `3px solid ${f >= lands[0]! ? c : "rgba(244,182,46,0.6)"}` }} />
      <div style={{ position: "absolute", left: 44, top: 0, padding: "4px 18px 8px", background: tagColor, borderRadius: 8, fontFamily: FONT.display, fontWeight: 760, fontSize: 40, color: N.ink, letterSpacing: "-0.01em" }}>{tag}</div>
      <div style={{ position: "absolute", right: 48, top: 54 }}>
        <Bin kind={kind} hot={hot} w={250} />
      </div>
      {Array.from({ length: repeat }, (_, i) => {
        const s = at + i * every;
        const p = tween(f, s, s + travel, kind === "spam" ? EASE.in : EASE.inOut);
        const from = i === 0 && enterAt !== undefined ? enterAt : s - 10;
        if (f < from || f > s + travel + 2) return null;
        const x = 60 + p * 520;
        const sc = 1 - p * 0.55;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 74, transform: `scale(${sc}) rotate(${kind === "spam" ? p * 14 : 0}deg)`, transformOrigin: "100% 50%", opacity: Math.min(1, (f - from) / 6) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, background: N.white, borderRadius: 14, padding: "16px 24px", boxShadow: "8px 12px 20px rgba(0,0,0,0.4)" }}>
              <Envelope w={86} color={N.cream} line={N.ink} />
              <div>
                <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 48, color: N.ink, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{item}</div>
                <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 40, color: N.grey }}>{sub}</div>
              </div>
            </div>
          </div>
        );
      })}
      {f > lands[lands.length - 1]! && kind === "spam" && (
        <div style={{ position: "absolute", left: 60, top: 92, fontFamily: FONT.ui, fontWeight: 750, fontSize: 52, color: N.cream, letterSpacing: "-0.02em", opacity: tween(f, lands[0]! + 2, lands[0]! + 10) }}>
          {item} <span style={{ color: "#FF6B6B" }}>gaya</span>
          <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 40, color: "rgba(255,244,218,0.75)" }}>{sub}</div>
        </div>
      )}
      {children}
    </div>
  );
};

export const DayDots: React.FC<{ f: number; at: number; count?: number; every?: number; label?: string }> = ({ f, at, count = 5, every = 5, label = "Roz thoda" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: N.gold, marginRight: 6 }}>{label}</div>
    {Array.from({ length: count }, (_, i) => {
      const p = Math.min(1, snap(f, at + i * every));
      return <div key={i} style={{ width: 34, height: 34, borderRadius: 17, border: `4px solid ${N.gold}`, background: p > 0.5 ? N.gold : "transparent", transform: `scale(${0.8 + 0.2 * p})` }} />;
    })}
  </div>
);

export const Gauge: React.FC<{ f: number; value: number; label: string; size?: number }> = ({ f, value, label, size = 380 }) => {
  const a = -120 + value * 240 + (value > 0.9 ? Math.sin(f * 1.7) * 3 : 0);
  return (
    <div style={{ position: "relative", width: size, height: size * 0.78 }}>
      <svg width={size} height={size * 0.78} viewBox="-100 -100 200 156">
        <path d="M -86 50 A 100 100 0 1 1 86 50" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={22} transform="scale(0.85)" />
        <path d="M -86 50 A 100 100 0 0 1 -60 -62" fill="none" stroke={N.green} strokeWidth={22} transform="scale(0.85)" />
        <path d="M -60 -62 A 100 100 0 0 1 40 -78" fill="none" stroke={N.gold} strokeWidth={22} transform="scale(0.85)" />
        <path d="M 40 -78 A 100 100 0 0 1 86 50" fill="none" stroke={N.red} strokeWidth={22} transform="scale(0.85)" />
        <g transform={`rotate(${a})`}>
          <path d="M -6 0 L 0 -78 L 6 0 Z" fill={N.white} />
        </g>
        <circle r={14} fill={N.white} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -6, textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 44, color: N.cream, letterSpacing: "0.02em" }}>{label}</div>
    </div>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; name: string; role: string; subject: string; body: string; to: string; w?: number }> = ({ f, at, name, role, subject, body, to, w = 920 }) => {
  const p = settle(f, at);
  if (f < at - 1) return null;
  const initials = name
    .split(" ")
    .map((s) => s[0])
    .join("");
  return (
    <div style={{ width: w, background: N.white, borderRadius: 22, padding: "30px 36px 34px", transform: `translateY(${(1 - p) * 120}px) scale(${0.94 + 0.06 * p})`, opacity: Math.min(1, p * 2), boxShadow: "12px 20px 40px rgba(0,0,0,0.5)", borderTop: `14px solid ${N.green}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: N.navy, color: N.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 42 }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 52, color: N.ink, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 40, color: N.grey }}>{role}</div>
        </div>
        <div style={{ background: N.green, color: N.white, borderRadius: 12, padding: "8px 20px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40 }}>Inbox</div>
      </div>
      <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: N.grey, letterSpacing: "-0.01em" }}>{subject}</div>
      <div style={{ marginTop: 12, fontFamily: FONT.ui, fontWeight: 720, fontSize: 64, color: N.ink, letterSpacing: "-0.03em", lineHeight: 1.08 }}>{body}</div>
      <div style={{ marginTop: 20, fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: N.greenDeep }}>to {to}</div>
    </div>
  );
};

export const MailinfraPanel: React.FC<{ f: number; at: number; domains: string[]; every?: number; w?: number }> = ({ f, at, domains, every = 8, w = 920 }) => {
  const p = settle(f, at);
  return (
    <div style={{ width: w, background: N.white, borderRadius: 24, padding: "34px 40px 30px", transform: `translateY(${(1 - p) * 90}px)`, opacity: Math.min(1, p * 2), boxShadow: "12px 20px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: N.grey }}>Sending domains</div>
      </div>
      <div style={{ height: 3, background: "rgba(22,7,10,0.1)", margin: "24px 0 8px" }} />
      {domains.map((d, i) => {
        const r = Math.min(1, snap(f, at + 6 + i * every));
        const on = f >= at + 14 + i * every;
        return (
          <div key={d} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 0", borderBottom: i < domains.length - 1 ? "2px solid rgba(22,7,10,0.08)" : "none", opacity: r, transform: `translateX(${(1 - r) * 30}px)` }}>
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: N.ink, letterSpacing: "-0.02em" }}>{d}</div>
            <div style={{ background: N.green, color: N.white, borderRadius: 12, padding: "6px 18px", fontFamily: FONT.ui, fontWeight: 720, fontSize: 40 }}>Healthy</div>
            <div style={{ width: 92, height: 52, borderRadius: 26, background: on ? N.green : "#CFCAD2", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: on ? 46 : 6, width: 40, height: 40, borderRadius: 20, background: N.white, boxShadow: "1px 2px 4px rgba(0,0,0,0.3)" }} />
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: N.grey, flex: 1 }}>Warm-up on, daily limit set</div>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} style={{ width: 30, height: 30, borderRadius: 15, background: f >= at + 30 + i * 4 ? N.green : "#E3DEE6" }} />
        ))}
      </div>
    </div>
  );
};

export const shake = (f: number, hits: { at: number; amp: number }[]) => {
  let x = 0;
  let y = 0;
  hits.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 18) return;
    const a = amp * Math.exp(-k / 4);
    x += a * Math.sin(k * 2.3 + 0.6);
    y += a * Math.cos(k * 2.9);
  });
  return `translate(${x}px, ${y}px)`;
};

export const Flash: React.FC<{ f: number; at: number; color?: string; len?: number; max?: number }> = ({ f, at, color = N.white, len = 6, max = 0.6 }) => {
  if (f < at || f >= at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: max * (1 - (f - at) / len), pointerEvents: "none" }} />;
};

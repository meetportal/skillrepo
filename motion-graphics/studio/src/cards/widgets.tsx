import { interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS } from "../lib/brand";
import { Badge } from "../lib/chip";
import { DrawIcon, type IconName } from "../lib/icons";
import { BOUNCY, EASE_IN_OUT, EASE_OUT, SMOOTH, ramp, spr } from "../lib/motion";

const label = (size = 46, color: string = C.text, weight = 600): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontSize: size,
  color,
  whiteSpace: "nowrap",
});

export const Tile: React.FC<{
  at: number;
  icon: IconName;
  text: string;
  tone?: string;
  width?: number | string;
  sub?: string;
  children?: React.ReactNode;
}> = ({ at, icon, text, tone = C.muted, width = "100%", sub, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  return (
    <div
      style={{
        width,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "24px 28px",
        borderRadius: 24,
        background: C.navyTile,
        border: `2px solid ${C.border}`,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: 20,
          background: `${tone}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <DrawIcon name={icon} at={at + 2} size={46} color={tone} stroke={2.2} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <div style={label(46)}>{text}</div>
        {sub ? <div style={label(36, C.muted, 500)}>{sub}</div> : null}
      </div>
      {children}
    </div>
  );
};

export const FlyingMail: React.FC<{ from: number; count: number; every: number; targetY: number }> = ({ from, count, every, targetY }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const start = from + i * every;
        const p = ramp(frame, start, start + 14, EASE_IN_OUT);
        if (frame < start || p >= 1) return null;
        const side = i % 2 === 0 ? -1 : 1;
        const x = interpolate(p, [0, 1], [side * 520, 0]);
        const y = interpolate(p, [0, 1], [-260 - (i % 3) * 40, targetY]) - Math.sin(p * Math.PI) * 120;
        return (
          <div
            key={start}
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              transform: `translate(${x - 40}px, ${y}px) rotate(${(1 - p) * side * -25}deg) scale(${1 - p * 0.4})`,
              opacity: interpolate(p, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
            }}
          >
            <DrawIcon name="mail" at={start - 20} size={80} color={C.accent} stroke={2} pop={false} />
          </div>
        );
      })}
    </>
  );
};

export const RiskBar: React.FC<{ at: number; fullAt: number; title: string; low: string; high: string }> = ({ at, fullAt, title, low, high }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  const fill = ramp(frame, at + 4, fullAt, EASE_OUT);
  const color = interpolateColors(fill, [0, 0.5, 1], [C.success, C.warning, C.danger]);
  const shake = frame > fullAt && frame < fullAt + 10 ? Math.sin(frame * 2.4) * 6 * (1 - (frame - fullAt) / 10) : 0;
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px) translateX(${shake}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div style={label(46)}>{title}</div>
        <div style={label(44, color, 700)}>{fill > 0.66 ? high : low}</div>
      </div>
      <div style={{ height: 34, borderRadius: 17, background: C.navyTile, border: `2px solid ${C.border}`, overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.max(4, fill * 100)}%`,
            height: "100%",
            borderRadius: 17,
            background: `linear-gradient(90deg, ${C.success}, ${color})`,
            boxShadow: `0 0 24px ${color}88`,
          }}
        />
      </div>
    </div>
  );
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
  const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
  return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`;
};

export const Gauge: React.FC<{ at: number; dropAt: number; good: string; bad: string }> = ({ at, dropAt, good, bad }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = spr(frame, fps, at, SMOOTH);
  const rise = ramp(frame, at + 4, at + 22, EASE_OUT);
  const drop = spr(frame, fps, dropAt, { damping: 18, stiffness: 70, mass: 1 });
  const value = 0.86 - drop * 0.74 + (1 - rise) * 0.02;
  const angle = Math.PI + value * Math.PI;
  const color = interpolateColors(value, [0.12, 0.5, 0.8], [C.danger, C.warning, C.success]);
  const segments = [
    { from: 0, to: 0.33, color: C.danger },
    { from: 0.34, to: 0.66, color: C.warning },
    { from: 0.67, to: 1, color: C.success },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: appear, transform: `scale(${0.9 + 0.1 * appear})` }}>
      <svg width={620} height={340} viewBox="0 0 620 340">
        {segments.map((s) => (
          <path
            key={s.from}
            d={arc(310, 310, 260, Math.PI + s.from * Math.PI, Math.PI + s.to * Math.PI)}
            stroke={s.color}
            strokeOpacity={0.9}
            strokeWidth={38}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <line
          x1={310}
          y1={310}
          x2={310 + 205 * Math.cos(angle)}
          y2={310 + 205 * Math.sin(angle)}
          stroke={C.text}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <circle cx={310} cy={310} r={26} fill={C.text} />
        <circle cx={310} cy={310} r={11} fill={color} />
      </svg>
      <div style={{ ...label(64, drop > 0.85 ? C.danger : C.success, 800), marginTop: 10 }}>{drop > 0.85 ? bad : good}</div>
    </div>
  );
};

export const ReplyList: React.FC<{ at: number; vanishAt: number; names: string[] }> = ({ at, vanishAt, names }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {names.map((name, i) => {
        const p = spr(frame, fps, at + i * 3, SMOOTH);
        const gone = ramp(frame, vanishAt + i * 4, vanishAt + i * 4 + 10, EASE_OUT);
        return (
          <div
            key={name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "20px 26px",
              borderRadius: 22,
              background: C.navyTile,
              border: `2px solid ${C.border}`,
              opacity: p * (1 - gone * 0.35),
              transform: `translateX(${(1 - p) * 60}px)`,
              filter: gone > 0 && gone < 1 ? `blur(${gone * (1 - gone) * 10}px)` : undefined,
            }}
          >
            <DrawIcon name="reply" at={at + i * 3} size={46} color={gone > 0.5 ? C.danger : C.success} stroke={2.2} />
            <div style={label(44)}>{name}</div>
            <div style={{ flex: 1 }} />
            <div style={label(36, interpolateColors(gone, [0, 1], [C.success, C.danger]), 600)}>{gone > 0.5 ? "No reply" : "Replied"}</div>
          </div>
        );
      })}
    </div>
  );
};

export const ProgressRow: React.FC<{ at: number; text: string; icon: IconName; fillFrom: number; fillTo: number; done: string }> = ({
  at,
  text,
  icon,
  fillFrom,
  fillTo,
  done,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  const fill = ramp(frame, fillFrom, fillTo, EASE_OUT);
  const color = interpolateColors(fill, [0, 1], [C.accent, C.success]);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
        padding: "22px 26px",
        borderRadius: 22,
        background: C.navyTile,
        border: `2px solid ${C.border}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16 }}>
        <DrawIcon name={icon} at={at + 2} size={46} color={C.muted} stroke={2.2} />
        <div style={label(44)}>{text}</div>
        <div style={{ flex: 1 }} />
        <div style={{ position: "relative", width: 190, height: 44, textAlign: "right" }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            <div style={{ ...label(36, C.accent, 600), position: "absolute", right: 0, transform: `translateY(${-ramp(frame, fillTo - 12, fillTo - 6) * 110}%)` }}>Warming</div>
            <div style={{ ...label(36, C.success, 600), position: "absolute", right: 0, transform: `translateY(${(1 - ramp(frame, fillTo - 10, fillTo - 4)) * 110}%)` }}>{done}</div>
          </div>
        </div>
      </div>
      <div style={{ height: 16, borderRadius: 8, background: C.navyPanel, overflow: "hidden" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 8, background: color, boxShadow: `0 0 16px ${color}` }} />
      </div>
    </div>
  );
};

export const CheckRow: React.FC<{ at: number; okAt: number; text: string; sub: string }> = ({ at, okAt, text, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  const ok = spr(frame, fps, okAt, SMOOTH);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateX(${(1 - p) * -50}px)`,
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "16px 26px",
        borderRadius: 22,
        background: interpolateColors(ok, [0, 1], [C.navyTile, C.successFill]),
        border: `2px solid ${interpolateColors(ok, [0, 1], [C.border, C.success])}`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={label(54, C.text, 800)}>{text}</div>
        <div style={label(36, C.muted, 500)}>{sub}</div>
      </div>
      <div style={{ flex: 1 }} />
      {frame >= okAt ? <Badge verdict="good" at={okAt} size={76} /> : <div style={{ ...label(36, C.warning, 600) }}>Not set</div>}
    </div>
  );
};

export const LimitRow: React.FC<{ at: number; text: string; level: number }> = ({ at, text, level }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  const fill = ramp(frame, at + 4, at + 22, EASE_OUT) * level;
  const cap = 0.72;
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, display: "flex", alignItems: "center", gap: 22 }}>
      <DrawIcon name="inbox" at={at + 2} size={52} color={C.muted} stroke={2.2} />
      <div style={{ ...label(44), width: 268 }}>{text}</div>
      <div style={{ position: "relative", flex: 1, height: 30, borderRadius: 15, background: C.navyTile, border: `2px solid ${C.border}` }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 15, background: C.success, boxShadow: `0 0 16px ${C.success}88` }} />
        <div style={{ position: "absolute", left: `${cap * 100}%`, top: -12, bottom: -12, width: 5, borderRadius: 3, background: C.text, opacity: 0.85 }} />
      </div>
    </div>
  );
};

export const SplitDomains: React.FC<{ at: number; names: string[] }> = ({ at, names }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
      {names.map((name, i) => {
        const p = spr(frame, fps, at + i * 3, BOUNCY);
        const offset = (i - (names.length - 1) / 2) * (1 - ramp(frame, at + i * 3, at + i * 3 + 14, EASE_OUT)) * -270;
        return (
          <div
            key={name}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              transform: `translateX(${offset}px) scale(${0.7 + 0.3 * p})`,
              opacity: Math.min(1, p * 2),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              padding: "28px 10px",
              borderRadius: 24,
              background: C.navyTile,
              border: `2px solid ${C.border}`,
            }}
          >
            <DrawIcon name="globe" at={at + i * 3 + 2} size={70} color={C.accent} stroke={2} />
            <div style={label(44, C.text, 700)}>{name}</div>
          </div>
        );
      })}
    </div>
  );
};

export const LineChart: React.FC<{ at: number; drawTo: number; width?: number }> = ({ at, drawTo, width = 836 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, drawTo, EASE_OUT);
  const pts = [0.08, 0.14, 0.22, 0.3, 0.42, 0.5, 0.63, 0.74, 0.86, 0.95];
  const w = width - 28;
  const h = 280;
  const d = pts.map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * w} ${h - v * h}`).join(" ");
  const area = `${d} L ${w} ${h} L 0 ${h} Z`;
  const tip = Math.min(pts.length - 1, p * (pts.length - 1));
  const i0 = Math.floor(tip);
  const frac = tip - i0;
  const v = (pts[i0] ?? 0) + ((pts[Math.min(i0 + 1, pts.length - 1)] ?? 0) - (pts[i0] ?? 0)) * frac;
  return (
    <svg width={w + 28} height={h + 20} viewBox={`-14 -10 ${w + 28} ${h + 20}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="lc-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={C.success} stopOpacity={0.35} />
          <stop offset="100%" stopColor={C.success} stopOpacity={0} />
        </linearGradient>
        <clipPath id="lc-clip">
          <rect x={0} y={-20} width={p * w} height={h + 40} />
        </clipPath>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke={C.border} strokeWidth={2} strokeDasharray="8 10" />
      ))}
      <g clipPath="url(#lc-clip)">
        <path d={area} fill="url(#lc-fill)" />
        <path d={d} stroke={C.success} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {p > 0 ? <circle cx={(tip / (pts.length - 1)) * w} cy={h - v * h} r={14} fill={C.text} stroke={C.success} strokeWidth={6} /> : null}
    </svg>
  );
};

const SUBJECTS = ["Quick question", "Intro call?", "Following up", "Worth a chat?", "Last try"];

export const Stack: React.FC<{ at: number; every: number; count: number }> = ({ at, every, count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "relative", height: 348, width: "100%" }}>
      {Array.from({ length: count }, (_, i) => {
        const start = at + i * every;
        const p = spr(frame, fps, start, SMOOTH);
        if (frame < start) return null;
        const heat = i / Math.max(1, count - 1);
        const tone = interpolateColors(heat, [0, 0.5, 1], [C.border, C.warning, C.danger]);
        const w = 640 - i * 14;
        return (
          <div
            key={start}
            style={{
              position: "absolute",
              left: "50%",
              bottom: i * 88,
              width: w,
              height: 78,
              marginLeft: -w / 2,
              borderRadius: 18,
              background: C.navyTile,
              border: `2px solid ${tone}`,
              opacity: Math.min(1, p * 1.5),
              transform: `translateY(${(1 - p) * -60}px) rotate(${(i % 2 ? 1 : -1) * 0.5 * p}deg)`,
              display: "flex",
              alignItems: "center",
              gap: 18,
              paddingLeft: 24,
              boxShadow: "0 10px 22px rgba(0,0,0,0.4)",
            }}
          >
            <DrawIcon name="mail" at={start - 20} size={44} color={tone} stroke={2.2} pop={false} />
            <div style={label(44, C.text, 600)}>{SUBJECTS[i % SUBJECTS.length]}</div>
          </div>
        );
      })}
    </div>
  );
};

export const fadeIn = (frame: number, at: number) => ramp(frame, at, at + 10, EASE_OUT);

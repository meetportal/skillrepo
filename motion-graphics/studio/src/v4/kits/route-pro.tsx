import { Img, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const HUD = { ink: "#10131F", inkRaised: "#1B2033", red: "#E0261C", green: "#0B8A52", amber: "#F2A23A", white: "#FFFFFF", blue: "#2870BC", paper: "#FBFAF7", text: "#15171C", soft: "#5B606E", line: "#E6E7EC" };

const lift = "0 26px 60px rgba(3,6,18,0.5), 0 4px 10px rgba(3,6,18,0.35)";

export type IconName = "warn" | "envelope" | "speed" | "pause" | "flag" | "blocked" | "spin" | "turn" | "slow" | "hold" | "home" | "check";

const Glyph: React.FC<{ name: IconName; color: string; f: number }> = ({ name, color, f }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "warn":
      return (
        <g>
          <path d="M50 17 L86 80 L14 80 Z" {...s} />
          <path d="M50 42 L50 57" {...s} strokeWidth={8} />
          <circle cx={50} cy={69} r={4.6} fill={color} />
        </g>
      );
    case "envelope":
      return (
        <g {...s}>
          <rect x={14} y={24} width={72} height={52} rx={8} />
          <path d="M17 30 L50 55 L83 30" />
        </g>
      );
    case "speed":
      return (
        <g {...s}>
          <path d="M18 72 A38 38 0 1 1 82 72" />
          <path d={`M50 58 L${72 + Math.sin(f * 1.7) * 1.5} 38`} />
        </g>
      );
    case "pause":
      return (
        <g fill={color}>
          {[26, 50, 74].map((x) => (
            <circle key={x} cx={x} cy={50 - Math.max(0, Math.sin(f * 0.22 - x * 0.04)) * 9} r={9} />
          ))}
        </g>
      );
    case "flag":
      return (
        <g {...s}>
          <path d="M27 86 L27 16" />
          <path d="M27 20 L76 20 L64 37 L76 54 L27 54" fill={color} />
        </g>
      );
    case "blocked":
      return (
        <g {...s}>
          <circle cx={50} cy={50} r={34} />
          <path d="M31 50 L69 50" strokeWidth={12} />
        </g>
      );
    case "spin":
      return (
        <g transform={`rotate(${f * 14} 50 50)`} {...s}>
          <path d="M50 18 A32 32 0 1 1 20 39" />
          <path d="M50 4 L64 18 L50 32" fill={color} strokeWidth={4} />
        </g>
      );
    case "turn":
      return (
        <g {...s} strokeWidth={10}>
          <path d="M28 86 L28 56 Q28 38 46 38 L78 38" />
          <path d="M62 18 L82 38 L62 58" />
        </g>
      );
    case "slow":
      return (
        <g {...s}>
          <path d="M18 72 A38 38 0 1 1 82 72" />
          <path d="M50 58 L28 48" />
        </g>
      );
    case "hold":
      return (
        <g {...s} strokeWidth={10}>
          <path d="M34 26 L34 74" />
          <path d="M66 26 L66 74" />
        </g>
      );
    case "home":
      return (
        <g {...s}>
          <path d="M14 50 L50 18 L86 50" />
          <path d="M25 44 L25 82 L75 82 L75 44" />
        </g>
      );
    default:
      return <path d="M20 53 L42 74 L82 28" {...s} strokeWidth={11} />;
  }
};

export type Tone = "red" | "ink" | "green";
export type BannerState = { at: number; tone: Tone; label: string; text: string; icon: IconName; size?: number };

const toneColor = (t: Tone) => (t === "red" ? HUD.red : t === "green" ? HUD.green : HUD.ink);

export const Banner: React.FC<{ f: number; states: BannerState[]; inAt: number; outAt: number; y?: number; still?: boolean }> = ({ f, states, inAt, outAt, y = 270 }) => {
  if (f < inAt || f >= outAt) return null;
  const k = states.reduce((m, s, i) => (f >= s.at ? i : m), 0);
  const cur = states[k]!;
  const age = f - cur.at;
  const first = k === 0;
  const enter = inAt <= 0 ? 1 : settle(f, inAt - 1);
  const leave = tween(f, outAt - 8, outAt, EASE.in);
  const punch = first ? 0 : Math.max(0, 1 - age / 7) * (cur.tone === "red" ? 0.035 : 0.018);
  const rise = first && inAt <= 0 ? 1 : EASE.out(Math.min(1, Math.max(0, (age + 2) / 9)));
  const buzz = cur.tone === "red" && !first && age < 9 ? Math.sin(age * 2.4) * (9 - age) * 0.9 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: y,
        width: 960,
        height: 302,
        boxSizing: "border-box",
        borderRadius: 52,
        background: toneColor(cur.tone),
        boxShadow: `${lift}, inset 0 2px 0 rgba(255,255,255,0.16)`,
        padding: "34px 48px 0",
        overflow: "hidden",
        transform: `translate(${buzz}px, ${(1 - enter) * -420 - leave * 620}px) scale(${1 + punch})`,
        color: HUD.white,
      }}
    >
      <div style={{ position: "absolute", right: 40, top: 34 }}>
        <svg width={98} height={98} viewBox="0 0 100 100" style={{ transform: `scale(${first ? 1 : 0.7 + 0.3 * rise})`, display: "block" }}>
          <Glyph name={cur.icon} color={HUD.white} f={f} />
        </svg>
      </div>
      <div style={{ height: 74, overflow: "hidden" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 520, fontSize: 60, lineHeight: "74px", letterSpacing: "-0.03em", transform: `translateY(${(1 - rise) * 76}px)`, whiteSpace: "nowrap", opacity: 0.92 }}>{cur.label}</div>
      </div>
      <div style={{ height: 172, overflow: "hidden", marginTop: 2 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: cur.size ?? 138, lineHeight: "160px", letterSpacing: "-0.05em", transform: `translateY(${(1 - rise) * 170}px)`, whiteSpace: "nowrap", marginLeft: -5 }}>{cur.text}</div>
      </div>
    </div>
  );
};

const polar = (cx: number, cy: number, r: number, v: number): [number, number] => {
  const a = Math.PI * (1.06 - v * 1.12);
  return [cx + Math.cos(a) * r, cy - Math.sin(a) * r];
};
const arcPath = (cx: number, cy: number, r: number, a: number, b: number) => {
  const [x0, y0] = polar(cx, cy, r, a);
  const [x1, y1] = polar(cx, cy, r, b);
  return `M${x0} ${y0} A${r} ${r} 0 ${(b - a) * 1.12 > 1 ? 1 : 0} 1 ${x1} ${y1}`;
};
const ZONES: { from: number; to: number; color: string }[] = [
  { from: 0, to: 0.34, color: "#1FD187" },
  { from: 0.355, to: 0.645, color: HUD.amber },
  { from: 0.66, to: 1, color: "#FF3B30" },
];

export const Halo: React.FC<{ f: number; at: number; value: number; cx?: number; cy?: number; r?: number; outAt?: number; bare?: boolean }> = ({ f, at, value, cx = 540, cy = 1040, r = 408, outAt = 1e9, bare = false }) => {
  if (f < at || f >= outAt) return null;
  const grow = tween(f, at, at + 10);
  const [nx, ny] = polar(cx, cy, r - 58, value);
  const [mx, my] = polar(cx, cy, r + 46, value);
  const label = (v: number, text: string, anchor: "start" | "middle" | "end", on: boolean) => {
    const [x, y] = polar(cx, cy, r, v);
    return (
      <text x={x + (anchor === "start" ? -34 : 34)} y={y + 84} textAnchor={anchor} fontFamily={FONT.display} fontWeight={680} fontSize={62} letterSpacing="-0.03em" fill={on ? "#fff" : "rgba(255,255,255,0.62)"} stroke={HUD.ink} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 12px 26px rgba(3,6,18,0.45))" }}>
      <path d={arcPath(cx, cy, r - 20, 0, Math.max(0.01, grow))} fill="none" stroke={HUD.ink} strokeWidth={128} strokeLinecap="round" />
      {ZONES.map((z) => {
        const end = Math.min(z.to, Math.max(z.from + 0.001, grow));
        const on = value >= z.from - 0.01 && value < z.to + 0.005;
        return grow > z.from ? <path key={z.from} d={arcPath(cx, cy, r, z.from, end)} fill="none" stroke={z.color} strokeWidth={on ? 56 : 40} opacity={on ? 1 : 0.38} /> : null;
      })}
      {Array.from({ length: 29 }, (_, i) => {
        const v = i / 28;
        const [x0, y0] = polar(cx, cy, r - 42, v);
        const [x1, y1] = polar(cx, cy, r - (i % 7 === 0 ? 72 : 60), v);
        return v <= grow ? <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeWidth={i % 7 === 0 ? 7 : 4} strokeLinecap="round" opacity={0.75} /> : null;
      })}
      <line x1={nx} y1={ny} x2={mx} y2={my} stroke={HUD.ink} strokeWidth={40} strokeLinecap="round" />
      <line x1={nx} y1={ny} x2={mx} y2={my} stroke="#fff" strokeWidth={22} strokeLinecap="round" />
      {label(0, "Safe", "start", value < 0.35)}
      {bare ? null : label(1, "Too fast", "end", value > 0.65)}
    </svg>
  );
};

export const RoadLabel: React.FC<{ f: number; at: number; x: number; y: number; text: string }> = ({ f, at, x, y, text }) => {
  if (f < at) return null;
  const p = snap(f, at);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(-50%) scale(${0.6 + 0.4 * p})`, transformOrigin: "0% 60%", opacity: Math.min(1, p * 2) }}>
      <div style={{ background: HUD.green, color: "#fff", fontFamily: FONT.display, fontWeight: 660, fontSize: 64, letterSpacing: "-0.035em", lineHeight: "108px", height: 108, padding: "0 36px", borderRadius: 28, whiteSpace: "nowrap", boxShadow: `${lift}, inset 0 0 0 5px rgba(255,255,255,0.9)` }}>{text}</div>
    </div>
  );
};

const Tick: React.FC<{ size: number; color?: string }> = ({ size, color = "#12814A" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none", display: "block" }}>
    <circle cx={12} cy={12} r={12} fill={color} />
    <path d="M6.6 12.4 L10.3 16 L17.6 8.4" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const Row: React.FC<{ f: number; i: number; warmAt: number; healthyAt: number; last: boolean }> = ({ f, i, warmAt, healthyAt, last }) => {
  const warm = tween(f, warmAt + i * 4, healthyAt + i * 5, (x) => x);
  const ok = f >= healthyAt + i * 5;
  const pop = ok ? snap(f, healthyAt + i * 5) : 0;
  return (
    <div style={{ height: 146, borderBottom: last ? "none" : `3px solid ${HUD.line}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ width: 520 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 640, fontSize: 56, letterSpacing: "-0.03em", color: HUD.text, lineHeight: 1.1 }}>{DOMAINS[i]}</div>
        <div style={{ height: 16, width: 500, borderRadius: 8, background: "#E9EAEE", marginTop: 14, overflow: "hidden" }}>
          <div style={{ height: 16, width: `${Math.max(3, warm * 100)}%`, borderRadius: 8, background: ok ? "#17A864" : HUD.amber }} />
        </div>
      </div>
      <div
        style={{
          fontFamily: FONT.ui,
          fontWeight: 680,
          fontSize: 48,
          letterSpacing: "-0.025em",
          borderRadius: 999,
          height: 88,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: ok ? "0 30px 0 20px" : "0 30px",
          background: ok ? "#12814A" : "#FFE9CC",
          color: ok ? "#fff" : "#8A4B06",
          transform: `scale(${ok ? 0.86 + 0.14 * pop : 1})`,
        }}
      >
        {ok ? <Tick size={50} color="rgba(255,255,255,0.24)" /> : null}
        {ok ? "Healthy" : "Warming"}
      </div>
    </div>
  );
};

const Shell: React.FC<{ y: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, h, children, style }) => (
  <div style={{ position: "absolute", left: 60, top: y, width: 960, height: h, boxSizing: "border-box", borderRadius: 52, background: HUD.paper, boxShadow: `${lift}, inset 0 2px 0 #fff`, padding: "0 46px", overflow: "hidden", ...style }}>{children}</div>
);

const Logo: React.FC<{ h: number; style?: React.CSSProperties }> = ({ h, style }) => <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: h, display: "block", ...style }} />;

const Toggle: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const p = f < at ? 0 : snap(f, at);
  return (
    <div style={{ width: 116, height: 68, borderRadius: 34, background: f >= at ? "#17A864" : "#C9CCD6", position: "relative" }}>
      <div style={{ position: "absolute", top: 7, left: 7 + p * 48, width: 54, height: 54, borderRadius: 27, background: "#fff", boxShadow: "0 3px 7px rgba(0,0,0,0.25)" }} />
    </div>
  );
};

export const RoutePanel: React.FC<{ f: number; at: number; warmAt: number; healthyAt: number; outAt: number; y?: number }> = ({ f, at, warmAt, healthyAt, outAt, y = 270 }) => {
  if (f < at || f >= outAt) return null;
  const p = settle(f, at - 2);
  return (
    <Shell y={y} h={602} style={{ transform: `translateY(${(1 - p) * -760}px)` }}>
      <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `3px solid ${HUD.line}` }}>
        <Logo h={76} />
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: FONT.ui, fontWeight: 640, fontSize: 48, letterSpacing: "-0.025em", color: HUD.text }}>
          Warm-up
          <Toggle f={f} at={warmAt - 8} />
        </div>
      </div>
      {DOMAINS.map((d, i) => (
        <Row key={d} f={f} i={i} warmAt={warmAt} healthyAt={healthyAt} last={i === 2} />
      ))}
    </Shell>
  );
};

export type Reply = { name: string; text: string; color: string };

export const ReplyPin: React.FC<{ f: number; at: number; outAt: number; y: number; reply: Reply; i: number }> = ({ f, at, outAt, y, reply, i }) => {
  if (f < at || f >= outAt) return null;
  const p = snap(f, at);
  const out = tween(f, outAt - 8 + i, outAt, EASE.in);
  return (
    <div style={{ position: "absolute", left: 60, top: y, width: 960, height: 184, boxSizing: "border-box", borderRadius: 46, background: HUD.paper, boxShadow: lift, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", transform: `translateY(${(1 - p) * 90 + out * 160}px) scale(${0.72 + 0.28 * p})`, transformOrigin: "50% 100%", opacity: Math.min(1, p * 2.4) * (1 - out) }}>
      <div style={{ width: 112, height: 112, borderRadius: 56, background: reply.color, color: "#fff", fontFamily: FONT.display, fontWeight: 660, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{reply.name[0]}</div>
      <div style={{ whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 42, color: "#12814A", letterSpacing: "-0.02em", lineHeight: 1.15 }}>{reply.name} replied</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 660, fontSize: 68, color: HUD.text, letterSpacing: "-0.045em", lineHeight: 1.18 }}>{reply.text}</div>
      </div>
    </div>
  );
};

export type CtaTimes = { at: number; brand: number; start: number; url: number; offer: number; press: number };

export const ArrivalCard: React.FC<{ f: number; t: CtaTimes }> = ({ f, t }) => {
  if (f < t.at) return null;
  const p = settle(f, t.at - 2);
  const toCta = tween(f, t.start - 2, t.start + 12, EASE.out);
  const url = tween(f, t.url - 3, t.url + 9, EASE.out);
  const offer = tween(f, t.offer - 3, t.offer + 9, EASE.out);
  const h = 728 + toCta * (520 - 728) + url * 190 + offer * 150;
  const btn = snap(f, t.start);
  const press = f >= t.press && f < t.press + 10 ? Math.sin(((f - t.press) / 10) * Math.PI) : 0;
  const ring = tween(f, t.press + 2, t.press + 26);
  const nudge = f > t.offer + 20 ? Math.max(0, Math.sin((f - t.offer) * 0.21)) * 12 : 0;
  const cta = f >= t.start - 1;
  return (
    <Shell y={270} h={h} style={{ transform: `translateY(${(1 - p) * 1500}px)` }}>
      {cta ? (
        <div style={{ position: "absolute", left: 46, right: 46, top: 0 }}>
          <Logo h={96} style={{ position: "absolute", top: 46, left: 4 }} />
          <div style={{ position: "absolute", top: 188, left: 0, width: 868, height: 288, borderRadius: 48, background: HUD.blue, overflow: "hidden", boxShadow: `0 ${16 - press * 12}px ${34 - press * 22}px rgba(20,70,130,0.42), inset 0 3px 0 rgba(255,255,255,0.24)`, transform: `scale(${(0.86 + 0.14 * btn) * (1 - press * 0.03)})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px 0 40px", boxSizing: "border-box" }}>
            {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: 434 - 620 * ring, top: 144 - 620 * ring, width: 1240 * ring, height: 1240 * ring, borderRadius: "50%", background: `rgba(255,255,255,${0.26 * (1 - ring)})` }} /> : null}
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 158, letterSpacing: "-0.055em", color: "#fff", lineHeight: 1, whiteSpace: "nowrap", marginTop: -10 }}>Start free</div>
            <svg width={88} height={88} viewBox="0 0 100 100" style={{ transform: `translateX(${nudge}px)`, flex: "none" }}>
              <path d="M12 50 L86 50 M56 20 L87 50 L56 80" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ position: "absolute", top: 506, left: 0, height: 172, overflow: "hidden", width: 868 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 148, letterSpacing: "-0.055em", color: HUD.text, lineHeight: "164px", transform: `translateY(${(1 - url) * 172}px)`, whiteSpace: "nowrap" }}>mailinfra.co</div>
          </div>
          <div style={{ position: "absolute", top: 692, left: 4, height: 110, overflow: "hidden", width: 868 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, transform: `translateY(${(1 - offer) * 112}px)`, height: 104 }}>
              <Tick size={70} />
              <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 74, letterSpacing: "-0.045em", color: "#12663D", whiteSpace: "nowrap" }}>Only pay when it works</div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{ height: 284, borderBottom: `3px solid ${HUD.line}`, paddingTop: 38, boxSizing: "border-box" }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 540, fontSize: 62, letterSpacing: "-0.035em", color: HUD.soft, lineHeight: "70px" }}>Route by</div>
            <div style={{ height: 134, overflow: "hidden" }}>
              <Logo h={126} style={{ transform: `translateY(${(1 - tween(f, t.brand - 6, t.brand + 6)) * 140}px)` }} />
            </div>
          </div>
          {DOMAINS.map((d, i) => (
            <Row key={d} f={f} i={i} warmAt={-100} healthyAt={-50} last={i === 2} />
          ))}
        </>
      )}
    </Shell>
  );
};

export type TripState = { at: number; status: string; tone: Tone; p: number };

export const TripBar: React.FC<{ f: number; states: TripState[]; outAt: number }> = ({ f, states, outAt }) => {
  const k = states.reduce((m, s, i) => (f >= s.at ? i : m), 0);
  const cur = states[k]!;
  const prev = states[Math.max(0, k - 1)]!;
  const mv = tween(f, cur.at, cur.at + 24, EASE.inOut);
  const next = states[k + 1];
  const drift = next ? Math.max(0, (f - cur.at) / (next.at - cur.at)) * (next.p > cur.p ? (next.p - cur.p) * 0.4 : 0) : 0;
  const v = prev.p + (cur.p - prev.p) * mv + drift;
  const out = tween(f, outAt, outAt + 12, EASE.in);
  if (out >= 1) return null;
  const color = cur.tone === "red" ? "#FF4A3F" : cur.tone === "green" ? "#25CF86" : "#8FA6E8";
  return (
    <div style={{ position: "absolute", left: 60, top: 1560, width: 960, height: 236, boxSizing: "border-box", borderRadius: 52, background: HUD.ink, boxShadow: `${lift}, inset 0 2px 0 rgba(255,255,255,0.1)`, transform: `translateY(${out * 420}px)`, color: "#fff", padding: "34px 48px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONT.display, letterSpacing: "-0.035em" }}>
        <div style={{ fontSize: 60, fontWeight: 680 }}>To Inbox</div>
        <div style={{ fontSize: 50, fontWeight: 560, color }}>{cur.status}</div>
      </div>
      <div style={{ position: "relative", height: 14, borderRadius: 7, background: "#30374F", marginTop: 44 }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 14, borderRadius: 7, width: `${v * 100}%`, background: color }} />
        <svg width={76} height={56} viewBox="0 0 76 56" style={{ position: "absolute", left: v * 864 - 38, top: -21 }}>
          <rect x={3} y={3} width={70} height={50} rx={10} fill="#FBF6EC" stroke={HUD.ink} strokeWidth={6} />
          <path d="M8 10 L38 33 L68 10" fill="none" stroke={HUD.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

import type { ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, P, settle, Shadow, snap, tween, typeTimes } from "./premium";

export const M = {
  wall: "#EEE9DF",
  bar: "#F6F3EC",
  me: "#18181C",
  meText: "#F7F5F0",
  them: "#FFFFFF",
  text: P.ink,
  soft: "#6B6872",
  faint: "#A9A5AC",
  hair: "rgba(23,23,27,0.1)",
  kb: "#D8D2C6",
  key: "#FBFAF6",
  keyAlt: "#BDB5A7",
  tick: "#F0A35E",
  rec: "#D9483B",
  avatar: "#E9CDA9",
  bars: "#D3CDC2",
  brand: P.brand,
};

export const LAYOUT = {
  headerH: 262,
  composerUp: 1146,
  composerDown: 1748,
  composerH: 132,
  kbY: 1278,
  chatTop: 262,
  anchorUp: 1128,
  anchorDown: 1300,
  left: 30,
  right: 1050,
  maxW: 900,
};

const shade = (depth: number) => Shadow(depth * 0.7);

export const Wallpaper: React.FC = () => (
  <AbsoluteFill style={{ background: M.wall }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.55, mixBlendMode: "multiply" }}>
      <filter id="mfib">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="3" seed={11} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.22 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#mfib)" />
    </svg>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
      <filter id="mtooth">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={4} />
        <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.36  0 0 0 0 0.3  0 0 0 0.16 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#mtooth)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 18% 8%, rgba(255,252,244,0.55), rgba(255,252,244,0) 70%)" }} />
  </AbsoluteFill>
);

const Chevron: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width="40" height="64" viewBox="0 0 40 64" style={{ position: "absolute", left: x, top: y }}>
    <path d="M30 6 L8 32 L30 58" stroke={P.ink} strokeWidth="6.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StatusIcons: React.FC = () => (
  <svg width="200" height="44" viewBox="0 0 200 44" style={{ position: "absolute", right: 46, top: 52 }}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={i * 13} y={30 - i * 8} width="9" height={10 + i * 8} rx="2.5" fill={P.ink} />
    ))}
    <g transform="translate(78 6)" fill="none" stroke={P.ink} strokeWidth="5" strokeLinecap="round">
      <path d="M2 14 Q20 -2 38 14" />
      <path d="M9 22 Q20 12 31 22" />
      <circle cx="20" cy="30" r="3" fill={P.ink} stroke="none" />
    </g>
    <g transform="translate(130 8)">
      <rect x="0" y="0" width="56" height="28" rx="8" fill="none" stroke={P.ink} strokeOpacity="0.4" strokeWidth="3" />
      <rect x="4" y="4" width="40" height="20" rx="5" fill={P.ink} />
      <rect x="59" y="9" width="4" height="10" rx="2" fill={P.ink} opacity="0.4" />
    </g>
  </svg>
);

export const MicGlyph: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill={color} />
    <path d="M5 11.5a7 7 0 0 0 14 0" />
    <path d="M12 18.5v3" />
  </svg>
);

export const Header: React.FC<{ f: number; status: { at: number; text: string; rec?: boolean }[]; right?: ReactNode }> = ({ f, status, right }) => {
  const idx = status.reduce((m, s, i) => (f >= s.at ? i : m), 0);
  const cur = status[idx];
  const prev = idx > 0 ? status[idx - 1] : undefined;
  const p = cur && cur.at > 0 ? tween(f, cur.at, cur.at + 6) : 1;
  const pulse = 0.55 + 0.45 * Math.cos((f / 30) * Math.PI * 2 * 0.9);
  const line = (st: { text: string; rec?: boolean }, o: number, dy: number) => (
    <div style={{ position: "absolute", left: 220, top: 192, display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.ui, fontWeight: 480, fontSize: 36, color: st.rec ? M.rec : M.soft, opacity: o, transform: `translateY(${dy}px)` }}>
      {st.rec ? (
        <span style={{ display: "inline-flex", opacity: pulse }}>
          <MicGlyph size={34} color={M.rec} />
        </span>
      ) : null}
      {st.text}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: LAYOUT.headerH, background: M.bar, borderBottom: `2px solid ${M.hair}` }}>
      <div style={{ position: "absolute", left: 0, top: LAYOUT.headerH + 2, width: 1080, height: 34, background: `linear-gradient(${M.bar}cc, ${M.bar}00)` }} />
      <StatusIcons />
      <Chevron x={30} y={150} />
      <div style={{ position: "absolute", left: 92, top: 132, width: 100, height: 100, borderRadius: 50, background: M.avatar, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 620, fontSize: 46, color: "#5A3A1C", letterSpacing: "-0.01em" }}>
        K
      </div>
      <div style={{ position: "absolute", left: 220, top: 128, fontFamily: FONT.ui, fontWeight: 640, fontSize: 50, color: P.ink, letterSpacing: "-0.018em" }}>Kabir</div>
      {prev && p < 1 ? line(prev, 1 - p, -p * 6) : null}
      {cur ? line(cur, p, (1 - p) * 6) : null}
      {right}
    </div>
  );
};

export type Side = "me" | "them";

const Ticks: React.FC<{ read: boolean }> = ({ read }) => (
  <svg width="50" height="30" viewBox="0 0 44 26" style={{ marginLeft: 16, verticalAlign: "-2px", flexShrink: 0 }}>
    <path d="M2 14 L9 21 L24 4" stroke={read ? M.tick : "#8C8992"} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 19 L19 21 L34 4" stroke={read ? M.tick : "#8C8992"} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TEXT = { size: 52, lh: 68, padY: 24, padX: 36 };
export const textHeight = (lines: number) => lines * TEXT.lh + TEXT.padY * 2;

export const TextBubble: React.FC<{ side: Side; lines: string[]; tail?: boolean; joinTop?: boolean; ticks?: boolean; read?: boolean }> = ({ side, lines, tail = true, joinTop = false, ticks = side === "me", read = true }) => {
  const me = side === "me";
  const bg = me ? M.me : M.them;
  const r = 42;
  const near = 14;
  const radius = me ? `${r}px ${joinTop ? near : r}px ${tail ? near : near}px ${r}px` : `${joinTop ? near : r}px ${r}px ${r}px ${tail ? near : near}px`;
  return (
    <div style={{ position: "relative", display: "inline-block", background: bg, color: me ? M.meText : M.text, borderRadius: radius, padding: `${TEXT.padY}px ${TEXT.padX}px`, boxShadow: me ? shade(0.5) : shade(0.7), maxWidth: LAYOUT.maxW }}>
      {lines.map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: FONT.ui, fontWeight: 450, fontSize: TEXT.size, lineHeight: `${TEXT.lh}px`, letterSpacing: "-0.012em" }}>
          {l}
          {ticks && i === lines.length - 1 ? <Ticks read={read} /> : null}
        </div>
      ))}
    </div>
  );
};

export const DayDivider: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: M.soft, background: "rgba(255,253,248,0.85)", border: `2px solid ${M.hair}`, padding: "8px 28px", borderRadius: 30, letterSpacing: "0.005em" }}>{label}</div>
  </div>
);

export type TWord = { text: string; at: number };

export const NOTE = { w: 900, row: 112, lh: 70, lines: 2, padTop: 20, padBot: 22, gapRow: 14 };
export const noteHeight = () => NOTE.padTop + NOTE.row + NOTE.gapRow + 2 + 14 + NOTE.lh * NOTE.lines + NOTE.padBot;

const PlayGlyph: React.FC<{ playing: boolean }> = ({ playing }) =>
  playing ? (
    <svg width="38" height="38" viewBox="0 0 38 38">
      <rect x="7" y="5" width="8.5" height="28" rx="3" fill={M.meText} />
      <rect x="22.5" y="5" width="8.5" height="28" rx="3" fill={M.meText} />
    </svg>
  ) : (
    <svg width="40" height="40" viewBox="0 0 40 40">
      <path d="M11 5.5 L34 20 L11 34.5 Z" fill={M.meText} stroke={M.meText} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );

export const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 21 C5 16 2 12.5 2 8.6 C2 5.5 4.4 3.2 7.3 3.2 C9.3 3.2 11 4.3 12 6 C13 4.3 14.7 3.2 16.7 3.2 C19.6 3.2 22 5.5 22 8.6 C22 12.5 19 16 12 21 Z" fill={M.rec} />
  </svg>
);

export const VoiceNote: React.FC<{
  f: number;
  peaks: number[];
  playAt: number;
  endAt: number;
  rows: TWord[][];
  tail?: boolean;
  joinTop?: boolean;
  reactionAt?: number;
}> = ({ f, peaks, playAt, endAt, rows, tail = true, joinTop = false, reactionAt }) => {
  const prog = Math.max(0, Math.min(1, (f - playAt) / Math.max(1, endAt - playAt)));
  const playing = f >= playAt && f < endAt;
  const started = f >= playAt;
  const waveW = 640;
  const barGap = waveW / peaks.length;
  const barW = barGap * 0.56;
  const heard = rows.map((r) => r.filter((w) => f >= w.at - 2));
  const lastRow = heard.reduce((m, r, i) => (r.length ? i : m), -1);
  const firstShown = Math.max(0, lastRow - (NOTE.lines - 1));
  const enteredAt = lastRow >= 1 ? (rows[lastRow]?.[0]?.at ?? 0) - 2 : -999;
  const scrollP = tween(f, enteredAt, enteredAt + 7, EASE.inOut);
  const shiftRows = lastRow >= NOTE.lines ? firstShown - 1 + scrollP : 0;
  const react = reactionAt === undefined ? 0 : snap(f, reactionAt);
  const bg = M.them;
  const r = 42;
  return (
    <div style={{ position: "relative", width: NOTE.w, background: bg, borderRadius: `${joinTop ? 14 : r}px ${r}px ${r}px ${tail ? 14 : 14}px`, padding: `${NOTE.padTop}px 34px ${NOTE.padBot}px 26px`, boxShadow: shade(0.8) }}>
      <div style={{ display: "flex", alignItems: "center", height: NOTE.row, gap: 30 }}>
        <div style={{ width: 104, height: 104, borderRadius: 52, background: M.me, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${1 - 0.06 * Math.max(0, 1 - Math.abs(f - playAt + 1) / 3)})` }}>
          <PlayGlyph playing={playing} />
        </div>
        <div style={{ position: "relative", width: waveW, height: 92 }}>
          {peaks.map((v, i) => {
            const x = i * barGap;
            const h = Math.max(10, v * 84);
            const on = started && (i + 0.5) / peaks.length <= prog;
            return <div key={i} style={{ position: "absolute", left: x, top: 46 - h / 2, width: barW, height: h, borderRadius: barW, background: on ? M.me : M.bars }} />;
          })}
          {started ? (
            <div style={{ position: "absolute", left: prog * waveW - 13, top: 33, width: 26, height: 26, borderRadius: 13, background: M.tick, boxShadow: "0 2px 4px rgba(60,30,0,0.25)" }} />
          ) : null}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", opacity: 0.9 }}>
          <MicGlyph size={40} color={started ? M.tick : M.faint} />
        </div>
      </div>
      <div style={{ height: 2, background: M.hair, marginTop: NOTE.gapRow, marginBottom: 14 }} />
      <div style={{ position: "relative", height: NOTE.lh * NOTE.lines, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-shiftRows * NOTE.lh}px)` }}>
          {heard.map((row, i) => (
            <div key={i} style={{ height: NOTE.lh, whiteSpace: "nowrap", fontFamily: FONT.ui, fontWeight: 500, fontSize: 54, lineHeight: `${NOTE.lh}px`, letterSpacing: "-0.012em", color: P.ink, opacity: i < firstShown ? 0.3 + 0.7 * (1 - scrollP) : 1 }}>
              {row.map((w, k) => {
                const a = tween(f, w.at - 2, w.at + 3);
                return (
                  <span key={k} style={{ opacity: a, display: "inline-block", transform: `translateY(${(1 - a) * 8}px)` }}>
                    {w.text}
                    {k < row.length - 1 ? "\u00a0" : ""}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {reactionAt !== undefined && f >= reactionAt ? (
        <div style={{ position: "absolute", left: 44, bottom: -46, height: 76, padding: "0 22px", borderRadius: 38, background: M.them, border: `3px solid ${M.wall}`, display: "flex", alignItems: "center", boxShadow: shade(0.5), transform: `scale(${0.9 + 0.1 * react})`, transformOrigin: "30% 50%", opacity: Math.min(1, react * 2) }}>
          <Heart size={46} />
        </div>
      ) : null}
    </div>
  );
};

const MARK = "#E8702A";

const loop = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
  const pts: string[] = [];
  const n = 90;
  const start = -2.2 + seed * 0.4;
  const turns = 1.1;
  const e = 2 / 3.4;
  for (let k = 0; k <= n; k++) {
    const t = start + (k / n) * Math.PI * 2 * turns;
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const wob = 1 + 0.03 * Math.sin(3 * t + seed) + 0.015 * Math.sin(5 * t + seed * 2) + (k / n) * 0.06;
    const x = cx + Math.sign(c) * Math.abs(c) ** e * rx * wob;
    const y = cy + Math.sign(sn) * Math.abs(sn) ** e * ry * wob + c * ry * 0.04;
    pts.push(`${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};

const under = (x0: number, x1: number, y: number, seed: number) => {
  const pts: string[] = [];
  const n = 30;
  for (let k = 0; k <= n; k++) {
    const x = x0 + ((x1 - x0) * k) / n;
    const yy = y + Math.sin(k * 0.7 + seed) * 3 - (k / n) * 8;
    pts.push(`${k ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`);
  }
  return pts.join(" ") + ` M${(x0 + 30).toFixed(1)} ${(y + 16).toFixed(1)} L${(x1 - 60).toFixed(1)} ${(y + 10).toFixed(1)}`;
};

export type Mark = { at: number; kind: "domains" | "warmup" | "status" | "auth" };

const MARK_PATHS: Record<Mark["kind"], string> = {
  domains: loop(238, 396, 218, 148, 1),
  warmup: loop(534, 396, 70, 148, 2),
  status: loop(802, 396, 150, 148, 3),
  auth: under(36, 760, 650, 4),
};

const SHOT = { w: 1000, scale: 0.84 };
export const shotSize = (designH: number) => ({ w: Math.round(SHOT.w * SHOT.scale), h: Math.round(designH * SHOT.scale) });

const ScreenshotFrame: React.FC<{ designH: number; children: ReactNode; badge?: ReactNode }> = ({ designH, children, badge }) => {
  const { w, h } = shotSize(designH);
  return (
    <div style={{ position: "relative", width: w + 4, height: h + 4, borderRadius: 34, border: "2px solid rgba(23,23,27,0.16)", overflow: "hidden", boxShadow: shade(0.9), background: "#fff", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SHOT.w, height: designH, transform: `scale(${SHOT.scale})`, transformOrigin: "0 0" }}>{children}</div>
      {badge}
    </div>
  );
};

const Toggle: React.FC = () => (
  <div style={{ width: 96, height: 56, borderRadius: 28, background: M.brand, position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", right: 6, top: 6, width: 44, height: 44, borderRadius: 22, background: "#fff", boxShadow: "1px 2px 3px rgba(0,0,0,0.2)" }} />
  </div>
);

const HealthyPill: React.FC = () => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: P.inboxSoft, color: "#137247", borderRadius: 30, padding: "8px 24px 8px 20px", fontFamily: FONT.ui, fontWeight: 620, fontSize: 44 }}>
    <span style={{ width: 16, height: 16, borderRadius: 8, background: P.inbox }} />
    Healthy
  </div>
);

const Check: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 620, fontSize: 46, color: P.ink }}>
    <svg width="48" height="48" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={P.inbox} />
      <path d="M11.5 20.5 L17.5 26.5 L29 14" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {label}
  </div>
);

const SETUP_DH = 676;
export const SETUP_H = shotSize(SETUP_DH).h + 4;

export const SetupShot: React.FC<{ f: number; domains: string[]; at: number; marks: Mark[] }> = ({ f, domains, at, marks }) => {
  const load = tween(f, at, at + 10);
  return (
    <div style={{ opacity: 0.35 + 0.65 * load, filter: load < 1 ? `blur(${(1 - load) * 5}px)` : undefined }}>
      <ScreenshotFrame designH={SETUP_DH}>
        <div style={{ width: SHOT.w, height: SETUP_DH, background: "#FBFBFC", fontFamily: FONT.ui, color: P.ink, position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", height: 96, padding: "0 40px", background: "#fff", borderBottom: `2px solid ${M.hair}` }}>
            <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 290 }} />
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ fontWeight: 600, fontSize: 42, color: M.brand, background: "#EAF1FA", borderRadius: 26, padding: "6px 24px" }}>Domains</div>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: M.avatar, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 650, fontSize: 36, color: "#5A3A1C" }}>K</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", height: 88, padding: "0 40px", fontWeight: 700, fontSize: 54, letterSpacing: "-0.02em" }}>Sending domains</div>
          <div style={{ display: "flex", alignItems: "center", height: 62, padding: "0 40px", fontWeight: 520, fontSize: 44, color: M.faint, borderBottom: `2px solid ${M.hair}` }}>
            <div style={{ width: 420 }}>Domain</div>
            <div style={{ width: 220 }}>Warm-up</div>
            <div>Status</div>
          </div>
          {domains.map((d) => (
            <div key={d} style={{ display: "flex", alignItems: "center", height: 100, padding: "0 40px", borderBottom: `2px solid ${M.hair}`, background: "#fff" }}>
              <div style={{ width: 420, fontWeight: 560, fontSize: 46, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{d}</div>
              <div style={{ width: 220, paddingLeft: 26, boxSizing: "border-box" }}>
                <Toggle />
              </div>
              <HealthyPill />
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 48, height: 110, padding: "0 40px" }}>
            <Check label="SPF" />
            <Check label="DKIM" />
            <Check label="DMARC" />
          </div>
          <svg width={SHOT.w} height={SETUP_DH} style={{ position: "absolute", left: 0, top: 0 }}>
            {marks.map((m) => {
              const p = tween(f, m.at, m.at + (m.kind === "auth" ? 12 : 15), EASE.inOut);
              if (p <= 0) return null;
              return <path key={m.kind} d={MARK_PATHS[m.kind]} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={MARK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />;
            })}
          </svg>
        </div>
      </ScreenshotFrame>
    </div>
  );
};

const INBOX_DH = 452;
export const INBOX_H = shotSize(INBOX_DH).h + 4;

export const InboxShot: React.FC<{ read: boolean }> = ({ read }) => (
  <ScreenshotFrame
    designH={INBOX_DH}
    badge={
      <div style={{ position: "absolute", right: 16, bottom: 14, height: 40, padding: "0 12px", borderRadius: 20, background: "rgba(24,24,28,0.62)", display: "flex", alignItems: "center" }}>
        <Ticks read={read} />
      </div>
    }
  >
    <div style={{ width: SHOT.w, height: INBOX_DH, background: "#fff", fontFamily: FONT.ui, color: P.ink }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 54, padding: "0 44px", height: 104, borderBottom: `2px solid ${M.hair}` }}>
        <div style={{ fontWeight: 650, fontSize: 46, paddingBottom: 18, borderBottom: `6px solid ${P.ink}` }}>Primary</div>
        <div style={{ fontWeight: 500, fontSize: 46, color: M.faint, paddingBottom: 24 }}>Spam</div>
      </div>
      <div style={{ padding: "24px 44px", background: "#FFF7EC", borderBottom: `2px solid ${M.hair}`, position: "relative", height: 206, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: M.tick }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontWeight: 700, fontSize: 50 }}>Priya Nair</div>
          <div style={{ fontWeight: 650, fontSize: 44, color: "#B4641F" }}>now</div>
        </div>
        <div style={{ fontWeight: 620, fontSize: 46, marginTop: 6, whiteSpace: "nowrap" }}>Re: quick question about onboarding</div>
        <div style={{ fontWeight: 450, fontSize: 46, marginTop: 2, color: "#3C3A42" }}>Sure, let's talk Thursday?</div>
      </div>
      <div style={{ padding: "24px 44px", opacity: 0.55 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontWeight: 520, fontSize: 48 }}>Arjun Mehta</div>
          <div style={{ fontWeight: 500, fontSize: 44, color: M.soft }}>Tue</div>
        </div>
        <div style={{ fontWeight: 450, fontSize: 44, marginTop: 4 }}>Re: intro from Maya</div>
      </div>
    </div>
  </ScreenshotFrame>
);

export const LINK_H = 446;

export const LinkCard: React.FC = () => (
  <div style={{ position: "relative", width: LAYOUT.maxW, height: LINK_H, boxSizing: "border-box", background: M.them, borderRadius: "42px 42px 42px 14px", padding: 10, boxShadow: shade(1) }}>
    <div style={{ height: 244, borderRadius: 32, background: "#EEF3FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 72 }} />
    </div>
    <div style={{ padding: "26px 34px 0 34px", fontFamily: FONT.ui }}>
      <div style={{ fontWeight: 560, fontSize: 52, letterSpacing: "-0.02em", color: P.ink, lineHeight: "64px" }}>Start free. Pay once it works.</div>
      <div style={{ fontWeight: 520, fontSize: 46, color: M.brand, lineHeight: "58px", marginTop: 10, textDecoration: "underline", textDecorationThickness: 3, textUnderlineOffset: 8 }}>mailinfra.co</div>
    </div>
  </div>
);

export type Item = { id: string; at: number; until?: number; side: Side | "center"; h: number; render: (f: number) => ReactNode; rise?: number; dim?: [number, number] };

export const RecordingBubble: React.FC<{ f: number }> = ({ f }) => {
  const pulse = 0.5 + 0.5 * Math.cos((f / 30) * Math.PI * 2 * 0.9);
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 22, height: 100, padding: "0 36px 0 30px", background: M.them, borderRadius: "42px 42px 42px 14px", boxShadow: shade(0.7) }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: `rgba(217,72,59,${0.1 + 0.12 * pulse})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <MicGlyph size={34} color={M.rec} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, height: 56 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const v = 0.3 + 0.7 * Math.abs(Math.sin(f * 0.23 + i * 1.7) * Math.cos(f * 0.11 + i * 0.6));
          return <div key={i} style={{ width: 7, height: 12 + v * 40, borderRadius: 4, background: M.faint }} />;
        })}
      </div>
    </div>
  );
};

export const Chat: React.FC<{ f: number; items: Item[]; bottom: number; clip: number; cam?: { s: number; ox: number; oy: number } }> = ({ f, items, bottom, clip, cam = { s: 1, ox: 540, oy: 700 } }) => {
  const shown = items.filter((it) => f >= it.at && (it.until === undefined || f < it.until + 8));
  const gapAfter = (i: number) => {
    const a = shown[i];
    const b = shown[i + 1];
    if (!a || !b) return 0;
    if (a.side === "center" || b.side === "center") return 30;
    return a.side === b.side ? 10 : 26;
  };
  const grow = shown.map((it) => tween(f, it.at, it.at + 10, EASE.out) * (it.until === undefined ? 1 : 1 - tween(f, it.until, it.until + 8, EASE.inOut)));
  let y = bottom;
  const pos: number[] = [];
  for (let i = shown.length - 1; i >= 0; i--) {
    const it = shown[i]!;
    const g = grow[i]!;
    y -= it.h * g + gapAfter(i) * g;
    pos[i] = y;
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: clip, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px` }}>
      {shown.map((it, i) => {
        const top = pos[i]!;
        if (top + it.h < LAYOUT.chatTop - 40) return null;
        const p = settle(f, it.at);
        const o = tween(f, it.at, it.at + 5) * (it.until === undefined ? 1 : 1 - tween(f, it.until, it.until + 4)) * (it.dim ? 0.34 + 0.66 * tween(f, it.dim[0], it.dim[1], EASE.inOut) : 1);
        const rise = it.rise ?? (it.side === "me" ? 70 : 34);
        const origin = it.side === "me" ? "100% 100%" : it.side === "them" ? "0% 100%" : "50% 50%";
        return (
          <div
            key={it.id}
            style={{
              position: "absolute",
              top,
              left: 0,
              width: 1080,
              height: it.h,
              display: "flex",
              justifyContent: it.side === "me" ? "flex-end" : it.side === "them" ? "flex-start" : "center",
              alignItems: "flex-start",
              paddingLeft: LAYOUT.left + (it.side === "them" ? 12 : 0),
              paddingRight: 1080 - LAYOUT.right + (it.side === "me" ? 12 : 0),
              boxSizing: "border-box",
              opacity: o,
              transform: `translateY(${(1 - p) * rise}px) scale(${0.94 + 0.06 * p})`,
              transformOrigin: origin,
            }}
          >
            {it.render(f)}
          </div>
        );
      })}
      </div>
    </div>
  );
};

const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

export type Press = { at: number; ch: string };

export const pressesFor = (text: string, at: number, cps: number, seed: string): Press[] => {
  const times = typeTimes(text, at, cps, seed);
  return times.map((t, i) => ({ at: t, ch: text[i] ?? "" }));
};

const keyOf = (ch: string) => {
  if (ch === " ") return "space";
  if (/\p{Extended_Pictographic}/u.test(ch) || /[\uD800-\uDFFF]/u.test(ch)) return "emoji";
  if (/[a-z]/i.test(ch)) return ch.toLowerCase();
  return "sym";
};

export const Keyboard: React.FC<{ f: number; presses: Press[]; y?: number; suggestions?: string[]; caps?: [number, number][] }> = ({ f, presses, y = LAYOUT.kbY, suggestions = ["bhai", "haan", "thank"], caps = [] }) => {
  const lit = new Map<string, number>();
  let top = "";
  for (const p of presses) {
    if (f >= p.at && f < p.at + 4) {
      lit.set(keyOf(p.ch), f - p.at);
      top = keyOf(p.ch);
    }
  }
  const shiftOn = caps.some(([a, b]) => f >= a && f < b);
  const gap = 13;
  const kw = (1080 - 24 - 9 * gap) / 10;
  const kh = 104;
  const rowY = (r: number) => 96 + r * (kh + 22);
  const Key: React.FC<{ id: string; x: number; r: number; w?: number; alt?: boolean; children: ReactNode }> = ({ id, x, r, w = kw, alt, children }) => {
    const l = lit.get(id);
    const on = l !== undefined;
    return (
      <div style={{ position: "absolute", left: x, top: rowY(r), width: w, height: kh, borderRadius: 16, background: on ? (alt ? "#A79E8F" : "#E2DCD1") : alt ? M.keyAlt : M.key, boxShadow: "0 3px 0 rgba(70,60,45,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 420, fontSize: 50, color: P.ink }}>
        {children}
        {on && !alt && id.length === 1 && id === top ? (
          <div style={{ position: "absolute", left: -10, top: -kh - 24, width: w + 20, height: kh + 30, borderRadius: 20, background: M.key, boxShadow: "0 6px 14px rgba(40,30,20,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, fontWeight: 450 }}>
            {shiftOn ? id.toUpperCase() : id}
          </div>
        ) : null}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920 - LAYOUT.kbY + 40, background: M.kb }}>
      <div style={{ position: "absolute", left: 540 - 140, top: 1920 - LAYOUT.kbY - 30, width: 280, height: 10, borderRadius: 5, background: P.ink, opacity: 0.85 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 84, display: "flex", alignItems: "center" }}>
        {suggestions.map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: "center", fontFamily: FONT.ui, fontWeight: 440, fontSize: 40, color: "#3D3A40", borderLeft: i ? "2px solid rgba(0,0,0,0.1)" : "none" }}>
            {s}
          </div>
        ))}
      </div>
      {KEY_ROWS.map((row, r) => {
        const n = row.length;
        const total = n * kw + (n - 1) * gap;
        const x0 = (1080 - total) / 2;
        return row.split("").map((ch, i) => (
          <Key key={ch} id={ch} r={r} x={x0 + i * (kw + gap)}>
            {shiftOn ? ch.toUpperCase() : ch}
          </Key>
        ));
      })}
      <Key id="shift" r={2} x={12} w={kw * 1.32} alt>
        <svg width="44" height="44" viewBox="0 0 24 24">
          <path d="M12 3 L21 12.5 H16 V20 H8 V12.5 H3 Z" fill={shiftOn ? P.ink : "none"} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </Key>
      <Key id="back" r={2} x={1080 - 12 - kw * 1.32} w={kw * 1.32} alt>
        <svg width="50" height="40" viewBox="0 0 30 24">
          <path d="M9 3 H26 a2 2 0 0 1 2 2 V19 a2 2 0 0 1 -2 2 H9 L2 12 Z" fill="none" stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 8.5 L20 15.5 M20 8.5 L13 15.5" stroke={P.ink} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </Key>
      <Key id="sym" r={3} x={12} w={kw * 1.32} alt>
        <span style={{ fontSize: 38, fontWeight: 500 }}>?#@</span>
      </Key>
      <Key id="emoji" r={3} x={12 + kw * 1.32 + gap} w={kw} alt>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={P.ink} strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M7.8 14.2 Q12 18 16.2 14.2" />
          <circle cx="9" cy="9.8" r="1.1" fill={P.ink} stroke="none" />
          <circle cx="15" cy="9.8" r="1.1" fill={P.ink} stroke="none" />
        </svg>
      </Key>
      <Key id="space" r={3} x={12 + kw * 2.32 + gap * 2} w={1080 - 24 - kw * 2.32 - gap * 3 - kw * 2.1}>
        <span style={{ fontSize: 36, color: M.soft }}>Hinglish</span>
      </Key>
      <Key id="enter" r={3} x={1080 - 12 - kw * 2.1} w={kw * 2.1} alt>
        <svg width="48" height="40" viewBox="0 0 28 22" fill="none" stroke={P.ink} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 3 V11 a2 2 0 0 1 -2 2 H5" />
          <path d="M10 7.5 L4.5 13 L10 18.5" />
        </svg>
      </Key>
    </div>
  );
};

const graphemes = (s: string) => Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment);

export const typedSafe = (text: string, f: number, presses: Press[]) => {
  let n = 0;
  while (n < presses.length && presses[n]!.at <= f) n++;
  const cut = text.slice(0, n);
  const g = graphemes(cut);
  const full = graphemes(text);
  const last = g[g.length - 1];
  if (last && full[g.length - 1] !== last) g.pop();
  return g.join("");
};

export const HomeBar: React.FC = () => <div style={{ position: "absolute", left: 540 - 140, top: 1920 - 30, width: 280, height: 10, borderRadius: 5, background: P.ink, opacity: 0.85 }} />;

export const Composer: React.FC<{ f: number; text: string; caret: boolean; y: number }> = ({ f, text, caret, y }) => {
  const has = text.length > 0;
  const blink = Math.floor(f / 16) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920 - y + 10, background: M.bar, borderTop: `2px solid ${M.hair}` }}>
      <svg width="56" height="56" viewBox="0 0 24 24" style={{ position: "absolute", left: 30, top: 38 }} fill="none" stroke={P.ink} strokeWidth="2" strokeLinecap="round">
        <path d="M12 4 V20 M4 12 H20" />
      </svg>
      <div style={{ position: "absolute", left: 108, top: 20, width: 790, height: 92, borderRadius: 46, background: "#FFFFFF", border: `2px solid ${M.hair}`, display: "flex", alignItems: "center", padding: "0 34px", boxSizing: "border-box", fontFamily: FONT.ui, fontSize: 50, fontWeight: 450, letterSpacing: "-0.012em" }}>
        {has ? <span style={{ color: P.ink, whiteSpace: "pre" }}>{text}</span> : null}
        {caret ? <span style={{ display: "inline-block", width: 4, height: 54, borderRadius: 2, background: M.tick, marginLeft: 3, opacity: blink || has ? 1 : 0 }} /> : null}
        {!has ? <span style={{ color: M.faint, marginLeft: caret ? 6 : 0 }}>Message</span> : null}
      </div>
      <div style={{ position: "absolute", left: 924, top: 20, width: 92, height: 92, borderRadius: 46, background: has ? M.tick : M.me, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {has ? (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19 V5 M5.5 11.5 L12 5 L18.5 11.5" />
          </svg>
        ) : (
          <MicGlyph size={46} color={M.meText} />
        )}
      </div>
    </div>
  );
};

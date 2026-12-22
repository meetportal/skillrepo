import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, P, settle, snap, tween } from "./premium";

export const L = {
  red: "#D5322D",
  redDeep: "#A81F1E",
  green: "#13814A",
  ink: "#17171B",
  soft: "#55535C",
  snow: "#FBF9F5",
  frost: "rgba(251,248,243,0.9)",
  hair: "rgba(23,23,27,0.12)",
  brand: "#1F63B5",
};

export const X = 60;
export const W = 960;
export const GAP = 18;

const shadow = "6px 14px 34px rgba(10,8,20,0.34), 2px 3px 6px rgba(10,8,20,0.22)";

export const buzz = (f: number, hits: number[], amp = 11) =>
  hits.reduce((m, at) => (f >= at && f < at + 11 ? m + amp * Math.exp(-(f - at) / 3.4) * Math.sin((f - at) * 2.5 + 0.8) : m), 0);

const Envelope: React.FC<{ size: number; color: string; stroke?: number; mark?: "x" | "bang" }> = ({ size, color, stroke = 2, mark }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
    {mark ? (
      <>
        <path d="M13 19.5H4a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2V11" />
        <path d="m21 6.5-8.1 5.1a2 2 0 0 1-2.1 0L2 6.5" />
        {mark === "x" ? <path d="m16.4 15.4 5.6 5.6m0-5.6-5.6 5.6" strokeWidth={stroke * 1.25} /> : <path d="M19.2 14.4v4M19.2 21.4v.1" strokeWidth={stroke * 1.4} />}
      </>
    ) : (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-9 5.7a2 2 0 0 1-2 0L2 7" />
      </>
    )}
  </svg>
);

const Tick: React.FC<{ size: number; color?: string; p?: number; stroke?: number }> = ({ size, color = "#fff", p = 1, stroke = 3 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
    <path d="M4.5 12.8 9.8 18 19.5 6.8" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
  </svg>
);

const AVATARS: Record<string, [string, string]> = {
  "Priya Nair": ["#F0C9A8", "#6A3512"],
  "Daniel Okafor": ["#BFD6CB", "#1D4A38"],
  "Arjun Mehta": ["#C9CFE6", "#2A3566"],
  "Maya Chen": ["#EBC4C4", "#6B2430"],
  "Nora Lind": ["#E6D3A0", "#5A4310"],
};

const Avatar: React.FC<{ name: string; size: number }> = ({ name, size }) => {
  const [bg, fg] = AVATARS[name] ?? ["#DDD", "#333"];
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 660, fontSize: size * 0.38, letterSpacing: "-0.01em", flexShrink: 0 }}>
      {name.split(" ").map((n) => n[0])}
    </div>
  );
};

export const Card: React.FC<{ h: number; tone?: "frost" | "red" | "green"; children?: ReactNode; style?: CSSProperties; radius?: number }> = ({ h, tone = "frost", children, style, radius = 46 }) => {
  const solid = tone === "red" ? `linear-gradient(170deg, #E03E37, ${L.red} 45%, #C42A27)` : tone === "green" ? `linear-gradient(170deg, #189458, ${L.green})` : L.frost;
  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: h,
        borderRadius: radius,
        background: solid,
        backdropFilter: tone === "frost" ? "blur(34px) saturate(1.5)" : undefined,
        boxShadow: `${shadow}, inset 0 2px 0 rgba(255,255,255,${tone === "frost" ? 0.75 : 0.28})`,
        color: tone === "frost" ? L.ink : "#fff",
        overflow: "hidden",
        fontFamily: FONT.ui,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Now: React.FC<{ color?: string }> = ({ color = L.soft }) => <span style={{ marginLeft: "auto", fontWeight: 520, fontSize: 40, color, letterSpacing: 0 }}>now</span>;

export const ALERT_H = { hero: 252, row: 214 };

export const AlertCard: React.FC<{ title: string; body: string; mark: "x" | "bang"; hero?: boolean }> = ({ title, body, mark, hero = false }) => (
  <Card h={hero ? ALERT_H.hero : ALERT_H.row} tone="red">
    <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 40px 0 38px", gap: 32 }}>
      <div style={{ width: 132, flexShrink: 0 }}>
        <Envelope size={hero ? 132 : 116} color="#fff" stroke={1.7} mark={mark} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 720, fontSize: hero ? 92 : 76, letterSpacing: "-0.04em", lineHeight: 1.06, whiteSpace: "nowrap" }}>{title}</div>
        <div style={{ fontWeight: 520, fontSize: 46, letterSpacing: "-0.015em", lineHeight: 1.25, marginTop: 8, whiteSpace: "nowrap" }}>{body}</div>
      </div>
    </div>
  </Card>
);

export const REPLY_H = { hero: 252, row: 214 };

export const ReplyCard: React.FC<{ name: string; text: string; hero?: boolean; size?: number }> = ({ name, text, hero = false, size }) => (
  <Card h={hero ? REPLY_H.hero : REPLY_H.row}>
    <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 40px 0 36px", gap: 30 }}>
      <Avatar name={name} size={128} />
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontWeight: 600, fontSize: 46, letterSpacing: "-0.02em", lineHeight: 1.2, color: L.green }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={L.green} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 15-5-5 5-5" />
            <path d="M4 10h9.5a6.5 6.5 0 0 1 6.5 6.5V19" />
          </svg>
          {name}
          <Now />
        </div>
        <div style={{ fontWeight: 660, fontSize: size ?? (hero ? 70 : 62), letterSpacing: "-0.035em", lineHeight: 1.16, marginTop: 8, whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </div>
  </Card>
);

export const CAMPAIGN_H = { full: 486, compact: 190 };

export const campaignHeight = (f: number, compactAt: number) => CAMPAIGN_H.full + (CAMPAIGN_H.compact - CAMPAIGN_H.full) * tween(f, compactAt, compactAt + 12, EASE.inOut);

export const CampaignCard: React.FC<{ f: number; domain: string; good?: boolean; pressAt: number; doneAt: number; compactAt: number }> = ({ f, domain, good = false, pressAt, doneAt, compactAt }) => {
  const h = campaignHeight(f, compactAt);
  const c = tween(f, compactAt, compactAt + 8, EASE.inOut);
  const press = f >= pressAt - 3 && f < pressAt + 5 ? 1 - Math.abs(f - pressAt - 0.5) / 4.5 : 0;
  const go = tween(f, pressAt + 2, doneAt, EASE.inOut);
  const done = f >= doneAt;
  return (
    <Card h={h}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - Math.min(1, c * 5) }}>
        <div style={{ position: "absolute", left: 42, top: 36, right: 42, display: "flex", alignItems: "center", gap: 24 }}>
          <Envelope size={70} color={L.ink} stroke={2.1} />
          <span style={{ fontWeight: 720, fontSize: 74, letterSpacing: "-0.04em", lineHeight: 1.1 }}>The big campaign</span>
        </div>
        <div style={{ position: "absolute", left: 42, top: 148, fontWeight: 540, fontSize: 51, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>“quick question about onboarding”</div>
        <div style={{ position: "absolute", left: 42, top: 228, display: "flex", alignItems: "center", fontWeight: 520, fontSize: 50, letterSpacing: "-0.02em", color: L.soft, whiteSpace: "nowrap" }}>
          from sam@
          <span style={{ fontWeight: 660, color: good ? "#fff" : L.ink, background: good ? L.green : "transparent", padding: good ? "3px 18px 5px" : 0, marginLeft: good ? 8 : 0, borderRadius: 16 }}>{domain}</span>
        </div>
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, height: 128, borderRadius: 32, background: L.ink, overflow: "hidden", transform: `scale(${1 - press * 0.045})`, boxShadow: `3px 6px 14px rgba(10,8,20,${0.3 * (1 - press)})` }}>
          <div style={{ position: "absolute", inset: 0, width: `${go * 100}%`, background: L.brand }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, color: "#fff", fontWeight: 680, fontSize: 62, letterSpacing: "-0.03em" }}>
            {f < pressAt + 2 ? "Send" : done ? "Sent" : "Sending"}
            {done ? <Tick size={58} p={tween(f, doneAt, doneAt + 7)} /> : null}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: CAMPAIGN_H.compact, display: "flex", alignItems: "center", padding: "0 42px", gap: 30, opacity: tween(f, compactAt + 1, compactAt + 6) }}>
        <Envelope size={92} color={L.ink} stroke={1.9} />
        <div>
          <div style={{ fontWeight: 680, fontSize: 58, letterSpacing: "-0.035em", lineHeight: 1.15 }}>Campaign sent</div>
          <div style={{ fontWeight: 520, fontSize: 44, letterSpacing: "-0.015em", color: L.soft, whiteSpace: "nowrap" }}>from {domain}</div>
        </div>
      </div>
    </Card>
  );
};

export const CLIENT_H = 506;
export const VERDICT_H = 296;

export const ClientCard: React.FC<{ f: number; lines: [string, string]; verdictAt: number; verdict: "spam" | "paid" }> = ({ f, lines, verdictAt, verdict }) => {
  const open = tween(f, verdictAt - 2, verdictAt + 5);
  const hit = snap(f, verdictAt);
  const red = verdict === "spam";
  return (
    <Card h={CLIENT_H + VERDICT_H * open} radius={54}>
      <div style={{ position: "absolute", left: 48, right: 48, top: 44, display: "flex", alignItems: "center", gap: 28 }}>
        <Avatar name="Nora Lind" size={124} />
        <div style={{ lineHeight: 1.2 }}>
          <div style={{ fontWeight: 680, fontSize: 58, letterSpacing: "-0.03em" }}>Nora Lind</div>
          <div style={{ fontWeight: 520, fontSize: 46, letterSpacing: "-0.015em", color: L.soft }}>Your client</div>
        </div>
        <span style={{ marginLeft: "auto", alignSelf: "flex-start", paddingTop: 10 }}>
          <Now />
        </span>
      </div>
      <div style={{ position: "absolute", left: 48, top: 204, fontWeight: 680, fontSize: 122, letterSpacing: "-0.042em", lineHeight: 1.04, whiteSpace: "nowrap" }}>
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: CLIENT_H, width: W, height: VERDICT_H, background: red ? `linear-gradient(170deg, #E03E37, ${L.red} 45%, #C42A27)` : `linear-gradient(170deg, #189458, ${L.green})`, color: "#fff" }}>
        <div style={{ position: "absolute", left: 48, top: 0, height: VERDICT_H, right: 44, display: "flex", alignItems: "center", justifyContent: "space-between", transform: `scale(${1.1 - 0.1 * hit})`, transformOrigin: "0% 50%" }}>
          <div>
            <div style={{ fontWeight: 580, fontSize: 54, letterSpacing: "-0.02em", lineHeight: 1.1 }}>Your invoice</div>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 158, letterSpacing: "-0.05em", lineHeight: 1.02 }}>{red ? "In spam" : "Paid"}</div>
          </div>
          {red ? <Envelope size={176} color="#fff" stroke={1.6} mark="x" /> : <Tick size={190} p={tween(f, verdictAt + 1, verdictAt + 10)} stroke={3} />}
        </div>
      </div>
    </Card>
  );
};

export const SOURCE_H = 222;

export const SourceCard: React.FC<{ title: string }> = ({ title }) => (
  <Card h={SOURCE_H}>
    <div style={{ position: "absolute", left: 46, top: 30, fontWeight: 700, fontSize: 80, letterSpacing: "-0.04em", lineHeight: 1.1 }}>{title}</div>
    <div style={{ position: "absolute", left: 46, top: 128, fontWeight: 540, fontSize: 50, letterSpacing: "-0.02em", color: L.soft }}>
      from <span style={{ color: L.red, fontWeight: 680 }}>willowrig.co</span>
    </div>
  </Card>
);

export const DomainCard: React.FC<{ h: number }> = ({ h }) => (
  <Card h={h} tone="red" radius={54}>
    <div style={{ position: "absolute", left: 50, top: 50, fontWeight: 600, fontSize: 64, letterSpacing: "-0.03em", lineHeight: 1.18 }}>
      Everything
      <br />
      you send is from
    </div>
    <div style={{ position: "absolute", left: 44, top: 294, fontFamily: FONT.display, fontWeight: 720, fontSize: 164, letterSpacing: "-0.055em", lineHeight: 1, whiteSpace: "nowrap" }}>willowrig.co</div>
  </Card>
);

const PANEL = { head: 146, row: 126, warm: 172, pace: 150 };

export type PanelTimes = { rows: number[]; healthy: number[]; warm: number; toggle: number; pace: number; safe: number };

export const panelHeight = (f: number, t: PanelTimes) =>
  PANEL.head + PANEL.row * 3 + 14 + PANEL.warm * settle(f, t.warm - 4) + PANEL.pace * settle(f, t.pace - 4);

const Toggle: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ width: 146, height: 84, borderRadius: 42, background: `rgba(31,99,181,${p})`, boxShadow: `inset 0 0 0 100px rgba(23,23,27,${0.22 * (1 - p)})`, position: "relative", flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 8 + p * 62, top: 8, width: 68, height: 68, borderRadius: 34, background: "#fff", boxShadow: "2px 3px 6px rgba(0,0,0,0.28)" }} />
  </div>
);

export const ProductPanel: React.FC<{ f: number; domains: string[]; t: PanelTimes }> = ({ f, domains, t }) => {
  const curve = tween(f, t.toggle + 2, t.toggle + 34, EASE.inOut);
  const label: CSSProperties = { fontWeight: 660, fontSize: 60, letterSpacing: "-0.035em" };
  return (
    <Card h={panelHeight(f, t)} radius={54} style={{ background: "rgba(253,252,250,0.96)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: PANEL.head, padding: "0 46px", display: "flex", alignItems: "center", borderBottom: `2px solid ${L.hair}`, boxSizing: "border-box" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 78 }} />
        <span style={{ marginLeft: "auto", fontWeight: 560, fontSize: 44, letterSpacing: "-0.02em", color: L.soft }}>Sending domains</span>
      </div>
      {domains.map((d, i) => {
        const p = settle(f, t.rows[i]!);
        const ok = tween(f, t.healthy[i]!, t.healthy[i]! + 5);
        const pop = snap(f, t.healthy[i]!);
        return (
          <div key={d} style={{ position: "absolute", left: 46, right: 36, top: PANEL.head + 8 + i * PANEL.row, height: PANEL.row, display: "flex", alignItems: "center", opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * 60}px)`, borderBottom: i < 2 ? `2px solid ${L.hair}` : undefined, boxSizing: "border-box" }}>
            <span style={{ ...label, whiteSpace: "nowrap" }}>{d}</span>
            <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, height: 86, padding: "0 28px 0 22px", borderRadius: 43, background: L.green, color: "#fff", fontWeight: 660, fontSize: 48, letterSpacing: "-0.02em", opacity: ok, transform: `scale(${0.9 + 0.1 * pop})`, transformOrigin: "100% 50%" }}>
              <Tick size={44} stroke={3.4} />
              Healthy
            </span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: PANEL.head + 14 + PANEL.row * 3, height: PANEL.warm, background: "#E9F0F9", padding: "0 40px 0 46px", display: "flex", alignItems: "center", boxSizing: "border-box", opacity: tween(f, t.warm - 2, t.warm + 5) }}>
        <span style={label}>Warm-up</span>
        <svg width="330" height="130" viewBox="0 0 330 130" style={{ marginLeft: 54 }}>
          <path d="M6 118 C70 116 110 104 160 74 S260 16 324 12" fill="none" stroke="rgba(31,99,181,0.2)" strokeWidth="9" strokeLinecap="round" />
          <path d="M6 118 C70 116 110 104 160 74 S260 16 324 12" fill="none" stroke={L.brand} strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - curve} opacity={curve > 0 ? 1 : 0} />
        </svg>
        <span style={{ marginLeft: "auto" }}>
          <Toggle p={Math.min(1, snap(f, t.toggle))} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 46, right: 36, top: PANEL.head + 14 + PANEL.row * 3 + PANEL.warm, height: PANEL.pace, display: "flex", alignItems: "center", opacity: tween(f, t.pace - 2, t.pace + 5) }}>
        <span style={label}>Pace</span>
        <div style={{ position: "relative", width: 400, height: 80, marginLeft: 56, overflow: "hidden", maskImage: "linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)" }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: "absolute", left: ((i * 104 + (f - t.pace) * 1.5) % 520) - 80, top: 10 }}>
              <Envelope size={60} color={L.brand} stroke={2.1} />
            </div>
          ))}
        </div>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", height: 86, padding: "0 36px", borderRadius: 43, background: L.green, color: "#fff", fontWeight: 660, fontSize: 48, opacity: tween(f, t.safe, t.safe + 5), transform: `scale(${0.9 + 0.1 * snap(f, t.safe)})`, transformOrigin: "100% 50%" }}>Safe</span>
      </div>
    </Card>
  );
};

export type OfferTimes = { grow: number; start: number; free: number; url: number; offer: number; tap: number };
const OFFER = { note: 236, hero: 696, url: 180, line: 128 };

export const offerHeight = (f: number, t: OfferTimes) =>
  OFFER.note + (OFFER.hero - OFFER.note) * settle(f, t.grow) + OFFER.url * settle(f, t.url - 3) + OFFER.line * settle(f, t.offer - 3);

export const OfferCard: React.FC<{ f: number; t: OfferTimes }> = ({ f, t }) => {
  const g = tween(f, t.grow, t.grow + 8, EASE.inOut);
  const press = f >= t.tap - 4 && f < t.tap + 9 ? Math.sin(((f - t.tap + 4) / 13) * Math.PI) : 0;
  const rise = (at: number): CSSProperties => {
    const p = settle(f, at);
    return { display: "block", transform: `translateY(${(1 - p) * 106}%)` };
  };
  return (
    <Card h={offerHeight(f, t)} radius={58} style={{ background: "rgba(253,252,250,0.97)" }}>
      <div style={{ position: "absolute", left: 50, top: 46, right: 46, display: "flex", alignItems: "center" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 74 }} />
        <Now />
      </div>
      <div style={{ position: "absolute", left: 50, top: 138, fontWeight: 620, fontSize: 58, letterSpacing: "-0.03em", opacity: 1 - g, whiteSpace: "nowrap" }}>Your sending is all set up</div>
      <div style={{ position: "absolute", left: 40, top: 136, fontFamily: FONT.display, fontWeight: 740, fontSize: 296, letterSpacing: "-0.045em", lineHeight: 0.9, color: L.ink }}>
        <div style={{ overflow: "hidden", paddingBottom: 14 }}>
          <span style={rise(t.start)}>Start</span>
        </div>
        <div style={{ overflow: "hidden", paddingBottom: 14, marginTop: -14 }}>
          <span style={rise(t.free)}>free</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: OFFER.hero - 10, height: 168, borderRadius: 44, background: `linear-gradient(170deg, #2C74CB, ${L.brand})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", boxSizing: "border-box", fontWeight: 700, fontSize: 98, letterSpacing: "-0.045em", opacity: tween(f, t.url - 1, t.url + 5), transform: `scale(${1 - press * 0.03})`, boxShadow: `5px ${12 - press * 8}px ${24 - press * 14}px rgba(20,50,110,0.34)` }}>
        mailinfra.co
        <svg width="92" height="92" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `translateX(${press * 10}px)` }}>
          <path d="M4 12h16M13.5 5.5 20 12l-6.5 6.5" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 50, top: OFFER.hero + OFFER.url + 8, fontWeight: 660, fontSize: 74, letterSpacing: "-0.04em", whiteSpace: "nowrap", overflow: "hidden", lineHeight: 1.2 }}>
        <span style={rise(t.offer)}>Only pay when it works</span>
      </div>
    </Card>
  );
};

export type StackItem = { id: string; at: number; until?: number; h: number; node: ReactNode };

export const Stack: React.FC<{ f: number; top: number; items: StackItem[]; limit?: number }> = ({ f, top, items, limit = 1300 }) => {
  const live = [...items].sort((a, b) => b.at - a.at).filter((it) => f >= it.at && (it.until === undefined || f < it.until + 9));
  let y = top;
  return (
    <>
      {live.map((it, i) => {
        const p = it.at < 0 ? 1 : settle(f, it.at);
        const out = it.until === undefined ? 0 : tween(f, it.until, it.until + 9, EASE.inOut);
        const mine = y;
        y += (it.h + GAP) * p * (1 - out);
        const over = Math.max(0, Math.min(1, (mine + it.h - limit) / 170));
        if (over >= 1) return null;
        return (
          <div key={it.id} style={{ position: "absolute", left: X, top: mine, zIndex: 50 - i, opacity: it.at < 0 ? 1 - tween(out, 0.25, 0.7) : 1 - over, transform: `translateY(${-out * 20}px) scale(${(0.9 + 0.1 * p) * (1 - over * 0.08) * (1 - 0.08 * out)})`, transformOrigin: "50% 0%" }}>
            {it.node}
          </div>
        );
      })}
    </>
  );
};

export type ClockKey = { at: number; word: string; back?: boolean };

export const Clock: React.FC<{ f: number; keys: ClockKey[]; size: number; y: number; date?: string; opacity?: number; roll?: number }> = ({ f, keys, size, y, date, opacity = 1, roll = 9 }) => {
  const idx = keys.reduce((m, k, i) => (f >= k.at ? i : m), 0);
  const cur = keys[idx]!;
  const prev = keys[idx - 1];
  const p = prev ? tween(f, cur.at, cur.at + roll) : 1;
  const dir = cur.back ? -1 : 1;
  const face: CSSProperties = { position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", fontFamily: FONT.serif, fontSize: size, lineHeight: 1, letterSpacing: "-0.03em", color: "#FFFDF8" };
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, opacity, textShadow: "0 4px 40px rgba(10,12,30,0.28)" }}>
      {date ? <div style={{ textAlign: "center", fontFamily: FONT.ui, fontWeight: 620, fontSize: 52, letterSpacing: "-0.02em", color: "#FFFDF8", height: 62, lineHeight: "62px" }}>{date}</div> : null}
      <div style={{ position: "relative", height: size * 1.02, clipPath: `inset(${size * 0.1}px 0 0 0)`, overflow: "hidden", marginTop: date ? -size * 0.07 : 0 }}>
        {prev && p < 1 ? <div style={{ ...face, transform: `translateY(${-dir * p * 104}%)` }}>{prev.word}</div> : null}
        <div style={{ ...face, transform: `translateY(${dir * (1 - p) * 104}%)` }}>{cur.word}</div>
      </div>
    </div>
  );
};

export const PhoneChrome: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(518 62)" fill="none" stroke="#FFFDF8" strokeWidth="5" strokeLinecap="round">
        <rect x="2" y="20" width="40" height="31" rx="8" fill="#FFFDF8" />
        <path d="M10 20v-7a12 12 0 0 1 24 0v7" />
      </g>
      <g transform="translate(846 66)" fill="#FFFDF8">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 14} y={27 - i * 8} width="10" height={11 + i * 8} rx="3" />
        ))}
        <g transform="translate(82 2)">
          <rect x="0" y="0" width="70" height="36" rx="11" fill="none" stroke="#FFFDF8" strokeOpacity="0.6" strokeWidth="3.5" />
          <rect x="6" y="6" width="46" height="24" rx="6" />
          <rect x="75" y="11" width="5" height="14" rx="2.5" opacity="0.6" />
        </g>
      </g>
      {[156, 924].map((cx) => (
        <circle key={cx} cx={cx} cy="1716" r="68" fill="rgba(16,14,24,0.42)" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
      ))}
      <g transform="translate(126 1684) scale(2.6)" fill="none" stroke="#FFFDF8" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
        <path d="M7.5 3h8v3l-2 3v11h-4V9l-2-3z" />
        <path d="M7.5 6h8M11.5 12v2" />
      </g>
      <g transform="translate(893 1685) scale(2.6)" fill="none" stroke="#FFFDF8" strokeWidth="1.9" strokeLinejoin="round">
        <path d="M8.5 5.5 9.8 3.5h4.4l1.3 2H20a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.500 18V7A1.5 1.5 0 0 1 4 5.500z" />
        <circle cx="12" cy="12.200" r="4" />
      </g>
      <rect x="360" y="1876" width="360" height="12" rx="6" fill="#FFFDF8" opacity="0.9" />
    </svg>
  </AbsoluteFill>
);

export const Touch: React.FC<{ x: number; y: number; show: number; press: number; trail?: number }> = ({ x, y, show, press, trail = 0 }) => (
  <>
    {trail > 4 ? <div style={{ position: "absolute", left: x, top: y - 66, width: trail, height: 132, borderRadius: 66, background: "linear-gradient(90deg, rgba(255,255,255,0.5), rgba(255,255,255,0))", opacity: show }} /> : null}
    <div style={{ position: "absolute", left: x - 74, top: y - 74, width: 148, height: 148, borderRadius: 74, background: `rgba(255,255,255,${0.34 + press * 0.24})`, border: "4px solid rgba(255,255,255,0.9)", boxSizing: "border-box", boxShadow: "4px 10px 26px rgba(10,8,20,0.36)", opacity: show, transform: `scale(${1.25 - 0.25 * show - press * 0.12})` }} />
  </>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const LockCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, zIndex: 80 }}>
      <div style={{ background: "rgba(18,16,24,0.9)", borderRadius: 26, padding: "14px 34px 17px", fontFamily: FONT.ui, fontWeight: 660, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
        {cur.words.map((w, i) => (
          <span key={i} style={{ color: f >= w.at - 1 ? P.snow : "rgba(245,245,247,0.42)" }}>
            {w.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const SpokenStatement: React.FC<{ f: number; lines: { text: string; at: number; accent?: boolean }[][]; x?: number; y: number; size: number }> = ({ f, lines, x = 70, y, size }) => (
  <div style={{ position: "absolute", left: x, top: y, color: P.snow }}>
    {lines.map((line, i) => (
      <div key={i} style={{ overflow: "hidden", height: size * 1.12, whiteSpace: "nowrap", lineHeight: `${size * 1.08}px` }}>
        {line.map((w) => (
          <span key={w.text} style={{ display: "inline-block", marginRight: "0.22em", transform: `translateY(${(1 - settle(f, w.at - 2)) * 112}%)`, fontFamily: w.accent ? FONT.serif : FONT.display, fontStyle: w.accent ? "italic" : "normal", fontWeight: w.accent ? 400 : 690, fontSize: w.accent ? size * 1.12 : size, letterSpacing: w.accent ? "-0.02em" : "-0.05em", color: w.accent ? "#FF8A5C" : P.snow }}>
            {w.text}
          </span>
        ))}
      </div>
    ))}
  </div>
);

import React from "react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { chunkWords, EASE, FONT, keys, P, Shadow, snap, tween, type Word } from "./premium";

export const drop = (depth: number) => Shadow(depth);

export const UI = {
  surface: "#FCFBF8",
  surfaceWarm: "#F8F5EF",
  hair: "rgba(23,23,27,0.08)",
  hairStrong: "rgba(23,23,27,0.14)",
  unreadWash: "rgba(232,136,56,0.07)",
  spamInk: "#A42C2C",
  inboxInk: "#16774A",
  amber: "#C9822A",
  amberSoft: "#F8E8D2",
  amberInk: "#93591A",
  neutral: "#EFEBE4",
};

export const TINTS = {
  sand: "#E8DCCB",
  sage: "#D7E1D2",
  mist: "#D4DEE7",
  rose: "#EBD5D0",
  lilac: "#DDD8E6",
  ink: P.ink,
};

const PaperGrain: React.FC<{ id: string; w: number; h: number; mottle?: number; tooth?: number }> = ({ id, w, h, mottle = 0.5, tooth = 0.5 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}>
    <filter id={`${id}-m`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0045" numOctaves="4" seed="11" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.44  0 0 0 0 0.36  1.3 0 0 0 -0.52" />
    </filter>
    <filter id={`${id}-t`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 0 0.32  1.1 0 0 0 -0.5" />
    </filter>
    <rect width={w} height={h} filter={`url(#${id}-m)`} opacity={mottle} />
    <rect width={w} height={h} filter={`url(#${id}-t)`} opacity={tooth} />
  </svg>
);

export const PaperBackdrop: React.FC<{ id?: string }> = ({ id = "paper" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(130% 90% at 8% -6%, #F8F5EF 0%, ${P.paper} 46%, #E7E0D3 100%)` }}>
    <PaperGrain id={id} w={1080} h={1920} mottle={0.28} tooth={0.5} />
  </AbsoluteFill>
);

export const Icon: React.FC<{ name: "search" | "back" | "warn" | "shield" | "archive" | "trash" | "check" | "star" | "reply"; size?: number; color?: string; stroke?: number }> = ({ name, size = 40, color = P.inkSoft, stroke = 2.2 }) => {
  const common = { fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
      {name === "search" && (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" {...common} />
          <path d="M15.5 15.5 L20.5 20.5" {...common} />
        </>
      )}
      {name === "back" && <path d="M15 4.5 L7.5 12 L15 19.5" {...common} />}
      {name === "warn" && (
        <>
          <path d="M12 3.2 L22 20.5 H2 Z" {...common} fill={color} stroke={color} />
          <path d="M12 9.5 V14" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
          <circle cx="12" cy="17.3" r="1.35" fill="#fff" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M12 2.8 L20 5.8 V11.6 C20 16.4 16.6 20 12 21.4 C7.4 20 4 16.4 4 11.6 V5.8 Z" {...common} fill={color} stroke={color} />
          <path d="M8.4 12 L11 14.6 L15.8 9.6" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )}
      {name === "archive" && (
        <>
          <rect x="3" y="4" width="18" height="5" rx="1.2" {...common} />
          <path d="M5 9 V19 H19 V9 M10 13 H14" {...common} />
        </>
      )}
      {name === "trash" && <path d="M4 6.5 H20 M9.5 6.5 V4 H14.5 V6.5 M6.5 6.5 L7.5 20 H16.5 L17.5 6.5" {...common} />}
      {name === "check" && <path d="M5 12.5 L10 17.5 L19.5 7" {...common} />}
      {name === "star" && <path d="M12 3.5 L14.6 9 L20.5 9.7 L16.1 13.7 L17.3 19.6 L12 16.6 L6.7 19.6 L7.9 13.7 L3.5 9.7 L9.4 9 Z" {...common} />}
      {name === "reply" && <path d="M10 5.5 L4 11.5 L10 17.5 M4.5 11.5 H14 C17.6 11.5 20 13.9 20 17.5 V19" {...common} />}
    </svg>
  );
};

export const Avatar: React.FC<{ initials: string; tint: string; size?: number }> = ({ initials, tint, size = 76 }) => {
  const dark = tint === P.ink;
  const glyphs = size < 72 ? initials.slice(0, 1) : initials;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: tint,
        color: dark ? P.paper : "rgba(23,23,27,0.72)",
        fontFamily: FONT.ui,
        fontWeight: 600,
        fontSize: Math.max(36, size * 0.42),
        letterSpacing: "-0.01em",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: dark ? "inset 0 1px 0 rgba(255,255,255,0.14)" : "inset 0 0 0 1px rgba(23,23,27,0.05)",
      }}
    >
      {glyphs}
    </div>
  );
};

export type Person = { name: string; initials: string; tint: string };

export const PEOPLE = {
  sam: { name: "Sam Rivera", initials: "SR", tint: TINTS.ink },
  priya: { name: "Priya Nair", initials: "PN", tint: TINTS.rose },
  daniel: { name: "Daniel Okafor", initials: "DO", tint: TINTS.sage },
  maya: { name: "Maya Chen", initials: "MC", tint: TINTS.lilac },
  arjun: { name: "Arjun Mehta", initials: "AM", tint: TINTS.sand },
  tomas: { name: "Tomas Berg", initials: "TB", tint: TINTS.mist },
  people: { name: "Kestrel People", initials: "KP", tint: TINTS.sand },
  ana: { name: "Ana Ruiz", initials: "AR", tint: TINTS.lilac },
  hana: { name: "Hana Ito", initials: "HI", tint: TINTS.mist },
  oskar: { name: "Oskar Lind", initials: "OL", tint: TINTS.sand },
  ravi: { name: "Ravi Shah", initials: "RS", tint: TINTS.rose },
  notice: { name: "Mailbox Notice", initials: "MN", tint: "#E4E1DA" },
  prize: { name: "Reward Desk", initials: "RD", tint: "#E4E1DA" },
  team: { name: "Willowrig team", initials: "WT", tint: TINTS.sage },
} satisfies Record<string, Person>;

export const SUBJECT = "quick question about onboarding";

export const ROW_H = 186;

export type RowData = {
  key: string;
  who: Person;
  subject: string;
  snippet: string;
  time: string;
  unread?: boolean;
  at?: number;
  hero?: boolean;
  label?: { text: string; tone: Tone };
  warn?: string;
  outAt?: number;
  pulseAt?: number;
};

export const Row: React.FC<{ row: RowData; wash?: number; warnP?: number; pulse?: number }> = ({ row, wash = 0, warnP = 0, pulse = 1 }) => {
  const strong = row.unread;
  return (
    <div style={{ position: "relative", height: ROW_H + (row.warn ? warnP * 76 : 0), padding: "28px 40px 0 36px", boxSizing: "border-box", display: "flex", gap: 26, borderBottom: `1px solid ${UI.hair}`, background: wash > 0 ? `rgba(232,136,56,${0.08 * wash})` : "transparent" }}>
      {strong && <div style={{ position: "absolute", left: 13, top: 62, width: 11, height: 11, borderRadius: 11, background: P.ink }} />}
      <Avatar initials={row.who.initials} tint={row.who.tint} />
      <div style={{ flex: 1, minWidth: 0, fontFamily: FONT.ui }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0, fontSize: 39, fontWeight: strong ? 680 : 520, color: P.ink, letterSpacing: "-0.012em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.who.name}</div>
          {row.label && (
            <div style={{ transform: `scale(${pulse})`, transformOrigin: "50% 50%", display: "flex" }}>
              <Chip text={row.label.text} tone={row.label.tone} />
            </div>
          )}
          <div style={{ fontSize: 36, fontWeight: strong ? 620 : 450, color: strong ? P.ink : P.inkSoft, letterSpacing: "-0.005em" }}>{row.time}</div>
        </div>
        <div style={{ marginTop: 5, fontSize: 38, fontWeight: strong ? 620 : 470, color: P.ink, letterSpacing: "-0.012em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.subject}</div>
        <div style={{ marginTop: 5, fontSize: 36, fontWeight: strong ? 520 : 420, color: strong ? P.ink : P.inkSoft, letterSpacing: "-0.005em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.snippet}</div>
        {row.warn && warnP > 0 && (
          <div style={{ marginTop: 16, height: 58, display: "flex", alignItems: "center", gap: 14, padding: "0 20px 0 16px", borderRadius: 14, background: P.spam, color: "#fff", fontSize: 36, fontWeight: 620, opacity: warnP, transform: `translateY(${(1 - warnP) * -8}px)`, width: "fit-content", boxShadow: "1px 3px 8px rgba(160,30,30,0.25)" }}>
            <Icon name="warn" size={34} color="#fff" />
            {row.warn}
          </div>
        )}
      </div>
    </div>
  );
};

export type Tone = "spam" | "inbox" | "amber" | "brand" | "neutral" | "spamSolid" | "inboxSolid";

export const Chip: React.FC<{ text: string; tone: Tone; size?: number }> = ({ text, tone, size = 36 }) => {
  const look = {
    neutral: [UI.neutral, P.inkSoft],
    spam: [P.spamSoft, UI.spamInk],
    inbox: [P.inboxSoft, UI.inboxInk],
    amber: [UI.amberSoft, UI.amberInk],
    brand: ["#DEEAF6", P.brand],
    spamSolid: [P.spam, "#fff"],
    inboxSolid: [P.inbox, "#fff"],
  }[tone];
  return (
    <div style={{ fontFamily: FONT.ui, fontSize: size, fontWeight: 620, letterSpacing: "-0.005em", padding: `${size * 0.12}px ${size * 0.46}px`, borderRadius: size, background: look[0], color: look[1], whiteSpace: "nowrap", lineHeight: 1.15 }}>{text}</div>
  );
};

export const SearchRow: React.FC = () => (
  <div style={{ height: 116, padding: "0 30px", display: "flex", alignItems: "center", gap: 20, boxSizing: "border-box", fontFamily: FONT.ui }}>
    <div style={{ flex: 1, height: 76, borderRadius: 76, background: UI.surfaceWarm, border: `1px solid ${UI.hair}`, display: "flex", alignItems: "center", gap: 16, padding: "0 26px" }}>
      <Icon name="search" size={36} color={P.inkFaint} />
      <span style={{ fontSize: 36, color: P.inkFaint, letterSpacing: "-0.005em" }}>Search mail</span>
    </div>
  </div>
);

export const HEAD_H = 104;
export const TITLE_H = 104;
export const TOP_OF_TABS = TITLE_H + 116;

export const TitleRow: React.FC = () => (
  <div style={{ height: TITLE_H, padding: "0 36px", display: "flex", alignItems: "flex-end", paddingBottom: 6, boxSizing: "border-box", fontFamily: FONT.ui }}>
    <div style={{ fontSize: 50, fontWeight: 700, letterSpacing: "-0.025em", color: P.ink }}>Inbox</div>
  </div>
);

export const Tabs: React.FC<{ spam: number; spamDot?: number; who: Person; label: string; intro?: number; introName?: string }> = ({ spam, spamDot = 0, who, label, intro = 0, introName }) => {
  const primaryW = 150;
  const spamX = 36 + primaryW + 58;
  const spamW = 104;
  const ux = 36 + (spamX - 36) * spam;
  const uw = primaryW + (spamW - primaryW) * spam;
  const red = Math.max(0, Math.min(1, (spam - 0.4) / 0.6));
  return (
    <div style={{ position: "relative", height: HEAD_H, borderBottom: `1px solid ${UI.hairStrong}`, fontFamily: FONT.ui, fontSize: 38, letterSpacing: "-0.012em", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 36, top: 30, fontWeight: 640, color: spam > 0.5 ? P.inkSoft : P.ink }}>Primary</div>
      <div style={{ position: "absolute", left: spamX - 16 * red, top: 30 - 6 * red, padding: `${6 * red}px ${16 * red}px`, borderRadius: 40, background: red > 0 ? `rgba(214,59,59,${red})` : "transparent", fontWeight: 660, color: red > 0.5 ? "#fff" : P.inkSoft, display: "flex", alignItems: "center", gap: 10, boxShadow: red > 0 ? `1px 3px 8px rgba(160,30,30,${0.25 * red})` : undefined }}>
        Spam
        {spamDot > 0 && <div style={{ width: 12, height: 12, borderRadius: 12, background: red > 0.5 ? "#fff" : P.spam, transform: `scale(${0.6 + 0.4 * spamDot})`, opacity: spamDot }} />}
      </div>
      <div style={{ position: "absolute", right: 30, top: 0, height: HEAD_H - 6, display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 36, fontWeight: 520, color: P.inkSoft }}>{label}</span>
        <Avatar initials={who.initials} tint={who.tint} size={64} />
      </div>
      <div style={{ position: "absolute", left: ux, bottom: 0, width: uw, height: 5, borderRadius: 5, background: red > 0 ? mix(P.ink, P.spam, red) : P.ink }} />
      {intro > 0 && introName && (
        <div style={{ position: "absolute", inset: 0, background: UI.surface, transform: `translateY(${-(1 - intro) * HEAD_H}px)`, display: "flex", alignItems: "center", gap: 24, padding: "0 36px" }}>
          <Avatar initials={who.initials} tint={who.tint} size={78} />
          <div style={{ fontFamily: FONT.display, fontSize: 64, fontWeight: 680, letterSpacing: "-0.035em", color: P.ink, lineHeight: 1 }}>{introName}</div>
        </div>
      )}
    </div>
  );
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + ((B[i] ?? v) - v) * t)).join(",")})`;
};

export const RowList: React.FC<{ f: number; rows: RowData[]; warnAt?: number }> = ({ f, rows, warnAt = 1e6 }) => (
  <div>
    {rows.map((row) => {
      const at = row.at ?? -1000;
      if (f < at) return null;
      const h = row.at === undefined ? 1 : tween(f, at, at + 11);
      const drop = row.at === undefined ? 0 : 1 - tween(f, at + 1, at + 13);
      const wash = row.hero ? 1 - tween(f, at + 20, at + 120, EASE.inOut) : 0;
      const away = row.outAt === undefined ? 0 : tween(f, row.outAt, row.outAt + 12, EASE.in);
      const collapse = row.outAt === undefined ? 1 : 1 - tween(f, row.outAt + 8, row.outAt + 18, EASE.inOut);
      return (
        <div key={row.key} style={{ height: h * collapse * ROW_H + (row.warn ? tween(f, warnAt, warnAt + 12) * 76 : 0), overflow: "hidden", position: "relative" }}>
          <div style={{ transform: `translate(${away * 1060}px, ${-drop * 46}px)`, opacity: 1 - drop * 0.9 }}>
            <Row row={row} wash={Math.max(0, wash)} warnP={row.warn ? tween(f, warnAt, warnAt + 12) : 0} pulse={row.pulseAt === undefined ? 1 : keys(f, [[row.pulseAt, 1], [row.pulseAt + 4, 1.12], [row.pulseAt + 12, 1]])} />
          </div>
        </div>
      );
    })}
  </div>
);

export type ViewCam = { s: number; x: number; y: number };

export const viewCam = (f: number, shots: { at: number; s: number; x: number; y: number }[], dur = 54, ease = EASE.inOut): ViewCam => {
  const [first, ...rest] = shots;
  let cur = { s: first?.s ?? 1, x: first?.x ?? 0, y: first?.y ?? 0 };
  for (const sh of rest) {
    if (f < sh.at) break;
    const p = ease(Math.min(1, (f - sh.at) / dur));
    cur = { s: cur.s + (sh.s - cur.s) * p, x: cur.x + (sh.x - cur.x) * p, y: cur.y + (sh.y - cur.y) * p };
  }
  return cur;
};

export const MailWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cam: ViewCam;
  anchor?: [number, number];
  dim?: number;
  depth?: number;
  back?: number;
  children: React.ReactNode;
  over?: React.ReactNode;
}> = ({ x, y, w, h, cam, anchor = [0, 0], dim = 0, depth = 1.5, back = 0, children, over }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 34, boxShadow: drop(depth) }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 34, overflow: "hidden", background: UI.surface, filter: dim > 0 ? `saturate(${1 - dim * 0.55}) brightness(${1 - dim * 0.03})` : undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, transformOrigin: "0 0", transform: `translate(${anchor[0]}px, ${anchor[1]}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`, filter: back > 0 ? `blur(${14 * back}px)` : undefined, opacity: 1 - 0.85 * back }}>{children}</div>
      {over}
      <div style={{ position: "absolute", inset: 0, background: `rgba(196,206,222,${0.2 * dim})`, mixBlendMode: "multiply", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 70%, rgba(214,206,192,0.16) 100%)", pointerEvents: "none" }} />
    </div>
    <div style={{ position: "absolute", inset: 0, borderRadius: 34, boxShadow: `inset 0 0 0 1px ${UI.hair}, inset 0 1.5px 0 rgba(255,255,255,0.95)`, pointerEvents: "none" }} />
  </div>
);

export const BODY = ["Quick one: how do new reps get onboarded on your team today?", "We help small sales teams get a new rep selling in their first week, without a long manual.", "Worth a quick look?"];

export const MessageView: React.FC<{
  folder: { text: string; tone: "spam" | "inbox" };
  greeting: string;
  from: React.ReactNode;
  to: string;
  warn?: string;
  extra?: React.ReactNode;
  gutter?: number;
}> = ({ folder, greeting, from, to, warn, extra, gutter = 0 }) => (
  <div style={{ fontFamily: FONT.ui, color: P.ink }}>
    <div style={{ height: 104, display: "flex", alignItems: "center", gap: 14, padding: "0 30px", borderBottom: `1px solid ${UI.hair}` }}>
      <Icon name="back" size={42} color={P.ink} stroke={2.4} />
      <div style={{ fontSize: 38, fontWeight: 640, letterSpacing: "-0.012em", color: folder.tone === "spam" ? P.spam : P.ink, flex: 1 }}>{folder.text}</div>
      <div style={{ display: "flex", gap: 34, paddingRight: 10 }}>
        <Icon name="archive" size={40} />
        <Icon name="trash" size={40} />
      </div>
    </div>
    <div style={{ padding: "0 40px" }}>
      {warn ? (
        <div style={{ marginTop: 26, height: 92, width: "fit-content", borderRadius: 20, background: P.spam, display: "flex", alignItems: "center", gap: 18, padding: "0 30px 0 24px", color: "#fff", fontSize: 37, fontWeight: 640, letterSpacing: "-0.01em", boxShadow: "2px 5px 14px rgba(160,30,30,0.28)" }}>
          <Icon name="warn" size={42} color="#fff" />
          {warn}
        </div>
      ) : (
        <div style={{ height: 118 }} />
      )}
      <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ maxWidth: 600, fontSize: 46, fontWeight: 660, letterSpacing: "-0.024em", lineHeight: 1.12 }}>{SUBJECT}</div>
      </div>
      <div style={{ marginTop: 36, display: "flex", gap: 24, alignItems: "flex-start" }}>
        <Avatar initials={PEOPLE.sam.initials} tint={PEOPLE.sam.tint} size={86} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 40, fontWeight: 660, letterSpacing: "-0.015em" }}>Sam Rivera</div>
            <Chip text={folder.text} tone={folder.tone === "spam" ? "spamSolid" : "inboxSolid"} />
            <div style={{ flex: 1 }} />
            <div style={{ fontSize: 36, color: P.inkSoft }}>now</div>
          </div>
          <div style={{ marginTop: 6, fontSize: 39, fontWeight: 450, color: P.inkSoft, letterSpacing: "-0.01em" }}>{from}</div>
          <div style={{ marginTop: 4, fontSize: 36, fontWeight: 430, color: P.inkFaint }}>{to}</div>
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 44, maxWidth: 600, fontSize: 39, lineHeight: 1.42, letterSpacing: "-0.01em", fontWeight: 430 }}>
        {gutter > 0 && <div style={{ position: "absolute", left: -27, top: 70, bottom: 6, width: 6, borderRadius: 6, background: P.inbox, opacity: 0.75, transformOrigin: "50% 0", transform: `scaleY(${gutter})` }} />}
        <div>{greeting}</div>
        {BODY.map((line, i) => (
          <div key={i} style={{ marginTop: 22 }}>
            {line}
          </div>
        ))}
        <div style={{ marginTop: 22 }}>Sam</div>
      </div>
      {extra}
    </div>
  </div>
);

export const MSG = { fromY: 398, fromH: 170, bodyY: 640 };

export const Address: React.FC<{ f: number; local: string; insert?: string; domain: string; markAt?: number; domainAt?: number }> = ({ f, local, insert, domain, markAt = 1e6, domainAt = 1e6 }) => {
  const p = tween(f, markAt, markAt + 12, EASE.inOut);
  const lift = tween(f, markAt + 2, markAt + 14);
  const d = tween(f, domainAt, domainAt + 12, EASE.inOut);
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      {local}
      {insert && (
        <span style={{ position: "relative", display: "inline-block", color: lift > 0 ? mix(P.inkSoft, P.ink, lift) : undefined, fontWeight: 450 + 190 * lift }}>
          <span style={{ position: "absolute", left: -5, right: -5, top: 2, bottom: -2, borderRadius: 9, background: "rgba(232,136,56,0.34)", transformOrigin: "0 50%", transform: `scaleX(${p})` }} />
          <span style={{ position: "absolute", left: -5, right: -5, bottom: -8, height: 5, borderRadius: 5, background: P.accent, transformOrigin: "0 50%", transform: `scaleX(${p})` }} />
          <span style={{ position: "relative" }}>{insert}</span>
        </span>
      )}
      <span style={{ position: "relative", display: "inline-block", color: d > 0 ? mix(P.inkSoft, UI.amberInk, d) : undefined, fontWeight: 450 + 150 * d }}>
        <span style={{ position: "absolute", left: -3, right: -3, bottom: -8, height: 5, borderRadius: 5, background: UI.amber, transformOrigin: "0 50%", transform: `scaleX(${d})` }} />
        <span style={{ position: "relative" }}>{domain}</span>
      </span>
    </span>
  );
};

export const SeamCaption: React.FC<{ f: number; words: Word[]; voAt: number; y: number; breaks: number[]; hide?: (f: number) => boolean }> = ({ f, words, voAt, y, breaks, hide }) => {
  if (hide?.(f)) return null;
  const t = f / 30 - voAt;
  const starts = [...breaks, words.length];
  let k = -1;
  for (let i = 0; i < breaks.length; i++) {
    const first = words[starts[i] ?? 0];
    if (first && t >= first.start - 0.1) k = i;
  }
  if (k < 0) return null;
  const from = starts[k] ?? 0;
  const to = starts[k + 1] ?? words.length;
  const chunk = words.slice(from, to);
  const lastEnd = chunk[chunk.length - 1]?.end ?? 0;
  if (k === breaks.length - 1 && t > lastEnd + 0.6) return null;
  const startF = Math.round(((chunk[0]?.start ?? 0) - 0.1 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: FONT.ui,
          fontWeight: 640,
          fontSize: 56,
          letterSpacing: "-0.022em",
          lineHeight: 1.12,
          padding: "16px 34px 18px",
          borderRadius: 70,
          background: P.ink,
          boxShadow: drop(1),
          whiteSpace: "nowrap",
          opacity: p,
          transform: `translateY(${(1 - p) * 8}px) scale(${0.97 + 0.03 * p})`,
        }}
      >
        {chunk.map((w, i) => (
          <span key={i} style={{ color: t >= w.start - 0.04 ? "#F7F4EE" : "rgba(247,244,238,0.38)" }}>
            {w.text}
            {i < chunk.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const InkBand: React.FC<{ y: number; h: number; children?: React.ReactNode }> = ({ y, h, children }) => (
  <div style={{ position: "absolute", left: -20, right: -20, top: y, height: h, background: `linear-gradient(176deg, #24242A 0%, ${P.ink} 60%, #111114 100%)`, boxShadow: `${drop(1.4)}, inset 0 1px 0 rgba(255,255,255,0.08)`, overflow: "hidden" }}>
    {children}
  </div>
);

export const ComposeSheet: React.FC<{ f: number; out: number }> = ({ f, out }) => {
  const lift = keys(f, [
    [0, 0],
    [2, 1],
    [5, 0],
  ]);
  return (
    <div style={{ position: "absolute", left: 70, top: 470 - out * 1150, width: 940, borderRadius: 30, background: "#FFFEFB", boxShadow: drop(2.4), fontFamily: FONT.ui, color: P.ink, overflow: "hidden", transform: `rotate(${-out * 2.5}deg)`, transformOrigin: "80% 0" }}>
      <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 36px", borderBottom: `1px solid ${UI.hair}`, fontSize: 38, fontWeight: 660, letterSpacing: "-0.015em" }}>New message</div>
      <div style={{ padding: "0 36px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, height: 92, borderBottom: `1px solid ${UI.hair}` }}>
          <span style={{ fontSize: 36, color: P.inkFaint, width: 150 }}>To</span>
          {["Priya Nair", "Daniel Okafor"].map((n) => (
            <span key={n} style={{ fontSize: 36, fontWeight: 560, padding: "5px 18px", borderRadius: 40, background: "#F1EDE6" }}>
              {n}
            </span>
          ))}
          <span style={{ fontSize: 36, color: P.inkFaint }}>Maya C</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, height: 92, borderBottom: `1px solid ${UI.hair}` }}>
          <span style={{ fontSize: 36, color: P.inkFaint, width: 150 }}>Subject</span>
          <span style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.012em" }}>{SUBJECT}</span>
        </div>
        <div style={{ padding: "26px 0 0", fontSize: 38, lineHeight: 1.4, color: P.ink, height: 120 }}>
          Hi {"{first_name}"},<br />
          <span style={{ color: P.inkSoft }}>{BODY[0]}</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "18px 36px 30px" }}>
        <div style={{ fontSize: 38, fontWeight: 650, color: P.paper, background: P.ink, padding: "18px 44px", borderRadius: 60, transform: `scale(${1 - lift * 0.04})` }}>Send</div>
      </div>
    </div>
  );
};

export type TeamRow = { label: string; address: string; initials: string; amberAt: number; redAt: number; clearAt: number; moved?: { at: number; address: string } };

const toneAt = (f: number, r: TeamRow): { tone: Tone; text: string; since: number } => {
  if (r.moved && f >= r.moved.at) return { tone: "neutral", text: "Moved", since: r.moved.at };
  if (f >= r.clearAt) return { tone: "inbox", text: "Delivering", since: r.clearAt };
  if (f >= r.redAt) return { tone: "spam", text: "Spam", since: r.redAt };
  if (f >= r.amberAt) return { tone: "amber", text: "At risk", since: r.amberAt };
  return { tone: "inbox", text: "Delivering", since: -1000 };
};

const WASH: Record<Tone, string> = { spamSolid: "rgba(214,59,59,0.10)", inboxSolid: "rgba(30,154,95,0)", spam: "rgba(214,59,59,0.12)", amber: "rgba(201,130,42,0.14)", inbox: "rgba(30,154,95,0)", brand: "rgba(40,112,188,0)", neutral: "rgba(23,23,27,0)" };

export const TeamCard: React.FC<{ f: number; at: number; domain: string; rows: TeamRow[]; shieldAt: number }> = ({ f, at, domain, rows, shieldAt }) => {
  const p = tween(f, at, at + 16);
  const sh = snap(f, shieldAt);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 0, borderRadius: 30, background: "#FFFEFB", boxShadow: `${drop(2)}, inset 0 0 0 1px ${UI.hair}`, fontFamily: FONT.ui, color: P.ink, overflow: "hidden", opacity: Math.min(1, p * 4), transform: `translateY(${(1 - p) * 70}px) scale(${0.97 + 0.03 * p})`, transformOrigin: "30% 100%" }}>
      <div style={{ padding: "30px 34px 24px", display: "flex", alignItems: "center", gap: 18, borderBottom: `1px solid ${UI.hair}` }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 48, fontWeight: 680, letterSpacing: "-0.025em" }}>{domain}</div>
            {f >= shieldAt && (
              <div style={{ transform: `scale(${0.6 + 0.4 * sh})`, opacity: Math.min(1, sh * 1.5) }}>
                <Icon name="shield" size={50} color={P.inbox} />
              </div>
            )}
          </div>
          <div style={{ marginTop: 4, fontSize: 36, color: P.inkSoft, letterSpacing: "-0.005em" }}>Your whole team sends from here</div>
        </div>
      </div>
      {rows.map((r) => {
        const st = toneAt(f, r);
        const pop = snap(f, st.since);
        const address = r.moved && f >= r.moved.at ? r.moved.address : r.address;
        return (
          <div key={r.label} style={{ height: 112, display: "flex", alignItems: "center", gap: 22, padding: "0 34px", borderBottom: `1px solid ${UI.hair}`, background: WASH[st.tone] }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: UI.neutral, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 620, color: P.inkSoft }}>{r.initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 40, fontWeight: 640, letterSpacing: "-0.015em", lineHeight: 1.15 }}>{r.label}</div>
              <div style={{ fontSize: 36, color: P.inkSoft, letterSpacing: "-0.01em", lineHeight: 1.2, whiteSpace: "nowrap" }}>{address}</div>
            </div>
            <div style={{ transform: `scale(${0.88 + 0.12 * pop})` }}>
              <Chip text={st.text} tone={st.tone} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tick: React.FC<{ f: number; at: number; label: string }> = ({ f, at, label }) => {
  const on = f >= at;
  const p = snap(f, at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 22px 12px 14px", borderRadius: 60, background: on ? P.inboxSoft : UI.neutral, transition: "none" }}>
      <div style={{ width: 46, height: 46, borderRadius: 46, background: on ? P.inbox : "transparent", boxShadow: on ? "none" : `inset 0 0 0 3px ${P.inkFaint}`, display: "flex", alignItems: "center", justifyContent: "center", transform: on ? `scale(${0.7 + 0.3 * p})` : undefined }}>
        {on && <Icon name="check" size={32} color="#fff" stroke={3} />}
      </div>
      <span style={{ fontSize: 38, fontWeight: 650, letterSpacing: "-0.01em", color: on ? UI.inboxInk : P.inkSoft }}>{label}</span>
    </div>
  );
};

export const HealthCard: React.FC<{ f: number; at: number; domain: string; checks: [string, number][]; toggleAt: number; curve: [number, number]; paceAt: number; healthyAt: number; setAt?: number; curveH?: number }> = ({ f, at, domain, checks, toggleAt, curve, paceAt, healthyAt, setAt = 1e6, curveH = 116 }) => {
  const p = tween(f, at, at + 16);
  if (f < at) return null;
  const tog = snap(f, toggleAt);
  const on = f >= toggleAt;
  const draw = tween(f, curve[0], curve[1], EASE.inOut);
  const healthy = f >= healthyAt;
  const hp = snap(f, healthyAt);
  const pace = f >= paceAt;
  const pp = snap(f, paceAt);
  const H = curveH;
  const path = `M 0 ${H - 12} C 160 ${H - 14}, 300 ${H * 0.8}, 430 ${H * 0.66} S 700 ${H * 0.22}, 860 10`;
  const len = getLength(path);
  const tip = getPointAtLength(path, len * draw);
  const tipX = tip?.x ?? 0;
  const tipY = tip?.y ?? H - 12;
  const setP = snap(f, setAt);
  const isSet = f >= setAt;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 0, borderRadius: 30, background: "#FFFEFB", boxShadow: `${drop(2)}, inset 0 0 0 1px ${UI.hair}`, fontFamily: FONT.ui, color: P.ink, overflow: "hidden", transform: `translateY(${(1 - p) * 700}px)` }}>
      <div style={{ height: 90, padding: "0 34px", display: "flex", alignItems: "center", background: "#F1F5FA", borderBottom: "1px solid rgba(40,112,188,0.12)" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 54, width: "auto", display: "block" }} />
        <div style={{ flex: 1 }} />
        {isSet ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: P.brand, fontSize: 36, fontWeight: 640, letterSpacing: "-0.01em", opacity: Math.min(1, setP * 1.5), transform: `translateY(${(1 - setP) * 6}px)` }}>
            <Icon name="check" size={34} color={P.brand} stroke={3} />
            Set up for you
          </div>
        ) : (
          <div style={{ fontSize: 36, color: P.inkSoft, letterSpacing: "-0.005em" }}>Sending domain</div>
        )}
      </div>
      <div style={{ padding: "20px 34px 18px", display: "flex", alignItems: "center", gap: 18, borderBottom: `1px solid ${UI.hair}` }}>
        <div style={{ flex: 1, minWidth: 0, fontSize: 50, fontWeight: 700, letterSpacing: "-0.028em", lineHeight: 1.1 }}>{domain}</div>
        <div style={{ transform: healthy ? `scale(${0.85 + 0.15 * hp})` : undefined, boxShadow: healthy ? "1px 4px 10px rgba(20,110,60,0.25)" : undefined, borderRadius: 60 }}>
          <Chip text={healthy ? "Healthy" : "Setting up"} tone={healthy ? "inboxSolid" : "neutral"} size={42} />
        </div>
      </div>
      <div style={{ padding: "20px 34px", display: "flex", gap: 16, borderBottom: `1px solid ${UI.hair}` }}>
        {checks.map(([label, t]) => (
          <Tick key={label} f={f} at={t} label={label} />
        ))}
      </div>
      <div style={{ padding: "18px 34px 4px", display: "flex", alignItems: "center" }}>
        <div style={{ flex: 1, fontSize: 40, fontWeight: 640, letterSpacing: "-0.015em" }}>Warm-up</div>
        <div style={{ width: 104, height: 60, borderRadius: 60, background: on ? mix("#D9D5CE", P.brand, Math.min(1, tog)) : "#D9D5CE", position: "relative" }}>
          <div style={{ position: "absolute", top: 5, left: 5 + 44 * (on ? Math.min(1.04, tog) : 0), width: 50, height: 50, borderRadius: 50, background: "#fff", boxShadow: "1px 2px 4px rgba(20,18,30,0.22)" }} />
        </div>
      </div>
      <div style={{ padding: "4px 34px 12px" }}>
        <svg viewBox={`0 0 860 ${H}`} style={{ display: "block", overflow: "visible", width: "100%", height: "auto" }}>
          <defs>
            <clipPath id="hc-clip">
              <rect x={0} y={0} width={tipX} height={H} />
            </clipPath>
          </defs>
          <path d={path} fill="none" stroke={P.brand} strokeOpacity={0.22} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
          <path d={`${path} L 860 ${H} L 0 ${H} Z`} fill="rgba(40,112,188,0.10)" clipPath="url(#hc-clip)" />
          <path d={path} fill="none" stroke={P.brand} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
          {draw > 0.02 && <circle cx={tipX} cy={tipY} r={10} fill="#fff" stroke={P.brand} strokeWidth={5} />}
        </svg>
      </div>
      <div style={{ padding: "14px 34px 20px", display: "flex", alignItems: "center", borderTop: `1px solid ${UI.hair}` }}>
        <div style={{ flex: 1, fontSize: 40, fontWeight: 640, letterSpacing: "-0.015em" }}>Sending pace</div>
        <div style={{ opacity: pace ? 1 : 0, transform: `scale(${pace ? 0.85 + 0.15 * pp : 0.9})` }}>
          <Chip text="Safe" tone="inbox" size={38} />
        </div>
      </div>
    </div>
  );
};

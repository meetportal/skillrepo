import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/159-english-versus-split/words.json";
import {
  Avatar,
  type Cam,
  clamp01,
  Crumple,
  DayCard,
  Divider,
  Founder,
  Glyph,
  Laptop,
  lerp,
  MiniCursor,
  Mug,
  Notebook,
  NotifyCard,
  Paper,
  PaperCup,
  Plant,
  pop,
  Preload,
  prog,
  Room,
  SCREEN,
  ScreenBar,
  SideCaption,
  sideTint,
  SideWindow,
  soft,
  Stage,
  StickyNote,
  Toggle,
  type Tone,
  UI,
} from "../kits/split-desks-pro";
import { EASE, FONT, Grain, keys, typeTimes, Vignette, type Word } from "../kits/premium";
import { BRAND, CTA, DAY_AT, FLIPS, FRI, HOOK, L1, MOVE, R1, SAME, SIDES, TUE, VO_AT, WED } from "./timing";

const W = words as (Word & { line: number })[];
const lineWords = (lines: number[]) => W.filter((x) => lines.includes(x.line));

const SEARCH = "how to get out of spam";
const SEARCH_TIMES = typeTimes(SEARCH, FRI.googling - 2, 21, "q159");
const BODY = "Hi Priya, quick question";
const BODY_TIMES = typeTimes(BODY, SAME.same - 4, 17, "b159");

const dayOf = (f: number) => DAY_AT.filter((d) => f >= d).length;

const WIDE = 1.06;
const HERO = 1.45;

const baseScale = (f: number) => {
  let s = 1 + 0.01 * prog(f, 0, 118, EASE.inOut);
  if (f >= L1.left - 6) s = lerp(1.01, 1.03, prog(f, L1.left - 6, L1.left + 44, EASE.inOut)) + Math.max(0, f - L1.left - 44) * 0.00003;
  for (const d of DAY_AT) if (f >= d) s = 1 + 0.025 * prog(f, d + 6, d + 76, EASE.inOut) + Math.max(0, f - d - 76) * 0.00003;
  return s;
};

const camAt = (f: number): Cam => {
  let s = baseScale(f);
  if (f >= MOVE.typing) s = lerp(baseScale(MOVE.typing), 0.985, prog(f, MOVE.typing, MOVE.typing + 40, EASE.inOut));
  if (f >= MOVE.slide) s = lerp(0.985, WIDE, prog(f, MOVE.slide, MOVE.slideEnd, EASE.inOut)) + Math.max(0, f - MOVE.slideEnd) * 0.0003;
  let oy = 0;
  if (f >= MOVE.hero) {
    const p = prog(f, MOVE.hero, MOVE.hero + 46, EASE.inOut);
    s = lerp(WIDE + (MOVE.hero - MOVE.slideEnd) * 0.0003, HERO, p) + Math.max(0, f - MOVE.hero - 46) * 0.00025;
    oy = -87 * p;
  }
  return { s, m: 0, oy };
};

const dimOf = (f: number, me: -1 | 1) => {
  const val = (side: number) => (side === -me ? 0.3 : 0);
  const i = SIDES.findIndex((x) => f >= x.from && f < x.to);
  if (i < 0) return 0;
  const cur = SIDES[i]!;
  const prev = i > 0 ? SIDES[i - 1]! : cur;
  return lerp(val(prev.side), val(cur.side), prog(f, cur.from, cur.from + 10, EASE.inOut));
};

const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; weight?: number; family?: string; style?: React.CSSProperties }> = ({ x, y, text, size = 44, color = UI.ink, weight = 600, family = FONT.ui, style }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: family, fontWeight: weight, fontSize: size, color, letterSpacing: "-0.025em", lineHeight: 1.1, whiteSpace: "nowrap", ...style }}>{text}</div>
);

const Rule: React.FC<{ y: number }> = ({ y }) => <div style={{ position: "absolute", left: 24, right: 24, top: y, height: 3, background: UI.line }} />;

const Compose: React.FC<{ f: number; tone: Tone; domain: string; count: string; clickAt: number }> = ({ f, tone, domain, count, clickAt }) => {
  const press = f >= clickAt && f < clickAt + 6 ? 1 - Math.abs(f - clickAt - 2) / 4 : 0;
  const hot = tone === "cool";
  const cx = keys(f, [
    [0, 380],
    [clickAt - 14, 380],
    [clickAt - 2, 320],
  ]);
  const cy = keys(f, [
    [0, 800],
    [clickAt - 14, 800],
    [clickAt - 2, 770],
  ]);
  return (
    <>
      <ScreenBar title="New campaign" icon="mail" />
      <Label x={24} y={102} text="From" color={UI.mute} weight={560} />
      <Label x={24} y={152} text={domain} size={54} weight={720} style={{ letterSpacing: "-0.035em" }} />
      <Rule y={236} />
      <Label x={24} y={262} text="To" color={UI.mute} weight={560} />
      <div style={{ position: "absolute", left: 24, top: 316, height: 84, padding: "0 26px", borderRadius: 42, background: hot ? UI.redSoft : UI.greenSoft, border: `3px solid ${hot ? "rgba(214,59,59,0.5)" : "rgba(30,154,95,0.5)"}`, display: "flex", alignItems: "center", fontFamily: FONT.ui, fontWeight: 720, fontSize: 54, color: hot ? "#B42E2E" : "#17663F", letterSpacing: "-0.03em" }}>{count}</div>
      <Rule y={436} />
      <Label x={24} y={462} text="Subject" color={UI.mute} weight={560} />
      <Label x={24} y={514} text="quick question" size={54} weight={640} />
      <div style={{ position: "absolute", left: 24, top: 720, width: SCREEN.w - 48, height: 122, borderRadius: 26, background: press > 0 || f >= clickAt + 4 ? "#1E5C9E" : UI.blue, transform: `scale(${1 - press * 0.03})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, boxShadow: "0 8px 18px rgba(40,112,188,0.3)" }}>
        <svg width={54} height={54} viewBox="0 0 24 24">
          <path d="M3 11.5 L21 3.5 L14.5 21 L11.5 13 Z" fill="#fff" />
        </svg>
        <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 64, color: "#fff", letterSpacing: "-0.03em" }}>Send</div>
      </div>
      <MiniCursor x={cx} y={cy} press={press} />
    </>
  );
};

const LeftSending: React.FC<{ f: number }> = ({ f }) => {
  const t = prog(f, MOVE.send + 6, L1.domain + 14, (x) => Math.pow(x, 1.5));
  const n = Math.round(500 * t);
  const done = n >= 500;
  const blink = Math.floor(f / 6) % 2 === 0;
  return (
    <>
      <ScreenBar title="Sending" icon="mail" right={<div style={{ width: 30, height: 30, borderRadius: 15, background: UI.red, opacity: done || blink ? 1 : 0.35 }} />} />
      <Label x={24} y={102} text="from" color={UI.mute} weight={560} />
      <Label x={24} y={152} text="willowrig.co" size={58} weight={720} />
      <div style={{ position: "absolute", left: 0, width: SCREEN.w, top: 262, textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 270, lineHeight: 1, letterSpacing: "-0.055em", color: UI.ink, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <Label x={0} y={556} text={done ? "sent in one go" : "sending now"} size={52} color={done ? "#B42E2E" : UI.mute} weight={680} style={{ width: SCREEN.w, textAlign: "center" }} />
      <div style={{ position: "absolute", left: 24, right: 24, top: 660, height: 28, borderRadius: 14, background: UI.line, overflow: "hidden" }}>
        <div style={{ width: `${t * 100}%`, height: "100%", background: UI.red }} />
      </div>
      <Label x={0} y={736} text="to 500 contacts" size={50} color={UI.ink} weight={620} style={{ width: SCREEN.w, textAlign: "center" }} />
    </>
  );
};

const LeftResults: React.FC<{ f: number }> = ({ f }) => {
  const wow = pop(f, TUE.wow);
  const zero = pop(f, TUE.sends + 2);
  const draw = prog(f, DAY_AT[0]!, DAY_AT[0]! + 50, EASE.inOut);
  return (
    <>
      <ScreenBar title="Results" icon="chart" />
      <Label x={28} y={104} text="Sent" size={52} color={UI.mute} weight={600} />
      <div style={{ position: "absolute", left: 22, top: 160, fontFamily: FONT.display, fontWeight: 740, fontSize: 200, lineHeight: 1, letterSpacing: "-0.055em", color: UI.ink, transform: `scale(${1 + (wow > 0 ? Math.max(0, 1.15 - wow) * 0.5 : 0)})`, transformOrigin: "20% 60%" }}>500</div>
      <div style={{ position: "absolute", left: 16, top: 386, width: SCREEN.w - 32, height: 250, borderRadius: 28, background: zero > 0 ? UI.redSoft : "transparent", border: zero > 0 ? `4px solid ${UI.red}` : "4px solid transparent", transform: `scale(${zero > 0 ? 0.92 + Math.min(1.1, zero) * 0.08 : 1})` }} />
      <Label x={40} y={404} text="Replies" size={52} color={zero > 0 ? "#B42E2E" : UI.mute} weight={650} />
      <div style={{ position: "absolute", left: 36, top: 456, fontFamily: FONT.display, fontWeight: 740, fontSize: 170, lineHeight: 1, letterSpacing: "-0.05em", color: UI.red }}>0</div>
      <svg width={SCREEN.w} height={190} viewBox="0 0 496 190" style={{ position: "absolute", left: 0, top: 660 }}>
        <path d="M 24 176 H 472" stroke={UI.line} strokeWidth={3} />
        <path d="M 24 170 C 130 166 200 150 260 110 S 390 24 472 14" stroke={UI.blue} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        <path d="M 24 170 H 472" stroke={UI.red} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      </svg>
    </>
  );
};

const LeftBounce: React.FC<{ f: number }> = ({ f }) => {
  const hl = prog(f, WED.invoices - 2, WED.invoices + 10);
  const ban = pop(f, WED.bouncing);
  const rows = [
    { title: "Invoice: Linden", to: "to Daniel Okafor" },
    { title: "Invoice: Kestrel", to: "to Priya Nair" },
    { title: "Invoice: Harbor", to: "to Maya Chen" },
    { title: "Invoice: Birch", to: "to Arjun Mehta" },
  ];
  return (
    <>
      <ScreenBar title="Outbox" icon="inbox" />
      {rows.map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 12, top: 94 + i * 192, width: SCREEN.w - 24, height: 178, borderRadius: 20, background: ban > 0 ? "#FFF1F0" : hl > 0 ? `rgba(252,235,217,${hl})` : "#fff", border: `3px solid ${ban > 0 ? "rgba(214,59,59,0.45)" : UI.line}`, borderLeft: `12px solid ${ban > 0 ? UI.red : hl > 0 ? UI.amber : UI.line}`, boxSizing: "border-box", padding: "22px 18px" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 52, color: UI.ink, letterSpacing: "-0.035em", lineHeight: 1.1, whiteSpace: "nowrap" }}>{r.title}</div>
          <div style={{ marginTop: 6, fontFamily: FONT.ui, fontWeight: 560, fontSize: 48, color: "#4A515C", letterSpacing: "-0.03em", lineHeight: 1.1, whiteSpace: "nowrap" }}>{r.to}</div>
        </div>
      ))}
      {ban > 0 ? (
        <div style={{ position: "absolute", left: -50, top: 340, width: SCREEN.w + 100, height: 170, background: UI.red, transform: `rotate(-8deg) scale(${1.5 - Math.min(1.08, ban) * 0.5})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 28px rgba(120,20,20,0.45)", opacity: clamp01(ban * 3) }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 96, color: "#fff", letterSpacing: "0" }}>BOUNCED</div>
        </div>
      ) : null}
    </>
  );
};

const LeftSearch: React.FC<{ f: number }> = ({ f }) => {
  let n = 0;
  while (n < SEARCH_TIMES.length && SEARCH_TIMES[n]! <= f) n++;
  const text = SEARCH.slice(0, n);
  const done = n >= SEARCH.length;
  const doneAt = SEARCH_TIMES[SEARCH_TIMES.length - 1]!;
  const caretOn = !done || Math.floor(f / 15) % 2 === 0;
  const results = ["Stuck in spam?", "Why no replies?", "Fix spam fast"];
  return (
    <>
      <ScreenBar title="Search" icon="search" />
      <div style={{ position: "absolute", left: 18, top: 104, width: SCREEN.w - 36, height: 300, borderRadius: 30, border: "4px solid #9DB4CC", background: "#fff", boxShadow: "0 0 0 7px rgba(40,112,188,0.12)" }}>
        <div style={{ position: "absolute", left: 22, top: 30 }}>
          <Glyph name="search" size={54} color={UI.mute} />
        </div>
        <div style={{ position: "absolute", left: 92, top: 22, width: 340, fontFamily: FONT.ui, fontWeight: 650, fontSize: 60, lineHeight: 1.18, letterSpacing: "-0.03em", color: UI.ink }}>
          {text}
          <span style={{ display: "inline-block", width: 5, height: 62, background: UI.blue, verticalAlign: "-10px", marginLeft: 3, opacity: caretOn ? 1 : 0 }} />
        </div>
      </div>
      {results.map((r, i) => {
        const p = prog(f, doneAt + 6 + i * 6, doneAt + 16 + i * 6);
        return (
          <div key={i} style={{ position: "absolute", left: 28, top: 452 + i * 104, opacity: p, transform: `translateY(${(1 - p) * 12}px)`, fontFamily: FONT.ui, fontWeight: 680, fontSize: 52, color: UI.blue, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>{r}</div>
        );
      })}
      {f < doneAt + 6 ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 28, top: 468 + i * 104, width: [340, 300, 260][i], height: 32, borderRadius: 16, background: "#E8ECF1" }} />) : null}
    </>
  );
};

const SameCompose: React.FC<{ f: number; tone: Tone; domain: string }> = ({ f, tone, domain }) => {
  let n = 0;
  while (n < BODY_TIMES.length && BODY_TIMES[n]! <= f) n++;
  const hl = prog(f, SAME.different, SAME.different + 10);
  const bad = tone === "cool";
  return (
    <>
      <ScreenBar title="New email" icon="mail" />
      <Label x={24} y={102} text="From" color={UI.mute} weight={560} />
      <div style={{ position: "absolute", left: 10, top: 146, height: 88, width: (bad ? 420 : 476) * hl + 4, borderRadius: 20, background: bad ? UI.redSoft : UI.greenSoft, border: hl > 0 ? `4px solid ${bad ? UI.red : UI.green}` : "none", opacity: hl > 0 ? 1 : 0 }} />
      <Label x={24} y={156} text={domain} size={54} weight={720} color={hl > 0.5 ? (bad ? "#B42E2E" : "#17663F") : UI.ink} style={{ letterSpacing: "-0.035em" }} />
      {bad && hl > 0.5 ? (
        <div style={{ position: "absolute", left: 360, top: 160 }}>
          <svg width={60} height={60} viewBox="0 0 24 24">
            <circle cx={12} cy={12} r={11} fill={UI.red} />
            <path d="M8 8 L16 16 M16 8 L8 16" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" />
          </svg>
        </div>
      ) : null}
      <Rule y={262} />
      <div style={{ position: "absolute", left: 24, top: 292, width: SCREEN.w - 48, fontFamily: FONT.ui, fontWeight: 560, fontSize: 60, lineHeight: 1.2, letterSpacing: "-0.03em", color: UI.ink }}>
        {BODY.slice(0, n)}
        <span style={{ display: "inline-block", width: 5, height: 62, background: UI.blue, verticalAlign: "-10px", marginLeft: 3, opacity: n < BODY.length || Math.floor(f / 15) % 2 === 0 ? 1 : 0 }} />
      </div>
    </>
  );
};

const RightSending: React.FC<{ f: number }> = ({ f }) => {
  const badge = soft(f, R1.separate - 4);
  const t = prog(f, MOVE.rsend + 10, R1.weeks + 14, EASE.inOut);
  const n = Math.floor(20 * t);
  const grow = prog(f, R1.warming - 4, R1.weeks + 6, EASE.inOut);
  return (
    <>
      <ScreenBar title="Sending" icon="mail" right={<div style={{ width: 30, height: 30, borderRadius: 15, background: UI.green }} />} />
      <Label x={24} y={102} text="from" color={UI.mute} weight={560} />
      <Label x={24} y={152} text="trywillowrig.com" size={54} weight={720} style={{ letterSpacing: "-0.035em" }} />
      <div style={{ position: "absolute", left: 24, top: 256, height: 92, padding: "0 28px 0 18px", borderRadius: 46, background: UI.greenSoft, border: "3px solid rgba(30,154,95,0.45)", display: "flex", alignItems: "center", gap: 10, opacity: clamp01(badge * 1.5), transform: `scale(${0.85 + badge * 0.15})`, transformOrigin: "0 50%" }}>
        <Glyph name="flame" size={56} color={UI.amber} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 740, fontSize: 56, color: "#17663F", letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>Warmed up</div>
      </div>
      <svg width={448} height={170} viewBox="0 0 448 170" style={{ position: "absolute", left: 24, top: 380 }}>
        <path d="M 0 166 H 448" stroke={UI.line} strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const h = (30 + i * 24) * clamp01(grow * 1.7 - i * 0.14);
          return <rect key={i} x={8 + i * 74} y={164 - h} width={52} height={h} rx={10} fill={i < 3 ? "#F0B067" : UI.green} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 24, top: 590, display: "flex", alignItems: "center", gap: 24 }}>
        <svg width={130} height={130} viewBox="0 0 130 130">
          <circle cx={65} cy={65} r={52} stroke={UI.line} strokeWidth={16} fill="none" />
          <circle cx={65} cy={65} r={52} stroke={UI.green} strokeWidth={16} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} transform="rotate(-90 65 65)" strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 110, color: UI.ink, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {n}
          <span style={{ fontFamily: FONT.ui, fontWeight: 620, fontSize: 60, color: UI.mute, letterSpacing: "-0.03em" }}> sent</span>
        </div>
      </div>
      <Label x={24} y={760} text="to 20 contacts" size={50} weight={620} />
    </>
  );
};

const REPLIES = [
  { at: TUE.one, name: "Priya Nair", text: "Happy to chat!", letter: "P", color: "#7C5CBF" },
  { at: WED.three, name: "Daniel Okafor", text: "Send me details.", letter: "D", color: "#2E8B9A" },
  { at: WED.replies + 6, name: "Maya Chen", text: "Free next week?", letter: "M", color: "#C0567A" },
];

const RightInbox: React.FC<{ f: number }> = ({ f }) => {
  const arrived = REPLIES.filter((r) => f >= r.at);
  const count = arrived.length;
  const shiftFor = (afterAt: number) => REPLIES.filter((r) => r.at > afterAt).reduce((a, r) => a + soft(f, r.at) * 212, 0);
  const countPop = count ? pop(f, arrived[count - 1]!.at) : 0;
  const empty = 1 - (count ? soft(f, REPLIES[0]!.at) : 0);
  return (
    <>
      <ScreenBar
        title="Inbox"
        icon="inbox"
        right={count ? <div style={{ minWidth: 64, height: 58, borderRadius: 29, background: UI.green, color: "#fff", fontFamily: FONT.ui, fontWeight: 740, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 12px", transform: `scale(${0.8 + Math.min(1.15, countPop) * 0.2})` }}>{count}</div> : null}
      />
      {empty > 0.01 ? (
        <div style={{ position: "absolute", left: 0, top: 300, width: SCREEN.w, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: empty }}>
          <Glyph name="inbox" size={130} color="#B7BEC8" />
          <div style={{ fontFamily: FONT.ui, fontWeight: 620, fontSize: 52, color: "#8A919C", letterSpacing: "-0.03em" }}>No replies yet</div>
        </div>
      ) : null}
      {REPLIES.map((r) => (f >= r.at ? <NotifyCard key={r.name} name={r.name} text={r.text} letter={r.letter} color={r.color} y={98 + shiftFor(r.at)} p={soft(f, r.at)} hot={1 - prog(f, r.at + 30, r.at + 60)} /> : null))}
    </>
  );
};

const BLOCKS = [
  { col: 3, row: 0, at: MOVE.calendar + 14, gold: true },
  { col: 0, row: 0, at: FRI.booking - 6 },
  { col: 1, row: 1, at: FRI.booking },
  { col: 2, row: 0, at: FRI.booking + 5 },
  { col: 4, row: 1, at: FRI.calls },
  { col: 0, row: 1, at: FRI.calls + 5 },
  { col: 2, row: 1, at: FRI.calls + 10 },
];

const RightCalendar: React.FC<{ f: number }> = ({ f }) => {
  const card = soft(f, MOVE.calendar + 6);
  const colW = (SCREEN.w - 24) / 5;
  return (
    <>
      <ScreenBar title="Calendar" icon="cal" />
      {["M", "T", "W", "T", "F"].map((d, i) => (
        <div key={i} style={{ position: "absolute", left: 12 + i * colW, top: 94, width: colW, height: 72, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 70, height: 66, borderRadius: 33, background: i === 3 ? UI.gold : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 740, fontSize: 50, color: i === 3 ? "#fff" : UI.mute }}>{d}</div>
        </div>
      ))}
      {[0, 1].map((row) => [0, 1, 2, 3, 4].map((col) => <div key={`${row}-${col}`} style={{ position: "absolute", left: 12 + col * colW + 5, top: 176 + row * 112, width: colW - 10, height: 100, borderRadius: 16, border: `3px dashed ${UI.line}` }} />))}
      {BLOCKS.map((b, i) => {
        const p = pop(f, b.at);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 12 + b.col * colW + 5, top: 176 + b.row * 112, width: colW - 10, height: 100, borderRadius: 16, background: b.gold ? UI.gold : UI.green, transform: `scale(${Math.min(1.08, p)})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px rgba(20,24,32,0.15)" }}>
            <Glyph name="phone" size={46} color="#fff" />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 12, top: 418 + (1 - card) * 300, width: SCREEN.w - 24, height: 300, borderRadius: 24, background: "#FFF6E2", border: `4px solid ${UI.gold}`, boxShadow: "0 -4px 18px rgba(20,24,32,0.12)", padding: "20px 18px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar letter="S" color="#D9822B" size={84} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 740, fontSize: 52, color: UI.ink, letterSpacing: "-0.035em", lineHeight: 1.05, whiteSpace: "nowrap" }}>Sophie Turner</div>
        </div>
        <div style={{ marginTop: 18, fontFamily: FONT.ui, fontWeight: 680, fontSize: 54, color: "#5A3A10", letterSpacing: "-0.035em", lineHeight: 1.12, whiteSpace: "nowrap" }}>Booked Thursday!</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 52, color: "#5A3A10", letterSpacing: "-0.035em", lineHeight: 1.12, whiteSpace: "nowrap" }}>Bringing my team.</div>
      </div>
    </>
  );
};

const RightPanel: React.FC<{ f: number }> = ({ f }) => {
  const rows = [
    { icon: "check", color: UI.green, text: "trywillowrig.com", at: MOVE.panel + 6, extra: null as React.ReactNode },
    { icon: "flame", color: UI.amber, text: "Warm-up on", at: MOVE.panel + 14, extra: <Toggle on={prog(f, MOVE.panel + 18, MOVE.panel + 26)} /> },
    { icon: "shield", color: UI.green, text: "Main domain safe", at: MOVE.panel + 22, extra: null },
  ];
  const ok = soft(f, MOVE.panel + 34);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN.w, height: 120, background: "#fff", borderBottom: `3px solid ${UI.line}`, display: "flex", alignItems: "center", padding: "0 26px" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
      </div>
      {rows.map((r, i) => {
        const p = soft(f, r.at);
        return (
          <div key={i} style={{ position: "absolute", left: 12, top: 148 + i * 150, width: SCREEN.w - 24, height: 132, borderRadius: 22, background: i === 0 ? UI.greenSoft : "#fff", border: `3px solid ${i === 0 ? "rgba(30,154,95,0.45)" : UI.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, padding: "0 14px", opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * 30}px)` }}>
            <Glyph name={r.icon} size={50} color={r.color} />
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 720, fontSize: 46, color: UI.ink, letterSpacing: "-0.04em", whiteSpace: "nowrap" }}>{r.text}</div>
            {r.extra}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 12, top: 612, width: SCREEN.w - 24, height: 160, borderRadius: 26, background: UI.green, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: clamp01(ok * 1.5), transform: `scale(${0.9 + ok * 0.1})` }}>
        <Glyph name="check" size={70} color="#fff" />
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 76, color: "#fff", letterSpacing: "-0.04em" }}>All set</div>
      </div>
    </>
  );
};

const RightCta: React.FC<{ f: number }> = ({ f }) => {
  const s1 = soft(f, CTA.start - 7);
  const s2 = soft(f, CTA.free - 2);
  const btn = pop(f, CTA.url - 4);
  const click = CTA.url + 8;
  const press = f >= click && f < click + 6 ? 1 - Math.abs(f - click - 2) / 4 : 0;
  const payWords = ["Pay", "once", "it", "works."];
  const payAt = [CTA.pay, CTA.once, CTA.once + 10, CTA.works];
  const under = prog(f, CTA.works + 2, CTA.works + 16, EASE.inOut);
  const curX = keys(f, [
    [MOVE.hero, 430],
    [CTA.url - 6, 430],
    [click - 2, 400],
  ]);
  const curY = keys(f, [
    [MOVE.hero, 700],
    [CTA.url - 6, 700],
    [click - 2, 560],
  ]);
  const word = (wd: string, p: number, extra: React.CSSProperties = {}) => (
    <div style={{ opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 30}px)`, ...extra }}>{wd}</div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #FFFDF8 0%, #FBF3E6 100%)" }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 30, top: 54, width: 250 }} />
      <div style={{ position: "absolute", left: 26, top: 130, fontFamily: FONT.display, fontWeight: 740, fontSize: 168, letterSpacing: "-0.055em", color: UI.ink, lineHeight: 0.95 }}>
        {word("Start", s1)}
        {word("free", s2)}
      </div>
      <div style={{ position: "absolute", left: 26, top: 490, height: 116, padding: "0 30px", borderRadius: 28, background: press > 0 || f > click + 4 ? "#1E5C9E" : UI.blue, display: "flex", alignItems: "center", transform: `scale(${(btn > 0 ? 0.8 + Math.min(1.06, btn) * 0.2 : 0) * (1 - press * 0.04)})`, transformOrigin: "0 50%", boxShadow: "0 10px 22px rgba(40,112,188,0.35)" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 64, color: "#fff", letterSpacing: "-0.03em" }}>mailinfra.co</div>
      </div>
      <div style={{ position: "absolute", left: 26, top: 640, width: SCREEN.w - 40, display: "flex", flexWrap: "wrap", columnGap: 20, fontFamily: FONT.display, fontWeight: 680, fontSize: 80, letterSpacing: "-0.045em", color: UI.ink, lineHeight: 1.06 }}>
        {payWords.map((wd, i) => {
          const p = soft(f, payAt[i]! - 2);
          return (
            <span key={wd} style={{ position: "relative", display: "inline-block", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 16}px)`, color: i === 3 ? UI.green : UI.ink }}>
              {wd}
              {i === 3 ? <span style={{ position: "absolute", left: 0, bottom: -2, height: 9, borderRadius: 5, width: `${under * 100}%`, background: UI.green }} /> : null}
            </span>
          );
        })}
      </div>
      {f >= CTA.url - 8 ? <MiniCursor x={curX} y={curY} press={press} /> : null}
    </div>
  );
};

const LeftScreen: React.FC<{ f: number }> = ({ f }) => {
  if (f < MOVE.send + 5) return <Compose f={f} tone="cool" domain="willowrig.co" count="500 contacts" clickAt={MOVE.send} />;
  if (f < DAY_AT[0]!) return <LeftSending f={f} />;
  if (f < DAY_AT[1]!) return <LeftResults f={f} />;
  if (f < DAY_AT[2]!) return <LeftBounce f={f} />;
  if (f < MOVE.typing) return <LeftSearch f={f} />;
  return <SameCompose f={f} tone="cool" domain="willowrig.co" />;
};

const RightScreen: React.FC<{ f: number }> = ({ f }) => {
  if (f < MOVE.rsend + 5) return <Compose f={f} tone="warm" domain="trywillowrig.com" count="20 contacts" clickAt={MOVE.rsend} />;
  if (f < DAY_AT[0]!) return <RightSending f={f} />;
  if (f < MOVE.calendar) return <RightInbox f={f} />;
  if (f < MOVE.typing) return <RightCalendar f={f} />;
  if (f < MOVE.panel) return <SameCompose f={f} tone="warm" domain="trywillowrig.com" />;
  if (f < CTA.start - 3) return <RightPanel f={f} />;
  return <RightCta f={f} />;
};

const LeftDesk: React.FC<{ f: number }> = ({ f }) => {
  const d = dayOf(f);
  const keysLeft = [...SEARCH_TIMES, ...BODY_TIMES];
  return (
    <>
      <Room tone="cool" level={d} f={f} />
      <StickyNote x={-178} y={218} rot={-5} text="ship it" tone="cool" size={160} />
      {d >= 1 ? <StickyNote x={-30} y={230} rot={7} color="#F7A6B8" text="why?" tone="cool" size={140} /> : null}
      <Laptop tone="cool" f={f} keyTimes={keysLeft}>
        <LeftScreen f={f} />
      </Laptop>
      <Paper x={lerp(0, 14, clamp01(d))} y={1600} w={220} h={260} rot={d >= 1 ? 9 : 2} tone="cool" mark={d >= 2} />
      {d >= 1 ? <div style={{ position: "absolute", left: -280, top: 1560, width: 120, height: 44, borderRadius: "50%", border: "6px solid rgba(92,60,34,0.45)" }} /> : null}
      <Mug x={-222} y={1480} tone="cool" f={f} full={d === 0} handle={-1} />
      {d >= 2 ? <PaperCup x={226} y={1470} tone="cool" tipped={d >= 3 ? 1 : 0} /> : null}
      {d >= 2 ? <StickyNote x={-4} y={1510} rot={-7} color="#F7A6B8" text="help" tone="cool" size={150} /> : null}
      {d >= 2 ? <Crumple x={70} y={1720} r={40} tone="cool" /> : null}
      {d >= 3 ? <Crumple x={-80} y={1760} r={34} tone="cool" /> : null}
      {d >= 3 ? <StickyNote x={10} y={1640} rot={8} color="#FF8C7A" text="spam?!" tone="cool" size={160} /> : null}
      <Founder tone="cool" f={f} keyTimes={keysLeft} lean={-40} />
    </>
  );
};

const RightDesk: React.FC<{ f: number }> = ({ f }) => {
  const d = dayOf(f);
  const tidy = [0, 0.55, 0.85, 1][d]!;
  return (
    <>
      <Room tone="warm" level={d} f={f} />
      <Plant x={212} y={372} f={f} grow={0.9 + d * 0.06} />
      {d >= 2 ? <StickyNote x={90} y={226} rot={-3} color="#BFE3C0" text="calls" tone="warm" size={150} /> : null}
      <Laptop tone="warm" f={f} keyTimes={BODY_TIMES}>
        <RightScreen f={f} />
      </Laptop>
      <Paper x={-250} y={1700} rot={-2} tone="warm" />
      <Paper x={lerp(60, 250, tidy)} y={lerp(1560, 1700, tidy)} rot={lerp(-26, -3, tidy)} tone="warm" />
      <Notebook x={lerp(-24, 0, tidy)} y={lerp(1680, 1640, tidy)} rot={lerp(18, 0, tidy)} tone="warm" open={d >= 3} />
      <Mug x={222} y={1480} tone="warm" f={f} full handle={1} color="#F4EDE2" />
      <Founder tone="warm" f={f} keyTimes={BODY_TIMES} lean={40} />
    </>
  );
};

export const SameMonday: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const D = 540 * (1 - prog(f, MOVE.slide, MOVE.slideEnd, EASE.inOut));
  const Dprev = 540 * (1 - prog(f - 1, MOVE.slide, MOVE.slideEnd, EASE.inOut));
  const lift = prog(f, MOVE.slide - 2, MOVE.slide + 18, EASE.in) * 400;
  const capY = 1264;
  return (
    <Stage>
      <SideWindow x0={0} x1={D} cam={cam} mirror={-1} dim={dimOf(f, -1)} tint={sideTint("cool", dayOf(f), f, dayOf(f) >= 3 && f < MOVE.typing)}>
        <LeftDesk f={f} />
      </SideWindow>
      <SideWindow x0={D} x1={1080} cam={cam} mirror={1} dim={dimOf(f, 1)} tint={sideTint("warm", dayOf(f), f)}>
        <RightDesk f={f} />
      </SideWindow>
      {D > 1 ? <Divider x={D} speed={D - Dprev} /> : null}
      {lift < 390 ? <DayCard f={f} labels={["MONDAY", "TUESDAY", "WEDNESDAY", "FRIDAY"]} flips={FLIPS} x={D} y={196} w={420} h={112} lift={lift} /> : null}
      <SideCaption f={f} words={lineWords([0])} voAt={VO_AT} cx={540} width={960} y={capY} max={4} />
      <SideCaption f={f} words={lineWords([1, 3, 5, 7])} voAt={VO_AT} cx={270} width={510} y={capY} />
      <SideCaption f={f} words={lineWords([2, 4, 6, 8])} voAt={VO_AT} cx={810} width={510} y={capY} />
      <SideCaption f={f} words={lineWords([9, 10])} voAt={VO_AT} cx={540} width={960} y={capY} max={4} to={MOVE.hero} />
      <Vignette strength={0.32} />
      <Grain f={f} opacity={0.12} />
      <Preload />
    </Stage>
  );
};

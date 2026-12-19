import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS } from "../../lib/brand";
import { clamp, expoIn, expoOut, hexMix, inOut, mix, pop } from "../../v3/motion";
import { VersusEnd } from "./endcard";
import { Badge, Envelope, GOOD_PAL, Gauge, Glyph, HARD_PAL, Pill, Snow, Tile, rnd } from "./parts";
import { END_AT, FINAL, GOOD, HARD, INBOX_AT, IRIS_AT, SPAM_AT, t } from "./timing";

const COLW = 880;
const LEFT_BOUND = 60;
const RIGHT_BOUND = 905;
const GAP = 34;
const PILL_Y = 500;
const TITLE_Y = 330;
const ROW_Y = [700, 900, 1100, 1300];
const ROW_H = 184;
const HEAD_Y = 770;
const BOX = { x: COLW / 2, y: 1000, w: 700, h: 220 };
const BADGE = 92;

const backOut = (x: number) => {
  const c = 1.25;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

type DKey = { at: number; to: number; dur: number; ease: (x: number) => number };

const DKEYS: DKey[] = [
  { at: -8, to: 530, dur: 18, ease: expoOut },
  { at: t(2) - 4, to: 860, dur: 8, ease: backOut },
  { at: t(6) - 4, to: 220, dur: 8, ease: backOut },
  { at: t(9) - 4, to: 530, dur: 10, ease: backOut },
  { at: HARD, to: 880, dur: 9, ease: backOut },
  { at: GOOD, to: 160, dur: 9, ease: backOut },
  { at: FINAL, to: -70, dur: 12, ease: inOut },
];

const divider = (f: number) => {
  let d = 1040;
  for (const k of DKEYS) {
    if (f < k.at) break;
    d = mix(d, k.to, k.ease(clamp((f - k.at) / k.dur)));
  }
  return d;
};

const punch = (f: number) => {
  const events = [t(2) + 4, t(6) + 4, HARD + 9, GOOD + 9, FINAL + 12, SPAM_AT, SPAM_AT + 1, INBOX_AT, INBOX_AT + 1];
  return events.reduce((a, e) => {
    const k = f - e;
    return a + (k >= 0 && k < 14 ? Math.sin((k / 14) * Math.PI) * (1 - k / 14) : 0);
  }, 0);
};

type Side = "hard" | "good";

const region = (side: Side, d: number) => {
  const x0 = side === "hard" ? LEFT_BOUND : d + GAP;
  const x1 = side === "hard" ? d - GAP : RIGHT_BOUND;
  const avail = Math.max(1, x1 - x0);
  return { cx: (x0 + x1) / 2, sc: clamp(avail / COLW, 0.18, 1), avail };
};

const jitter = (f: number, seed: number, amp: number) => {
  const s = Math.floor(f / 2);
  return { x: (rnd(s, seed) - 0.5) * 2 * amp, y: (rnd(s, seed + 7) - 0.5) * 2 * amp };
};

const HardBg = ({ f, d }: { f: number; d: number }) => {
  const glitch = Array.from({ length: 5 }, (_, i) => {
    const s = Math.floor(f / 3) + i * 17;
    const on = rnd(s, 3) > 0.62;
    return on ? { y: rnd(s, 5) * 1920, h: 2 + rnd(s, 6) * 10, o: 0.05 + rnd(s, 8) * 0.08, x: (rnd(s, 9) - 0.5) * 60 } : null;
  });
  const flicker = 0.04 + rnd(Math.floor(f / 2), 41) * 0.05;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 40% 42%, ${HARD_PAL.bgA}, ${HARD_PAL.bgB} 78%)` }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(128deg, rgba(255,220,220,0.035) 0px, rgba(255,220,220,0.035) 3px, transparent 3px, transparent 26px)", transform: `translate(${((f * 0.6 + d * 0.12) % 26) - 26}px, 0)` }} />
      <AbsoluteFill style={{ background: `rgba(240,84,104,${flicker})` }} />
      {glitch.map((g, i) => (g ? <div key={i} style={{ position: "absolute", left: g.x, top: g.y, width: 1140, height: g.h, background: `rgba(240,84,104,${g.o})` }} /> : null))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 45% 45%, transparent 50%, rgba(10,2,4,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

const GoodBg = ({ f, glow, d }: { f: number; glow: number; d: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 55% 42%, ${GOOD_PAL.bgA}, ${GOOD_PAL.bgB} 80%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(170,200,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(170,200,255,0.05) 2px, transparent 2px)",
        backgroundSize: "90px 90px",
        backgroundPosition: `${d * 0.12}px ${(f * 0.5) % 90}px`,
      }}
    />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 40% at 48% 52%, rgba(48,200,152,${0.08 + 0.14 * glow}), transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 55%, rgba(2,6,18,0.55) 100%)" }} />
  </AbsoluteFill>
);

type Line = { text: string; at: number }[];

const ROWS: Record<Side, Line[]> = {
  hard: [
    [{ text: "ONE", at: t(16) }],
    [{ text: "DOMAIN", at: t(17) }],
    [{ text: "COLD", at: t(18) }],
    [{ text: "INBOXES", at: t(19) }],
    [{ text: "MISSING", at: t(20) }],
    [{ text: "RECORDS", at: t(21) }],
    [{ text: "NO", at: t(22) }],
    [{ text: "LIMITS", at: t(23) }],
  ],
  good: [
    [{ text: "SEPARATE", at: t(31) }],
    [{ text: "DOMAINS", at: t(32) }],
    [{ text: "WARMED", at: t(33) }],
    [{ text: "INBOXES", at: t(34) }],
    [
      { text: "SPF", at: t(35) },
      { text: "DKIM", at: t(36) },
    ],
    [
      { text: "DMARC", at: t(38) },
      { text: "SET", at: t(39) },
    ],
    [{ text: "SAFE LIMITS", at: t(40) }],
    [{ text: "PER INBOX", at: t(42) }],
  ],
};

const HardTile = ({ f, i, at }: { f: number; i: number; at: number }) => {
  const k = f - at;
  const shake = k >= 0 && k < 10 ? Math.sin(k * 2.6) * 6 * (1 - k / 10) : 0;
  return (
    <div style={{ transform: `translateX(${shake}px)` }}>
      <Tile size={120} bg={HARD_PAL.tile} edge={HARD_PAL.tileEdge}>
        {i === 0 ? (
          <>
            <Glyph name="globe" size={66} color={HARD_PAL.text} />
            {[0, 1, 2].map((n) => {
              const p = pop(f - at - 4 - n * 3);
              return f >= at + 4 + n * 3 ? (
                <div key={n} style={{ position: "absolute", right: -18 + n * 8, top: -20 + n * 14, transform: `scale(${p}) rotate(${(n - 1) * 14}deg)` }}>
                  <Envelope w={50} body="#5A3036" flap={HARD_PAL.red} line={HARD_PAL.text} />
                </div>
              ) : null;
            })}
          </>
        ) : i === 1 ? (
          <>
            <Glyph name="inbox" size={66} color={HARD_PAL.ice} />
            <div style={{ position: "absolute", right: -16, top: -16, transform: `rotate(${f * 1.4}deg) scale(${pop(f - at - 3)})` }}>
              <Snow size={46} color={HARD_PAL.ice} />
            </div>
          </>
        ) : i === 2 ? (
          <svg width={74} height={74} viewBox="0 0 24 24" fill="none">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={HARD_PAL.text} strokeWidth={2} strokeDasharray="2.6 2.2" strokeLinejoin="round" />
            <text x={12} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={10} fill={HARD_PAL.red}>
              ?
            </text>
          </svg>
        ) : (
          <Gauge size={90} value={mix(0.3, 1.02, expoOut(clamp((f - at) / 10))) + Math.sin(f * 1.7) * 0.02} color={HARD_PAL.text} zones={["#6E5A5C", HARD_PAL.red]} />
        )}
      </Tile>
    </div>
  );
};

const GoodTile = ({ f, i, at }: { f: number; i: number; at: number }) => {
  if (i === 0) {
    const s = expoOut(clamp((f - at - 2) / 12));
    return (
      <Tile size={120} bg={GOOD_PAL.tile} edge={GOOD_PAL.tileEdge}>
        {[0, 1, 2].map((n) => {
          const a = (-90 + n * 120) * (Math.PI / 180);
          return (
            <div key={n} style={{ position: "absolute", left: 60 - 20 + Math.cos(a) * 26 * s, top: 60 - 20 + Math.sin(a) * 26 * s }}>
              <Glyph name="globe" size={40} color={n === 0 ? GOOD_PAL.green : GOOD_PAL.text} stroke={2.4} />
            </div>
          );
        })}
      </Tile>
    );
  }
  if (i === 1) {
    const warm = clamp((f - at) / 18);
    return (
      <Tile size={120} bg={GOOD_PAL.tile} edge={GOOD_PAL.tileEdge} glow={`rgba(240,156,72,${0.5 * warm})`}>
        <Glyph name="inbox" size={66} color={GOOD_PAL.text} />
        <div style={{ position: "absolute", right: -14, top: -18, transform: `scale(${pop(f - at - 3)})` }}>
          <Glyph name="flame" size={46} color={GOOD_PAL.warm} stroke={2.6} />
        </div>
      </Tile>
    );
  }
  if (i === 2) {
    const lock = clamp((f - t(39)) / 6);
    return (
      <Tile size={120} bg={GOOD_PAL.tile} edge={lock > 0.5 ? GOOD_PAL.green : GOOD_PAL.tileEdge}>
        <svg width={74} height={74} viewBox="0 0 24 24" fill="none">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={GOOD_PAL.green} strokeWidth={2} fill={`rgba(48,200,152,${0.25 * lock})`} strokeLinejoin="round" />
          <path d="M8.5 12l2.4 2.4L15.8 9.6" stroke={GOOD_PAL.text} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lock} />
        </svg>
      </Tile>
    );
  }
  const k = clamp((f - at) / 14);
  const c = 1.6;
  const e = k === 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
  return (
    <Tile size={120} bg={GOOD_PAL.tile} edge={GOOD_PAL.tileEdge}>
      <Gauge size={90} value={mix(0.95, 0.32, e) + Math.sin(f * 0.15) * 0.01} color={GOOD_PAL.text} zones={[GOOD_PAL.green, "#3A4A6E"]} />
    </Tile>
  );
};

const Row = ({ f, side, i }: { f: number; side: Side; i: number }) => {
  const lines = ROWS[side].slice(i * 2, i * 2 + 2);
  const first = lines[0]![0]!.at;
  const last = lines[1]![lines[1]!.length - 1]!.at;
  const enter = side === "hard" ? pop(f - first + 3) : expoOut(clamp((f - first + 3) / 12));
  if (f < first - 3) return null;
  const hard = side === "hard";
  const away = expoIn(clamp((f - (hard ? t(24) : t(44)) + 12) / 8));
  if (away >= 1) return null;
  const j = hard ? jitter(f, i * 13 + 2, 2.2) : { x: 0, y: Math.sin(f * 0.06 + i) * 3 };
  const rot = hard ? (rnd(i, 4) - 0.5) * 4.4 : 0;
  const color = hard ? HARD_PAL.text : GOOD_PAL.text;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: ROW_Y[i]! - ROW_H / 2,
        width: COLW,
        height: ROW_H,
        display: "flex",
        alignItems: "center",
        gap: 24,
        opacity: clamp(enter * 1.6) * (1 - away),
        transform: hard ? `translate(${(1 - enter) * -90 + j.x - away * 160}px, ${j.y}px) rotate(${rot}deg)` : `translate(${j.x}px, ${(1 - enter) * 50 + j.y - away * 90}px)`,
      }}
    >
      <div style={{ position: "absolute", left: -14, right: -10, top: 4, bottom: 4, borderRadius: 30, background: hard ? "rgba(30,10,14,0.55)" : "rgba(10,24,54,0.62)", border: `2px solid ${hard ? "rgba(240,84,104,0.22)" : "rgba(74,142,219,0.28)"}`, boxShadow: "0 18px 36px rgba(0,0,0,0.38)" }} />
      <div style={{ width: 150, height: 150, flexShrink: 0, position: "relative" }}>
        <div style={{ transform: "scale(1.25)", transformOrigin: "0 0" }}>{hard ? <HardTile f={f} i={i} at={first} /> : <GoodTile f={f} i={i} at={first} />}</div>
      </div>
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: "74px", letterSpacing: "-0.02em", position: "relative" }}>
        {lines.map((line, li) => (
          <div key={li} style={{ display: "flex", gap: 18, height: 74 }}>
            {line.map((w) => {
              const lit = hard || side !== "good" || i !== 2 ? 1 : clamp((f - w.at + 1) / 4);
              return (
                <Pop key={w.text} f={f} at={w.at - 1}>
                  <span style={{ color: hard ? hexMix(HARD_PAL.text, HARD_PAL.muted, clamp((f - last - 4) / 8)) : i === 2 && w.text === "SET" ? GOOD_PAL.green : color, opacity: 0.6 + 0.4 * lit, whiteSpace: "nowrap" }}>{w.text}</span>
                </Pop>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ width: 130, flexShrink: 0 }} />
      <div style={{ width: 70, display: "flex", justifyContent: "center", position: "relative" }}>
        <Badge f={f} at={last + 4} good={!hard} />
      </div>
    </div>
  );
};

const Pop = ({ f, at, children }: { f: number; at: number; children: ReactNode }) => {
  if (f < at) return null;
  const p = pop(f - at);
  return <span style={{ display: "inline-block", transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "0% 60%", opacity: clamp((f - at + 1) / 3) }}>{children}</span>;
};

const rowTimes = (side: Side, i: number) => {
  const lines = ROWS[side].slice(i * 2, i * 2 + 2);
  return { first: lines[0]![0]!.at, last: lines[1]![lines[1]!.length - 1]!.at };
};

const COURIER_X = COLW - 70 - 24 - 65;

const courier = (f: number, side: Side, heroBoost: number) => {
  const hard = side === "hard";
  const enterAt = hard ? HARD : GOOD;
  const intro = { x: COLW / 2, y: 1010, w: 330 * heroBoost, r: hard ? -7 : 0 };
  const perch = { x: COURIER_X, y: ROW_Y[0]!, w: 112, r: hard ? -10 : 0 };
  const k0 = inOut(clamp((f - enterAt) / 14));
  let pos = { x: mix(intro.x, perch.x, k0), y: mix(intro.y, perch.y, k0), w: mix(intro.w, perch.w, k0), r: mix(intro.r, perch.r, k0) };
  for (let i = 0; i < 4; i++) {
    const { first, last } = rowTimes(side, i);
    const hop = inOut(clamp((f - first + 6) / 8));
    if (hop <= 0) break;
    const to = { x: COURIER_X, y: ROW_Y[i]!, w: 112, r: hard ? -6 + i * 3 : 0 };
    pos = { x: mix(pos.x, to.x, hop), y: mix(pos.y, to.y, hop) - Math.sin(hop * Math.PI) * 46, w: to.w, r: mix(pos.r, to.r, hop) };
    const b = f - last - 4;
    if (b >= 0 && b < 16) {
      const e = Math.exp(-b / 4);
      pos.x += hard ? -30 * e * Math.cos(b * 1.4) : 22 * Math.sin((b / 16) * Math.PI);
      pos.r += hard ? 14 * e * Math.sin(b * 1.8) : 0;
    }
  }
  const start = hard ? t(24) : t(44);
  const land = hard ? SPAM_AT : INBOX_AT;
  let scale = 1;
  let o = 1;
  if (f >= start) {
    const k = inOut(clamp((f - start - 6) / Math.max(1, land - start - 7)));
    pos = { x: mix(pos.x, BOX.x, k), y: mix(pos.y, BOX.y, k) - Math.sin(k * Math.PI) * 120, w: mix(pos.w, 150, k), r: mix(pos.r, 0, k) + Math.sin(k * Math.PI) * 20 };
    const sink = clamp((f - land + 4) / 3);
    scale = 1 - 0.7 * sink;
    o = 1 - sink;
  }
  return { ...pos, scale, o };
};

const Hero = ({ f, side, heroBoost }: { f: number; side: Side; heroBoost: number }) => {
  const hard = side === "hard";
  const pos = courier(f, side, heroBoost);
  if (pos.o <= 0) return null;
  const standoff = f >= t(9) - 4 && f < HARD ? 1 : 0;
  const j = hard ? jitter(f, 91, 2.5 + 5 * standoff) : { x: 0, y: Math.sin(f * 0.07) * 6 - standoff * Math.sin(f * 0.2) * 10 };
  const breathe = 1 + Math.sin(f * 0.16 + (hard ? 0 : 1.6)) * 0.035;
  const ring = standoff ? ((f - t(9)) % 18) / 18 : -1;
  const intro0 = f < 20 ? expoOut(clamp((f + 10) / 22)) : 1;
  return (
    <div style={{ position: "absolute", left: pos.x - pos.w / 2 + j.x, top: pos.y - pos.w * 0.34 + j.y, transform: `rotate(${pos.r}deg) scale(${intro0 * pos.scale * breathe})`, opacity: pos.o, filter: `drop-shadow(0 ${pos.w * 0.12}px ${pos.w * 0.1}px rgba(0,0,0,0.45))` }}>
      {ring >= 0 ? <div style={{ position: "absolute", left: pos.w / 2 - pos.w * 0.5, top: pos.w * 0.34 - pos.w * 0.5, width: pos.w, height: pos.w, borderRadius: "50%", border: `6px solid ${hard ? HARD_PAL.red : GOOD_PAL.green}`, transform: `scale(${0.6 + ring * 0.9})`, opacity: (1 - ring) * 0.8 }} /> : null}
      {hard ? <Envelope w={pos.w} body="#5B343A" flap={HARD_PAL.red} line="#C9AEB1" /> : <Envelope w={pos.w} body="#1E3366" flap={GOOD_PAL.green} line="#CFE0FF" />}
    </div>
  );
};

const PayoffBox = ({ f, side }: { f: number; side: Side }) => {
  const hard = side === "hard";
  const land = hard ? SPAM_AT : INBOX_AT;
  const begin = land - 6;
  const k = expoOut(clamp((f - begin) / 6));
  if (f < begin) return null;
  const hit = f >= land ? pop(f - land) : 0;
  const flash = f >= land ? Math.exp(-(f - land) / 6) : 0;
  const shake = hard && f >= land && f < land + 14 ? Math.sin((f - land) * 3) * 14 * (1 - (f - land) / 14) : 0;
  const color = hard ? HARD_PAL.red : GOOD_PAL.green;
  const landed = f >= land;
  return (
    <div
      style={{
        position: "absolute",
        left: BOX.x - BOX.w / 2 + shake,
        top: BOX.y - BOX.h / 2,
        width: BOX.w,
        height: BOX.h,
        boxSizing: "border-box",
        borderRadius: 40,
        border: `7px solid ${color}`,
        background: hard ? `linear-gradient(180deg, ${hexMix("#4A2027", HARD_PAL.red, flash * 0.6)}, #2A1418)` : `linear-gradient(180deg, ${hexMix("#173066", GOOD_PAL.green, flash * 0.5)}, #0E1C3E)`,
        boxShadow: `0 24px 50px rgba(0,0,0,0.45), 0 0 ${30 + flash * 90}px ${color}${landed ? "AA" : "44"}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: clamp((f - begin + 1) / 3),
        transform: `scale(${(0.5 + 0.5 * k) * (landed ? 0.92 + 0.08 * hit : 1)})`,
      }}
    >
      {landed ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 156, letterSpacing: "0.01em", color: hard ? "#FFD9DE" : "#E6FFF5", textShadow: `0 0 30px ${color}`, transform: `scale(${0.85 + 0.15 * hit})` }}>{hard ? "SPAM." : "INBOX."}</div> : null}
    </div>
  );
};

const Result = ({ f, side }: { f: number; side: Side }) => {
  const hard = side === "hard";
  const at = hard ? t(24) : t(44);
  const land = hard ? SPAM_AT : INBOX_AT;
  if (f < at - 1) return null;
  const p = pop(f - at + 1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: COLW, top: HEAD_Y - 40, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 58, color: hard ? HARD_PAL.text : GOOD_PAL.text, letterSpacing: "0.02em" }}>
        <span style={{ display: "inline-block", padding: "6px 26px", borderRadius: 20, background: hard ? "rgba(30,10,14,0.92)" : "rgba(6,14,34,0.92)", transform: `scale(${0.8 + 0.2 * p})`, opacity: clamp((f - at + 2) / 3) }}>{hard ? "STRAIGHT TO" : "STRAIGHT TO THE"}</span>
      </div>
      <PayoffBox f={f} side={side} />
      {f >= land && f < land + 24
        ? Array.from({ length: 12 }, (_, n) => {
            const q = (f - land) / 24;
            const a = (n / 12) * Math.PI * 2;
            return <div key={n} style={{ position: "absolute", left: BOX.x + Math.cos(a) * (BOX.w / 2 + q * 160) - 9, top: BOX.y + Math.sin(a) * (BOX.h / 2 + q * 120) - 9, width: 18, height: 18, borderRadius: hard ? 3 : 9, background: hard ? (n % 2 ? HARD_PAL.red : "#7A2C36") : n % 2 ? GOOD_PAL.green : "#BFF5E0", opacity: 1 - q, transform: hard ? `rotate(${n * 30 + q * 90}deg)` : undefined }} />;
          })
        : null}
    </>
  );
};

const PillFor = ({ f, side }: { f: number; side: Side }) => {
  if (side === "hard") {
    return (
      <Pill f={f} at={2} kicker="THE" color={HARD_PAL.text} bg="rgba(40,14,18,0.88)" edge={HARD_PAL.red} size={72}>
        HARD WAY
      </Pill>
    );
  }
  const swap = t(28) - 1;
  const out = clamp((f - (swap - 6)) / 6);
  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
      {out < 1 ? (
        <div style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.2})` }}>
          <Pill f={f} at={5} kicker="THE" color={GOOD_PAL.text} bg="rgba(8,20,46,0.9)" edge={GOOD_PAL.green} size={72}>
            RIGHT WAY
          </Pill>
        </div>
      ) : null}
      {f >= swap ? (
        <div style={{ position: "absolute", top: 0 }}>
          <Pill f={f} at={swap} kicker="THE" color={GOOD_PAL.text} bg="rgba(8,20,46,0.92)" edge={GOOD_PAL.blue} size={62}>
            <span style={{ color: GOOD_PAL.blue }}>MAIL INFRA</span> WAY
          </Pill>
        </div>
      ) : null}
    </div>
  );
};

const PILL_W = { hard: 455, right: 492, infra: 650 };

const Column = ({ f, side, d, children }: { f: number; side: Side; d: number; children: ReactNode }) => {
  const { cx, sc, avail } = region(side, d);
  const show = clamp((avail - 300) / 60);
  const infra = side === "good" && f >= t(28) - 1;
  const pw = side === "hard" ? PILL_W.hard : infra ? PILL_W.infra : PILL_W.right;
  const margin = f < HARD ? 20 : 72;
  const fit = Math.min(1, (avail - margin) / pw);
  const minFit = infra ? 0.72 : 0.62;
  const pillVis = clamp((fit - minFit) / 0.01);
  const pillBoost = Math.max(fit, minFit) / sc;
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", left: cx - COLW / 2, top: 0, width: COLW, height: 1920, transformOrigin: `${COLW / 2}px 900px`, transform: `scale(${sc})`, opacity: show }}>
      <div style={{ position: "absolute", left: 0, width: COLW, top: PILL_Y - 90 + 120 * (1 - inOut(clamp((f - HARD) / 12))), display: "flex", justifyContent: "center", transformOrigin: `${COLW / 2}px 90px`, transform: `scale(${pillBoost})`, opacity: pillVis }}>
        <PillFor f={f} side={side} />
      </div>
      {children}
    </div>
  );
};

const SliverIcon = ({ side, d, avail }: { side: Side; d: number; avail: number }) => {
  const o = 1 - clamp((avail - 300) / 60);
  if (o <= 0) return null;
  const hard = side === "hard";
  const x = hard ? d / 2 : (d + 1080) / 2;
  const color = hard ? HARD_PAL.red : GOOD_PAL.green;
  return (
    <div style={{ position: "absolute", left: x - 46, top: 914, width: 92, height: 92, borderRadius: 46, background: `${color}33`, border: `4px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: o * 0.9 }}>
      <Glyph name={hard ? "x" : "check"} size={54} color={color} stroke={3} />
    </div>
  );
};

const World = ({ f, side, d }: { f: number; side: Side; d: number }) => {
  const hard = side === "hard";
  const { sc, avail } = region(side, d);
  const hb = clamp(clamp(avail / 330, 0.3, 1.2) / sc, 0.6, 3);
  const clip = hard ? `inset(0 ${1080 - d}px 0 0)` : `inset(0 0 0 ${Math.max(0, d)}px)`;
  const glow = clamp((f - GOOD) / 200);
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      {hard ? <HardBg f={f} d={d} /> : <GoodBg f={f} glow={glow} d={d} />}
      <SliverIcon side={side} d={d} avail={avail} />
      <Column f={f} side={side} d={d}>
        {[0, 1, 2, 3].map((i) => (
          <Row key={i} f={f} side={side} i={i} />
        ))}
        <Result f={f} side={side} />
        <Hero f={f} side={side} heroBoost={hb} />
      </Column>
    </AbsoluteFill>
  );
};

const Divider = ({ f, d }: { f: number; d: number }) => {
  const speed = Math.abs(d - divider(f - 1));
  const streak = clamp(speed / 50);
  if (d < -40) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: d - 40 - streak * 60, width: 80 + streak * 120, top: 0, bottom: 0, background: `linear-gradient(90deg, rgba(240,84,104,0), rgba(240,84,104,${0.18 + streak * 0.3}) 45%, rgba(48,200,152,${0.18 + streak * 0.3}) 55%, rgba(48,200,152,0))` }} />
      <div style={{ position: "absolute", left: d - 5, width: 10, top: 0, bottom: 0, background: "linear-gradient(180deg, #FFFFFF, #E8EEF8 50%, #FFFFFF)", boxShadow: "0 0 24px rgba(255,255,255,0.55)" }} />
      <div
        style={{
          position: "absolute",
          left: d - BADGE / 2,
          top: PILL_Y - BADGE / 2 + 90 * (1 - inOut(clamp((f - HARD) / 12))),
          width: BADGE,
          height: BADGE,
          borderRadius: BADGE / 2,
          background: "linear-gradient(160deg, #FFFFFF, #E4E8F0)",
          boxShadow: "0 14px 34px rgba(0,0,0,0.45), 0 0 0 6px rgba(255,255,255,0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 42,
          color: C.ink,
          letterSpacing: "-0.03em",
          transform: `rotate(${clamp((d - divider(f - 1)) * 0.6, -28, 28)}deg) scale(${1 + streak * 0.12})`,
        }}
      >
        VS
      </div>
    </AbsoluteFill>
  );
};

const Intro = ({ f }: { f: number }) => {
  const out = expoIn(clamp((f - (HARD - 8)) / 7));
  if (out >= 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: LEFT_BOUND, width: RIGHT_BOUND - LEFT_BOUND, top: TITLE_Y - 52, display: "flex", justifyContent: "center", opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
        <div style={{ padding: "8px 36px 14px", borderRadius: 30, background: "rgba(6,8,18,0.86)", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", fontFamily: SANS, fontWeight: 900, fontSize: 124, lineHeight: 1.05, letterSpacing: "-0.03em", color: C.text, whiteSpace: "nowrap", transform: `scale(${(0.7 + 0.3 * pop(f + 2)) * (1 + 0.04 * punch(f))})` }}>
          COLD <span style={{ color: C.accent }}>EMAIL</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Iris = ({ f, d }: { f: number; d: number }) => {
  const k = f - IRIS_AT;
  if (k < 0) return null;
  const { cx, sc } = region("good", d);
  const x = cx - (COLW / 2) * sc + BOX.x * sc;
  const y = 900 + (BOX.y - 900) * sc;
  const x0 = clamp(k / 13);
  const p = inOut(x0);
  const r = 20 + p * 1650;
  const soft = 30 + (1 - x0) * 140;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}px ${y}px, ${C.cream} 0px, ${C.cream} ${Math.max(0, r - soft)}px, #CDEFE0 ${r - soft * 0.4}px, rgba(48,200,152,0.8) ${r - soft * 0.1}px, rgba(48,200,152,0) ${r + soft * 0.4}px)` }} />;
};

const PayoffOverlay = ({ f, d }: { f: number; d: number }) => {
  const k = f - IRIS_AT;
  if (k < 0 || k >= 11) return null;
  const { cx, sc } = region("good", d);
  return (
    <div style={{ position: "absolute", left: cx - COLW / 2, top: 0, width: COLW, height: 1920, transformOrigin: `${COLW / 2}px 900px`, transform: `scale(${sc * (1 + 0.02 * k)})`, opacity: 1 - clamp((k - 8) / 3) }}>
      <PayoffBox f={f} side="good" />
    </div>
  );
};

export const VersusSplit = () => {
  const f = useCurrentFrame();
  const d = divider(f);
  const push = 1 + 0.03 * clamp(f / END_AT) + 0.025 * punch(f);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 48%" }}>
        <World f={f} side="good" d={d} />
        <World f={f} side="hard" d={d} />
        <Divider f={f} d={d} />
        <Intro f={f} />
      </AbsoluteFill>
      <Iris f={f} d={d} />
      <PayoffOverlay f={f} d={d} />
      <Grain opacity={0.07} />
      <Sequence from={END_AT - 5}>
        <VersusEnd hitAt={44} origin={[50, 52]} />
      </Sequence>
    </AbsoluteFill>
  );
};


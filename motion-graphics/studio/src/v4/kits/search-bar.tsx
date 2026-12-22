import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, SANS } from "../../lib/brand";
import { IconName } from "../../lib/icons";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";
import { Icon } from "./launch";

export const BG = "#F6F7FB";
export const CARD = "#FFFFFF";
export const INK = "#16192A";
export const MUTED = "#6E7487";
export const LINE = "#E3E6EF";
export const LINK = C.brandBlue;
export const RED = "#E5384B";
export const RED_SOFT = "#FDE3E6";
export const GREEN = "#1FA97A";
export const GREEN_SOFT = "#DDF5EC";
export const MARK = "#FFE08A";
export const SHADOW = "0 24px 60px rgba(22,25,42,0.10), 0 4px 12px rgba(22,25,42,0.06)";

export type TypeStep = { at: number; text: string; speed?: number };

export const typeTrack = (f: number, steps: TypeStep[], erase = 0.5) => {
  let text = "";
  let typing = false;
  let target = "";
  for (const s of steps) {
    if (f < s.at) break;
    const prev = target;
    let common = 0;
    while (common < prev.length && common < s.text.length && prev[common] === s.text[common]) common++;
    const cut = prev.length - common;
    const el = f - s.at;
    if (el < cut * erase) {
      text = prev.slice(0, prev.length - Math.floor(el / erase));
      typing = true;
    } else {
      const n = Math.floor((el - cut * erase) / (s.speed ?? 1.5));
      text = s.text.slice(0, Math.min(s.text.length, common + n));
      typing = common + n < s.text.length;
    }
    target = s.text;
  }
  return { text, typing };
};

export const Page: React.FC<{ f: number; tint?: string; tintAmt?: number }> = ({ f, tint = GREEN, tintAmt = 0 }) => (
  <div style={{ position: "absolute", left: -200, top: -300, width: 1480, height: 2520, background: BG, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -100 + Math.sin(f / 90) * 40, top: -120, width: 1100, height: 1000, borderRadius: "50%", background: "#DDE6FB", filter: "blur(120px)", opacity: 0.8 }} />
    <div style={{ position: "absolute", left: 720 + Math.cos(f / 80) * 40, top: 1600, width: 900, height: 900, borderRadius: "50%", background: "#F3E3F2", filter: "blur(130px)", opacity: 0.7 }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 70%, ${tint} 0%, transparent 70%)`, opacity: tintAmt * 0.18 }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(22,25,42,0.06) 1.5px, transparent 1.6px)", backgroundSize: "36px 36px", opacity: 0.6 }} />
  </div>
);

const Magnifier: React.FC<{ size: number; color?: string }> = ({ size, color = MUTED }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" style={{ flexShrink: 0 }}>
    <circle cx={11} cy={11} r={7} />
    <path d="m20 20-4.2-4.2" />
  </svg>
);

const Mic: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth={2.2} strokeLinecap="round" style={{ flexShrink: 0 }}>
    <rect x={9} y={3} width={6} height={11} rx={3} />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);

export const SearchBar: React.FC<{ f: number; text: string; typing?: boolean; x?: number; y: number; w?: number; size?: number; focus?: number; open?: boolean; placeholder?: string }> = ({ f, text, typing = false, x = 60, y, w = 960, size = 60, focus = 1, open = false, placeholder = "Search anything" }) => {
  const caret = typing || Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, zIndex: 20 }}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 26, padding: `${size * 0.5}px 40px`, background: CARD, borderRadius: open ? "56px 56px 0 0" : 999, boxShadow: `${SHADOW}, 0 0 0 ${3 * focus}px rgba(40,112,188,${0.35 * focus})`, boxSizing: "border-box", minHeight: size * 2.2 }}>
        <Magnifier size={size * 0.95} color={focus > 0.5 ? LINK : MUTED} />
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.18, color: text ? INK : "#A9AFC0", letterSpacing: "-0.01em" }}>
          {text || placeholder}
          <span style={{ display: "inline-block", width: 5, height: size * 1.05, marginLeft: 4, verticalAlign: "-0.18em", background: LINK, opacity: caret && focus > 0.5 ? 1 : 0 }} />
        </div>
        <Mic size={size * 0.85} />
      </div>
    </div>
  );
};

export type Suggestion = { at: number; text: string; hot?: string };

export const Suggestions: React.FC<{ f: number; x?: number; y: number; w?: number; prefix: string; rows: Suggestion[]; hotAt?: number; pickAt?: number; pick?: number; outAt?: number; rowH?: number }> = ({ f, x = 60, y, w = 960, prefix, rows, hotAt, pickAt, pick = 0, outAt, rowH = 158 }) => {
  const first = rows[0];
  if (!first || f < first.at) return null;
  const out = outAt === undefined ? 0 : inOut(lin(f, outAt, outAt + 8));
  if (out >= 1) return null;
  const shown = rows.filter((r) => f >= r.at);
  const grow = shown.reduce((acc, r) => acc + expoOut(lin(f, r.at, r.at + 10)), 0);
  const hot = hotAt === undefined ? 0 : inOut(lin(f, hotAt, hotAt + 14));
  const sel = pickAt === undefined ? 0 : clamp((f - (pickAt - 8)) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: grow * rowH + 24, background: CARD, borderRadius: "0 0 56px 56px", boxShadow: SHADOW, overflow: "hidden", opacity: 1 - out, transform: `translateY(${-out * 30}px)`, zIndex: 19 }}>
      <div style={{ height: 2, margin: "0 40px", background: LINE }} />
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const p = backOut(lin(f, r.at, r.at + 12));
        const k = clamp((f - r.at) / 6);
        const parts = r.hot ? r.text.split(r.hot) : [r.text];
        return (
          <div key={i} style={{ position: "relative", height: rowH, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", opacity: k, transform: `translateX(${(1 - p) * -40}px)`, background: i === pick ? `rgba(40,112,188,${0.08 * sel})` : undefined }}>
            <Magnifier size={52} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{prefix}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, lineHeight: 1.1, color: INK, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>
                {parts.map((part, j) => (
                  <React.Fragment key={j}>
                    {part}
                    {j < parts.length - 1 ? (
                      <span style={{ position: "relative", color: hot > 0.5 ? RED : INK }}>
                        <span style={{ position: "absolute", left: -8, right: -8, top: "18%", bottom: "8%", background: RED_SOFT, borderRadius: 10, transform: `scaleX(${clamp(hot * 1.6 - (i * 0.1))})`, transformOrigin: "0 50%", zIndex: -1 }} />
                        {r.hot}
                      </span>
                    ) : null}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="#B4BACB" strokeWidth={2.2} strokeLinecap="round" style={{ flexShrink: 0 }}>
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export const Tabs: React.FC<{ f: number; at: number; y: number; items?: string[]; active?: number }> = ({ f, at, y, items = ["All", "Answers", "Guides", "Videos"], active = 0 }) => {
  if (f < at) return null;
  const k = expoOut(lin(f, at, at + 12));
  return (
    <div style={{ position: "absolute", left: 100, top: y, display: "flex", gap: 54, opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
      {items.map((it, i) => (
        <div key={it} style={{ fontFamily: SANS, fontWeight: i === active ? 700 : 500, fontSize: 40, color: i === active ? LINK : MUTED, paddingBottom: 10, borderBottom: i === active ? `5px solid ${LINK}` : "5px solid transparent" }}>{it}</div>
      ))}
    </div>
  );
};

const Favicon: React.FC<{ brand?: boolean; color?: string; size?: number }> = ({ brand, color = "#C9CEDC", size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: brand ? LINK : color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    {brand ? <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: size * 0.6, height: "auto" }} /> : <div style={{ width: size * 0.4, height: size * 0.4, borderRadius: 6, background: "rgba(255,255,255,0.7)" }} />}
  </div>
);

const enter = (f: number, at: number, outAt?: number) => {
  const p = expoOut(lin(f, at, at + 16));
  const out = outAt === undefined ? 0 : inOut(lin(f, outAt, outAt + 14));
  return { p, out, show: clamp((f - at) / 6) * (1 - out) };
};

export const ResultCard: React.FC<{ f: number; at: number; y: number; site: string; url: string; title: string; body?: string; brand?: boolean; strikeAt?: number; outAt?: number; moveTo?: { at: number; y: number }; dim?: number; tag?: { at: number; text: string; color: string } }> = ({ f, at, y, site, url, title, body, brand, strikeAt, outAt, moveTo, dim = 0.45, tag }) => {
  if (f < at) return null;
  const e = enter(f, at, outAt);
  if (e.show <= 0) return null;
  const strike = strikeAt === undefined ? 0 : inOut(lin(f, strikeAt, strikeAt + 10));
  const move = moveTo ? inOut(lin(f, moveTo.at, moveTo.at + 18)) : 0;
  const top = y + (moveTo ? (moveTo.y - y) * move : 0) + (1 - e.p) * 60 + e.out * 200;
  const tagIn = tag ? backOut(lin(f, tag.at, tag.at + 12)) : 0;
  return (
    <div style={{ position: "absolute", left: 60, top, width: 960, opacity: e.show * (1 - strike * dim), zIndex: 10 }}>
      <div style={{ position: "relative", background: CARD, borderRadius: 44, padding: "36px 44px 40px", boxShadow: brand ? `${SHADOW}, 0 0 0 4px ${LINK}` : SHADOW, boxSizing: "border-box", filter: strike > 0 ? `saturate(${1 - strike * 0.8})` : undefined }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Favicon brand={brand} />
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.1 }}>{site}</div>
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, color: MUTED, lineHeight: 1.2 }}>{url}</div>
          </div>
        </div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 18, fontFamily: SANS, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: brand ? LINK : "#2453A6", letterSpacing: "-0.015em" }}>
          {title}
          {strike > 0 ? <div style={{ position: "absolute", left: -6, top: "52%", height: 9, width: `calc(${strike * 100}% + 12px)`, background: RED, borderRadius: 5, transform: "rotate(-1.2deg)" }} /> : null}
        </div>
        {body ? <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 500, fontSize: 50, lineHeight: 1.25, color: "#41475A" }}>{body}</div> : null}
        {tag && f >= tag.at ? (
          <div style={{ position: "absolute", right: 36, top: 34, padding: "12px 26px", borderRadius: 999, background: tag.color, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.04em", transform: `scale(${tagIn}) rotate(-3deg)` }}>{tag.text}</div>
        ) : null}
      </div>
    </div>
  );
};

export type AnswerRow = { at: number; text: string; mark: "x" | "check"; checkAt?: number };

export const ANSWER_HEAD = 262;
export const answerGrow = (f: number, rows: { at: number }[]) => rows.reduce((acc, r) => acc + expoOut(lin(f, r.at, r.at + 12)), 0);

export const AnswerCard: React.FC<{ f: number; at: number; y: number; kicker: string; title: string; titleColor?: string; rows: AnswerRow[]; outAt?: number; icon?: IconName; rowH?: number; size?: number }> = ({ f, at, y, kicker, title, titleColor = INK, rows, outAt, icon = "alert", rowH = 150, size = 72 }) => {
  if (f < at) return null;
  const e = enter(f, at, outAt);
  if (e.show <= 0) return null;
  const grow = answerGrow(f, rows);
  return (
    <div style={{ position: "absolute", left: 60, top: y + (1 - e.p) * 80 + e.out * 260, width: 960, opacity: e.show, zIndex: 12 }}>
      <div style={{ background: CARD, borderRadius: 52, padding: "44px 48px 34px", boxShadow: SHADOW, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: "0.12em", color: MUTED }}>
          <Icon name={icon} size={40} color={titleColor === INK ? MUTED : titleColor} />
          {kicker.toUpperCase()}
        </div>
        <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1.04, letterSpacing: "-0.03em", color: titleColor }}>{title}</div>
        <div style={{ height: grow * rowH, overflow: "hidden", marginTop: 18 }}>
          {rows.map((r, i) => {
            if (f < r.at) return null;
            const k = backOut(lin(f, r.at, r.at + 12));
            const tick = r.mark === "check" ? backOut(lin(f, r.checkAt ?? r.at, (r.checkAt ?? r.at) + 10)) : 1;
            const on = r.mark === "x" || f >= (r.checkAt ?? r.at);
            const col = r.mark === "x" ? RED : GREEN;
            return (
              <div key={i} style={{ height: rowH, display: "flex", alignItems: "center", gap: 30, borderTop: `2px solid ${LINE}`, opacity: clamp((f - r.at) / 5), transform: `translateY(${(1 - k) * 30}px)` }}>
                <div style={{ width: 84, height: 84, borderRadius: r.mark === "x" ? 42 : 24, border: on ? "none" : `5px solid ${LINE}`, background: on ? col : "transparent", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", flexShrink: 0, transform: `scale(${on ? 0.6 + 0.4 * tick : 1})` }}>
                  {on ? <Icon name={r.mark} size={52} color="#FFFFFF" stroke={3.2} /> : null}
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color: INK, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{r.text}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Tap: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  if (f < at - 8 || f > at + 16) return null;
  const arrive = expoOut(lin(f, at - 8, at));
  const ring = lin(f, at, at + 16);
  return (
    <>
      <div style={{ position: "absolute", left: x - 60, top: y - 60 + (1 - arrive) * 120, width: 120, height: 120, borderRadius: 60, background: "rgba(22,25,42,0.22)", opacity: clamp(arrive) * (1 - ring), zIndex: 40 }} />
      <div style={{ position: "absolute", left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: "5px solid rgba(40,112,188,0.6)", transform: `scale(${1 + ring * 1.4})`, opacity: f >= at ? 1 - ring : 0, zIndex: 40 }} />
    </>
  );
};

export type Shot = { at: number; s: number; x?: number; y?: number };

export const pageCam = (f: number, shots: Shot[], len = 24) => {
  let cur = shots[0] ?? { at: 0, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const m = (a: number, b: number) => a + (b - a) * p;
  return `translate(540px, 960px) scale(${m(prev.s, cur.s)}) translate(${-m(prev.x ?? 540, cur.x ?? 540)}px, ${-m(prev.y ?? 960, cur.y ?? 960)}px)`;
};

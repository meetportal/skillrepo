import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { clamp, expoIn, expoOut, inOut } from "../../v3/motion";
import { StackEnd } from "./endcard";
import { corner, focus, NAMED } from "./layout";
import { Studio } from "./scene";
import { BRAND_AT, DIAL_AT, END_AT, LOCK_AT, SPLIT_AT, WARM_AT, t } from "./timing";

const INK = C.ink;
const OUT_LAST = END_AT - 10;

type Seg = { text: string; at: number; color?: string };
type Block = { kicker?: Seg; main: Seg[]; sub?: Seg; mainSize?: number };

const BLOCKS: Block[] = [
  { main: [{ text: "COLD EMAIL SETUP", at: 4 }], sub: { text: "ke andar kya hota hai?", at: t(4) - 1 }, mainSize: 104 },
  { kicker: { text: "Neeche,", at: t(10) - 1 }, main: [{ text: "ALAG DOMAINS", at: t(11) - 1, color: C.brandBlue }] },
  { kicker: { text: "Uske upar,", at: t(14) - 1 }, main: [{ text: "WARM INBOXES", at: t(16) - 1, color: C.brandOrange }] },
  {
    kicker: { text: "Phir,", at: t(18) - 1 },
    main: [
      { text: "SPF", at: t(19) - 1, color: C.success },
      { text: "DKIM", at: t(20) - 1, color: C.success },
      { text: "DMARC", at: t(21) - 1, color: C.success },
    ],
  },
  { kicker: { text: "Sabse upar, har inbox ki", at: t(22) - 1 }, main: [{ text: "SAFE LIMIT", at: t(28) - 1, color: C.success }] },
  { main: [{ text: "MAIL INFRA", at: BRAND_AT - 1, color: C.brandBlue }], sub: { text: "ye poora stack banata hai.", at: t(33) - 1 }, mainSize: 128 },
  { main: [{ text: "SAFE DOMAINS.", at: t(37) - 1 }], sub: { text: "Scalable sending.", at: t(39) - 1 }, mainSize: 120 },
];

const firstAt = (b: Block) => (b.kicker ? b.kicker.at : b.main[0]!.at);

const Mask = ({ f, at, out, children, size, pad = 0.14 }: { f: number; at: number; out: number; children: ReactNode; size: number; pad?: number }) => {
  const k = expoOut(clamp((f - at + 1) / 10));
  const x = expoIn(clamp((f - out) / 4));
  if (k <= 0 || x >= 1) return null;
  return (
    <div style={{ overflow: "hidden", paddingBottom: size * pad, display: "inline-block" }}>
      <div style={{ transform: `translateY(${(1 - k) * 105 - x * 110}%)`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

const Headlines = ({ f }: { f: number }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {BLOCKS.map((b, i) => {
      const next = BLOCKS[i + 1];
      const out = next ? firstAt(next) - 4 : OUT_LAST - 8;
      if (f < firstAt(b) - 1 || f > out + 8) return null;
      const size = Math.min(b.mainSize ?? 124, 830 / (b.main.map((m) => m.text).join(" ").length * 0.64));
      const serif = (s: Seg, px: number, color: string) => (
        <Mask f={f} at={s.at} out={out} size={px}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: px, lineHeight: 1.1, color }}>{s.text}</span>
        </Mask>
      );
      return (
        <div key={i} style={{ position: "absolute", left: 72, top: 290, width: 830 }}>
          {b.kicker ? <div>{serif(b.kicker, 58, C.brandOrange)}</div> : null}
          <div style={{ display: "flex", gap: size * 0.28 }}>
            {b.main.map((m) => (
              <Mask key={m.text} f={f} at={m.at} out={out} size={size} pad={0.08}>
                <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: "-0.02em", color: m.color ?? INK }}>{m.text}</span>
              </Mask>
            ))}
          </div>
          {b.sub ? <div>{serif(b.sub, 66, i === 5 ? INK : C.brandOrange)}</div> : null}
        </div>
      );
    })}
  </AbsoluteFill>
);

type Label = { k: number; side: "left" | "right"; at: number; color: string; lines: string[]; chips?: boolean };

const LABELS: Label[] = [
  { k: 0, side: "left", at: SPLIT_AT[0]!, color: C.brandBlue, lines: ["Domains"] },
  { k: 1, side: "right", at: WARM_AT, color: C.brandOrange, lines: ["Inboxes"] },
  { k: 2, side: "left", at: LOCK_AT[0]!, color: C.success, lines: ["SPF", "DKIM", "DMARC"], chips: true },
  { k: 3, side: "right", at: DIAL_AT, color: C.success, lines: ["Limit"] },
];

const CHIP_H = 66;

const Labels = ({ f }: { f: number }) => {
  const fc = focus(f);
  const latest = NAMED.reduce((a, at, i) => (f >= at - 14 ? i : a), -1);
  const activeK = fc.w > 0.3 ? fc.k : latest;
  const out = clamp((f - (NAMED[3]! + 120)) / 10);
  if (out >= 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - out }}>
      {LABELS.map((l) => {
        const draw = expoOut(clamp((f - l.at) / 12));
        if (draw <= 0) return null;
        const a = corner(f, l.k, l.side, 0.5);
        if (l.k !== activeK) return null;
        const strength = 1;
        const h = l.chips ? l.lines.length * (CHIP_H + 8) - 8 : CHIP_H;
        const w = l.chips ? 210 : Math.max(...l.lines.map((s) => s.length)) * 27 + 86;
        const left = l.side === "left";
        let x = left ? a.x - 44 - w : a.x + 44;
        x = Math.min(Math.max(x, 72), 900 - w);
        const y = a.y - h / 2 - 10;
        const ex = left ? x + w : x;
        const ey = y + h / 2;
        const len = Math.hypot(ex - a.x, ey - a.y);
        const chipK = expoOut(clamp((f - l.at - 6) / 10));
        return (
          <div key={l.k} style={{ position: "absolute", inset: 0, opacity: strength }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <line x1={a.x} y1={a.y} x2={a.x + (ex - a.x) * draw} y2={a.y + (ey - a.y) * draw} stroke={INK} strokeWidth={4} strokeLinecap="round" strokeOpacity={0.8} strokeDasharray={`${len} ${len}`} />
              <circle cx={a.x} cy={a.y} r={5 + 3 * (1 - draw)} fill={l.color} stroke="#FFFFFF" strokeWidth={2} />
              {draw > 0.95 ? <circle cx={ex} cy={ey} r={5} fill={INK} /> : null}
            </svg>
            <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", gap: 8, alignItems: left ? "flex-end" : "flex-start", opacity: chipK, transform: `translateX(${(1 - chipK) * (left ? -30 : 30)}px)` }}>
              {l.lines.map((s, i) => {
                const lineAt = l.chips ? LOCK_AT[i]! : l.at;
                const lk = expoOut(clamp((f - lineAt) / 8));
                if (lk <= 0) return <div key={s} style={{ height: CHIP_H }} />;
                return (
                  <div
                    key={s}
                    style={{
                      height: CHIP_H,
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "0 24px",
                      borderRadius: CHIP_H / 2,
                      background: l.chips ? l.color : "rgba(255,255,255,0.94)",
                      boxShadow: "0 10px 26px rgba(40,30,20,0.16)",
                      fontFamily: SANS,
                      fontWeight: 800,
                      fontSize: 44,
                      color: l.chips ? "#FFFFFF" : INK,
                      transform: `scale(${0.85 + 0.15 * lk})`,
                      opacity: lk,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {l.chips ? null : <span style={{ width: 16, height: 16, borderRadius: 8, background: l.color }} />}
                    {s}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Backdrop = ({ f }: { f: number }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #EFEBE3 0%, #F6F3EC 46%, #E4DED3 62%, #EDE8DF 100%)" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${52 + Math.sin(f * 0.01) * 3}% 58%, rgba(255,255,255,0.75), rgba(255,255,255,0) 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 60%, rgba(120,106,88,0.18) 100%)" }} />
  </AbsoluteFill>
);

export const ExplodedView = () => {
  const f = useCurrentFrame();
  const fade = inOut(clamp((f - OUT_LAST + 6) / 8));
  return (
    <AbsoluteFill style={{ background: "#ECE7DE" }}>
      <AbsoluteFill>
        <Backdrop f={f} />
        <Studio f={f} />
        <Labels f={f} />
        <Headlines f={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.cream, opacity: fade }} />
      <Grain opacity={0.05} />
      <Sequence from={OUT_LAST}>
        <AbsoluteFill>
          <StackEnd hitAt={50} origin={[50, 55]} proof={["Separate domains", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

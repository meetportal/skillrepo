import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { Kraft, backOut, clamp, expoOut, inOut, jit, lin, step, typed } from "../craft";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_SPAM, S_WRITE, t } from "./timing";
import { DESK, CREAM, SCREEN, INK, SX, SY, SW, SH, Envelope, Mug, Notebook, Bin, Hands, Keyboard, Lid, Lines, Tags } from "../kits/desk";

const SpamScreen: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const n = clamp(Math.floor((f - t(11) + 2) / 3), 0, 5);
  const red = f >= t(15) - 1;
  const fly = lin(f, t(15) + 2, t(15) + 14);
  return (
    <AbsoluteFill style={{ background: red ? "#B9232F" : SCREEN }}>
      {!red && (
        <>
          <div style={{ position: "absolute", left: 50, top: 46, fontFamily: SANS, fontWeight: 700, fontSize: 58, color: CREAM }}>{typed("Ek hi domain se,", f, S_SPAM, 1.3)}</div>
          <div style={{ position: "absolute", left: 50, top: 130, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: "#F6C93C" }}>{typed("sab kuch...", f, t(11) - 2, 1.6)}</div>
          <div style={{ position: "absolute", left: 50, bottom: 50, display: "flex", alignItems: "center", gap: 16, padding: "12px 26px", borderRadius: 40, background: CREAM, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: INK, opacity: clamp(lin(f, t(9) - 2, t(9) + 4)), transform: `rotate(${n >= 5 ? jit(sf, "pill", 3) : 0}deg)` }}>
            yourbrand.com
          </div>
          {Array.from({ length: n }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 600 + (i % 2) * 40 + jit(sf, `e${i}`, 2), bottom: 70 + i * 34, transform: `rotate(${(random(`er${i}`) - 0.5) * 20}deg)` }}>
              <Envelope w={110} />
            </div>
          ))}
        </>
      )}
      {red && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: CREAM, opacity: 1 - fly * 0.2 }}>seedha</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: CREAM, letterSpacing: "-0.03em", lineHeight: 1, transform: `scale(${f - t(15) < 6 ? 1.4 - 0.4 * backOut((f - t(15) + 1) / 7) : 1}) rotate(${jit(sf, "spm", 1.5)}deg)` }}>SPAM.</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const ROWS = [
  { at: t(22), text: "Alag domains" },
  { at: t(24), text: "Warm inboxes" },
  { at: t(26), text: "SPF, DKIM, DMARC" },
  { at: t(30), text: "Safe limits" },
];

const FixScreen: React.FC<{ f: number }> = ({ f }) => {
  const logo = expoOut(lin(f, S_FIX, S_FIX + 6));
  return (
    <AbsoluteFill style={{ background: C.navyPanel }}>
      <div style={{ position: "absolute", left: 50, top: 40, display: "flex", alignItems: "center", gap: 24, opacity: logo, transform: `translateY(${(1 - logo) * -30}px)` }}>
        <Logo variant="white" width={300} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: C.accent, opacity: clamp(lin(f, t(18) - 2, t(18) + 4)) }}>pehle setup</div>
      </div>
      <div style={{ position: "absolute", left: 50, top: 124, display: "flex", flexDirection: "column", gap: 10 }}>
        {ROWS.map((r) => {
          const p = expoOut(lin(f, S_FIX + 6, S_FIX + 14));
          const lit = f >= r.at - 3;
          const ok = backOut(clamp((f - r.at - 10) / 6));
          return (
            <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 22, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
              <div style={{ width: 54, height: 54, borderRadius: 14, background: f >= r.at + 10 ? C.success : "rgba(255,255,255,0.12)", border: "3px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 36 }}>
                <span style={{ transform: `scale(${ok})` }}>✓</span>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, lineHeight: 1, color: CREAM }}><span style={{ opacity: lit ? 1 : 0.32 }}>{r.text}</span></div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const WriteScreen: React.FC<{ f: number }> = ({ f }) => {
  const sent = f >= t(35) + 8;
  return (
    <AbsoluteFill style={{ background: "#F4EFE4" }}>
      <div style={{ position: "absolute", left: 50, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 50, color: INK }}>{typed("Phir aap bas likhiye.", f, S_WRITE, 1.1)}</div>
      <div style={{ position: "absolute", left: 50, top: 124, right: 50, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: INK, opacity: clamp(lin(f, t(33), t(33) + 4)) }}>{typed("Hi Sam,", f, t(33), 1.5)}</div>
        {[0.9, 0.75, 0.84].map((w, i) => (
          <div key={i} style={{ height: 14, width: `${w * 100 * clamp(lin(f, t(34) + i * 6, t(34) + i * 6 + 10))}%`, background: "rgba(29,27,26,0.3)", borderRadius: 7 }} />
        ))}
      </div>
      <div style={{ position: "absolute", right: 50, bottom: 40, padding: "14px 40px", borderRadius: 30, background: sent ? C.success : C.brandBlue, fontFamily: SANS, fontWeight: 800, fontSize: 48, color: "#fff", transform: `scale(${f >= t(35) + 6 && f < t(35) + 12 ? 0.9 : 1})`, opacity: clamp(lin(f, t(35) - 4, t(35) + 2)) }}>
        {sent ? "Sent ✓" : "Send"}
      </div>
    </AbsoluteFill>
  );
};

export const PaperDesk: React.FC = () => {
  const f = useCurrentFrame();
  const sf = step(f, 2);
  const shake = f >= t(15) - 1 && f < t(15) + 8 ? jit(f, "shake", 10, 1) : 0;
  const typing = (f >= 0 && f < t(5) + 14) || (f >= t(7) - 2 && f < t(12) + 6) || (f >= t(22) - 4 && f < t(31) + 6) || (f >= t(32) - 2 && f < t(35) + 4);
  const zoom = inOut(lin(f, END_AT - 16, END_AT + 2));
  const textOut = 1 - lin(f, END_AT - 18, END_AT - 12);
  const mugPop = f >= S_WRITE - 3 && f < S_WRITE + 3 ? 0.82 : 1;
  const scr = f < S_SPAM ? "p1" : f < S_FIX ? "p2" : f < S_WRITE ? "p3" : "p4";
  const fly = lin(f, t(15) + 2, t(15) + 16);
  return (
    <AbsoluteFill style={{ background: DESK }}>
      <AbsoluteFill style={{ transform: `translate(${shake + jit(sf, "cam", 1.5)}px, ${jit(sf, "camy", 1.5)}px) scale(${1.02 + zoom * 3.8})`, transformOrigin: `${(SX + SW / 2) / 10.8}% ${(SY + SH / 2) / 19.2}%` }}>
        <Kraft color={DESK} seed={12} />
        <Notebook />
        <Tags f={f} names={["yourbrand.co", "getyourbrand.com", "tryyourbrand.com"]} at={t(23)} outAt={S_WRITE} y={290} />
        <AbsoluteFill style={{ transform: `scale(${mugPop})`, transformOrigin: "150px 410px" }}>
          <Mug f={f} kind={f >= S_WRITE ? "heart" : "plain"} heat={f >= t(24) && f < S_WRITE ? 1 : 0} />
        </AbsoluteFill>
        <Bin f={f} inAt={t(13)} outAt={S_FIX} x={740} y={360} />
        <Keyboard />
        <Lid bg={scr === "p4" ? "#F4EFE4" : SCREEN}>
          <AbsoluteFill style={{ opacity: scr === "p4" ? textOut : 1 }}>
            {scr === "p1" && (
              <Lines
                f={f}
                lines={[
                  { text: "Monday hai,", at: 2 },
                  { text: "cold emails", at: t(2), color: "#F6C93C" },
                  { text: "bhejne hain.", at: t(4) },
                ]}
              />
            )}
            {scr === "p2" && <SpamScreen f={f} />}
            {scr === "p3" && <FixScreen f={f} />}
            {scr === "p4" && <WriteScreen f={f} />}
          </AbsoluteFill>
        </Lid>
        {fly > 0 && fly < 1 &&
          [0, 1, 2, 3].map((i) => {
            const k = clamp(fly * 1.3 - i * 0.1);
            const x = SX + 640 + (880 - (SX + 640)) * k + i * 10;
            const y = SY + 300 + (420 - (SY + 300)) * k - Math.sin(k * Math.PI) * 200;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${k * 300 + i * 40}deg) scale(${1 - k * 0.5})`, opacity: k >= 1 ? 0 : 1 }}>
                <Envelope w={120} />
              </div>
            );
          })}
        <Hands f={f} typing={typing} />
      </AbsoluteFill>
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={380} pulseAt={46} origin={[50, 42]} headline={["Bas likhiye.", "Setup *hamara.*"]} proof={["Alag domains", "Warm inboxes", "SPF, DKIM, DMARC", "Safe limits"]} secondary="Link bio mein hai" />
        </Sequence>
      )}
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

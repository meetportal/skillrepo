import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { Kraft, backOut, clamp, expoOut, inOut, jit, lin, step, typed } from "../craft";
import { CREAM, Envelope, Hands, INK, Keyboard, Lid, Lines, Mug, Notebook, SH, SW, SX, SY, Tags } from "../kits/desk";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BULK, S_FIX, S_WARM, S_WRITE, t } from "./timing";

const DESK = "#1F8A8A";
const IDLE = "#7E8B86";
const PAPER = "drop-shadow(0 10px 0 rgba(10,60,60,0.3))";

const pop = (f: number, at: number) => (f < at ? 0 : f - at < 6 ? backOut((f - at) / 6) : 1);

const NewSticker: React.FC<{ f: number }> = ({ f }) => {
  const s = pop(f, 4);
  const out = expoOut(lin(f, S_BULK - 4, S_BULK + 8));
  if (out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 640, top: 300, transform: `translateX(${out * 700}px) rotate(${12 + jit(step(f, 2), "ns", 2)}deg) scale(${s})`, filter: PAPER }}>
      <svg width={300} height={300} viewBox="0 0 100 100">
        <path d={Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2; const r = i % 2 ? 42 : 50; return `${i ? "L" : "M"}${50 + Math.cos(a) * r} ${50 + Math.sin(a) * r}`; }).join(" ") + "Z"} fill="#F6C93C" />
        <text x="50" y="58" textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={24} fill={INK}>NEW</text>
      </svg>
    </div>
  );
};

const StopSign: React.FC<{ f: number }> = ({ f }) => {
  const inP = expoOut(lin(f, t(6) - 8, t(6) + 2));
  const out = expoOut(lin(f, S_WARM - 4, S_WARM + 8));
  if (inP <= 0 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 700, top: 270, transform: `translateY(${(1 - inP) * -700 - out * 700}px) rotate(${-8 + jit(step(f, 2), "st", 1.5)}deg)`, filter: PAPER }}>
      <svg width={300} height={300} viewBox="0 0 100 100">
        <polygon points="30,2 70,2 98,30 98,70 70,98 30,98 2,70 2,30" fill="#D8283C" stroke="#fff" strokeWidth={4} />
        <text x="50" y="60" textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={26} fill="#fff">STOP</text>
      </svg>
    </div>
  );
};

const IntroScreen: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: IDLE }}>
    <Lines f={f} lines={[{ text: "Naya inbox", at: 2 }, { text: "liya?", at: t(2), color: "#F6C93C", font: SERIF }]} />
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 40, display: "flex", flexDirection: "column", gap: 12, opacity: clamp(lin(f, 10, 18)) }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ height: 40, borderRadius: 10, background: "rgba(246,241,232,0.14)", border: "3px dashed rgba(246,241,232,0.35)" }} />
      ))}
    </div>
  </AbsoluteFill>
);

const BulkScreen: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const n = clamp(Math.floor((f - S_BULK) / 2), 0, 9);
  const nope = f >= t(6) - 1;
  return (
    <AbsoluteFill style={{ background: nope ? "#8E1E2A" : IDLE }}>
      <div style={{ position: "absolute", left: 50, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 58, color: CREAM }}>{typed("Seedha bulk emails", f, S_BULK, 1.1)}</div>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 60 + (i % 5) * 136 + jit(sf, `b${i}`, 3), top: 150 + Math.floor(i / 5) * 110, transform: `rotate(${(random(`br${i}`) - 0.5) * 16}deg)` }}>
          <Envelope w={120} />
        </div>
      ))}
      {nope && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", transform: `scale(${pop(f, t(6) - 1)})` }}>
          <div style={{ padding: "6px 30px", borderRadius: 16, background: CREAM, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: "#8E1E2A" }}>mat bhejo.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const STEPS = [t(9), t(10), t(11), t(12), t(14)];

const WarmScreen: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#F4E2C8" }}>
    <div style={{ position: "absolute", left: 50, top: 34, fontFamily: SANS, fontWeight: 800, fontSize: 60, color: INK }}>
      Pehle <span style={{ fontFamily: SERIF, fontStyle: "italic", color: "#D9631E" }}>warm-up</span>
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 40, height: 250, display: "flex", alignItems: "flex-end", gap: 22, borderBottom: `4px solid ${INK}` }}>
      {STEPS.map((at, i) => {
        const g = expoOut(lin(f, at - 4, at + 6));
        return <div key={i} style={{ flex: 1, height: `${(0.22 + i * 0.19) * 100 * g}%`, background: i < 2 ? "#F2A65A" : "#D9631E", borderRadius: "12px 12px 0 0" }} />;
      })}
    </div>
    <div style={{ position: "absolute", left: 50, top: 112, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 46, color: "#8A3B1E", opacity: f >= t(12) - 2 ? 1 : 0 }}>dheere dheere</div>
  </AbsoluteFill>
);

const FixScreen: React.FC<{ f: number }> = ({ f }) => {
  const logo = expoOut(lin(f, S_FIX, S_FIX + 6));
  const on = f >= t(18) - 2;
  const gauge = 0.48 + Math.sin(f * 0.12) * 0.04;
  return (
    <AbsoluteFill style={{ background: C.navyPanel }}>
      <div style={{ position: "absolute", left: 50, top: 36, opacity: logo }}>
        <Logo variant="white" width={300} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 130, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: CREAM }}>Auto warm-up</div>
        <div style={{ width: 130, height: 66, borderRadius: 33, background: on ? C.success : "rgba(255,255,255,0.2)", position: "relative" }}>
          <div style={{ position: "absolute", top: 6, left: on ? 70 : 6, width: 54, height: 54, borderRadius: 27, background: "#fff" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 240, opacity: clamp(lin(f, t(21) - 6, t(21))) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: CREAM, marginBottom: 14 }}>Safe limits</div>
        <div style={{ position: "relative", height: 40, borderRadius: 20, background: "linear-gradient(90deg, #30C898 0%, #30C898 62%, #F4C424 62%, #F4C424 80%, #F05468 80%)" }}>
          <div style={{ position: "absolute", left: `calc(${gauge * 100}% - 14px)`, top: -10, width: 28, height: 60, borderRadius: 8, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.4)" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const WriteScreen: React.FC<{ f: number }> = ({ f }) => {
  const sent = f >= t(27) + 8;
  return (
    <AbsoluteFill style={{ background: "#F4EFE4" }}>
      <div style={{ position: "absolute", left: 50, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 56, color: INK }}>{typed("Aap bas likhiye.", f, S_WRITE, 1.1)}</div>
      <div style={{ position: "absolute", left: 50, top: 130, right: 50, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: INK }}>{typed("Hi Priya,", f, S_WRITE + 10, 1.5)}</div>
        {[0.88, 0.72, 0.8].map((w, i) => (
          <div key={i} style={{ height: 14, width: `${w * 100 * clamp(lin(f, S_WRITE + 18 + i * 6, S_WRITE + 28 + i * 6))}%`, background: "rgba(29,27,26,0.3)", borderRadius: 7 }} />
        ))}
      </div>
      <div style={{ position: "absolute", right: 50, bottom: 40, padding: "14px 40px", borderRadius: 30, background: sent ? C.success : C.brandBlue, fontFamily: SANS, fontWeight: 800, fontSize: 48, color: "#fff", opacity: clamp(lin(f, t(26), t(26) + 6)) }}>{sent ? "Sent ✓" : "Send"}</div>
    </AbsoluteFill>
  );
};

export const WarmupDesk: React.FC = () => {
  const f = useCurrentFrame();
  const sf = step(f, 2);
  const typing = f < t(2) + 10 || (f >= S_BULK && f < t(5) + 8) || (f >= S_WRITE && f < t(27) + 6);
  const zoom = inOut(lin(f, END_AT - 16, END_AT + 2));
  const textOut = 1 - lin(f, END_AT - 18, END_AT - 12);
  const scr = f < S_BULK ? "p1" : f < S_WARM ? "p2" : f < S_FIX ? "p3" : f < S_WRITE ? "p4" : "p5";
  const bg = scr === "p1" ? IDLE : scr === "p2" ? "#8E1E2A" : scr === "p3" ? "#F4E2C8" : scr === "p4" ? C.navyPanel : "#F4EFE4";
  return (
    <AbsoluteFill style={{ background: DESK }}>
      <AbsoluteFill style={{ transform: `translate(${jit(sf, "cam", 1.5)}px, ${jit(sf, "camy", 1.5)}px) scale(${1.02 + zoom * 3.8})`, transformOrigin: `${(SX + SW / 2) / 10.8}% ${(SY + SH / 2) / 19.2}%` }}>
        <Kraft color={DESK} seed={41} />
        <Notebook />
        <Mug f={f} kind={f >= S_WRITE ? "heart" : "plain"} heat={f >= S_WARM && f < S_WRITE ? 1 : 0} />
        <NewSticker f={f} />
        <StopSign f={f} />
        <Tags f={f} names={["warm-up: ON", "safe limits", "no bulk blasts"]} at={t(18)} outAt={S_WRITE} x={330} y={290} gap={10} />
        <Keyboard />
        <Lid bg={bg}>
          <AbsoluteFill style={{ opacity: scr === "p5" ? textOut : 1 }}>
            {scr === "p1" && <IntroScreen f={f} />}
            {scr === "p2" && <BulkScreen f={f} />}
            {scr === "p3" && <WarmScreen f={f} />}
            {scr === "p4" && <FixScreen f={f} />}
            {scr === "p5" && <WriteScreen f={f} />}
          </AbsoluteFill>
        </Lid>
        <Hands f={f} typing={typing} />
      </AbsoluteFill>
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Pehle warm-up.", "*Phir send.*"]} proof={["Auto warm-up", "Safe limits per inbox", "Alag domains"]} secondary="Link bio mein hai" />
        </Sequence>
      )}
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

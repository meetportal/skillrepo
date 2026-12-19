import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { SANS } from "../../lib/brand";
import { expoOut, jit, lin } from "../craft";
import { Bubble, Burst, Caption, ComicPaper, FULL_PAGE, HERO_BLUE, Hero, INK, LINE, POW, Panel, PageCamera, type Rect, SKY, SpeedLines, pop } from "../kits/comic";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_PAGE, S_SPAM, S_TIRED, t } from "./timing";

const P1: Rect = { x: 40, y: 220, w: 1000, h: 560 };
const P2: Rect = { x: 40, y: 804, w: 488, h: 520 };
const P3: Rect = { x: 552, y: 804, w: 488, h: 520 };
const P4: Rect = { x: 40, y: 1348, w: 1000, h: 520 };

const MiniEnvelope: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 92, height: 60, background: "#fff", border: `5px solid ${INK}`, borderRadius: 8, transform: `rotate(${rot}deg)` }}>
    <svg width="100%" height="100%" viewBox="0 0 92 60" style={{ position: "absolute", inset: 0 }}>
      <path d="M4 4 L46 34 L88 4" fill="none" stroke="#C9C1AE" strokeWidth={4} />
    </svg>
  </div>
);

const SpamFolder: React.FC = () => (
  <div style={{ position: "absolute", left: 104, top: 392, width: 280, height: 150 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 110, height: 40, background: "#3B3F4A", border: `${LINE - 2}px solid ${INK}`, borderRadius: "12px 12px 0 0" }} />
    <div style={{ position: "absolute", left: 0, top: 26, right: 0, bottom: 0, background: "#3B3F4A", border: `${LINE - 2}px solid ${INK}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: "0.06em" }}>SPAM</div>
  </div>
);

export const ComicPage: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f >= t(18) && f < t(18) + 10 ? (1 - (f - t(18)) / 10) * 12 : 0;
  const stack = Math.max(0, Math.min(6, Math.floor((f - t(7)) / 5) + 1));
  const fly = expoOut(lin(f, S_FIX + 4, t(28)));
  return (
    <AbsoluteFill style={{ background: "#2B2622" }}>
      <AbsoluteFill style={{ transform: `translate(${jit(f, "cx", shake, 1)}px, ${jit(f, "cy", shake, 1)}px)` }}>
        <PageCamera f={f} shots={[{ at: 0, r: P1 }, { at: S_TIRED, r: P2 }, { at: S_SPAM, r: P3 }, { at: S_FIX, r: P4 }, { at: S_PAGE, r: FULL_PAGE, fit: 1000 }]}>
          <AbsoluteFill style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
            <ComicPaper />
          </AbsoluteFill>
          <Panel r={P1} f={f} at={0} bg={SKY} dots="rgba(40,112,188,0.16)">
            <Hero f={f} mood={f >= t(4) ? "hero" : "happy"} size={440} x={700} y={310} rot={f >= t(4) ? -6 : 0} />
            <Caption f={f} at={t(0)} x={30} y={30} size={50}>Ye hai aapka email.</Caption>
            <Bubble f={f} at={t(4)} x={70} y={190} w={360} tail={[520, 300]} size={52}>Hero type!</Bubble>
          </Panel>
          <Panel r={P2} f={f} at={S_TIRED + 4} bg="#F3E3B0" dots="rgba(232,64,47,0.14)" from="left">
            {Array.from({ length: stack }).map((_, i) => (
              <MiniEnvelope key={i} x={276 + (i % 2) * 14 - 6} y={232 - i * 40} rot={(i % 3) * 5 - 5} />
            ))}
            <Hero f={f} mood="tired" size={240} x={330} y={370} bob={false} />
            <Caption f={f} at={t(7)} x={16} y={16} size={32}>Roz. Ek hi domain.</Caption>
            <Bubble f={f} at={t(14)} x={18} y={150} w={210} tail={[262, 330]} kind="thought" size={30}>Thak gaya...</Bubble>
          </Panel>
          <Panel r={P3} f={f} at={S_SPAM + 4} bg={POW} from="right">
            <SpeedLines w={P3.w} h={P3.h} cy={180} f={f} />
            <SpamFolder />
            <Hero f={f} mood="dizzy" size={200} x={244} y={250 + expoOut(lin(f, t(17), t(18) + 6)) * 120} rot={24 + (f % 60) * 2} bob={false} />
            <Caption f={f} at={t(16)} x={16} y={16} size={32} color="#fff">Phir seedha...</Caption>
            <Burst f={f} at={t(18)} text="SPAM!" x={320} y={200} size={250} />
          </Panel>
          <Panel r={P4} f={f} at={S_FIX + 4} bg={HERO_BLUE} from="bottom">
            <SpeedLines w={P4.w} h={P4.h} cx={300} cy={280} f={f} color="rgba(255,255,255,0.28)" />
            <Hero f={f} mood="hero" size={330} x={220 + fly * 120} y={300 - fly * 30} rot={-14} />
            <Caption f={f} at={t(19)} x={30} y={28} size={52}>Mail Infra</Caption>
            {[["Alag domains", t(23)], ["Warm-up", t(25)], ["Safe limits", t(27)]].map(([label, at], i) => (
              <div key={label} style={{ position: "absolute", left: 590, top: 140 + i * 116, transform: `scale(${pop(f, at as number)}) rotate(${i % 2 ? 2 : -2}deg)`, transformOrigin: "0 50%", padding: "10px 24px", background: "#fff", border: `${LINE - 2}px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK, textTransform: "uppercase", whiteSpace: "nowrap" }}>{label as string}</div>
            ))}
          </Panel>
          <Burst f={f} at={t(31)} text="HAR INBOX TAK!" x={540} y={1070} size={500} rot={-6} />
        </PageCamera>
      </AbsoluteFill>
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Hero ko do", "*sahi setup.*"]} proof={["Alag domains", "Warm-up", "Safe limits"]} secondary="Link bio mein hai" />
        </Sequence>
      )}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

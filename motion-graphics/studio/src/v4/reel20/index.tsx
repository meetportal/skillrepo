import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { CUTOUT, GraphNote, Kraft, Leaf, PaperHand, SHADOW, Tape, backOut, clamp, expoOut, jit, lin, step, tearClip, typed } from "../craft";
import { INK, Pattern, RED, RansomWord, Suit, TANGERINE, TV, TVText } from "../kits/collage";
import { Envelope } from "../kits/desk";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_OFFER, S_ONE, S_SIGNS, t } from "./timing";

const NEWS = "#EDE8DC";

const stampIn = (f: number, at: number) => (f < at ? 0 : f - at < 6 ? 1.35 - 0.35 * backOut((f - at) / 6) : 1);

const SceneHook: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const word = stampIn(f, t(3) - 1);
  return (
    <AbsoluteFill>
      <Kraft seed={31} color="#C89B6A" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 84, color: INK, opacity: f >= 2 ? 1 : 0 }}>IS YOUR DOMAIN</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, opacity: word > 0 ? 1 : 0, transform: `scale(${word})` }}>
        <RansomWord text="BURNING?" f={f} size={118} colors={[[RED, "#FFF3E4"], [TANGERINE, "#151515"], ["#151515", "#FFB347"]]} seed="B" />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", transform: `rotate(${jit(sf, "s", 0.6)}deg)`, filter: CUTOUT }}>
        <Suit w={680} />
      </div>
      <div style={{ position: "absolute", left: 540 - 240, top: 760 + jit(sf, "ty", 3), transform: `rotate(${-3 + jit(sf, "tr", 1.2)}deg)` }}>
        <TV w={480}>
          <Pattern word="BURN" f={f} size={44} color="#FFE6C7" outline={RED} />
        </TV>
      </div>
      <Leaf x={120} y={1880} rot={-22} s={1.1} color="#8A3B1E" />
      <Leaf x={960} y={1880} rot={20} s={1.1} color="#A24A22" />
    </AbsoluteFill>
  );
};

const SIGNS = [
  { at: t(4), text: "REPLIES DRY UP", y: 520, rot: -3 },
  { at: t(7), text: "OPENS VANISH", y: 860, rot: 2 },
  { at: t(9), text: "BOUNCES PILE UP", y: 1200, rot: -1.5 },
];

const SceneSigns: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  return (
    <AbsoluteFill>
      <Kraft seed={32} color="#C89B6A" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 70, color: INK }}>the warning signs</div>
      {SIGNS.map((s, i) => {
        const p = expoOut(lin(f, s.at - 8, s.at + 2));
        const hand = clamp(lin(f, s.at - 8, s.at + 10));
        const handX = i % 2 ? 1180 - Math.sin(hand * Math.PI) * 300 : -100 + Math.sin(hand * Math.PI) * 300;
        return (
          <div key={s.text}>
            <div style={{ position: "absolute", left: 80, top: s.y, opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - p) * (i % 2 ? 1100 : -1100)}px) rotate(${s.rot + jit(sf, `g${i}`, 0.5)}deg)` }}>
              <div style={{ width: 920, height: 200, background: NEWS, filter: SHADOW, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", clipPath: "polygon(0 4%, 6% 0, 14% 5%, 25% 1%, 38% 4%, 52% 0, 66% 5%, 80% 1%, 92% 4%, 100% 0, 100% 96%, 90% 100%, 76% 95%, 60% 100%, 44% 96%, 30% 100%, 16% 95%, 0 100%)" }}>
                <div style={{ width: 96, height: 96, borderRadius: "50%", background: RED, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 70, lineHeight: "92px", textAlign: "center", flexShrink: 0, transform: `scale(${stampIn(f, s.at + 6)})` }}>↓</div>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: INK, letterSpacing: "-0.02em", lineHeight: 1 }}>{s.text}</div>
              </div>
              <Tape x={70} y={10} rot={-24} w={150} />
            </div>
            {hand > 0 && hand < 1 && <PaperHand x={handX} y={s.y + 120} rot={i % 2 ? -80 : 80} scale={0.9} />}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneOffer: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const card = expoOut(lin(f, S_OFFER + 4, S_OFFER + 16));
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: INK, lineHeight: 1.05 }}>
        It's not your
        <div style={{ fontSize: 170, color: INK, textShadow: `8px 8px 0 ${TANGERINE}`, opacity: f >= t(16) - 2 ? 1 : 0.15 }}>OFFER.</div>
      </div>
      <div style={{ position: "absolute", left: 540 - 300, top: 800, width: 600, height: 640, transform: `translateY(${(1 - card) * 900}px) rotate(${-4 + jit(sf, "c", 0.6)}deg)`, filter: CUTOUT }}>
        <div style={{ width: "100%", height: "100%", background: "#FFFDF7", borderRadius: 24, padding: "60px 56px", display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: INK }}>Your offer</div>
          {[0.9, 0.75, 0.85, 0.6].map((w, i) => (
            <div key={i} style={{ height: 18, width: `${w * 100}%`, background: "rgba(20,24,40,0.2)", borderRadius: 9 }} />
          ))}
          <div style={{ marginTop: 20, alignSelf: "flex-start", padding: "16px 34px", borderRadius: 40, background: C.brandBlue, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 48 }}>Book a call</div>
        </div>
      </div>
      {f >= t(16) && (
        <div style={{ position: "absolute", left: 560, top: 1240, transform: `rotate(-10deg) scale(${stampIn(f, t(16))})` }}>
          <div style={{ border: `10px solid ${C.success}`, borderRadius: 26, padding: "8px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.success, background: "rgba(255,255,255,0.75)" }}>FINE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SceneOne: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const n = clamp(Math.floor((f - S_ONE) / 2.2), 0, 14);
  const strain = f >= t(21) ? jit(f, "strain", 4, 2) : 0;
  return (
    <AbsoluteFill>
      <Kraft seed={33} color="#C89B6A" />
      <div style={{ position: "absolute", left: 60, right: 60, top: 280, fontFamily: SANS, fontWeight: 900, lineHeight: 1 }}>
        <div style={{ fontSize: 80, color: INK }}>ONE DOMAIN</div>
        <div style={{ fontSize: 80, color: RED, opacity: f >= t(21) - 2 ? 1 : 0 }}>DOING ALL</div>
        <div style={{ fontSize: 80, color: RED, opacity: f >= t(23) - 2 ? 1 : 0 }}>THE WORK.</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 1130, transform: `translateX(${strain}px) rotate(${jit(sf, "s1", 0.8)}deg)`, filter: CUTOUT }}>
        <Suit w={520} />
      </div>
      <div style={{ position: "absolute", left: 90 + 260 - 190, top: 860 + strain }}>
        <TV w={380}>
          <TVText w={380} text="ONE" bg={RED} />
        </TV>
      </div>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 640 + (random(`ex${i}`) - 0.5) * 50 + strain * (i / 8), top: 1560 - i * 62, transform: `rotate(${(random(`er${i}`) - 0.5) * 22 + jit(sf, `e${i}`, 2)}deg)`, filter: CUTOUT }}>
          <Envelope w={240} color={i % 3 === 0 ? "#F6E7C8" : "#F7F3EA"} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

const FIX_NOTES = [
  { at: t(32), text: "warm every inbox" },
  { at: t(36), text: "keep safe limits" },
];

const SceneFix: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const head = expoOut(lin(f, S_FIX, S_FIX + 8));
  const trio = expoOut(lin(f, t(27) - 6, t(27) + 8));
  const domains = ["brand.co", "getbrand.com", "trybrand.io"];
  return (
    <AbsoluteFill>
      <Kraft seed={34} color="#CDA97E" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, transform: `translateY(${(1 - head) * -400}px)` }}>
        <RansomWord text="MAIL INFRA" f={f} size={104} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 460, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 66, color: INK, opacity: f >= t(27) - 2 ? 1 : 0 }}>spreads the sending</div>
      {domains.map((d, i) => {
        const x = 60 + i * 330;
        return (
          <div key={d} style={{ position: "absolute", left: x, top: 600, width: 300, opacity: trio > 0 ? 1 : 0, transform: `translateY(${(1 - trio) * (700 + i * 120)}px) rotate(${jit(sf, `t${i}`, 0.8)}deg)` }}>
            <div style={{ position: "absolute", left: 30, top: 260, filter: CUTOUT }}>
              <Suit w={240} cloth={i === 1 ? ["#24324F", "#36486E"] : ["#2A2A2E", "#4A4A50"]} />
            </div>
            <div style={{ position: "absolute", left: 40, top: 70 }}>
              <TV w={220}>
                <AbsoluteFill style={{ background: C.success, alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 70 }}>✓</AbsoluteFill>
              </TV>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "center" }}>
              <div style={{ padding: "6px 16px", background: "#F7F3EA", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK, filter: SHADOW, transform: `rotate(${(i - 1) * 4}deg)`, whiteSpace: "nowrap" }}>{d}</div>
            </div>
          </div>
        );
      })}
      {FIX_NOTES.map((n, i) => {
        const p = expoOut(lin(f, n.at - 8, n.at + 2));
        return (
          <div key={n.text} style={{ position: "absolute", left: 100, top: 1170 + i * 210, opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - p) * -900}px) rotate(${(i ? 1.5 : -2) + jit(sf, `n${i}`, 0.5)}deg)` }}>
            <GraphNote w={880} h={160}>
              <span>{typed(n.text, f, n.at - 4, 1.2)}</span>
              {f >= n.at + 14 && <span style={{ marginLeft: "auto", marginRight: 46, width: 74, height: 74, borderRadius: "50%", background: C.success, color: "#fff", fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${backOut(clamp((f - n.at - 14) / 6))})` }}>✓</span>}
            </GraphNote>
            <Tape x={60} y={20} rot={-30} w={140} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const BurningCollage: React.FC = () => {
  const f = useCurrentFrame();
  const scene = (from: number, to: number, el: React.ReactNode, seed: string) =>
    f >= from - 3 && f < to + 12 ? <AbsoluteFill style={{ clipPath: f >= to - 3 ? tearClip(lin(f, to - 3, to + 9), seed) : undefined }}>{el}</AbsoluteFill> : null;
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      {f >= S_FIX - 3 && f < END_AT + 12 && <SceneFix f={f} />}
      {scene(S_ONE, S_FIX, <SceneOne f={f} />, "w4")}
      {scene(S_OFFER, S_ONE, <SceneOffer f={f} />, "w3")}
      {scene(S_SIGNS, S_OFFER, <SceneSigns f={f} />, "w2")}
      {scene(0, S_SIGNS, <SceneHook f={f} />, "w1")}
      {f >= END_AT - 2 && (
        <AbsoluteFill style={{ clipPath: f < END_AT + 12 ? tearClip(1 - lin(f, END_AT - 2, END_AT + 12), "end") : undefined }}>
          <Sequence from={END_AT - 2}>
            <EndCard top={420} reveal="dissolve" pulseAt={48} origin={[50, 50]} headline={["Cool the burn.", "*Spread it.*"]} proof={["Separate domains", "Warm inboxes", "Safe limits per inbox"]} />
          </Sequence>
        </AbsoluteFill>
      )}
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

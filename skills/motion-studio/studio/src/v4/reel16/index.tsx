import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { CUTOUT, GraphNote, Kraft, Leaf, PaperHand, SHADOW, Tape, backOut, clamp, expoOut, inOut, jit, lin, step, tearClip, typed } from "../craft";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_PHONE, S_SETUP, S_TEAR, S_TV, t } from "./timing";
import { Crowd, INK, Megaphone, PINK, Pattern, RED, RansomWord, SKY, Suit, TANGERINE, TV, WordStackPhone } from "../kits/collage";

const OUTLINE = "5px 0 0 #151515, -5px 0 0 #151515, 0 5px 0 #151515, 0 -5px 0 #151515, 4px 4px 0 #151515, -4px 4px 0 #151515, 4px -4px 0 #151515, -4px -4px 0 #151515, 10px 10px 0 #151515";

const COUNT = [
  { at: t(0), label: "3", bg: PINK },
  { at: t(1) + 6, label: "2", bg: SKY },
  { at: t(2), label: "1", bg: TANGERINE },
  { at: t(3), label: "GO", bg: PINK },
];

const SceneCountdown: React.FC<{ f: number }> = ({ f }) => {
  const cur = [...COUNT].reverse().find((c) => f >= c.at - 2) ?? COUNT[0]!;
  const flash = f - cur.at;
  const bounce = flash >= -2 && flash < 4 ? [1.08, 1.12, 1.04, 0.98, 1.0, 1.0][flash + 2] ?? 1 : 1;
  const sf = step(f, 2);
  return (
    <AbsoluteFill>
      <Kraft seed={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", transform: `rotate(${jit(sf, "suit", 0.6)}deg)`, filter: CUTOUT }}>
        <Suit w={720} />
      </div>
      <div style={{ position: "absolute", left: 540 - 250 + jit(sf, "tvx", 3), top: 650 + jit(sf, "tvy", 3), transform: `rotate(${-4 + jit(sf, "tvr", 1.2)}deg) scale(${bounce})` }}>
        <TV w={500} glitch={flash >= 0 && flash < 2 ? 1 : 0}>
          <AbsoluteFill style={{ background: cur.bg, alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: cur.label === "GO" ? 170 : 220, color: "#fff", textShadow: OUTLINE, lineHeight: 1 }}>{cur.label}</div>
          </AbsoluteFill>
        </TV>
      </div>
    </AbsoluteFill>
  );
};

const SceneTV: React.FC<{ f: number }> = ({ f }) => {
  const k = f - S_TV;
  const slide = expoOut(lin(k, 0, 14));
  const sf = step(f, 2);
  const zoom = inOut(lin(f, t(8) - 6, t(8) + 10));
  const tvScale = 1 + zoom * 5.4;
  const handsOut = inOut(lin(f, t(8) - 12, t(8) + 10));
  const spam = f - t(10);
  return (
    <AbsoluteFill>
      <Kraft seed={4} />
      <div style={{ position: "absolute", left: 540 - 340, top: 700, transform: `translate(${(1 - slide) * 700 + jit(sf, "tv2x", 2)}px, ${(1 - slide) * 520 - zoom * 120}px) rotate(${(1 - slide) * 14 + jit(sf, "tv2r", 0.8) - 2 * (1 - zoom)}deg) scale(${tvScale})`, transformOrigin: "36% 50%" }}>
        <TV w={680}>
          <Pattern word="SPAM" f={f} size={46} />
        </TV>
      </div>
      <PaperHand x={850 + (1 - slide) * 700 + handsOut * 600} y={1260 + (1 - slide) * 520} rot={-35} scale={1.05} />
      <PaperHand x={250 - handsOut * 700} y={520 - (1 - slide) * 900} rot={160} scale={0.95} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, opacity: k >= 4 ? 1 : 0, transform: `rotate(-2deg) translateY(${(1 - expoOut(lin(k, 4, 14))) * -60}px)` }}>
        <div style={{ display: "inline-block", background: "#F7F3EA", padding: "18px 34px", fontFamily: SANS, fontWeight: 800, fontSize: 70, color: INK, filter: SHADOW }}>Your cold emails</div>
        <div style={{ height: 18 }} />
        <div style={{ display: "inline-block", marginLeft: 120, background: INK, padding: "14px 30px", fontFamily: SANS, fontWeight: 800, fontSize: 60, color: "#F7F3EA", transform: "rotate(3deg)", opacity: clamp(lin(f, t(7) - 2, t(7) + 3)) }}>are landing in</div>
      </div>
      {spam >= 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", transform: `scale(${spam < 6 ? 1.6 - 0.6 * backOut(spam / 6) : 1}) rotate(-7deg)`, opacity: clamp(spam / 2) }}>
          <div style={{ background: RED, padding: "10px 50px 20px", fontFamily: SANS, fontWeight: 900, fontSize: 230, color: "#fff", lineHeight: 1, filter: CUTOUT, letterSpacing: "-0.03em" }}>SPAM.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SceneCopy: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const sheetIn = expoOut(lin(f, S_TEAR + 8, S_TEAR + 22));
  const stamp = f - t(15);
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: INK, lineHeight: 1.05, opacity: clamp(lin(f, t(11) - 2, t(11) + 4)) }}>
        Not your
        <div style={{ color: INK, textShadow: `6px 6px 0 ${SKY}`, fontSize: 150, opacity: clamp(lin(f, t(14), t(15) + 2)) }}>COPY.</div>
      </div>
      <div style={{ position: "absolute", left: 540 - 300, top: 760, width: 600, height: 760, background: "#FFFDF7", filter: CUTOUT, transform: `translateY(${(1 - sheetIn) * 900}px) rotate(${4 + jit(sf, "sheet", 0.6)}deg)`, padding: "70px 60px", display: "flex", flexDirection: "column", gap: 30 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: INK }}>Hi Sam,</div>
        {[0.92, 0.86, 0.95, 0.7, 0.9, 0.82, 0.6].map((w, i) => (
          <div key={i} style={{ height: 16, width: `${w * 100}%`, background: "rgba(20,24,40,0.22)", borderRadius: 8 }} />
        ))}
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: INK, marginTop: 20 }}>Best, Alex</div>
      </div>
      {stamp >= 0 && (
        <div style={{ position: "absolute", left: 600, top: 1180, transform: `rotate(-12deg) scale(${stamp < 5 ? 1.5 - 0.5 * backOut(stamp / 5) : 1})`, opacity: clamp(stamp / 2) }}>
          <div style={{ border: `10px solid ${C.success}`, borderRadius: 26, padding: "8px 30px", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.success, background: "rgba(255,255,255,0.7)" }}>FINE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SceneSetup: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const k = f - S_SETUP;
  const fig = expoOut(lin(k, 0, 12));
  const hands = expoOut(lin(f, t(19) - 4, t(19) + 8));
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: SANS, fontWeight: 900, lineHeight: 1 }}>
        <div style={{ fontSize: 84, color: "#3A3A3A", opacity: clamp(lin(f, t(16) - 2, t(16) + 4)) }}>BECAUSE OF YOUR</div>
        <div style={{ fontSize: 190, color: RED, letterSpacing: "-0.03em", opacity: clamp(lin(f, t(19) - 2, t(19) + 2)), transform: `scale(${f >= t(19) && f < t(19) + 6 ? 1.25 - 0.25 * backOut((f - t(19)) / 6) : 1})` }}>SETUP.</div>
      </div>
      <Leaf x={150} y={1820} rot={-24 + jit(sf, "l1", 1.5)} s={1.3} />
      <Leaf x={930} y={1800} rot={22 + jit(sf, "l2", 1.5)} s={1.2} color="#3E7F52" />
      <Leaf x={300} y={1900} rot={-8} s={1.0} color="#24573A" />
      <Leaf x={780} y={1920} rot={10} s={1.05} color="#2F6B45" />
      <div style={{ position: "absolute", left: 540 - 300, top: 1000, transform: `translateY(${(1 - fig) * 800}px) rotate(${jit(sf, "fig", 0.8)}deg)`, filter: CUTOUT }}>
        <Suit w={600} />
      </div>
      <div style={{ position: "absolute", left: 540 - 190, top: 830, transform: `translateY(${(1 - fig) * 800}px) rotate(${6 + jit(sf, "tv3", 1)}deg)` }}>
        <TV w={380}>
          <AbsoluteFill style={{ background: TANGERINE, alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: "#fff", WebkitTextStroke: "5px #151515", paintOrder: "stroke fill" }}>?!</AbsoluteFill>
        </TV>
      </div>
      <PaperHand x={-420 + hands * 640} y={1420} rot={80} point />
      <PaperHand x={1500 - hands * 660} y={1300} rot={-80} point />
    </AbsoluteFill>
  );
};

const PHONE_WORDS = [
  { at: t(20), word: "ONE DOMAIN", color: INK },
  { at: t(22), word: "NO WARM-UP", color: RED },
  { at: t(24), word: "NO SPF", color: INK },
  { at: t(26), word: "NO DKIM", color: RED },
  { at: t(28), word: "NO DMARC", color: INK },
];

const ScenePhone: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <Crowd f={f} />
    <WordStackPhone f={f} words={PHONE_WORDS} enter={expoOut(lin(f - S_PHONE, 2, 14))} />
  </AbsoluteFill>
);

const NOTES = [
  { at: t(34), text: "separate domains", y: 700, rot: -2 },
  { at: t(36), text: "warm inboxes", y: 920, rot: 1.5 },
  { at: t(38), text: "safe limits", y: 1140, rot: -1 },
];

const SceneFix: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 2);
  const head = expoOut(lin(f, S_FIX, S_FIX + 8));
  const right = f - t(33);
  return (
    <AbsoluteFill>
      <Kraft seed={9} color="#CDA97E" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, transform: `translateY(${(1 - head) * -400}px)` }}>
        <RansomWord text="MAIL INFRA" f={f} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 76, color: INK, opacity: clamp(lin(f, t(31) - 2, t(31) + 4)) }}>
        builds it <span style={{ color: RED }}>right</span>
        {right >= 0 && <span style={{ display: "inline-block", marginLeft: 16, color: C.success, transform: `scale(${right < 6 ? backOut(right / 6) : 1})` }}>✓</span>}
      </div>
      {NOTES.map((n, i) => {
        const p = expoOut(lin(f, S_FIX + 6 + i * 4, S_FIX + 16 + i * 4));
        return (
          <div key={n.text} style={{ position: "absolute", left: 100, top: n.y, opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - p) * -900}px) rotate(${n.rot + jit(sf, `n${i}`, 0.5)}deg)` }}>
            <GraphNote w={880} h={170}>
              <span>{typed(n.text, f, n.at - 2, 1.3)}</span>
              {f >= n.at + 18 && <span style={{ marginLeft: "auto", marginRight: 46, width: 74, height: 74, borderRadius: "50%", background: C.success, color: "#fff", fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${backOut(clamp((f - n.at - 18) / 6))})` }}>✓</span>}
            </GraphNote>
            <Tape x={60} y={20} rot={-30} w={140} />
            <div style={{ position: "absolute", right: 40, top: 6, width: 26, height: 26, borderRadius: "50%", background: RED }} />
          </div>
        );
      })}
      <Megaphone f={f} x={60} y={1330} scale={0.85} />
    </AbsoluteFill>
  );
};

export const RetroCollage: React.FC = () => {
  const f = useCurrentFrame();
  const tear = lin(f, S_TEAR - 3, S_TEAR + 9);
  const endTear = lin(f, END_AT - 2, END_AT + 12);
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      {f < S_TV + 1 && <SceneCountdown f={f} />}
      {f >= S_TEAR - 3 && f < S_SETUP && <SceneCopy f={f} />}
      {f >= S_TV && f < S_TEAR + 12 && (
        <AbsoluteFill style={{ clipPath: f >= S_TEAR - 3 ? tearClip(tear, "t1") : undefined }}>
          <SceneTV f={f} />
        </AbsoluteFill>
      )}
      {f >= S_SETUP && f < S_PHONE + 10 && <SceneSetup f={f} />}
      {f >= S_PHONE && f < S_FIX + 10 && (
        <AbsoluteFill style={{ clipPath: f < S_PHONE + 12 ? tearClip(1 - lin(f, S_PHONE, S_PHONE + 12), "ph") : undefined }}>
          <ScenePhone f={f} />
        </AbsoluteFill>
      )}
      {f >= S_FIX && f < END_AT + 14 && (
        <AbsoluteFill style={{ clipPath: f < S_FIX + 12 ? tearClip(1 - lin(f, S_FIX, S_FIX + 12), "fx") : undefined }}>
          <SceneFix f={f} />
        </AbsoluteFill>
      )}
      {f >= END_AT - 2 && (
        <AbsoluteFill style={{ clipPath: f < END_AT + 12 ? tearClip(1 - endTear, "end") : undefined }}>
          <Sequence from={END_AT - 2}>
            <EndCard top={420} reveal="fade" pulseAt={48} origin={[50, 50]} headline={["Cold email,", "set up *right.*"]} proof={["Separate domains", "Warm inboxes", "Safe limits per inbox"]} />
          </Sequence>
        </AbsoluteFill>
      )}
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

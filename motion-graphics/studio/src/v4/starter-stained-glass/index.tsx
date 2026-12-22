import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Logo } from "../../lib/logo";
import { expoOut, inOut, lin } from "../craft";
import { Beams, Block, Bloom, Caption, Dust, Floor, LancetGlass, Motes, Pools, quake, RED, Rose, Wall, WARM, WINDOW, WindowFrame } from "../kits/stained-glass";
import { EndCard } from "../reel09/endcard";
import { END_AT, LIGHT, S_BLOCK, S_BRAND, S_CLEAR, t } from "./timing";

const BLOCKS = [
  { lines: ["ONE", "DOMAIN"], at: t(8), stamp: { text: "SPAM", at: t(18) }, fall: t(21) },
  { lines: ["NO", "WARM-UP"], at: t(10), stamp: { text: "BOUNCED", at: t(19) }, fall: t(21) + 10 },
  { lines: ["NO", "LIMITS"], at: t(13), stamp: { text: "BLOCKED", at: t(20) }, fall: t(23) + 6 },
];
const FIXES = [t(28), t(30), t(31)];
const ORDER = [1, 0, 2];

const track = (f: number, keys: { at: number; v: number }[], len = 40) => {
  let v = keys[0]?.v ?? 0;
  let target = v;
  let start = keys[0]?.at ?? 0;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    v = v + (target - v) * inOut(lin(k.at, start, start + len));
    target = k.v;
    start = k.at;
  }
  return v + (target - v) * inOut(lin(f, start, start + len));
};

export const StainedGlass: React.FC = () => {
  const f = useCurrentFrame();
  const lancets = WINDOW.lancets;
  const blocked = BLOCKS.map((b) => lin(f, b.at + 6, b.at + 12) * (1 - lin(f, b.fall, b.fall + 8)));
  const dimming = BLOCKS.reduce((acc, b) => acc + lin(f, b.at + 8, b.at + 16), 0) / BLOCKS.length;
  const on = (i: number) => expoOut(lin(f, LIGHT + (ORDER[i] ?? 0) * 6, LIGHT + 16 + (ORDER[i] ?? 0) * 6));
  const flicker = 0.03 * Math.sin(f / 7) + 0.02 * Math.sin(f / 3.1);
  const before = (0.3 + flicker) * (1 - 0.7 * dimming);
  const flare = (i: number) => {
    const at = FIXES[i] ?? 9999;
    return f < at ? 0 : Math.max(0.35, 1 - (f - at) / 30) * lin(f, at, at + 4);
  };
  const lit = (i: number) => (f < LIGHT ? before : before + (1 - before) * on(i));
  const beams = lancets.map((_, i) => (f < LIGHT ? 1.2 * before * (1 - blocked[i]!) : on(i) * (0.85 + 0.15 * flare(i))));
  const grow = f < LIGHT ? 0.8 : 0.8 + 0.2 * expoOut(lin(f, LIGHT, LIGHT + 22));
  const pools = lancets.map((_, i) => (f < LIGHT ? 0.9 * before * (1 - blocked[i]!) : lin(f, LIGHT + 10 + (ORDER[i] ?? 0) * 6, LIGHT + 30 + (ORDER[i] ?? 0) * 6) * (0.75 + 0.25 * flare(i))));
  const bloom = f < LIGHT ? 0 : Math.max(0, 1 - (f - LIGHT) / 24) * lin(f, LIGHT - 2, LIGHT + 2) * 0.9;
  const roomGlow = f < LIGHT ? before * 0.5 : 0.25 + 0.75 * on(1);
  const scale = track(f, [
    { at: 0, v: 1.0 },
    { at: S_BLOCK, v: 1.05 },
    { at: t(18) - 6, v: 1.1 },
    { at: S_CLEAR, v: 1.03 },
    { at: LIGHT, v: 0.98 },
    { at: S_BRAND, v: 1.01 },
  ]);
  const cy = track(f, [
    { at: 0, v: 960 },
    { at: S_BLOCK, v: 900 },
    { at: t(18) - 6, v: 880 },
    { at: S_CLEAR, v: 920 },
    { at: LIGHT, v: 990 },
    { at: S_BRAND, v: 960 },
  ]);
  const hits = [...BLOCKS.map((b) => b.at + 10), ...BLOCKS.map((b) => b.stamp.at)];
  const [qx, qy] = quake(f, hits, 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0E0C12" }}>
      <AbsoluteFill style={{ transformOrigin: "540px 960px", transform: `translate(${qx}px, ${qy + (960 - cy) * scale}px) scale(${scale})` }}>
        <Wall glow={roomGlow} />
        <Floor glow={f < LIGHT ? before * 0.3 : on(1)} />
        <Pools lancets={lancets} amount={pools} grow={f < LIGHT ? 0.7 : 0.7 + 0.3 * expoOut(lin(f, LIGHT + 6, LIGHT + 30))} />
        <WindowFrame>
          <Rose lit={f < LIGHT ? before * 0.8 : before + (1 - before) * expoOut(lin(f, LIGHT - 6, LIGHT + 10))} />
          {lancets.map((l, i) => (
            <LancetGlass key={i} l={l} lit={lit(i)} flare={flare(i)} seed={i + 1} motif={i === 1 ? "envelope" : null} />
          ))}
        </WindowFrame>
        {BLOCKS.map((b, i) => (
          <Block key={i} f={f} l={lancets[i]!} at={b.at} fallAt={b.fall} lines={b.lines} stamp={b.stamp} seed={i} />
        ))}
        {BLOCKS.map((b, i) => (
          <Dust key={`d${i}`} f={f} at={b.at + 10} x={lancets[i]!.x} y={lancets[i]!.bottom} w={lancets[i]!.w} />
        ))}
        <Beams lancets={lancets} amount={beams} grow={grow} f={f} />
        <Motes f={f} amount={f < LIGHT ? before * 0.4 : on(1)} />
      </AbsoluteFill>
      <Bloom amount={bloom} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Caption
        f={f}
        outAt={S_BRAND}
        items={[
          { at: t(0), text: "Let the *light* in." },
          { at: t(15), text: "They *block* it out.", color: RED },
          { at: t(18), text: "" },
          { at: t(21), text: "*Clear* the blocks," },
          { at: t(24), text: "and the *light* returns:" },
          { at: t(28), text: "*Separate* domains,", color: "#7FB0F5" },
          { at: t(30), text: "*Warm-up*,", color: "#F4C76A" },
          { at: t(31), text: "*Safe* limits.", color: "#5FD6C8" },
        ]}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", opacity: lin(f, S_BRAND + 4, S_BRAND + 16), transform: `scale(${0.94 + 0.06 * expoOut(lin(f, S_BRAND + 4, S_BRAND + 24))})`, filter: `drop-shadow(0 0 24px ${WARM})` }}>
        <Logo variant="white" width={560} />
      </div>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 40]} headline={["Let the", "*light* in."]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { CameraMotionBlur } from "@remotion/motion-blur";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C } from "../../lib/brand";
import { EndCard } from "../../lib/end-card";
import { GlassCanvas, Glow, type Cam, type V3 } from "../glass";
import { clamp, drift, expoIn, expoOut, heavy, hexMix, inOut, mix, pop, ramp, snap } from "../motion";
import { Backdrop3D, Floor, Fog, GlassEnvelope, Horizon, Ring } from "../props";
import { Dust, Kicker, Shafts, Streak, Vignette } from "../stage";
import { Word3D } from "../word3d";
import { BLUE_GLASS, Chip, Cracks, DomainTile, GlassArrow, Gauge, MiniEnvelope, Padlock, Shockwave } from "./objects";
import { CUTS, DURATION, END_AT, t } from "./timing";

export { DURATION };

const STUDIO = { key: "#FFFFFF", strip: "#BFD6FF", rim: "#4A8EDB", floor: "#0A1226", base: "#03050C" };
const SILVER = { top: "#FFFFFF", bottom: "#8E9DBA" };
const WORD_POS: V3 = [0, 1.45, -0.9];
const WORD_W = 2.45;

type ShotProps = { from: number; to: number; haze: string; rim: string; cam: (f: number) => Cam; floorScroll?: number; children: (f: number) => ReactNode };

type Move = "push" | "up" | "side" | "pull" | "none";

const baseCam = (f: number, len: number, push = 0.6, enter: Move = "push", exit: Move = "push", g = f): Cam => {
  const e = 1 - expoOut(clamp(f / 13));
  const x = expoIn(clamp((f - (len - 7)) / 7));
  let px = drift(g, 5, 0.12);
  let py = 1.35 + drift(g, 8, 0.05);
  let pz = 9.5 - (f / len) * push;
  let tx = 0;
  let ty = 0.95;
  const apply = (m: Move, k: number, sign: number) => {
    if (m === "push") {
      pz += sign > 0 ? -k * 3.6 : k * 2.6;
      py += sign > 0 ? k * 0.2 : 0;
      ty += sign > 0 ? k * 0.15 : 0;
    } else if (m === "up") {
      ty += sign * k * (sign > 0 ? 3.2 : 1.3);
      py += sign * k * (sign > 0 ? 3.2 : 1.3);
    } else if (m === "side") {
      tx += sign * k * 2.6;
      px += sign * k * 2.6;
    } else if (m === "pull") {
      pz += sign > 0 ? k * 6 : -k * 3;
    }
  };
  apply(enter, e, -1);
  apply(exit, x, 1);
  return { position: [px, py, pz], target: [tx, ty, 0], roll: Math.sin(g * 0.02) * 0.012 };
};

const Scene: React.FC<{ f: number; len: number; haze: string; rim: string; cam: Cam; floorScroll: number; children: ReactNode }> = ({ haze, rim, cam, floorScroll, children }) => (
  <GlassCanvas cam={cam} studio={STUDIO} env={1.5}>
    <Backdrop3D top="#050913" bottom="#020307" haze={haze} hazeAmount={0.6} hazeY={0.55} />
    <Horizon y={-1.25} color={haze} opacity={0.3} />
    <Fog color="#03050B" near={8} far={19} />
    <ambientLight intensity={0.15} />
    <directionalLight position={[-3, 7, 5]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} />
    <pointLight position={[3, 1.5, -2]} intensity={14} color={rim} distance={12} />
    <Floor y={-1.25} line="#2A4B86" gridAmount={0.22} scroll={floorScroll} />
    {children}
  </GlassCanvas>
);

const Shot: React.FC<ShotProps> = ({ from, to, haze, rim, cam, floorScroll = 0, children }) => {
  const len = to - from;
  return (
    <Sequence from={from} durationInFrames={len} layout="none">
      <ShotBody len={len} haze={haze} rim={rim} cam={cam} floorScroll={floorScroll} from={from}>
        {children}
      </ShotBody>
    </Sequence>
  );
};

const ShotBody: React.FC<{ len: number; from: number; haze: string; rim: string; cam: (f: number) => Cam; floorScroll: number; children: (f: number) => ReactNode }> = ({ len, from, haze, rim, cam, floorScroll, children }) => {
  const f = useCurrentFrame();
  const fast = f < 9 || f > len - 9;
  const inner = <Inner from={from} len={len} haze={haze} rim={rim} cam={cam} floorScroll={floorScroll} render={children} />;
  return fast ? (
    <CameraMotionBlur shutterAngle={180} samples={10}>
      {inner}
    </CameraMotionBlur>
  ) : (
    inner
  );
};

const Inner: React.FC<{ from: number; len: number; haze: string; rim: string; cam: (f: number) => Cam; floorScroll: number; render: (f: number) => ReactNode }> = ({ from, len, haze, rim, cam, floorScroll, render }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Scene f={f} len={len} haze={haze} rim={rim} cam={cam(f)} floorScroll={floorScroll + (f + from) * 0.0015}>
        {render(f + from)}
      </Scene>
    </AbsoluteFill>
  );
};

const shake = (g: number, at: number, amp = 0.06) => {
  const k = g - at;
  if (k < 0 || k > 14) return [0, 0] as const;
  const d = Math.exp(-k / 4) * amp;
  return [Math.sin(k * 2.7) * d, Math.cos(k * 3.3) * d] as const;
};

const Hook = (g: number) => {
  const drop = heavy(g + 9);
  const spin = heavy(g - t(6) + 4);
  return (
    <>
      <Word3D text="EMAILS" at={-20} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={SILVER} sheenAt={10} out={t(4) - 13} exit="flipOut" stagger={0} entrance="none" />
      <Word3D text="PROBLEM" at={t(4) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={SILVER} sheenAt={t(4) + 8} out={t(5) - 6} exit="flipOut" stagger={0} />
      <Word3D text="SETUP" at={t(6) - 3} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={SILVER} entrance="flip" sheenAt={t(6) + 10} tint="#FFC48C" tintAt={t(6) + 4} />
      <group position={[0.12, mix(-0.9, 0.5, drop) + drift(g, 1, 0.06), 0.3]} rotation={[0.24 + (1 - drop) * 0.6, -0.62 + spin * Math.PI * 2 + drift(g, 3, 0.05), 0.12 * drop]}>
        <Glow color="#6FA8FF" size={4.2} opacity={0.5} position={[0, 0, -0.6]} />
        <GlassEnvelope glass={BLUE_GLASS} core={C.brandBlueOnDark} scale={0.72} />
      </group>
    </>
  );
};

const STREAM = Array.from({ length: 11 }, (_, i) => ({ start: t(8) - 6 + i * 6, x: (i % 2 ? 1 : -1) * (1.6 + random(`sx${i}`) * 0.4), y: 0.2 + random(`sy${i}`) * 0.8, z: 0.9 + random(`sz${i}`) * 0.8, spin: random(`ss${i}`) * 2 }));

const streamTo = (g: number, s: (typeof STREAM)[number], dest: V3, dur = 16) => {
  const p = clamp((g - s.start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = inOut(p);
  const pos: V3 = [mix(s.x, dest[0], e), mix(s.y, dest[1], e) + Math.sin(Math.PI * e) * 0.6, mix(s.z, dest[2], e)];
  return { pos, scale: 1 - Math.pow(p, 6) * 0.9, rot: s.spin * (1 - e) };
};

const Burn = (g: number) => {
  const heat = clamp((g - t(8)) / (t(15) - t(8))) * 0.72 + (g >= t(15) ? 0.28 * snap(g - t(15)) : 0);
  const [sx, sy] = shake(g, t(15));
  const flash = g >= t(15) ? Math.exp(-(g - t(15)) / 5) : 0;
  return (
    <>
      <Word3D text="BURNS" at={t(15) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={{ top: "#FFE2D6", bottom: "#F05468" }} stagger={0} sheenAt={t(15) + 8} glow={flash * 0.6} />
      <group position={[sx, 0.35 + sy + drift(g, 2, 0.05), 0.2]} rotation={[0.18, -0.35 + drift(g, 4, 0.04), 0.04]}>
        <DomainTile heat={heat} glow={0.4 + flash} size={1.05} />
        <group position={[0, 0, 0.02]}>
          <Cracks amount={clamp((g - t(15)) / 6)} color="#FF8A5C" />
        </group>
      </group>
      <group position={[0, -1.24, 0.2]}>
        <Shockwave t={(g - t(15)) / 22} color="#F05468" radius={4} />
      </group>
      {STREAM.map((s, i) => {
        const p = streamTo(g, s, [0, 0.35, 0.2], 22);
        return p ? (
          <group key={i} position={p.pos} rotation={[p.rot, p.rot * 0.6, 0]} scale={p.scale}>
            <MiniEnvelope core={hexMix("#4A8EDB", "#F09C48", heat)} inner={hexMix("#2E5FB0", "#F09C48", heat)} />
          </group>
        ) : null;
      })}
    </>
  );
};

const SPLIT: V3[] = [
  [-0.98, 0.2, -1.1],
  [0, 0.3, 0.3],
  [0.98, 0.2, -1.1],
];

const Spread = (g: number) => {
  const cool = 1 - ramp(g, CUTS[2]!, t(18), inOut);
  const split = heavy(g - t(18) + 4);
  return (
    <>
      <Word3D text="MAIL INFRA" at={t(16) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={{ top: "#FFFFFF", bottom: "#6FA8FF" }} stagger={0} sheenAt={t(17) + 6} out={t(22) - 6} exit="flipOut" />
      <Word3D text="DOMAINS" at={t(23) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={SILVER} stagger={0} sheenAt={t(23) + 8} tint="#9CC2FF" tintAt={t(23)} />
      {SPLIT.map((p, i) => {
        const pos: V3 = [p[0] * split, mix(0.35, p[1], split) + drift(g, i === 1 ? 2 : i + 9, 0.05), mix(0.2, p[2], split)];
        const s = mix(1.05, 0.52, split) * (i === 1 ? 1 : clamp(split * 1.6));
        if (s <= 0.001) return null;
        return (
          <group key={i} position={pos} rotation={[0.18, -0.35 + (i - 1) * 0.12 * split + drift(g, i === 1 ? 4 : i, 0.04), mix(0.04, 0.03, split)]}>
            <DomainTile heat={i === 1 ? cool : 0} glow={0.45} size={s} glowColor={i === 1 ? undefined : C.brandBlueOnDark} />
          </group>
        );
      })}
      {STREAM.map((s, i) => {
        const dest = SPLIT[i % 3]!;
        const shifted = { ...s, start: t(20) - 4 + i * 4 };
        const p = streamTo(g, shifted, dest, 14);
        return p ? (
          <group key={i} position={p.pos} rotation={[p.rot, p.rot * 0.6, 0]} scale={p.scale * 0.85}>
            <MiniEnvelope />
          </group>
        ) : null;
      })}
    </>
  );
};

const WARM: V3[] = [
  [-0.86, 0.0, -0.9],
  [0, 0.25, 0.35],
  [0.86, 0.0, -0.9],
];

const Warm = (g: number) => (
  <>
    <Word3D text="INBOX" at={t(26) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={SILVER} entrance="flip" stagger={2} sheenAt={t(26) + 8} tint="#FFC48C" tintAt={t(26) + 2} />
    {WARM.map((p, i) => {
      const fill = ramp(g, t(24) + i * 5, t(26) + 10 + i * 4, inOut);
      const arrive = heavy(g - CUTS[3]! + 8 - i * 2);
      return (
        <group key={i} position={[p[0], mix(-0.5, p[1], arrive) + drift(g, i + 3, 0.05), p[2]]} rotation={[0.15, -0.3 + i * 0.25, 0]}>
          <Glow color={hexMix("#4A8EDB", "#F09C48", fill)} size={2.8} opacity={0.35 + fill * 0.4} position={[0, 0, -0.4]} />
          <GlassEnvelope glass={BLUE_GLASS} core={hexMix("#4A8EDB", "#F09C48", fill)} coreAmount={0.6 + fill * 0.6} scale={0.3} inner={{ color: hexMix("#2E5FB0", "#F09C48", fill), amount: 0.14 + fill * 0.22 }} />
          <group rotation-z={Math.PI / 2}>
            <Ring radius={0.46} tube={0.016} color="#2A3A5C" power={1} />
            <Ring radius={0.46} tube={0.024} color="#F09C48" power={1.8} arc={Math.PI * 2 * fill} />
          </group>
        </group>
      );
    })}
  </>
);

const AUTH = [
  { text: "SPF", at: t(29) },
  { text: "DKIM", at: t(30) },
  { text: "DMARC", at: t(32) },
];

const Auth = (g: number) => {
  const shut = snap(g - (t(32) + 8));
  const lockIn = heavy(g - CUTS[4]! + 4);
  const orbit = g * 0.012;
  return (
    <>
      {AUTH.map((a, i) => (
        <Word3D key={a.text} text={a.text} at={a.at - 2} frame={g} height={1.3} maxWidth={WORD_W * (a.text.length / 5)} position={WORD_POS} style={{ top: "#FFFFFF", bottom: "#9FE8CF" }} stagger={0} out={AUTH[i + 1] ? AUTH[i + 1]!.at - 12 : undefined} exit="flipOut" sheenAt={a.at + 6} />
      ))}
      <group position={[0, mix(-1.6, -0.35, lockIn) + drift(g, 6, 0.05), 0]} rotation={[0.12, -0.25 + drift(g, 7, 0.06), 0]} scale={0.62}>
        <Padlock shut={shut} glow={shut > 0.5 ? C.success : C.brandBlueOnDark} glass={BLUE_GLASS} />
      </group>
      <group position={[0, -0.25, 0]} rotation={[0.42, 0, -0.12]}>
        <group renderOrder={-1}><Ring radius={1.08} tube={0.008} color="#6FA8FF" power={1.1} opacity={0.4} /></group>
        {AUTH.map((a, i) => {
          const ang = orbit + (i / 3) * Math.PI * 2 + 0.5;
          const lit = ramp(g, a.at, a.at + 8);
          const appear = pop(g - (CUTS[4]! + 6 + i * 4));
          return (
            <group key={a.text} position={[Math.cos(ang) * 1.08, 0.05, Math.sin(ang) * 1.08 + 0.25]} rotation-x={-0.42} scale={0.62 * appear * (1 + 0.15 * Math.exp(-Math.max(0, g - a.at) / 5) * (g >= a.at ? 1 : 0))}>
              <Chip text={a.text} lit={lit} glass={BLUE_GLASS} position={[0, 0, 0]} />
            </group>
          );
        })}
      </group>
      <group position={[0, -1.24, 0]}>
        <Shockwave t={(g - t(32) - 8) / 24} color="#30C898" radius={4.5} />
      </group>
    </>
  );
};

const Limits = (g: number) => {
  const swing = g < t(33) - 2 ? 0.95 : mix(0.95, 0.32, heavy(g - (t(33) - 2)));
  const enter = pop(g - CUTS[5]! + 3);
  return (
    <>
      <Word3D text="SAFE" at={t(33) - 2} frame={g} height={1.3} maxWidth={WORD_W * 0.8} position={WORD_POS} style={{ top: "#FFFFFF", bottom: "#9FE8CF" }} stagger={0} sheenAt={t(33) + 8} />
      <group position={[0, -0.3 + drift(g, 2, 0.05), 0.1]} rotation={[0.08, -0.2 + drift(g, 3, 0.04), 0]} scale={0.56 * (0.6 + 0.4 * enter)}>
        <Gauge value={swing} glass={BLUE_GLASS} />
      </group>
    </>
  );
};

const RINGS = [-1.0, -0.45, 0.1];

const Payoff = (g: number) => {
  const rise = ramp(g, CUTS[6]!, END_AT + 4, inOut);
  const y = mix(-1.3, 0.2, expoOut(clamp(rise * 1.25)));
  return (
    <>
      <Word3D text="SCALABLE" at={t(39) - 2} frame={g} height={1.3} maxWidth={WORD_W} position={WORD_POS} style={{ top: "#FFFFFF", bottom: "#9FE8CF" }} stagger={0} sheenAt={t(39) + 8} />
      {RINGS.map((ry, i) => {
        const pass = clamp((y + 0.4 - ry) / 0.5);
        const flash = Math.exp(-Math.max(0, y + 0.4 - ry) * 2.2) * (pass > 0 ? 1 : 0);
        return (
          <group key={i} position={[0, ry, 0]} rotation-x={Math.PI / 2 - 0.25}>
            <Ring radius={0.78 + pass * 0.18} tube={0.02} color={pass > 0 ? "#30C898" : "#4A8EDB"} power={1.2 + flash * 2} opacity={0.85} />
          </group>
        );
      })}
      <group position={[0, y, 0]} rotation={[0.1, drift(g, 5, 0.25) + g * 0.01, 0]} scale={0.42}>
        <Glow color="#30C898" size={5} opacity={0.5} position={[0, 0, -0.6]} />
        <GlassArrow glass={{ ...BLUE_GLASS, attenuation: "#5FD3AE", distance: 1.6, emissive: "#1F9C74", emissiveIntensity: 0.6 }} />
      </group>
    </>
  );
};

const SHOTS: { from: number; to: number; haze: string; rim: string; render: (g: number) => ReactNode; push?: number; enter?: Move; exit?: Move }[] = [
  { from: CUTS[0]!, to: CUTS[1]!, haze: C.brandBlueOnDark, rim: C.brandBlueOnDark, render: Hook, enter: "none", exit: "push" },
  { from: CUTS[1]!, to: CUTS[2]!, haze: "#7A3A48", rim: "#F05468", render: Burn, enter: "push", exit: "none", push: 0 },
  { from: CUTS[2]!, to: CUTS[3]!, haze: C.brandBlueOnDark, rim: C.brandBlueOnDark, render: Spread, enter: "none", exit: "up", push: -0.4 },
  { from: CUTS[3]!, to: CUTS[4]!, haze: "#8A5A30", rim: C.accent, render: Warm, push: 0.3, enter: "up", exit: "pull" },
  { from: CUTS[4]!, to: CUTS[5]!, haze: "#2C6E5C", rim: C.success, render: Auth, enter: "pull", exit: "side" },
  { from: CUTS[5]!, to: CUTS[6]!, haze: "#2C6E5C", rim: C.success, render: Limits, push: 0.3, enter: "side", exit: "push" },
  { from: CUTS[6]!, to: END_AT + 6, haze: "#2C6E5C", rim: C.success, render: Payoff, enter: "push", exit: "none" },
];

const SHAFT = [C.brandBlueOnDark, "#F08A7A", "#9CC2FF", "#FFC48C", "#8FF0CF", "#8FF0CF", "#8FF0CF"];

const Bloom: React.FC = () => {
  const f = useCurrentFrame();
  const up = ramp(f, END_AT - 9, END_AT, expoIn);
  const down = 1 - ramp(f, END_AT, END_AT + 12, inOut);
  const o = Math.min(up, down);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, #FFFFFF 0%, #F4F0E8 60%, #E8EEF8 100%)`, opacity: o }} />;
};

export const GlassWords: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.max(0, CUTS.findLastIndex((c) => f >= c));
  return (
    <AbsoluteFill style={{ background: "#03050C" }}>
      {SHOTS.map((s, i) => (
        <Shot key={i} from={s.from} to={s.to} haze={s.haze} rim={s.rim} cam={(l) => baseCam(l, s.to - s.from, s.push ?? 0.6, s.enter ?? "push", s.exit ?? "push", l + s.from)}>
          {s.render}
        </Shot>
      ))}
      <Shafts color={SHAFT[idx] ?? C.brandBlueOnDark} amount={0.9} />
      <Dust />
      <Kicker parts={[{ text: "your", at: -12 }]} at={-12} out={t(2) - 4} top={560} />
      <Kicker parts={[{ text: "aren't the", at: t(2) }]} at={t(2)} out={t(5) - 6} top={560} />
      <Kicker parts={[{ text: "it's your", at: t(5) }]} at={t(5)} out={CUTS[1]! - 8} top={560} />
      <Kicker parts={[{ text: "send everything from", at: t(8) }, { text: "one domain", at: t(11), accent: C.accent }]} at={t(8)} out={CUTS[2]! - 8} top={560} />
      <Kicker parts={[{ text: "spreads the load", at: t(18) }]} at={t(18)} out={t(21) - 4} top={930} />
      <Kicker parts={[{ text: "across separate", at: t(21), accent: "#9CC2FF" }]} at={t(21)} out={CUTS[3]! - 8} top={560} />
      <Kicker parts={[{ text: "warms every", at: t(24), accent: C.accent }]} at={t(24)} out={CUTS[4]! - 8} top={560} />
      <Kicker parts={[{ text: "and sets", at: t(28) }]} at={t(28)} out={CUTS[5]! - 8} top={560} />
      <Kicker parts={[{ text: "limits per inbox", at: t(34) }]} at={t(34)} out={CUTS[6]! - 8} top={890} />
      <Kicker parts={[{ text: "safe", at: t(37), accent: C.success }, { text: "domains.", at: t(38) }]} at={t(37)} out={END_AT - 8} top={560} />
      <Vignette />
      <Streak at={CUTS[1]!} color={C.brandBlueOnDark} />
      <Streak at={CUTS[3]!} color="#FFC48C" />
      <Streak at={CUTS[5]!} color="#8FF0CF" />
      <Streak at={CUTS[6]!} color="#8FF0CF" />
      <Grain opacity={0.17} />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" pulseAt={56} origin={[50, 46]} headline={["Safe domains.", "Scalable *sending.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} />
      </Sequence>
      <Bloom />
    </AbsoluteFill>
  );
};

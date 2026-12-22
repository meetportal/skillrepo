import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Backdrop, ball, Bin, CamKey, CLAY, ClayCaption, ClayFilters, ClayStage, clayMat, Cloud, ContactShadow, Crate, Envelope, Flag, Floor, Gauge, Heart, Hill, hop, House, keyframes, land, Miniature, nudge, Placed, pop, pose, rod, Squash, Stone, Sun, Tuft, V3 } from "../kits/clay-stopmotion";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_DAY, S_DOMAINS, S_FIX, S_INBOX, S_LEAVE, S_LIMITS, S_MORNING, S_WARM, SPAM_AT, t } from "./timing";

const OLD_HOUSE: V3 = [-0.25, 0, -0.78];
const BIN: V3 = [0.24, 0, 1.5];
const P0: V3 = [-0.25, 0, -0.16];
const P1: V3 = [-0.4, 0, 0.45];
const P2: V3 = [-0.5, 0, 1.05];
const HOME: V3 = [0, 0, -0.2];
const HOUSES = [
  { x: -0.64, z: -0.6, wall: CLAY.teal, roof: CLAY.mustard, flag: CLAY.mustard, friend: CLAY.sky },
  { x: 0, z: -0.78, wall: CLAY.mustard, roof: CLAY.terracotta, flag: CLAY.red, friend: CLAY.cream },
  { x: 0.64, z: -0.6, wall: CLAY.moss, roof: CLAY.plum, flag: CLAY.teal, friend: CLAY.pink },
];
const CROWD: { p: V3; r: number; s: number }[] = [
  { p: [-0.27, 0.56, 0.4], r: 0.15, s: 0.4 },
  { p: [0.27, 0.56, 0.4], r: -0.2, s: 0.4 },
  { p: [-0.26, 1.0, 0.12], r: 0.62, s: 0.44 },
  { p: [0.24, 1.02, 0.1], r: -0.6, s: 0.44 },
  { p: [0, 1.2, -0.02], r: 0.05, s: 0.46 },
  { p: [-0.68, 0, 0.12], r: 0.05, s: 0.46 },
  { p: [-0.66, 0.24, 0.08], r: -0.12, s: 0.42 },
];

const CAM: CamKey[] = [
  { at: 0, pos: [-0.22, 0.9, 2.3], look: [-0.25, 0.4, -0.16], fov: 30 },
  { at: S_MORNING, pos: [-0.06, 2.5, 4.4], look: [-0.06, 0.45, 0.4], fov: 38, dur: 30 },
  { at: S_DAY, pos: [-0.04, 2.3, 4.0], look: [-0.04, 0.45, 0.75], fov: 36, dur: 26 },
  { at: S_FIX, pos: [0.0, 2.5, 4.4], look: [0.0, 0.45, 0.4], fov: 38, dur: 28 },
  { at: S_WARM, pos: [-0.6, 0.8, 1.65], look: [0.0, 0.4, -0.2], fov: 32, dur: 24 },
  { at: S_LIMITS, pos: [0.0, 2.5, 4.4], look: [0.0, 0.45, 0.45], fov: 38, dur: 24 },
  { at: S_INBOX, pos: [0.06, 2.35, 4.1], look: [0.1, 0.45, 0.8], fov: 36, dur: 30 },
];

const pipAt = (f: number) => {
  const sf = pose(f);
  const intoBin: V3 = [BIN[0], 0.1, BIN[2]];
  const hops = [
    { at: t(9), dur: 12, from: P0, to: P1, h: 0.16 },
    { at: t(12), dur: 12, from: P1, to: P2, h: 0.16 },
    { at: SPAM_AT - 14, dur: 14, from: P2, to: intoBin, h: 0.62 },
    { at: t(22), dur: 18, from: intoBin, to: HOME, h: 0.55 },
    { at: t(28) + 4, dur: 8, from: HOME, to: HOME, h: 0.06 },
    { at: t(29) + 2, dur: 10, from: HOME, to: HOME, h: 0.12 },
    { at: t(29) + 16, dur: 10, from: HOME, to: HOME, h: 0.18 },
    { at: t(33), dur: 18, from: HOME, to: [BIN[0], 0.24, BIN[2]] as V3, h: 0.32 },
  ];
  let state = { pos: P0, s: 1, air: false, u: 0 };
  for (const h of hops) {
    if (sf >= h.at - 6) state = hop(f, h.at, h.dur, h.from, h.to, h.h);
  }
  return state;
};

export const ClayStopmotion: React.FC = () => {
  const f = useCurrentFrame();
  const sf = pose(f);
  const pip = pipAt(f);
  const binned = sf >= SPAM_AT - 4 && sf < t(22) + 6;
  const fallAt = SPAM_AT - 14;
  const lidLift = keyframes(f, [
    { at: 0, v: 9 },
    { at: SPAM_AT, v: 9 },
    { at: SPAM_AT + 1, v: 1.4 },
    { at: SPAM_AT + 6, v: 0 },
    { at: t(22) - 8, v: 0 },
    { at: t(22) - 4, v: 0.22 },
    { at: t(22) + 4, v: 2.6 },
    { at: t(22) + 5, v: 9 },
    { at: t(22) + 16, v: 9 },
    { at: t(22) + 17, v: 1.2 },
    { at: t(22) + 22, v: 0 },
  ], (x) => x * x);
  const lid = keyframes(f, [
    { at: t(22) - 4, v: 0 },
    { at: t(22) + 4, v: 0.9 },
    { at: t(22) + 15, v: 0.9 },
    { at: t(22) + 16, v: 0 },
  ]);
  const lidBump = sf > SPAM_AT + 10 && sf < S_FIX ? (Math.floor((sf - SPAM_AT) / 10) % 2 === 0 ? 0.12 : 0) : 0;
  const binS = land(f, SPAM_AT + 6) * (sf >= S_INBOX - 4 ? Math.max(0.02, 1 - (sf - (S_INBOX - 4)) / 10) : 1);
  const showBin = sf < S_INBOX + 6;
  const crateS = pop(f, S_INBOX + 6, 12);
  const sunY = keyframes(f, [
    { at: S_MORNING, v: 0.55 },
    { at: S_MORNING + 30, v: 1.25 },
    { at: S_DAY + 2, v: 1.25 },
    { at: S_DAY + 16, v: 0.6 },
    { at: S_DAY + 30, v: 1.25 },
  ], (x) => x);
  const warm = keyframes(f, [
    { at: S_WARM, v: 0 },
    { at: S_WARM + 24, v: 1 },
  ]);
  const OLD_OUT = t(18) + 2;
  const oldS = sf < OLD_OUT ? 1 : Math.max(0, 1 - (sf - OLD_OUT) / 12);
  const oldSquash = sf < OLD_OUT ? 1 : 1 - 0.7 * clampU((sf - OLD_OUT) / 10);
  const crowded = sf >= S_LEAVE && sf < S_DAY ? 2.2 : 1;
  const needle = keyframes(f, [
    { at: S_LIMITS + 4, v: 1 },
    { at: S_LIMITS + 14, v: 0.05 },
    { at: S_LIMITS + 20, v: 0.22 },
    { at: S_LIMITS + 26, v: 0.14 },
  ]);
  const face = pip.air && pip.u > 0.45 && sf < SPAM_AT + 2 && sf >= fallAt ? "shock" : sf >= SPAM_AT && sf < t(22) ? "sad" : "happy";
  const blink = (sf % 70) < 4 && !pip.air;
  const wave = sf < S_MORNING ? Math.sin((sf / 2) * 0.9) * 0.5 + 0.3 : 0;
  const flagUp = keyframes(f, [
    { at: t(37) - 8, v: 0 },
    { at: t(37), v: 1 },
  ]);
  return (
    <AbsoluteFill style={{ background: CLAY.felt }}>
      <ClayFilters />
      <ClayStage f={f} cam={CAM} warm={warm}>
        <Floor />
        <Backdrop />
        <Hill position={[-1.4, 0, -1.75]} scale={[1.3, 0.62, 0.35]} seed={4} />
        <Hill position={[0.2, 0, -1.8]} scale={[1.1, 0.48, 0.3]} color={CLAY.teal} seed={5} />
        <Hill position={[1.5, 0, -1.72]} scale={[1.2, 0.7, 0.35]} seed={6} />
        <Sun position={[0.45, sunY, -1.9]} r={0.26} color={warm > 0.5 ? CLAY.terracotta : CLAY.mustard} spin={sf * 0.01} />
        <Cloud position={[-0.62, 1.32 + nudge("c1", f, 0.004), -1.85]} s={0.8} seed={8} />
        <Cloud position={[1.05, 1.42, -1.85]} s={0.65} seed={9} />

        {[[-0.32, 0.18], [-0.44, 0.74], [-0.5, 1.32], [-0.38, 1.85], [-0.1, 2.15]].map(([x, z], i) => (
          <Stone key={i} position={[x ?? 0, 0.012, z ?? 0]} r={0.14} seed={i + 10} color={i % 2 ? CLAY.sand : "#CDB89A"} />
        ))}
        {[[-0.62, 1.95, CLAY.red], [-0.3, 2.15, CLAY.mustard], [-0.82, 1.6, CLAY.pink], [0.72, 0.95, CLAY.pink], [0.62, 2.1, CLAY.red], [0.85, 0.4, CLAY.mustard], [-0.95, 0.55, CLAY.red]].map(([x, z, c], i) => (
          <group key={i} position={[x as number, 0, z as number]}>
            <mesh geometry={rod(0.014, 0.018, 0.15, 10)} position={[0, 0.075, 0]} material={clayMat(CLAY.moss, { seed: 95 + i, lump: 0.003, boil: 0.002 })} />
            <Placed seed={`fl${i}`} f={f} position={[0, 0.15, 0]}>
              <Flower color={c as string} seed={90 + i} />
            </Placed>
            <ContactShadow x={0} z={0} w={0.2} opacity={0.35} />
          </group>
        ))}

        {[[-1.0, 1.4, 1.1], [0.95, 1.05, 0.9], [-0.55, 2.4, 1.2], [0.3, 2.65, 1.0], [1.15, 2.7, 1.3], [-1.2, -0.2, 1.0], [1.2, -0.1, 1.1], [-0.05, 0.7, 0.8]].map(([x, z, s], i) => (
          <Tuft key={i} position={[x ?? 0, 0, z ?? 0]} s={s} seed={150 + i} color={i % 3 ? CLAY.moss : "#5E8A3E"} />
        ))}

        {oldS > 0 ? (
          <group position={OLD_HOUSE} scale={[oldS + (1 - oldSquash) * 0.4, oldSquash * oldS, oldS + (1 - oldSquash) * 0.4]}>
            <Placed seed="oldhouse" f={f}>
              <House w={1.0} h={0.9} d={0.75} wall={CLAY.terracotta} roof={CLAY.plum} seed={20} />
              {CROWD.map((c, i) => (
                <Placed key={i} seed={`crowd${i}`} f={f} position={c.p} rotation={[0, 0, c.r + nudge(`cw${i}`, f, 0.06 * crowded, 4)]} scale={c.s} amount={crowded * 3}>
                  <Envelope tone={CLAY.grey} flap="#8E847B" seal="#7B6F66" face="sad" legs={false} arms={false} cheeks={false} seed={100 + i} />
                </Placed>
              ))}
            </Placed>
            <ContactShadow x={0} z={0.05} w={1.5} d={1.1} opacity={0.6} />
          </group>
        ) : null}

        {HOUSES.map((h, i) => {
          const at = [t(19) + 6, t(21), t(23)][i] ?? 0;
          const s = pop(f, at, 10);
          if (s <= 0) return null;
          const roofS = pop(f, at + 6, 8);
          const flagS = pop(f, S_DOMAINS + 6 + i * 6, 8);
          const friendS = i === 1 ? 0 : pop(f, t(26) + i * 3, 8);
          return (
            <group key={i} position={[h.x, 0, h.z]}>
              <Squash s={s}>
                <Placed seed={`home${i}`} f={f}>
                  <House w={0.56} h={0.48} d={0.5} wall={h.wall} roof={roofS > 0 ? h.roof : h.wall} door={CLAY.plum} seed={40 + i * 5} windows={false} />
                  {flagS > 0 ? (
                    <group position={[0.1, 0.62, 0]} scale={flagS}>
                      <Flag color={h.flag} sway={nudge(`flag${i}`, f, 0.25)} />
                    </group>
                  ) : null}
                </Placed>
              </Squash>
              {friendS > 0 ? (
                <group position={[0, 0, 0.36]} scale={[0.5, 0.5 * friendS, 0.5]}>
                  <Envelope tone={h.friend} face="happy" seed={120 + i} wave={0.2} blink={(sf + i * 20) % 64 < 4} />
                </group>
              ) : null}
              <ContactShadow x={0} z={0.04} w={0.9} d={0.75} opacity={0.55 * Math.min(1, s)} />
            </group>
          );
        })}

        {showBin ? (
          <group position={BIN}>
            <Squash s={binS}>
              <Placed seed="bin" f={f}>
                <Bin lid={lid + lidBump} lift={lidLift}>
                  {[[-0.12, 0.44, 0.05, 0.5], [0.12, 0.4, -0.06, -0.4], [0.02, 0.48, -0.12, 0.1]].map(([x, y, z, r], i) => (
                    <group key={i} position={[x ?? 0, y ?? 0, z ?? 0]} rotation={[-0.5, 0, r ?? 0]} scale={0.4}>
                      <Envelope tone={CLAY.grey} flap="#8E847B" seal="#7B6F66" face="sad" legs={false} arms={false} cheeks={false} seed={140 + i} />
                    </group>
                  ))}
                </Bin>
              </Placed>
            </Squash>
            <ContactShadow x={0} z={0.02} w={1.0} d={0.8} opacity={0.6} />
          </group>
        ) : null}

        {crateS > 0 ? (
          <group position={BIN}>
            <Squash s={crateS}>
              <Placed seed="crate" f={f}>
                <Crate flag={flagUp} />
              </Placed>
            </Squash>
            <ContactShadow x={0} z={0.02} w={1.1} d={0.9} opacity={0.6} />
          </group>
        ) : null}

        {sf >= S_LIMITS ? (
          <group position={[-0.42, 0, 1.3]} scale={pop(f, S_LIMITS + 2, 8) * (sf < S_INBOX ? 1 : Math.max(0.001, 1 - (sf - S_INBOX) / 10))}>
            <Placed seed="gauge" f={f}>
              <Gauge needle={needle} />
            </Placed>
            <ContactShadow x={0} z={0} w={0.3} opacity={0.45} />
          </group>
        ) : null}

        <group position={pip.pos} rotation-y={pip.air ? nudge("pipr", f, 0.1) : -0.05} visible={!(sf >= SPAM_AT + 4 && sf < t(22) - 6)}>
          <Squash s={pip.s}>
            <Placed seed="pip" f={f}>
              <group scale={binned ? 0.8 : 1}>
                <Envelope face={face} blink={blink} wave={wave} band={pop(f, t(28), 8)} look={sf < S_MORNING ? [0, 0] : [0.6, -0.2]} arms={!binned} seed={1} />
              </group>
            </Placed>
          </Squash>
        </group>
        {pip.pos[1] < 0.05 ? <ContactShadow x={pip.pos[0]} z={pip.pos[2] + 0.02} w={0.75} d={0.42} opacity={0.6} /> : null}
        {pip.air ? <ContactShadow x={pip.pos[0]} z={pip.pos[2]} w={0.5} d={0.3} opacity={0.3} /> : null}

        {[0, 1, 2].map((i) => {
          const at = t(37) + 2 + i * 4;
          const k = sf - at;
          if (k < 0) return null;
          const s = pop(f, at, 8);
          return (
            <group key={i} position={[BIN[0] - 0.3 + i * 0.3, 0.95 + Math.min(k, 30) * 0.01 + (i % 2) * 0.12, BIN[2] + 0.25]} rotation-z={nudge(`h${i}`, f, 0.12)}>
              <Heart s={0.085 * s} seed={80 + i} />
            </group>
          );
        })}
      </ClayStage>
      <Miniature />
      <ClayCaption
        f={f}
        outAt={END_AT - 4}
        items={[
          { at: t(0), text: "MEET PIP" },
          { at: t(6), text: "EVERY MORNING" },
          { at: t(11), text: "SAME CROWDED\nDOMAIN" },
          { at: t(15), text: "EVERY DAY" },
          { at: SPAM_AT, text: "SPAM.", color: CLAY.red },
          { at: t(19), text: "MAIL INFRA\nBUILT NEW HOMES", color: CLAY.blue },
          { at: t(25), text: "SEPARATE DOMAINS" },
          { at: t(28), text: "GENTLE WARM-UP" },
          { at: t(30), text: "SAFE LIMITS" },
          { at: t(32), text: "PIP LANDS\nIN THE INBOX", color: CLAY.teal },
        ]}
      />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Every email,", "*home safe.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

const clampU = (x: number) => Math.min(1, Math.max(0, x));

const Flower: React.FC<{ color: string; seed: number }> = ({ color, seed }) => (
  <group>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return <mesh key={i} geometry={ball(0.038, 18, 12)} position={[Math.cos(a) * 0.048, 0, Math.sin(a) * 0.048]} scale={[1, 0.45, 1]} material={clayMat(color, { seed: seed + i, lump: 0.004, boil: 0.003, freq: 12 })} />;
    })}
    <mesh geometry={ball(0.03, 16, 10)} position={[0, 0.014, 0]} scale={[1, 0.6, 1]} material={clayMat(CLAY.mustard, { seed, lump: 0.003, boil: 0.002, freq: 14 })} />
  </group>
);

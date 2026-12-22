import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Billboard, Bush, DIO, DomainHouse, fallEase, Fence, Flower, Gate, Island, Padlock, Puffs, RoomHouse, Shake, SignItem, toneStep, Tree } from "../kits/clay-diorama";
import { Backdrop, CamKey, CLAY, ClayFilters, ClayStage, Cloud, ContactShadow, Crate, Envelope, Flag, Floor, Gauge, Heart, Hill, hop, keyframes, land, Miniature, nudge, Placed, pop, pose, Squash, Stone, Sun, Tuft, V3 } from "../kits/clay-stopmotion";
import { EndCard } from "../reel09/endcard";
import { COLLAPSE_AT, END_AT, HOUSE_AT, LOCK_AT, S_AUTH, S_CROWD, S_FIX, S_LIMIT, S_PAYOFF, S_ROOM, S_TOOT, S_WARM, SCALE_AT, t, WARM_AT } from "./timing";

const TABLE = -0.62;
const OLD: V3 = [0, 0, -0.45];
const HOUSE_X = [-0.76, 0, 0.76];
const HOUSE_Z = -0.5;
const HOUSES = [
  { wall: CLAY.sky, roof: CLAY.plum, sign: "getbrand.co", flag: CLAY.mustard },
  { wall: CLAY.mustard, roof: CLAY.terracotta, sign: "trybrand.co", flag: CLAY.red },
  { wall: CLAY.teal, roof: CLAY.mustard, sign: "brandhq.co", flag: CLAY.pink },
];
const GATE: V3 = [0, 0, 0.62];
const CRATE: V3 = [0, 0, 1.1];
const CRATE_S = 0.62;
const GAUGE: V3 = [0.82, 0, 0.9];
const ENV_S = 0.44;

const CROWD: { p: V3; r: number; from?: V3; at?: number }[] = [
  { p: [-0.34, 0.29, 0.04], r: 0.1 },
  { p: [0.34, 0.29, 0.04], r: -0.12 },
  { p: [-0.28, 1.05, -0.38], r: 0.6 },
  { p: [0.28, 1.05, -0.38], r: -0.6 },
  { p: [0, 0, 0.12], r: 0 },
  { p: [-0.72, 0, -0.3], r: 0.18 },
  { p: [0.72, 0, -0.4], r: -0.2 },
  { p: [0, 1.24, -0.5], r: 0, from: [-1.05, 0, 0.5], at: t(10) - 4 },
  { p: [0.27, 0, 0.3], r: -0.1, from: [1.05, 0, 0.6], at: t(13) - 2 },
];
const SCATTER: V3[] = [
  [-0.86, 0, 0.2],
  [0.86, 0, 0.2],
  [-0.95, 0, -1.08],
  [0.95, 0, -1.08],
  [-0.78, 0, 0.7],
  [0.78, 0, 0.7],
  [-0.42, 0, 1.12],
  [0.42, 0, 1.12],
  [0, 0.08, 0.5],
];
const SLOT: V3[] = [
  [-0.17, 0, 0.16],
  [0.17, 0, 0.16],
  [0, 0, 0.32],
];
const homeOf = (k: number): V3 => {
  const h = k % 3;
  const s = SLOT[Math.floor(k / 3)] ?? [0, 0, 0];
  return [(HOUSE_X[h] ?? 0) + s[0], 0, HOUSE_Z + 0.29 + s[2] - 0.16];
};
const SEND0 = t(38) + 6;
const SEND_GAP = 17;
const sendAt = (k: number) => SEND0 + k * SEND_GAP;
const inCrateAt = (k: number) => sendAt(k) + 18 + 12;

const PILE: { p: V3; r: number }[] = [
  { p: [-0.17, 0.12, 0.06], r: 0.12 },
  { p: [0.17, 0.13, 0.02], r: -0.15 },
  { p: [0, 0.2, 0.1], r: 0.05 },
  { p: [-0.12, 0.27, -0.06], r: -0.1 },
  { p: [0.14, 0.3, -0.04], r: 0.18 },
];

const CAM: CamKey[] = [
  { at: 0, pos: [0, 3.1, 4.85], look: [0, 0.78, -0.55], fov: 38 },
  { at: 2, pos: [0, 2.9, 4.5], look: [0, 0.78, -0.55], fov: 38, dur: 70 },
  { at: S_ROOM, pos: [0.06, 2.7, 4.2], look: [0, 0.78, -0.55], fov: 38, dur: 24 },
  { at: S_TOOT, pos: [0, 3.3, 5.0], look: [0, 0.66, -0.45], fov: 38, dur: 14 },
  { at: S_FIX, pos: [0, 3.7, 5.3], look: [0, 0.58, -0.35], fov: 38, dur: 28 },
  { at: S_WARM, pos: [0, 3.4, 5.0], look: [0, 0.62, -0.5], fov: 38, dur: 24 },
  { at: S_AUTH, pos: [0, 3.2, 5.0], look: [0, 0.56, -0.1], fov: 38, dur: 22 },
  { at: S_LIMIT, pos: [0.1, 3.8, 5.3], look: [0.04, 0.5, -0.1], fov: 37, dur: 24 },
  { at: S_PAYOFF, pos: [0, 4.1, 5.7], look: [0, 0.55, -0.22], fov: 36, dur: 30 },
];

const SIGN: SignItem[] = [
  { at: -12, lines: [[{ text: "COLD EMAIL" }], [{ text: "KA GHAR?", color: CLAY.terracotta }]] },
  { at: t(7) - 2, lines: [[{ text: "EK HI" }], [{ text: "KAMRA." }]] },
  { at: t(10) - 2, lines: [[{ text: "EK HI" }], [{ text: "DOMAIN.", color: CLAY.terracotta }]] },
  { at: t(13) - 2, lines: [[{ text: "SAB WAHIN" }], [{ text: "SE?", color: CLAY.terracotta }]] },
  { at: COLLAPSE_AT, lines: [[{ text: "TOOT", color: CLAY.red }], [{ text: "JAATA HAI.", color: CLAY.red }]], tilt: 0.13, crack: true },
  { at: t(21) - 2, lines: [[{ text: "MAIL", color: CLAY.blue }], [{ text: "INFRA", color: CLAY.blue }]] },
  { at: t(23) - 2, lines: [[{ text: "ALAG" }], [{ text: "DOMAINS.", color: CLAY.blue }]] },
  { at: t(27) - 2, lines: [[{ text: "HAR INBOX" }], [{ text: "WARM.", color: CLAY.terracotta, at: t(29) - 2 }]] },
  { at: LOCK_AT[0] ?? 0, lines: [[{ text: "SPF.", color: CLAY.green }], [{ text: "DKIM.", color: CLAY.green, at: LOCK_AT[1] }], [{ text: "DMARC.", color: CLAY.green, at: LOCK_AT[2] }]] },
  { at: t(38) - 2, lines: [[{ text: "SAFE", color: CLAY.green }], [{ text: "LIMIT." }]] },
  { at: t(43) - 2, lines: [[{ text: "SAFE" }], [{ text: "DOMAINS.", color: CLAY.green }]] },
  { at: t(45) - 2, lines: [[{ text: "SCALABLE" }], [{ text: "SENDING.", color: CLAY.terracotta }]] },
];

const envAt = (k: number, f: number) => {
  const sf = pose(f);
  const c = CROWD[k] ?? { p: [0, 0, 0] as V3, r: 0 };
  const h = k % 3;
  const home = homeOf(k);
  const scatter = SCATTER[k] ?? home;
  const hops: { at: number; dur: number; from: V3; to: V3; h: number }[] = [];
  if (c.from && c.at !== undefined) hops.push({ at: c.at, dur: 16, from: c.from, to: c.p, h: c.p[1] > 0.5 ? 0.5 : 0.25 });
  const scatterAt = COLLAPSE_AT + 2 + (k % 4) * 2;
  hops.push({ at: scatterAt, dur: 14, from: c.p, to: scatter, h: 0.42 });
  const homeAt = (HOUSE_AT[h] ?? 0) + 12 + Math.floor(k / 3) * 5;
  hops.push({ at: homeAt, dur: 14, from: scatter, to: home, h: 0.32 });
  hops.push({ at: sendAt(k), dur: 12, from: home, to: GATE, h: 0.2 });
  hops.push({ at: sendAt(k) + 18, dur: 12, from: GATE, to: [CRATE[0], 0.1, CRATE[2]], h: 0.45 });
  let state = { pos: c.from && c.at !== undefined && sf < c.at - 6 ? c.from : c.p, s: 1, air: false, u: 0 };
  for (const hp of hops) {
    if (sf >= hp.at - 6) state = hop(f, hp.at, hp.dur, hp.from, hp.to, hp.h);
  }
  const before = sf < scatterAt;
  const rot = before ? c.r : 0;
  const warm = Math.min(1, Math.max(0, (sf - (WARM_AT[h] ?? 0)) / 8));
  const shock = sf >= COLLAPSE_AT - 2 && sf < scatterAt + 14;
  const sad = !shock && sf >= scatterAt + 14 && warm < 0.5;
  const face: "happy" | "sad" | "shock" | "calm" = shock ? "shock" : sad || sf >= S_CROWD ? (warm >= 0.5 ? "happy" : "sad") : "calm";
  const visible = sf < inCrateAt(k) + 2;
  return { ...state, rot, warm, face, visible };
};

export const ClayHouse: React.FC = () => {
  const f = useCurrentFrame();
  const sf = pose(f);
  const fall = fallEase(f, COLLAPSE_AT, 10);
  const parts = { front: fall, sides: fallEase(f, COLLAPSE_AT + 2, 10), back: fallEase(f, COLLAPSE_AT + 4, 12), roof: fallEase(f, COLLAPSE_AT - 2, 10) };
  const crowded = sf >= S_CROWD ? 1 + Math.min(1, (sf - S_CROWD) / 40) * 2 : sf >= S_ROOM ? 0.6 : 0.3;
  const strain = sf < COLLAPSE_AT ? (sf >= t(17) - 4 ? 0.06 : sf >= S_CROWD ? 0.03 : 0.012) : 0;
  const bulge = 1 + strain * (Math.floor(sf / 4) % 2 === 0 ? 1 : -0.4);
  const rubble = sf < S_FIX ? 1 : Math.max(0, 1 - (sf - S_FIX) / 10);
  const warm = keyframes(f, [
    { at: S_WARM, v: 0 },
    { at: S_WARM + 30, v: 1 },
  ]);
  const gateOpen = keyframes(f, [
    { at: t(37) + 2, v: 0 },
    { at: t(37) + 14, v: 1 },
  ]);
  const needle = keyframes(f, [
    { at: S_LIMIT + 6, v: 1 },
    { at: S_LIMIT + 18, v: 0.05 },
    { at: S_LIMIT + 24, v: 0.2 },
    { at: S_LIMIT + 30, v: 0.12 },
  ]);
  const crateS = pop(f, S_LIMIT + 2, 12);
  const gateS = Math.min(1, pop(f, S_AUTH - 10, 10));
  const ins = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(inCrateAt).filter((a) => a <= sf);
  const lastIn = ins[ins.length - 1];
  const landed = Math.min(PILE.length, ins.length);
  const crateLand = lastIn === undefined ? 1 : land(f, lastIn);
  const flagUp = keyframes(f, [
    { at: inCrateAt(0) - 2, v: 0 },
    { at: inCrateAt(0) + 6, v: 1 },
  ]);
  return (
    <AbsoluteFill style={{ background: DIO.table }}>
      <ClayFilters />
      <ClayStage f={f} cam={CAM} warm={warm}>
        <Shake f={f} at={COLLAPSE_AT + 9} amount={0.045} len={10}>
          <group position={[0, TABLE, 0]}>
            <Floor color={DIO.table} />
            <Backdrop z={-3.1} />
            <Hill position={[-1.9, 0, -2.75]} scale={[1.5, 1.3, 0.35]} seed={4} />
            <Hill position={[0.1, 0, -2.85]} scale={[1.3, 1.05, 0.3]} color={CLAY.teal} seed={5} />
            <Hill position={[2.0, 0, -2.75]} scale={[1.4, 1.4, 0.35]} seed={6} />
            <Sun position={[1.05, 2.35, -2.95]} r={0.3} color={warm > 0.5 ? CLAY.terracotta : CLAY.mustard} spin={sf * 0.01} />
            <Cloud position={[-1.0, 2.55 + nudge("c1", f, 0.004), -2.9]} s={0.9} seed={8} />
            <Cloud position={[0.2, 2.85, -2.95]} s={0.7} seed={9} />
            <ContactShadow x={0} z={-0.2} w={3.0} d={3.4} opacity={0.5} />
          </group>

          <group position={[0, 0, -0.2]}>
            <Island rx={1.3} rz={1.55} depth={0.5} />
          </group>

          <group position={[0, 0, -1.4]}>
            <Placed seed="sign" f={f}>
              <Billboard f={f} items={SIGN} w={1.9} h={1.0} post={1.25} />
            </Placed>
          </group>

          {[[-1.05, 0.12, 0.95], [1.06, 0.05, 0.85], [-0.95, -1.18, 0.8], [0.96, -1.2, 0.85]].map(([x, z, s], i) => (
            <group key={i} position={[x ?? 0, 0, z ?? 0]}>
              <Placed seed={`tree${i}`} f={f}>
                <Tree s={s} seed={330 + i * 3} leaf={i % 2 ? DIO.grassDark : CLAY.moss} />
              </Placed>
            </group>
          ))}
          {[[-1.18, -0.42], [1.2, -0.48], [-0.6, 1.12], [0.62, 1.12], [-0.98, 0.62], [1.0, 0.5]].map(([x, z], i) => (
            <group key={i} position={[x ?? 0, 0, z ?? 0]}>
              <Bush s={1 + (i % 3) * 0.2} seed={340 + i} color={i % 2 ? DIO.grassDark : CLAY.moss} />
            </group>
          ))}
          {[[-0.42, 1.24, CLAY.red], [0.44, 1.25, CLAY.mustard], [-0.82, 0.95, CLAY.pink], [0.84, 0.95, CLAY.red], [-1.2, -0.05, CLAY.mustard], [1.22, -0.12, CLAY.pink]].map(([x, z, c], i) => (
            <group key={i} position={[x as number, 0, z as number]}>
              <Placed seed={`fl${i}`} f={f}>
                <Flower color={c as string} seed={90 + i * 7} />
              </Placed>
            </group>
          ))}
          {[[-1.1, -0.75, 1.0], [1.12, -0.8, 0.9], [-0.22, 1.28, 0.8], [0.2, 1.3, 0.9], [-1.1, 0.4, 0.9], [1.12, 0.32, 0.8]].map(([x, z, s], i) => (
            <Tuft key={i} position={[x ?? 0, 0, z ?? 0]} s={s} seed={150 + i} color={i % 3 ? CLAY.moss : DIO.grassDark} />
          ))}
          {[[0.04, 0.2], [-0.06, 0.62], [0.05, 1.28]].map(([x, z], i) => (
            <Stone key={i} position={[x ?? 0, 0.006, z ?? 0]} r={0.13} seed={i + 10} color={i % 2 ? CLAY.sand : "#CDB89A"} />
          ))}

          {rubble > 0 ? (
            <group position={OLD} scale={[bulge * (1 + (1 - rubble) * 0.3), rubble * (2 - bulge), 1 + (1 - rubble) * 0.3]}>
              <Placed seed="old" f={f} amount={1 + strain * 60}>
                <RoomHouse fall={parts} w={1.1} h={0.85} d={0.9} wall={CLAY.cream} roof={CLAY.terracotta} sign="yourbrand.com" signInk={fall > 0 ? CLAY.red : CLAY.ink} seed={400} />
              </Placed>
              <ContactShadow x={0} z={0} w={1.6} d={1.35} opacity={0.6 * (1 - fall * 0.6)} />
            </group>
          ) : null}
          <Puffs f={f} at={COLLAPSE_AT + 8} points={[[-0.65, 0.1, -0.4], [0.65, 0.1, -0.4], [0, 0.1, 0.4], [-0.45, 0.12, 0.25], [0.45, 0.12, 0.25], [0, 0.15, -1.0], [-0.6, 0.1, -0.95], [0.6, 0.1, -0.95]]} size={0.16} life={24} />
          <Puffs f={f} at={S_FIX} points={[[-0.5, 0.06, 0.2], [0.5, 0.06, 0.2], [0, 0.08, -0.5], [0, 0.06, 0.7]]} size={0.12} life={16} seed={510} />

          {HOUSES.map((hs, i) => {
            const at = HOUSE_AT[i] ?? 0;
            const s = pop(f, at, 10);
            if (s <= 0) return null;
            const hw = Math.max(0, Math.min(1, (sf - (WARM_AT[i] ?? 0)) / 10));
            const flagS = pop(f, S_PAYOFF + 4 + i * 4, 8);
            return (
              <group key={i} position={[HOUSE_X[i] ?? 0, 0, HOUSE_Z]}>
                <Squash s={s}>
                  <Placed seed={`home${i}`} f={f}>
                    <DomainHouse f={f} w={0.64} h={0.66} d={0.55} wall={hs.wall} roof={hs.roof} sign={hs.sign} warm={hw} grow={pop(f, SCALE_AT + i * 4, 10)} seed={440 + i * 12}>
                      {flagS > 0 ? (
                        <group position={[-0.14, 0.84, 0]} scale={flagS}>
                          <Flag color={hs.flag} sway={nudge(`flag${i}`, f, 0.25)} />
                        </group>
                      ) : null}
                    </DomainHouse>
                  </Placed>
                </Squash>
                <ContactShadow x={0} z={0.04} w={0.9} d={0.75} opacity={0.6 * Math.min(1, s)} />
                <Puffs f={f} at={at + 2} points={[[-0.36, 0.05, 0.22], [0.36, 0.05, 0.22], [0, 0.05, 0.36]]} size={0.08} life={14} seed={520 + i} />
              </group>
            );
          })}

          {gateS > 0 ? (
          <group scale={[1, gateS, 1]}>
          <Fence from={-1.02} to={-0.66} z={GATE[2]} />
          <Fence from={0.66} to={1.02} z={GATE[2]} />
          <group position={GATE}>
            <Gate open={gateOpen} w={1.2}>
              {(side) =>
                [0, 1, 2]
                  .filter((i) => (side < 0 ? i < 2 : i === 2))
                  .map((i) => {
                    const at = LOCK_AT[i] ?? 0;
                    const s = pop(f, at - 8, 8);
                    if (s <= 0) return null;
                    const closed = sf >= at ? 1 : 0;
                    const swing = sf >= at ? nudge(`lk${i}`, f, 0.06 * Math.max(0, 1 - (sf - at) / 20)) : 0;
                    const x = i === 0 ? -0.08 : i === 1 ? 0.3 : 0.08;
                    return (
                      <group key={i} position={[x, 0.36, 0.06]} rotation-z={swing} scale={s}>
                        <Padlock closed={closed} color={toneStep(DIO.lock, DIO.ok, (sf - at) / 6)} label={["SPF", "DKIM", "DMARC"][i]} seed={460 + i * 6} />
                      </group>
                    );
                  })
              }
            </Gate>
          </group>
          </group>
          ) : null}

          {sf >= S_LIMIT ? (
            <group position={GAUGE} scale={pop(f, S_LIMIT, 8)} rotation-y={-0.3}>
              <Placed seed="gauge" f={f}>
                <Gauge needle={needle} />
              </Placed>
              <ContactShadow x={0} z={0} w={0.3} opacity={0.45} />
            </group>
          ) : null}

          {crateS > 0 ? (
            <group position={CRATE}>
              <Squash s={crateS * crateLand * CRATE_S}>
                <Placed seed="crate" f={f}>
                  <Crate flag={flagUp}>
                    {PILE.slice(0, landed).map((p, i) => (
                      <group key={i} position={p.p} rotation={[-0.95, 0, p.r]} scale={0.5}>
                        <Envelope face="happy" band={1} blink={(sf + i * 17) % 58 < 4} look={[0, 0.4]} arms={false} legs={false} seed={100 + i * 9} />
                      </group>
                    ))}
                  </Crate>
                </Placed>
              </Squash>
              <ContactShadow x={0} z={0.02} w={0.7} d={0.55} opacity={0.6} />
            </group>
          ) : null}

          {CROWD.map((_, k) => {
            const e = envAt(k, f);
            if (!e.visible) return null;
            const h = k % 3;
            const tone = toneStep(DIO.cold, CLAY.cream, e.warm);
            const flap = toneStep(DIO.coldFlap, CLAY.flap, e.warm);
            const seal = toneStep("#6F7E8F", CLAY.terracotta, e.warm);
            const band = pop(f, (WARM_AT[h] ?? 0) + 2, 8);
            const jostle = sf < COLLAPSE_AT ? nudge(`cw${k}`, f, 0.05 * crowded, 4) : 0;
            return (
              <group key={k}>
                <group position={e.pos} rotation={[0, e.air ? nudge(`er${k}`, f, 0.12) : 0, e.rot + jostle]}>
                  <Squash s={e.s}>
                    <Placed seed={`env${k}`} f={f} scale={ENV_S} amount={1 + crowded * (sf < COLLAPSE_AT ? 2 : 0)}>
                      <Envelope tone={tone} flap={flap} seal={seal} face={e.face} blink={!e.air && (sf + k * 13) % 64 < 4} look={[0, -0.2]} band={band} cheeks={e.warm > 0.5} wave={e.warm > 0.5 && !e.air ? nudge(`wv${k}`, f, 0.3, 6) : 0} seed={100 + k * 9} />
                    </Placed>
                  </Squash>
                </group>
                {e.pos[1] < 0.05 ? <ContactShadow x={e.pos[0]} z={e.pos[2] + 0.01} w={0.34} d={0.2} opacity={0.55} /> : null}
                {e.air ? <ContactShadow x={e.pos[0]} z={e.pos[2]} w={0.24} d={0.14} opacity={0.25} /> : null}
              </group>
            );
          })}

          {[0, 1, 2].map((i) => {
            const at = t(43) + i * 5;
            const k = sf - at;
            if (k < 0) return null;
            const s = pop(f, at, 8);
            return (
              <group key={i} position={[CRATE[0] - 0.32 + i * 0.32, 0.8 + Math.min(k, 40) * 0.008 + (i % 2) * 0.1, CRATE[2] + 0.1]} rotation-z={nudge(`h${i}`, f, 0.12)}>
                <Heart s={0.08 * s} seed={80 + i} />
              </group>
            );
          })}
        </Shake>
      </ClayStage>
      <Miniature top={4} bottom={12} blur={4} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Har domain ka", "*apna ghar.*"]} proof={["Alag domains", "Warm inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

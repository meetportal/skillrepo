import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { expoOut, inOut, lin } from "../craft";
import { Backdrop, bez, bezAngle, BLUE, Bin, Callout, camAt, Debris, Envelope, Flash, Floor, GREEN, Headline, ICE, Launcher, Layer, Mode, Pt, proj, RED, RewindLines, Route, Tint, Trail, Transport, Viewfinder, World } from "../kits/time-freeze";
import { EndCard } from "../reel09/endcard";
import { END_AT, FREEZE, S_FIX, S_LOOK, S_PLAY, S_REWIND, S_WHY, t } from "./timing";

const LAUNCH: Pt = [300, 1330];
const PATH_A: [Pt, Pt, Pt] = [[300, 1170], [380, 640], [820, 720]];
const PATH_B: [Pt, Pt, Pt] = [[540, 1150], [520, 600], [240, 710]];
const SPAM: Pt = [840, 700];
const INBOX: Pt = [240, 700];
const FROZEN_S = 43;
const REWIND_LEN = 26;
const PLAY_LEN = 52;
const SWARM = 9;

export const TimeFreeze: React.FC = () => {
  const f = useCurrentFrame();
  const s = f < FREEZE ? FROZEN_S - (FREEZE - f) * 1.3 : f < S_REWIND ? FROZEN_S : FROZEN_S * (1 - inOut(lin(f, S_REWIND, S_REWIND + REWIND_LEN)));
  const u = Math.max(0, s / 60);
  const fixed = f >= S_FIX;
  const play = inOut(lin(f, S_PLAY, S_PLAY + PLAY_LEN));
  const landed = lin(f, S_PLAY + PLAY_LEN - 4, S_PLAY + PLAY_LEN + 6);
  const mode: Mode = f < FREEZE ? "play" : f < S_REWIND ? "freeze" : f < S_REWIND + REWIND_LEN ? "rewind" : f < S_PLAY ? "pause" : "play";
  const cool = f < FREEZE ? 0 : f < S_REWIND + REWIND_LEN ? 1 : 1 - lin(f, S_FIX, S_FIX + 24);
  const punch = f >= FREEZE ? 0.06 * (1 - expoOut(lin(f, FREEZE, FREEZE + 14))) : 0;
  const c = camAt(f, [
    { at: 0, x: 540, y: 960, zoom: 1.02, ry: 4 },
    { at: S_LOOK, x: 520, y: 980, zoom: 1.1, ry: -10 },
    { at: t(13) - 6, x: 460, y: 1080, zoom: 1.2, ry: -14 },
    { at: t(17) - 6, x: 520, y: 950, zoom: 1.14, ry: 12 },
    { at: S_WHY, x: 560, y: 960, zoom: 1.02, ry: 6 },
    { at: S_REWIND, x: 540, y: 960, zoom: 1, ry: 0 },
    { at: t(25) - 6, x: 540, y: 1010, zoom: 1.06, ry: -6 },
    { at: S_PLAY - 4, x: 500, y: 960, zoom: 1.02, ry: 8 },
    { at: S_PLAY + 30, x: 490, y: 930, zoom: 1.04, ry: 8 },
  ]);
  const cam = { ...c, zoom: c.zoom * (1 + punch) };

  const centerShift = inOut(lin(f, S_FIX, S_FIX + 22));
  const split = expoOut(lin(f, t(25), t(25) + 20));
  const warm = (i: number) => inOut(lin(f, t(29) + i * 6, t(29) + 34 + i * 6));
  const safe = (i: number) => lin(f, t(30) + i * 5, t(30) + 12 + i * 5);
  const midX = LAUNCH[0] + (540 - LAUNCH[0]) * centerShift;
  const launchers = fixed
    ? [
        { x: midX, label: "Domain B", i: 1, o: 1 },
        { x: midX + (210 - midX) * split, label: "Domain A", i: 0, o: split },
        { x: midX + (870 - midX) * split, label: "Domain C", i: 2, o: split },
      ]
    : [{ x: LAUNCH[0], label: "One domain", i: 1, o: 1 }];
  const lw = fixed ? 330 - 40 * split : 400;

  const heroPos: Pt = f < S_PLAY ? (fixed ? [midX, 1120] : bez(...PATH_A, u)) : bez(...PATH_B, play);
  const heroAng = f < S_PLAY ? (fixed ? -90 : bezAngle(...PATH_A, Math.max(0.02, u))) : bezAngle(...PATH_B, Math.max(0.02, play));
  const moving = f < FREEZE ? 1 : f >= S_REWIND && f < S_REWIND + REWIND_LEN ? 0.8 : f >= S_PLAY && play < 0.97 ? 1 : 0;
  const frozenTrail = !fixed && f >= FREEZE ? 0.7 : 0;
  const trail = 260 * Math.max(moving, frozenTrail);
  const heroHidden = f < S_PLAY && fixed && centerShift < 1;

  const labelAt = (to: Pt, z = 0) => proj(cam, to[0], to[1], z);
  const sign: Pt = [LAUNCH[0] - 130, LAUNCH[1] - 15];
  const bar: Pt = [LAUNCH[0] + 60, LAUNCH[1] + 55];
  const swarmMid = bez(...PATH_A, Math.max(0, u - 0.3));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop warm={fixed ? lin(f, S_FIX, S_FIX + 30) : 0} />
      <World cam={cam}>
        <Floor y={1460} />
        <Layer x={SPAM[0]} y={SPAM[1]} z={-160} w={360} h={310} face={cam.ry}>
          <Bin w={360} kind="spam" lit={fixed ? 0 : 0.6 + 0.4 * lin(f, S_WHY, S_WHY + 10)} dim={fixed ? lin(f, S_FIX, S_FIX + 20) : 0} />
        </Layer>
        <Layer x={INBOX[0]} y={INBOX[1]} z={-160} w={360} h={310} face={cam.ry}>
          <Bin w={360} kind="inbox" lit={landed} dim={fixed ? 0.5 * (1 - lin(f, S_FIX, S_FIX + 20)) : 0.5} />
        </Layer>
        <Route p0={PATH_B[0]} c={PATH_B[1]} p1={PATH_B[2]} draw={inOut(lin(f, t(23), t(23) + 30)) * (1 - lin(f, S_PLAY + PLAY_LEN, S_PLAY + PLAY_LEN + 10))} />
        <Debris s={f < FREEZE ? f : FROZEN_S} count={fixed ? 0 : 28} />
        {Array.from({ length: SWARM }, (_, i) => {
          const ui = u - 0.075 * (i + 1);
          if (ui <= 0.01 || fixed) return null;
          const [x, y] = bez(...PATH_A, ui);
          const off = (random(`so${i}`) - 0.5) * 120;
          const ang = bezAngle(...PATH_A, ui);
          const z = -200 + random(`sz${i}`) * 260;
          return (
            <Layer key={i} x={x + off} y={y + off * 0.4} z={z} w={170} h={112} face={cam.ry} rot={ang * 0.3}>
              <div style={{ position: "absolute", left: 85, top: 56, transform: `rotate(${ang - ang * 0.3}deg)` }}>
                <Trail len={trail * 0.55} w={170} />
              </div>
              <Envelope w={170} stamp />
            </Layer>
          );
        })}
        {launchers.map((l) => (
          <Layer key={l.label} x={l.x} y={LAUNCH[1]} z={0} w={lw} h={lw * 0.78} face={cam.ry * 0.6} opacity={l.o}>
            <Launcher w={lw} label={l.label} color={fixed ? BLUE : "#55607A"} warm={fixed ? warm(l.i) : 0} safe={fixed ? safe(l.i) : 0} />
          </Layer>
        ))}
        {fixed
          ? [0, 2].map((i) => {
              const l = launchers.find((x) => x.i === i);
              if (!l) return null;
              return (
                <Layer key={i} x={l.x} y={1140} z={30} w={170} h={112} face={cam.ry} opacity={l.o}>
                  <Envelope w={170} />
                </Layer>
              );
            })
          : null}
        {heroHidden ? null : (
          <Layer x={heroPos[0]} y={heroPos[1]} z={120} w={fixed && f < S_PLAY ? 240 : 300} h={fixed && f < S_PLAY ? 158 : 198} face={cam.ry} rot={heroAng * 0.25 + (fixed && f < S_PLAY ? 90 * 0.25 : 0)} scale={1 - 0.6 * landed} opacity={1 - landed}>
            <div style={{ position: "absolute", left: "50%", top: "50%", transform: `rotate(${heroAng * 0.75}deg)` }}>
              <Trail len={trail} w={300} color={fixed ? "#BFF5DE" : ICE} />
            </div>
            <Envelope w={fixed && f < S_PLAY ? 240 : 300} glow={!fixed && f >= S_WHY && f < S_REWIND ? "rgba(240,84,104,0.9)" : fixed && f >= S_PLAY ? "rgba(48,200,152,0.8)" : undefined} />
          </Layer>
        )}
      </World>
      <Tint cool={cool} />
      <Callout f={f} at={t(13)} outAt={S_REWIND} text="One domain" icon="globe" to={labelAt(sign)} from={[800, 900]} />
      <Callout f={f} at={t(15)} outAt={S_REWIND} text="No warm-up" icon="thermo" to={labelAt(bar)} from={[800, 1030]} />
      <Callout f={f} at={t(17)} outAt={S_REWIND} text="No limits" icon="x" to={labelAt(swarmMid, -60)} from={[800, 1160]} />
      <Viewfinder on={f >= FREEZE && f < S_REWIND + REWIND_LEN ? lin(f, FREEZE, FREEZE + 8) : 0} />
      <RewindLines f={f} on={f >= S_REWIND && f < S_REWIND + REWIND_LEN ? 1 : 0} />
      <Headline
        f={f}
        outAt={END_AT - 10}
        items={[
          { at: t(0), text: "*Freeze.*", color: ICE },
          { at: t(1), text: "A split second from *spam.*", color: RED },
          { at: t(11), text: "Look *closer:*", color: ICE },
          { at: t(13), text: "" },
          { at: t(19), text: "That's *why.*", color: RED },
          { at: t(21), text: "*Rewind,*", color: "#F4C424" },
          { at: t(22), text: "with *Mail Infra:*", color: "#7FB6F0" },
          { at: t(32), text: "*Play.*", color: GREEN },
          { at: t(33), text: "Straight into the *inbox.*", color: GREEN },
        ]}
      />
      <Transport f={f} mode={mode} progress={f < S_PLAY ? u : 0.2 + 0.8 * play} opacity={1 - lin(f, END_AT - 14, END_AT - 4)} />
      <Flash f={f} at={FREEZE} len={12} />
      <Flash f={f} at={S_PLAY + PLAY_LEN - 2} len={10} color="#C9F7E4" />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 40]} headline={["Rewind,", "then *play.*"]} proof={["Separate domains", "Proper warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { Chitthi, Figure, FLOOR, Ground, GUARD, jolt, lampAt, Layer, Palace, Pennant, RUNNERS, Sack, Screen, SENDER, Spear, stageCam, Theatre, TitleBoard } from "../kits/shadow-puppets";
import { EndCard } from "../reel09/endcard";
import { DIM_AT, DIM_LEN, DOOR_AT, END_AT, FLOOD_AT, GUARD_AT, INBOX_AT, MSG_AT, ONE_AT, OPEN_AT, RETURN_AT, SAFE_AT, SENDER_AT, SLAM_AT, SLOW_AT, SPAM_AT } from "./timing";

const GATE_X = 770;
const MARKS = ["circle", "diamond", "star"] as const;

const captions = () => [
  { at: 0, text: "EK KAHAANI" },
  { at: SENDER_AT, text: "JALDBAAZ SENDER" },
  { at: ONE_AT, text: "EK HI DOMAIN" },
  { at: FLOOD_AT, text: "HAZAARON CHITTHIYAN" },
  { at: GUARD_AT, text: "DARBAAN" },
  { at: SLAM_AT, text: "DARWAZA BAND!" },
  { at: DIM_AT, text: "" },
  { at: RETURN_AT, text: "SENDER LAUT AAYA" },
  { at: MSG_AT, text: "ALAG DOMAINS" },
  { at: SLOW_AT, text: "DHEERE DHEERE" },
  { at: SAFE_AT, text: "SAFE LIMITS" },
  { at: OPEN_AT, text: "DARWAZA KHUL GAYA" },
];

const senderX = (f: number) => {
  if (f < DIM_AT) return -140 + 340 * inOut(lin(f, SENDER_AT - 4, SENDER_AT + 18));
  return -140 + 310 * inOut(lin(f, RETURN_AT - 4, RETURN_AT + 34));
};

const runnerX = (f: number, i: number) => {
  const queued = 270 + 92 * i + 20 * inOut(lin(f, SLOW_AT, SAFE_AT + 20));
  const order = 2 - i;
  const go = OPEN_AT + 8 + order * 12;
  return queued + (GATE_X - queued) * inOut(lin(f, go, go + 22));
};

const Flood: React.FC<{ f: number; fromX: number }> = ({ f, fromX }) => (
  <>
    {Array.from({ length: 26 }, (_, i) => {
      const start = FLOOD_AT + i * 1.6;
      if (f < start || f >= DIM_AT + DIM_LEN / 2) return null;
      const p = inOut(clamp((f - start) / 26));
      const tx = 470 + random(`fx${i}`) * 290;
      const ty = FLOOR - 60 - random(`fy${i}`) * 380;
      const sx = fromX - 60;
      const sy = FLOOR - 470;
      const arc = Math.sin(p * Math.PI) * -160;
      let x = sx + (tx - sx) * p;
      let y = sy + (ty - sy) * p + arc;
      let r = (random(`fr${i}`) - 0.5) * 80 * p;
      if (f >= SLAM_AT) {
        const d = f - SLAM_AT;
        x -= d * (3 + random(`fb${i}`) * 5);
        y += d * d * 0.7 - d * 6 * random(`fu${i}`);
        r += d * 6 * (random(`fs${i}`) - 0.5);
      }
      return <Chitthi key={i} x={x} y={y} r={r} s={1.05} />;
    })}
  </>
);

export const ShadowPuppets: React.FC = () => {
  const f = useCurrentFrame();
  const lamp = lampAt(f, [{ at: DIM_AT, len: DIM_LEN, low: 0.08 }]);
  const act3 = f >= DIM_AT + DIM_LEN / 2;
  const sx = senderX(f);
  const walking = act3 ? f >= RETURN_AT - 4 && f < RETURN_AT + 34 : f >= SENDER_AT - 4 && f < SENDER_AT + 18;
  const step = walking ? Math.sin(f * (act3 ? 0.35 : 0.75)) * (act3 ? 14 : 24) : 0;
  const throwP = inOut(lin(f, FLOOD_AT - 6, FLOOD_AT + 4)) * (1 - inOut(lin(f, FLOOD_AT + 30, FLOOD_AT + 44)));
  const shocked = !act3 && f >= SLAM_AT;
  const close = f < DOOR_AT ? 0 : Math.pow(lin(f, DOOR_AT + 4, SLAM_AT), 2.2);
  const shut = act3 ? 1 - inOut(lin(f, OPEN_AT, OPEN_AT + 20)) : close;
  const stop = inOut(lin(f, GUARD_AT, GUARD_AT + 10));
  const guardX = act3 ? 590 : 570;
  const nod = act3 && f >= SAFE_AT ? Math.max(0, Math.sin((f - SAFE_AT) * 0.25)) * 8 : 0;
  const caption = [...captions()].reverse().find((c) => f >= c.at) ?? { at: 0, text: "" };
  const cam = stageCam(f, [
    { at: 0, s: 1, x: 540, y: 960 },
    { at: SENDER_AT, s: 1.04, x: 500, y: 980, dur: 40 },
    { at: FLOOD_AT, s: 1.05, x: 560, y: 990, dur: 40 },
    { at: SLAM_AT - 3, s: 1.08, x: 560, y: 1010, dur: 6 },
    { at: SPAM_AT + 12, s: 1.0, x: 540, y: 960, dur: 24 },
    { at: MSG_AT, s: 1.05, x: 500, y: 990, dur: 40 },
    { at: OPEN_AT - 6, s: 1.07, x: 600, y: 1000, dur: 30 },
    { at: INBOX_AT, s: 1.03, x: 560, y: 980, dur: 30 },
  ]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jolt(f, SLAM_AT, 14)}px, ${jolt(f + 1, SLAM_AT, 10)}px) ${cam}`, transformOrigin: "0 0" }}>
        <Theatre f={f} curtain={inOut(lin(f, 2, 34))}>
          <Screen lamp={lamp} burst={act3 ? inOut(lin(f, OPEN_AT + 4, OPEN_AT + 24)) * 0.9 : 0}>
            <Layer>
              <g transform={`translate(${GATE_X} ${FLOOR}) scale(1.12) translate(${-GATE_X} ${-FLOOR})`}>
                <Palace cx={GATE_X} shut={shut} spam={act3 ? 0 : lin(f, SPAM_AT, SPAM_AT + 10)} light={act3 ? 1 - shut : 0} banner={lin(f, INBOX_AT, INBOX_AT + 14)} />
              </g>
              <Figure x={guardX} s={1.38} flip pal={GUARD} hat="helmet" moustache pose={{ arm: 10 + 85 * stop * (act3 ? 0 : 1), elbow: 10 - 70 * stop * (act3 ? 0 : 1), back: 18, backElbow: 70, nod, lean: act3 ? 0 : -2 * stop }} backHold={<Spear />} />
              {act3
                ? [0, 1, 2].map((i) => {
                    const pop = inOut(lin(f, MSG_AT + i * 7, MSG_AT + i * 7 + 12));
                    const x = runnerX(f, i);
                    const order = 2 - i;
                    const go = OPEN_AT + 8 + order * 12;
                    const gone = lin(f, go + 18, go + 28);
                    if (pop <= 0 || gone >= 1) return null;
                    const moving = (f >= SLOW_AT && f < SAFE_AT + 20) || (f >= go && f < go + 22);
                    return (
                      <Figure key={i} x={x} y={FLOOR + (1 - pop) * 420} s={0.78 * (1 - 0.25 * gone)} pal={RUNNERS[i] ?? SENDER} hat="cap" opacity={1 - gone} pose={{ arm: 70, elbow: 30, back: -14, backElbow: 0, step: moving ? Math.sin(f * 0.4 + i) * 14 : 0 }} hold={<Chitthi x={18} y={10} r={-8} s={0.9} />} backHold={<Pennant color={RUNNERS[i]?.trim ?? "#fff"} mark={MARKS[i] ?? "circle"} />} />
                    );
                  })
                : null}
              {act3 || f < DIM_AT + DIM_LEN / 2 ? (
                <Figure x={act3 ? sx : f >= DIM_AT ? sx - 300 * inOut(lin(f, DIM_AT, DIM_AT + DIM_LEN / 2)) : sx} s={1.3} pal={SENDER} hat="turban" pose={{ arm: act3 ? 40 : 10 + 120 * throwP, elbow: act3 ? 60 : 20 - 10 * throwP, back: act3 ? -6 : -30, backElbow: act3 ? 10 : 140, lean: shocked ? -10 : walking && !act3 ? 8 : 0, step, nod: shocked ? -10 : 0 }} backHold={!act3 && f < FLOOD_AT ? <Sack s={1.1} /> : undefined} />
              ) : null}
              {!act3 ? <Flood f={f} fromX={sx} /> : null}
              <Ground />
            </Layer>
            <TitleBoard f={f} text={caption.text} at={caption.at} size={Math.min(84, Math.round(1150 / Math.max(caption.text.length, 1)))} />
          </Screen>
        </Theatre>
      </AbsoluteFill>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Dheere dheere,", "*darwaza khul gaya.*"]} proof={["Alag domains", "Dheere dheere", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};


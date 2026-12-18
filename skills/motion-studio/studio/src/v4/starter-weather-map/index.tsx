import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { expoOut, inOut, jit, lin } from "../craft";
import { Advisory, Bolt, Cloud, Flash, ForecastStrip, Front, HighMarker, Land, MapPanel, Pin, Radar, Studio, SUN, SunIcon, TitleBar } from "../kits/weather";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_RAIN, S_STORM, S_SUN, t } from "./timing";

const STORM_RED = "#FF7A6B";
const DOMAIN = [260, 330] as const;
const INBOX = [760, 400] as const;
const SPAM = [430, 700] as const;

const Letter: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <svg width={70} height={46} viewBox="0 0 100 66" style={{ position: "absolute", left: x - 35, top: y - 23, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.35))" }}>
    <rect x={3} y={3} width={94} height={60} rx={8} fill="#fff" stroke="#0B1E3A" strokeWidth={6} />
    <path d="M8 10 L50 38 L92 10" fill="none" stroke="#0B1E3A" strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

export const WeatherMap: React.FC = () => {
  const f = useCurrentFrame();
  const enter = expoOut(lin(f, S_STORM, S_STORM + 20));
  const move = inOut(lin(f, S_RAIN + 6, t(17)));
  const clear = 1 - lin(f, S_FIX + 8, S_FIX + 24);
  const gx = -520 * (1 - enter) + 170 * move;
  const gy = 210 * move;
  const storm = enter * clear;
  const shake = f >= t(8) && f < t(8) + 10 ? (1 - (f - t(8)) / 10) * 12 : 0;
  return (
    <AbsoluteFill>
      <Studio f={f} />
      <AbsoluteFill style={{ transform: `translate(${jit(f, "wx", shake, 1)}px, ${jit(f, "wy", shake, 1)}px)` }}>
        <TitleBar f={f} at={2} text="COLD EMAIL FORECAST" />
        <MapPanel f={f} at={4}>
          <Land />
          <AbsoluteFill style={{ background: `rgba(4,10,26,${0.38 * storm})` }} />
          <AbsoluteFill style={{ transform: `translate(${gx}px, ${gy}px)`, opacity: clear }}>
            <Radar f={f} grow={enter} heat={lin(f, t(8), t(8) + 10) * 0.5} blobs={[{ x: 250, y: 310, r: 190, heat: 0.3 }, { x: 400, y: 270, r: 140, heat: 0.2 }, { x: 180, y: 380, r: 120, heat: 0.1 }]} />
            <Cloud f={f} x={70} y={140} w={270} dark seed="a" rain={lin(f, t(15), t(16))} />
            <Cloud f={f} x={230} y={100} w={310} dark seed="b" rain={lin(f, t(15), t(16))} />
            <Cloud f={f} x={170} y={240} w={230} dark seed="c" rain={lin(f, t(15), t(16))} />
            <Bolt f={f} at={t(8)} x={250} y={250} />
          </AbsoluteFill>
          <Pin f={f} at={t(6)} x={DOMAIN[0]} y={DOMAIN[1]} label="DOMAIN" />
          <Pin f={f} at={t(3)} x={INBOX[0]} y={INBOX[1]} label="INBOX" />
          <Pin f={f} at={t(17)} x={SPAM[0]} y={SPAM[1]} label="SPAM" color={STORM_RED} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const p = lin(f, t(17) + i * 4, t(17) + i * 4 + 14);
            return p > 0 && p < 1 ? <Letter key={i} x={SPAM[0] - 110 + i * 44 + Math.sin(i * 2) * 20} y={500 + p * 190} rot={-20 + i * 9 + p * 30} /> : null;
          })}
          <Front f={f} at={S_FIX + 2} dur={26} />
          <HighMarker f={f} at={t(24)} x={DOMAIN[0]} y={DOMAIN[1] - 90} outAt={S_SUN} />
          <HighMarker f={f} at={t(26)} x={600} y={220} outAt={S_SUN} />
          <HighMarker f={f} at={t(28)} x={SPAM[0] + 140} y={SPAM[1] - 40} outAt={S_SUN} />
          <SunIcon f={f} x={INBOX[0]} y={INBOX[1] - 110} size={170} at={t(32)} />
          <SunIcon f={f} x={DOMAIN[0]} y={DOMAIN[1] - 100} size={120} at={t(33)} />
          <SunIcon f={f} x={SPAM[0] + 160} y={SPAM[1] - 60} size={120} at={t(33) + 4} />
        </MapPanel>
        <ForecastStrip
          f={f}
          at={t(4)}
          outAt={S_FIX + 2}
          backAt={S_SUN + 2}
          days={[
            { label: "AAJ", steps: [{ at: t(8), icon: "storm", word: "TOOFAN", color: STORM_RED }, { at: t(31), icon: "sun", word: "DHOOP", color: SUN }] },
            { label: "KAL", steps: [{ at: t(19), icon: "rain", word: "BAARISH", color: STORM_RED }, { at: t(32), icon: "sun", word: "DHOOP", color: SUN }] },
            { label: "PARSON", steps: [{ at: t(33), icon: "sun", word: "DHOOP", color: SUN }] },
          ]}
        />
        <Advisory
          f={f}
          at={S_FIX + 6}
          outAt={S_SUN}
          title="MAIL INFRA ADVISORY"
          items={[
            { at: t(24), text: "Alag domains" },
            { at: t(26), text: "Warm-up" },
            { at: t(28), text: "Safe limits" },
          ]}
        />
      </AbsoluteFill>
      <Flash f={f} at={t(8)} />
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Har inbox mein", "*dhoop.*"]} secondary="Link bio mein hai" proof={["Alag domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

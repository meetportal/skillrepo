import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, Leaf, lin } from "../craft";
import { BASIL, Bowl, Counter, Dropped, Envelope, Flames, Knob, LevelBar, Pan, RecipeCard, SAFFRON, Smoke, Steam, Tag, TOMATO } from "../kits/recipe";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_MISTAKE, S_PAY, t } from "./timing";

const Scene: React.FC<{ f: number; from: number; to?: number; children: React.ReactNode }> = ({ f, from, to, children }) => {
  if (f < from || (to !== undefined && f >= to + 10)) return null;
  const out = to === undefined ? 0 : inOut(lin(f, to - 2, to + 10));
  return <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${out * 60}px)` }}>{children}</AbsoluteFill>;
};

const PAN_X = 480;
const PAN_Y = 1180;
const IN_PAN = Array.from({ length: 8 }, (_, i) => ({
  at: t(7) + Math.round((i / 8) * (t(14) - t(7))),
  x: 280 + (random(`px${i}`) - 0.5) * 280,
  y: 280 + (random(`py${i}`) - 0.5) * 280,
  rot: (random(`pr${i}`) - 0.5) * 70,
}));
const BOWLS = [220, 540, 860];

export const Recipe: React.FC = () => {
  const f = useCurrentFrame();
  const heat = inOut(lin(f, t(15), t(17)));
  const panOut = inOut(lin(f, S_FIX, S_FIX + 14));
  const shake = f >= t(16) && f < t(16) + 9 ? (1 - (f - t(16)) / 9) * 10 : 0;
  const warm = f >= t(25) ? 0.5 + 0.3 * Math.sin((f - t(25)) / 6) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Counter />
      <AbsoluteFill style={{ transform: shake ? `translate(${(random(`rx${f}`) - 0.5) * 2 * shake}px, ${(random(`ry${f}`) - 0.5) * 2 * shake}px)` : undefined }}>
        <Scene f={f} from={0} to={S_MISTAKE}>
          <Leaf x={150} y={1420} rot={-30} s={0.5} />
          <Leaf x={930} y={1500} rot={40} s={0.45} color="#3E8A55" />
          {[
            [300, 1020, -12, t(3)],
            [560, 960, 6, t(4)],
            [800, 1060, 14, t(5)],
            [430, 1250, -4, t(5) + 6],
            [700, 1290, 10, t(5) + 10],
          ].map(([x, y, rot, at], i) => (
            <Dropped key={i} f={f} at={at ?? 0} x={x ?? 0} y={y ?? 0} rot={rot}>
              <Envelope w={190} />
            </Dropped>
          ))}
        </Scene>

        <Scene f={f} from={S_MISTAKE} to={S_PAY}>
          <AbsoluteFill style={{ transform: `translateX(${-1100 * panOut}px) rotate(${-8 * panOut}deg)` }}>
            <Flames f={f} x={PAN_X} y={PAN_Y} r={280} on={f >= t(16) ? clamp((f - t(16)) / 6) : 0} />
            <Dropped f={f} at={S_MISTAKE} x={PAN_X} y={PAN_Y}>
              <Pan x={0} y={0} r={280} heat={heat}>
                {IN_PAN.map((e, i) => (
                  <Dropped key={i} f={f} at={e.at} x={e.x} y={e.y} rot={e.rot}>
                    <Envelope w={150} burnt={heat * (0.75 + 0.25 * random(`b${i}`))} />
                  </Dropped>
                ))}
              </Pan>
            </Dropped>
            <Smoke f={f} from={t(16)} to={S_FIX + 10} x={PAN_X} y={PAN_Y - 80} spread={300} />
            <Tag f={f} at={t(11)} x={PAN_X} y={1540} text="ONE DOMAIN" color="#2B2420" size={60} rot={-3} />
            <Tag f={f} at={t(19)} x={PAN_X} y={PAN_Y} text="SPAM" color={TOMATO} size={120} rot={-10} />
          </AbsoluteFill>
        </Scene>

        <Scene f={f} from={S_FIX} to={S_PAY}>
          {BOWLS.map((x, i) => (
            <div key={x}>
              <Dropped f={f} at={t(22) + i * 4} x={x} y={1100}>
                <Bowl x={0} y={0} r={140} glow={warm}>
                  <Dropped f={f} at={t(23) + i * 4} x={140} y={140} rot={(i - 1) * 12}>
                    <Envelope w={130} />
                  </Dropped>
                </Bowl>
              </Dropped>
              <LevelBar f={f} at={t(27) + i * 3} x={x} y={1280} w={230} />
            </div>
          ))}
          <Knob f={f} at={t(25)} x={200} y={1460} label="LOW HEAT" />
        </Scene>

        <Scene f={f} from={S_PAY}>
          <Dropped f={f} at={t(29)} x={540} y={1150}>
            <Bowl x={0} y={0} r={270}>
              <div style={{ position: "absolute", left: 270 - 130, top: 270 - 86 }}>
                <Envelope w={260} gold={1} />
              </div>
            </Bowl>
          </Dropped>
          {f >= t(29) + 6 ? (
            <>
              <Leaf x={410} y={1120} rot={-50} s={0.28} />
              <Leaf x={680} y={1230} rot={130} s={0.24} color="#3E8A55" />
            </>
          ) : null}
          <Steam f={f} at={t(32) - 4} x={540} y={1060} />
          <Tag f={f} at={t(30)} x={540} y={1520} text="INBOX" color={BASIL} size={90} rot={-4} />
        </Scene>
      </AbsoluteFill>

      <RecipeCard
        f={f}
        pages={[
          { at: t(0), eyebrow: "TODAY'S RECIPE", color: TOMATO, title: "Perfect cold email" },
          { at: t(6), eyebrow: "THE MISTAKE", color: TOMATO, title: "Everything in one pan" },
          { at: t(16), eyebrow: "BURNT", color: TOMATO, title: "Straight to spam" },
          {
            at: t(20),
            eyebrow: "THE RIGHT WAY",
            color: BASIL,
            steps: [
              { text: "SEPARATE DOMAINS", at: t(23) },
              { text: "WARM-UP", at: t(25) },
              { text: "SAFE LIMITS", at: t(28) },
            ],
          },
          { at: t(29), eyebrow: "SERVED HOT", color: SAFFRON, title: "Straight to the inbox" },
        ]}
      />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "cooked *right.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

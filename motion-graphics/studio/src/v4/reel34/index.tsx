import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { BG, BLUE, bentoCam, Box, DomainChips, Focus, Gauge, GOOD, InboxTray, INK, Pill, RiseChart, spot, Tile } from "../kits/bento";
import { Headline } from "../kits/launch";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_A, S_ALL, S_B, S_C, S_D, t } from "./timing";

const BOXES: Record<string, Box> = {
  A: { x: 60, y: 480, w: 960, h: 360 },
  B: { x: 60, y: 864, w: 468, h: 380 },
  C: { x: 552, y: 864, w: 468, h: 380 },
  D: { x: 60, y: 1268, w: 960, h: 352 },
};

const FOCUS: Focus[] = [
  { at: 0, key: null, zoom: 1 },
  { at: S_A, key: "A", zoom: 1.04 },
  { at: S_B, key: "B", zoom: 1.18 },
  { at: S_C, key: "C", zoom: 1.18 },
  { at: S_D, key: "D", zoom: 1.04 },
  { at: S_ALL, key: null, zoom: 0.9 },
];

export const BentoGrid: React.FC = () => {
  const f = useCurrentFrame();
  const lift = inOut(lin(f, t(5), t(5) + 16));
  const hookFade = 1 - clamp((f - S_A) / 10);
  const tileAt = (i: number) => t(6) - 4 + i * 4;
  const box = (k: string) => BOXES[k] ?? { x: 0, y: 0, w: 0, h: 0 };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 30% 20%, #FBF8F2 0%, ${BG} 60%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "540px 1050px", transform: bentoCam(f, FOCUS, BOXES) }}>
        <Tile f={f} box={box("A")} at={tileAt(0)} lit={spot(f, FOCUS, "A")} title="Separate domains">
          <DomainChips f={f} at={t(8)} burnAt={t(13)} x={44} y={160} w={872} />
        </Tile>
        <Tile f={f} box={box("B")} at={tileAt(1)} lit={spot(f, FOCUS, "B")} title="Warm-up" bg={BLUE} titleColor="#FFFFFF">
          <RiseChart f={f} from={t(16)} to={t(22)} x={44} y={140} w={380} h={120} />
          <Pill f={f} at={t(22)} text="TRUSTED" color={GOOD} x={44} y={286} dark />
        </Tile>
        <Tile f={f} box={box("C")} at={tileAt(2)} lit={spot(f, FOCUS, "C")} title="Safe limits" bg={INK} titleColor="#FFFFFF">
          <Gauge f={f} from={t(25)} settle={t(28)} x={234} y={340} r={140} />
        </Tile>
        <Tile f={f} box={box("D")} at={tileAt(3)} lit={spot(f, FOCUS, "D")} title="Lands in the inbox" bg="linear-gradient(135deg, #FFFFFF 0%, #E4F6EE 100%)">
          <InboxTray f={f} drops={[t(31), t(33), t(33) + 6, t(36)]} x={44} y={150} w={872} />
        </Tile>
      </AbsoluteFill>
      {hookFade > 0 ? (
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: hookFade, transform: `translateY(${(370 - 960) * lift}px) scale(${1 - 0.45 * lift})` }}>
          <Headline
            f={f}
            size={104}
            lines={[
              [{ text: "Everything", at: t(0) }],
              [{ text: "cold", at: t(1) }, { text: "email", at: t(2) }, { text: "needs,", at: t(3) }],
              [{ text: "in", at: t(4) }, { text: "one", at: t(5) }, { text: "place.", at: t(6), hl: true }],
            ]}
          />
        </AbsoluteFill>
      ) : null}
      {f >= S_ALL ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          <Headline f={f} size={84} lines={[[{ text: "That's", at: t(37) }, { text: "Mail", at: t(38) }, { text: "Infra.", at: t(39), hl: true }]]} />
        </div>
      ) : null}
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["All of cold email,", "in *one place.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { Board, ClueCard, Confetti, gameCam, Grid, GuessRow, Keyboard, Letter, Toast, TopBar } from "../kits/word-guess";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_ANSWER, S_GUESS, S_HINTS, S_SOLVED, t } from "./timing";

const STEP = 5;
const FLIP = 12;

export const WordGuess: React.FC = () => {
  const f = useCurrentFrame();
  const wrongAt = t(12);
  const winAt = t(30);
  const spam: Letter[] = [
    { at: t(8), ch: "S" },
    { at: t(9), ch: "P" },
    { at: t(10), ch: "A" },
    { at: t(11), ch: "M" },
  ];
  const inbox: Letter[] = [
    { at: t(25), ch: "I" },
    { at: t(26), ch: "N" },
    { at: t(27), ch: "B" },
    { at: t(28), ch: "O" },
    { at: t(29), ch: "X" },
  ];
  const flipDone = (at: number, i: number) => at + i * STEP + FLIP / 2;
  const hints = [t(20), t(22), t(23)];
  const cam = gameCam(f, [
    { at: 0, s: 1 },
    { at: S_GUESS, s: 1.05, y: 820 },
    { at: S_HINTS, s: 1, y: 960 },
    { at: S_ANSWER, s: 1.05, y: 900 },
    { at: S_SOLVED + 40, s: 1, y: 940 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#0E1322", overflow: "hidden" }}>
      <Board f={f} glow="#2FB36F" glowAmt={inOut(lin(f, winAt, winAt + 30))} />
      <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
        <TopBar title="Today's puzzle" />
        <ClueCard
          f={f}
          bulbs={f >= t(14) && f < t(33) ? hints : []}
          items={[
            { at: 0, text: "Where do your\ncold emails land?" },
            { at: t(14), text: "Try again, with\nthe right setup" },
            { at: hints[0] as number, text: "Separate domains", hint: true },
            { at: hints[1] as number, text: "Warm-up first", hint: true },
            { at: hints[2] as number, text: "Safe limits", hint: true },
            { at: t(33), text: "Solved by Mail Infra", brand: true },
          ]}
        />
        <Grid
          y={548}
          rows={[
            <GuessRow key="spam" f={f} letters={spam} colors={["grey", "grey", "grey", "grey", "red"]} marks={[undefined, undefined, undefined, undefined, "x"]} flipAt={wrongAt} step={STEP} flipDur={FLIP} shakeAt={wrongAt + 4 * STEP + FLIP + 2} cursorAt={0} cursorUntil={wrongAt} />,
            <GuessRow key="inbox" f={f} letters={inbox} colors={["green", "green", "green", "green", "green"]} flipAt={winAt} step={STEP + 1} flipDur={FLIP} winAt={winAt + 4 * (STEP + 1) + FLIP + 4} cursorAt={t(14)} cursorUntil={winAt} />,
          ]}
        />
        <Keyboard
          f={f}
          y={1236}
          presses={[...spam, ...inbox]}
          glow={[
            { at: hints[0] as number, ch: "I" },
            { at: hints[0] as number, ch: "N" },
            { at: hints[1] as number, ch: "B" },
            { at: hints[1] as number, ch: "O" },
            { at: hints[2] as number, ch: "X" },
          ]}
          marks={[...spam.map((l, i) => ({ at: flipDone(wrongAt, i), ch: l.ch, color: "grey" as const })), ...inbox.map((l, i) => ({ at: winAt + i * (STEP + 1) + FLIP / 2, ch: l.ch, color: "green" as const }))]}
        />
        <Toast
          f={f}
          y={1112}
          items={[
            { at: t(13) + 12, text: "Wrong answer", tone: "bad", outAt: t(15) + 14 },
            { at: t(31), text: "Solved!", tone: "good" },
          ]}
        />
      </AbsoluteFill>
      <Confetti f={f} at={winAt + 4 * (STEP + 1) + FLIP} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Today's answer:", "the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

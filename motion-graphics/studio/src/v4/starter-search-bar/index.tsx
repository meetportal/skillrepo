import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { ANSWER_HEAD, AnswerCard, answerGrow, AnswerRow, GREEN, Page, pageCam, RED, ResultCard, SearchBar as Bar, Suggestions, Tabs, Tap, typeTrack } from "../kits/search-bar";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BRAND, S_FIX, S_RESULTS, S_SETUP, t } from "./timing";

const PREFIX = "why do my cold emails";

export const SearchBar: React.FC = () => {
  const f = useCurrentFrame();
  const pickAt = t(10) + 10;
  const closeAt = pickAt + 6;
  const fixAt = t(26);
  const query = typeTrack(f, [
    { at: t(0), text: "why" },
    { at: t(1), text: "why do" },
    { at: t(2), text: "why do my" },
    { at: t(3), text: "why do my cold" },
    { at: t(4), text: PREFIX },
    { at: closeAt, text: `${PREFIX} go to spam?`, speed: 0.4 },
    { at: fixAt, text: "how to fix my setup", speed: 1.1 },
  ]);
  const lift = inOut(lin(f, closeAt, closeAt + 16));
  const barY = 330 - 60 * lift;
  const focus = f < closeAt + 10 ? 1 : f < fixAt ? 0 : 1;
  const rowTop = 330 + 132;
  const checkRow = 212 - 62 * inOut(lin(f, t(37) - 14, t(37) + 4));
  const setupRows: AnswerRow[] = [
    { at: t(20), text: "One domain", mark: "x" },
    { at: t(22), text: "No warm-up", mark: "x" },
    { at: t(24), text: "No limits", mark: "x" },
  ];
  const copyY = 600 + inOut(lin(f, S_SETUP - 6, S_SETUP + 8)) * (ANSWER_HEAD + 36) + answerGrow(f, setupRows) * 150;
  const cam = pageCam(f, [
    { at: 0, s: 1.03, y: 920 },
    { at: t(5) - 6, s: 1, y: 960 },
    { at: t(8) - 4, s: 1.05, y: 1010 },
    { at: S_RESULTS, s: 1, y: 960 },
    { at: S_SETUP, s: 1.04, y: 900 },
    { at: t(24), s: 1.02, y: 980 },
    { at: S_FIX, s: 1, y: 960 },
    { at: t(30) - 6, s: 1.04, y: 900 },
    { at: S_BRAND, s: 1.01, y: 980 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#F6F7FB", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
        <Page f={f} tint={f >= fixAt ? GREEN : RED} tintAmt={f >= fixAt ? inOut(lin(f, t(30), t(34))) : inOut(lin(f, t(8), t(10))) * (1 - lin(f, closeAt, closeAt + 20))} />
        <Tabs f={f} at={S_RESULTS} y={barY + 222} active={f >= fixAt ? 2 : 1} />
        <Suggestions
          f={f}
          y={rowTop}
          prefix="Recent search"
          outAt={t(5) + 26}
          rowH={195}
          rows={[
            { at: -40, text: "cold email tips" },
            { at: -36, text: "best subject lines" },
            { at: -32, text: "follow-up templates" },
            { at: -28, text: "how to get replies" },
            { at: -24, text: "warm-up schedule" },
          ]}
        />
        <Suggestions
          f={f}
          y={rowTop}
          rowH={195}
          prefix={PREFIX}
          hotAt={t(9)}
          pickAt={pickAt}
          outAt={closeAt}
          rows={[
            { at: t(5), text: "go to spam", hot: "spam" },
            { at: t(5) + 8, text: "go to spam suddenly", hot: "spam" },
            { at: t(5) + 16, text: "land in spam", hot: "spam" },
            { at: t(5) + 24, text: "go to junk", hot: "junk" },
            { at: t(8), text: "get flagged as spam", hot: "spam" },
            { at: t(9) - 2, text: "go to spam not inbox", hot: "spam" },
          ]}
        />
        <ResultCard f={f} at={t(11)} y={copyY} site="Writing guide" url="blog / cold email copy" title="Fix your email copy" body="Shorter lines, better hooks" strikeAt={t(14)} tag={{ at: t(14), text: "RARELY", color: RED }} outAt={fixAt} />
        <ResultCard f={f} at={t(11) + 8} y={958} site="Copy class" url="lessons / subject lines" title="Rewrite every subject" body="Hooks that get opened" strikeAt={t(14) + 5} tag={{ at: t(14) + 5, text: "RARELY", color: RED }} outAt={S_SETUP - 8} />
        <ResultCard f={f} at={t(11) + 16} y={1316} site="Email swipe file" url="templates / openers" title="Steal these openers" body="Lines that sound human" strikeAt={t(14) + 10} tag={{ at: t(14) + 10, text: "RARELY", color: RED }} outAt={S_SETUP - 10} />
        <AnswerCard
          f={f}
          at={t(17)}
          y={600}
          kicker="Top answer"
          title="It's your setup"
          titleColor={RED}
          outAt={fixAt}
          rows={setupRows}
        />
        <AnswerCard
          f={f}
          at={t(29)}
          y={600}
          kicker="Top answer"
          title="The fix"
          titleColor={GREEN}
          icon="check"
          rowH={checkRow}
          size={70}
          rows={[
            { at: t(29) + 2, text: "Separate domains", mark: "check", checkAt: t(30) },
            { at: t(29) + 8, text: "Warmed-up inboxes", mark: "check", checkAt: t(32) },
            { at: t(29) + 14, text: "Safe sending limits", mark: "check", checkAt: t(34) },
          ]}
        />
        <ResultCard f={f} at={t(37)} y={600 + ANSWER_HEAD + 3 * 150 + 34} site="Mail Infra" url="mailinfra.co" title="Sets it all up for you" body="Domains, warm-up, limits" brand />
        <Bar f={f} text={query.text} typing={query.typing} y={barY} focus={focus} open={f < closeAt + 4} />
        <Tap f={f} at={pickAt} x={420} y={rowTop + 24 + 79} />
      </AbsoluteFill>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Search the fix.", "Mail Infra *sets it up.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Backdrop as Stage2D, Grain } from "../../kinetic/stage";
import { C } from "../../lib/brand";
import { EndCard } from "../../lib/end-card";
import { MorphLogo } from "../brand-logo";
import { Headline, type Head, chain } from "../type";
import { AuthPanel, DomainsPanel, LimitsPanel, ReputationPanel, ResultPanel, RiskPanel, SendPanel, SetupPanel } from "./panels";
import { MorphCard } from "./slot";
import { END_AT, t } from "./timing";

const cut = (i: number) => t(i) - 8;


const RAW: Head[] = [
  { top: 350, size: 108, out: t(6), lines: [[{ text: "Scaling", at: -30 }, { text: "cold", at: t(1) }], [{ text: "email", at: t(2) }, { text: "on", at: t(3) }], [{ text: "one", at: t(4), accent: "danger" }, { text: "domain?", at: t(5) }]] },
  { top: 350, size: 112, out: t(12), lines: [[{ text: "Every", at: t(6) }, { text: "send", at: t(7) }], [{ text: "stacks", at: t(8) }, { text: "risk", at: t(9), accent: "danger" }, { text: "on it.", at: t(10) }]] },
  { top: 350, size: 112, out: t(16), lines: [[{ text: "Reputation", at: t(12) }], [{ text: "drops.", at: t(13), accent: "danger" }], [{ text: "Replies", at: t(14) }, { text: "vanish.", at: t(15), accent: "danger" }]] },
  { top: 350, size: 112, out: t(20), lines: [[{ text: "Spread", at: t(16) }, { text: "the", at: t(17) }], [{ text: "load", at: t(18), accent: "success" }, { text: "instead.", at: t(19) }]] },
  { top: 350, size: 108, out: t(24), lines: [[{ text: "Separate", at: t(20) }], [{ text: "domains,", at: t(21) }], [{ text: "warmed", at: t(22), accent: "success" }, { text: "inboxes.", at: t(23) }]] },
  { top: 350, size: 108, out: t(29), lines: [[{ text: "SPF,", at: t(24) }, { text: "DKIM", at: t(25) }], [{ text: "and", at: t(26) }, { text: "DMARC", at: t(27) }, { text: "set.", at: t(28), accent: "success" }]] },
  { top: 350, size: 108, out: t(33), lines: [[{ text: "Safe", at: t(29), accent: "success" }, { text: "limits", at: t(30) }], [{ text: "per", at: t(31) }, { text: "inbox.", at: t(32) }]] },
  { top: 350, size: 104, out: t(41), lines: [[{ text: "That's", at: t(33) }, { text: "the", at: t(34) }, { text: "setup", at: t(35) }], [{ text: "Mail Infra", at: t(36), accent: "brand" }, { text: "builds", at: t(38) }, { text: "for", at: t(39) }, { text: "you.", at: t(40) }]] },
  { top: 350, size: 118, out: END_AT + 2, lines: [[{ text: "Safe", at: t(41), accent: "success" }, { text: "domains.", at: t(42) }], [{ text: "Scalable", at: t(43) }, { text: "sending.", at: t(44), accent: "success" }]] },
];

const HEADS = chain(RAW);

const stage = (f: number) => {
  if (f >= cut(33) && f < cut(41)) return { tint: C.brandBlueOnDark, amount: 1 };
  if (f >= cut(12) && f < cut(16)) return { tint: C.danger, amount: 0.75 };
  if (f >= cut(16)) return { tint: C.success, amount: 0.45 };
  return { tint: C.accent, amount: 0.4 };
};

export const OneDomainV2: React.FC = () => {
  const f = useCurrentFrame();
  const { tint, amount } = stage(f);
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Stage2D tint={tint} tintAmount={amount} />
      <MorphCard
        end={END_AT - 6}
        segments={[
          { id: "send", from: -20, h: 660, kicker: "YOUR SETUP TODAY", color: C.accent, content: <SendPanel /> },
          { id: "risk", from: cut(6), h: 700, kicker: "SEND QUEUE", color: C.warning, content: <RiskPanel /> },
          { id: "rep", from: cut(12), h: 760, kicker: "THE FALLOUT", color: C.danger, content: <ReputationPanel /> },
          { id: "domains", from: cut(16), h: 720, kicker: "ONE BECOMES THREE", color: C.success, content: <DomainsPanel /> },
          { id: "domains", from: cut(20), h: 720, kicker: "WARMED BEFORE SENDING", color: C.success, content: <DomainsPanel /> },
          { id: "auth", from: cut(24), h: 720, kicker: "AUTHENTICATION", color: C.success, content: <AuthPanel /> },
          { id: "limits", from: cut(29), h: 700, kicker: "DAILY LIMITS", color: C.success, content: <LimitsPanel /> },
          { id: "setup", from: cut(33), h: 620, kicker: "MAIL INFRA SETUP", color: C.brandBlueOnDark, content: <SetupPanel /> },
          { id: "result", from: cut(41), h: 600, kicker: "THE RESULT", color: C.success, content: <ResultPanel /> },
        ]}
      />
      {HEADS.map((h, i) => (
        <Headline key={`h${i}`} top={h.top} size={h.size} out={h.out} lines={h.lines} />
      ))}
      <MorphLogo hero={[1e6, 1e6]} hideAt={END_AT - 2} />
      <Grain />
      <Sequence from={END_AT - 8}>
        <EndCard origin={[80, 54]} headline={["Cold email,", "set up *right.*"]} proof={["Authorized Google Workspace reseller", "Warmed domains, set up for you", "Safe limits per inbox"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

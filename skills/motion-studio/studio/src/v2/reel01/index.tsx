import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Backdrop as Stage2D, Grain } from "../../kinetic/stage";
import { C } from "../../lib/brand";
import { Badge } from "../../lib/chip";
import { EndCard } from "../../lib/end-card";
import { Shot } from "../set";
import { Headline, type Head, chain } from "../type";
import { MorphLogo } from "../brand-logo";
import { HookShot, SetupShot, SpamShot } from "./shots-a";
import { BrandShot, BurnShot, GateShot, ScaleShot } from "./shots-b";
import { END_AT, S, t } from "./timing";

const BEATS: { from: number; tint: string; amount: number }[] = [
  { from: 0, tint: C.accent, amount: 0.4 },
  { from: S.spam[0], tint: C.danger, amount: 0.9 },
  { from: S.setup[0], tint: C.danger, amount: 0.3 },
  { from: t(23), tint: C.danger, amount: 0.9 },
  { from: S.brand[0], tint: C.brandBlueOnDark, amount: 1 },
  { from: S.burn[0], tint: C.accent, amount: 1 },
  { from: t(41), tint: C.success, amount: 0.7 },
  { from: S.scale[0], tint: C.success, amount: 0.9 },
];

const Glows: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {BEATS.map((b, i) => {
        const next = BEATS[i + 1]?.from ?? 1e9;
        const a = Math.min(1, Math.max(0, (f - (b.from - 8)) / 16));
        const z = 1 - Math.min(1, Math.max(0, (f - (next - 8)) / 16));
        const o = Math.min(a, z) * b.amount;
        if (o <= 0) return null;
        return <AbsoluteFill key={b.from} style={{ background: `radial-gradient(circle at 50% 46%, ${b.tint} 0%, transparent 55%)`, opacity: 0.16 + o * 0.3 }} />;
      })}
    </>
  );
};

const HookCheck: React.FC = () => {
  const f = useCurrentFrame();
  if (f < t(4) - 2 || f > S.hook[1] - 17) return null;
  return (
    <div style={{ position: "absolute", left: 790, top: 905, opacity: 1 - Math.min(1, Math.max(0, (f - (S.hook[1] - 24)) / 6)) }}>
      <Badge verdict="good" at={t(4)} size={120} />
    </div>
  );
};

const RAW: Head[] = [
  { top: 330, size: 130, out: t(6), lines: [[{ text: "Aapke", at: -30 }, { text: "cold", at: t(1) }], [{ text: "emails", at: t(2) }], [{ text: "bure", at: t(3) }, { text: "nahi", at: t(4), accent: "success" }, { text: "hain.", at: t(5) }]] },
  { top: 330, size: 112, out: S.spam[1], lines: [[{ text: "Bas", at: t(6) }, { text: "spam", at: t(7), accent: "danger" }], [{ text: "mein", at: t(8) }, { text: "ja", at: t(9) }, { text: "rahe", at: t(10) }, { text: "hain.", at: t(11) }]] },
  { top: 330, size: 118, out: t(16), lines: [[{ text: "Ek", at: t(12) }, { text: "domain.", at: t(13) }], [{ text: "No", at: t(14) }, { text: "warm-up.", at: t(15), accent: "danger" }]] },
  { top: 330, size: 100, out: S.setup[1], lines: [[{ text: "No", at: t(16), size: 118 }], [{ text: "SPF,", at: t(17) }, { text: "DKIM,", at: t(18) }, { text: "DMARC.", at: t(19) }]] },
  { top: 330, size: 112, out: t(25) + 16, lines: [[{ text: "Inbox", at: t(20) }, { text: "providers", at: t(21) }], [{ text: "sab", at: t(22) }, { text: "notice", at: t(23), accent: "danger" }], [{ text: "karte", at: t(24) }, { text: "hain.", at: t(25) }]] },
  { top: 330, size: 100, out: t(34), lines: [[{ text: "Mail Infra", at: t(26), accent: "brand" }, { text: "deta", at: t(28) }, { text: "hai", at: t(29) }], [{ text: "warmed", at: t(30), accent: "success" }, { text: "domains", at: t(31) }], [{ text: "aur", at: t(32) }, { text: "inboxes,", at: t(33) }]] },
  { top: 330, size: 110, out: S.brand[1], lines: [[{ text: "aapke", at: t(34) }, { text: "liye", at: t(35) }], [{ text: "set up.", at: t(36), accent: "success" }]] },
  { top: 320, size: 128, out: S.burn[1], lines: [[{ text: "Domains", at: t(38) }, { text: "burn", at: t(39), accent: "danger" }], [{ text: "karna", at: t(40) }, { text: "band", at: t(41), accent: "success" }, { text: "karo.", at: t(42) }]] },
  { top: 320, size: 150, out: END_AT + 2, lines: [[{ text: "Safely", at: t(43), accent: "success" }], [{ text: "scale", at: t(44) }, { text: "karo.", at: t(45) }]] },
];


const HEADS = chain(RAW);

export const SpamFolderV2: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.navyBottom }}>
      <Stage2D tint={C.accent} tintAmount={-0.6} />
      <Glows />
      <Shot first from={S.hook[0]} to={S.hook[1]}><HookShot /></Shot>
      <Shot from={S.spam[0]} to={S.spam[1]}><SpamShot /></Shot>
      <Shot from={S.setup[0]} to={S.setup[1]}><SetupShot /></Shot>
      <Shot from={S.gate[0]} to={S.gate[1]}><GateShot /></Shot>
      <Shot from={S.brand[0]} to={S.brand[1]}><BrandShot /></Shot>
      <Shot from={S.burn[0]} to={S.burn[1]}><BurnShot /></Shot>
      <Shot last from={S.scale[0]} to={S.scale[1]}><ScaleShot /></Shot>

      <HookCheck />
      {HEADS.map((h, i) => (
        <Headline key={`h${i}`} top={h.top} size={h.size} out={h.out} lines={h.lines} />
      ))}

      <MorphLogo hero={[1e6, 1e6]} hideAt={END_AT - 2} />
      <Grain />
      <Sequence from={END_AT - 8}>
        <EndCard origin={[50, 64]} secondary="Link bio mein hai" headline={["Safe domains.", "Scalable *sending.*"]} proof={["Warmed inboxes and domains", "SPF, DKIM and DMARC set", "Safe limits per inbox"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

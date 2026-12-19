import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../../lib/brand";
import { Grain } from "../../kinetic/stage";
import { clamp, inOut, lin } from "../craft";
import { track } from "../kits/replica";
import { ACCENT, BAD, Backdrop, Camera, Card, Eyebrow, GOOD, Headline, Icon, INK, LINE, Leave, MailRow, MUTED, Progress, Rise, StepCard, Swap, Tag } from "../kits/launch";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_FIX, S_PAY, S_PROBLEM, S_SWAP, t } from "./timing";

const Hook: React.FC<{ f: number }> = ({ f }) => (
  <Leave f={f} at={S_PROBLEM - 8}>
    <Camera f={f} from={0} to={S_PROBLEM} zoom={[1.08, 1]}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 120 }}>
        <Eyebrow f={f} at={t(0) - 4} text="INTRODUCING" />
        <Headline
          f={f}
          size={124}
          lines={[
            [{ text: "Cold", at: t(1) }, { text: "email", at: t(2) }],
            [{ text: "that", at: t(3) }, { text: "actually", at: t(4) }],
            [{ text: "lands.", at: t(5), hl: true }],
          ]}
        />
      </AbsoluteFill>
    </Camera>
  </Leave>
);

const Envelopes: React.FC<{ f: number; from: number; to: number; burnAt: number }> = ({ f, from, to, burnAt }) => {
  const n = Math.floor(clamp((f - from) / (to - from)) * 12 + 0.001);
  const burn = inOut(lin(f, burnAt, burnAt + 14));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22, marginTop: 40 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const at = from + (i / 12) * (to - from);
        const p = clamp((f - at) / 8);
        return (
          <div key={i} style={{ height: 118, borderRadius: 26, background: i < n ? (burn > 0 ? `color-mix(in srgb, ${BAD} ${burn * 100}%, #EEF3FA)` : "#EEF3FA") : "transparent", display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
            <Icon name="mail" size={56} color={burn > 0.5 ? "#FFFFFF" : ACCENT} />
          </div>
        );
      })}
    </div>
  );
};

const Problem: React.FC<{ f: number }> = ({ f }) => {
  const health = 1 - 0.82 * inOut(lin(f, t(13), t(16) + 6));
  const red = inOut(lin(f, t(15), t(15) + 12));
  return (
    <Leave f={f} at={S_FIX - 8}>
      <Camera f={f} from={S_PROBLEM} to={S_FIX} zoom={[1, 1.04]}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
          <Headline
            f={f}
            size={116}
            hlColor={BAD}
            lines={[[{ text: "Everything,", at: t(9) }], [{ text: "one", at: t(11) }, { text: "domain.", at: t(12), hl: true }]]}
          />
        </div>
        <div style={{ position: "absolute", left: 130, top: 700 }}>
          <Rise f={f} at={t(8) - 6} y={70} scale={0.96} dur={26}>
            <Card style={{ width: 820, padding: "46px 48px 52px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <Icon name="globe" size={60} color={INK} />
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: INK }}>One domain</div>
                </div>
                <Tag f={f} swapAt={t(16)} from="HEALTHY" to="BURNED" fromColor={GOOD} toColor={BAD} width={260} />
              </div>
              <Envelopes f={f} from={t(8)} to={t(10) + 30} burnAt={t(16)} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: MUTED, marginTop: 40 }}>Reputation</div>
              <div style={{ position: "relative", height: 34, borderRadius: 17, background: LINE, marginTop: 18, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${health * 100}%`, borderRadius: 13, background: GOOD }} />
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${health * 100}%`, borderRadius: 13, background: BAD, clipPath: `inset(0 ${100 - 100 * red}% 0 0)` }} />
              </div>
            </Card>
          </Rise>
        </div>
      </Camera>
    </Leave>
  );
};

const STEPS = [
  { word: 24, icon: "globe", title: "Separate domains", line: "Spread the sending" },
  { word: 26, icon: "thermo", title: "Warm-up", line: "Inboxes earn trust" },
  { word: 27, icon: "shield", title: "Safe limits", line: "No domain overloaded" },
] as const;

const Fix: React.FC<{ f: number }> = ({ f }) => {
  const enters = STEPS.map((s) => t(s.word) - 4);
  const lits = enters.map((e) => e + 12);
  const line = track(lits.map((l, i): [number, number] => [l, i / 2]));
  const reach = track(enters.map((e, i): [number, number] => [e + 8, i / 2]));
  return (
    <Leave f={f} at={S_SWAP - 8}>
      <Camera f={f} from={S_FIX} to={S_SWAP} zoom={[1.03, 1]}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
          <Headline
            f={f}
            size={116}
            lines={[[{ text: "Mail", at: t(17) }, { text: "Infra", at: t(18), hl: true }], [{ text: "sets", at: t(19) }, { text: "it", at: t(20) }, { text: "up.", at: t(21) }]]}
          />
        </div>
        <div style={{ position: "absolute", left: 92, top: 815 }}>
          <Progress f={f} value={line(f)} reach={reach(f)} at={lits[0] ?? 0} height={468} />
        </div>
        <div style={{ position: "absolute", left: 150, top: 720, display: "flex", flexDirection: "column", gap: 44 }}>
          {STEPS.map((s, i) => (
            <StepCard key={s.title} f={f} at={enters[i] ?? 0} litAt={lits[i] ?? 0} icon={s.icon} title={s.title} line={s.line} />
          ))}
        </div>
      </Camera>
    </Leave>
  );
};

const ROWS = ["Intro email", "Follow-up", "Case study"];

const SwapScene: React.FC<{ f: number }> = ({ f }) => (
  <Leave f={f} at={S_PAY - 8}>
    <Camera f={f} from={S_SWAP} to={S_PAY} zoom={[1, 1.04]}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
        <Eyebrow f={f} at={t(29) - 4} text="FROM" />
        <div style={{ marginTop: 20 }}>
          <Rise f={f} at={t(31) - 2} y={30}>
            <Swap f={f} at={t(33)} from="spam folder" to="the inbox." size={124} strikeAt={t(32)} />
          </Rise>
        </div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 720 }}>
        <Rise f={f} at={t(30)} y={70} scale={0.96} dur={26}>
          <Card style={{ width: 880, padding: "26px 40px 34px" }}>
            {ROWS.map((r, i) => (
              <MailRow key={r} f={f} at={t(30) + 6 + i * 5} title={r} tag={<Swag f={f} i={i} />} />
            ))}
          </Card>
        </Rise>
      </div>
    </Camera>
  </Leave>
);

const Swag: React.FC<{ f: number; i: number }> = ({ f, i }) => <Tag f={f} swapAt={t(35) + i * 5} from="SPAM" to="INBOX" width={210} />;

const Payoff: React.FC<{ f: number }> = ({ f }) => (
  <Camera f={f} from={S_PAY} to={END_AT + 10} zoom={[1.06, 1]}>
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 100 }}>
      <Headline
        f={f}
        size={124}
        lines={[[{ text: "Cold", at: t(36) }, { text: "email,", at: t(37) }], [{ text: "set", at: t(38) }, { text: "up", at: t(39) }], [{ text: "right.", at: t(40), hl: true }]]}
      />
    </AbsoluteFill>
  </Camera>
);

export const LaunchFilm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop f={f} />
      {f < S_PROBLEM + 6 ? <Hook f={f} /> : null}
      {f >= S_PROBLEM - 2 && f < S_FIX + 6 ? <Problem f={f} /> : null}
      {f >= S_FIX - 2 && f < S_SWAP + 6 ? <Fix f={f} /> : null}
      {f >= S_SWAP - 2 && f < S_PAY + 6 ? <SwapScene f={f} /> : null}
      {f >= S_PAY - 2 ? <Payoff f={f} /> : null}
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email that", "*lands.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

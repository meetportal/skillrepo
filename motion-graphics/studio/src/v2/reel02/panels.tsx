import { interpolateColors, useCurrentFrame } from "remotion";
import { CheckRow, Gauge, LimitRow, LineChart, ProgressRow, ReplyList, RiskBar, SplitDomains, Stack, Tile } from "../../cards/widgets";
import { C, SANS } from "../../lib/brand";
import { DrawIcon } from "../../lib/icons";
import { Badge } from "../../lib/chip";
import { EMPH, win } from "../track";
import { t } from "./timing";

const Bars: React.FC<{ at: number; count: number; every: number }> = ({ at, count, every }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 200, padding: "0 6px" }}>
      {Array.from({ length: count }, (_, i) => {
        const p = win(f, at + i * every, at + i * every + 14, EMPH);
        const h = (0.25 + 0.75 * ((i + 1) / count)) * 196 * p;
        const heat = i / (count - 1);
        const color = interpolateColors(heat, [0, 0.6, 1], [C.accent, C.warning, C.danger]);
        return <div key={i} style={{ flex: 1, height: h, borderRadius: 12, background: `linear-gradient(180deg, ${color} 0%, ${C.navyTile} 130%)`, boxShadow: `0 0 10px rgba(240,156,72,${0.15 + 0.15 * heat})` }} />;
      })}
    </div>
  );
};

export const SendPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.text, opacity: 0.85 }}>Outgoing sends</div>
    <Bars at={t(0) - 26} count={7} every={6} />
    <Tile at={t(4) - 4} icon="globe" text="yourbrand.com" sub="One domain, every send" tone={C.accent} />
  </div>
);

export const RiskPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
    <Stack at={t(7) - 4} every={8} count={4} />
    <RiskBar at={t(6)} fullAt={t(10) + 4} title="Domain risk" low="Low" high="High" />
  </div>
);

export const ReputationPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "stretch" }}>
    <div style={{ zoom: 0.72, alignSelf: "center" }}>
      <Gauge at={t(12) - 6} dropAt={t(13)} good="Healthy" bad="Burned" />
    </div>
    <ReplyList at={t(14) - 8} vanishAt={t(13) + 10} names={["Lead from demo", "Follow-up thread"]} />
  </div>
);

export const DomainsPanel: React.FC = () => {
  const f = useCurrentFrame();
  const single = 1 - win(f, t(18) - 6, t(18) + 2, EMPH);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ position: "relative", height: 190 }}>
        <div style={{ position: "absolute", inset: 0, opacity: single, transform: `scale(${0.9 + 0.1 * single})` }}>
          <Tile at={t(16) - 6} icon="globe" text="yourbrand.com" sub="Carrying every send" tone={C.warning} />
        </div>
        {f >= t(18) - 4 ? (
          <div style={{ position: "absolute", inset: 0 }}>
            <SplitDomains at={t(18) - 4} names={["brand.co", "brand.io", "brand.net"]} />
          </div>
        ) : null}
      </div>
      <ProgressRow at={t(22) - 6} text="Inbox one" icon="inbox" fillFrom={t(22) - 2} fillTo={t(23) + 14} done="Warmed" />
      <ProgressRow at={t(22) - 3} text="Inbox two" icon="inbox" fillFrom={t(22) + 1} fillTo={t(23) + 16} done="Warmed" />
    </div>
  );
};

export const AuthPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
    <CheckRow at={t(24) - 8} okAt={t(24) + 3} text="SPF" sub="Who can send for you" />
    <CheckRow at={t(24) - 5} okAt={t(24) + 10} text="DKIM" sub="Every email signed" />
    <CheckRow at={t(24) - 2} okAt={t(24) + 17} text="DMARC" sub="Policy in place" />
  </div>
);

export const LimitsPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.text, opacity: 0.85 }}>Each inbox under its safe line</div>
    <LimitRow at={t(29) - 6} text="Inbox one" level={0.6} />
    <LimitRow at={t(29) - 3} text="Inbox two" level={0.66} />
    <LimitRow at={t(29)} text="Inbox three" level={0.55} />
    <LimitRow at={t(29) + 3} text="Inbox four" level={0.63} />
  </div>
);

export const ResultPanel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <DrawIcon name="trendUp" at={t(41)} size={64} color={C.success} stroke={2.4} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, color: C.text, opacity: win(f, t(41), t(41) + 10, EMPH) }}>Sending that scales</div>
      </div>
      <LineChart at={t(41) + 2} drawTo={t(44) + 10} width={724} />
    </div>
  );
};

export const SetupPanel: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
    {[
      { icon: "globe" as const, text: "Warmed domains", at: t(33) },
      { icon: "shield" as const, text: "SPF, DKIM, DMARC", at: t(33) + 4 },
      { icon: "lock" as const, text: "Safe inbox limits", at: t(33) + 8 },
    ].map((r, i) => (
      <Tile key={r.text} at={r.at - 6} icon={r.icon} text={r.text} tone={C.brandBlueOnDark}>
        <Badge verdict="good" at={t(36) + i * 5} size={64} />
      </Tile>
    ))}
  </div>
);

import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { BigStamp, BLUE, Candle, CandleChart, Donut, DOWN, Flash, Header, LineRow, lineSeries, NewsBar, Panel, risingCandles, Shake, Tape, termCam, Terminal, UP } from "../kits/stock-ticker";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BAD, S_BRAND, S_SPREAD, S_STEADY, t } from "./timing";

const DOMAINS = ["GETACME", "ACMEHQ", "TRYACME", "ACMEMAIL", "ACMEIO"];
const CHART_Y = 486;
const CHART_H = 852;

export const StockTicker: React.FC = () => {
  const f = useCurrentFrame();
  const crashAt = t(19);
  const rise = risingCandles("one", 20, 0.2, 0.8, 10, 12, 8);
  const candles: Candle[] = [
    ...rise,
    { at: t(15), o: 0.8, c: 0.76, h: 0.84, l: 0.72, v: 0.95 },
    { at: t(17), o: 0.76, c: 0.78, h: 0.8, l: 0.7, v: 1 },
    { at: crashAt, o: 0.78, c: 0.05, h: 0.8, l: 0.03, v: 0.98, dur: 14, wide: 1.9 },
    { at: crashAt + 20, o: 0.05, c: 0.04, h: 0.08, l: 0.02, v: 0.2 },
    { at: t(20), o: 0.04, c: 0.03, h: 0.06, l: 0.02, v: 0.12 },
    { at: t(20) + 18, o: 0.03, c: 0.03, h: 0.05, l: 0.02, v: 0.08 },
  ];
  const fade = inOut(lin(f, S_SPREAD, S_SPREAD + 16));
  const alarm = inOut(lin(f, crashAt, crashAt + 8)) * (1 - lin(f, S_SPREAD, S_SPREAD + 20));
  const calm = inOut(lin(f, S_STEADY, S_STEADY + 30));
  const rowH = (CHART_H - 80) / DOMAINS.length;
  const cam = termCam(f, [
    { at: 0, s: 1 },
    { at: S_BAD, s: 1.05, y: 950 },
    { at: S_SPREAD, s: 1 },
    { at: S_STEADY, s: 1.04, y: 950 },
    { at: S_BRAND, s: 1 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#070B12", overflow: "hidden" }}>
      <Terminal f={f} alarm={alarm} calm={calm} />
      <Shake f={f} at={crashAt} amount={18} len={14}>
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
          <Header
            f={f}
            donut={<Donut f={f} parts={[{ at: -14, n: 1, color: BLUE }, { at: crashAt, n: 1, color: DOWN }, { at: t(24), n: DOMAINS.length, color: UP }]} />}
            items={[
              { at: 0, title: "ONEDOMAIN", sub: "All your sending", pill: "▲ RISING", tone: "up" },
              { at: t(8), title: "ONEDOMAIN", sub: "Your whole position", pill: "ALL IN", tone: "flat" },
              { at: crashAt, title: "ONEDOMAIN", sub: "One bad day", pill: "▼ CRASH", tone: "down" },
              { at: t(20), title: "ONEDOMAIN", sub: "Flagged by inboxes", pill: "SPAM", tone: "down" },
              { at: t(21), title: "PORTFOLIO", sub: "Spread across domains", pill: "SPREAD", tone: "flat" },
              { at: t(31), title: "PORTFOLIO", sub: "Steady growth", pill: "▲ STEADY", tone: "up" },
              { at: t(37), title: "MAIL INFRA", sub: "Managed by Mail Infra", pill: "▲ INBOX", tone: "up", brand: true },
            ]}
          />
          <Panel y={CHART_Y} h={CHART_H} label={f < S_SPREAD + 8 ? "ONEDOMAIN  ·  LIVE" : "PORTFOLIO  ·  LIVE"} glow={alarm > 0.5 ? "rgba(242,71,92,0.3)" : calm > 0.5 ? "rgba(48,200,152,0.18)" : undefined}>
            {fade < 1 ? <CandleChart f={f} candles={candles} w={940} h={CHART_H} symbol="ONEDOMAIN" fade={fade} /> : null}
            <svg width={940} height={CHART_H} style={{ position: "absolute", left: 0, top: 0 }}>
              {DOMAINS.map((name, i) => (
                <LineRow key={name} f={f} at={S_SPREAD + 8 + i * 6} y={70 + i * rowH} h={rowH} name={name} series={lineSeries(name, 40)} drawFrom={t(24) + i * 4} drawTo={t(33) + i * 4} warmAt={t(26) + i * 3} limitAt={t(28) + i * 3} />
              ))}
            </svg>
          </Panel>
          <BigStamp f={f} at={t(20)} text="SPAM" x={540} y={CHART_Y + 380} outAt={S_SPREAD} />
          <Tape
            f={f}
            y={CHART_Y + CHART_H + 24}
            sets={[
              { at: 0, items: [{ text: "ONEDOMAIN ▲", tone: "up" }, { text: "COLD EMAIL ▲", tone: "up" }, { text: "REPLIES ▲", tone: "up" }, { text: "OUTREACH ▲", tone: "up" }] },
              { at: crashAt, items: [{ text: "ONEDOMAIN ▼", tone: "down" }, { text: "SPAM ▼", tone: "down" }, { text: "BOUNCES ▼", tone: "down" }, { text: "REPLIES ▼", tone: "down" }] },
              { at: t(24), items: DOMAINS.map((d) => ({ text: `${d} ▲`, tone: "up" as const })) },
              { at: t(33), items: [{ text: "INBOX ▲", tone: "up" }, { text: "REPLIES ▲", tone: "up" }, { text: "INBOX ▲", tone: "up" }, { text: "MAIL INFRA ▲", tone: "brand" }] },
            ]}
          />
          <NewsBar
            f={f}
            items={[
              { at: -10, text: "All on one domain" },
              { at: t(8), text: "All in on one stock" },
              { at: t(14), text: "One bad day" },
              { at: crashAt, text: "It crashes", tone: "down" },
              { at: t(20), text: "Marked as spam", tone: "down" },
              { at: t(21), text: "Spread it out" },
              { at: t(24), text: "Separate domains", tone: "up" },
              { at: t(26), text: "Warmed up first", tone: "up" },
              { at: t(28), text: "Inside safe limits", tone: "up" },
              { at: t(31), text: "Steady growth", tone: "up" },
              { at: t(33), text: "Straight to the inbox", tone: "up" },
              { at: t(37), text: "Mail Infra", tone: "brand" },
            ]}
          />
        </AbsoluteFill>
      </Shake>
      <Flash f={f} at={crashAt} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Spread it out.", "Straight to the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

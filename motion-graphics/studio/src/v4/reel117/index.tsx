import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/117-english-stock-ticker/words.json";
import {
  candleGrid,
  CurvedMonitor,
  DESK,
  DeskFront,
  DeskRoom,
  HaltBanner,
  HeroBanner,
  LedTape,
  mix,
  MiniLine,
  MONO,
  OrderTicket,
  PortfolioRow,
  Preload,
  PriceChart,
  ReplyCard,
  Shake,
  SubChart,
  TermCaption,
  TickerHeader,
  TopBar,
  type TapeItem,
} from "../kits/trading-desk-pro";
import { EASE, FONT, Grain, keys, snap, tween, Vignette } from "../kits/premium";
import { BLAST, BRAND, CRASH, CTA, DOWN, DURATION, GOOD, QUIET, RIDE, SPREAD, TICKET, VO_AT } from "./timing";

const OPEN = 93.6;
const FLOOR = OPEN * 0.62;
const UP_TICK = "+0.4%";
const MINUS = "\u2212";
const HALT_AT = CRASH.that + 17;
const PERIOD = 9;
const CRASH_S = 333;

const PANEL_X = 130;
const PANEL_W = 820;
const CHART = { x: PANEL_X, y: 456, w: PANEL_W, h: 580, leadX: 520, pxf: 2.4 };
const SUB_Y = 1170;
const ROW_Y = 395;
const ROW_H = 240;

const TICKS = [GOOD.good + 2, GOOD.mail + 20, GOOD.little + 1];

const baseKeys: [number, number][] = [
  [-700, 88.6],
  [0, 92.2],
  [TICKS[0]! - 4, 92.75],
  [TICKS[0]!, 92.8],
  [TICKS[0]! + 8, 93.17],
  [TICKS[1]! - 2, 93.2],
  [TICKS[1]! + 8, 93.57],
  [TICKS[2]! - 2, 93.6],
  [TICKS[2]! + 8, 93.97],
  [BLAST.cold, 94.0],
  [BLAST.blast + 6, 93.55],
  [CRASH_S, OPEN],
];

const noiseAmp = (t: number) => keys(t, [
  [-700, 0.24],
  [TICKS[0]! - 20, 0.24],
  [TICKS[0]!, 0.1],
  [BLAST.one, 0.12],
  [BLAST.blast, 0.2],
  [CRASH_S - 14, 0.2],
  [CRASH_S, 0],
]);

const price = (t: number) => {
  if (t >= CRASH_S) {
    const k = EASE.in(Math.min(1, (t - CRASH_S) / 9));
    const bounce = t > CRASH_S + 9 ? Math.sin(((t - CRASH_S - 9) / 9) * Math.PI) * 0.9 * Math.max(0, 1 - (t - CRASH_S - 9) / 9) : 0;
    return OPEN + (FLOOR - OPEN) * k + bounce;
  }
  const n = 0.5 * Math.sin(t / 5.2 + 0.7) + 0.32 * Math.sin(t / 3.1 + 2.1) + 0.18 * Math.sin(t / 11.7);
  return keys(t, baseKeys) + noiseAmp(t) * n;
};

const vol = (t: number) => {
  const r = 0.16 + 0.22 * random(`v${t}`);
  if (t >= CRASH_S) return 1;
  if (t >= BLAST.one) return Math.min(0.95, r + 0.3 + ((t - BLAST.one) / (CRASH_S - BLAST.one)) * 0.45);
  return r;
};

const CANDLES = candleGrid(CRASH_S - 73 * PERIOD, HALT_AT, PERIOD, [{ s: CRASH_S, e: HALT_AT, wide: 4 }], vol);

const chartRange = (f: number, tc: number) => {
  const window = CHART.leadX / CHART.pxf;
  const autoLo = keys(tc - window, baseKeys) - 0.7;
  const autoHi = keys(Math.min(tc, CRASH_S), baseKeys) + 1.0;
  const k = tween(f, CRASH.that + 4, CRASH.that + 24, EASE.inOut);
  return { lo: mix(autoLo, 50, k), hi: mix(autoHi, 104, k) };
};

const subValues = (f: number, i: number, plungeAt: number, downAt: number) => {
  const vals: number[] = [];
  for (let k = 0; k <= 40; k++) {
    const t = f - 160 + k * 4;
    let v = 0.62 + 0.05 * Math.sin(t / 13 + i * 2) + 0.025 * Math.sin(t / 5 + i) + 0.0004 * (t - 300);
    if (t > RIDE.fall) v -= 0.0022 * (t - RIDE.fall);
    if (t > plungeAt) v -= 0.42 * EASE.inOut(Math.min(1, (t - plungeAt) / Math.max(8, downAt - plungeAt)));
    vals.push(Math.max(0.04, Math.min(0.96, v)));
  }
  return vals;
};

const ROW_T0 = SPREAD.cut - 170;
const ROW_SPAN = 620;
const QUIET_FROM = QUIET.some - 6;
const QUIET_TO = QUIET.reply - 4;

const rowValue = (i: number) => (t: number) => {
  const s = SPREAD.warm + i * 8;
  const eff = Math.max(0, t - s) - Math.max(0, Math.min(t, QUIET_TO) - Math.max(QUIET_FROM, s));
  let v = 0.1 + i * 0.03 + eff * (0.0029 - i * 0.0002);
  v += 0.006 * Math.sin(t / 7 + i * 3) * (t > s ? 0.6 : 1);
  if (i === 0) v += 0.07 * EASE.out(Math.min(1, Math.max(0, (t - QUIET.reply) / 10)));
  if (i === 1) v += 0.07 * EASE.out(Math.min(1, Math.max(0, (t - QUIET.another) / 10)));
  return Math.max(0.05, Math.min(0.95, v));
};

const mainValue = (t: number) => 0.18 + Math.max(0, t - SPREAD.cut) * 0.0006 + 0.008 * Math.sin(t / 9);

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const TAPE: { at: number; items: TapeItem[] }[] = [
  { at: -999, items: [{ text: `WLLW \u25B2 ${UP_TICK}`, tone: "up" }, { text: "INBOX \u25B2", tone: "up" }, { text: "REPLIES \u25B2", tone: "up" }, { text: "willowrig.co \u25B2", tone: "up" }] },
  { at: BLAST.cold, items: [{ text: "COLD BLAST", tone: "flat" }, { text: "VOLUME \u25B2\u25B2\u25B2", tone: "flat" }, { text: "WLLW \u25B2", tone: "up" }, { text: "SENDING ALL", tone: "flat" }] },
  { at: CRASH.that, items: [{ text: `WLLW \u25BC ${MINUS}38%`, tone: "down" }, { text: "TRADING HALTED", tone: "down" }, { text: "willowrig.co \u25BC", tone: "down" }, { text: "REPUTATION \u25BC", tone: "down" }] },
  { at: DOWN.invoices, items: [{ text: "INVOICES \u25BC", tone: "down" }, { text: "HIRING \u25BC", tone: "down" }, { text: "SUPPORT \u25BC", tone: "down" }, { text: "WLLW HALTED", tone: "down" }] },
  { at: SPREAD.cut, items: [{ text: "trywillowrig.com \u25B2", tone: "up" }, { text: "getwillowrig.io \u25B2", tone: "up" }, { text: "willowrig.email \u25B2", tone: "up" }, { text: "WARMING", tone: "flat" }] },
  { at: QUIET.reply, items: [{ text: "REPLY \u25B2 trywillowrig.com", tone: "up" }, { text: "REPLY \u25B2 getwillowrig.io", tone: "up" }, { text: "INBOX \u25B2", tone: "up" }] },
  { at: CTA.start, items: [{ text: "START FREE \u25B2", tone: "up" }, { text: "MAILINFRA.CO", tone: "brand" }, { text: "PAY ONCE IT WORKS \u25B2", tone: "up" }] },
];

const camera = (f: number) => {
  const s = keys(f, [
    [0, 1.12],
    [BLAST.one, 1.12],
    [CRASH.that - 2, 1.14],
    [CRASH.halt + 4, 1.1],
    [RIDE.and + 6, 1.1],
    [RIDE.name - 4, 1.1],
    [TICKET.so - 34, 1.1],
    [TICKET.so + 12, 1.1],
    [SPREAD.cut - 1, 1.1],
    [SPREAD.cut, 1.08],
    [SPREAD.slow, 1.08],
    [SPREAD.slow + 60, 1.0],
    [QUIET.some + 20, 1.0],
    [QUIET.reply - 4, 1.08],
    [CTA.start, 1.08],
    [DURATION, 1.12],
  ]);
  const cy = keys(f, [
    [0, 880],
    [BLAST.one, 880],
    [CRASH.that - 2, 872],
    [CRASH.halt + 4, 900],
    [RIDE.and + 6, 900],
    [RIDE.name - 4, 1340],
    [TICKET.so - 34, 1340],
    [TICKET.so + 12, 900],
    [SPREAD.cut - 1, 900],
    [SPREAD.cut, 906],
    [SPREAD.slow, 906],
    [SPREAD.slow + 60, 960],
    [QUIET.some + 20, 960],
    [QUIET.reply - 4, 906],
    [CTA.start, 906],
    [DURATION, 890],
  ]);
  const cx = 540 + Math.sin(f / 70) * 3;
  return { s, cx, cy };
};

export const Reputation: React.FC = () => {
  const f = useCurrentFrame();
  const tc = Math.min(f, HALT_AT);
  const crashed = f >= CRASH_S;
  const portfolio = f >= SPREAD.cut;
  const cam = camera(f);
  const shake = Shake(f, CRASH.that, 14, 14);
  const alarm = portfolio ? 0 : tween(f, CRASH.that, CRASH.that + 8) * (0.8 + 0.2 * Math.cos((f - CRASH.that) / 10));
  const spill = portfolio ? DESK.up : crashed ? DESK.down : DESK.up;
  const tone = crashed ? DESK.down : DESK.up;
  const { lo, hi } = chartRange(f, tc);
  const range = hi - lo;
  const step = range < 6 ? 0.5 : range < 14 ? 2 : range < 30 ? 5 : 10;
  const shown = price(Math.floor(tc / 3) * 3);
  const pct = Math.round(((price(tc) - OPEN) / OPEN) * 100);
  const change = crashed ? `\u25BC ${MINUS}${Math.abs(pct)}%` : `\u25B2 ${UP_TICK}`;
  const roomCam = `translate(540px, 960px) scale(${1 + (cam.s - 1) * 0.6}) translate(${-540 + shake.x * 0.3}px, ${-(960 + (cam.cy - 960) * 0.75)}px)`;
  const worldCam = `translate(540px, 960px) scale(${cam.s}) translate(${-cam.cx + shake.x}px, ${-cam.cy + shake.y}px)`;
  const tabs = portfolio ? ["PORTFOLIO", "WATCHLIST", "NEWS", "ORDERS"] : ["WLLW", "WATCHLIST", "NEWS", "ORDERS"];
  const activeTab = !portfolio && f >= TICKET.so ? 3 : 0;
  const branded = f >= BRAND.mailinfra;
  return (
    <AbsoluteFill style={{ background: "#06070A", overflow: "hidden" }}>
      <Preload srcs={[0, 1, 2, 3, 4, 5].map((i) => `r6/grain-${i}.png`)} />
      <AbsoluteFill style={{ transform: roomCam, transformOrigin: "0 0" }}>
        <DeskRoom f={f} spill={spill} alarm={alarm} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: worldCam, transformOrigin: "0 0" }}>
        <CurvedMonitor glow={spill} alarm={alarm}>
          <TopBar f={f} x={PANEL_X} w={PANEL_W} tabs={tabs} active={activeTab} live={portfolio ? DESK.up : tone} />
          {!portfolio ? (
            <>
              <TickerHeader f={f} x={PANEL_X} w={PANEL_W} symbol="WLLW" name="willowrig.co" label="REPUTATION" price={shown.toFixed(2)} change={change} tone={tone} flashAt={[...TICKS, CRASH.that]} />
              <PriceChart
                f={f}
                tc={tc}
                x={CHART.x}
                y={CHART.y}
                w={CHART.w}
                h={CHART.h}
                price={price}
                candles={CANDLES}
                lo={lo}
                hi={hi}
                step={step}
                decimals={step < 1 ? 1 : 0}
                leadX={CHART.leadX}
                pxf={CHART.pxf}
                tone={tone}
                halted={f >= HALT_AT}
                flags={[{ t: BLAST.cold, at: BLAST.cold, text: "COLD BLAST", color: crashed ? DESK.down : DESK.amber }]}
                pops={TICKS.map((at) => ({ at: at + 4, t: at + 8, text: UP_TICK }))}
              />
              <HaltBanner f={f} at={CRASH.halt} x={148} y={596} w={440} size={104} title="HALTED" sub="TRADING PAUSED" />
              {[
                { label: "INVOICES", hot: DOWN.invoices, down: DOWN.invoicesDown },
                { label: "HIRING", hot: DOWN.hiring, down: DOWN.hiringDown },
                { label: "SUPPORT", hot: DOWN.support, down: DOWN.supportDown },
              ].map((s, i) => (
                <SubChart key={s.label} f={f} x={PANEL_X + i * 279} y={SUB_Y} w={262} h={360} label={s.label} values={subValues(f, i, s.hot, s.down)} hotAt={s.hot} downAt={s.down} />
              ))}
              <OrderTicket
                f={f}
                at={TICKET.so}
                outAt={SPREAD.cut}
                x={150}
                y={468}
                w={780}
                title="ORDER TICKET"
                rows={[
                  { at: TICKET.so + 3, k: "ORDER", v: "BET IT ALL" },
                  { at: TICKET.company, k: "ACCOUNT", v: "willowrig.co" },
                  { at: TICKET.cold - 8, k: "STRATEGY", v: "COLD EMAIL" },
                ]}
                button="PLACE ORDER"
                rejectAt={TICKET.cold + 4}
                reject="DON'T BET IT"
              />
            </>
          ) : (
            <>
              <div style={{ position: "absolute", left: PANEL_X, top: 286, width: PANEL_W, height: 110, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 84, letterSpacing: "-0.04em", color: DESK.text }}>Portfolio</span>
                {branded ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: tween(f, BRAND.mailinfra, BRAND.mailinfra + 10), transform: `translateY(${(1 - tween(f, BRAND.mailinfra, BRAND.mailinfra + 12)) * 20}px)` }}>
                    <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 250 }} />
                    <span style={{ padding: "6px 16px", borderRadius: 12, background: DESK.up, color: DESK.ink, fontFamily: MONO, fontWeight: 800, fontSize: 34 }}>MANAGED</span>
                  </div>
                ) : (
                  <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 38, letterSpacing: "0.08em", color: DESK.amber }}>SENDING DOMAINS</span>
                )}
              </div>
              {DOMAINS.map((d, i) => (
                <PortfolioRow
                  key={d}
                  f={f}
                  x={PANEL_X}
                  y={ROW_Y + i * (ROW_H + 10)}
                  w={PANEL_W}
                  h={ROW_H}
                  name={d}
                  value={rowValue(i)}
                  t0={ROW_T0}
                  span={ROW_SPAN}
                  tc={f}
                  enterAt={SPREAD.cut + i * 3 - 6}
                  tags={[
                    { at: SPREAD.cut, text: "WARMING", color: DESK.amber },
                    { at: BRAND.manages + 20 + i * 6, text: "HEALTHY", color: DESK.up },
                  ]}
                  quiet={{ from: QUIET_FROM, to: QUIET_TO, at: QUIET.quiet - 10 }}
                  markers={i === 0 ? [{ at: QUIET.reply, t: QUIET.reply, text: "REPLY" }] : i === 1 ? [{ at: QUIET.another, t: QUIET.another, text: "REPLY" }] : []}
                />
              ))}
              <PortfolioRow
                f={f}
                x={PANEL_X}
                y={1262}
                w={PANEL_W}
                h={210}
                name="willowrig.co"
                value={mainValue}
                t0={ROW_T0}
                span={ROW_SPAN}
                tc={f}
                tags={[{ at: SPREAD.cut, text: "NO COLD EMAIL", color: DESK.brand }]}
              />
              <div style={{ position: "absolute", left: PANEL_X, top: 1490, width: PANEL_W, display: "flex", gap: 16 }}>
                {["INVOICES", "HIRING", "SUPPORT"].map((l) => (
                  <div key={l} style={{ flex: 1, height: 88, borderRadius: 18, background: "rgba(46,229,138,0.1)", boxShadow: "inset 0 0 0 2px rgba(46,229,138,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: FONT.display, fontWeight: 700, fontSize: 40, color: DESK.up }}>
                    <svg width={28} height={24} viewBox="0 0 50 44">
                      <path d="M4 40 H46 L25 4 Z" fill={DESK.up} />
                    </svg>
                    {l}
                  </div>
                ))}
              </div>
              <ReplyCard f={f} at={QUIET.another + 14} outAt={BRAND.manages + 14} x={140} y={600} w={800} size={48} initials="HK" name="Hannah Kim" subject="Re: quick question about onboarding" body="Funny timing, we're rebuilding onboarding now. Call next week?" />
              <HeroBanner
                f={f}
                at={CTA.start}
                x={PANEL_X}
                y={296}
                w={PANEL_W}
                h={860}
                kicker={"MAILINFRA \u00B7 NOW LIVE"}
                lines={[
                  { at: CTA.start, text: "Start free", size: 156, color: DESK.text },
                  { at: CTA.url, text: "mailinfra.co", size: 128, color: DESK.up, glow: true },
                  { at: CTA.pay, text: "Pay once it works.", size: 84, color: "#C9D3E0", weight: 640 },
                ]}
              />
              {f >= CTA.start ? (
                <div style={{ position: "absolute", left: PANEL_X + 50, top: 296 + 860 - 130, width: PANEL_W - 100, height: 90, opacity: tween(f, CTA.pay + 10, CTA.pay + 24) }}>
                  <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: 0, top: 22, width: 260 }} />
                  <div style={{ position: "absolute", right: 0, top: 0, width: 360, height: 80 }}>
                    <MiniLine w={360} h={80} values={Array.from({ length: 24 }, (_, k) => 0.15 + (k / 23) * 0.6 * tween(f, CTA.pay + 10, DURATION - 30, EASE.inOut) + 0.04 * Math.sin(k + f / 12))} color={DESK.up} id="cta" stroke={4} />
                  </div>
                </div>
              ) : null}
            </>
          )}
          <TermCaption f={f} words={words} voAt={VO_AT} x={PANEL_X} y={portfolio ? 1150 : 1050} w={PANEL_W} size={56} hideFrom={CTA.start} accent={portfolio ? DESK.up : tone} />
          <LedTape f={f} y={1590} sets={TAPE} size={60} />
        </CurvedMonitor>
        <DeskFront spill={spill} />
      </AbsoluteFill>
      {f >= CRASH.that && f < CRASH.that + 12 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 40%, rgba(255,30,50,0.5) 100%)", opacity: (1 - (f - CRASH.that) / 12) * snap(f, CRASH.that) }} /> : null}
      <Vignette strength={0.42} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

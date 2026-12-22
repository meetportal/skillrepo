import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { ALERT, AlertStamp, CLEAR, Detect, Dial, DomainGlobe, Envelopes, Hall, InboxPanel, Machine, Monitor, reveal, ScanLine, sceneCam, shakeAt, Suitcase, Tag, Thermo, XrayCase } from "../kits/xray-scanner";
import { EndCard } from "../reel09/endcard";
import { ALERT_AT, BAD1, BAD2, BAD3, CLEAR_AT, END_AT, GOOD1, GOOD2, GOOD3, INSIDE_AT, READY_AT, SCAN_AT, SCAN2_AT, SWAP_AT } from "./timing";

const CASE_OFF = { x: 40, y: 80 };
const box = (x: number, y: number, w: number, h: number) => ({ x: x + CASE_OFF.x, y: y + CASE_OFF.y, w, h });

const firstX = (f: number) => {
  if (f < ALERT_AT + 20) return 160 + 380 * inOut(lin(f, 30, INSIDE_AT + 10));
  return 540 - 900 * inOut(lin(f, ALERT_AT + 20, SWAP_AT + 12));
};

const secondX = (f: number) => {
  if (f < READY_AT) return -320 + 860 * inOut(lin(f, SWAP_AT + 8, SCAN2_AT + 12));
  return 540 + 800 * inOut(lin(f, READY_AT, READY_AT + 40));
};

export const XrayScanner: React.FC = () => {
  const f = useCurrentFrame();
  const x1 = firstX(f);
  const x2 = secondX(f);
  const firstLive = f < SWAP_AT + 14;
  const scan1 = lin(x1, 200, 540);
  const scan2 = lin(x2, 180, 540);
  const speed = firstLive ? Math.abs(firstX(f + 1) - x1) : Math.abs(secondX(f + 1) - x2);
  const alert = f >= ALERT_AT && f < SWAP_AT ? 1 : f >= SWAP_AT && f < SWAP_AT + 10 ? 1 - (f - SWAP_AT) / 10 : 0;
  const clear = f >= CLEAR_AT ? clamp((f - CLEAR_AT) / 8) : 0;
  const beacon = f >= ALERT_AT && f < SWAP_AT + 10 ? "red" : f >= CLEAR_AT ? "green" : "off";
  const statuses: { at: number; text: string; color: string }[] = [
    { at: 0, text: "AAPKA SETUP", color: "#DDE8F5" },
    { at: SCAN_AT, text: "SCANNING", color: "#9FE3FF" },
    { at: INSIDE_AT, text: "ANDAR KYA HAI?", color: "#DDE8F5" },
    { at: BAD1, text: "EK HI DOMAIN", color: ALERT },
    { at: BAD2, text: "WARM-UP NAHI", color: ALERT },
    { at: BAD3, text: "LIMIT NAHI", color: ALERT },
    { at: ALERT_AT, text: "ALERT!", color: ALERT },
    { at: SWAP_AT, text: "MAIL INFRA SETUP", color: "#9FE3FF" },
    { at: SCAN2_AT, text: "SCAN KARO", color: "#9FE3FF" },
    { at: GOOD1, text: "ALAG DOMAINS", color: CLEAR },
    { at: GOOD2, text: "WARM-UP", color: CLEAR },
    { at: GOOD3, text: "SAFE LIMITS", color: CLEAR },
    { at: CLEAR_AT, text: "CLEAR", color: CLEAR },
    { at: READY_AT, text: "INBOX KE LIYE READY", color: CLEAR },
  ];
  const status = [...statuses].reverse().find((s) => f >= s.at) ?? statuses[0];
  const cam = sceneCam(f, [
    { at: 0, s: 1, x: 540, y: 960 },
    { at: INSIDE_AT + 10, s: 1.07, x: 540, y: 760, dur: 30 },
    { at: ALERT_AT + 24, s: 1, x: 540, y: 960, dur: 22 },
    { at: GOOD1 - 12, s: 1.07, x: 540, y: 760, dur: 30 },
    { at: CLEAR_AT + 6, s: 1, x: 540, y: 960, dur: 24 },
  ]);
  const slide1 = (x1 - 540) * 1.6;
  const slide2 = f >= READY_AT ? (x2 - 540) * 1.4 : 0;
  return (
    <AbsoluteFill style={{ background: "#10161F", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${shakeAt(f, [{ at: ALERT_AT, amount: 14 }, { at: CLEAR_AT, amount: 6 }])} ${cam}`, transformOrigin: "0 0" }}>
        <Hall />
        <Monitor f={f} status={status?.text ?? ""} statusColor={status?.color ?? "#fff"} alert={alert * (Math.floor((f - ALERT_AT) / 6) % 2 === 0 ? 1 : 0.6)} clear={clear}>
          {firstLive ? (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${Math.min(0, slide1)}px)` }}>
              <div style={{ position: "absolute", inset: 0, ...reveal(scan1) }}>
                <XrayCase>
                  <Envelopes x={50} y={130} w={320} h={330} count={34} seed="bad" />
                  <DomainGlobe x={210} y={290} r={100} />
                  <Thermo x={560} y={110} h={290} fill={0} />
                  <Dial x={700} y={410} r={95} needle={0.97} />
                </XrayCase>
              </div>
              <ScanLine progress={scan1} />
              <Detect f={f} at={BAD1} {...box(40, 110, 340, 370)} tone="bad" />
              <Detect f={f} at={BAD2} {...box(500, 100, 120, 370)} tone="bad" />
              <Detect f={f} at={BAD3} {...box(595, 290, 210, 140)} tone="bad" />
            </div>
          ) : (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${slide2}px)` }}>
              <div style={{ position: "absolute", inset: 0, ...reveal(scan2) }}>
                <XrayCase>
                  {[140, 330, 520].map((x, i) => (
                    <div key={i}>
                      <DomainGlobe x={x} y={200} r={62} />
                      <Envelopes x={x - 80} y={290} w={160} h={50} count={3} seed={`good${i}`} tidy />
                    </div>
                  ))}
                  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
                    {[235, 425].map((x) => (
                      <line key={x} x1={x} y1={110} x2={x} y2={360} stroke="rgba(63,169,255,0.7)" strokeWidth={5} strokeDasharray="14 10" />
                    ))}
                  </svg>
                  <Thermo x={710} y={110} h={290} fill={f >= GOOD2 ? 0.2 + 0.6 * inOut(lin(f, GOOD2, GOOD2 + 24)) : 0.2} />
                  <Dial x={330} y={500} r={85} needle={f >= GOOD3 ? 0.95 - 0.65 * inOut(lin(f, GOOD3, GOOD3 + 16)) : 0.95} />
                </XrayCase>
              </div>
              <ScanLine progress={scan2} />
              <Detect f={f} at={GOOD1} {...box(50, 110, 580, 260)} tone="good" />
              <Detect f={f} at={GOOD2} {...box(650, 100, 120, 370)} tone="good" />
              <Detect f={f} at={GOOD3} {...box(225, 400, 210, 130)} tone="good" />
            </div>
          )}
          <AlertStamp f={f} at={ALERT_AT} outAt={SWAP_AT} />
          <AlertStamp f={f} at={CLEAR_AT} text="CLEAR" tone="good" outAt={READY_AT} />
          <InboxPanel f={f} at={READY_AT + 6} />
        </Monitor>
        <Machine f={f} beltSpeed={firstLive ? x1 : x2} beacon={beacon} scanning={(scan1 > 0 && scan1 < 1) || (!firstLive && scan2 > 0 && scan2 < 1)} exitAt={READY_AT - 8}>
          {firstLive ? <Suitcase x={x1} tone="#8C5B3A" tag={<Tag text="AAPKA SETUP" />} tilt={speed > 6 ? -1.5 : 0} /> : null}
          {!firstLive || f >= SWAP_AT + 8 ? <Suitcase x={x2} tone="#2870BC" tag={<Tag logo />} tilt={speed > 6 ? 1.5 : 0} /> : null}
        </Machine>
      </AbsoluteFill>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Scan clear,", "*inbox ready.*"]} proof={["Alag domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};


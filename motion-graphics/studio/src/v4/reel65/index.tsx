import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut } from "../craft";
import { Computer, Cursor, cursorAt, D, deskCam, DeskIcon, ErrorBox, IconGlyph, Key, Taskbar, Wallpaper, Win, Wizard } from "../kits/crt-desktop";
import { EndCard } from "../reel09/endcard";
import { CLEAN_AT, DONE_AT, END_AT, ERR_AT, FINISH_AT, OPEN_AT, t, WIZ_AT } from "./timing";

const TRASH: [number, number] = [60, 820];
const NEXT: [number, number] = [720, 846];

const SMALL = [
  { x: 40, y: 600, text: "Delivery failed", d: 0 },
  { x: 390, y: 520, text: "Domain flagged", d: 6 },
  { x: 90, y: 740, text: "Rate limit hit", d: 12 },
  { x: 380, y: 300, text: "SPF missing", d: 18 },
  { x: 20, y: 400, text: "DKIM not set", d: 26 },
  { x: 400, y: 780, text: "Inbox suspended", d: 34 },
  { x: 230, y: 160, text: "Reputation low", d: 44 },
];

const BIG = [
  { x: 40, y: 250, text: "Spam.", sub: "Moved to spam folder", at: t(17), drag: 380 },
  { x: 70, y: 420, text: "Blocked.", sub: "Sender blocked", at: t(18), drag: 364 },
  { x: 100, y: 590, text: "Bounced.", sub: "Message bounced", at: t(19), drag: 346 },
];

const Badge: React.FC<{ f: number; at: number; text: string; color?: string }> = ({ f, at, text, color = D.red }) => {
  if (f < at) return <div style={{ width: 230, height: 70, background: D.greyLight, boxShadow: `inset 3px 3px 0 ${D.greyDark}` }} />;
  const p = expoOut(clamp((f - at) / 6));
  return (
    <div style={{ minWidth: 230, height: 70, padding: "0 18px", background: color, color: D.greyLight, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 48, transform: `scale(${0.6 + 0.4 * p})`, boxShadow: `inset 3px 3px 0 rgba(0,0,0,0.3)`, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: `3px solid ${D.greyDark}` }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: D.ink }}>{label}</div>
    {children}
  </div>
);

const Balloon: React.FC<{ f: number; at: number; out: number }> = ({ f, at, out }) => {
  if (f < at || f >= out) return null;
  const p = expoOut(clamp((f - at) / 8));
  return (
    <div style={{ position: "absolute", left: 360, top: 790, width: 510, padding: "18px 24px", background: "#FFFFE1", border: `3px solid ${D.ink}`, borderRadius: 18, transform: `scale(${0.5 + 0.5 * p})`, transformOrigin: "80% 100%", opacity: p, zIndex: 45, boxShadow: "8px 10px 0 rgba(0,0,0,0.28)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <IconGlyph kind="brand" size={62} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: D.ink }}>Mail Infra</div>
      </div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 46, color: D.navy, marginTop: 4 }}>sab theek karta hai</div>
      <div style={{ position: "absolute", right: 60, bottom: -26, width: 40, height: 40, background: "#FFFFE1", borderRight: `3px solid ${D.ink}`, borderBottom: `3px solid ${D.ink}`, transform: "rotate(45deg)" }} />
    </div>
  );
};

export const DesktopFix: React.FC = () => {
  const f = useCurrentFrame();
  const title = (b: { x: number; y: number }) => ({ x: b.x + 300, y: b.y + 30 });
  const keys: Key[] = [
    { at: -20, x: 520, y: 660 },
    { at: 0, x: 140, y: 330, press: 3 },
    { at: 7, x: 142, y: 332, press: 3 },
    { at: 30, x: 640, y: 560 },
    { at: t(9) - 8, x: 700, y: 470 },
    { at: t(11) - 8, x: 700, y: 560 },
    { at: t(14) - 8, x: 700, y: 650 },
    { at: t(17), x: 760, y: 860 },
    { at: 338, ...title(BIG[2]!) },
    { at: 346, x: TRASH[0] + 50, y: TRASH[1] + 40, drag: true },
    { at: 356, ...title(BIG[1]!) },
    { at: 364, x: TRASH[0] + 50, y: TRASH[1] + 40, drag: true },
    { at: 372, ...title(BIG[0]!) },
    { at: 380, x: TRASH[0] + 50, y: TRASH[1] + 40, drag: true },
    { at: 392, x: 520, y: 620 },
    { at: t(27) - 10, x: NEXT[0], y: NEXT[1], press: 4 },
    { at: t(27) + 6, x: 640, y: 760 },
    { at: t(29) - 10, x: NEXT[0], y: NEXT[1], press: 4 },
    { at: t(29) + 6, x: 640, y: 760 },
    { at: t(32) - 10, x: NEXT[0], y: NEXT[1], press: 4 },
    { at: t(32) + 6, x: 640, y: 760 },
    { at: t(34) - 10, x: NEXT[0], y: NEXT[1], press: 4 },
    { at: t(34) + 6, x: 620, y: 740 },
    { at: FINISH_AT - 8, x: NEXT[0], y: NEXT[1], press: 5 },
    { at: FINISH_AT + 10, x: 560, y: 640 },
  ];
  const cur = cursorAt(f, keys, 8);
  const inTrash = BIG.filter((b) => f >= b.drag + 8).length + SMALL.filter((_, i) => f >= 386 + i * 2 + 10).length;
  const erroring = f >= ERR_AT && f < CLEAN_AT + 40;
  const shakeAt = [t(17), t(18), t(19)].find((a) => f >= a && f < a + 8);
  const steps = [t(27), t(29), t(32), t(34)].filter((a) => f >= a).length;
  const doneGlow = clamp((f - FINISH_AT - 6) / 10);
  const tasks = [
    ...(f >= OPEN_AT && f < 392 ? [{ label: "Cold email setup", active: f < ERR_AT, icon: "setup" as const }] : []),
    ...(f >= WIZ_AT && f < FINISH_AT + 8 ? [{ label: "Mail Infra Setup", active: true, icon: "brand" as const }] : []),
  ];
  const screen = (
    <AbsoluteFill>
      <Wallpaper glow={doneGlow} />
      <DeskIcon x={110} y={70} kind="inbox" label="Inbox" />
      <DeskIcon x={110} y={270} kind="setup" label="Setup" selected={f < 40} />
      {f >= CLEAN_AT ? <DeskIcon x={110} y={470} kind="brand" label="Mail Infra" pop={0.4 + 0.6 * expoOut(clamp((f - CLEAN_AT) / 8))} /> : null}
      <DeskIcon x={110} y={790} kind="trash" label="Trash" full={inTrash} pop={inTrash > 0 && f < 400 ? 1 + 0.06 * Math.sin(f) : 1} />
      <Win f={f} x={190} y={110} w={670} title="Cold email setup" motion={{ openAt: OPEN_AT, from: [110, 300], closeAt: 392, to: [200, 1000], dur: 10 }} active={f < ERR_AT} icon={<IconGlyph kind="setup" size={44} />}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: D.ink, lineHeight: 1.05 }}>Aapka setup?</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 50, color: D.navy, marginBottom: 18 }}>kuch aisa dikhta hai?</div>
        <Row label="Domain">
          <Badge f={f} at={t(9)} text="Sirf ek" />
        </Row>
        <Row label="Warm-up">
          <Badge f={f} at={t(11)} text="OFF" />
        </Row>
        <Row label="Status">
          <Badge f={f} at={t(14)} text={Math.floor(f / 6) % 2 && f < CLEAN_AT ? "Errors!" : "Errors"} />
        </Row>
      </Win>
      {SMALL.map((s, i) => (
        <ErrorBox key={i} f={f} x={s.x} y={s.y} w={500} text={s.text} size={40} motion={{ openAt: ERR_AT + s.d, from: [s.x + 120, s.y + 40], closeAt: 386 + i * 2, to: TRASH, dur: 10 }} active={false} />
      ))}
      {BIG.map((b, i) => (
        <ErrorBox key={i} f={f} x={b.x} y={b.y} w={780} text={b.text} sub={b.sub} size={78} motion={{ openAt: b.at, from: [b.x + 160, b.y + 60], closeAt: b.drag, to: TRASH, dur: 8 }} z={10 + i} />
      ))}
      <Wizard
        f={f}
        x={30}
        y={60}
        w={836}
        title="Mail Infra Setup"
        motion={{ openAt: WIZ_AT, from: [110, 500], closeAt: FINISH_AT + 8, to: [300, 1000], dur: 10 }}
        heading="Setup theek ho raha hai"
        items={[
          { label: "Alag domains", at: t(27) },
          { label: "Warm inboxes", at: t(29) },
          { label: "SPF DKIM DMARC", parts: [{ text: "SPF", at: t(30) }, { text: "DKIM", at: t(31) }, { text: "DMARC", at: t(32) }], at: t(32) },
          { label: "Safe limits", at: t(34) },
        ]}
        progress={steps / 4}
        nextDown={cur.down && f > WIZ_AT}
        done={{ at: DONE_AT, text: "Setup sorted.", sub: "by Mail Infra" }}
      />
      <Balloon f={f} at={CLEAN_AT} out={WIZ_AT} />
      <Taskbar tasks={tasks} />
      <Cursor x={cur.x} y={cur.y} down={cur.down} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: D.wall }}>
      <AbsoluteFill style={{ transformOrigin: "50% 35%", transform: deskCam(f, [{ at: 0, s: 1 }, { at: ERR_AT, s: 1.03 }, { at: CLEAN_AT, s: 1 }, { at: DONE_AT, s: 1.02 }]) }}>
        <Computer f={f} led={erroring ? (Math.floor(f / 8) % 2 ? D.red : "#7A1010") : D.green} shake={shakeAt !== undefined ? 12 : 0} screen={screen} />
      </AbsoluteFill>
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Setup *sorted,*", "sending *safe.*"]} proof={["Alag domains", "Warm inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

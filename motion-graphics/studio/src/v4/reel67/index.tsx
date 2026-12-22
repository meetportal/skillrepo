import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, Grain, keys, tween, Vignette } from "../kits/premium";
import {
  Chat,
  Composer,
  DayDivider,
  Header,
  HomeBar,
  INBOX_H,
  InboxShot,
  type Item,
  Keyboard,
  LAYOUT,
  LINK_H,
  LinkCard,
  noteHeight,
  RecordingBubble,
  SETUP_H,
  SetupShot,
  TextBubble,
  textHeight,
  typedSafe,
  VoiceNote,
  Wallpaper,
} from "../kits/messenger";
import {
  arriveOf,
  DURATION,
  HEART_AT,
  keyboardUp,
  LINK_AT,
  MARKS,
  N1,
  N2,
  N3,
  N4,
  N5,
  N6,
  SESSIONS,
  SETTLED_AT,
  SETUP_AT,
  SETUP_TEXT_AT,
  SHOT_AT,
  T1,
  T2,
  T3,
  T4,
  THURSDAY_AT,
} from "./timing";

const NOTE_H = noteHeight();
const HOOK_LIFT: [number, number] = [44, 74];

const text = (id: string, at: number, side: "me" | "them", lines: string[], opts: { joinTop?: boolean; dim?: [number, number]; readAt?: number } = {}): Item => ({
  id,
  at,
  side,
  dim: opts.dim,
  h: textHeight(lines.length),
  render: (f) => <TextBubble side={side} lines={lines} joinTop={opts.joinTop} read={opts.readAt === undefined || f >= opts.readAt} />,
});

const note = (id: string, n: typeof N1, extra: { joinTop?: boolean; reactionAt?: number } = {}): Item => ({
  id,
  at: arriveOf(n),
  side: "them",
  h: NOTE_H + (extra.reactionAt === undefined ? 0 : 34),
  render: (f) => <VoiceNote f={f} {...n} joinTop={extra.joinTop} reactionAt={extra.reactionAt} />,
});

const ITEMS: Item[] = [
  { id: "d-mon", at: -200, side: "center", h: 62, dim: HOOK_LIFT, render: () => <DayDivider label="Monday" /> },
  text("k0", -190, "them", ["list ready hai? kal se bhej"], { dim: HOOK_LIFT }),
  text("r0", -180, "me", ["haan, aaj raat sab queue"], { dim: HOOK_LIFT }),
  text("k1", -170, "them", ["all the best yaar"], { dim: HOOK_LIFT }),
  { id: "d-today", at: -160, side: "center", h: 62, dim: HOOK_LIFT, render: () => <DayDivider label="Today" /> },
  text("r1", -150, "me", ["bhai poora hafta", "cold emails bheje"]),
  text("r2", -140, "me", ["ek bhi reply nahi 💀"], { joinTop: true }),
  { id: "rec1", at: 5, until: arriveOf(N1), side: "them", h: 100, render: (f) => <RecordingBubble f={f} /> },
  note("n1", N1),
  text("r3", T1.send, "me", [T1.text], { readAt: T1.send + 10 }),
  note("n2", N2),
  note("n3", N3, { joinTop: true }),
  text("r4", T2.send, "me", [T2.text], { readAt: T2.send + 8 }),
  note("n4", N4),
  text("k2", SETUP_TEXT_AT, "them", ["mera setup 👇"], { joinTop: true }),
  {
    id: "setup",
    at: SETUP_AT,
    side: "them",
    h: SETUP_H,
    render: (f) => <SetupShot f={f} at={SETUP_AT} marks={MARKS} domains={["trymarbletrek.com", "getmarbletrek.io", "marbletrek.email"]} />,
  },
  note("n5", N5, { joinTop: true }),
  { id: "d-thu", at: THURSDAY_AT, side: "center", h: 62, render: () => <DayDivider label="Thursday" /> },
  { id: "inbox", at: SHOT_AT, side: "me", h: INBOX_H, render: (f) => <InboxShot read={f >= SHOT_AT + 10} /> },
  text("r5", T3.send, "me", [T3.text], { joinTop: true, readAt: T3.send + 8 }),
  note("n6", N6, { reactionAt: HEART_AT }),
  { id: "link", at: LINK_AT, side: "them", h: LINK_H, render: () => <LinkCard /> },
  text("r6", T4.send, "me", [T4.text], { readAt: T4.send + 12 }),
];

const STATUS = [
  { at: 0, text: "online" },
  { at: 5, text: "recording audio...", rec: true },
  { at: arriveOf(N1), text: "online" },
  { at: T1.send + 3, text: "recording audio...", rec: true },
  { at: arriveOf(N2), text: "online" },
  { at: N2.endAt + 2, text: "recording audio...", rec: true },
  { at: arriveOf(N3), text: "online" },
  { at: T2.send + 3, text: "recording audio...", rec: true },
  { at: arriveOf(N4), text: "online" },
  { at: N4.endAt + 2, text: "recording audio...", rec: true },
  { at: arriveOf(N5), text: "online" },
  { at: T3.send + 3, text: "recording audio...", rec: true },
  { at: arriveOf(N6), text: "online" },
];

const PRESSES = SESSIONS.flatMap((s) => s.presses);

export const VoiceNotes: React.FC = () => {
  const f = useCurrentFrame();
  const kp = keyboardUp(f);
  const live = SESSIONS.find((s) => f >= s.at && f < s.send);
  const typing = live ? typedSafe(live.text, f, live.presses) : "";
  const near = SESSIONS.find((s) => f >= s.at - 12 && f < s.send + 14);
  const hints = near ? near.hints : ["bhai", "haan", "thank"];
  const composerY = LAYOUT.composerDown + (LAYOUT.composerUp - LAYOUT.composerDown) * kp;
  const anchor = LAYOUT.anchorDown + (LAYOUT.anchorUp - LAYOUT.anchorDown) * kp - 66 * tween(f, T4.send, SETTLED_AT, EASE.inOut);
  const s = keys(f, [
    [0, 1.035],
    [72, 1.0],
    [SETTLED_AT - 40, 1.01],
    [SETTLED_AT, 1.0],
    [DURATION, 1.015],
  ]);
  const ox = keys(f, [
    [0, 780],
    [72, 600],
    [SETTLED_AT, 480],
  ]);
  const oy = keys(f, [
    [0, 1000],
    [72, 900],
    [SETTLED_AT, 920],
  ]);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Wallpaper />
      <Chat f={f} items={ITEMS} bottom={anchor} clip={composerY} cam={{ s, ox, oy }} />
      <Header f={f} status={STATUS} />
      <Composer f={f} text={typing} caret={kp > 0.5} y={composerY} />
      <HomeBar />
      {kp > 0 ? <Keyboard f={f} presses={PRESSES} suggestions={hints} caps={[[T3.at - 2, T3.send]]} y={LAYOUT.kbY + (1 - kp) * 700} /> : null}
      <Vignette strength={0.1} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

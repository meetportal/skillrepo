import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { AlertBanner, BottomBar, Clock, Flash, Note, NotificationStack, Padlock, screenCam, Shake, StatusBar, Swipe, track, Wallpaper } from "../kits/lock-screen";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BLOCK, S_FIX, S_FLOOD, S_REPLAY, t } from "./timing";

const REPLIES = ["Yes, let's talk", "Send me more info", "Thursday works", "Sounds great", "Booked a call", "Tell me more", "Who handles this?", "Interested"];

export const LockScreen: React.FC = () => {
  const f = useCurrentFrame();
  const blockAt = t(20) - 2;
  const clearAt = S_REPLAY + 4;
  const notes: Note[] = [
    { at: -24, tone: "send", title: "List imported", body: "Every lead, one domain" },
    { at: -12, tone: "send", title: "Campaign scheduled", body: "Starts at nine" },
    { at: t(4), tone: "send", title: "Campaign sent", body: "Your sequence is live" },
    { at: t(8), tone: "reply", title: "New reply", body: "Sounds interesting" },
    { at: t(8) + 9, tone: "reply", title: "New reply", body: "Tell me more" },
    { at: t(10), tone: "bounce", title: "Delivery failed", body: "Message bounced" },
    { at: t(10) + 10, tone: "bounce", title: "Delivery failed", body: "Address not found" },
    { at: t(11), tone: "bounce", title: "Delivery failed", body: "Message bounced" },
    { at: t(12), tone: "spam", title: "Marked as spam", body: "Moved to junk" },
    { at: t(14), tone: "spam", title: "Marked as spam", body: "Moved to junk" },
    { at: t(14) + 8, tone: "spam", title: "Marked as spam", body: "Reported by recipient" },
    { at: t(16), tone: "spam", title: "Marked as spam", body: "Moved to junk" },
    { at: t(18), tone: "spam", title: "Marked as spam", body: "Reported by recipient" },
    { at: clearAt + 24, tone: "send", title: "Campaign scheduled", body: "Same list, new setup" },
    { at: t(24), tone: "brand", app: "Mail Infra", title: "The Mail Infra way", body: "Your setup is live" },
    { at: t(27), tone: "good", app: "Mail Infra", title: "Separate domains", body: "Ready to send" },
    { at: t(29), tone: "good", app: "Mail Infra", title: "Inboxes warmed up", body: "Warm-up complete" },
    { at: t(31), tone: "good", app: "Mail Infra", title: "Safe limits on", body: "Steady daily sending" },
    ...REPLIES.slice(0, 7).map((body, i) => ({ at: t(33) + 4 + i * 5, tone: "reply" as const, title: "New reply", body })),
  ];
  const day = track(f, [
    [0, 0],
    [t(8), 0.15],
    [t(10), 0.4],
    [t(12), 0.62],
    [t(16), 0.95],
    [blockAt, 1],
    [clearAt, 1],
    [clearAt + 20, 0],
    [t(27), 0.15],
    [t(29), 0.4],
    [t(31), 0.65],
    [t(37), 0.95],
    [END_AT, 1],
  ]);
  const alarm = track(f, [
    [0, 0],
    [t(12), 0],
    [t(16), 0.3],
    [blockAt - 1, 0.38],
    [blockAt + 2, 1],
    [clearAt, 1],
    [clearAt + 18, 0],
  ]);
  const cam = screenCam(f, [
    { at: 0, s: 1.16, y: 900, r: -1.5 },
    { at: 1, s: 1.06, y: 910 },
    { at: t(8) - 6, s: 1, y: 960 },
    { at: t(12) - 6, s: 1.04, y: 1000 },
    { at: blockAt, s: 1.06, y: 920, r: -0.8 },
    { at: S_REPLAY, s: 1, y: 960 },
    { at: clearAt + 22, s: 1.06, y: 910 },
    { at: S_FIX, s: 1, y: 960 },
    { at: S_FLOOD, s: 1.04, y: 1010, r: 0.5 },
    { at: END_AT - 30, s: 1.01, y: 980 },
  ]);
  return (
    <AbsoluteFill style={{ background: "#0B0B14", overflow: "hidden" }}>
      <Shake f={f} at={blockAt} amount={16} len={12}>
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
          <Wallpaper f={f} day={day} alarm={alarm} />
          <StatusBar battery={1 - day * 0.7} />
          <Padlock y={232} />
          <Clock
            f={f}
            y={292}
            times={[
              { at: 0, text: "Nine a.m." },
              { at: t(6), text: "Ten a.m." },
              { at: t(9), text: "Noon" },
              { at: t(11), text: "Three p.m." },
              { at: S_BLOCK + 6, text: "Evening" },
              { at: clearAt, text: "Three p.m.", back: true },
              { at: clearAt + 7, text: "Noon", back: true },
              { at: clearAt + 14, text: "Nine a.m.", back: true },
              { at: t(27), text: "Ten a.m." },
              { at: t(29), text: "Noon" },
              { at: t(31), text: "Three p.m." },
              { at: t(33), text: "Evening" },
            ]}
          />
          <NotificationStack f={f} notes={notes} top={680} clearAt={[clearAt]} redAt={blockAt} redUntil={clearAt + 20} />
          <AlertBanner f={f} at={blockAt} y={660} title="Domain blocked" body="Sending is paused" outAt={clearAt} />
          <Swipe f={f} at={clearAt - 2} />
          <BottomBar f={f} />
        </AbsoluteFill>
      </Shake>
      <Flash f={f} at={blockAt} max={0.7} dur={22} />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Same day,", "the Mail Infra *way.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { FIX, HOOK_OUT, IN_SPAM, NINE_AGAIN, NOTE, OFFER, ONE, PAID, PAID_CUT, PANEL, REWIND_ONE, REWIND_TWO, SLEEP, SOURCE, SWIPED, TWO, WAKE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) =>
    cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-spam-1", -18);
  add(REWIND_ONE, "r6-whoosh-2", -22);
  add(HOOK_OUT.spam + 4, "r6-tap-1", -30, 0.4);
  add(HOOK_OUT.second + 4, "r6-tap-2", -30, 0.7);
  add(HOOK_OUT.first + 4, "r6-tap-3", -31, 1);
  add(ONE.card + 2, "r6-notify-1", -25);
  add(ONE.press, "r6-click-1", -25);
  add(ONE.press + 3, "r6-send-1", -23);
  add(ONE.done, "r6-check-1", -26);
  add(ONE.reply + 2, "r6-notify-2", -22);
  add(ONE.failed + 2, "r6-thud-1", -18);
  add(ONE.failedAgain + 2, "r6-thud-2", -17, -0.5);
  add(ONE.spam + 2, "r6-spam-2", -16);
  add(SLEEP - 1, "r6-toggle-1", -26, -1);
  add(WAKE - 1, "r6-notify-1", -21, -0.6);
  add(IN_SPAM + 1, "r6-spam-1", -16, -0.5);
  add(SOURCE.cut - 2, "r6-pop-1", -27);
  add(SOURCE.cut + 1, "r6-pop-2", -28, 0.3);
  add(SOURCE.cut + 4, "r6-pop-3", -28, 0.6);
  add(SOURCE.group + 14, "r6-tap-1", -28, -0.5);
  add(SOURCE.hero + 3, "r6-thud-1", -18, -1);
  add(SOURCE.touch + 9, "r6-tap-2", -29);
  add(SWIPED - 7, "r6-whoosh-1", -20);
  add(REWIND_TWO + 3, "r6-tap-3", -30);
  add(REWIND_TWO + 8, "r6-tap-1", -30, 0.4);
  add(REWIND_TWO + 13, "r6-tap-2", -30, 0.7);
  add(NINE_AGAIN + 1, "r6-click-2", -26, 0.5);
  add(FIX + 2, "r6-whoosh-3", -23);
  PANEL.healthy.forEach((at, i) => add(at + 1, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(PANEL.toggle + 1, "r6-toggle-1", -24);
  add(PANEL.safe + 1, "r6-check-2", -25, 0.8);
  add(TWO.cut, "r6-whoosh-2", -25, 0.5);
  add(TWO.press, "r6-click-1", -25, 0.3);
  add(TWO.press + 3, "r6-send-2", -23);
  add(TWO.done, "r6-check-1", -27, 0.3);
  add(TWO.first + 2, "r6-notify-2", -22);
  add(TWO.second + 2, "r6-notify-1", -22, 0.5);
  add(TWO.third + 2, "r6-notify-2", -21, 1);
  add(PAID_CUT, "r6-pop-1", -25);
  add(PAID + 2, "r6-check-2", -20);
  add(NOTE + 3, "r6-notify-1", -22, 0.8);
  add(OFFER.grow + 2, "r6-whoosh-3", -22);
  add(OFFER.url, "r6-pop-2", -25);
  add(OFFER.offer, "r6-pop-3", -27);
  add(OFFER.tap, "r6-click-2", -27);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Dusk lock screen at Five: solid red Marked as spam and two Delivery failed cards; on the first word the clock snaps to Nine and the light and cards rewind."],
    ["send", ONE.card, "Tuesday morning: the campaign card from sam@willowrig.co, Send pressed, Sent."],
    ["one-reply", ONE.compact, "The campaign folds up, Priya Nair replies, the clock reaches Ten, then Noon."],
    ["failures", ONE.failed, "Red cards land on each phrase with a haptic buzz and bury the reply while the light turns to ember dusk."],
    ["sleep", SLEEP - 2, "The screen goes to sleep; the warning line is set word by word on the dark screen."],
    ["invoice", WAKE - 3, "The screen wakes on one message from a client, then a red In spam strip unfolds under it."],
    ["source", SOURCE.cut - 3, "Campaign, invoice and team email collapse into one red card, willowrig.co; a thumb swipes it away."],
    ["rewind", SWIPED, "The clock runs backward to Nine at hero size while the sun and shadows rewind to morning."],
    ["fix", FIX, "The Mailinfra panel: three sending domains Healthy, warm-up switched on, pace Safe."],
    ["send-again", TWO.cut, "Hard cut to the same campaign card, now from trywillowrig.com, Send pressed."],
    ["replies", TWO.compact, "Daniel, Arjun and Maya, the three who failed before, reply one after another."],
    ["paid", PAID_CUT, "The same client message in golden light, with a green Paid strip where the red one was."],
    ["offer", NOTE, "A Mailinfra notification lands and expands to Start free, mailinfra.co, Only pay when it works."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? 1409) - 1, what }));
};

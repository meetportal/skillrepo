import { BRAND, DIAL, DROP, DURATION, FEED, GOV, HOOK, INBOX, JACKPOT, KISMAT, OFFER, OPEN, PLATES, PULL1, PULL2, PULL3, REPLY, SHUT } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const ratchet = (from: number, to: number, db = -33) => {
    for (let fr = Math.max(0, from), i = 0; fr < to - 2; fr += 3 + (i % 2), i++) add(fr, `r6-tap-${(i % 3) + 1}`, db - Math.min(4, i * 0.15), Math.round((((i * 7) % 5) / 5 - 0.4) * 10) / 10);
  };
  const stopsFx = (stops: number[], last: string, lastDb: number) => {
    add(stops[0]!, "r6-click-1", -26, -0.4);
    add(stops[1]!, "r6-click-2", -26, 0.2);
    add(stops[2]!, "r6-thud-1", -21, -0.3);
    add(stops[2]! + 1, last, lastDb);
  };
  const pull = (at: number, i: number) => {
    add(at - 5, `r6-whoosh-${(i % 3) + 1}`, -25, i % 2 ? 0.4 : -0.4);
    add(at, "r6-thud-2", -21, -0.8);
  };
  add(0, "r6-room-1", -30);
  add(1, "r6-thud-2", -22, -0.8);
  ratchet(0, HOOK.stops[2]!);
  add(HOOK.stops[0]!, "r6-click-1", -28);
  add(HOOK.stops[1]!, "r6-click-2", -28, 0.3);
  add(HOOK.stops[2]!, "r6-click-1", -27, -0.3);
  add(FEED.gleam, "r6-check-1", -27, -0.5);
  for (let i = 0; i < FEED.count; i++) add(FEED.stream + i * FEED.every + 11, `r6-pop-${(i % 3) + 1}`, -31, Math.round(((i % 5) * 0.25 - 0.5) * 10) / 10);
  pull(PULL1.pull, 0);
  ratchet(PULL1.start, PULL1.stops[2]!);
  stopsFx(PULL1.stops, "r6-spam-1", -18);
  pull(PULL2.pull, 1);
  ratchet(PULL2.start, PULL2.stops[2]!);
  stopsFx(PULL2.stops, "r6-spam-2", -18);
  pull(PULL3.pull, 2);
  ratchet(PULL3.start, PULL3.stops[2]!);
  stopsFx(PULL3.stops, "r6-spam-1", -17);
  add(DROP.out, "r6-send-1", -24, -0.6);
  add(DROP.tray, "r6-tap-2", -26);
  add(DROP.chute, "r6-whoosh-3", -25, -0.5);
  add(DROP.bin, "r6-thud-1", -19, -1);
  add(KISMAT.cut + 2, "r6-whoosh-2", -26, -0.6);
  add(KISMAT.fade, "r6-toggle-1", -24, -0.8);
  add(OPEN.latch, "r6-click-2", -23, -0.6);
  add(OPEN.swing + 2, "r6-whoosh-1", -24, -0.3);
  add(OPEN.swung, "r6-thud-1", -24, 0.4);
  PLATES.at.forEach((t, i) => {
    add(t, "r6-toggle-1", -24, -0.3 + i * 0.3);
    add(t + 8, `r6-pop-${i + 1}`, -27, i * 0.3);
  });
  add(DIAL.cut, "r6-whoosh-3", -27, 0.5);
  DIAL.steps.forEach((t, i) => add(t, `r6-tap-${(i % 3) + 1}`, -27, Math.min(1, -0.4 + i * 0.25)));
  add(GOV.cut - 18, "r6-riser-1", -26);
  add(GOV.limit, "r6-check-2", -24);
  add(SHUT.close + 2, "r6-whoosh-2", -25, 0.3);
  add(SHUT.thud, "r6-thud-2", -18, -0.5);
  SHUT.labels.forEach((t, i) => add(t + 2, `r6-pop-${i + 1}`, -27, -0.2 + i * 0.3));
  pull(INBOX.pull, 0);
  ratchet(INBOX.start, INBOX.stops[2]!);
  stopsFx(INBOX.stops, "r6-notify-1", -21);
  pull(JACKPOT.pull, 1);
  ratchet(JACKPOT.start, JACKPOT.stops[2]!);
  stopsFx(JACKPOT.stops, "r6-notify-2", -20);
  add(JACKPOT.stops[2]! + 3, "r6-check-1", -23, 0.6);
  for (let i = 0; i < 16; i++) add(JACKPOT.pour + 4 + i * 3, `r6-pop-${(i % 3) + 1}`, -30 - (i % 2), Math.round((((i * 3) % 7) / 7 - 0.4) * 10) / 10);
  add(REPLY.pop, "r6-msg-sent-1", -21);
  add(REPLY.pop + 6, "r6-notify-1", -24, 0.7);
  add(BRAND.turn, "r6-whoosh-1", -24, -0.2);
  for (let i = 0; i < 6; i++) add(BRAND.turn + 6 + i * 3, `r6-tap-${(i % 3) + 1}`, -31, Math.round((i * 0.15 - 0.3) * 10) / 10);
  add(OFFER.turn, "r6-whoosh-2", -24, 0.2);
  for (let i = 0; i < 6; i++) add(OFFER.turn + 6 + i * 3, `r6-tap-${(i % 3) + 1}`, -31, Math.round((i * 0.15 - 0.2) * 10) / 10);
  add(OFFER.url, "r6-pop-2", -25);
  add(OFFER.kare + 8, "r6-check-1", -26);
  return cues.filter((c) => c.t < DURATION / 30).sort((a, b) => a.t - b.t);
};

import { BRAND, BURST, DURATION, FIX, FORCE, HOOK, INV, LAST, OFFER, SAFE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  add(0, "r6-room-1", -29);
  add(HOOK.glide, "r6-whoosh-1", -27, -0.2);
  add(FORCE.move, "r6-whoosh-3", -26, -0.4);
  [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => add(FORCE.list + i * 2 + 2, `r6-tap-${(i % 3) + 1}`, -31, -0.4 + i * 0.12));
  add(FORCE.press - 4, "r6-riser-1", -26, -0.3);
  add(FORCE.buckle, "r6-thud-2", -19, -0.5);
  add(FORCE.buckle + 1, "r6-click-2", -25, -0.8);
  [0, 1, 2].forEach((i) => add(BURST.tremble + 8 + i * 6, `r6-tap-${(i % 3) + 1}`, -32, -0.6 + i * 0.2));
  add(BURST.at - 1, "r6-whoosh-2", -22, -0.2);
  add(BURST.at, "r6-spam-1", -18);
  add(BURST.at + 1, "r6-thud-1", -19, -0.6);
  [0, 1, 2, 3].forEach((i) => add(BURST.at + 16 + i * 4, `r6-tap-${(i % 3) + 1}`, -29, -0.3 + i * 0.2));
  add(INV.lift, "r6-whoosh-1", -25, 0.3);
  add(INV.land, "r6-spam-2", -18, -0.3);
  add(INV.land + 1, "r6-thud-2", -20, -0.7);
  add(FIX.cut, "r6-whoosh-3", -25, 0.4);
  FIX.p.forEach((t, i) => add(t + 6, `r6-whoosh-${(i % 3) + 1}`, -28, 0.2 + i * 0.2));
  FIX.click.forEach((t, i) => {
    add(t, `r6-click-${(i % 2) + 1}`, -23, i * 0.3);
    add(t + 3, `r6-check-${(i % 2) + 1}`, -26, i * 0.3);
  });
  add(SAFE.cam + 4, "r6-whoosh-2", -27, 0.2);
  add(SAFE.grab, "r6-tap-2", -28);
  add(SAFE.drop, "r6-thud-1", -23, 0.4);
  add(SAFE.tag, "r6-pop-2", -24, 0.2);
  add(SAFE.tag + 3, "r6-check-2", -26, 0.4);
  add(LAST.cam + 6, "r6-whoosh-1", -27, 0.5);
  add(LAST.click, "r6-click-1", -21, 0.6);
  add(LAST.click + 5, "r6-notify-1", -20);
  add(BRAND.pull + 14, "r6-whoosh-3", -27, 0.3);
  add(BRAND.card, "r6-send-2", -25, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.cut, "r6-whoosh-2", -24, 0.4);
  add(OFFER.cut + 3, "r6-pop-3", -24, -0.2);
  add(OFFER.free, "r6-pop-1", -28, 0.3);
  add(OFFER.url, "r6-click-1", -24, 0.2);
  add(OFFER.pay, "r6-pop-2", -28, 0.5);
  add(DURATION - 30, "r6-click-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["table", 0, "Top-down over a wooden table in warm light: the blue Inbox puzzle box lid fills the top, the half-built Inbox picture puzzle below it with its right column missing, loose pieces and an invoice piece on the table, and a hand already carrying a big red willowrig.co piece toward the hole."],
    ["force", HOOK.glide, "Glide onto the hole: the hand pushes the oversized red main domain piece over the hole, a stack of envelopes for the whole list drops onto it, and it is pressed down."],
    ["fit-nahi", FORCE.buckle, "The piece cannot fit: it buckles with a crease, the neighbours lift, the table shakes and the puzzle trembles."],
    ["bikhar", BURST.at, "The puzzle bursts apart: every piece flies off with spin and lift, envelopes scatter, the camera pulls back over the mess."],
    ["spam", INV.cam, "The camera drops to a red SPAM tray full of face-down pieces; the invoice piece to Maya Chen flips through the air and lands on the pile."],
    ["sahi-tareeka", FIX.cut, "Hard cut to the clean puzzle, everything placed except the right column, spare pieces at the sides and the box at the bottom."],
    ["pieces", FIX.p[0], "Close on the right column: the hand brings the Sending domains piece, then Roz thoda warm-up, then Daily limit, each hovering readable and clicking into its hole."],
    ["box", SAFE.cam, "Down to the open box: the hand lifts the red willowrig.co piece into the box and a green Safe tag lands on it."],
    ["reply", LAST.cam, "Up to the last hole in Priya's row: the green Reply piece clicks in and a reply card from Priya Nair rises: Haan, kal baat karein?"],
    ["mailinfra", BRAND.pull + 14, "Pull back to the finished Inbox picture; a printed Mailinfra card with three healthy sending domains and warm-up on slides in."],
    ["offer", OFFER.cut, "Cut to the box lid with the Inbox picture: a sticker lands and prints Free mein start karo., mailinfra.co underlined and Paise tab, jab kaam kare. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

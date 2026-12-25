import { CROWD, DOMAIN, DURATION, EQUIP, HOOK, INVOICE, NEWDOMAIN, OFFER, POSTURE, READ, REPLAY, REPLY, ROLL, SLOWMO, SPAM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.push, "r6-whoosh-1", -28, -1);
  add(HOOK.tag, "r6-pop-1", -26);
  add(READ.cut - 2, "r6-whoosh-2", -27);
  add(READ.lower, "12-wipe", -27);
  add(POSTURE.cut - 2, "r6-whoosh-3", -27, 0.4);
  add(POSTURE.lower, "12-wipe", -27, 0.5);
  add(POSTURE.tri - 4, "r6-marker-short-1", -26);
  add(POSTURE.tri + 8, "r6-marker-short-2", -27, 0.4);
  add(DOMAIN.cut - 2, "r6-whoosh-1", -26, -0.5);
  add(DOMAIN.ring, "r6-marker-1", -25);
  add(DOMAIN.slab, "r6-spam-1", -20);
  add(DOMAIN.slab + 1, "r6-thud-1", -22);
  add(DOMAIN.hit, "r6-tap-2", -20, -1);
  add(DOMAIN.hit + 1, "05-tick", -24, -2);
  add(CROWD.cut, "r6-room-1", -24, -0.5);
  add(CROWD.cover, "r6-whoosh-3", -27, -1);
  add(SPAM.cut - 2, "r6-whoosh-2", -26, -0.6);
  add(SPAM.splash, "11-plop", -18);
  add(SPAM.splash, "r6-thud-2", -20, -0.8);
  add(SPAM.splash + 2, "r6-spam-2", -21);
  INVOICE.plops.forEach((p, i) => {
    add(p, "11-plop", -21, -0.5 + i * 0.4);
    add(p + 1, `r6-spam-${(i % 2) + 1}`, -27, i * 0.3);
  });
  add(INVOICE.lower, "12-wipe", -26);
  add(REPLAY.at - 11, "15-sweep", -21);
  add(REPLAY.at - 2, "r6-whoosh-1", -24, 0.6);
  add(REPLAY.aim, "r6-marker-short-3", -27);
  add(NEWDOMAIN.cut + 3, "r6-pop-2", -24);
  add(NEWDOMAIN.ring, "r6-marker-2", -25);
  add(NEWDOMAIN.warm + 2, "r6-toggle-1", -26);
  add(NEWDOMAIN.warm + 42, "r6-check-1", -24);
  add(NEWDOMAIN.practice + 11, "r6-whoosh-2", -32, 1);
  add(NEWDOMAIN.practice + 33, "r6-whoosh-2", -32, 0.6);
  add(SLOWMO.cut + 2, "12-wipe", -27, -0.5);
  add(SLOWMO.hit, "r6-tap-3", -21, -3);
  add(ROLL.cut, "r6-riser-1", -26);
  add(ROLL.drop, "15-clunk", -18);
  add(ROLL.drop + 1, "10-swell", -18);
  add(ROLL.drop + 2, "r6-check-2", -22);
  add(REPLY.card, "r6-notify-1", -22);
  add(REPLY.msg, "r6-pop-3", -26);
  add(EQUIP.cut - 2, "r6-whoosh-3", -25);
  [0, 1, 2].forEach((i) => add(EQUIP.cut + 10 + i * 6, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(EQUIP.lower, "12-wipe", -25);
  OFFER.plates.forEach((p, i) => add(p, "06-slide", -24, i * 0.3));
  add(OFFER.plates[3] + 4, "10-chime", -22);
  add(OFFER.plates[3] + 6, "10-swell", -24);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["quiet-please", 0, "Golden hour on the green: the marshal's QUIET PLEASE paddle in front of Sam over a putt; the camera dollies in as the ball gets a COLD EMAIL tracker tag."],
    ["subject-line", READ.cut, "Macro on the ball, printed with the subject line; lower third LOVELY SUBJECT LINE."],
    ["posture", POSTURE.cut, "Sam over the ball; gold telestrator triangle and eye line; lower third BEAUTIFUL POSTURE."],
    ["main-domain", DOMAIN.cut, "Ground-level macro on the putter stamped willowrig.co; red ring, MAIN DOMAIN slab, then the stroke."],
    ["crowd", CROWD.cut, "The gallery behind the ropes covers its eyes."],
    ["into-spam", SPAM.cut, "High camera: the red tracer breaks off the green into the pond tagged SPAM; splash; IN THE SPAM slab."],
    ["invoices", INVOICE.cut, "Camera drifts to the pond: three balls tagged INVOICE roll in after it; lower third willowrig.co."],
    ["replay", REPLAY.at, "Replay wipe to a warmer second green; crane down to the ball and the gold aim line to the INBOX flag."],
    ["new-domain", NEWDOMAIN.cut, "Macro on a brass putter stamped trywillowrig.com; DIFFERENT DOMAIN slab; practice strokes and the WARM-UP meter fills to READY."],
    ["slow-mo", SLOWMO.cut, "SLO-MO chip, Sam's unhurried stroke."],
    ["roll", ROLL.cut, "Tracking dolly behind the rolling ball along a gold tracer into the cup; INBOX slab; gallery erupts."],
    ["reply", REPLY.cut, "Broadcast reply card from Priya Nair: We're in. When can we start?"],
    ["equipment", EQUIP.cut, "Close on the caddie bag filling the frame: three big headcovers with sending domain tags and the hero Mailinfra panel, EQUIPMENT BY with the logo."],
    ["offer", OFFER.cut, "The course leaderboard: plates slide in START FREE, mailinfra.co, PAY ONCE, IT WORKS.; the gallery cheers."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

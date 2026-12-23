import { BLOCKED, CHECK, DURATION, HOOK, INSTALL, INVOICE, LOCK, MAKER, OFFER, REPLY, SETUP, SPAM, STOP, TEASE, TREE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-spam-1", -21, -0.4);
  add(HOOK.ok, "r6-click-1", -23);
  add(HOOK.send, "r6-click-2", -23, 0.2);
  add(HOOK.fly, "r6-send-1", -22);
  add(HOOK.stall, "r6-tap-2", -28, -0.8);
  add(SPAM.hit, "r6-thud-1", -18);
  add(SPAM.hit + 1, "r6-spam-1", -20);
  add(SPAM.fall + 3, "r6-whoosh-3", -26, 0.5);
  add(SPAM.fall + 21, "r6-tap-1", -27, -0.6);
  add(SPAM.close, "r6-whoosh-2", -26, -0.6);
  add(SPAM.ok, "r6-click-1", -21, -0.2);
  add(BLOCKED.hit, "r6-thud-2", -17, -0.3);
  add(BLOCKED.hit + 1, "r6-spam-2", -19, -0.4);
  add(BLOCKED.bar, "r6-thud-1", -21, 0.8);
  add(BLOCKED.close, "r6-whoosh-2", -25, -0.8);
  add(BLOCKED.ok, "r6-click-2", -21, -0.4);
  add(INVOICE.hit, "r6-thud-2", -16, -0.9);
  add(INVOICE.hit + 1, "r6-spam-1", -17, -0.8);
  add(INVOICE.slide, "r6-whoosh-3", -26);
  add(INVOICE.bounce, "r6-tap-3", -24, -1);
  add(INVOICE.reach - 6, "r6-whoosh-1", -23, 0.6);
  add(STOP.cut, "r6-cap-1", -22, -0.6);
  add(STOP.slide, "r6-whoosh-3", -25, 0.4);
  add(STOP.click, "r6-click-1", -20, 0.4);
  add(TREE.open, "r6-whoosh-2", -22);
  TREE.rows.forEach((at, i) => add(at - 2, `r6-tap-${i + 1}`, -27, i * 0.4));
  add(TREE.climb, "r6-whoosh-1", -23, -0.6);
  add(TREE.root, "r6-thud-2", -16, -0.6);
  add(TREE.root + 1, "r6-spam-2", -18, -0.9);
  add(CHECK.cut, "r6-whoosh-3", -25, -0.4);
  for (let i = 0; i < 6; i++) add(CHECK.good + 1 + i * 2, `r6-key-${(i % 4) + 1}`, -29, (i % 3) * 0.2);
  add(CHECK.good + 13, "r6-check-1", -23);
  for (let i = 0; i < 7; i++) add(CHECK.bad + 1 + i * 2, `r6-key-${(i % 4) + 1}`, -29, (i % 3) * -0.2);
  add(CHECK.bad + 16, "r6-spam-2", -19, -0.2);
  add(SETUP.cut, "r6-pop-1", -25);
  add(SETUP.tap, "r6-click-1", -23, 0.3);
  add(SETUP.tap + 6, "r6-click-2", -23, 0.3);
  add(SETUP.open, "r6-whoosh-3", -24, 0.6);
  INSTALL.rows.forEach(([a, b], i) => {
    for (let q = 1; q < 9; q += 2) add(a + ((b - a) * q) / 9, `r6-tap-${(q % 3) + 1}`, -30, i * 0.3 + q * 0.05);
    add(b, `r6-check-${(i % 2) + 1}`, -23, i * 0.4);
  });
  add(LOCK.cut, "r6-whoosh-3", -26, -0.3);
  add(LOCK.snap, "r6-cap-1", -19);
  add(LOCK.snap, "r6-thud-1", -21, 0.6);
  add(TEASE.tab, "r6-notify-1", -25, -0.6);
  add(TEASE.dip, "r6-whoosh-2", -24, -1);
  add(TEASE.rise, "r6-thud-2", -17, -0.7);
  add(REPLY.turn, "r6-notify-2", -19);
  add(REPLY.turn + 1, "r6-pop-2", -24, 0.4);
  add(REPLY.ok, "r6-click-1", -23, 0.5);
  MAKER.rows.forEach((at, i) => {
    add(at, `r6-check-${(i % 2) + 1}`, -24, i * 0.4);
  });
  add(OFFER.free, "r6-pop-1", -25);
  add(OFFER.start, "r6-pop-2", -25, 0.3);
  add(OFFER.url, "r6-send-2", -23);
  add(OFFER.pay, "r6-pop-3", -26);
  add(OFFER.when, "r6-pop-1", -26, 0.4);
  add(OFFER.finish, "r6-click-2", -21);
  add(OFFER.finish + 2, "r6-check-1", -23, 0.4);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "An old beige computer fills the frame at night: a hero Error dialog says Spam folder and the pixel pointer clicks OK on it."],
    ["send-again", HOOK.gone, "Behind it a New email to Nora Lind from sam@willowrig.co is sent; the envelope travels and stalls halfway."],
    ["spam-folder", SPAM.hit, "The Spam folder error thumps in, the envelope slides into a red folder."],
    ["first-ok", SPAM.close, "Lights out except the OK button: close on the pointer pressing it."],
    ["sender-blocked", BLOCKED.front, "A bigger error lands: Sender blocked, a red barrier drops over willowrig.co."],
    ["second-ok", BLOCKED.close, "The same close press from the other side."],
    ["invoice-failed", INVOICE.front, "The biggest error, solid red: Invoice failed, the invoice bounces off a wall and the room turns red."],
    ["stop", STOP.cut, "The pointer freezes a hair from OK, then slides across to Details and clicks it."],
    ["one-domain", TREE.open, "The window unfolds into a tree: Cold email, Invoices and Hiring hang from one line that runs red up to willowrig.co."],
    ["computer-fine", CHECK.cut, "Wide on the whole computer with a system check: Computer theek hai in green, then a push in as Setup kharab hai is typed in red."],
    ["run-setup", SETUP.cut, "The pointer double clicks the Mailinfra setup icon."],
    ["install", INSTALL.cut, "Three sending domains install one after another with chunky bars that warm from amber to green."],
    ["locked", LOCK.cut, "The main domain folder holds Invoices and Hiring; a padlock snaps shut and the pointer backs off."],
    ["brace", TEASE.cut, "An hourglass turns, a Naya popup tab blinks, the pointer trembles, the screen dips and a sealed popup slams in."],
    ["reply", REPLY.turn, "It turns green: Reply from Nora Lind, Loved this. Call me tomorrow? The sticky note falls off the monitor."],
    ["mailinfra", MAKER.cut, "The Mailinfra page: the pointer ticks Alag domains, Warm-up on, Main domain safe."],
    ["offer", OFFER.cut, "The last wizard page at hero size: Free mein start karo, mailinfra.co, Paise tab, jab kaam kare, and the pointer presses Finish."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

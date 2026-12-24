import { BRAND, DAILY, DURATION, FEED, HOOK, INTRO, INVOICE, JAM, KHAT, MAIN, NEW, OFFER, REPLY, SHAKE, SLOTS, SPAM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(2, "r6-spam-2", -24, -0.6);
  add(HOOK.cut, "r6-whoosh-1", -26, 0.4);
  add(INTRO.push, "r6-whoosh-2", -27, -0.3);
  add(INTRO.key, "r6-key-1", -30);
  add(INTRO.press, "r6-click-1", -25);
  [0, 1, 2, 3, 4, 5, 6].forEach((i) => add(INTRO.type + i * 3, `r6-key-${(i % 4) + 1}`, -33, -0.4 + i * 0.12));
  add(FEED.cut, "r6-whoosh-3", -26, -0.5);
  add(FEED.stack + 14, "r6-tap-1", -28, -0.8);
  add(FEED.cram, "r6-thud-1", -22, -0.6);
  add(FEED.cram + 6, "r6-tap-2", -28, -1);
  add(FEED.all, "r6-whoosh-1", -25, 0.2);
  [0, 1, 2, 3, 4, 5].forEach((i) => add(FEED.spin + i * 5, `r6-toggle-1`, -31, -0.8 + i * 0.25));
  add(JAM.push, "r6-riser-1", -28, -0.5);
  add(JAM.catch, "r6-thud-2", -18, -0.4);
  add(JAM.catch + 1, "r6-tap-3", -26, -1);
  add(SHAKE.cut, "r6-whoosh-2", -27, 0.3);
  add(SHAKE.rock, "r6-thud-1", -21, -1);
  add(SHAKE.rock + 6, "r6-tap-1", -29, -0.5);
  add(SHAKE.rock + 12, "r6-tap-2", -30, -0.3);
  add(SHAKE.hit, "r6-thud-2", -16, -0.8);
  add(SHAKE.still, "r6-tap-3", -31, 0.6);
  add(INVOICE.cut, "r6-whoosh-3", -27, 0.2);
  add(INVOICE.move, "r6-toggle-1", -30, -0.6);
  add(INVOICE.stuck, "r6-thud-1", -19, 0.3);
  add(INVOICE.pull, "r6-whoosh-1", -27, -0.2);
  [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => add(INVOICE.labels + k * 3, `r6-pop-${(k % 3) + 1}`, -32, -0.5 + k * 0.1));
  add(INVOICE.one, "r6-spam-1", -24, -0.8);
  add(SPAM.cut, "r6-whoosh-2", -27, -0.4);
  add(SPAM.trust, "r6-spam-2", -22, -0.3);
  add(SPAM.off, "r6-spam-1", -16);
  add(SPAM.off + 1, "r6-thud-2", -18, -1);
  add(NEW.cut, "r6-whoosh-3", -24, 0.6);
  add(NEW.on, "r6-click-2", -26);
  add(NEW.on + 3, "r6-click-1", -29, 0.5);
  add(NEW.on + 5, "r6-toggle-1", -26, 0.4);
  add(SLOTS.push, "r6-whoosh-1", -28, 0.5);
  SLOTS.names.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(DAILY.cut, "r6-whoosh-2", -27, 0.6);
  add(DAILY.feed + 14, "r6-tap-2", -28, 0.4);
  add(DAILY.wide, "r6-whoosh-3", -29, 0.3);
  DAILY.days.forEach((t, i) => {
    add(t - 4, "r6-pop-2", -28, 0.2 + i * 0.3);
    add(t + 16, `r6-tap-${(i % 3) + 1}`, -26, i * 0.25);
  });
  add(MAIN.pan, "r6-whoosh-1", -26, -0.2);
  add(MAIN.lock, "r6-click-1", -22, -0.6);
  add(MAIN.tag, "r6-check-1", -24);
  add(KHAT.cut, "r6-whoosh-2", -26, 0.2);
  add(KHAT.turn, "r6-toggle-1", -28, -0.3);
  add(KHAT.turn + 10, "r6-toggle-1", -29, 0);
  add(KHAT.drop + 10, "r6-thud-1", -17, 0.4);
  add(REPLY.flap, "r6-click-2", -26, 0.3);
  add(REPLY.rise, "r6-notify-1", -20);
  add(REPLY.tick, "r6-check-2", -23, 0.5);
  add(BRAND.cut, "r6-whoosh-3", -25, 0.4);
  add(BRAND.tag + 10, "r6-tap-1", -27, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.cut, "r6-whoosh-1", -24, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-marker-2", -30);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["jammed", 0, "Close on a red office vending machine at night: an email packet marked willowrig.co hangs stuck on its coil, the invoice packet stuck beside it, the panel blinks SPAM in red."],
    ["the-machine", HOOK.cut, "Hard cut to the whole machine, calm and lit, header REPLIES; push to the panel, a letter key and the big Replies button are pressed and the display types REPLIES."],
    ["whole-list", FEED.cut, "Close on the emails-in slot: a fat bundle of envelopes banded willowrig.co, tagged poori list, is crammed into the slot, which glows red."],
    ["all-at-once", FEED.all, "Cut to the glass: every coil spins at once and every packet lurches forward."],
    ["stuck", JAM.push, "Push into one coil: the packet creeps to the edge, tips and catches, hanging on the coil; the light buzzes and the display blinks Stuck."],
    ["shake-hit", SHAKE.cut, "The whole machine rocks, then a thump lands on the glass with impact rings; the packet only sways."],
    ["invoice", INVOICE.cut, "The neighbouring coil turns and the invoice packet tips and gets stuck beside the email."],
    ["one-domain", INVOICE.pull, "Pull back to the glass: every shelf label lights red with the same willowrig.co, then pulses together."],
    ["spam", SPAM.cut, "Pull back to the whole machine: the display reads SPAM in red, the REPLIES header flickers out letter by letter, the glass goes red."],
    ["new-machine", NEW.cut, "Hard cut to a new teal machine in the dark; its tubes flicker on and the header lights REPLIES."],
    ["one-coil-each", SLOTS.push, "Push to the glass: three rows, each shelf strip lights with its own sending domain, a few packets per coil."],
    ["a-few-a-day", DAILY.cut, "Close on the slot: three envelopes banded roz thoda slide in; pull back as the display steps Mon, Tue, Wed, one pip a day, one packet dropping per day."],
    ["main-domain", MAIN.pan, "Pan right off the machine to a locked wall cabinet holding the willowrig.co packet, main domain, invoices and team mail; the padlock shuts and a green safe tag swings."],
    ["khat", KHAT.cut, "Back on the new machine: the trywillowrig.com coil turns slowly, the packet tips and drops with a clunk."],
    ["reply", REPLY.follow, "Follow it down to the tray: the flap swings open and a reply rises out, Priya Nair, Haan, kal call karein?, with a green tick."],
    ["mailinfra", BRAND.cut, "Pull back: a Mailinfra machine check tag swings onto the glass with three sending domains Healthy, warm-up on and a daily limit."],
    ["offer", OFFER.cut, "Tilt up to the lit header, which now reads Free mein start karo, mailinfra.co underlined, Paise tab, jab kaam kare."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

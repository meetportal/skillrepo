import { AD, BASE, CONT, COVER, DOMAINS, DURATION, FINAL, HOME, INVOICES, JAIL, LAUNCH, SPAM, TRAIN, TURN_LEN, TWIST } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const pops = ["r6-pop-1", "r6-pop-2", "r6-pop-3"];
  let k = 0;
  const cap = (frame: number) => {
    add(frame, pops[k % 3]!, -28, ((k % 4) - 1.5) * 0.3);
    k++;
  };
  const turn = (frame: number, name: string, pitch = 0) => {
    add(frame, name, -20, pitch);
    add(frame + 8, "07-sheet", -27, pitch);
    add(frame + TURN_LEN - 2, "06-slide", -30);
  };
  const move = (frame: number, i: number) => add(frame, `r6-whoosh-${(i % 3) + 1}`, -30, -0.4 - (i % 2) * 0.3);

  add(0, "07-rustle", -30);
  cap(COVER.our);
  move(COVER.great - 8, 0);
  cap(COVER.great);
  add(COVER.kind - 2, "11-pop", -26);
  cap(COVER.kind);
  move(COVER.ready - 6, 1);
  add(COVER.ready, "07-slap", -22);
  add(COVER.save, "09-ding", -24);

  turn(TWIST.turn, "06-flip");
  cap(TWIST.but + 4);
  move(TWIST.turn + TURN_LEN + 2, 2);
  cap(LAUNCH.it);
  add(LAUNCH.flies, "11-whoosh", -19);
  add(LAUNCH.flies + 2, "08-launch", -23);
  add(LAUNCH.main, "10-tick-hi", -28);
  move(INVOICES.same - 4, 0);
  cap(INVOICES.same);
  move(SPAM.one - 9, 1);
  cap(SPAM.one);
  add(SPAM.thud - 9, "14-whoosh", -26, -0.5);
  add(SPAM.thud, "06-stamp", -16);
  add(SPAM.thud, "09-thud", -17);
  add(SPAM.thud + 2, "r6-spam-1", -24);
  move(JAIL.nobody - 7, 2);
  cap(JAIL.nobody);
  add(JAIL.nobody + 20, "15-clunk", -18);
  add(JAIL.nobody + 21, "11-lock1", -22);
  cap(JAIL.not);
  move(JAIL.end - 28, 0);

  turn(BASE.turn, "09-flip");
  cap(BASE.next + 4);
  move(BASE.secret, 1);
  add(BASE.secret + 4, "05-sub", -26);
  cap(DOMAINS.separate);
  add(DOMAINS.separate, "r6-toggle-1", -26);
  add(DOMAINS.domains, "12-click", -27);
  add(DOMAINS.domains + 12, "r6-click-1", -27, 0.4);
  move(DOMAINS.built - 3, 2);
  cap(DOMAINS.built);
  add(DOMAINS.cold, "14-buzz", -29);
  add(TRAIN.each, "12-thump", -24);
  cap(TRAIN.each);
  add(TRAIN.each + 4, "15-whir", -32);
  cap(TRAIN.before);
  move(HOME.and - 6, 0);
  cap(HOME.and);
  add(HOME.stays, "10-swell", -25);
  add(HOME.stays + 4, "05-bloom", -22);
  add(HOME.safe, "10-chime", -26);

  turn(FINAL.turn, "13-flip");
  cap(FINAL.final + 2);
  add(FINAL.final + 20, "r6-whoosh-2", -24);
  cap(FINAL.reply - 4);
  add(FINAL.lands, "08-land", -20);
  add(FINAL.lands + 2, "r6-notify-1", -24);
  add(FINAL.lands + 6, "11-pop", -25, 0.5);
  move(CONT.to - 4, 1);
  cap(CONT.to);
  cap(CONT.on);
  add(CONT.on + 2, "11-bell", -24);
  add(CONT.on + 16, "11-bell", -26, 0.5);

  turn(AD.turn, "06-flip", -0.5);
  add(AD.turn + TURN_LEN + 4, "r6-riser-1", -26);
  move(AD.base - 4, 2);
  add(AD.start, "05-sting", -24);
  add(AD.url + 2, "r6-marker-1", -26);
  add(AD.works, "r6-marker-short-1", -27);
  add(AD.works + 4, "r6-check-1", -26);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "cover", from: 0, to: COVER.great - 9, what: "A real printed comic lies closed on a walnut desk: MAILINFRA COMICS masthead, ISSUE ONE corner box, a teaser burst THE DAY THE INVOICES VANISHED!, and the caped envelope hero striking a pose on a halftone sunburst; the caption Our hero is a cold email pops in." },
  { id: "emblem", from: COVER.great - 8, to: COVER.kind - 9, what: "The camera dives onto the hero's chest emblem, a yellow label reading QUICK QUESTION ABOUT ONBOARDING, with the caption Great subject line!" },
  { id: "kind", from: COVER.kind - 8, to: COVER.ready - 7, what: "The camera slides to the hero's speech balloon, Hi Priya! Loved your talk on onboarding., and the caption Kind words." },
  { id: "ready", from: COVER.ready - 6, to: TWIST.turn - 1, what: "Pull out to the whole cover: the hero raises a fist with a TING!, and a red ribbon READY TO SAVE THE DAY! slaps across the bottom." },
  { id: "cover-turn", from: TWIST.turn, to: TWIST.turn + TURN_LEN, what: "The cover turns as a sliced page curl and the first page is revealed underneath." },
  { id: "launch", from: TWIST.turn + TURN_LEN + 1, to: INVOICES.same - 5, what: "Dive into the first tall panel: at night the hero crouches on the willowrig.co tower and launches with a WHOOSH!; captions But there's a twist... and It flies out from the company's main domain., the sign flares on main domain." },
  { id: "invoices", from: INVOICES.same - 4, to: SPAM.one - 10, what: "Pan to the next panel: a cutaway of the same building, a willowrig.co plaque on the wall and invoice envelopes at work; caption The same one the invoices use." },
  { id: "spam", from: SPAM.one - 9, to: JAIL.nobody - 8, what: "Dive into a red sunburst panel: the hero flies in, a rubber stamp slams a big red SPAM impression across the panel with a THUD! and a camera shake, the hero flattened and dizzy." },
  { id: "jail", from: JAIL.nobody - 7, to: JAIL.end - 29, what: "Pan to the last panel: invoice envelopes sit in a dark cell as iron bars drop with a CLANK!; captions Nobody's mail gets through. and Not even the invoices." },
  { id: "page-one", from: JAIL.end - 28, to: BASE.turn - 1, what: "Pull out to the whole page, the SPAM stamp visible across it." },
  { id: "base-turn", from: BASE.turn, to: BASE.turn + TURN_LEN, what: "Page turn to the next page." },
  { id: "secret-base", from: BASE.turn + TURN_LEN + 1, to: DOMAINS.separate - 7, what: "Dive into a tall cutaway: a hill at night hides a secret base, caption Next issue: a secret base., a control room with the Mailinfra console screen." },
  { id: "hangars", from: DOMAINS.separate - 6, to: DOMAINS.built - 4, what: "Pan down through three hangars whose signs light up one by one: trywillowrig.com, getwillowrig.io, willowrig.email, envelope recruits jogging, lifting and skipping slowly; caption Separate domains,." },
  { id: "console", from: DOMAINS.built - 3, to: TRAIN.each - 1, what: "Up to the control room: the Mailinfra screen with three green ticks and a red COLD EMAIL ONLY sign lighting; caption built for cold email only." },
  { id: "training", from: TRAIN.each, to: HOME.and - 7, what: "Hard cut into the training panel: a big pace meter with its needle resting in the slow zone above a recruit jogging on a treadmill; captions Each one trains slowly... and ...before its first mission." },
  { id: "home-safe", from: HOME.and - 6, to: HOME.safe + 8, what: "Pan down to the willowrig.co office: a shield dome closes over it with a VWOOM! and shimmers on safe, invoices waving inside; caption And the main domain stays home, safe." },
  { id: "final-turn", from: HOME.safe + 9, to: FINAL.turn + TURN_LEN, what: "Pull out and turn to the final page." },
  { id: "reply", from: FINAL.turn + TURN_LEN + 1, to: CONT.to - 5, what: "A sunrise splash page: captions Final page. and A reply lands.; a reply envelope marked RE: swoops into the hero's hands with a FWUMP!, and Noah Bennett's balloon reads Perfect timing. We're stuck on onboarding. Got time for a call?" },
  { id: "continued", from: CONT.to - 4, to: AD.turn - 13, what: "Move to the bottom of the splash: a red phone rings RIIING! beside the caption boxes To be continued... and ...on a call." },
  { id: "ad-turn", from: AD.turn - 12, to: AD.turn + TURN_LEN, what: "Pull out and turn the last page to the inside back cover." },
  { id: "back-ad", from: AD.turn + TURN_LEN + 1, to: AD.start - 3, what: "A vintage mail-order ad: Mailinfra logo, BUILD YOUR OWN SECRET BASE!, the hero beside three hangar doors with green ticks, Mailinfra builds the base for you." },
  { id: "cta", from: AD.start - 2, to: DURATION - 1, what: "The camera settles on the clip-out coupon: START FREE, mailinfra.co circled in red marker, PAY ONCE IT WORKS. ticked, scissors and a pencil on the desk below; slow push to the end." },
];

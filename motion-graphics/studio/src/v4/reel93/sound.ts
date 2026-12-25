import { DURATION, END, FAST, HOOK, PLAY, REPLY, SAFE, SHUFFLE, SLOW, SPAM, TRICK } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(HOOK.drop + 6, "15-thunk", -21);
  add(HOOK.lift, "r6-whoosh-1", -28, 0.3);
  add(HOOK.label, "05-bloom", -25);
  add(HOOK.down + 8, "15-thunk", -23, -0.4);
  SHUFFLE.forEach((s, i) => {
    const fast = s.at >= FAST.f2;
    add(s.at + Math.round(s.dur / 2), fast ? `r6-whoosh-${(i % 3) + 1}` : "06-slide", fast ? -27 : -26, ((i * 5) % 4) * 0.3 - 0.45);
  });
  add(FAST.f1 - 6, "r6-riser-1", -24);
  add(SPAM.lift - 4, "r6-whoosh-3", -26, -0.5);
  add(SPAM.cut, "r6-spam-1", -18);
  add(SPAM.cut + 1, "09-thud", -21);
  add(SPAM.open, "11-click", -24);
  add(SPAM.sorry, "08-fail", -27);
  add(SPAM.close + 6, "11-lock1", -26);
  add(TRICK.cut, "r6-thud-1", -24);
  add(TRICK.liftL, "r6-whoosh-1", -27);
  add(TRICK.liftR, "r6-whoosh-2", -27, 0.4);
  add(TRICK.flipL + 7, "06-flip", -24);
  add(TRICK.flipR + 7, "09-flip", -24, 0.3);
  add(TRICK.glint + 4, "10-chime", -27);
  add(TRICK.out + 4, "r6-whoosh-3", -24, -0.3);
  add(SAFE.lift, "r6-whoosh-1", -27, -0.3);
  add(SAFE.carry + 6, "15-whoosh", -24);
  add(SAFE.lower, "11-squish", -26);
  add(SAFE.domeLand, "09-ding", -22);
  add(SAFE.plaque + 4, "r6-check-1", -25);
  add(PLAY.cut, "r6-thud-2", -25);
  PLAY.slides.forEach((t, i) => add(t + 8, "06-slide", -25, i * 0.4 - 0.4));
  add(PLAY.warm[0], "10-swell", -26);
  add(PLAY.glow, "10-green", -26);
  SLOW.forEach((s) => add(s.at + 10, "06-slide", -28, -0.8));
  add(REPLY.lift1, "r6-whoosh-1", -27);
  add(REPLY.card1 + 4, "r6-notify-1", -22);
  add(REPLY.down1 + 9, "15-thunk", -27);
  add(REPLY.lift2, "r6-whoosh-2", -27, 0.3);
  add(REPLY.card2 + 4, "r6-notify-2", -22);
  add(REPLY.down2 + 9, "15-thunk", -27, 0.4);
  add(END.front + 2, "15-sweep", -25);
  add(END.plate, "r6-pop-2", -24);
  [0, 1, 2].forEach((i) => add(END.plate + 8 + i * 4, `r6-check-${(i % 2) + 1}`, -27, i * 0.3));
  add(END.cta, "10-chime", -23);
  add(END.url, "10-chime", -24, 1);
  add(END.pay, "r6-pop-3", -25);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Close on the street table at night: the willowrig.co brass cup tipped up by a hand, the glowing ball spilling light under its rim; the cup drops on the last word."],
    ["reveal", HOOK.lift, "The hand lifts the cup high: the glowing ball sits on the felt and reputation is lettered under it in gold."],
    ["shuffle", HOOK.down, "The cup comes down and the three cups trade places in arcs, slowly at first, then faster with motion smears, felt folds and a shaking camera."],
    ["still", FAST.stop, "The cups stop in a row, the camera eases in, the willowrig.co cup on the left."],
    ["empty", SPAM.lift - 4, "The willowrig.co cup lifts on an empty felt circle."],
    ["spam", SPAM.cut, "Hard cut to the red SPAM tin at the table edge: the lid flips open on the glowing ball, which dims on Sorry, then the lid shuts."],
    ["props", TRICK.cut, "Back on the table: the two plain cups lift on nothing, flip round to cardboard PROP backs and are thrown off the table; the willowrig.co cup gleams."],
    ["safe", SAFE.grip, "A hand carries the willowrig.co cup up off the table to a velvet cushion on a plinth; a glass dome drops over it and a brass plaque reads kept safe."],
    ["new cups", PLAY.cut, "Hard cut: three new cups engraved trywillowrig.com, getwillowrig.io and willowrig.email slide in, their bands glow warm and two trade places in one slow arc."],
    ["reply one", REPLY.lift1, "A hand lifts trywillowrig.com on a green glowing reply card that rises: Leah Morgan, This is timely. Free for a call?"],
    ["reply two", REPLY.lift2, "The other hand lifts getwillowrig.io on a second card: Victor Lin, Love it. Send me the details."],
    ["mailinfra", END.front, "The cups slide to the front with the cards, the hands open empty, and a brass Mailinfra plate rises with three ticked rows."],
    ["offer", END.cta, "The hands fan out to the corners while Start free, mailinfra.co and Pay once it works. are lettered on the felt in gold; hold to the end."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

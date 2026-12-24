import { DURATION, T } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-thud-1", -20, -1);
  add(T.domain, "r6-pop-1", -25);
  add(T.filter, "r6-whoosh-2", -23);
  add(T.slamShield, "r6-thud-2", -18, -1);
  add(T.fight, "r6-thud-1", -17, 0.5);
  add(T.fight + 2, "r6-whoosh-3", -22);
  add(T.charge + 10, "r6-riser-1", -24);
  add(T.list - 6, "r6-whoosh-1", -23, 0.4);
  add(T.oneDay, "r6-pop-2", -25);
  add(T.launch1, "r6-send-1", -21);
  add(T.block1, "r6-thud-2", -17);
  add(T.block1 + 1, "r6-spam-1", -22);
  add(T.again + 10, "r6-riser-1", -24, 0.6);
  add(T.again + 26, "r6-whoosh-2", -23, -0.4);
  add(T.launch2, "r6-send-2", -20);
  add(T.block2, "r6-thud-1", -16);
  add(T.block2 + 1, "r6-spam-2", -20);
  add(T.watch, "r6-whoosh-3", -24, -1);
  add(T.lock, "r6-check-1", -24, -1);
  add(T.lock + 4, "r6-click-2", -26);
  add(T.counter, "r6-thud-2", -18, 1);
  add(T.bash, "r6-thud-1", -16, -0.6);
  add(T.bash + 8, "r6-whoosh-1", -20, -0.8);
  add(T.wall, "r6-thud-2", -16, -1);
  add(T.wall + 1, "r6-spam-1", -18);
  add(T.ko, "r6-thud-1", -17, -1);
  add(T.invoices, "r6-whoosh-2", -25, 0.6);
  [0, 6, 12].forEach((d, i) => add(T.down + d, `r6-pop-${i + 1}`, -24, -0.5 + i * 0.3));
  add(T.round2, "r6-whoosh-3", -21);
  add(T.round2 + 2, "r6-thud-2", -19, 0.6);
  T.drops.forEach((at, i) => add(at, `r6-thud-${(i % 2) + 1}`, -22, 0.5 + i * 0.3));
  T.names.forEach((at, i) => add(at, `r6-check-${(i % 2) + 1}`, -24, i * 0.4));
  add(T.corner, "r6-whoosh-1", -25);
  add(T.ring - 4, "r6-pop-3", -26, 0.8);
  T.days.forEach((at, i) => add(at, "r6-toggle-1", -26, i * 0.4));
  T.jabs.forEach((at, i) => add(at, `r6-tap-${i + 1}`, -26, i * 0.3));
  add(T.limit, "r6-check-2", -23);
  add(T.lower, "r6-whoosh-2", -26, -0.5);
  add(T.lower + 8, "r6-toggle-1", -24, 0.6);
  add(T.clean, "r6-pop-1", -22, 0.8);
  add(T.slot, "r6-click-1", -24);
  add(T.reply, "r6-notify-1", -20);
  add(T.reply + 2, "r6-whoosh-1", -23, 0.6);
  add(T.perfect, "r6-thud-1", -18, 1);
  add(T.perfect + 3, "r6-notify-2", -21, 0.5);
  add(T.trainer, "r6-pop-2", -22);
  [6, 11, 16].forEach((d, i) => add(T.trainer + d, `r6-check-${(i % 2) + 1}`, -25, i * 0.3));
  add(T.cta, "r6-whoosh-3", -22);
  add(T.free - 4, "r6-thud-2", -19, 0.8);
  add(T.free + 2, "r6-pop-3", -23, 0.5);
  add(T.offer, "r6-check-1", -23, 0.6);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Face-off on a night rooftop: the envelope brawler willowrig.co squares up to the towering Spam Filter robot under ROUND ONE."],
    ["domain", T.domain, "Push in on the envelope as its name plate flashes."],
    ["filter", T.filter, "Whip to the robot; it slams its funnel shield."],
    ["fight", T.fight, "FIGHT! slams in over the wide shot."],
    ["big-move", T.charge, "The envelope charges a swirling ball of letters; move card THE WHOLE LIST, plate ALL IN ONE DAY."],
    ["blocked", T.block1, "The ball smashes on the shield, letters scatter, BLOCKED, the health bar drops."],
    ["again", T.again, "A bigger red ball with speed lines, AGAIN THE WHOLE LIST."],
    ["blocked-two", T.block2, "Blocked again, harder; the bar falls into the red."],
    ["watching", T.watch, "Close on the robot visor narrowing in red light."],
    ["flagged", T.lock, "A red reticle locks on the worried envelope, FLAGGED."],
    ["counter", T.counter, "COUNTER: the shield bash lands with a hit stop and the envelope flies."],
    ["spam-wall", T.wall, "It splats into the brick wall under a blazing SPAM neon sign and slides onto the spam pile."],
    ["ko", T.ko, "K.O. slams across the sign."],
    ["invoices", T.invoices, "The flap opens, three invoices fan out, drop onto the pile and get stamped SPAM."],
    ["round-two", T.round2, "Hard cut to dawn: ROUND TWO."],
    ["new-fighters", T.drops[0], "Three small envelope fighters drop in one after another."],
    ["names", T.names[0], "Their bars light up with the sending domain names as each one cheers."],
    ["bench", T.corner, "Pan to the corner: willowrig.co rests on the bench, SAFE ON THE BENCH, thumbs up."],
    ["small-moves", T.small, "Monday, Tuesday, Wednesday: one small jab each day, a gentle tap on the shield."],
    ["limit", T.limit, "DAILY LIMIT REACHED, the fighters bow."],
    ["no-block", T.noBlock, "The robot lowers its shield, the visor turns green, a clean jumping jab lands: NO BLOCK."],
    ["reply", T.slot, "The robot's chest slot glows and a reply from Priya Nair flies out: You win. Let's talk!"],
    ["perfect", T.perfect, "PERFECT, the fighters celebrate and the crowd cheers."],
    ["trainer", T.trainer, "The Mailinfra trainer card: three sending domains Healthy, warm-up on."],
    ["continue", T.cta, "Continue screen: START FREE, mailinfra.co, You only pay once it's working, the ring timer draining over the cheering fighters."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

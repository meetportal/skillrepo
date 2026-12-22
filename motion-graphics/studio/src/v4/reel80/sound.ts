import { DURATION, T, w } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-whoosh-3", -22, -1);
  add(2, "r6-spam-1", -20);
  add(T.menu, "r6-click-2", -24, 0.6);
  add(T.press, "r6-click-1", -23);
  add(T.press + 2, "r6-pop-1", -25, 0.8);
  add(T.press + 17, "r6-tap-1", -28, -0.6);
  add(T.title[0] + 4, "r6-pop-2", -23);
  add(T.title[1] + 4, "r6-pop-3", -25, 0.4);
  add(T.title[2] + 4, "r6-thud-1", -20, 1);
  for (let k = 0; k < 8; k++) add(T.drag + k * 15 + 3, `r6-tap-${(k % 3) + 1}`, -28, -1 + (k % 4) * 0.3);
  add(T.drag + 2, "r6-thud-2", -22, -0.6);
  add(T.crack, "r6-click-2", -20, -1);
  add(T.crack + 3, "r6-cap-1", -26);
  add(T.ohNo, "r6-click-1", -21, -1);
  add(T.snap, "r6-thud-1", -17);
  add(T.snap + 3, "r6-whoosh-2", -22, -0.8);
  add(T.snap + 16, "r6-whoosh-1", -21, -0.4);
  add(T.pit, "r6-thud-2", -18, -0.8);
  add(T.spam + 3, "r6-spam-2", -16);
  add(T.spam + 18, "r6-pop-1", -26, -1);
  add(T.invoice, "r6-whoosh-3", -25, -1);
  [0, 13, 26].forEach((d, i) => add(T.invoice + d + 6, `r6-tap-${i + 1}`, -30, -0.5 + i * 0.4));
  add(T.unfair + 5, "r6-thud-1", -20, 0.4);
  add(T.unfair + 58, "r6-pop-3", -27, -1);
  add(T.fine, "r6-tap-2", -30, -1);
  add(T.retry + 2, "r6-pop-2", -24, 0.6);
  add(T.again, "r6-click-1", -22, 0.3);
  add(T.iris + 1, "r6-whoosh-2", -23);
  add(T.select + 2, "r6-whoosh-1", -25, 0.6);
  T.picks.forEach((at, i) => add(at, `r6-check-${(i % 2) + 1}`, -23, i * 0.5 - 0.5));
  add(T.ones + 2, "r6-toggle-1", -24);
  [0, 5, 10].forEach((d, i) => add(w(42) + d, `r6-pop-${i + 1}`, -27, i * 0.4));
  add(T.fire, "r6-whoosh-3", -25, -0.6);
  add(T.fire + 4, "r6-toggle-1", -25, 0.5);
  for (let k = 1; k < 10; k += 3) add(T.warmFrom + (k * (T.healthy - T.warmFrom)) / 10, `r6-tap-${((k / 3) | 0) + 1}`, -30, k * 0.1);
  add(T.healthy, "r6-check-2", -21, 0.6);
  T.hops.forEach((at, k) => {
    const len = k === 0 ? 24 : k === 1 ? 22 : 13;
    add(at + 1, `r6-whoosh-${(k % 3) + 1}`, -29, 0.2 * k);
    add(at + len, `r6-pop-${(k % 3) + 1}`, k < 2 ? -24 : -26, -0.6 + k * 0.3);
  });
  add(T.tower + 4, "r6-whoosh-3", -23, 0.5);
  add(T.watching + 3, "r6-click-2", -25, 0.8);
  add(T.watching + 14, "r6-tap-3", -30, 1);
  add(T.safe, "r6-check-1", -21, 0.3);
  add(T.safe + 6, "r6-tap-1", -29, 1);
  add(T.door, "r6-whoosh-2", -26, -1);
  T.knocks.forEach((at, i) => add(at, `r6-thud-${i + 1}`, -23, 1));
  add(T.knocks[1] + 5, "r6-riser-1", -24);
  add(T.reply, "r6-thud-2", -17);
  add(T.reply + 1, "r6-notify-1", -20, 0.4);
  add(T.reply + 3, "r6-whoosh-1", -21, 0.6);
  T.cards.forEach((at, i) => add(at + 4, i % 2 ? "r6-notify-1" : "r6-notify-2", -21, i * 0.5));
  add(T.win + 3, "r6-thud-1", -19, 0.8);
  add(T.win + 5, "r6-check-2", -23);
  add(T.start + 4, "r6-pop-1", -22);
  add(T.free + 4, "r6-thud-2", -21, 1);
  add(T.url + 3, "r6-pop-3", -24, 0.5);
  add(T.offer + 3, "r6-check-1", -23, 0.6);
  add(T.press2, "r6-click-1", -24);
  add(T.press2 + 2, "r6-msg-sent-1", -26);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Slow-motion fall: the envelope hero hangs over a pit of red slime, giant SPAM letters rising under its boots and a Game over sign half lit above."],
    ["new-game", T.menu, "Snap to the start screen at dusk; the New game button is pressed and the hero jumps."],
    ["title", T.title[0], "The title slams in word by word, Reach the inbox, while the hero looks up at the far inbox tower."],
    ["sack", T.drag, "The hero heaves a sack several times its size, labelled willowrig.co, with Invoices and Cold email sticking out, toward a rope bridge."],
    ["bridge", w(14) - 2, "They are out on the bridge, which sags under the sack above the slime."],
    ["crack", T.crack, "A plank drops; the hero freezes and looks back at the sack."],
    ["oh-no", T.ohNo, "The hero looks straight at us, then the bridge snaps, the sack falls, and the rope yanks the hero after it."],
    ["spam", T.pit, "Splash, and SPAM bursts out of the slime at full width; the hero surfaces under it wearing slime. One heart is lost."],
    ["invoices", T.invoice, "A big invoice sheet drifts off through the slime while the hero reaches for it."],
    ["unfair", T.unfair, "Close on a deadpan hero under a fully lit Game over sign as the invoice sinks."],
    ["fine", T.fine, "A long sigh and one flat blink."],
    ["try-again", T.retry, "The sign becomes a green Try again button; the hero sets its jaw, the button is pressed and an iris closes on its face."],
    ["pick", T.select, "Character select in a stone wall: three sleeping envelope heroes, each named after a sending domain, wake and light up one by one."],
    ["cold-only", T.ones, "The header turns green, Cold email only, and the three heroes hop in turn while the main hero cheers."],
    ["warm-up", T.fire, "Campfire checkpoint: the Mailinfra panel fills its warm-up bar slowly from ember to green and reads Healthy."],
    ["slow", T.climb, "The three heroes hop in step across small stones above the slime, very carefully; lanterns turn green behind them."],
    ["working", w(54) - 1, "The hops speed up and the worry turns into grins."],
    ["up-there", T.tower, "The camera reaches a tower and climbs to a balcony where the main domain hero stands behind a willowrig.co banner."],
    ["watching", T.watching, "It raises binoculars and stares."],
    ["safe", T.safe, "The banner turns green with a tick, the invoices sit beside it and a bird lands on its head."],
    ["and", T.door, "The three heroes knock on a giant mailbox; nothing, then the door shakes and light leaks out."],
    ["reply", T.reply, "The door bursts open, light and letters pour out, and three replies land under a big Reply!"],
    ["mailinfra", T.win, "Win screen: the Mailinfra logo drops in above all four heroes dancing at the open mailbox."],
    ["offer", T.start, "Start free in giant pixel lettering, the mailinfra.co button, then Pay once it works. One press, fireworks and dancing hold to the end."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

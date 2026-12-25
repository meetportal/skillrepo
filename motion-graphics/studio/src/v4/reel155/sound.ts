import { BRAND, CROSS, DHEERE, DURATION, FALL, FILTER, HOOK, OFFER, REPLY, RUSH, SAFE, TEEN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  add(0, "r6-room-1", -29);
  add(HOOK.glide, "r6-whoosh-1", -27, -0.3);
  [8, 20, 33].forEach((d, i) => add(HOOK.glide + d, `r6-tap-${(i % 3) + 1}`, -29, -0.5 + i * 0.2));
  add(RUSH.release, "r6-whoosh-3", -23, -0.2);
  Array.from({ length: 12 }, (_, i) => add(RUSH.release + 2 + i * 4, `r6-tap-${(i % 3) + 1}`, -31, -0.6 + (i % 4) * 0.15));
  add(RUSH.climb + 6, "r6-whoosh-2", -26, 0.3);
  Array.from({ length: 7 }, (_, i) => add(RUSH.list + i * 3, `r6-pop-${(i % 3) + 1}`, -30, -0.4 + i * 0.12));
  add(RUSH.invoice + 2, "r6-whoosh-1", -27, 0.4);
  add(CROSS.cut, "r6-whoosh-2", -25, -0.4);
  Array.from({ length: 5 }, (_, i) => add(CROSS.cut + 4 + i * 5, `r6-marker-short-${(i % 3) + 1}`, -30, -0.6 + i * 0.15));
  add(CROSS.kat - 22, "r6-riser-1", -26, -0.2);
  add(CROSS.kat, "r6-click-2", -21, -0.6);
  add(CROSS.kat, "r6-thud-2", -18, -0.4);
  add(CROSS.kat + 3, "r6-whoosh-3", -24, -0.8);
  add(FILTER.cam + 6, "r6-whoosh-1", -27, 0.2);
  add(FILTER.glint, "r6-whoosh-2", -27, 0.8);
  add(FALL.cam + 8, "r6-whoosh-3", -27, -0.5);
  add(FALL.land, "r6-spam-1", -18);
  add(FALL.land + 1, "r6-thud-1", -20, -0.5);
  [0, 1, 2, 3].forEach((i) => add(FALL.land + 8 + i * 9, `r6-tap-${(i % 3) + 1}`, -30, -0.3 + i * 0.15));
  add(TEEN.cut, "r6-whoosh-3", -25, 0.3);
  TEEN.lift.forEach((t, i) => add(t + 4, `r6-whoosh-${(i % 3) + 1}`, -28, 0.2 + i * 0.2));
  TEEN.tag.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -25, i * 0.3));
  add(DHEERE.start, "r6-toggle-1", -28, -0.2);
  DHEERE.days.forEach((t, i) => {
    add(t, `r6-click-${(i % 2) + 1}`, -27, i * 0.2);
    add(t + 4, `r6-tap-${(i % 3) + 1}`, -31, i * 0.2);
  });
  add(SAFE.cam + 6, "r6-whoosh-2", -27, 0.2);
  add(SAFE.tag, "r6-pop-2", -24, 0.2);
  add(SAFE.tag + 3, "r6-check-2", -26, 0.4);
  add(REPLY.cam + 6, "r6-whoosh-1", -27, 0.5);
  add(REPLY.pop, "r6-notify-1", -20);
  add(BRAND.out, "r6-whoosh-3", -27, 0.4);
  add(BRAND.card, "r6-send-2", -25, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.cut, "r6-whoosh-2", -24, 0.4);
  add(OFFER.free, "r6-marker-1", -24);
  add(OFFER.url, "r6-marker-2", -23, 0.2);
  add(OFFER.pay, "r6-marker-3", -24, 0.3);
  add(DURATION - 30, "r6-click-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["chhat", 0, "Golden hour on a Sankranti rooftop: a sky packed with kites, the big red willowrig.co kite in the middle, a black SPAM filter kite already lurking top right with its glass manjha running to a neighbour's roof with a red SPAM water tank, and the bhai's spool in his hands at the parapet."],
    ["jaldi", HOOK.glide, "Glide down to the bhai's hands: he tugs the spool impatiently, the kite jerks."],
    ["chhod-di", RUSH.release, "He lets all the string go at once: the spool spins to a blur and the camera climbs the string with the kite as it shoots up."],
    ["poori-list", RUSH.list, "Up high, a tail of envelopes clips onto the kite one after another, then an Invoice kite rises and hangs from the end of the tail. The kite strains."],
    ["pech", CROSS.cut, "Hard cut: the SPAM filter kite's glass manjha crosses our string in a big X, the strings saw against each other."],
    ["kat-gayi", CROSS.kat, "The string snaps with a spark and a shake; the willowrig.co kite starts to tumble, envelopes tear off the tail."],
    ["maanjha", FILTER.cam, "Close on the black SPAM filter kite while a glint runs down its glass manjha; the cut kite tumbles past."],
    ["spam-roof", FALL.cam, "Down to the neighbour's roof: the kite lands snagged on the TV antenna above the red SPAM tank, the Invoice kite dangling with it, envelopes scattered on the roof."],
    ["ustaad", TEEN.cut, "Hard cut to the ustaad's terrace: three kites in orange, purple and teal resting on the parapet behind three spools, his hands on the middle one."],
    ["teen-patang", TEEN.lift[0], "The three kites lift one by one and the camera tilts up; paper flags tied to each one pop with trywillowrig.com, getwillowrig.io and willowrig.email."],
    ["dheere", DHEERE.start, "A green dashed Roz ki hadd line appears; with each weekday chip the line steps up and the kites follow just under it while the spool turns slowly."],
    ["ghar-pe", SAFE.cam, "Glide to the stair room: the red willowrig.co kite rests against the wall with its spool on a nail, and a green Safe tag lands."],
    ["reply", REPLY.cam, "Back to the sky: the orange kite is reeled in with a letter tied to its string, which opens into a reply from Priya Nair: Interested hoon, details bhejo!"],
    ["mailinfra", BRAND.out, "The reply flies off and a Mailinfra card rises with the three sending domains Healthy and warm-up on."],
    ["offer", OFFER.cut, "Hard cut to the terrace wall under the three kites: Free mein start karo., mailinfra.co and Paise tab, jab kaam kare. are painted on in brush strokes. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

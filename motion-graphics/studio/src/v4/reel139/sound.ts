import { BRAND, CITY, COLD, DURATION, FLOOD, HOOK, INV, JAM, NEW, OFFER, OLD, REPLY, ROZ, SAB, SIGN, SPAM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(2, "r6-spam-2", -24, -0.5);
  add(HOOK.cut, "r6-whoosh-1", -26, 0.4);
  add(CITY.push, "r6-whoosh-2", -27, -0.3);
  add(CITY.sign, "r6-pop-1", -27, 0.2);
  SAB.vans.forEach((t, i) => {
    add(t - 6, "r6-send-1", -27, -0.3 + i * 0.3);
    add(t + 2, `r6-pop-${(i % 3) + 1}`, -28, i * 0.25);
  });
  add(SAB.tilt, "r6-whoosh-3", -29, 0.2);
  add(COLD.first, "r6-send-2", -25, -0.4);
  [1, 2, 3, 4].forEach((k) => add(COLD.first + k * 15, `r6-tap-${(k % 3) + 1}`, -30, -0.6 + k * 0.15));
  add(COLD.isi, "r6-pop-2", -27, -0.2);
  add(FLOOD.pull, "r6-whoosh-1", -24, -0.5);
  add(FLOOD.pull + 4, "r6-riser-1", -26, -0.3);
  [0, 1, 2, 3, 4, 5].forEach((k) => add(FLOOD.pull + 14 + k * 11, `r6-send-${(k % 2) + 1}`, -29, -0.8 + k * 0.2));
  add(JAM.stop, "r6-thud-1", -18, -0.6);
  [0, 1, 2, 3, 4, 5].forEach((k) => add(JAM.stop + 2 + k * 6, `r6-tap-${(k % 3) + 1}`, -27, 0.4 - k * 0.12));
  add(SPAM.cut, "r6-whoosh-2", -27, -0.2);
  add(SPAM.beacon, "r6-spam-2", -23, -0.4);
  add(SPAM.band - 8, "r6-whoosh-3", -24, -0.6);
  add(SPAM.band, "r6-spam-1", -16);
  add(SPAM.band + 1, "r6-thud-2", -17, -0.8);
  add(SPAM.band + 6, "r6-click-1", -24, -0.5);
  add(INV.push, "r6-whoosh-1", -27, -0.3);
  add(INV.push + 10, "r6-toggle-1", -29, -0.6);
  add(NEW.cut, "r6-whoosh-3", -24, 0.6);
  NEW.rise.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -23, i * 0.4));
  SIGN.on.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -24, i * 0.35));
  add(ROZ.lamps + 8, "r6-click-2", -28, 0.3);
  [SIGN.on[0] - 6, ROZ.vans[0], ROZ.vans[2]].forEach((t, i) => add(t - 4, `r6-send-${(i % 2) + 1}`, -28, 0.2 + i * 0.3));
  add(SIGN.move, "r6-whoosh-1", -30, 0.4);
  add(OLD.cut, "r6-whoosh-2", -26, 0.3);
  add(OLD.inv - 4, "r6-send-1", -26, 0.4);
  add(OLD.tick, "r6-check-1", -23, 0.2);
  add(REPLY.cut, "r6-whoosh-1", -26, 0.5);
  add(REPLY.stop - 2, "r6-thud-1", -26, 0.6);
  add(REPLY.card, "r6-notify-1", -20);
  add(REPLY.tick, "r6-check-2", -23, 0.5);
  add(BRAND.tilt, "r6-whoosh-3", -25, 0.4);
  add(BRAND.tilt + 10, "r6-click-1", -27, 0.2);
  add(BRAND.panel - 4, "r6-marker-short-1", -27);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.wipe, "r6-marker-2", -26);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.pay, "r6-marker-short-2", -28);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["jammed", 0, "Close on the big old post office willowrig.co at evening: its red shutter is down with SPAM stencilled on it, a red and white SPAM barrier across the exit, a queue of cold email vans with the yellow Invoice van stuck behind the barrier, red beacon glowing."],
    ["the-city", HOOK.cut, "Hard cut to the calm miniature city at golden hour, the post office large in the middle, autos on the roads; push in to the sign POST OFFICE willowrig.co, which glows once."],
    ["sab-yahin-se", SAB.tilt, "Tilt down to the gate: an Invoice van, a Client van and a Hiring van roll out one by one on their words and drive off."],
    ["cold-email", COLD.ease, "Ease out as white cold email vans start rolling out of the same gate, the sign glowing once on isi post office se."],
    ["poori-list", FLOOD.pull, "Pull back high over the district: vans pour out of the gate and fill the roads in every direction, autos piling up."],
    ["jam", JAM.cut, "Hard cut on Jam: every road around the post office is stuck bumper to bumper, brake lights on, horns popping."],
    ["band", SPAM.cut, "Cut to the facade: a red beacon starts to glow, then the shutter crashes down with SPAM on it, the barrier drops with a SPAM plate, dust puffs, the camera shakes."],
    ["invoice", INV.push, "Push in to the yellow Invoice van stuck in the queue behind the barrier, hazards softly blinking."],
    ["naye-post-office", NEW.cut, "Hard cut at dusk to another part of the city: close on the empty plots as three small post offices pop up one by one in orange, violet and teal, each large in frame."],
    ["sending-domains", SIGN.on[0], "Big rooftop signs light with trywillowrig.com, getwillowrig.io and willowrig.email as the camera glides down from one office to the next; street lamps and windows come on; one van at a time leaves each office, a pip fills on each sign per van."],
    ["purana-post-office", OLD.cut, "Back at the old post office in the blue hour: shutter up, barrier up, green lamp over the gate, roads calm; only the Invoice van rolls out."],
    ["reply", REPLY.cut, "At the trywillowrig.com office a green Reply van drives in and stops at the gate; a reply card pops: Priya Nair, Bilkul! Demo kab?, green tick."],
    ["mailinfra", BRAND.tilt, "Tilt up to the rooftop billboard above the office: its lamps come on and a Mailinfra panel is pasted on, three sending domains Healthy, warm-up on, daily limit."],
    ["offer", OFFER.wipe, "A new poster is pasted over the billboard: Free mein start karo., mailinfra.co, Paise tab, jab kaam kare.; vans keep moving below. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

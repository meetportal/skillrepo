import { ALL, BRAND, CO, CTA, DURATION, HOOK, INV, NOW, REPLY, SAFE, SPAM, STAR, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "08-sub", -20);
  add(0, "r6-room-1", -28);
  HOOK.lines.slice(1).forEach((t, i) => add(t, "15-thunk", -26, -0.4 + i * 0.3));
  add(HOOK.glow, "14-buzz", -27, -0.8);
  add(HOOK.glow + 2, "05-sub", -22);
  add(CO.cut, "15-hit", -21);
  add(CO.cut + 2, "r6-whoosh-1", -26);
  add(CO.sent, "r6-send-1", -23);
  add(CO.sent + 10, "r6-send-2", -26, 0.4);
  add(CO.domain, "r6-riser-1", -26);
  add(CO.sign, "05-sting", -24, -0.5);
  ALL.words.forEach((t, i) => {
    add(t, `${["14", "15", "06"][i]}-hit`, -19 - i);
    add(t, "12-sub", -24, i * 0.4);
  });
  add(ALL.cut + 4, "r6-whoosh-2", -22);
  add(SPAM.cut, "impact", -16);
  add(SPAM.cut, "r6-spam-1", -19);
  add(SPAM.cut + 2, "r6-thud-2", -18, -0.8);
  add(SPAM.cut + 4, "09-sub", -20);
  add(INV.cut, "10-swell", -25, -1);
  add(INV.cut + 8, "07-rustle", -28);
  add(INV.stamp, "06-stamp", -18);
  add(INV.stamp + 1, "r6-spam-2", -21);
  add(INV.stamp + 2, "r6-thud-1", -21, -0.6);
  add(NOW.cut, "14-sub", -21);
  add(NOW.cut + 4, "10-swell", -24);
  STAR.lit.forEach((t, i) => {
    add(t, "15-clunk", -22, i * 0.4);
    add(t + 2, "05-bloom", -26, i * 0.3);
  });
  add(WARM.cut, "15-thunk", -23);
  add(WARM.rise, "15-whir", -28, -0.5);
  [0.2, 0.4, 0.6, 0.8, 1].forEach((k, i) => add(Math.round(WARM.rise + (WARM.end - WARM.rise) * k), "10-tick", -29, i * 0.2));
  add(SAFE.cut, "15-hit", -23, -0.5);
  add(SAFE.dome, "10-swell", -22);
  add(SAFE.dome + 6, "05-bloom", -24);
  add(SAFE.badge, "r6-pop-2", -24);
  add(REPLY.cut, "08-sub", -22, 0.5);
  add(REPLY.card, "r6-whoosh-3", -24);
  add(REPLY.card + 10, "r6-notify-1", -19);
  add(REPLY.tag, "r6-pop-1", -25);
  add(REPLY.change, "14-hit", -20, 0.5);
  REPLY.more.forEach((t, i) => add(t + 4, `r6-notify-${(i % 2) + 1}`, -23, 0.5 + i * 0.4));
  add(BRAND.cut, "15-hit", -20, -0.3);
  add(BRAND.cut + 2, "r6-riser-1", -27, 0.5);
  add(BRAND.presents, "05-sting", -24, 0.5);
  BRAND.rows.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -28, (i % 3) * 0.3));
  add(CTA.cut, "impact", -19, 0.5);
  add(CTA.cut + 2, "12-sub", -22);
  add(CTA.free, "09-ding", -24, 0.4);
  add(CTA.url, "r6-pop-3", -25);
  add(CTA.under, "r6-marker-short-2", -29);
  add(CTA.pay, "r6-pop-1", -28);
  add(DURATION - 40, "r6-tap-2", -33);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["in-a-world", 0, "Low angle on a colossal round filter gate with a hex mesh and a red lens eye, backlit in blue haze; a sealed envelope with a W wax seal faces it from the bottom left. Trailer title builds line by line: IN A WORLD, WHERE EVERY, INBOX HAS, A FILTER (red). The lens glows hot on filter."],
    ["one-company", CO.cut, "Hard cut to Willowrig's tower at night, willowrig.co lit on the roof sign; envelopes burst out of every window toward camera."],
    ["one-domain", CO.domain, "The camera pushes up to the roof sign as it glows hotter: everything from one domain."],
    ["all-at-once", ALL.cut, "Hard cut: an envelope storm flies at camera out of a blue anamorphic flare while ALL, AT, ONCE. slam in one word per beat."],
    ["spam", SPAM.cut, "Decisive: a huge red SPAM title card slams over a giant red spam folder swallowing the envelopes, a shake and a red flare."],
    ["invoices", INV.cut, "Slow motion inside the spam pit: Willowrig's invoice to Priya Nair tumbles down in red light with blurred invoices falling behind it."],
    ["stamped", INV.stamp, "On invoices a red SPAM stamp lands on the invoice."],
    ["now", NOW.cut, "Hard cut to dawn over the city skyline: the sun rises with a gold anamorphic streak and NOW... fills the sky."],
    ["starring", STAR.cut, "STARRING: three theatre marquees above a red carpet, each lighting up in turn with trywillowrig.com, getwillowrig.io, willowrig.email."],
    ["warm-up", WARM.cut, "A huge brass warm-up gauge: the needle eases from Cold toward Warm as five day dots fill one by one."],
    ["kept-safe", SAFE.cut, "Willowrig's tower again at dawn, calm, no envelopes leaving it; a golden shield dome rises over willowrig.co and a green Protected badge lands."],
    ["one-reply", REPLY.cut, "ONE REPLY.: a reply card from Priya Nair rises out of an open envelope in golden light: Love it. Free for a call tomorrow? A Replied tag pops."],
    ["changes-everything", REPLY.change, "CHANGES EVERYTHING.: the light floods warmer and replies from Daniel Okafor and Maya Chen fan in behind."],
    ["presents", BRAND.cut, "Studio ident under searchlights: the Mailinfra logo, presents, and a gold-framed panel: three sending domains Healthy, Warm-up On, willowrig.co Protected."],
    ["coming-soon", CTA.cut, "Final title card at dawn over the skyline with the dome: Coming to an inbox near you, Start free., mailinfra.co underlined, Pay once it works., a billing block below."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

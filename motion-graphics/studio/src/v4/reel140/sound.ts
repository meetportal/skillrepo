import { BRACE, BRAND, CROWD, DURATION, EMAIL, EXITS, FIRST, INVOICE, MASKS, OFFER, REPLY, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(2, "09-ding", -22);
  add(EMAIL.pan, "r6-whoosh-1", -27);
  add(EMAIL.tag + 2, "r6-pop-1", -27);
  add(CROWD.pan, "r6-whoosh-2", -27, 0.3);
  const gap = (CROWD.last - CROWD.first) / (CROWD.n - 1);
  for (let i = 0; i < CROWD.n; i++) add(Math.round(CROWD.first + i * gap) + 2, `r6-tap-${(i % 3) + 1}`, -31 + (i > 8 ? 2 : 0), -0.5 + (i / CROWD.n) * 1.0);
  add(MASKS.drop - 16, "r6-riser-1", -26);
  add(MASKS.drop, "09-ding", -20, -1);
  add(MASKS.drop + 4, "r6-thud-1", -19);
  add(MASKS.title, "r6-spam-2", -18);
  add(INVOICE.pan, "r6-whoosh-3", -26);
  add(INVOICE.slide, "14-whoosh", -24);
  add(INVOICE.land, "r6-spam-1", -17);
  add(INVOICE.land + 1, "r6-thud-2", -19, -0.6);
  add(INVOICE.same, "r6-click-1", -27);
  add(INVOICE.ring, "r6-click-2", -26, 0.4);
  add(BRACE.cut, "r6-whoosh-1", -24, -0.4);
  add(BRACE.pose + 4, "r6-thud-1", -17, -1);
  add(EXITS.pan, "10-chime", -24);
  EXITS.lit.forEach((t, i) => add(t + 10, `r6-pop-${(i % 3) + 1}`, -27, i * 0.3));
  EXITS.tags.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(EXITS.cold, "r6-click-1", -27);
  add(EXITS.cold + 12, "r6-marker-short-2", -28);
  add(WARM.pan, "r6-whoosh-2", -27, -0.2);
  add(WARM.meter, "r6-toggle-1", -27);
  WARM.days.forEach((t, i) => add(t + 2, `r6-tap-${(i % 3) + 1}`, -28, i * 0.4));
  add(FIRST.pan, "r6-whoosh-3", -27, 0.2);
  add(FIRST.drop + 2, "r6-pop-2", -26);
  add(FIRST.on + 6, "r6-click-2", -26);
  add(FIRST.check, "r6-check-1", -24);
  add(FIRST.done + 2, "r6-pop-3", -27, 0.4);
  add(REPLY.pan, "r6-whoosh-1", -27, 0.3);
  add(REPLY.card, "r6-notify-1", -20);
  add(REPLY.tick, "r6-check-2", -25);
  add(BRAND.pan, "r6-whoosh-2", -27, 0.5);
  BRAND.rows.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(BRAND.rows[3] + 2, "r6-toggle-1", -25);
  add(BRAND.secure, "r6-click-1", -26);
  add(OFFER.flip, "06-flip", -22);
  add(OFFER.free, "09-ding", -24, 0.5);
  add(OFFER.url, "r6-pop-3", -24);
  add(OFFER.under, "r6-marker-short-3", -28);
  add(OFFER.pay, "r6-pop-1", -27);
  add(DURATION - 40, "r6-tap-2", -32);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["cover", 0, "A laminated airline safety card tucked in a seat pocket under a tray table: navy Safety card header, In case of spam in big red type, a calm envelope passenger looking up at a dangling yellow oxygen mask."],
    ["your-email", EMAIL.pan, "Pan along the card to panel A, Your cold email: the envelope passenger large in a blue seat, a luggage tag swings in, From willowrig.co."],
    ["all-at-once", CROWD.pan, "Panel B, All at once: envelope passengers pour into the cabin one after another, filling seats and aisle."],
    ["masks-drop", MASKS.drop, "The hatches snap open, oxygen masks drop and bounce, the cabin wall floods red from the top and the header turns red, In spam.; every passenger reaches up."],
    ["invoices-too", INVOICE.pan, "Panel C, Invoices too: an invoice passenger slides down the yellow evacuation slide from the door marked willowrig.co into a red SPAM raft; its tag and the door sign are ringed in red, joined by a dashed line."],
    ["brace", BRACE.cut, "Hard cut to panel D, red: Brace. The envelope passenger snaps into the brace position against the seat ahead, a white motion arrow."],
    ["exits", EXITS.pan, "Pan to panel E, green, Note the exits: a top view floor plan; three exits light up, arrows run out to EXIT signs naming trywillowrig.com, getwillowrig.io and willowrig.email; small envelopes walk out; a red NO EXIT sign strikes willowrig.co."],
    ["warm-up", WARM.pan, "Panel F, Slow warm-up: a warm-up meter fills slowly; Mon, Tue, Wed each get a sun and a doorway, with one, two, then three passengers walking through."],
    ["main-first", FIRST.pan, "Panel G, Main domain first: masks drop, the willowrig.co passenger puts its own mask on, a green check, then helps the invoice passenger beside it."],
    ["reply", REPLY.pan, "Panel H, Enjoy your reply: the passenger leans back as a reply card from Priya Nair lands, Happy to chat. Tuesday?, and gets a green tick."],
    ["mailinfra", BRAND.pan, "Panel I in brand blue with the Mailinfra logo: Safety checks, three sending domains Healthy, warm-up on, willowrig.co Secured; three relaxed passengers below."],
    ["back-of-card", OFFER.flip, "The card flips to its navy back: Start free, mailinfra.co underlined, Pay once it works., a little plane flying a dashed route to an envelope, Please return this card to the seat pocket."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

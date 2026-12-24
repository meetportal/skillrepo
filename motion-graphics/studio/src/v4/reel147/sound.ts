import { BRAND, DOMAINS, DURATION, FINAL, FOLDER, HOOK, MAIN, MODERN, PLAQUE, RARE, SHOP, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(HOOK.on, "15-clunk", -20);
  add(PLAQUE.push, "r6-whoosh-1", -27);
  PLAQUE.rows.forEach((t, i) => add(t, `r6-tap-${i + 1}`, -29, i * 0.3));
  add(PLAQUE.tag + 1, "r6-pop-1", -25);
  add(FOLDER.pan, "r6-whoosh-2", -27, -0.3);
  add(FOLDER.spot, "12-click", -25);
  add(RARE.pan, "r6-whoosh-3", -26);
  add(RARE.spot, "15-clunk", -21, 0.4);
  RARE.stamps.forEach((t, i) => add(t + 2, "06-stamp", -19 - i, -0.3 * i));
  add(RARE.stamps[2] + 3, "r6-spam-1", -21);
  add(MODERN.pan, "14-whoosh", -23);
  DOMAINS.lit.forEach((t, i) => add(t, "12-click", -24, 0.35 * i));
  add(WARM.tilt, "r6-whoosh-1", -28, 0.3);
  for (let d = 0; d < WARM.days; d++) add(WARM.start + Math.round(((WARM.end - WARM.start) * (d + 0.5)) / WARM.days), `r6-tap-${(d % 3) + 1}`, -30, -0.4 + d * 0.2);
  add(MAIN.pan, "r6-whoosh-2", -27);
  add(MAIN.dome, "15-whir-short", -28);
  add(MAIN.land, "r6-thud-1", -18);
  add(MAIN.land + 1, "11-lock1", -24);
  add(MAIN.tag + 1, "r6-check-1", -25);
  add(FINAL.pan, "r6-whoosh-3", -27, 0.3);
  add(FINAL.spot, "15-clunk", -22, 0.8);
  add(FINAL.reveal - 14, "r6-riser-1", -26);
  add(FINAL.reveal, "07-rustle", -22);
  add(FINAL.reveal + 12, "10-chime", -21);
  add(FINAL.sign + 1, "r6-pop-2", -26);
  add(FINAL.clip + 3, "r6-click-1", -26);
  add(BRAND.pan, "r6-whoosh-1", -27, -0.3);
  add(BRAND.logo + 4, "r6-pop-3", -25);
  BRAND.rows.forEach((t, i) => add(t + 2, `r6-check-${(i % 2) + 1}`, -25, 0.2 + i * 0.3));
  add(SHOP.pan, "r6-whoosh-2", -26, 0.4);
  add(SHOP.free, "15-clunk", -22, 1);
  add(SHOP.url + 2, "r6-pop-1", -24, 0.4);
  add(SHOP.under, "r6-marker-short-2", -28);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "A dark museum gallery: The museum of Cold Email lettered on the wall, a large glass case fills the frame with a frozen blast of crushed envelopes hanging on threads above a red SPAM folder, a velvet rope in front. A spotlight clunks on at The Blast."],
    ["plaque", PLAQUE.push, "The camera pushes into the museum label on the plinth: The Blast, Cold email, all at once. Sent to everyone, When in one day, From willowrig.co are lit as they are read, a red main domain tag lands."],
    ["spam-folder", FOLDER.pan, "Up into the case: the light narrows onto the overflowing SPAM folder while the hanging envelopes dim."],
    ["invoices", RARE.pan, "A pan right to a second case on red velvet: a spotlight clunks on, A rare find, three Willowrig invoices pinned inside, each stamped SPAM in turn; the label reads The invoices that followed."],
    ["modern-wing", MODERN.pan, "A long pan through a doorway into a bright white room: The Modern Wing on the wall, three white plinths under acrylic hoods."],
    ["sending-domains", DOMAINS.lit[0], "Each plinth lights in turn: trywillowrig.com, getwillowrig.io, willowrig.email, a clean envelope under each hood."],
    ["warm-up", WARM.tilt, "The camera tilts to the plinth fronts: Warm-up ledgers from Mon to Fri light three small envelopes a day while the envelopes in the hoods warm up."],
    ["main-domain", MAIN.pan, "A brass seal engraved willowrig.co on a velvet cushion; a glass dome drops over it and lands with a thud; the label tag Not for cold email."],
    ["final-piece", FINAL.pan, "The final plinth: a velvet drape is pulled off a gilt frame holding a reply from Priya Nair, Yes! Send me a time. A Please do not touch sign swings on the rope."],
    ["donor-wall", BRAND.pan, "The donor wall: The Modern Wing, built by Mailinfra with the logo; Sending domains Healthy, Warm-up On, Main domain Safe."],
    ["gift-shop", SHOP.pan, "The gift shop: its lightbox sign lights Start free, mailinfra.co underlined in red, then prints You only pay once it's working. Totes and mugs fill the shelves below. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

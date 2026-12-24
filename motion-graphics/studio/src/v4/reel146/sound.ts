import { BRAND, DURATION, FIX, HOOK, INV, MANA, OFFER, REPLY, ROZ, SPAM, TRUST } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  [1, 2, 3, 4].forEach((i) => add(-6 + i * 22 + 1, `r6-marker-short-${(i % 3) + 1}`, -31, -0.4 + i * 0.15));
  add(HOOK.glide, "r6-whoosh-1", -27, -0.2);
  add(HOOK.poora, "r6-marker-2", -28);
  add(HOOK.udhaar, "r6-marker-3", -27, -0.3);
  add(HOOK.udhaar + 20, "r6-marker-short-1", -29, 0.3);
  add(MANA.cross - 6, "r6-riser-1", -27, -0.4);
  add(MANA.cross, "r6-spam-1", -18);
  add(MANA.cross + 1, "r6-thud-2", -18, -0.6);
  add(MANA.cross + 10, "r6-marker-short-2", -24, -0.5);
  add(MANA.word, "r6-marker-1", -24, -0.6);
  add(SPAM.cut, "r6-whoosh-2", -24, 0.3);
  add(SPAM.title, "r6-marker-2", -28, 0.2);
  add(SPAM.sub, "r6-marker-short-3", -30);
  add(SPAM.naya, "r6-marker-short-1", -29, 0.2);
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((k) => add(SPAM.list + k * 5, `r6-tap-${(k % 3) + 1}`, -31, -0.5 + k * 0.1));
  add(SPAM.mana, "r6-spam-2", -20, -0.3);
  add(SPAM.mana + 1, "r6-thud-1", -20, -0.4);
  add(INV.glide, "r6-whoosh-3", -27, 0.2);
  add(INV.dom, "r6-marker-2", -29, 0.4);
  add(INV.cross, "r6-marker-short-2", -24, -0.6);
  add(INV.slip, "r6-send-1", -25, -0.3);
  add(INV.pin, "r6-click-1", -22, -0.4);
  add(INV.stamp, "r6-thud-2", -19, -0.8);
  add(FIX.cut, "r6-whoosh-1", -24, 0.6);
  add(FIX.title, "r6-marker-3", -29, 0.4);
  add(FIX.rules, "r6-marker-short-1", -30, 0.5);
  FIX.tabs.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.4));
  FIX.doms.forEach((t, i) => add(t, `r6-marker-short-${(i % 3) + 1}`, -28, 0.3 + i * 0.2));
  [0, 1, 2, 3].forEach((k) => add(ROZ.days + k * 12, `r6-tap-${(k % 3) + 1}`, -30, 0.2 + k * 0.1));
  [0, 1, 2, 3].forEach((k) => add(ROZ.ticks + k * 8, `r6-check-${(k % 2) + 1}`, -27, k * 0.3));
  [0, 1, 2, 3, 4].forEach((s) => add(TRUST.stars + s * 11, `r6-pop-${(s % 3) + 1}`, -27, s * 0.25));
  add(REPLY.note, "r6-whoosh-2", -27, 0.5);
  add(REPLY.note + 8, "r6-notify-1", -20);
  add(REPLY.pin, "r6-check-2", -23, 0.5);
  add(BRAND.glide, "r6-whoosh-3", -26, 0.4);
  add(BRAND.card + 6, "r6-send-2", -26, 0.3);
  BRAND.rows.forEach((r, i) => add(r, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -25);
  add(OFFER.glide, "r6-whoosh-1", -27, 0.3);
  add(OFFER.free + 1, "r6-marker-2", -26);
  add(OFFER.url, "r6-marker-3", -24, 0.2);
  add(OFFER.url + 17, "r6-marker-short-2", -27);
  add(OFFER.pay, "r6-marker-1", -27, 0.2);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["dukaan", 0, "Wide over the kirana counter in warm light: big glass jars of toffee, chana, biscuit and mint across the top, the red cloth-bound bahi khata open across the frame, left page of regulars all ticked green, right page headed Naya grahak with a long list, the shopkeeper's hand adding a red udhaar at the end of every line."],
    ["naya-grahak", HOOK.glide, "Glide onto the right page, then Poora saamaan, and a huge red udhaar! underlined twice."],
    ["mana", MANA.cross, "The pen lifts on the question, then two big red strokes cross the whole entry with a shake and MANA! is written across it in red."],
    ["spam-filter", SPAM.cut, "Hard cut to a page already half written in big ink: Spam filter underlined in red, bhi Lala ji jaisa, Naya domain: and a row of big tally marks; more tally rows race down the page for the whole list, then a red cross and a red MANA rubber stamp."],
    ["invoice", INV.glide, "Glide to the right page, already filled: willowrig.co, company ka domain and rows of big tallies, two more rows racing in; the page is crossed, an invoice slip to Maya Chen slides in, a red pin drives through it and an ATKA stamp lands."],
    ["samajhdaar", FIX.cut, "Page turn to a clean spread: Samajhdaar grahak underlined in green, then three accounts ruled off with orange, violet and teal cloth tabs, one per sending domain."],
    ["roz-thoda", ROZ.days, "Small daily entries go in for every domain, Som, Mangal, Budh, Guru with two tally marks each, then a green tick lands next to each one."],
    ["bharosa", TRUST.stars, "The Bharosa stars of every account fill gold one by one."],
    ["reply", REPLY.hold, "A held beat, then a reply note from Priya Nair drops onto the accounts, Haan ji, demo bhejiye!, pinned with a green pin and a green tick."],
    ["mailinfra", BRAND.glide, "Glide to the left page, where willowrig.co keeps only invoices and client mail, ticked and circled Safe; a printed Mailinfra card is pasted in: three sending domains Healthy, warm-up on."],
    ["offer", OFFER.glide, "Push down to the last line of the page: the hand writes Free mein start karo., mailinfra.co in red with a double underline, and Paise tab, jab kaam kare. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

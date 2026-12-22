import { ADDRESS, BACK, CASTS, CLEAR, DIFFERENT, DROP, DURATION, LAND, LIFT, MAIN, NOTHING, OFFER, PLATE, REPLY, REST, ROWS, SAME, SEND, SIDE, STILL, THEN, TICKS } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(SEND, "r6-send-1", -23, -0.4);
  add(NOTHING + 2, "r6-thud-1", -22, -1);
  CASTS.forEach((at, i) => {
    add(at - 5, `r6-whoosh-${(i % 3) + 1}`, -24, i * 0.3);
    add(at, `r6-thud-${(i % 2) + 1}`, -20 + i, [0.5, 0.1, -0.4][i]);
  });
  add(STILL + 4, "r6-thud-2", -22, -1);
  add(SIDE, "r6-tap-2", -28, -0.8);
  add(BACK, "r6-whoosh-3", -25, -0.5);
  add(CLEAR + 4, "r6-pop-1", -28, -0.6);
  add(DROP + 8, "r6-whoosh-1", -22, -0.8);
  add(ADDRESS, "r6-spam-1", -18, -0.6);
  add(MAIN, "r6-thud-1", -23, -0.8);
  add(REST, "r6-toggle-1", -26, -1);
  add(LIFT + 15, "r6-thud-2", -26, 0.8);
  add(LIFT + 4, "r6-whoosh-2", -24, -0.4);
  add(LAND, "r6-thud-1", -20, 0.8);
  ROWS.forEach((at, i) => add(at, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(SAME, "r6-tap-1", -27);
  add(DIFFERENT, "r6-tap-3", -26, 0.4);
  add(THEN + 8, "r6-riser-1", -24);
  add(REPLY - 6, "r6-whoosh-2", -23, 0.5);
  add(REPLY + 2, "r6-notify-2", -20);
  add(PLATE, "r6-thud-2", -21, 0.6);
  TICKS.forEach((at, i) => add(at + 1, `r6-check-${((i + 1) % 2) + 1}`, -25, i * 0.4));
  add(OFFER.cut, "r6-whoosh-3", -22, 0.4);
  add(OFFER.cut + 6, "r6-thud-1", -20, 0.4);
  add(OFFER.url, "r6-pop-2", -25);
  add(OFFER.pay, "r6-pop-3", -26);
  add(OFFER.once + 34, "r6-notify-1", -28, 0.8);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["sent", 0, "Hello. cast in glass stands fogged on a wet stone ledge before dawn, a label under it reads Sent. No reply. A pulse of light runs through it on send, then the fog closes."],
    ["recast", CASTS[0] - 14, "The glass heats until it is molten and is recast on the beat, each cut a new camera: Hi. low and close, Hey there. pushing in from the left, Quick question. from above. Each one cools and fogs over again."],
    ["still-nothing", STILL, "The camera pulls back, the light goes colder and the last word sits small in the fog, unanswered."],
    ["nobody-tells", SIDE, "Low angle at the water line, the glass word against the empty sky."],
    ["not-the-words", BACK, "The glass turns back into Hello. and clears for a moment: nothing was wrong with the word."],
    ["the-address", DROP, "The camera drops to the stone, where willowrig.co burns red and the fog pours out of the letters."],
    ["let-it-rest", REST, "The red goes out, the engraving fades, the No reply label drops into the sea and the word starts to lift."],
    ["own-domains", LIFT, "It glides over the water to a clean stone engraved with three sending domains, which light up one by one as the sun rises."],
    ["same-words", SAME, "The same Hello., clear, with the sun and its caustics coming through it."],
    ["different-address", DIFFERENT, "Cut to the stone below it: trywillowrig.com, lit."],
    ["and-then", THEN, "The camera pulls back and leaves room beside the word."],
    ["reply", REPLY, "Hey, this is great timing. rises out of the wet stone as a second glass word, labelled Priya Nair replied."],
    ["mailinfra", PLATE, "An engraved Mailinfra plate under the word: sending domains, warm-up and safe pace tick on."],
    ["offer", OFFER.cut, "Start free in glass at hero size, mailinfra.co and You only pay once it's working. lit in the stone."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

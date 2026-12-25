import { BRAND, CARDS, CTA, CTA_CARD, CTA_ENTER, DIAGRAM, FIX, FIX_ENTER, HOOK, MORNING, PAY, RESULT, SUGG, TYPE1, TYPE2, TYPE3, WALL } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const typing = (times: number[], seed: number, db = -30) => {
    let last = -9;
    times.forEach((t, i) => {
      if (t - last < 2) return;
      last = t;
      add(t, `r6-key-${((i + seed) % 4) + 1}`, db + (i % 3) - 1, ((i * 7 + seed) % 5) * 0.2 - 0.4);
    });
  };
  add(0, "r6-room-1", -31);
  add(HOOK.push + 2, "r6-whoosh-3", -30, -0.6);
  add(HOOK.select, "r6-key-2", -28);
  add(HOOK.clear, "r6-key-4", -26, -0.6);
  typing(TYPE1.times, 0);
  add(SUGG.histOut, "r6-whoosh-1", -32, 0.6);
  SUGG.rows.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.4));
  SUGG.hot.forEach((t, i) => add(t, "06-pen-short", -30, i * 0.3));
  add(WALL.pull, "r6-riser-1", -25);
  add(WALL.pull + 4, "r6-whoosh-2", -24, -0.8);
  add(WALL.pullEnd - 6, "15-whir", -32);
  add(WALL.flip, "15-sweep", -26);
  add(WALL.push, "r6-whoosh-3", -23, 0.4);
  add(RESULT.top, "r6-pop-2", -27);
  add(RESULT.trick, "r6-pop-1", -29, -0.3);
  add(RESULT.strike, "06-pen", -26);
  add(RESULT.open, "12-wipe", -28);
  RESULT.words.forEach((t, i) => add(t, i === 2 ? "06-hit" : "r6-tap-1", i === 2 ? -22 : -30, i * 0.3));
  add(DIAGRAM.grow, "r6-whoosh-1", -27, -0.3);
  add(DIAGRAM.node, "12-click", -26);
  DIAGRAM.loads.forEach((t, i) => add(t, "15-clunk", -24, -0.2 - i * 0.3));
  add(DIAGRAM.over, "r6-thud-1", -18);
  add(DIAGRAM.over + 1, "r6-spam-1", -23);
  add(FIX.out, "r6-whoosh-2", -27, 0.5);
  const del = FIX.del.filter((t, i, a) => a.indexOf(t) === i);
  del.forEach((t, i) => {
    if (i > 1 && i % 2 === 1) return;
    add(t, `r6-key-${(i % 4) + 1}`, -29 + (i % 2), 0.6 - (i % 5) * 0.15);
  });
  typing(TYPE2.times, 2);
  add(FIX_ENTER, "10-return", -25);
  CARDS.at.forEach((t, i) => add(t, "r6-whoosh-1", -28, 0.3 + i * 0.3));
  add(CARDS.at[0] + 8, "13-flip", -28);
  add(CARDS.at[1] + 4, "11-plop", -28);
  add(CARDS.at[2] + 14, "15-whir-short", -28);
  CARDS.check.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.3));
  add(MORNING.pull, "r6-whoosh-3", -27, -0.8);
  add(MORNING.dawnFrom + 10, "10-swell", -26);
  add(MORNING.wake, "r6-toggle-1", -28);
  add(MORNING.card, "r6-notify-1", -22);
  add(MORNING.push, "r6-whoosh-1", -30, -0.3);
  add(MORNING.reply, "10-chime", -22);
  add(BRAND.at, "r6-pop-3", -25);
  add(CTA.select - 1, "r6-key-1", -28);
  add(CTA.select, "r6-key-3", -28);
  typing(TYPE3.times, 1);
  add(CTA_ENTER, "10-return", -24);
  add(CTA_CARD, "r6-whoosh-2", -25, 0.4);
  add(CTA_CARD + 4, "05-sting", -24);
  add(PAY[3], "r6-check-1", -26, 0.5);
  return cues.sort((a, b) => a.t - b.t);
};

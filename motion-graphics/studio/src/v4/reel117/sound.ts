import { BLAST, BRAND, CRASH, CTA, DOWN, DURATION, GOOD, HOOK, QUIET, RIDE, SPREAD, TICKET } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

const TICKS = [GOOD.good + 2, GOOD.mail + 20, GOOD.little + 1];

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });

  add(0, "r6-room-1", -34);
  [HOOK.reputation, HOOK.never + 20, HOOK.feel + 10].forEach((t, i) => add(t, "10-tick", -32, i * 0.3));
  TICKS.forEach((t, i) => {
    add(t + 4, `r6-pop-${(i % 3) + 1}`, -27, i * 0.4);
    add(t + 5, "10-tick-hi", -30, i * 0.3);
  });
  add(BLAST.one, "14-sub", -24);
  add(BLAST.big, "10-swell", -26);
  add(BLAST.cold, "06-stamp", -24);
  add(BLAST.blast - 10, "r6-riser-1", -24);
  add(CRASH.that, "14-hit", -16);
  add(CRASH.that + 1, "r6-thud-2", -18);
  add(CRASH.that + 3, "08-fail", -24);
  add(CRASH.halt, "09-buzzer", -22);
  add(CRASH.halt + 2, "r6-spam-1", -22);
  add(RIDE.and + 8, "r6-whoosh-2", -26, -0.5);
  add(RIDE.riding, "15-whir-short", -28);
  [
    [DOWN.invoices, DOWN.invoicesDown],
    [DOWN.hiring, DOWN.hiringDown],
    [DOWN.support, DOWN.supportDown],
  ].forEach(([hot, down], i) => {
    add(hot!, "06-slide", -30, -i * 0.3);
    add(down!, "r6-spam-2", -21, -i * 0.5);
    add(down! + 1, "05-thud", -22, -i * 0.4);
  });
  add(TICKET.so - 6, "r6-whoosh-1", -26);
  add(TICKET.so + 3, "r6-key-1", -30);
  add(TICKET.company, "r6-key-2", -30);
  add(TICKET.cold - 8, "r6-key-3", -30);
  add(TICKET.cold + 4, "10-error", -22);
  add(TICKET.cold + 5, "r6-thud-1", -22);
  add(SPREAD.cut, "15-sweep", -22);
  add(SPREAD.cut + 2, "r6-pop-1", -28);
  add(SPREAD.cut + 5, "r6-pop-2", -28, 0.3);
  add(SPREAD.cut + 8, "r6-pop-3", -28, 0.6);
  add(SPREAD.warm, "10-swell", -28);
  add(SPREAD.slow, "r6-whoosh-3", -30, -0.8);
  add(QUIET.quiet - 10, "10-tick", -34);
  add(QUIET.reply, "r6-notify-1", -21);
  add(QUIET.reply + 1, "10-green", -27);
  add(QUIET.another, "r6-notify-2", -21, 0.3);
  add(QUIET.another + 4, "06-slide", -28);
  add(BRAND.mailinfra, "05-bloom", -25);
  [0, 1, 2].forEach((i) => add(BRAND.manages + i * 8, `r6-check-${(i % 2) + 1}`, -28, i * 0.3));
  add(CTA.start - 4, "r6-whoosh-2", -26);
  add(CTA.start + 2, "r6-pop-1", -24);
  add(CTA.url, "r6-pop-3", -24, 0.3);
  add(CTA.pay, "r6-pop-2", -26, 0.5);
  add(CTA.works + 10, "10-chime", -26);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Close on a big curved monitor on a late-night trading desk: glossy dark terminal, header WLLW · willowrig.co REPUTATION with a green price and change pill, a glowing green line over candlesticks, an LED ticker strip along the bottom, keyboard and mug on the desk below."],
    ["climb", GOOD.good, "Good mail: three small green steps on the line, each with a +0.4% tick floating up from the leading point and a flash on the header price."],
    ["blast", BLAST.one, "Volume bars swell, an amber COLD BLAST news flag pins to the line, the camera eases closer and the tape reads COLD BLAST."],
    ["crash", CRASH.that, "That: one wide red candle punches through the floor, the axis zooms out to catch it, the header price turns red and counts to minus thirty-eight percent, a short shake and a red edge glow (no strobe), then a solid red HALTED banner slams in and the leading point blinks."],
    ["linked", RIDE.and, "The camera tilts down the terminal to three linked sub-charts, INVOICES, HIRING and SUPPORT, each tied to willowrig.co, all starting to slide together."],
    ["down", DOWN.invoices, "On each name the panel lights up and its line plunges; on each down it turns solid red with a big down arrow and DOWN."],
    ["ticket", TICKET.so, "Back up: an order ticket slides over the halted chart, ORDER bet it all, ACCOUNT willowrig.co, STRATEGY cold email, and the button turns red: DON'T BET IT."],
    ["spread", SPREAD.cut, "Hard cut to a portfolio view: three sending-domain charts, trywillowrig.com, getwillowrig.io and willowrig.email, flat with amber WARMING tags; willowrig.co below marked NO COLD EMAIL, its dependants green again."],
    ["slow", SPREAD.slow, "Slow is the strategy: the camera pulls back to show the whole monitor and desk while the three lines climb at a steady, careful slope."],
    ["quiet", QUIET.some, "Quiet days: the lines flatten under a dim quiet band."],
    ["reply", QUIET.reply, "A green REPLY marker pops on the first line, then a second on the next, with a reply card from Hannah Kim: Funny timing, we're rebuilding onboarding now. Call next week?"],
    ["brand", BRAND.mailinfra, "The Mailinfra logo and a MANAGED pill take the portfolio header; the three tags flip to HEALTHY one by one."],
    ["cta", CTA.start, "A hero ticker banner fills the terminal: MAILINFRA · NOW LIVE, Start free, mailinfra.co in glowing green, Pay once it works., with the logo and a rising sparkline; the LED tape scrolls the same offer."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

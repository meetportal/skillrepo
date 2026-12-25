import { BRAND, DURATION, FLOOD, GATE, HOOK, INTRO, INV, LINES, MAIN, NAMES, OFFER, OVEN, REDO, REPLY, SAME, SCAN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(2, "r6-spam-2", -26, -0.8);
  add(HOOK.cut, "r6-whoosh-1", -25, 0.4);
  add(INTRO.belt, "r6-tap-1", -31, -0.6);
  add(INTRO.one, "r6-tap-2", -31, -0.4);
  [NAMES.invoice, NAMES.offer, NAMES.support].forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.3));
  add(FLOOD.cut, "r6-whoosh-2", -25, -0.5);
  for (let k = 0; k < 10; k++) add(FLOOD.pour + k * 7, `r6-tap-${(k % 3) + 1}`, -31 + (k > 5 ? 2 : 0), -0.9 + k * 0.08);
  add(FLOOD.big, "r6-thud-1", -21, -0.7);
  for (let k = 0; k < 8; k++) add(FLOOD.big + 4 + k * 4, `r6-tap-${(k % 3) + 1}`, -29, -0.5 + k * 0.06);
  add(FLOOD.cold, "r6-thud-2", -20, -0.4);
  add(SAME.cut, "r6-whoosh-3", -26, 0.2);
  add(SAME.domain, "r6-click-1", -26, -0.3);
  add(SAME.speed, "r6-riser-1", -26, -0.4);
  add(SAME.fast, "r6-toggle-1", -25, -0.6);
  add(SCAN.cut, "r6-whoosh-1", -26, -0.3);
  add(SCAN.stop, "r6-thud-1", -23, -0.9);
  add(SCAN.stop + 4, "r6-cap-1", -29, -0.5);
  add(SCAN.red, "r6-spam-1", -20, -0.4);
  add(SCAN.open, "r6-click-2", -22, -0.8);
  add(SCAN.open + 18, "r6-thud-2", -17, -0.6);
  add(SCAN.open + 30, "r6-thud-1", -20, -0.3);
  add(SCAN.spam, "r6-spam-2", -21, -0.2);
  add(INV.tip, "r6-toggle-1", -27, 0.3);
  add(INV.tip + 22, "r6-thud-2", -18, 0.2);
  add(INV.tag, "r6-marker-short-1", -27);
  add(INV.tag + 6, "r6-tap-3", -30, 0.6);
  add(REDO.wipe, "r6-whoosh-2", -22, 0.5);
  add(REDO.draw, "r6-marker-1", -29);
  add(REDO.draw + 14, "r6-marker-2", -30, 0.3);
  add(LINES.cut, "r6-whoosh-3", -23, 0.6);
  LINES.lights.forEach((t, i) => add(t, `r6-toggle-1`, -25, i * 0.4));
  LINES.domains.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.35));
  add(OVEN.move, "r6-whoosh-1", -27, 0.2);
  add(OVEN.oven, "r6-click-1", -26, -0.2);
  add(OVEN.slow, "r6-riser-1", -28, 0.3);
  add(OVEN.warm - 6, "r6-check-1", -25, 0.6);
  add(GATE.move, "r6-whoosh-2", -27, 0.3);
  [GATE.gate + 6, GATE.utne + 4, GATE.sahi].forEach((t, i) => {
    add(t, "r6-click-2", -26, i * 0.3);
    add(t + 8, `r6-pop-${(i % 3) + 1}`, -28, 0.2 + i * 0.3);
  });
  add(MAIN.cut, "r6-whoosh-3", -24, 0.4);
  add(MAIN.sign, "r6-toggle-1", -24, 0.6);
  add(MAIN.invoices, "r6-check-2", -25, 0.4);
  add(REPLY.move, "r6-whoosh-1", -25, 0.5);
  for (let k = 0; k < 8; k++) add(REPLY.drop + 14 + k * 8, `r6-tap-${(k % 3) + 1}`, -30, 0.2 + k * 0.08);
  add(REPLY.card, "r6-notify-1", -20);
  add(REPLY.card + 14, "r6-check-1", -23, 0.5);
  add(BRAND.pull, "r6-whoosh-2", -25, 0.3);
  add(BRAND.pull + 22, "r6-thud-1", -24, 0.6);
  BRAND.rows.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(OFFER.cut, "r6-whoosh-3", -24, 0.6);
  add(OFFER.free, "r6-pop-1", -24);
  add(OFFER.url, "r6-pop-3", -22);
  add(OFFER.under, "r6-marker-short-2", -28);
  add(OFFER.pay, "r6-pop-2", -26, 0.3);
  add(DURATION - 30, "r6-click-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["flash-forward", 0, "Close on a big riveted red SPAM bin under a red scanner glow: a heap of identical COLD envelopes, the INVOICE on top with a little manila tag reading bekasoor."],
    ["the-factory", HOOK.cut, "Hard cut to a warmly lit brick sorting hall: a steel conveyor with turning rollers and hazard stripes runs under a hanging willowrig.co sign; kraft parcel-envelopes ride by as the camera tracks."],
    ["three-labels", NAMES.invoice - 10, "The camera locks onto the belt: INVOICE, OFFER LETTER and SUPPORT REPLY ride side by side, each hopping as it is named."],
    ["cold-flood", FLOOD.cut, "Cut to a steel hopper marked COLD EMAIL pouring identical cold envelopes onto the belt; they pile up around the invoice until the belt is crowded."],
    ["one-domain-one-speed", SAME.cut, "Close on the pile under a belt speed dial: every label reads willowrig.co; on speed the needle swings from dheere to tez and the belt rushes."],
    ["scanner", SCAN.cut, "The pile stops under the glowing scanner arch; the scan line sweeps, the light turns a gentle red, the trapdoor drops and the cold envelopes tumble into the SPAM bin."],
    ["invoice-falls", INV.tip - 14, "The invoice reaches the trapdoor, tips and lands on top of the heap; a bekasoor tag swings onto it while the hall dims around it."],
    ["blueprint", REDO.wipe, "A blueprint wipes across the frame and draws the new plan: lines A, B and C with their sending domains, a warm-up oven, a limit gate and the main line."],
    ["three-lines", LINES.cut, "The blueprint wipes away to the rebuilt floor: three stacked belts, each starting from its own dock, lamps on one by one, then the docks light with trywillowrig.com, getwillowrig.io and willowrig.email."],
    ["warm-up-oven", OVEN.move, "Track to the warm-up oven over all three lines: its dial climbs slowly from thanda blue to garam orange and the envelopes come out warm."],
    ["limit-gate", GATE.move, "Track to the limit gate: striped flaps swing up for one envelope at a time per line, quota lamps light, roz bas utne."],
    ["main-line", MAIN.cut, "Cut up to the mezzanine: the willowrig.co main line under a glowing green MAIN LINE sign carries only invoices, offer letters and support replies, each invoice with a green tick."],
    ["reply-bin", REPLY.move, "Cut to the end of the three lines: they disappear into a glowing green INBOX housing, a REPLIES chute drops reply cards into a green REPLY bin, and the top card rises: Vikram Rao, Sahi time pe mail aaya. Kal call karein?"],
    ["mailinfra-plate", BRAND.pull, "The card sinks back and a riveted Mailinfra maker's plate swings down on chains: three sending domains Healthy, warm-up on, roz ki limit."],
    ["factory-sign", OFFER.cut, "Tilt up to the big bulb-lit factory sign: Mailinfra, Free mein start karo, mailinfra.co underlined, Paise tab, jab kaam kare. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

import type { Rhythm } from "../kits/bedside-monitor-pro";
import { ECG, SAT_A, SAT_B } from "./rhythms";
import { AGAIN, BRAND, CALM, CTA, DURATION, HEAR, INVOICE, REPLY, RUN, SEND, SPAM, SPLIT } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number; len?: number };

const beatsIn = (r: Rhythm, from: number, to: number) => r.beats.filter((b) => b.at >= from && b.at < to && b.at >= 0).map((b) => Math.round(b.at));

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number, len?: number) =>
    cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}), ...(len ? { len } : {}) });
  const beep = (frame: number, db: number, pitch = 0) => add(frame, "09-ding", db, pitch, 0.13);

  beatsIn(ECG, 0, CALM.domain + 20).forEach((t) => beep(t, -27));
  beatsIn(ECG, CALM.domain + 46, SEND.now).forEach((t) => beep(t, -33));
  add(SEND.now + 4, "r6-click-1", -26);
  add(SEND.spike - 6, "r6-send-1", -21);
  add(SEND.spike, "05-sub", -18);
  add(SEND.spike + 1, "12-thump", -22);
  beep(SEND.spike, -24, 0.5);
  beatsIn(ECG, SEND.spike + 8, SPAM.one).forEach((t) => beep(t, -31, 0.3));
  add(SPAM.one, "r6-spam-1", -20);
  add(SPAM.one + 2, "10-error", -24);
  beatsIn(ECG, SPAM.one + 4, SPAM.two).forEach((t) => beep(t, -30, 0.6));
  add(SPAM.two, "r6-spam-2", -18);
  add(SPAM.two + 2, "09-buzzer", -26);
  beatsIn(ECG, SPAM.two + 4, INVOICE.row).forEach((t, i) => beep(t, -31, i % 2 ? 0.8 : 1));
  add(INVOICE.row + 2, "06-slide", -26);
  add(INVOICE.never - 2, "15-whir-short", -26, -0.6);
  add(INVOICE.stamp, "10-spam", -20);
  add(INVOICE.stamp + 1, "r6-thud-2", -20);
  add(RUN.banner, "09-buzzer", -27, -0.5);
  add(RUN.running - 6, "14-buzz", -28);
  add(SPLIT.so, "r6-whoosh-2", -28, -0.5);
  add(SPLIT.off, "08-sub", -24);
  add(SPLIT.off + 2, "10-green", -26);
  add(SPLIT.left - 6, "r6-whoosh-1", -22);
  add(SPLIT.left + 8, "15-clunk", -22, -0.3);
  add(SPLIT.right - 6, "r6-whoosh-3", -22, 0.3);
  add(SPLIT.right + 8, "15-clunk", -23, 0.3);
  beatsIn(SAT_A, SPLIT.domains, HEAR.back).forEach((t) => beep(t, -33, -1));
  beatsIn(SAT_B, SPLIT.domains, HEAR.back).forEach((t) => beep(t, -34, -0.6));
  beatsIn(ECG, HEAR.hear - 2, AGAIN.boring + 40).forEach((t) => beep(t, -26));
  add(HEAR.back + 2, "r6-whoosh-2", -27, -0.8);
  add(AGAIN.invoice, "r6-check-1", -25);
  add(REPLY.card, "06-slide", -26);
  add(REPLY.blip - 4, "r6-notify-1", -20);
  beep(REPLY.blip, -24, 1);
  add(BRAND.panel, "05-bloom", -25);
  [0, 1, 2].forEach((i) => add(BRAND.panel + 6 + i * 4, `r6-check-${(i % 2) + 1}`, -28, i * 0.3));
  beatsIn(ECG, BRAND.steady, CTA.start).forEach((t) => beep(t, -32));
  add(CTA.start, "r6-pop-1", -24);
  add(CTA.url, "r6-pop-3", -24, 0.3);
  add(CTA.url + 16, "r6-marker-short-2", -30);
  add(CTA.pay, "r6-pop-2", -26, 0.5);
  beatsIn(ECG, CTA.pay + 40, DURATION - 20).forEach((t) => beep(t, -33));
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["listen", 0, "Close on a bedside patient monitor in a dim hospital room at night: dark glass screen, phosphor-green ECG, SpO2 and DELIVERY 99% rows, patient label WILLOWRIG.CO, a COLD CAMPAIGN row marked QUEUED in amber. The status pill reads STEADY, then HEALTHY, BORING and PERFECT on the voice."],
    ["campaign", SEND.now, "The campaign row turns to SENDING, a huge spike runs through the ECG and the delivery trace bursts, the camera jolts and the heart rate word reads RAISED."],
    ["spam", SPAM.one, "Amber alarm: a gently pulsing SPAM REPORT banner takes the header, the lamp on the housing glows amber, traces turn amber, HR HIGH, delivery LOW."],
    ["spam-two", SPAM.two, "Red alarm: SPAM REPORT x2, the lamp and traces turn red, HR RACING."],
    ["invoice", INVOICE.row, "An INVOICE.PDF row slides in as SENDING; on never arrived it stamps NOT DELIVERED in solid red while the trace stutters and the delivery line drops flat."],
    ["running", RUN.banner, "The banner reads STILL RUNNING; the trace stays erratic and the camera has crept closer."],
    ["split", SPLIT.so, "Take the weight off: the alarm clears and the camera pulls back; two Mailinfra monitors slide in beside it, trywillowrig.com and getwillowrig.io, each with a slow low cyan WARMING trace; the main monitor slows to calm green, STEADY."],
    ["hear", HEAR.back, "The two monitors slide away and the camera returns close on the main screen; even beeps; the invoice row resends and turns DELIVERED; the status reads BORING again."],
    ["reply", REPLY.card, "A reply card from Daniel Reyes blips onto the screen, Good timing, actually. Free for a call this week?, with an uptick in the ECG and the heart rate."],
    ["brand", BRAND.panel, "The Mailinfra logo takes the header corner and a Mailinfra panel lists willowrig.co STEADY and the two sending domains WARMING."],
    ["cta", CTA.start, "The lower screen clears and Start free, mailinfra.co and Pay once it works. print across it in phosphor green at hero size while the calm ECG keeps sweeping above."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

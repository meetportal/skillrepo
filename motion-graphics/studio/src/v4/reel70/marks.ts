import { FONT } from "../kits/premium";
import { fit, linePts, loopPts, type Mark, measure, type Rest, script, stroke, tickPts } from "../kits/red-pen-pro";
import { DURATION, T } from "./timing";

export const L = 82;
export const Y = {
  no: 292,
  replies: 548,
  ruleTop: 872,
  fromLabel: 944,
  newAddress: 1050,
  address: 1230,
  ruleFrom: 1450,
  subjectLabel: 1524,
  subject: [1648, 1768],
  nice: 1912,
  ruleSubject: 1968,
  hi: 2180,
  first: [2312, 2430],
  notes: 2588,
  mid: [2772, 2890],
  ask: [3156, 3274],
  perfect: 3486,
  sign: 3690,
} as const;

export const ADDRESS = { size: 106, weight: 600, tracking: -0.025 };
export const SUBJECT = { size: 108, weight: 680, tracking: -0.035 };
export const BODY = { size: 94, weight: 430, tracking: -0.025 };
export const INVOICE = { x: 40, y: 1330, w: 1000, h: 1180, address: 1604, size: 90 };
export const CARD = { x: 62, y: 1136, w: 1000, h: 850, row: 122, head: 158 };
export const PAD = { x: 22, y: -50, w: 1036, h: 1112 };
export const WARM_Y = CARD.y + CARD.head + CARD.row * 3 + 82;
export const PACE_Y = WARM_Y + 140;

const ui = (text: string, s: { size: number; weight: number; tracking: number }) => measure(text, s.size, s.weight, FONT.ui, s.tracking);

export const buildMarks = (): Mark[] => {
  const addressW = ui("sam@willowrig.co", ADDRESS);
  const userW = ui("sam@", ADDRESS);
  const billing = { size: INVOICE.size, weight: 600, tracking: -0.025 };
  const billUser = ui("billing@", billing);
  const billW = ui("billing@willowrig.co", billing);
  const kestrelX = L + ui("the team at ", BODY);
  const kestrelW = ui("Kestrel", BODY);
  const questionX = L + ui("on Thursday", BODY);
  const midW = ui("settle in faster.", BODY);
  const newSize = fit("sam@trywillowrig.com", 912);
  const samW = measure("sam@", newSize);
  const newW = measure("sam@trywillowrig.com", newSize);
  const hook = 230;
  const note = 100;
  const personalX = L + 4 + measure("short.", note) + 34;
  const fineX = personalX + measure("personal.", note) + 34;
  const startSize = fit("Start free", 852);
  const domainSize = fit("mailinfra.co", 860);
  const paySize = fit("Pay once it works", 880);
  return [
    script("no", "page", -120, 20, "no", 232, Y.no, hook, -3),
    script("replies", "page", -100, 40, "replies?", 162, Y.replies, hook, -3),
    stroke("hook", "page", -18, 46, loopPts(540, 395, 478, 318, "hook", 1.72, Math.PI * 1.2), 17),
    stroke("hookLine", "page", T.hookUnderline, 11, linePts(190, 606, 850, 574, "hl", 10), 17, true),
    stroke("arrow", "page", T.arrow, 9, [[884, 690], [930, 760], [922, 850], [868, 930]], 15),
    stroke("arrowHead", "page", T.arrow + 9, 5, [[902, 838], [872, 900], [866, 934], [900, 926], [948, 906]], 15),
    stroke("subj", "page", T.subjectLine, 24, linePts(L - 6, Y.subject[1] + 34, L + ui("about onboarding", SUBJECT) + 10, Y.subject[1] + 26, "sl", 7), 15, true),
    stroke("subjTick", "page", T.subjectTick, 9, tickPts(918, Y.subject[0] - 42, 156), 19, true),
    script("nice", "page", T.nice, 13, "nice.", 610, Y.nice + 6, 138, -5),
    script("short", "page", T.short, 15, "short.", L + 4, Y.notes + 10, note, -3),
    stroke("kestrel", "page", T.kestrel, 8, linePts(kestrelX - 4, Y.first[1] + 24, kestrelX + kestrelW + 6, Y.first[1] + 18, "kl", 5), 13, true),
    script("personal", "page", T.personal, 17, "personal.", personalX, Y.notes + 8, note, -2),
    script("fine", "page", T.fine, 9, "fine.", fineX, Y.notes + 6, note, -4),
    stroke("midTick", "page", T.midTick, 7, tickPts(L + midW + 110, Y.mid[1] - 40, 130), 17, true),
    stroke("question", "page", T.question, 15, loopPts(questionX + 26, Y.ask[1] - 36, 78, 84, "q", 1.3), 14),
    script("perfect", "page", T.perfect, 17, "perfect!", 230, Y.perfect + 14, 176, -4),
    stroke("perfectLine", "page", T.perfectLine, 8, linePts(246, Y.perfect + 52, 790, Y.perfect + 18, "pl", 8), 15, true),
    ...T.taps.map((t, i) => stroke(`tap${i}`, "page", t, 2, [[600 + i * 44, 2150 - i * 5], [604 + i * 44, 2153 - i * 5]], 19)),
    stroke("circle", "page", T.circle, 15, loopPts(L + addressW / 2, Y.address - 36, addressW / 2 + 54, 96, "c1", 1.1, Math.PI * 1.32, 0.03), 20),
    stroke("circle2", "page", T.circleAgain, 13, loopPts(L + addressW / 2 + 2, Y.address - 28, addressW / 2 + 46, 104, "c2", 1.06, Math.PI * 1.22, 0.02), 18),
    stroke("mainLine", "page", T.mainLine, 12, linePts(L + userW - 4, Y.address + 26, L + addressW - 6, Y.address + 20, "ml", 4), 13, true),
    stroke("invoiceCircle", "invoice", T.invoiceCircle, 15, loopPts(L + 10 + (billUser + billW) / 2, INVOICE.address - 32, (billW - billUser) / 2 + 36, 86, "ic", 1.12, Math.PI * 1.32, 0.03), 18),
    script("same", "invoice", T.same, 16, "same domain!", 290, INVOICE.address + 168, 118, -4),
    stroke("strike1", "page", T.strikes[0], 5, linePts(L - 26, Y.address - 14, L + addressW + 24, Y.address - 58, "s1", -6), 24),
    stroke("strike2", "page", T.strikes[1], 5, linePts(L - 14, Y.address - 66, L + addressW + 34, Y.address - 16, "s2", 6), 24),
    script("newAddress", "page", T.write, 43, "sam@trywillowrig.com", L - 4, Y.newAddress + 4, newSize, -0.8),
    stroke("tryLine", "page", T.tryLine, 8, linePts(L + samW, Y.newAddress + 34, L + newW, Y.newAddress + 24, "tl", 4), 13, true),
    stroke("warmTick", "card", T.warm, 8, tickPts(CARD.x + CARD.w - 92, WARM_Y - 8, 122), 19, true),
    stroke("paceTick", "card", T.pace, 8, tickPts(CARD.x + CARD.w - 92, PACE_Y - 8, 122), 19, true),
    stroke("wt0", "fresh", T.wordTicks[0], 6, tickPts(918, Y.subject[0] - 42, 150), 19, true),
    stroke("wt1", "fresh", T.wordTicks[1], 5, tickPts(900, Y.hi - 30, 150), 19, true),
    stroke("wt2", "fresh", T.wordTicks[2], 5, tickPts(L + midW + 110, Y.mid[1] - 40, 150), 19, true),
    stroke("wt3", "fresh", T.wordTicks[3], 6, tickPts(questionX + 150, Y.ask[1] - 40, 150), 19, true),
    script("start", "pad", T.start, 26, "Start free", 116, 370, startSize, -2),
    script("domain", "pad", T.domain, 34, "mailinfra.co", 112, 672, domainSize, -2),
    stroke("dl1", "pad", T.domainLines[0], 6, linePts(118, 716, 980, 682, "d1", 7), 16, true),
    stroke("dl2", "pad", T.domainLines[1], 5, linePts(176, 752, 930, 720, "d2", 7), 14, true),
    script("pay", "pad", T.pay, T.payEnd - T.pay, "Pay once it works", 104, 944, paySize, -2),
    stroke("final", "pad", T.finalLoop, 24, loopPts(536, 304, 476, 170, "fl", 1.45, Math.PI * 1.2, 0.045), 18),
  ];
};

export const RESTS: Rest[] = [
  { from: T.perfectLine + 10, to: T.taps[0]! - 8, x: 640, y: 2150 },
  { from: T.whip - 6, to: T.circle - 4, x: 760, y: 1160 },
  { from: T.circle + 15, to: T.circleAgain - 14, x: 700, y: 1400 },
  { from: T.circleAgain + 15, to: T.mainLine - 10, x: 700, y: 1400 },
  { from: T.pace + 10, to: T.fresh, x: 1500, y: 2100 },
  { from: T.fresh, to: T.wordTicks[0] - 14, x: 1400, y: 2100 },
  { from: T.wordTicks[3] + 7, to: T.start - 14, x: 1700, y: 3000 },
  { from: T.finalLoop + 28, to: DURATION, x: 930, y: 1072 },
];

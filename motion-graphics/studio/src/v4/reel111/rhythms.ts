import { rhythm } from "../kits/bedside-monitor-pro";
import { DURATION, INVOICE, REPLY, RUN, SEND, SPAM, SPLIT } from "./timing";

export const ECG = rhythm(
  [
    { from: -240, interval: 26 },
    { from: SEND.now, interval: 21 },
    { from: SEND.spike + 8, interval: 17, amp: 1.05 },
    { from: SPAM.one - 4, interval: 13, amp: 1.1 },
    { from: SPAM.two - 4, interval: 10, amp: 1.15 },
    { from: INVOICE.never - 8, interval: [7, 23], amp: 1.12, skip: 0.12, wide: 1.5 },
    { from: SPLIT.off, interval: 13 },
    { from: SPLIT.off + 30, interval: 17 },
    { from: SPLIT.off + 60, interval: 21 },
    { from: SPLIT.calm + 20, interval: 25 },
    { from: SPLIT.calm + 60, interval: 26 },
  ],
  DURATION,
  {
    extra: [
      { at: SEND.spike, amp: 2.3, wide: 1.2 },
      { at: REPLY.blip, amp: 1.5 },
    ],
    stutters: [
      [INVOICE.never - 2, INVOICE.never + 38],
      [RUN.banner + 8, RUN.banner + 30],
      [RUN.running - 12, RUN.running + 16],
    ],
    seed: "ecg",
  },
);

export const FLOW = rhythm(
  [
    { from: -240, interval: 46, amp: 0.8 },
    { from: SEND.now, interval: 28, amp: 0.85 },
    { from: SEND.spike - 4, interval: 6, amp: 1.05 },
    { from: SEND.spike + 40, interval: 13, amp: 1 },
    { from: SPAM.one, interval: [10, 32], amp: 0.7, skip: 0.3 },
    { from: INVOICE.never, interval: [14, 40], amp: 0.5, skip: 0.5 },
    { from: SPLIT.off + 20, interval: 30, amp: 0.75 },
    { from: SPLIT.calm + 20, interval: 46, amp: 0.8 },
  ],
  DURATION,
  { extra: [{ at: REPLY.blip + 4, amp: 1.25 }], flats: [[INVOICE.never - 4, INVOICE.never + 34]], stutters: [[RUN.running - 12, RUN.running + 16]], seed: "flow" },
);

export const SAT_A = rhythm([{ from: -240, interval: 42, amp: 0.5 }], DURATION, { seed: "sat-a" });
export const SAT_B = rhythm([{ from: -220, interval: 46, amp: 0.46 }], DURATION, { seed: "sat-b" });

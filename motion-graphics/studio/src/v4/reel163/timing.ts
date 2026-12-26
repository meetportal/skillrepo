import words from "../../../public/vo/163-hinglish-terminal/words.json";
import { type Press, typeSchedule } from "../kits/night-terminal-desk-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1614;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const wEnd = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.end) * FPS);
};

export const HOOK = { raat: w(0), baje: w(3), ek: w(4), dev: w(5), terminal: w(7) };
export const PLAN = { plan: w(8), simple: w(9), poori: w(11), list: w(12), cold: w(14), email: w(15) };
export const SEND = { send: w(16), command: w(17), chalaya: w(18), company: w(19), main: w(21), domain: w(22), se: w(23) };
export const GREEN = { pehle: w(24), sab: w(25), green: w(26) };
export const RAIN = { phir: w(27), errors: w(28), baarish: w(30) };
export const HIT = { bounce: w(31), spam: w(32), rate: w(33), aur: w(35), reputation: w(38), zero: w(39), end: wEnd(39) };
export const INV = { ab: w(40), invoices: w(41), nahi: w(43), rahe: w(45), end: wEnd(45) };
export const PLANMD = { toh: w(46), naya: w(49), plan: w(50), likha: w(51) };
export const DOMS = { cold: w(52), alag: w(56), domains: w(57) };
export const DNS = { dns: w(58), records: w(59), sahi: w(60), har: w(61), warm: w(64) };
export const DAILY = { roz: w(65), thode: w(66), emails: w(67), limit: w(68), andar: w(70) };
export const MAIN = { main: w(71), domain: w(72), sirf: w(73), invoices: w(74), liye: w(76) };
export const LATER = { do: w(77), baad: w(79), terminal: w(80), line: w(84), reply: w(85), aaya: w(86), end: wEnd(86) };
export const BRAND = { yeh: w(87), setup: w(89), mailinfra: w(90), hai: w(92) };
export const CTA = { free: w(93), mein: w(94), start: w(95), karo: w(96), paise: w(97), tab: w(98), jab: w(99), kaam: w(100), kare: w(101), end: wEnd(101) };

const last = (t: number[]) => t[t.length - 1]!;

export const HEAD_TEXT = "head all.csv";
export const HEAD_T = typeSchedule(HEAD_TEXT, PLAN.plan - 6, 1.5, "head");
export const HEAD_ENTER = last(HEAD_T) + 5;
export const NAMES = ["Priya Nair", "Daniel Okafor", "Maya Chen", "Arjun Mehta", "Nora Lind"];
export const NAME_AT = NAMES.map((_, k) => HEAD_ENTER + 4 + k * 4);
export const LIST_AT = Math.max(PLAN.list, NAME_AT[4]! + 6);

export const SEND1_TEXT = "send --list all.csv \\";
export const SEND2_TEXT = "  --from sam@willowrig.co";
export const SEND1_T = typeSchedule(SEND1_TEXT, SEND.send - 6, 1.45, "s1");
export const SEND2_T = typeSchedule(SEND2_TEXT, SEND.company - 6, 1.3, "s2");
export const SEND_ENTER = Math.max(last(SEND2_T) + 4, SEND.se + 2);
export const DOMAIN_MARK = Math.max(SEND.domain, last(SEND2_T) + 1);

export const PROG = { at: GREEN.pehle, stall: RAIN.phir + 4, sent: [GREEN.pehle + 8, GREEN.sab + 3, GREEN.green + 3] };

const cascadeTimes = () => {
  const out = [RAIN.phir + 8, RAIN.phir + 20];
  let t = RAIN.errors;
  let gap = 6;
  while (t < HIT.bounce - 6 && out.length < 30) {
    out.push(Math.round(t));
    t += gap;
    gap = Math.max(2, gap * 0.8);
  }
  return out;
};
export const CASCADE_AT = cascadeTimes();

export const PLAN_TEXT = "# naya plan\n- alag domains\n- warm-up\n- limit\n- main: invoices";
export const PLAN_T = typeSchedule(PLAN_TEXT, PLANMD.toh + 4, 0.8, "plan");
export const PLAN_CUT = DOMS.cold + 6;

export const DOMS_TEXT = "domains add trywillowrig.com getwillowrig.io willowrig.email";
export const DOMS_T = typeSchedule(DOMS_TEXT, PLAN_CUT + 2, 0.66, "doms");
export const DOMS_ENTER = last(DOMS_T) + 3;
export const DOM_ROW_AT = [0, 1, 2].map((k) => DOMS_ENTER + 4 + k * 6);
export const DNS_TICK_AT = [0, 1, 2].map((r) => [0, 1, 2].map((c) => DNS.dns + 4 + (r * 3 + c) * 5));

export const WARM_SCROLL = DNS.har - 8;
export const WARM_TEXT = "warmup start --all";
export const WARM_T = typeSchedule(WARM_TEXT, WARM_SCROLL + 4, 0.85, "warm");
export const WARM_ENTER = last(WARM_T) + 3;
export const DAY_AT = Array.from({ length: 14 }, (_, k) => WARM_ENTER + 10 + k * 7);
export const LIMIT_TEXT = "limit --per-day 30";
export const LIMIT_T = typeSchedule(LIMIT_TEXT, DAILY.limit - 10, 0.85, "limit");
export const LIMIT_ENTER = last(LIMIT_T) + 3;
export const LIMIT_SET = LIMIT_ENTER + 4;

export const ROUTE_SCROLL = MAIN.main - 8;
export const ROUTE1_TEXT = "route willowrig.co \\";
export const ROUTE2_TEXT = "  --only invoices";
export const ROUTE1_T = typeSchedule(ROUTE1_TEXT, ROUTE_SCROLL + 2, 0.8, "r1");
export const ROUTE2_T = typeSchedule(ROUTE2_TEXT, last(ROUTE1_T) + 3, 0.8, "r2");
export const ROUTE_ENTER = last(ROUTE2_T) + 3;
export const ROUTE_OK = Math.max(MAIN.invoices, ROUTE_ENTER + 5);
export const BILL_AT = MAIN.liye;

export const WIDE2 = LATER.do - 4;
export const PUSH2 = LATER.terminal + 10;
export const REPLY_AT = LATER.reply;
export const STATUS_AT = BRAND.setup;
export const STATUS_ROW_AT = [0, 1, 2, 3, 4].map((k) => BRAND.mailinfra + 4 + k * 5);
export const CTA_AT = CTA.free - 6;

const presses = (text: string, times: number[]): Press[] => times.map((at, i) => ({ at, ch: text[i]! }));

export const PRESSES: Press[] = [
  ...presses(HEAD_TEXT, HEAD_T),
  { at: HEAD_ENTER, ch: "\n" },
  ...presses(SEND1_TEXT, SEND1_T),
  ...presses(SEND2_TEXT, SEND2_T),
  { at: SEND_ENTER, ch: "\n" },
  ...presses(PLAN_TEXT, PLAN_T),
  ...presses(DOMS_TEXT, DOMS_T),
  { at: DOMS_ENTER, ch: "\n" },
  ...presses(WARM_TEXT, WARM_T),
  { at: WARM_ENTER, ch: "\n" },
  ...presses(LIMIT_TEXT, LIMIT_T),
  { at: LIMIT_ENTER, ch: "\n" },
  ...presses(ROUTE1_TEXT, ROUTE1_T),
  ...presses(ROUTE2_TEXT, ROUTE2_T),
  { at: ROUTE_ENTER, ch: "\n" },
];

export const CAPTION_HIDE: [number, number][] = [
  [WIDE2 + 4, PUSH2 + 26],
  [CTA_AT, DURATION],
];

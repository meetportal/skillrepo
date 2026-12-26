import {
  BILL_AT,
  BRAND,
  CASCADE_AT,
  CTA,
  CTA_AT,
  DAY_AT,
  DNS_TICK_AT,
  DOM_ROW_AT,
  DOMAIN_MARK,
  DOMS_ENTER,
  DOMS_T,
  DURATION,
  HEAD_ENTER,
  HEAD_T,
  HIT,
  HOOK,
  INV,
  LIMIT_ENTER,
  LIMIT_SET,
  LIMIT_T,
  LIST_AT,
  NAME_AT,
  PLAN,
  PLAN_CUT,
  PLAN_T,
  PLANMD,
  PROG,
  PUSH2,
  RAIN,
  REPLY_AT,
  ROUTE_ENTER,
  ROUTE_OK,
  ROUTE_SCROLL,
  ROUTE1_T,
  ROUTE2_T,
  SEND_ENTER,
  SEND1_T,
  SEND2_T,
  STATUS_AT,
  STATUS_ROW_AT,
  WARM_ENTER,
  WARM_SCROLL,
  WARM_T,
  WIDE2,
} from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const typing = (times: number[], seed: number) => {
    let last = -9;
    times.forEach((t, i) => {
      if (t - last < 2) return;
      last = t;
      add(t, `r6-key-${((i + seed) % 4) + 1}`, -31 + (i % 3), Math.round((((i * 7 + seed) % 5) * 0.2 - 0.4) * 10) / 10);
    });
  };
  add(0, "r6-room-1", -30);
  add(HOOK.baje, "15-tick", -31, -0.5);
  add(HOOK.ek - 8, "r6-whoosh-3", -29, -0.6);
  add(PLAN.plan - 8, "r6-whoosh-1", -26, -0.4);
  typing(HEAD_T, 0);
  add(HEAD_ENTER, "10-return", -27);
  NAME_AT.forEach((t, i) => add(t, "15-tick", -32, i * 0.2));
  add(LIST_AT, "r6-pop-1", -28);
  typing(SEND1_T, 1);
  typing(SEND2_T, 3);
  add(DOMAIN_MARK, "r6-marker-short-2", -28);
  add(SEND_ENTER, "10-return", -24, -0.3);
  add(PROG.at, "15-whir-short", -29);
  PROG.sent.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -27, i * 0.3));
  add(PROG.stall, "08-fail", -24);
  add(RAIN.errors - 4, "r6-whoosh-2", -24, -0.8);
  let lastErr = -9;
  CASCADE_AT.forEach((t, i) => {
    if (t - lastErr < 3) return;
    lastErr = t;
    add(t, "10-error", -30 + (i % 2) * 2, Math.round(((i % 5) * 0.2 - 0.4) * 10) / 10);
  });
  add(HIT.bounce - 3, "r6-thud-1", -18);
  add(HIT.bounce, "r6-spam-1", -22);
  add(HIT.spam, "r6-spam-2", -22);
  add(HIT.rate, "r6-thud-2", -20);
  add(HIT.reputation, "15-whir", -27, -1);
  add(HIT.zero, "14-fail", -20);
  add(INV.ab, "15-tick", -30);
  add(INV.invoices, "r6-pop-2", -28);
  add(INV.nahi, "r6-thud-1", -18, -0.6);
  add(INV.nahi + 1, "10-spam", -24);
  add(PLANMD.toh - 3, "r6-whoosh-1", -26, 0.4);
  typing(PLAN_T, 2);
  add(PLAN_CUT, "12-click", -26);
  typing(DOMS_T, 1);
  add(DOMS_ENTER, "10-return", -26);
  DOM_ROW_AT.forEach((t, i) => add(t, "r6-pop-1", -27, i * 0.4));
  DNS_TICK_AT.flat().forEach((t, i) => add(t, i % 2 ? "15-tick" : "10-tick-hi", -30, Math.round((i % 3) * 0.3 * 10) / 10));
  add(DNS_TICK_AT[2]![2]! + 4, "r6-check-2", -25);
  add(WARM_SCROLL, "r6-whoosh-2", -29, 0.4);
  typing(WARM_T, 3);
  add(WARM_ENTER, "10-return", -27);
  DAY_AT.forEach((t, i) => add(t, "15-tick", -32, Math.round(i * 0.07 * 10) / 10));
  typing(LIMIT_T, 0);
  add(LIMIT_ENTER, "10-return", -27, 0.2);
  add(LIMIT_SET, "r6-toggle-1", -26);
  add(ROUTE_SCROLL, "r6-whoosh-2", -29, 0.6);
  typing(ROUTE1_T, 2);
  typing(ROUTE2_T, 1);
  add(ROUTE_ENTER, "10-return", -27);
  add(ROUTE_OK, "r6-check-1", -24);
  add(BILL_AT, "15-tick", -30);
  add(BILL_AT + 8, "10-green", -24);
  add(WIDE2, "r6-whoosh-3", -25, -0.4);
  add(WIDE2 + 6, "10-swell", -26);
  add(PUSH2, "r6-whoosh-1", -26, 0.3);
  add(REPLY_AT, "r6-notify-1", -21);
  add(REPLY_AT + 2, "10-chime", -26);
  add(STATUS_AT, "r6-pop-2", -26);
  STATUS_ROW_AT.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -29, i * 0.2));
  add(BRAND.mailinfra, "12-snap", -27);
  add(CTA_AT, "r6-whoosh-2", -23);
  add(CTA_AT + 4, "05-sting", -24);
  add(CTA.free, "r6-click-1", -27);
  add(CTA.start, "r6-click-2", -27);
  add(CTA.karo + 8, "r6-pop-3", -24);
  add(CTA.paise, "r6-key-2", -30);
  add(CTA.kare, "r6-key-4", -30);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "hook", from: 0, to: PLAN.plan - 9, what: "Wide on a developer's desk at night, drifting slowly closer: a large monitor with a translucent dark terminal window and a warm glow, city lights out of focus through the window above, an architect lamp pouring a soft cone over a red mug with steam, a backlit keyboard, a notebook, and an amber seven segment alarm clock reading 2:00 AM. The caption sits over the window." },
  { id: "the-list", from: PLAN.plan - 8, to: 233, what: "Push in until the terminal fills the frame. head all.csv is typed with a block cursor; Priya Nair, Daniel Okafor, Maya Chen, Arjun Mehta and Nora Lind print, then an amber line: poori list." },
  { id: "send", from: 234, to: PROG.at - 1, what: "The output scrolls up and send --list all.csv --from sam@willowrig.co is typed across two lines in syntax colours; willowrig.co gets an amber underline on domain, Enter lands on se." },
  { id: "all-green", from: PROG.at, to: RAIN.phir - 1, what: "A block progress bar fills green and three sent lines tick green." },
  { id: "rain", from: RAIN.phir, to: HIT.bounce - 4, what: "The bar stalls red, then red error lines (550 bounced, 550 spam, 421 rate limited, rejected, deferred) cascade and scroll fast with a soft red glow; the camera eases back so the red light spills over the monitor, the wall and the desk." },
  { id: "verdict", from: HIT.bounce - 3, to: INV.ab - 7, what: "Hard cut close: big red summary rows land on each word (bounced 550, spam flagged, rate limit 421), then a reputation meter for willowrig.co drains from green through amber to empty and a red zero chip snaps in." },
  { id: "invoice", from: INV.ab - 6, to: PLANMD.toh - 4, what: "The output scrolls to a billing job: invoice-0412 to client, and a huge red blocked chip slams in with a short shake. The room is lit red." },
  { id: "plan-md", from: PLANMD.toh - 3, to: PLAN_CUT - 1, what: "Hard cut to a fresh plan.md in vim, the red fades out of the room: # naya plan, alag domains, warm-up, limit, main: invoices are typed fast with tildes below and an INSERT bar." },
  { id: "domains", from: PLAN_CUT, to: WARM_SCROLL - 1, what: "Back in the shell: domains add trywillowrig.com getwillowrig.io willowrig.email is typed, three domain rows print as added, and SPF, DKIM and DMARC chips tick green one by one under each." },
  { id: "warm-up", from: WARM_SCROLL, to: ROUTE_SCROLL - 1, what: "warmup start --all prints an ASCII block chart with one column per day over two weeks, amber cells turning green as they grow; limit --per-day 30 is typed and a dashed red limit line draws across the chart with every column under it." },
  { id: "main-domain", from: ROUTE_SCROLL, to: WIDE2 - 1, what: "route willowrig.co --only invoices is typed; a green chip lands: willowrig.co: invoices only, then the billing retry prints invoice-0412 to client with a green delivered chip." },
  { id: "two-weeks", from: WIDE2, to: REPLY_AT - 1, what: "The camera pulls back to the wide desk while morning light floods the window, the lamp goes off, the clock reads 9:30 AM and the title 2 weeks later sits in the sky; then the camera pushes back into the quiet terminal where replies --watch is waiting." },
  { id: "reply", from: REPLY_AT, to: STATUS_AT - 1, what: "One highlighted green line prints: reply from Neha Sharma: \"Haan, interesting. Is hafte call karein?\"" },
  { id: "mailinfra", from: STATUS_AT, to: CTA_AT - 1, what: "The camera settles as the Mailinfra logo prints below the reply with five green rows: three sending domains healthy, warm-up on and limit set, willowrig.co invoices only." },
  { id: "cta", from: CTA_AT, to: DURATION - 1, what: "The screen becomes a big terminal banner in an amber box: Mailinfra in glowing pixel blocks, Free mein start karo at hero size, a green mailinfra.co chip and Paise tab, jab kaam kare in amber with a blinking block cursor, morning light on the desk." },
];

import { CUT, END_AT, t } from "../../studio/src/v4/reel10/timing";
import { ENTER, RECHECK_ENTER, TYPED } from "../../studio/src/v4/reel10/typing";

const last = (xs: number[]) => xs[xs.length - 1] ?? 0;
const keys = [TYPED.setup, TYPED.check, TYPED.recheck].flatMap((x) => x.times.map((f, i) => ({ f, ch: x.text[i] ?? "" })).filter((_, i) => i % 3 === 0));
const stream = (at: number, len: number) => Array.from({ length: Math.ceil(len / 3) }, (_, i) => at + 2 + i);
const records = [
  { at: t(34) - 6, len: 39 },
  { at: t(35) - 2, len: 23 },
  { at: t(35) + 10, len: 22 },
];

const events = {
  keys,
  chatter: [] as number[],
  returns: [last(TYPED.check.times) + 3, ENTER, RECHECK_ENTER],
  errors: [t(9), t(11), t(14), t(15), t(17)],
  spam: t(23),
  green: t(43),
  rackIn: CUT.check,
  rackOut: CUT.setup - 2,
  whip: CUT.dns - 6,
  lines: [t(24), t(26), t(27), t(36), ...[0, 1, 2].map((k) => t(37) + k * 3)],
  domains: [t(28) - 6, t(28), t(28) + 6].map((f) => f + 6),
  panes: [0, 1, 2].map((k) => CUT.split + 1 + k * 4),
  warm: [0, 1, 2].map((k) => t(31) - 2 + k * 3),
  records: records.map((r) => r.at + 2 + Math.ceil(r.len / 3)),
  safe: [0, 1, 2].map((k) => t(41) + k * 3),
  summary: [0, 1, 2, 3, 4, 5].map((i) => RECHECK_ENTER + 2 + i * 2),
  wipe: END_AT - 16,
  end: END_AT,
};

await Bun.write(new URL("./events.json", import.meta.url), JSON.stringify(events, null, 1));
console.log(JSON.stringify({ ...events, keys: events.keys.length, chatter: events.chatter.length }));

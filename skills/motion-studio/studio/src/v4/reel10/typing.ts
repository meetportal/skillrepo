import { CUT, t } from "./timing";

const GAPS = [2, 1, 2, 3, 1, 2, 2, 1, 3, 2, 1, 2, 4, 1, 2, 2, 1, 2, 3, 1];

const human = (start: number, n: number, speed = 1) => {
  const out: number[] = [];
  let at = start;
  for (let i = 0; i < n; i++) {
    out.push(Math.round(at));
    at += (GAPS[i % GAPS.length] ?? 2) * speed;
  }
  return out;
};

export type Typed = { id: string; text: string; times: number[]; keys: boolean };

const typed = (id: string, text: string, start: number, speed: number, keys = true): Typed => ({ id, text, times: human(start, text.length, speed), keys });

export const PROMPT = "~/outbound $ ";
export const CHECK_PROMPT = "$ ";

export const TYPED = {
  setup: typed("setup", "mailinfra setup", CUT.setup + 4, 0.4),
  check: typed("check", "mailinfra check", CUT.check + 6, 0.5),
  spam: typed("spam", "landing in", t(21) - 2, 6 / 17, false),
  recheck: typed("recheck", "mailinfra check", CUT.green + 2, 0.3),
};

export const shown = (x: Typed, f: number) => x.times.filter((v) => v <= f).length;

export const ENTER = t(24) - 1;
export const RECHECK_ENTER = (TYPED.recheck.times[TYPED.recheck.times.length - 1] ?? 0) + 3;

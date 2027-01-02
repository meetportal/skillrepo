import { print, wordsOf } from "./type";

/** Hidden sentences. A sentence is written with its words in order; (letters) in brackets belong to the word but stay covered: "domain(s)", "(e)mail".
 *  "#2" behind a word takes the second one from there. A stop or comma of the text that is not written stays covered. */
export type Found = { word: number; /** character ranges that stay open */ open: [number, number][]; token: string };
const bare = (s: string) => s.toLowerCase().replace(/^[“‘"'(¡¿]+|[”’"').,:;!?…]+$/g, "");
type Token = { raw: string; plain: string; open: boolean[]; nth: number };
export const tokens = (sentence: string): Token[] => print(sentence).split(/\s+/).filter(Boolean).map((raw) => {
  const m = /^(.*?)(?:#(\d+))?$/.exec(raw)!, body = m[1]!; let shut = false, plain = ""; const open: boolean[] = [];
  for (const c of body) { if (c === "(") { if (shut) throw new Error(`"${raw}": a bracket inside a bracket`); shut = true; } else if (c === ")") { if (!shut) throw new Error(`"${raw}": ")" without "("`); shut = false; } else { plain += c; open.push(!shut); } }
  if (shut) throw new Error(`"${raw}": "(" is not closed`);
  if (!open.some(Boolean)) throw new Error(`"${raw}": nothing of it stays open`);
  return { raw, plain: plain.replace(/~/g, " "), open, nth: Number(m[2] ?? 1) };
});
/** Where a token sits inside a word, or -1. Whole words only; quotes and stops of the text around it do not count. */
const at = (t: Token, word: string): number => {
  const a = word.toLowerCase(), b = t.plain.toLowerCase();
  if (a === b) return 0;
  const i = a.indexOf(b);
  if (i < 0) return -1;
  return /[\p{L}\d]/u.test(a[i - 1] ?? "") || (/[\p{L}\d]/u.test(a[i + b.length] ?? "") && /[\p{L}\d]$/u.test(b)) ? -1 : i;
};
export type Search = { found: Found[]; missing?: { token: string; between: [string, string]; later: boolean; earlier: boolean } };
/** Looks for a sentence in the words of a text, first place first. */
export const search = (text: string, sentence: string): Search => {
  const ws = wordsOf(text).flat().map((w) => w.replace(/~/g, " ")), found: Found[] = []; let from = 0;
  for (const t of tokens(sentence)) {
    let n = t.nth, k = from, hit = -1;
    for (; k < ws.length; k++) { const i = at(t, ws[k]!); if (i >= 0 && --n === 0) { hit = i; break; } }
    if (hit < 0) return { found, missing: { token: t.raw, between: [from ? ws[from - 1]! : "(start)", ws[from] ?? "(end)"], later: false, earlier: ws.slice(0, from).some((w) => at(t, w) >= 0) } };
    const open: [number, number][] = [];
    t.open.forEach((o, q) => { if (!o) return; const l = open[open.length - 1]; if (l && l[1] === hit + q) l[1]++; else open.push([hit + q, hit + q + 1]); });
    found.push({ word: k, open, token: t.raw }); from = k + 1;
  }
  return { found };
};
export const find = (text: string, sentence: string, what: string): Found[] => {
  const r = search(text, sentence);
  if (r.missing) throw new Error(`${what}: "${r.missing.token}" is not in the text behind "${r.missing.between[0]}"${r.missing.earlier ? " (it only stands before it: a hidden sentence is read from top to bottom)" : ""}. tools/find_hidden.ts shows where it could go`);
  return r.found;
};
/** A name hidden in the letters of a text: the pieces, each one run of letters inside one word, in order; as few pieces as possible. */
export const searchLetters = (text: string, name: string, limit = 5): { sentence: string; pieces: number; words: number[] }[] => {
  const ws = wordsOf(text).flat(), goal = name.toLowerCase(), best: { sentence: string; pieces: number; words: number[] }[] = [];
  const memo = new Map<string, { s: string[]; w: number[] }[]>();
  const go = (from: number, done: number): { s: string[]; w: number[] }[] => {
    if (done === goal.length) return [{ s: [], w: [] }];
    const key = `${from}/${done}`; const had = memo.get(key); if (had) return had;
    const out: { s: string[]; w: number[] }[] = [];
    for (let k = from; k < ws.length; k++) {
      const w = ws[k]!.toLowerCase();
      for (let n = Math.min(goal.length - done, w.length); n >= 1; n--) {
        const part = goal.slice(done, done + n), i = w.indexOf(part); if (i < 0) continue;
        const raw = ws[k]!, say = (i ? `(${raw.slice(0, i)})` : "") + raw.slice(i, i + n) + (i + n < raw.length ? `(${raw.slice(i + n)})` : "");
        for (const r of go(k + 1, done + n).slice(0, limit)) out.push({ s: [say, ...r.s], w: [k, ...r.w] });
      }
    }
    out.sort((a, b) => a.s.length - b.s.length); const keep = out.slice(0, limit * 2); memo.set(key, keep); return keep;
  };
  for (const r of go(0, 0)) best.push({ sentence: r.s.join(" "), pieces: r.s.length, words: r.w });
  return best.sort((a, b) => a.pieces - b.pieces).slice(0, limit);
};
export { bare };

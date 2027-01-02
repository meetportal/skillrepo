import { print, wordsOf } from "./type";

/** Hidden sentences. A sentence is written with its words in order; (letters) in brackets belong to the word but stay covered: "domain(s)", "(e)mail".
 *  "#2" behind a word takes the second one from there. "a~few" are two words that stand side by side: for small words that are everywhere.
 *  "[main]" is a word that belongs to the sentence but lies under its bar: when the sentence is gathered it travels along, covered. A stop or comma of the text that is not written stays covered. */
export type Found = { word: number; /** character ranges that stay open */ open: [number, number][]; token: string; /** travels covered */ shut: boolean };
const bare = (s: string) => s.toLowerCase().replace(/^[“‘"'(¡¿]+|[”’"').,:;!?…]+$/g, "");
type Token = { raw: string; plain: string; open: boolean[]; nth: number; /** must follow straight on the token before */ near: boolean; shut: boolean };
export const tokens = (sentence: string): Token[] => print(sentence).split(/\s+/).filter(Boolean).flatMap((g) => g.split("~").filter(Boolean).map((raw, k) => ({ raw, near: k > 0 }))).map(({ raw: whole, near }) => {
  const shutIn = /^\[(.+)\](#\d+)?$/.exec(whole), raw = shutIn ? shutIn[1]! + (shutIn[2] ?? "") : whole;
  const m = /^(.*?)(?:#(\d+))?$/.exec(raw)!, body = m[1]!; let inside = false, plain = ""; const open: boolean[] = [];
  for (const c of body) { if (c === "(") { if (inside) throw new Error(`"${raw}": a bracket inside a bracket`); inside = true; } else if (c === ")") { if (!inside) throw new Error(`"${raw}": ")" without "("`); inside = false; } else { plain += c; open.push(!inside); } }
  if (inside) throw new Error(`"${raw}": "(" is not closed`);
  if (!open.some(Boolean)) throw new Error(`"${raw}": nothing of it stays open`);
  return { raw, plain, open, nth: Number(m[2] ?? 1), near, shut: !!shutIn };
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
  const ts = tokens(sentence);
  for (const [q, t] of ts.entries()) {
    const chain = ts.slice(q + 1).findIndex((u) => !u.near), group = t.near ? [] : ts.slice(q + 1, chain < 0 ? undefined : q + 1 + chain);
    let n = t.near ? 1 : t.nth, k = from, hit = -1;
    for (; k < (t.near ? Math.min(from + 1, ws.length) : ws.length); k++) { const i = at(t, ws[k]!); if (i >= 0 && group.every((u, m) => ws[k + 1 + m] !== undefined && at(u, ws[k + 1 + m]!) >= 0) && --n === 0) { hit = i; break; } }
    if (hit < 0) return { found, missing: { token: [t, ...group].map((u) => u.raw).join("~"), between: [from ? ws[from - 1]! : "(start)", ws[from] ?? "(end)"], later: false, earlier: ws.slice(0, from).some((w) => at(t, w) >= 0) } };
    const open: [number, number][] = [];
    t.open.forEach((o, q) => { if (!o) return; const l = open[open.length - 1]; if (l && l[1] === hit + q) l[1]++; else open.push([hit + q, hit + q + 1]); });
    found.push({ word: k, open, token: t.raw, shut: t.shut }); from = k + 1;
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
        // the rest of the same word may hold the next piece, as in "fra(nk)."
        const rest = raw.slice(i + n), next = goal.slice(done + n, done + n + 1), j = next ? rest.toLowerCase().indexOf(next) : -1;
        if (j > 0) { let m = 1; while (rest[j + m] && goal[done + n + m] === rest[j + m]!.toLowerCase()) m++; const both = (i ? `(${raw.slice(0, i)})` : "") + raw.slice(i, i + n) + `(${rest.slice(0, j)})` + rest.slice(j, j + m) + (j + m < rest.length ? `(${rest.slice(j + m)})` : ""); for (const r of go(k + 1, done + n + m).slice(0, limit)) out.push({ s: [both, ...r.s], w: [k, ...r.w] }); }
      }
    }
    out.sort((a, b) => a.s.length - b.s.length); const keep = out.slice(0, limit * 2); memo.set(key, keep); return keep;
  };
  for (const r of go(0, 0)) best.push({ sentence: r.s.join(" "), pieces: r.s.length, words: r.w });
  return best.sort((a, b) => a.pieces - b.pieces).slice(0, limit);
};
export { bare };

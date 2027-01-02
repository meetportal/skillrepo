/** Searches a text for hidden sentences. Run from studio/ (or anywhere):
 *  bun ../tools/find_hidden.ts text.txt "sent from your domain" "a second one"     is it in there, in reading order? which word is missing, and where would it have to stand?
 *  bun ../tools/find_hidden.ts text.txt --letters "mailinfra.co"                   a name hidden in the letters, in as few pieces as possible
 *  bun ../tools/find_hidden.ts text.txt --free                                     short sentences that are already in it, as raw material
 *  text.txt may also be a film.ts: then its first text is taken, or --text <name>. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { search, searchLetters, wordsOf } from "../studio/src/v4/kits/what-stays/hidden-all";
const args = process.argv.slice(2), file = args.shift();
if (!file) { console.error("usage: bun find_hidden.ts <text.txt or film.ts> \"a sentence\" ... | --letters <name> | --free"); process.exit(1); }
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const textName = opt("--text"), letters = opt("--letters"), free = args.includes("--free"); if (free) args.splice(args.indexOf("--free"), 1);
let text: string;
if (file.endsWith(".ts")) { const f = (await import(path.resolve(file))).film; const n = textName ?? Object.keys(f.texts)[0]!; if (!f.texts[n]) { console.error(`no text "${n}" in ${file}`); process.exit(1); } text = f.texts[n].text; } else text = readFileSync(file, "utf8").trim().replace(/\n(?!\n)/g, " ");
const ws = wordsOf(text).flat(); console.log(`${ws.length} words, ${text.length} letters`);
let bad = 0;
for (const s of args) {
  const r = search(text, s), at = new Set(r.found.map((f) => f.word));
  if (!r.missing) { console.log(`\nYES  ${s}\n     words ${r.found.map((f) => f.word + 1).join(", ")}; longest run without an open word: ${Math.max(...r.found.map((f, i) => f.word - (i ? r.found[i - 1]!.word : -1) - 1))}`); console.log("     " + ws.map((w, i) => (at.has(i) ? `[${w}]` : "▇".repeat(Math.min(w.length, 8)))).join(" ")); continue; }
  bad++; const m = r.missing, k = r.found.length ? r.found[r.found.length - 1]!.word : -1, close = ws.map((w, i) => [w, i] as const).filter(([w, i]) => i > k && w.toLowerCase().includes(m.token.replace(/[()#\d]/g, "").toLowerCase().slice(0, 3)));
  console.log(`\nNO   ${s}\n     found as far as: ${r.found.map((f) => f.token).join(" ") || "nothing"}\n     "${m.token}" has to stand somewhere behind "${m.between[0]}" (word ${k + 1})${m.earlier ? "; it is in the text, but earlier: move it down, or turn the sentence round" : ""}${close.length ? `; near it: ${close.slice(0, 4).map(([w]) => w).join(", ")} (letters can be covered: "domain(s)")` : ""}`);
}
if (letters) { const r = searchLetters(text, letters); if (!r.length) { bad++; let n = letters.length; while (n && !searchLetters(text, letters.slice(0, n)).length) n--; console.log(`\n"${letters}" is not in the letters; as far as "${letters.slice(0, n)}". The next word needs "${letters.slice(n, n + 3)}" in it, or at least "${letters[n]}"`); } for (const q of r) console.log(`\n${q.pieces} pieces: ${q.sentence}     words ${q.words.map((w) => w + 1).join(", ")}`); if (r.length) console.log('\nCopy the line into `reads`. Gather it with "+" between the pieces.'); }
if (free) {
  // small grammar: who or order, then a doing word, then what may follow
  const who = /^(i|you|we|they|it|nobody|everybody|this|that|he|she)$/, neg = /^(not|no|never|nothing|nobody|only|still)$/, verb = /^(is|are|was|will|may|can|must|do|does|has|have|had|need|want|know|see|say|make|take|give|go|come|stay|bring|pay|send|sent|cost|costs|cause|stop|start|wait|ask|read|call|leave|keep|sell|buy|trust|lie|hide|love|hate|eat|fear)$/, bare = ws.map((w) => w.toLowerCase().replace(/[^\p{L}’']/gu, "")), out = new Set<string>();
  for (let a = 0; a < ws.length; a++) for (let b = a + 1; b < ws.length; b++) { if (!who.test(bare[a]!) || !verb.test(bare[b]!)) continue; for (let c = b + 1; c < ws.length && out.size < 400; c++) { if (bare[c]!.length > 3 || neg.test(bare[c]!)) { const n = [...Array(c - b - 1)].map((_, q) => b + 1 + q).find((q) => neg.test(bare[q]!)); out.add([a, b, ...(n === undefined || n === c ? [] : [n]), c].map((i) => bare[i]).join(" ")); } } }
  const list = [...out]; console.log(`\n${list.length} raw sentences; every one is in reading order:`); for (const s of list.sort((x, y) => x.length - y.length).slice(0, 60)) console.log("  " + s);
  console.log("words a sentence can be built from: " + [["who", who], ["doing", verb], ["not", neg]].map(([n, r]) => `${n}: ${ws.filter((_, i) => (r as RegExp).test(bare[i]!)).join(" ")}`).join(" | "));
}
process.exit(bad ? 1 : 0);

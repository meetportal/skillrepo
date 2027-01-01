// Contrast of all four colours of a pair of inks.
//   bun tools/ink_pair.ts "#F6EEDD" "#F0567F" "#1F9A6B" ["#12323A"]      stock, ink a, ink b, and a proofed third colour if true printing is not good enough
//   bun tools/ink_pair.ts --list                                          tested pairs, best first
import { overprint } from "../studio/src/v4/kits/two-inks/film";

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const lum = (c: string) => { const v = rgb(c).map((q) => { const x = q / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!; };
export const ratio = (p: string, q: string) => { const [x, y] = [lum(p), lum(q)].sort((m, n) => n - m); return (x! + 0.05) / (y! + 0.05); };
export const PAIRS: [string, string, string, string, string][] = [
  ["raspberry and fern", "#F7F0E1", "#EE4F7E", "#1E9A66", "#1D3339"], ["tangerine and lagoon", "#F5EFE2", "#E4581A", "#1489A6", "#173A33"], ["violet and moss", "#F4F0E4", "#8A6BE6", "#5E9A2B", "#2A2F3C"],
  ["cobalt and brick", "#F3EDE0", "#3C7BEA", "#DE5B34", "#2E2A3A"], ["magenta and ochre", "#F6F0E3", "#D9559F", "#A97C0C", "#3B1A33"], ["leaf and iris", "#F6F1E4", "#2C9A54", "#8571EA", "#152F3C"], ["coral and petrol", "#F4EDE2", "#E6524C", "#15899A", "#17323A"],
];
const grade = (paper: string, a: string, b: string, both?: string) => {
  const c = overprint({ paper, a, b, ...(both ? { both } : {}) }), rows: [string, number, number, string][] = [
    ["ink a on stock", ratio(a, paper), 3, "words in ink a, holes in a"], ["ink b on stock", ratio(b, paper), 3, "words in ink b, holes in b"], ["both on stock", ratio(c, paper), 7, "small words"],
    ["both on ink a", ratio(c, a), 3, "words of b lying on a, holes in b over a"], ["both on ink b", ratio(c, b), 3, "words of a lying on b, holes in a over b"],
  ];
  return { c, rows, a: ratio(a, b) };
};
if (import.meta.main) {
  const q = process.argv.slice(2);
  if (q[0] === "--list") for (const [n, p, a, b, both] of PAIRS) { const g = grade(p, a, b, both); console.log(`${n.padEnd(22)} ${p} ${a} ${b} third ${g.c}  ${g.rows.map((r) => r[1].toFixed(1)).join("  ")}${g.rows.every((r) => r[1] >= r[2]) ? "  all good" : ""}`); }
  else {
    if (q.length < 3 || q.some((c) => !/^#[0-9A-Fa-f]{6}$/.test(c))) { console.error('usage: bun tools/ink_pair.ts "#stock" "#inkA" "#inkB" ["#third"]   colours as #RRGGBB, or --list'); process.exit(1); }
    const g = grade(q[0]!, q[1]!, q[2]!, q[3]);
    console.log(`third colour ${g.c}${q[3] ? " (proofed), true printing gives " + overprint({ paper: q[0]!, a: q[1]!, b: q[2]! }) : ""}`);
    for (const [n, v, need, use] of g.rows) console.log(`${v >= need ? "ok   " : "FAULT"} ${n.padEnd(15)} ${v.toFixed(1)}, needs ${need}   (${use})`);
    console.log(`     a beside b      ${g.a.toFixed(1)}   (equal weight is good: under 1.4 no word may depend on it)`);
    process.exit(g.rows.every((r) => r[1] >= r[2]) ? 0 : 1);
  }
}

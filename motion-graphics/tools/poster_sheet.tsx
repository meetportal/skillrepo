/** A sheet of frames in a few seconds, without Remotion: the drawing is plain SVG, so the page is built here and photographed once.
 *
 *   bun tools/poster_sheet.tsx studio/src/v4/reel<NN>/film.ts out.jpg [frames] [width] [columns]
 *
 * frames: "rest" (every poster in its last frame, default), "all:6" (every 6th), "120-160" or "120-160:2", or a list "3,40,77". One single frame is
 * drawn at the width you give, 1080 for full size. If the film folder has own drawing, export `Film` ({ f }) from index.tsx without useCurrentFrame inside and it is used. */
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Film } from "../studio/src/v4/kits/shape-posters/film";

const studio = path.resolve(import.meta.dir, "../studio"), need = createRequire(path.join(studio, "package.json"));
const React = need("react"), { renderToStaticMarkup } = need("react-dom/server");
const { Posters } = await import(path.join(studio, "src/v4/kits/shape-posters/index.tsx"));
const [file, out, which = "rest", width = "216", cols = "0"] = process.argv.slice(2);
if (!file || !out) { console.error("usage: bun tools/poster_sheet.tsx <film.ts> <out.jpg> [frames] [width] [columns]"); process.exit(1); }
const film = (await import(path.resolve(file))).film as Film, index = path.join(path.dirname(path.resolve(file)), "index.tsx");
const own = existsSync(index) ? (await import(index)).Film : undefined;
const range = (s: string): number[] => {
  if (s === "rest") return film.posters.map((_, i) => (film.posters[i + 1]?.at ?? film.frames) - 1);
  const [span, step] = s.split(":") as [string, string | undefined], [a, b] = span === "all" ? [0, film.frames - 1] : span.split("-").map(Number) as [number, number | undefined];
  return b === undefined ? [a] : Array.from({ length: Math.floor((b - a) / Number(step ?? 1)) + 1 }, (_, i) => a + i * Number(step ?? 1));
};
const frames = which.split(",").flatMap(range), w = Number(width), h = Math.round((w * 16) / 9), one = frames.length === 1;
const n = one ? 1 : Number(cols) || Math.min(frames.length, Math.floor(1900 / (w + 8)));
// ids must differ between the frames of one page
const cell = (f: number, k: number) => renderToStaticMarkup(React.createElement(own ?? Posters, own ? { f } : { film, f }), { identifierPrefix: `f${k}x` }).replace(/<svg width="\d+" height="\d+"/g, `<svg width="${w}" height="${h}"`);
const html = `<body style="margin:0;background:#777;font:12px monospace">${one ? "" : ""}<div style="display:grid;grid-template-columns:repeat(${n},${w}px);gap:${one ? 0 : 6}px;padding:${one ? 0 : 6}px">${frames.map((f, k) => `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${cell(f, k)}${one ? "" : `<b style="position:absolute;right:0;bottom:0;background:#fff;padding:1px 3px">${f}</b>`}</div>`).join("")}</div></body>`;
const roots = [process.env.PLAYWRIGHT, "playwright", "/opt/node22/lib/node_modules/playwright", "/usr/local/lib/node_modules/playwright"].filter(Boolean) as string[];
let chromium: any;
for (const r of roots) { try { chromium = (await import(r.startsWith("/") ? pathToFileURL(need.resolve(r)).href : r)).chromium; if (chromium) break; } catch {} }
if (!chromium) throw new Error("playwright not found; set PLAYWRIGHT to its folder");
const rows = Math.ceil(frames.length / n), pad = one ? 0 : 6;
const browser = await chromium.launch(process.env.REMOTION_BROWSER ? { executablePath: process.env.REMOTION_BROWSER } : {});
const page = await browser.newPage({ viewport: { width: n * w + (n - 1) * pad + 2 * pad, height: rows * h + (rows - 1) * pad + 2 * pad } });
await page.setContent(html);
await page.screenshot({ path: out, ...(out.endsWith(".png") ? {} : { type: "jpeg", quality: 90 }) });
await browser.close();
console.log(out, `${frames.length} frames`);

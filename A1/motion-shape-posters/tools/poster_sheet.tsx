/** A sheet of frames in a few seconds, without Remotion: the drawing is plain SVG, so the page is built here and photographed once.
 *
 *   bun tools/poster_sheet.tsx studio/src/v4/reel<NN>/film.ts out.jpg [frames] [width] [columns]
 *
 * frames: "rest" (every poster in its last frame, default), "all:6" (every 6th), "120-160" or "120-160:2", or a list "3,40,77". One single frame is
 * drawn at the width you give, 1080 for full size. If the film folder has own drawing, export `Film` ({ f }) from index.tsx without useCurrentFrame inside and it is used. */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Film } from "../studio/src/v4/kits/shape-posters/film";

const studio = path.resolve(import.meta.dir, "../studio"), need = createRequire(path.join(studio, "package.json"));
const React = need("react"), { renderToStaticMarkup } = need("react-dom/server");
const { Posters } = await import(path.join(studio, "src/v4/kits/shape-posters/index.tsx"));
const [file, to, which = "rest", width = "216", cols = "0"] = process.argv.slice(2);
if (!file || !to) { console.error("usage: bun tools/poster_sheet.tsx <film.ts> <out.jpg> [frames] [width] [columns]"); process.exit(1); }
const out = path.resolve(to);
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
const rows = Math.ceil(frames.length / n), pad = one ? 0 : 6;
// the browser is the one Remotion uses: fetched once, or the one named in REMOTION_BROWSER. It looks for it below the current folder.
process.chdir(studio);
const own_ = process.env.REMOTION_BROWSER, dir = mkdtempSync(path.join(tmpdir(), "sheet-")), file_ = path.join(dir, "page.html"), shot = path.join(dir, "shot.png");
const browser = await need("@remotion/renderer").openBrowser("chrome", own_ ? { browserExecutable: own_, chromeMode: "chrome-for-testing" } : {});
try {
  writeFileSync(file_, `<!doctype html><meta charset="utf-8">${html}`);
  const page = await browser.newPage({ context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => undefined });
  await page.setViewport({ width: n * w + (n - 1) * pad + 2 * pad, height: rows * h + (rows - 1) * pad + 2 * pad, deviceScaleFactor: 1 });
  await page.goto({ url: pathToFileURL(file_).href, timeout: 30000 });
  const { value } = await page._client().send("Page.captureScreenshot", { format: "png" });
  writeFileSync(shot, Buffer.from(value.data, "base64"));
  if (out.endsWith(".png")) copyFileSync(shot, out);
  else execFileSync("ffmpeg", ["-v", "error", "-y", "-i", shot, "-q:v", "2", out]);
} finally {
  await browser.close({ silent: true });
  rmSync(dir, { recursive: true, force: true });
}
console.log(out, `${frames.length} frames`);

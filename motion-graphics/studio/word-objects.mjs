/* Stills and film for word-objects reels, with only the files they need (a full bundle copies all of public/).
 *   node word-objects.mjs stills <folder in src/v4> <out dir> <scale> <frame> [frame ...]     or  every:15
 *   node word-objects.mjs render <folder in src/v4> <out.mp4> [scale] [first-last]            FAST=1 for a draft
 */
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const [mode, reel, out, ...rest] = process.argv.slice(2);
if (!["stills", "render"].includes(mode) || !out) { console.error("usage: see the head of word-objects.mjs"); process.exit(1); }
const exe = process.env.REMOTION_BROWSER ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = exe ? { browserExecutable: exe, chromeMode: "chrome-for-testing" } : {};
const pub = await mkdtemp(path.join(os.tmpdir(), "wo-public-"));
await cp("public/word-objects", path.join(pub, "word-objects"), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(`src/v4/${reel}/entry.ts`), publicDir: pub });
const puppeteerInstance = await openBrowser("chrome", browser);
const jobs = Number(process.env.JOBS ?? 4);
try {
  const composition = await selectComposition({ serveUrl, id: "WordObjects", puppeteerInstance, ...browser });
  if (mode === "stills") {
    const [scale = "0.5", ...fr] = rest; await mkdir(out, { recursive: true });
    const every = fr[0]?.startsWith("every:") ? Number(fr[0].slice(6)) : 0;
    const q = every ? Array.from({ length: Math.ceil(composition.durationInFrames / every) }, (_, i) => i * every) : fr.map(Number);
    await Promise.all(Array.from({ length: jobs }, async () => { for (let f = q.shift(); f !== undefined; f = q.shift()) await renderStill({ serveUrl, composition, frame: f, output: `${out}/f${String(f).padStart(4, "0")}.png`, imageFormat: "png", scale: Number(scale), puppeteerInstance, ...browser }); }));
  } else {
    const [scale = "1", range] = rest;
    let last = -10;
    await renderMedia({ serveUrl, composition, codec: "h264", outputLocation: path.resolve(out), scale: Number(scale), muted: true, crf: process.env.FAST ? 20 : 8, x264Preset: process.env.FAST ? "veryfast" : "medium", imageFormat: process.env.FAST ? "jpeg" : "png", pixelFormat: "yuv420p", colorSpace: "bt709", concurrency: jobs, puppeteerInstance, ...browser, ...(range ? { frameRange: range.split("-").map(Number) } : {}), onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 10) { last = p; console.log(p + "%"); } } });
  }
} finally { await puppeteerInstance.close({ silent: true }); await rm(pub, { recursive: true, force: true }); await rm(serveUrl, { recursive: true, force: true }); }

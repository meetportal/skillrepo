import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { rm } from "node:fs/promises";
import path from "node:path";
// one harmless warning about the memory of the container is left out
for (const k of ["log", "warn"]) { const say = console[k]; console[k] = (...a) => (/memory amounts|Memory reported|--memory flag|lower amount of memory/.test(String(a[0])) ? undefined : say(...a)); }
const [entry, comp, outDir, ...frames] = process.argv.slice(2);
const queue = frames.flatMap((f) => f.split(",")).map(Number);
if (!entry || !comp || !outDir || queue.length === 0 || queue.some((f) => !Number.isInteger(f))) {
  console.error("usage: node stills.mjs <entry.ts> <CompositionId> <out-dir> <frame> [frame ...]");
  process.exit(1);
}
const chromiumOptions = { gl: "angle" };
const [serveUrl, puppeteerInstance] = await Promise.all([bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") }), openBrowser("chrome", process.env.REMOTION_BROWSER ? { chromiumOptions, browserExecutable: process.env.REMOTION_BROWSER, chromeMode: "chrome-for-testing" } : { chromiumOptions })]);
try {
  const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 120000, logLevel: "error", ...(process.env.REMOTION_BROWSER ? { browserExecutable: process.env.REMOTION_BROWSER, chromeMode: "chrome-for-testing" } : {}) });
  const png = process.env.FORMAT === "png";
  const scale = Number(process.env.SCALE ?? 0.4);
  const worker = async () => {
    for (let f = queue.shift(); f !== undefined; f = queue.shift()) {
// a browser can hang without a word: 90 s, then once more
      const shot = () => Promise.race([renderStill({ serveUrl, composition, frame: f, output: `${outDir}/f${String(f).padStart(4, "0")}.${png ? "png" : "jpg"}`, imageFormat: png ? "png" : "jpeg", scale, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 120000, logLevel: "error" }), new Promise((_, no) => setTimeout(() => no(new Error(`still ${f} took longer than 90 s`)), 90000).unref())]);
      await shot().catch((e) => { if (!/longer than/.test(String(e))) throw e; return shot(); });
      console.log("still", f);
    }
  };
  await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, worker));
} finally {
  await puppeteerInstance.close({ silent: true });
  await rm(serveUrl, { recursive: true, force: true });
}

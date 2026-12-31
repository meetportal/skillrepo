import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { rm } from "node:fs/promises";
import path from "node:path";
const [entry, comp, outDir, ...frames] = process.argv.slice(2);
const queue = frames.flatMap((f) => f.split(",")).map(Number);
if (!entry || !comp || !outDir || queue.length === 0 || queue.some((f) => !Number.isInteger(f))) {
  console.error("usage: node stills.mjs <entry.ts> <CompositionId> <out-dir> <frame> [frame ...]");
  process.exit(1);
}
const inputProps = { guides: process.env.GUIDES === "1" };
const chromiumOptions = { gl: "angle" };
const [serveUrl, puppeteerInstance] = await Promise.all([bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") }), openBrowser("chrome", process.env.REMOTION_BROWSER ? { chromiumOptions, browserExecutable: process.env.REMOTION_BROWSER, chromeMode: "chrome-for-testing" } : { chromiumOptions })]);
try {
  const composition = await selectComposition({ inputProps, serveUrl, id: comp, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 120000, logLevel: "error", ...(process.env.REMOTION_BROWSER ? { browserExecutable: process.env.REMOTION_BROWSER, chromeMode: "chrome-for-testing" } : {}) });
  const png = process.env.FORMAT === "png";
  const scale = Number(process.env.SCALE ?? 0.4);
  const worker = async () => {
    for (let f = queue.shift(); f !== undefined; f = queue.shift()) {
      await renderStill({ inputProps, serveUrl, composition, frame: f, output: `${outDir}/f${String(f).padStart(4, "0")}.${png ? "png" : "jpg"}`, imageFormat: png ? "png" : "jpeg", scale, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 120000, logLevel: "error" });
      console.log("still", f);
    }
  };
  await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, worker));
} finally {
  await puppeteerInstance.close({ silent: true });
  await rm(serveUrl, { recursive: true, force: true });
}

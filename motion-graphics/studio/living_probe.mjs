// Runs a living-type film small and writes down where every letter is in every frame, for tools/living_check.py.
//   node living_probe.mjs <entry.ts> <CompositionId> <out.json> [from-to]        needs REMOTION_BROWSER; about 40 s for a whole film: three browsers share the work
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
// the renderer complains about container memory on every call: not our concern
for (const k of ["log", "warn", "error"]) { const say = console[k]; console[k] = (...a) => (/differing memory|Memory reported by|--memory flag|lower amount of memory|Unable to close browser tab/.test(String(a[0])) ? undefined : say(...a)); }
const [entry, comp, out, range] = process.argv.slice(2);
if (!entry || !comp || !out) { console.error("usage: node living_probe.mjs <entry.ts> <CompositionId> <out.json> [from-to]"); process.exit(1); }
const chromiumOptions = { gl: "angle" }, inputProps = { probe: true };
const ex = process.env.REMOTION_BROWSER ? { browserExecutable: process.env.REMOTION_BROWSER, chromeMode: "chrome-for-testing" } : {};
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve(process.env.PUBLIC_DIR ?? "public") });
const seen = new Map(), errors = [];
let frames = 0;
const part = async (k, n) => {
  const puppeteerInstance = await openBrowser("chrome", { chromiumOptions, ...ex });
  const dir = await mkdtemp(path.join(os.tmpdir(), "probe-"));
  try {
    const composition = await selectComposition({ serveUrl, id: comp, inputProps, chromiumOptions, puppeteerInstance, ...ex });
    frames = composition.durationInFrames;
    const [a, b] = range ? range.split("-").map(Number) : [0, frames - 1], step = Math.ceil((b - a + 1) / n);
    if (a + k * step > b) return;
    await renderFrames({
      composition, serveUrl, inputProps, outputDir: dir, imageFormat: "jpeg", scale: 0.1, concurrency: 2, muted: true, chromiumOptions, puppeteerInstance, ...ex,
      frameRange: [a + k * step, Math.min(b, a + (k + 1) * step - 1)], onStart: () => {}, onFrameUpdate: () => {},
      onBrowserLog: (l) => {
        if (!l.text.startsWith("LT ")) { if (l.type === "error") errors.push(l.text); return; }
        const v = JSON.parse(l.text.slice(3)); seen.set(v.flood ? `flood${v.f}` : `${v.f}|${v.scene}|${v.block ?? ""}|${v.text}|${v.g[0][8]}|${Math.round(v.g[0][2] / 40)}`, v);
      },
    });
  } finally {
    await puppeteerInstance.close({ silent: true });
    await rm(dir, { recursive: true, force: true });
  }
};
try {
  await Promise.all([0, 1, 2].map((k) => part(k, 3)));
  await writeFile(out, JSON.stringify({ comp, frames, words: [...seen.values()].sort((a, b) => a.f - b.f) }));
  console.log(out, seen.size, "words seen", errors.length ? "BROWSER ERRORS " + errors.slice(0, 3).join(" | ") : "");
} finally {
  await rm(serveUrl, { recursive: true, force: true });
}

import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [entry, comp, outDir, ...frames] = process.argv.slice(2);
if (!entry || !comp || !outDir || frames.length === 0) {
  console.error("usage: node stills.mjs <entry.ts> <CompositionId> <out-dir> <frame> [frame ...]");
  process.exit(1);
}
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions: { gl: "angle" } });
for (const f of frames.map(Number)) {
  const format = process.env.FORMAT === "png" ? "png" : "jpeg";
  await renderStill({ serveUrl, composition, frame: f, output: `${outDir}/f${String(f).padStart(4, "0")}.${format === "png" ? "png" : "jpg"}`, imageFormat: format, scale: Number(process.env.SCALE ?? 0.4), chromiumOptions: { gl: "angle" } });
  console.log("still", f);
}

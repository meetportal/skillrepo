// What the phone shows, for tools/phone_comp.py: renders the frames on which the screen changes and links the still ones to them.
// Frames that are already there are kept (tools/phone.sh empties the folder first unless RESUME=1).
// JOBS=3 node screen.mjs <entry> <composition> <out folder> <events.json>
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [entry, id, out, events] = process.argv.slice(2);
const { end, screen } = JSON.parse(fs.readFileSync(events, "utf8"));
const moving = new Set();
const span = (a, b) => { for (let f = Math.max(0, a); f <= Math.min(end - 1, b); f++) moving.add(f); };
for (const s of screen) {
  span(s.from, s.from);
  for (const n of s.notes) if (n.at >= s.from) span(n.at - 1, n.at + 24);
  if (s.wake !== null && s.wake >= s.from) span(s.wake - 1, s.wake + 8);
  if (s.sleep) { span(s.sleep - 27, s.sleep - 17); span(s.sleep - 1, s.sleep + 6); }
  if (s.back) span(s.back[0], s.back[1] + 1);
}
const name = (f) => path.join(out, `${String(f).padStart(5, "0")}.jpeg`);
fs.mkdirSync(out, { recursive: true });
const queue = [...moving].sort((a, b) => a - b);
console.log(`${queue.length} of ${end} frames change`);
const chromiumOptions = { gl: process.env.GL ?? "angle-egl" };
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "phone-screen-"));
fs.rmdirSync(outDir);
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public"), symlinkPublicDir: true, outDir });
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, chromiumOptions, puppeteerInstance: browser });
const todo = queue.filter((f) => !fs.existsSync(name(f)));
const worker = async () => {
  for (let f = todo.shift(); f !== undefined; f = todo.shift())
    for (let go = 1; ; go++) {
      try {
        const part = `${name(f)}.part.jpeg`;
        await renderStill({ serveUrl, composition, frame: f, output: part, imageFormat: "jpeg", jpegQuality: 96, chromiumOptions, puppeteerInstance: browser, overwrite: true });
        fs.renameSync(part, name(f));
        break;
      } catch (e) {
        if (go === 3) throw e;
      }
    }
};
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 3) }, worker));
await browser.close({ silent: true });
let last = 0;
for (let f = 0; f < end; f++) {
  if (moving.has(f)) last = f;
  else { fs.rmSync(name(f), { force: true }); fs.symlinkSync(path.basename(name(last)), name(f)); }
}
fs.rmSync(outDir, { recursive: true, force: true });
console.log("screen ready");

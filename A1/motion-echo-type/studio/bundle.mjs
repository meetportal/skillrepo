// node bundle.mjs <entry.ts> <out dir>: one bundle that several renders can share. (`remotion bundle` stops on machines with fewer cores than the config asks for.)
import { bundle } from "@remotion/bundler";
import path from "node:path";
const [entry, outDir] = process.argv.slice(2);
await bundle({ entryPoint: path.resolve(entry), outDir: path.resolve(outDir), publicDir: path.resolve("public") });

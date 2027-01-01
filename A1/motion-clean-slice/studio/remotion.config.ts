import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setConcurrency(Number(process.env.REEL_CONCURRENCY ?? 6));

const ffmpegThreads = process.env.FFMPEG_THREADS;
if (ffmpegThreads) {
  Config.overrideFfmpegCommand(({ args }) => [...args.slice(0, -1), "-threads", ffmpegThreads, "-filter_threads", ffmpegThreads, args[args.length - 1]]);
}

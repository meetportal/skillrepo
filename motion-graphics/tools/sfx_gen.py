import argparse
import json
import os
import pathlib
import subprocess
import urllib.error
import urllib.request


def load_key(root: pathlib.Path) -> str:
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    for line in (root / ".env").read_text().splitlines():
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("ELEVENLABS_API_KEY missing from environment and .env")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate sound effects from a list (name, prompt, seconds, variants) into studio/public/sfx as trimmed wav files")
    parser.add_argument("pack", type=pathlib.Path, help="json list of {name, prompt, seconds, variants, influence}")
    parser.add_argument("--out", type=pathlib.Path, default=pathlib.Path("studio/public/sfx"))
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parent.parent
    key = load_key(root)
    raw = root / "out" / "sfx_raw"
    raw.mkdir(parents=True, exist_ok=True)
    for item in json.loads(args.pack.read_text()):
        for v in range(1, item.get("variants", 2) + 1):
            name = f"{item['name']}-{v}"
            dst = args.out / f"{name}.wav"
            if dst.exists():
                continue
            body = {"text": item["prompt"], "model_id": item.get("model", "eleven_text_to_sound_v3"), "duration_seconds": item["seconds"], "prompt_influence": item.get("influence", 0.55)}
            req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=180) as response:
                    (raw / f"{name}.mp3").write_bytes(response.read())
            except urllib.error.HTTPError as error:
                raise SystemExit(f"{name}: {error.code} {error.read().decode()[:300]}") from error
            trim = "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.005," if item.get("trim", True) else ""
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(raw / f"{name}.mp3"), "-af", f"{trim}aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={max(0.05, item['seconds'] - 0.06)}:d=0.06", "-c:a", "pcm_s16le", str(dst)], check=True)
            peak = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(dst), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
            if "max_volume" not in peak:
                dst.unlink()
                raise SystemExit(f"{name}: silent after trimming, set trim to false")
            gain = item.get("peak", -3.0) - float(peak.split("max_volume: ")[1].split()[0])
            tmp = dst.with_suffix(".tmp.wav")
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(dst), "-af", f"volume={gain:.2f}dB", "-c:a", "pcm_s16le", str(tmp)], check=True)
            tmp.replace(dst)
            print(name, f"{gain:+.1f} dB")


if __name__ == "__main__":
    main()

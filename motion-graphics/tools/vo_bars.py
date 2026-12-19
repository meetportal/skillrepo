import argparse
import json
import pathlib
import subprocess

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main() -> None:
    parser = argparse.ArgumentParser(description="Write studio/public/vo/<id>/bars.json: RMS waveform bars of the voice-over, scaled 0 to 1")
    parser.add_argument("reel", help="reel id, for example 05-hinglish-chat-story")
    parser.add_argument("--bars", type=int, default=44)
    args = parser.parse_args()
    folder = ROOT / "studio" / "public" / "vo" / args.reel
    src = folder / "vo.wav" if (folder / "vo.wav").exists() else folder / "vo.mp3"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    audio = np.frombuffer(raw, np.float32)
    chunks = np.array_split(audio, args.bars)
    rms = np.array([float(np.sqrt(np.mean(c ** 2))) if len(c) else 0.0 for c in chunks])
    bars = np.round(rms / rms.max(), 3).tolist() if rms.max() > 0 else [0.0] * args.bars
    (folder / "bars.json").write_text(json.dumps(bars))
    print(f"{len(bars)} bars -> {folder / 'bars.json'}")


if __name__ == "__main__":
    main()

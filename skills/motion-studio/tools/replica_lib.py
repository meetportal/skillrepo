import json
import math
import pathlib
import subprocess

import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
STUDIES = ROOT / "refs" / "studies"
W, H, FPS = 1080, 1920, 30


def bezier(x1: float, y1: float, x2: float, y2: float):
    def at(t: float, a: float, b: float) -> float:
        return 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3

    def fn(p: float) -> float:
        if p <= 0:
            return 0.0
        if p >= 1:
            return 1.0
        lo, hi = 0.0, 1.0
        for _ in range(40):
            mid = (lo + hi) / 2
            if at(mid, x1, x2) < p:
                lo = mid
            else:
                hi = mid
        return at((lo + hi) / 2, y1, y2)

    return fn


def _power(k: int):
    return (
        lambda p: p ** k,
        lambda p: 1 - (1 - p) ** k,
        lambda p: 2 ** (k - 1) * p ** k if p < 0.5 else 1 - (-2 * p + 2) ** k / 2,
    )


EASES = {"linear": lambda p: p}
for _name, _k in [("quad", 2), ("cubic", 3), ("quart", 4), ("quint", 5)]:
    EASES[f"{_name}In"], EASES[f"{_name}Out"], EASES[f"{_name}InOut"] = _power(_k)
EASES.update({
    "sineIn": lambda p: 1 - math.cos(p * math.pi / 2),
    "sineOut": lambda p: math.sin(p * math.pi / 2),
    "sineInOut": lambda p: (1 - math.cos(math.pi * p)) / 2,
    "expoIn": lambda p: 0.0 if p <= 0 else 2 ** (10 * p - 10),
    "expoOut": lambda p: 1.0 if p >= 1 else 1 - 2 ** (-10 * p),
    "expoInOut": lambda p: 0.0 if p <= 0 else 1.0 if p >= 1 else (2 ** (20 * p - 10) / 2 if p < 0.5 else (2 - 2 ** (-20 * p + 10)) / 2),
    "circIn": lambda p: 1 - math.sqrt(max(0.0, 1 - p * p)),
    "circOut": lambda p: math.sqrt(max(0.0, 1 - (p - 1) ** 2)),
    "backOut": lambda p: 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2,
    "ease": bezier(0.25, 0.1, 0.25, 1),
    "easeInOut": bezier(0.42, 0, 0.58, 1),
    "easyEase": bezier(1 / 3, 0, 2 / 3, 1),
    "emphasized": bezier(0.05, 0.7, 0.1, 1),
    "standard": bezier(0.2, 0, 0, 1),
})


def spring(t: float, zeta: float, w: float) -> float:
    if t <= 0:
        return 0.0
    if zeta >= 1:
        return 1 - math.exp(-w * t) * (1 + w * t)
    wd = w * math.sqrt(1 - zeta * zeta)
    return 1 - math.exp(-zeta * w * t) * (math.cos(wd * t) + zeta * w / wd * math.sin(wd * t))


def probe(path: pathlib.Path) -> dict:
    out = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,avg_frame_rate,nb_frames:format=duration",
         "-of", "json", str(path)], capture_output=True, text=True, check=True).stdout)
    video = next(s for s in out["streams"] if s["codec_type"] == "video")
    rate = lambda r: float(r.split("/")[0]) / max(1.0, float(r.split("/")[1]))
    return {
        "width": video["width"], "height": video["height"], "fps": rate(video["r_frame_rate"]),
        "avg_fps": rate(video["avg_frame_rate"]), "duration": float(out["format"]["duration"]),
        "audio": any(s["codec_type"] == "audio" for s in out["streams"]),
    }


def frames(path: pathlib.Path, width: int = W, height: int = H, start: int = 0, count: int | None = None):
    cmd = ["ffmpeg", "-v", "error"]
    if start:
        cmd += ["-ss", f"{start / FPS:.4f}"]
    cmd += ["-i", str(path), "-vf", f"scale={width}:{height}:flags=area", "-f", "rawvideo", "-pix_fmt", "bgr24"]
    if count is not None:
        cmd += ["-frames:v", str(count)]
    proc = subprocess.Popen(cmd + ["-"], stdout=subprocess.PIPE)
    size = width * height * 3
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape(height, width, 3)
    proc.wait()


def frame_at(path: pathlib.Path, n: int) -> np.ndarray:
    return next(frames(path, start=n, count=1))


def resolve_video(name: str) -> pathlib.Path:
    study = STUDIES / name / "reference.mp4"
    if study.exists():
        return study
    path = pathlib.Path(name)
    if path.exists():
        return path.resolve()
    raise SystemExit(f"no study called {name} in refs/studies and no file at {name}")


def parse_frames(specs: list[str], last: int) -> list[int]:
    out = []
    for spec in specs:
        for part in spec.split(","):
            if not part:
                continue
            if part.endswith("s"):
                out.append(round(float(part[:-1]) * FPS))
            elif "-" in part:
                a, b = part.split("-")
                out.extend(range(int(a), int(b) + 1))
            else:
                out.append(int(part))
    return [min(max(0, f), last) for f in out]


def label(img: np.ndarray, text: str, color=(255, 255, 255), scale: float = 0.5) -> np.ndarray:
    (tw, th), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, scale, 1)
    cv2.rectangle(img, (0, 0), (tw + 8, th + 10), (0, 0, 0), -1)
    cv2.putText(img, text, (4, th + 5), cv2.FONT_HERSHEY_SIMPLEX, scale, color, 1, cv2.LINE_AA)
    return img


def grid_sheet(tiles: list[np.ndarray], cols: int) -> np.ndarray:
    blank = np.zeros_like(tiles[0])
    while len(tiles) % cols:
        tiles.append(blank)
    return np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)])

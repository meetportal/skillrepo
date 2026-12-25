"""The pen of reel 82: a tick in the calendar for every warm-up day, one on the word, then the weeks go by. Run after desk.sh print."""
import json, pathlib, shutil, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from desk_ink import Ink

W = json.loads((ROOT / "studio/public/vo/82-hinglish-first-day/words.json").read_text())
t = lambda i: round(W[i]["start"] * 30) + 6
P = ROOT / "out/desk/82-hinglish-first-day/prints"
k = Ink(P / "GymArt/f0007.png", colour=(28, 26, 196), seed=9)
starts = [t(32) - 1, t(33) + 2, t(33) + 11, t(33) + 20, t(34) - 1, t(34) + 7, t(35) - 1, t(35) + 7, t(36) - 1, t(36) + 7]
for i, at in enumerate(starts):
    x, y = 72 + (i % 7) * 136, 500 + (i // 7) * 270
    k.line(at, 5, [(x + 14, y + 92), (x + 46, y + 142), (x + 112, y + 14 + (i * 7) % 13)], 17)
shutil.rmtree(P / "ticks", ignore_errors=True)
k.render(t(31) - 12, starts[-1] + 6, P / "ticks")

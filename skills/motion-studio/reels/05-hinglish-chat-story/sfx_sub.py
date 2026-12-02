import pathlib

import numpy as np
from scipy.io import wavfile

SR = 48000
out = pathlib.Path(__file__).resolve().parent / "../../studio/public/sfx"
t = np.arange(int(1.1 * SR)) / SR
env = np.minimum(1, t / 0.003) * np.exp(-t / 0.42)
body = np.sin(2 * np.pi * np.cumsum(60 * np.exp(-t * 2.4) + 34) / SR) * env
x = np.stack([body, body], axis=1)
x = x / np.abs(x).max() * 0.89
wavfile.write(out / "05-sub.wav", SR, (x * 32767).astype(np.int16))
print("ok")

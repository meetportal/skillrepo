# 221-english-gps-reroute (gps-reroute v4)

Finished film: [`gps-reroute-v4-english.mp4`](gps-reroute-v4-english.mp4), 28.6 s, 1080x1920, 30 fps, 6.4 MB.

A fork in a red desert. One overloaded mail van takes the wide road TODAY and ends in a canyon at SPAM. Time runs backwards to the fork, and three small vans take the road SETUP to the inbox. The rewind is one unbroken flight; shot times are in `shots.json`.

## Own renderer

This film does not use the shared `tools/drive.sh`. It was already rendering when that engine was ready, so it has a small renderer of its own in `engine/`, built on the same principle.

| File | Job |
|---|---|
| `cut_voice.py` | cuts the voice from recorded lines of reels 137 and 71 |
| `engine/setup.sh` | fetches scans (Poly Haven, CC0) and fonts (OFL), builds the vans and letters |
| `engine/render.py` | `render.py <frames dir> <k> <m> <passes>`: every m-th frame from k; three processes, 14 passes, about 5.5 s a frame on four cores |
| `sound.py`, `finish.sh` | sound, then the two copies |

## Known weak points

- The road edge has a dark ragged fringe beside plain sand.
- Flying letters cover part of THE END on the road.
- SETUP touches the right edge for about a quarter second at 2.7 s.
- The sound was measured, not heard.

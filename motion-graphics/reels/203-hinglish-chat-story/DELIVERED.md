# Delivered: yes

- 28.8 s, 1080x1920, 30 fps, native size. Normal copy 21.9 MB, Drive copy 6.2 MB.
- Sound measured, not heard: -13.9 LUFS, true peak -1.7 dB (Drive copy -1.2 dB).
- Rendered with the tool in this folder, not with the lead's engine: when the engine arrived, a third of the pictures were already traced. The engine is merged into this branch.

Still weak:
- `qa.py` marks many frames as unsafe or touching the border, because the scene fills the picture. The words were placed by calculation instead; while a phone still slides, words can touch the border for a few frames.
- FREE MEIN starts a little above the safe line.
- Many shots are a phone on a table; variety comes from angle, light and place.
- Small chat text (names, "Invoice bheja hai") is soft.
- Two effects are only 4 dB under the end of a word ("se", "nahi").
- Render time was about 10 s of machine time per film frame, over the 7 s goal.

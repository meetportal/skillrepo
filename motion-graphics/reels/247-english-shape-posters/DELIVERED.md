# 247-english-shape-posters

Delivered: yes. `shape-posters-v2-english.mp4`, 26.0 s, 780 frames, 1080x1920, 30 fps, no voice.

| Copy | Size | Loudness | True peak |
|---|---|---|---|
| normal | 4.8 MB | -14.4 LUFS | -2.6 dB |
| Drive | 6.5 MB | -14.4 LUFS | -1.8 dB |

**Critics.** Four fresh critics, one per round: 7.4, 7.6, 7.8, 7.9. The aim of 8.5 was not reached. The fourth one's main points were corrected afterwards (own ground for "next door.", whole seal and concentric rings, shorter wall, larger address), and no critic has seen that version.

**Checks.** `poster_check.ts` clean. `flashes.py` none. `qa.py` no judder; the three pops it lists are the light going off, on, off. Landings within 2 frames of their sound. No digits on screen. Looked at as a sheet of 6 frames a second for the whole film, at the changes at every second frame, and at 270 px width.
`flow_check.py` still reports two things, both on purpose: grounds 38 to 42 frames apart in the opening run (it wants 45), and nothing moves in the last 50 frames.

**Weak.**
- "cold" divides opinion: one critic called the iceberg the best poster of the set, two others did not read it.
- "from" is handsome, but as a picture it only says "a source".
- The word stands on the same line in all posters. The wall needs that, but it costs surprise in the first seven seconds.
- The sound was measured, never heard.

**For the harvest.** `Wall`, `Hang`, `Sheet`, `diamond`, `shift`, `groundOver` with `leave: "stay"`, `cover` for quarters and doors, overlaps that follow a change. See ENGINE-ISSUES.md. Build: `studio/src/v4/reel247/build.sh`.

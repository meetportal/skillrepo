# 233-english-gradient-flow

Delivered: yes. "Knock, knock.", 28.0 s, 840 frames, 1080x1920, 30 fps, no voice.

| Copy | Size | Video | Audio |
|---|---|---|---|
| normal | 26.0 MB | 7.2 Mbps | AAC 192k |
| Drive | 6.4 MB | 1.7 Mbps | AAC 96k |

-14.1 LUFS, true peak -2 dB. Checked: ffprobe, `qa.py` (no judder), `flashes.py` (none), `flow_check.py` (clean, three strong brightness changes in the film), sheet at 4 frames per second, the main transitions, sixteen contact sounds on their frame. Two critic rounds: 7.5, then 8.8; its fixes are in, no third round.

Weak:
- Nobody has listened to it. The sound was only measured.
- "Domain, Inboxes, Warm-up" are three nouns; an outsider gets the bolts, not the detail.
- Built on its own code, not on the shared kit, which arrived when the film was already cut.
- Film A also says the words are not the problem; the line is one card here.

Rebuild: `python3 tools/flow_b_sound.py studio/src/v4/reel233/timing.ts out/233.wav`, then render `studio/src/v4/reel233/entry.ts`, composition `KnockKnock`, at `--scale=2 --gl=angle --muted`, and shrink to 1080x1920.

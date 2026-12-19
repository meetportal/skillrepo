# Reel 05 chat story: own QA notes

Voice: one Bella take, scribe check matches the script word for word (Mailinfra written as one word by scribe, fine). 1.1 s lead-in added so the founder's message sends before the voice note starts.

Pass 1 (first render):
- Opening macro on the composer cropped the left of the text and showed a mostly empty dark screen. Fixed: four earlier messages seeded in the thread, camera 1.18x with a right-leaning yaw.
- Push into the diagram bubble and the checklist row tracking cropped the left edge of left-aligned bubbles at 1.3 to 1.42x. Fixed: 1.2x and 1.14x centred on the card.
- Fly-out chips overlapped the tilted phone. Fixed: phone further left, chips further right, chip type 64 px.

Pass 2:
- qa flagged frames 33 to 37 as pops: the thread scroll when the voice note and first transcript bubble land within ten frames. Looked at the strip: it is the scroll, not a glitch, but it jumped. Fixed with a 13-frame cubic ease instead of a 10-frame expo.
- End: push into the reply bubble with expoIn, circle reveal of the cream end card from the centre; frames 630 to 660 checked.

Edge clipping flags are expected: the phone is deliberately cropped in every push-in.

Known weaknesses: the top third of the screen is empty in the full-phone shots early on (it is a chat), the phone in the wide chip shot is small and its text unreadable (the chips carry the words there), the voice is the free-tier band-limited take.

## Fix round 1 (blind review 5/10)

Build: `GL=swangle CONC=3 ENTRY=src/v4/reel05/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=66 MUSIC_DB=-10 tools/build.sh 05-hinglish-chat-story ChatStory mailinfra_reel05_chat-story_hinglish 4.8`. Final 21.8 s, -14.0 LUFS, -1.8 dBTP, LRA 2.3 LU, render 35 min on the shared CPU box.

What changed against each finding:
1. Hook: the founder's message is typed in the composer on frame 0 and sends on frame 3 while the camera swings out of a tilted close shot (12 deg, -12 deg) into the full phone; the voice starts at 0.45 s; six seeded messages fill the upper thread; nothing touches the frame edge.
2. Ending: no crash zoom. The reply is typed in three bursts, sends, and a cream iris with a peach rim grows from the send button over 13 frames (ease-out radius); the end card content starts 3 frames before the iris completes (2 plain cream frames remain, qa flags 563 and 564 as empty).
3. Bridge: the room warms from navy to amber through the checklist, the iris carries a peach rim, and the end card has a peach glow at the iris origin.
4. The checklist card header is the official white Mailinfra logo plus "setup".
5. Chips sit over the dimmed full-width phone (never shrunk to the left); chip type 76 px.
6. Safe zones: chips centred around x 480 with per-chip depth and offsets (rightmost edge about x 900); own end card (`endcard.tsx`) centred at x 490 with a 74 px headline, 52 px proof rows, 96 px pill, content from y 250 to about y 1490.
7. Burn: displacement heat shimmer, embers, a charred inner shadow, a flash and a short camera shake; the domain text stays readable.
8. Phone: thickness slab, rim light, moving glass sweep, contact shadow; chips on separate depths; bokeh parallax.
9. Checklist: each row ticks on its word with a camera punch-in per tick; the chips now fly toward the camera and clear in 8 frames before the card lands; the reply types in human bursts.
10. Audio: music bed raised to -10 dB (start 66 s of hear-what-they-say, steady section), hits with low end on the opening send, the checklist landing and the iris, sting on the CTA pill and a final hit on the pill pulse at 20.3 s.

Speed: `backdrop-filter` and blur glows inside the 3D phone were dropped (no visible change); the phone still costs about 1 s per frame at half scale in software GL.

QA: qa.py pops only at 557 (iris start, intended); edge clipping flags are the push-ins where the phone frame leaves the canvas. Strips checked at 0 to 24, 260 to 280, 552 to 600 and the last frame.

Known weaknesses: the checklist stretch is long because the voice spends 8 s on it; the end card still leaves the lower 20 % to the cream glow (the caption zone).

## Fix round 2 (blind review 6.5/10, reviews/reel05_r2)

Survivors from r1 were structural: the crowded tilted hook, the dead lower part of the frame and cropped phone, an exit unrelated to the chat, and a flat mix. Kept: the chat-story format with the status line and the typed reply, the burn-to-checklist beat, the warm lighting and the end card.

1. Message list is clipped to the area between a solid header and a solid composer; nothing scrolls over or above the header.
2. The whole phone stays in frame (scale 0.915, centred, at least 64 px margin); no push-ins that crop it, emphasis comes from small tilts and a 1 % punch.
3. The phone fills the frame top to bottom, so the dead band under it is gone.
4. Failure chips pop off in 4 frames before the chat un-dims; no two layers of red text.
5. End card holds 3.4 s (END_LEN 112) after it is built.
6. Hook: no tilt; the founder's line is typed in the composer on frame 0 and sends on frame 3, the older thread sits at 30 % and reveals after the voice note and transcript.
7. Type: bubbles 60 px (was 56), status 56 px, name 62 px, composer 58 px, all on a larger phone.
8. Envelopes stay inside the diagram card and stream into the domain pill.
9. Exit: the "Done." reply bubble expands into the cream card (orange to cream, corners to square) and the card fades in under it; no iris from a corner.
10. Mix: 0.35 s of air after "hai." where the domain burns with a thud and a synthesized sub hit, 0.3 s before "Mail Infra", 0.25 s before the reply, ticks and a sub on the checklist.

Hard-defect pass before the final render (stills at every cited time, mapped to the new timing): blank cream frames before the card fixed by starting the card under the bloom; the checklist card's spring overshoot covering the previous bubble fixed with a calm ease on the big cards and no overshoot on any bubble; the near-empty first second fixed by showing the older thread dimmed.

Round 2 build: 23.6 s, -14.0 LUFS, -1.7 dBTP, LRA 2.1 LU, render 22 min. qa.py: no holds, no empty frames; pops are the burn and the reply send. Final checked at every cited time (6, 60, 108, 150, 285, 292, 304, 410, 545, 583, 589, 592, 700).

## Defect pass (reviews/reel05_r3)

- The sent reply now holds 0.4 s, then its bubble expands with "Done. Ab bas likhna hai." still inside it, the text growing to 84 px and fading only as the card arrives (no blank orange slab).
- Text sizes: the burned pill 62 px (was 50), the checklist "setup" label 60 px; status 56 px.
- The opening impact under the send is 6 dB softer.
Taste notes (camera moves, checklist pacing, bokeh colour shifts) left as they are.

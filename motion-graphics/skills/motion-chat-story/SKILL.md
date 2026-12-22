---
name: motion-chat-story
description: Build a voiced chat-story reel (1080x1920, 30 fps) in Remotion with no footage. A phone floats in a dark warm room full of bokeh, a text thread between two people plays out, the voice-over is a voice note whose transcript bubbles light up word by word, a camera pushes into single bubbles, flies problem chips out of the phone and tracks a checklist message as it ticks off, then dives into the last bubble and circle-reveals the cream end card. Use for Mail Infra explainers in Hinglish or English, or any product whose pitch works as "a friend explains it over text".
---

# motion-chat-story

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/05-hinglish-chat-story` (composition `ChatStory`, code in `studio/src/v4/reel05/`, entry `studio/src/v4/reel05/entry.ts`). Same voice pipeline as `skills/motion-kinetic-type/SKILL.md`.

Build: `GL=swangle CONC=3 ENTRY=src/v4/reel05/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=66 MUSIC_DB=-10 tools/build.sh 05-hinglish-chat-story ChatStory mailinfra_reel05_chat-story_hinglish 5.0`. Voice pauses from `reels/05-hinglish-chat-story/pauses.py` (base take in `vo_base.wav`), cues from `cues.py`. DOM only, but the 3D-transformed phone is rasterised again every frame: on a shared 8-core box without a GPU it takes about 6 to 8 s per frame, so check with stills from one browser (`renderStill` in a loop) instead of preview renders.

## Look

- World: near-black warm room (`#1F1C30` to `#06070C`), a warm lamp glow top left, 17 lens-bokeh discs (soft fill, brighter rim) that parallax against the camera and grow on push-ins, a cool glow behind the phone, grain 0.08, vignette.
- Phone: dark device frame with a rim highlight and a moving screen glare; dark chat UI of our own design (no WhatsApp or iMessage look). Outgoing bubbles are an orange gradient (brand accent) with ink text and read ticks; incoming bubbles are navy tiles with white text.
- Type: Poppins only, 56 px in bubbles, 50 px minimum anywhere on the screen so that the full-phone shot at scale 0.86 still renders at least 44 px.

## Recipe

1. Voice: one take of the friend's voice note, starting at 0.45 s (mix `vo_at` 0.2 s plus the take's own lead). No long lead-in: the first word must arrive within half a second. Compute 44 RMS bars from the take into `bars.json` for the voice-note waveform.
2. Thread: start with six old messages already in the chat so the upper third of the first frame is not empty. The founder's question is already typed in the composer at frame 0 (the hook text) and sends on frame 3 while the camera is already swinging out of a tilted close shot.
3. The voice note bubble plays with the take (progress = VO position). Every spoken sentence also arrives as a transcript bubble whose words light from slate to white on their own word start (`Karaoke`), with the key words in red, orange or brand blue. These bubbles are the captions.
4. Layout is computed, not measured: every message has a fixed height (`textHeight(lines)`), messages stack from the composer upward and each new one grows in with expoOut, so the thread scrolls naturally. The camera reads the same `layout(f)` to aim at a bubble while it moves.
5. Camera is a list of keys `{at, dur, to(f), ease}`; each blends from the state of the previous keys to a (possibly moving) target. Shots: open macro on the composer, pull to the full phone, push into the diagram bubble, wide tilted phone with chips flying out, full phone, row-by-row tracking on the checklist, full phone, dive into the last bubble.
6. Rich bubbles carry the beats: a diagram bubble (envelopes stream into one domain pill that heats, shakes, cracks and gets a "burned" tag), a checklist card from "Mail Infra" whose rows tick on their words with a little proof visual each (domains split into three pills, a warm-up bar fills, three shields light, a limit slider snaps into the green).
7. End: the founder's reply is typed in three human bursts, sends, and a cream iris with a peach rim grows out of the send button over 13 frames (ease-out on the radius so the covered area grows evenly). The room warms toward amber during the checklist so the cream card is not a jump. The reel's own end card (`endcard.tsx`, a copy of the shared one made bigger) starts 3 frames before the iris finishes, with its peach glow at the iris origin, logo, two-line headline at 74 px, proof rows at 52 px, a 96 px gold pill, a hit at frame 44 and a looping shine.

## Rules the build proved

- Keep push-ins at or under 1.2x on left-aligned cards, centre x on the card (not the screen), or the left edge of the text crops.
- Fly-out chips sit over the dimmed, blurred full-width phone (never shrink the phone to the side: its text drops under 44 px and it crops at x=0). Give each chip its own depth and x offset, keep them inside x 60 to 900, and fly them toward the camera and out in 8 frames so they are gone before the next card lands.
- Do not give the first frame an empty chat: seed old messages.
- Sound is small and tactile: synthesized pops for bubbles, a filtered-noise send whoosh, key clicks while typing, a soft two-tone tick per checklist row, a low thud on "burned", a shimmer under the end reveal (`studio/public/sfx/05-*.wav`).

## Pitfalls from the blind review (5/10, fixed in round 2)

- A frozen first frame and a 1.4 s wait for the voice lost the hook. Frame 0 must already move (camera swing) and show the hook text.
- A crash zoom into the reply bubble that snapped in 3 frames, held while a dot grew inside a word, then covered 40 % in one frame read as a glitch. Grow the iris from the send button, ease-out, no hold.
- The burned domain drawn as a red pill with a black zigzag read as a render error. Heat it: displacement shimmer, embers, charred inner shadow, a flash and a small camera shake; the text stays readable.
- `backdrop-filter` and `filter: blur()` glows inside the 3D phone are very slow in software GL; use plain gradients.
- The shared end card fills only the top 65 % of the frame; keep the reel's own bigger copy and centre the column at x 490 so nothing reaches the right rail.

## Files

| Piece | File |
|---|---|
| Phone parts: `Bubble`, `Karaoke`, `VoiceNote`, `TypingDots`, `Ticks`, `Header`, `Composer`, `Icon` | `studio/src/v4/reel05/phone.tsx` |
| Thread, layout, camera keys, room, diagram, checklist, chips, iris | `studio/src/v4/reel05/index.tsx` |
| End card (bigger copy of the shared one) | `studio/src/v4/reel05/endcard.tsx` |
| Word frames, durations | `studio/src/v4/reel05/timing.ts` |
| Script, shots, cues, review notes | `reels/05-hinglish-chat-story/` |
- Round 2 lessons: keep the whole phone in frame at about 0.92 scale and centred (it then fills the frame top to bottom); clip the message list between a solid header and composer; never let a bubble's spring overshoot (big cards grow over the bubble above); pop chips off before un-dimming; exit by expanding the reply bubble into the card and start the card under the bloom so no frame is blank cream.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 05 --id <NN>-<language>-<slug> --comp ChatStoryNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a floating phone in a dark bokeh room, a two-person thread, the voice note whose transcript lights word by word, rich bubbles for the beats, iris into the end card.
- Change for the new idea: the two people, the opening question, the rich bubbles (diagram, checklist), the chips that fly out.
- Scene grammar: seeded thread plus hook question; voice note; diagram bubble for the problem; chips fly out; checklist bubble for the fix; reply and iris. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: a friend explaining over text: a question, a diagnosis, a fix list, a reply; at most 50 words.
- Variations: room colour, bubble colours, a group chat, an inbox app instead of chat.
- Fits: peer advice, customer questions, quick diagnoses.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

---
name: motion-kinetic-type
description: Build a voiced 3D kinetic-type reel (1080x1920, 30 fps) in Remotion, with no footage. A lit clay 3D world (envelopes, folders, domain slabs, gates, trays) that a camera travels through with motion blurred whips, big masked headlines synced to the voice, one hero object carried across cuts, a processed voice-over with a ducked music bed and word keyed SFX, then frame by frame QA and a blind review loop. Use for Mail Infra motion graphics reels in English or Hinglish, or any brand that swaps in its own brand.json.
---

# motion-kinetic-type (v2)

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/01-hinglish-spam-folder` (composition `SpamFolderV2`, code in `studio/src/v2/reel01/`). Read `research/motion-bible.md` first: every number below comes from it, and it cites the research (`research/web-premium-motion.md`, `research/yt-reference-breakdowns.md`, the tutorial notes) and the reviews (`research/review-log.md`).

v1 of this skill (flat words on a gradient) was judged "really bad" and scored 5/10 by a blind reviewer once rebuilt as 3D. Why it failed and what fixed it is in `research/v1-critique.md` and the review log; do not go back to text-only frames.

## Pipeline

All commands from the repo root.

1. **Script** `reels/<id>/script.json`, at most 50 words, tokens `shown=said` (Hinglish: Roman on screen, Devanagari to the voice; `_` is a space). No numbers or claims outside `approvedClaims`.
2. **Voice**: `python3 -I tools/tts.py reels/<id>/script.json --out studio/public/vo/<id>` (ElevenLabs, key in `.env`; the free tier allows premade voices only, `eleven_v4` with `language_code` `hi` or `en`). Transcribe `vo.mp3` with ElevenLabs `scribe_v1` and compare before animating.
3. **Shot list** `reels/<id>/shots.md` and `shots.json` (`[{id, from, to, what}]` in frames): one shot per idea, 2 to 6 s, each with picture, camera, type, the object or move that carries it into the next shot, and its SFX. Write it before code.
4. **Build** the shots in `studio/src/v2/<reel>/` with the kit below; time everything from `t(i) = round(words[i].start * 30) + 6`.
5. **Render** muted with GPU GL: `cd studio && bunx remotion render src/index.ts <Id> ../out/v2/<id>_raw.mp4 --gl=angle --concurrency=6 --muted` (about 2.5 min for 27 s on an M4 Pro).
6. **Frame QA**: `.venv/bin/python -I tools/qa.py out/v2/<id>_raw.mp4 --shots reels/<id>/shots.json --out out/v2/qa<id>`. It writes per shot coverage, content height, motion and still frames, flags pops outside planned cuts, holds over 40 frames, empty frames, edge clipping, and writes a 30 fps strip per shot (first 10, thirds, last 10 frames) plus a 2 fps sheet. Look at every strip, then render full resolution stills (`bunx remotion still ... --frame=N --gl=angle`) wherever a strip looks off: the sheet hid a z-fighting label and half transparent text that only full stills showed.
7. **Mix**: `python3 -I tools/mix.py --vo ... --music studio/public/music/arpent.mp3 --music-start 2.3 --cues reels/<id>/cues.json --words studio/public/vo/<id>/words.json --lift-at <voice end + 0.25> --sfx-dir studio/public/sfx --duration <s> --out out/v2/<id>_mix.wav`. Voice chain: high-pass 80 Hz, FFT denoise, -2.5 dB at 250 Hz, +2 dB at 3.2 kHz, air shelf, de-esser, 3:1 compressor, limiter. Music is sidechain ducked under the voice and lifted 7 dB once the voice ends.
8. **Export**: `python3 -I tools/export.py out/v2/<id>_raw.mp4 --audio out/v2/<id>_mix.wav --words ... --out out/v2/final/<name>.mp4` (two pass loudnorm to -14 LUFS, true peak at most -1.5 dBTP, H.264 High, AAC 48 kHz, cover, SRT). Transcribe the delivered file and confirm every word.
9. **Blind review loop**: copy the MP4 alone into an empty folder and give a fresh agent only the file and one aim (judge frame by frame, score composition, typography, animation, transitions, 3D craft, colour, pacing, audio, ending, overall, list the 10 worst problems with frames and fixes). Fix, re-render, QA, review again with a new agent and the same brief. Log every round in `research/review-log.md`. Stop when the scores stop rising, not before two rounds.

## Kit

| Piece | File | What it does |
|---|---|---|
| `Set3D`, `Shot` | `v2/set.tsx` | one shot: ThreeCanvas with the brand light rig (hemisphere fill, key with PCF shadow, rim in the meaning colour), shadow catcher, camera function, `whipIn`/`whipOut` (camera target offset that accelerates out of one shot and decelerates into the next; keep it about 3.5 units so objects streak through frame instead of leaving an empty frame); `Shot` wraps it in a 12 sample `CameraMotionBlur` |
| tracks | `v2/track.ts` | `track`/`track3` keyframes, `arc3`, `win`, and the one easing family: `EMPH` (0.05, 0.7, 0.1, 1) in, `ACCEL` (0.3, 0, 1, 1) out, `IN_OUT` for camera |
| objects | `v2/objects.tsx` | clay `Envelope` (with SPF, DKIM, DMARC seal chips that light red or green), `Folder` (Spam or Inbox), `DomainSlab` (heat to burnt, LED), `Gate` (scan beam, verdict lamp), `Tray` |
| `Label` | `v2/label.tsx` | 3D text drawn into a canvas texture from the loaded Poppins. Never use troika/drei text under motion blur: each blur copy builds glyphs asynchronously and frames come out with missing letters |
| props | `v2/reel01/props.tsx` | `WarmupSlab` (cold blue to warm orange to green), `ClayFire` (lathe teardrops, emissive, noise flicker; matches the clay look, unlike particles or cones) |
| type | `v2/type.tsx` | `Headline`: left aligned at x 84, each line auto-fit to 900 px with the real font, masked word rises on the spoken frame, masked exits up; `chain()` makes each headline leave exactly as the next one starts (no dead frames, no overlap); `BackWord` for a giant word behind the 3D layer |
| `MorphLogo` | `v2/brand-logo.tsx` | the one logo: header size at top, eases to hero size with a shine on the brand line, eases back; never blinks |
| backdrop | `kinetic/stage.tsx` | DOM navy gradient, drifting grid, tint glow per story beat, vignette, grain (kept out of the blur layer, which otherwise bands the gradient) |
| `EndCard` | `lib/end-card.tsx` | cream end card, eased 16 frame circle wipe from a chosen origin, CTA pill in by 0.5 s |

## Rules the review loop proved

- Headline handover is exact: the old block finishes leaving on the frame the new one starts (`chain` in `v2/type.tsx`). Earlier, a gap read as dead air and an overlap read as a jumble; both were flagged by blind reviewers.
- Reveals fade and rise with a short blur, never through a mask: masks clipped descenders and sliced letters on every exit.
- A sentence block appears whole when its first word is spoken and holds while it is said; word by word builds left lines lopsided.
- Shots overlap by 3 frames each side and cross-dissolve at the whip's peak blur (`Shot` in `v2/set.tsx`), so no transition frame is empty.
- Lighting: `RoomEnvironment` image based light at 0.22, soft shadow maps, `ContactShadows` under the objects, rim light at 40 %. Soft glows never go inside the motion blur layer (16 stacked copies band them); put glows in the DOM backdrop and crossfade them per story beat.
- Missing things must look missing (dark chip with a red ✕), a rejection must bounce, a container must be labelled.

## Rules that held up in review

- Frame 0 is already moving, with the first word on screen.
- Hero objects fit about 900 px (one world unit is about 1920 / (2 x distance x 0.287) px at fov 32). Put the camera target on the object you are talking about; keep 3D below y 780 and type in y 280 to 760.
- A headline that the voice says in under 2 s is one building block, not several pages.
- The lighting tells the story: amber open, red problem, blue brand, green fix; accent words use the same code.
- The fix shot mirrors the problem shot (same layout, red becomes green) so the turn reads without sound.
- Few SFX, each on a visible event, 9 to 25 dB under the voice.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 01 --id <NN>-<language>-<slug> --comp SpamFolderNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: the lit clay world, one hero object carried across cuts, masked headlines on the voice, motion-blurred whips between sets.
- Change for the new idea: the hero object (envelope, folder, slab), the set pieces per beat, the headline words and their accent word.
- Scene grammar: hook headline over the hero; one set per problem (the hero visits it); a turn set; the fix sets; the hero lands home; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 6 to 8 sentences, one concrete object per sentence that the hero can visit; at most 50 words.
- Variations: swap the clay palette, the hero object (a package, a key, a ticket), and the sets (gates, trays, bridges).
- Fits: delivery journeys, before and after, anything with a physical metaphor.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

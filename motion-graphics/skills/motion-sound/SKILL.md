---
name: motion-sound
description: Score and mix a Mail Infra motion reel. Generates a music bed whose sections land on the reel's cut points, places one designed sound per visual event from the shared pack (or generates new foley), and mixes voice, music, sound effects and room tone to the reels loudness targets. Use after the picture is locked, when a reel sounds cheap, silent, stock or busy, or when the music fights the voice.
---

# motion-sound

Sound carries half of how premium a reel feels. Stock library music and a few generic clicks read as cheap; a bed cut to the picture, a sound for every visual event and a quiet room under the voice read as made. Background and sources: `research/r6-audio.md`.

## Music bed

1. Find the cut points: line starts from `studio/public/vo/<id>/takes.json` plus the voice offset (`VO_AT`), and the reel length (voice end plus the ending hold).
2. Write `reels/<id>/music.json` as a composition plan: one chunk per section, durations in milliseconds that add up exactly to the reel length, each at least 3000. Typical sections: hook (sparse, a catchy motif), problem (light groove under the voice), turn (drums stop, a filtered pad), fix (the confident groove), drop (just a pad or a riser, one to two seconds before the call to action), button (the groove returns and ends on one hard stop).

```json
{"model_id": "music_v2_5", "composition_plan": {"chunks": [
 {"text": "[Hook] {sparse plucked motif and ticking hats}", "duration_ms": 4000, "positive_styles": ["minimal electronic", "120 BPM", "F minor", "dry punchy kick", "catchy hook", "sparse"], "negative_styles": ["vocals", "epic", "orchestral", "ukulele", "busy lead melody"], "context_adherence": "high"}
]}}
```

3. Generate: `python3 tools/music.py reels/<id>/music.json --out studio/public/music/<id> --variants 1` (about 7 credits per second of music). It writes `bed_1.mp3` at exactly the planned length.
4. Always 120 BPM: one beat is 15 frames at 30 fps, one bar is 60. Cuts and hits go on beats when one is within four frames of the word.
5. Styles that fit: minimal electronic or light tech pulse for product reels, warm lo-fi house for chat and founder stories, playful plucks and snaps for drawn or handmade devices. Never inspiring corporate piano, ukulele, whistling, epic trailer builds, or busy melodies in the voice range.

## Sound effects

The shared pack is `studio/public/sfx/r6-*.wav` (peak normalised to -3 dBFS, variants `-1` to `-4`): `tap`, `click`, `key`, `send`, `whoosh`, `notify`, `spam`, `thud`, `riser`, `pop`, `msg-sent`, `vn-play`, `marker`, `marker-short`, `cap`, `check`, `toggle`, `room`. A device with its own material gets its own foley: add entries to a pack file (`tools/sfx_r6.json` is the pattern: name, prompt, seconds, variants) and run `python3 tools/sfx_gen.py <pack>.json` (about 40 credits per second). Prompts name the action, material, size, speed and space and end with "dry".

Cues go in `reels/<id>/cues.json`: `{"t": seconds, "name": "r6-pop-2", "db": -26, "pitch": 0.5}`, or `{"word": index, "frames": offset, ...}` to key a cue to a voice word.

- One hero sound per visual event, on the frame the motion peaks (a whoosh) or lands (a thud, a pop).
- Rotate variants and shift pitch by up to a semitone on repeats so nothing sounds copied.
- Nothing on looping motion or on every element of a stagger; a stagger gets one sound, or a soft run with each level 2 dB lower.
- Levels: keys and taps -32 to -28, clicks and pops -28 to -24, whooshes and sends -24 to -20, thuds and spam hits -20 to -16, chimes -24 to -20.

### Sound for things that look filmed

When the picture is a real place (the desk in `motion-build`), a music bed gives it away. Use only what that place would make: paper sliding, a slap on wood, fire, and a quiet room (`tools/raw_bed.py --stop 0`) at about -34 dB. `tools/desk_reel.py <id> --timing` writes these cues from the events in the picture, so sound and contact cannot drift apart. The voice should sound recorded in the same room: the owner's phone recording first, a generated voice second.

## Mix and export

`tools/build.sh` runs the whole chain. Settings per reel:

| Variable | Use |
|---|---|
| `MUSIC` | `studio/public/music/<id>/bed_1.mp3` |
| `MUSIC_START` | `0` for a generated bed |
| `MUSIC_DB` | bed level before ducking; start at -15 for a bed near -14 LUFS, -12 for a quiet one |
| `MUSIC_LIFT` | dB the bed rises after the last word; 3 for a bed that already has a button ending |
| `DROPS` | music drop windows in seconds, for example `27.4-30.4`, dipped by 14 dB |
| `VO_AT` | when the voice starts, in seconds |
| `ROOM_DB` | room tone level under everything, default -22 (it sits near -60 dBFS) |

The voice chain has no denoise or gate (breaths stay), 2.5:1 compression and a little early reflection; the music is ducked 4:1 under the voice with a midrange dip; the export lands at -14 LUFS with a true peak at or under -1.5 dBTP.

## Checks

- Every visual event that should be heard has a cue, and nothing else does.
- The bed's sections change on the picture's turns; the drop lands before the call to action; the reel ends on the bed's stop, not a fade.
- On a phone speaker at low volume every word is clear and the beat is still felt.
- The export report reads about -14 LUFS and a true peak at or under -1.5.

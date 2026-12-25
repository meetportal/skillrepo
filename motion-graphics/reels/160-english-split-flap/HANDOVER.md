# 160-english-split-flap: handover for the render

> **Pull before the finish step too.** `tools/flap_sound.py` now keeps the clatter 7 dB under every spoken word, and `finish` repairs peaks over -1 dB in the small copy by itself. `flashes.py` no longer stops on names without an underscore.
>
> **Pull before the film step.** Commit "Match the light of a landing flap" changed `tools/flap_film.py`: a flap that just landed was up to 20% lighter than at rest. Plates made before it stay valid; run `git pull` and then `flap.sh film`. If a film was already developed without it, develop it once more.

Night airport, one lamp, voice Jade, 26.9 s (807 frames, 30 fps, 1080x1920). The design is finished. No plates and no film were rendered on the first machine: everything below was judged on quick `look` pictures only.

## Commands (fresh clone, in `motion-graphics/`)

```bash
tools/flap.sh setup
tools/flap.sh check 160-english-split-flap
mkdir -p out/flap/160-english-split-flap
(setsid nohup tools/flap.sh plates 160-english-split-flap hook,macro,verdict,rake,hall,offer > out/flap/160-english-split-flap/plates.log 2>&1 < /dev/null &)
# wait for six PLATE lines and six files in out/flap/160-english-split-flap/plates/
tools/flap.sh stills 160-english-split-flap 0,60,95,104,130,155,161-171,235,255,280,320,355,367,400,436,500,530,560,592,615,660,705,716-722,806
(setsid nohup tools/flap.sh film 160-english-split-flap > out/flap/160-english-split-flap/film.log 2>&1 < /dev/null &)
# wait for out/flap/160-english-split-flap/raw.mp4 and for the process to end
tools/flap.sh finish 160-english-split-flap split-flap-v2-english
```

`finish` writes `out/flap/final/split-flap-v2-english.mp4` and `out/flap/drive/split-flap-v2-english.mp4`.

Running detached in one turn: a shell call ends after 10 minutes, so start plates and film as above and wait with calls of at most 9 minutes that sleep and look at the log, the files and the process (also stop waiting when the log shows an Error). Do not end the turn while a render runs; nothing wakes you. Expect 7 to 9 minutes a view on four cores when nothing else runs. Changes of words, times, shots, moves, exposure, ink need no new plates; a camera, a light, paint, board size or `place.py` does, for the views it touches.

## Final

- `film.json`: words, times, shots, six views, lights, grade. `place.py`: the airport of the skill plus a pale gate far left, joints, screen and barrier at the desk, and one column left out because it stood in front of the lens of `rake`.
- Voice cut in `studio/public/vo/160-english-split-flap/` (vo.wav, words.json, takes.json). Do not move or re-voice.
- Story: three rows collect what is the same; two rows MAIL become SPAM and REPLY; SENT FROM: MAIN DOMAIN over SPAM, OWN DOMAIN over REPLY; SLOW WARM UP, SAFE PACE; the SPAM row (row 4) is wiped and says WORKING at the end.
- The event: the row stops at `SP M`, 0.42 s of `hush`, then one single flap brings the A on the word "spam".
- Two keys: `key` from the left for hook, hall and offer; `keyR` from the right for macro, verdict and rake (`lampL` is the lamp there), so the black flaps never mirror the key.

`check` prints four lines, all wanted: both MAIL rows run before frame 0 (their last flap falls in frame 0), and `SP M` stands only 11 frames (it is the pause, not a word to read).

## Landings (frames)

| Spoken | at | On the board | last letter lands |
|---|---|---|---|
| email | 23.4 | SAME EMAIL | stands from frame 0 |
| list | 59.7 | SAME LIST | 59.7 |
| minute | 105.6 | SAME MINUTE | 105.6 |
| spam | 165.4 | SPAM | 165.4 |
| reply | 257.1 | REPLY | 257.1 |
| copy | 306.9 | SAME COPY | 306.9 |
| sent | 366.8 | SENT FROM | 366.3 |
| (pause after "from") | 389.6 | MAIN DOMAIN | 393 |
| own | 438.6 | OWN DOMAIN | 438.6 |
| Warmed | 486.6 | SLOW WARM UP | 486.6 |
| safe | 546.6 | SAFE PACE | 546.6 |
| Start | 588.4 | START | 586.7 |
| free | 602.8 | FREE | 602.8 |
| mailinfra.co | 624.4 | M, then left to right | 624.4 to 655.9 |
| You | 674.8 | YOU | 674.8 |
| pay | 689.2 | PAY | 689.2 |
| it's | 708.4 | IT'S | 708.4 |
| working | 720.4 | WORKING | 720.4 |

Computed by the solver, not measured in a film.

## Board words (read for spelling)

DEPARTURES (title), SAME EMAIL, SAME LIST, SAME MINUTE, SAME COPY, MAIL, SPAM, REPLY, SENT FROM, MAIN DOMAIN, OWN DOMAIN, SLOW WARM UP, SAFE PACE, START FREE, MAILINFRA.CO, YOU ONLY PAY, ONCE IT'S, WORKING. No digits, no real names.

## Open

- Seen so far, all from half-size `look` plates: all six views at full frame, 29 frames over the film as a small sheet, and frames 161 to 171 of the A cropped. The final times of SENT FROM, START FREE and YOU ONLY PAY were moved by a few frames after that sheet.
- `look` gives falling flaps flat light and no shadow. In those pictures a landing flap was darker than its neighbours and jumped lighter as it came to rest (frames 165 to 169). Real plates measure that light; check it first, in stills 161-171.
- Rake: the lamp turns the two lowest rows brown. If that reads as grey-brown rather than black, lower `lampL` in `views.rake.lights` from 0.7 to 0.5 (new plate for `rake`).
- Offer: flaps are a dark grey; if they lift in the good plate, try `"exposure": -0.1` on the view (no new plate). Address and pay line stand on neighbouring rows without a gap; letters about 75 px high.
- Offer shot 19.45 to 23.1 s: rows 0, 1 and 4 run at once. If it is too busy, let SPAM be wiped later or shorten the shot.
- The board is cleared of rows 2, 3 and 5 to 8 by a `set` exactly on the cut at 19.45 s; frame 583 and 584 must not show a mix.
- Hall: letters about 45 px, only for words that are also read elsewhere.
- Sound: no one can hear it here. A first mix before the last time changes gave 1794 clicks, voice -28.4 dB rms, board -30.0 dB rms; loudness was not yet finished.

## After the render

1. Contact sheet of the finished file: `ffmpeg -i <file> -vf "fps=3,scale=216:-1,tile=9x9" -frames:v 1 sheet.png`.
2. Every frame of two runs at a useful size: 135 to 171 (SP M, silence, A) and 693 to 725 (WORKING, over the cut).
3. First and last frame at full size, and every frame `flashes.py` names, with its neighbours.
4. A dark frame (about 320) and a fast one (about 95) of the drive copy next to the normal copy.
5. `finish` should report about 6.6 MB at most for the drive copy, about -14 LUFS, true peak at or under -1 dB, 807 frames. `qa.py` lists `edge_clipping` and `unsafe_frames` for every frame; that is normal here.
6. Fix real faults and render again. In the report say only what was seen, and that the sound was only measured.

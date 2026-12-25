# Handover: 161-hinglish-split-flap

> **Pull before the finish step too.** `tools/flap_sound.py` now keeps the clatter 7 dB under every spoken word, and `finish` repairs peaks over -1 dB in the small copy by itself. `flashes.py` no longer stops on names without an underscore.
>
> **Pull before the film step.** Commit "Match the light of a landing flap" changed `tools/flap_film.py`: a flap that just landed was up to 20% lighter than at rest. Plates made before it stay valid; run `git pull` and then `flap.sh film`. If a film was already developed without it, develop it once more.

29.0 s, 870 frames, 1080x1920, 30 fps, voice Raju, theme base `railway-morning`. The design is ready. No full film exists yet: nobody has seen it move, and nothing has been finished or delivered.

## Commands (from a fresh clone, inside `motion-graphics/`)

```bash
ID=161-hinglish-split-flap
tools/flap.sh setup
tools/flap.sh check $ID
mkdir -p out/flap/$ID
(setsid nohup tools/flap.sh plates $ID read,close,macro,rake,low,wide > out/flap/$ID/plates.log 2>&1 < /dev/null &)
# when plates/ holds six .npz files:
tools/flap.sh stills $ID 0,49,72-90,130,142,177,230,262,268-284,335,351,380-389,402,455,477,494,530,544,585,595,605-617,660,687,745,775,811,869
(setsid nohup tools/flap.sh film $ID > out/flap/$ID/film.log 2>&1 < /dev/null &)
# when raw.mp4 is written and the process has ended:
tools/flap.sh finish $ID split-flap-v3-hinglish
```

The plates are not in git, so all six views must be made. On the old machine a view took 9 to 15 minutes with other films running beside it.

**Running detached in one turn.** Start plates and film with `setsid nohup ... &` as above. Then wait with foreground calls of at most 9 minutes that sleep and look for `PLATE` lines, for `out/flap/$ID/plates/*.npz`, for `raw.mp4`, and check that the process is alive. Do not end the turn while a render runs: nothing wakes you. Never delete the lock files.

`film.json` is the source; edit it directly. Words, times, shots, moves, exposure, grade, ink and fan need no new plates. A view's camera, lamp share (`lights`), flap colour or roughness, and `place.py` do.

## Final

- Voice cut: `studio/public/vo/161-hinglish-split-flap/` (vo.wav, words.json, takes.json), `vo_at` 0.3. Do not change or move it.
- Words, landing times and shot order (21 shots).
- Six views: read, close, macro, rake, low, wide. Board 12 x 7, title SAMAY SARNI.
- `place.py`: the railway set, with the board hung from a beam of its own, a crate put on the floor, two benches turned, the round trees left out, and the roof cut back at the platform edge so the low sun reaches the upper rows. The strong sun is in the sky picture and comes from the front right. The lamp named `sun` is a weaker one from the left and carries the fan's shadow.
- Do not rake from the left (negative `az` near -55): that is the sun's mirror angle and the board burns white. I tried it.

## Lines `check` still prints, and why they stay

- `DHYAN DEIN` starts before frame 0: wanted, so flaps are falling in frame 0.
- `QN&K S'L-` and `SPAM S'L-`: not words but the drum a few flaps before SPAM YARD, set at 8.945 s behind the cut to `close` at frame 269. In drafts the first flaps are already falling in that frame. The silence before the word leaves no time for a full run from an empty row.
- `REPLY DIBBE`: REPLY has landed while the second half still turns to AAYA.
- The spelling list also contains `QN&K` and `S'L-` for this reason.

## Landing of key words (planned by the solver, frames at 30 fps)

| Word | Spoken at | Lands at | Row |
|---|---|---|---|
| DHYAN DEIN | 50 (dein) | 50 | 1 |
| COLD EXPRESS | 93 (express) | 93 | 3 |
| EK HI DOMAIN | 142 (domain) | 142 | 4 |
| POORI LIST | 177 (list) | 177 | 5 |
| SPAM / YARD | 273 / 283 | 273 / 283 | 3 |
| NAYI | 337 | 337 | 0 |
| VYAVASTHA | 349 | 351 | 1 |
| TEEN | 379 | 379 | 3 |
| CHHOTI | 391 | 391 | 4 |
| TRAINEIN | 404 | 402 | 5 |
| APNA DOMAIN | 477 (domain) | 477, then 482 and 494 as a ripple | 3, 4, 5 |
| THODE DIBBE | 544 (dibbe) | 544 | 6 |
| TIME PE | 585 (pe) | 585 | 2 |
| INBOX JN | 605 (inbox), 617 (junction) | 605, 611, 617 | 3, 4, 5 |
| REPLY / AAYA | 675 / 687 | 675 / 687 | 6 |
| FREE MEIN | 724 (mein) | 724 | 0 |
| START KARO | 740 (karo) | 740 | 1 |
| MAILINFRA.CO | not spoken | 759 | 2 |
| PAISE TAB | 775 (tab) | 775 | 4 |
| JAB KAAM | 802 (kaam) | 802 | 5 |
| KARE | 811 | 811 | 6 |

The whole offer stands together from frame 811 to 870, 1.95 s. Silence: 8.42 to 9.02 s. Row 3 is the row that goes to SPAM YARD and later to INBOX JN.

## Words on the board

YATRI, DHYAN DEIN, COLD EMAIL, COLD EXPRESS, EK HI DOMAIN, POORI LIST, SPAM YARD, NAYI, VYAVASTHA, TEEN, CHHOTI, TRAINEIN, APNA DOMAIN, THODE DIBBE, TIME PE, INBOX JN, REPLY AAYA, FREE MEIN, START KARO, MAILINFRA.CO, PAISE TAB, JAB KAAM, KARE. Title: SAMAY SARNI. "Roz" and "kripya" are spoken only.

## What was seen, and what was not

- `read`: good plate. Full size stills of frames 0 and 869 with the present grade; smaller, frames 8 to 13, 28, 170, 360 and 690 with an earlier grade.
- `macro`: a good plate was seen with stronger lamp light, and its flaps were too brown. The lamp share is now 0.45 and exposure -0.45; that version was seen as one draft picture only, with near-black flaps.
- `close`, `rake`, `low`: draft pictures only. `wide`: one draft picture, made before the roof was cut back and before contrast went from 1.3 to 1.34, so its light on the board will differ. Look at it first.
- Not seen at all: any cut in motion, the kicks, the fan's shadow moving, the silence as picture, flashes, the film with its sound. Nobody has heard the sound; it was only measured.
- Sound measured in `mix.wav`: voice about -30 dB RMS, board about -34 before ducking; the silence falls to about -50.

## Open, and what I would try

- `close`: lit flaps are dark brown, not black. Exposure is -0.25. Next: -0.35, or `lights: {"sun": 0.7}` before its plate is made.
- Letters in full sun sit near white. Next: `flap.ink` down to about [0.66, 0.62, 0.51].
- Fast flaps in the rake drafts show faint steps in the blur. See whether the good plate has them.
- Moves: the macro once showed a black edge because `x` was 0.02. All `x` moves are now 0.007 to 0.012. Look at the picture edges on the last frame of each macro, rake and low shot.
- `EK HI DOMAIN` is cut by the right frame edge in the `close` shot at frame 269; it was read in full just before.
- Row 0 (FREE MEIN) is in the shade and has its own brighter ink. If it looks weak, lower `fan.dark` from 0.42.
- The letters in the read view are about 68 to 73 px high: over the 60 px limit, but smaller than on an 8 column board.

## Checks after the render

- [ ] stills at full size: every cut, the offer, and hook, SPAM YARD and INBOX JN side by side
- [ ] contact sheet at 3 frames a second: `ffmpeg -i FILE -vf "fps=3,scale=216:-1,tile=10x9" -frames:v 1 sheet.jpg`
- [ ] every frame of two flap runs, for example 72 to 93 (macro) and 589 to 617 (three rows)
- [ ] first and last frame at full size, and each frame `flashes.py` names
- [ ] a dark frame and a fast frame of `out/flap/drive/split-flap-v3-hinglish.mp4` against the copy in `out/flap/final`
- [ ] small copy at most about 6.6 MB, about -14 LUFS, true peak at or under -1 dB; sizes and loudness are printed by `finish`

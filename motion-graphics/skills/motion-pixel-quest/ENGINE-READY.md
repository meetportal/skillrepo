# Engine ready

```bash
tools/pixel.sh setup                                   # once, about a minute
tools/pixel.sh cast                                    # a sheet of all players
tools/pixel.sh new 209-hinglish-pixel-quest            # copies the starter; edit film.py and voice.json, then
tools/pixel.sh voice 209-hinglish-pixel-quest          # cuts vo.wav, words.json, takes.json
tools/pixel.sh stills 209-hinglish-pixel-quest 0,1.2,3 # out/pixel/<id>/look.png
tools/pixel.sh check 209-hinglish-pixel-quest          # words, safe area, views, timing
tools/pixel.sh draft 209-hinglish-pixel-quest          # every third frame; then: sheet <id> 5 draft
tools/pixel.sh film 209-hinglish-pixel-quest           # all missing frames; film <id> <shot> renders a shot again
tools/pixel.sh finish 209-hinglish-pixel-quest <NAME>  # sound, mix, both copies, report
```

Measured on four cores: 0.45 to 0.6 s of clock per frame, a draft of 29 s in 2.5 minutes, the whole film in 7 to 9.

The film file is as in ENGINE-PLAN.md. New since then:

- `C.title(S, "WORD", paint, x, y, wide, high, side=, rot=, rise=)`: solid letters in front of the picture, placed in picture pixels (270 x 480; safe area x 18 to 252, y 68 to 325). `wide` 212 is the widest that stays safe when tilted.
- `cell_for(word, wide, distance, fov)`: letter size for words that stand in the world.
- `S.layer(mask)`: a second scene inside the picture (split screen). `S.tune = dict(...)` changes the look for this frame, `S.shake = (x, y)` in pixels.
- `Q.LOOKS` night, spam, dawn, day; `Q.arena`, `Q.gate`, `Q.pillar`, `Q.rock`, `Q.flame`, `Q.smoke`, `Q.burst`, `Q.embers`, `Q.rain`, `Q.confetti`.

Limits: shapes are recalculated each frame, so keep one thing under about 45 parts and a scene under about 600 things. A `Shape` built once must not be changed after its first use. Reflections show no shadows. Sounds: `tools/pixel_sound.py --test out/pixel/sounds` lists all names; a hit on a spoken word is ducked, put big hits just before the word.

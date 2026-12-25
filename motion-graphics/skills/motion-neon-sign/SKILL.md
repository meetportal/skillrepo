---
name: motion-neon-sign
description: Make voiced neon sign reels (1080x1920, 30 fps) that look filmed on a wet street at night, with no footage. A real sign is built in Blender from bent glass tubes, metal letter trays, cables and a transformer, and every tube's light is rendered as its own layer, so letters can strike, flicker, die and warm up in time with the voice. Use for moody night hooks, "your sign is broken" problem stories, words that turn into another word when letters go out, launches and before and after stories, in Hinglish or English.
---

# motion-neon-sign

The sign is the story. It says one thing when it is whole and another when half of it is dead, and the reason it died is a real thing on the wall under it. In reel 156 a sign reads SPRING CAMPAIGN, everything hangs on one transformer marked YOUR REAL DOMAIN, letters go out until only SP and AM are lit, then three boxes marked SENDING DOMAIN bring it back slowly.

> **Build to `motion-build`.** It decides safe zones, words and the ending; `motion-brief`, `motion-voice` and `motion-sound` decide the script, the voice and the mix. This skill supplies the device and the picture.

Example: `reels/156-english-neon-sign/film.py` (the sign, the cameras and the timing, one file). Reel 32 and `studio/src/v4/starter-neon-sign/` are the earlier drawn version, kept for quick drafts; do not use them for a finished reel.

## Why it looks real

- **Light is rendered, not painted.** Blender's path tracer works out what each tube does to the brick, the enamel, the trays and the puddle. No CSS glow comes close.
- **One layer per tube.** Light adds up. A frame is the sum of the layers, each times how bright that tube is now, so a dying letter also leaves the wall and the water. Flicker, order and timing are changed in minutes, without rendering again.
- **Few plates, many frames.** Each camera position is rendered two or three times along its move. `neon_comp.py` moves those pictures by their distance to the lens, so the tubes slide over the wall behind them.
- **The camera is a camera.** Bright tubes go pale in the middle before they clip (AgX), the lens spreads light at six widths, the exposure opens when the street goes dark, focus is shallow in close shots, and it is held by a person, not a crane.

## Steps

```bash
tools/neon.sh setup                         # once: Blender as a Python module, no sudo
tools/neon.sh new    <NN>-<language>-<slug> # copies reel 156's film.py
tools/neon.sh check  <id>                   # small plates of every view and a sheet of frames
tools/neon.sh plates <id>                   # the long step; carries on after an interruption
tools/neon.sh film   <id>                   # mixes the light, the camera, the rain
tools/neon.sh finish <id> <name> <cover s>  # sound, mix, export
```

A new voice goes in `studio/public/vo/<id>/` (`vo.wav`, `words.json`). `tools/vo_recut.py` makes a shorter cut from a voice-over that already exists. Look at the `check` sheet before `plates`.

What needs new plates: the sign, the cameras, the street light's position, focus. What does not: words, timing, flicker, brightness and colour of a tube, exposure, rain, smoke, sparks, captions, sound.

## The sign

Everything is in metres; `x` runs right, `z` up, the wall is `y = 0` and the camera is at negative `y`.

| Piece | Call in `build(st, name)` | Notes |
|---|---|---|
| Letters | `st.text(words, cap, x, z, base, color, group, gap, trough)` | group `t` gives layers `t0`, `t1`, one per letter; `each=False` puts the line in one layer |
| Metal trays | `trough=.03` | catches light round the tube, and keeps a dead letter readable as dead |
| Shapes | `st.tube(points, x, z, base, color, group)` | `nt.envelope`, `nt.pill`, or any list of points |
| Cabinet | `st.box(size, at, st.metal, bevel)` | enamelled steel; tubes on it use `BASE`, tubes on brick use `0` |
| Cause | `st.transformer(x, z, w, h, label, name, group, lamp)` | returns the terminals for `st.cable(a, b, sag)` |
| Arc | `st.flash(at)` | the light of a spark, layer `arc` |

- `tools/neon_type.py` holds a single-stroke alphabet. A real tube is one line of constant width with bent corners, never a filled font. Missing letters are added there as strokes, in cap heights.
- Tube ends turn back into the wall and are painted black. Leave a gap where two strokes meet.
- True neon is red-orange. Use it for the words that carry the story, one cool colour for the frame, green only for the result, warm white for small print.
- Hang no more than about 25 layers on one stage: each costs denoising time and memory.

### Words that die into another word

Find the bad word inside the good one, in order: SPRING CAMPAIGN holds SP and AM. Rows may break it, but the lit letters must sit close, left to right, top to bottom. The letters that stay are the first to strike in frame 0, so the reel opens on the bad word and nobody knows why yet.

## Light over time

`level(group, frame)` returns how bright a layer is. The behaviours in reel 156:

| Behaviour | Function | Looks like |
|---|---|---|
| Strike | `strike` | a few flashes in nine frames, then a hold that starts a little bright |
| Die | `die` | stutter and sink over 12 to 16 frames, each letter on its own frame |
| Sick | `KEEP` branch of `tube` | what is left dips at random, never fully out, so the word stays readable |
| Warm up | `WARMUP` | cold tubes come up slowly, one after the other; a weak tube is a deeper colour |
| Mains | `steady` | one or two percent of wobble on everything lit |

Every event hangs on a word index through `w(i)`, so a new take moves the picture with it.

## Shots

| Shot | Job | Camera |
|---|---|---|
| Wide | hook and payoff; sign, cause and puddle in one frame | 4 m back, eye below the sign, pushes in |
| Row | proof: a small green envelope lights per reply | 1.4 m, wide open |
| Rake | the failure, along the letters | from the side, so tubes stand off the panel |
| Tight | the bad word fills the frame | straight on, held |
| Box | the cause, with its label | low and close, smoke and arcs |
| Boxes | the fix, one breaker per word | same height, other side |
| Offer | a second sign straight on the brick | lights line by line with the voice |

Hard cuts on words. The offer lights as the voice says it and holds two seconds; the sign is the end card.

## Sound

`tools/neon_sound.py` reads the same `level` data. Rain and transformer hum lie under everything, each lit letter adds a note to a chord, so the chord thins out as letters die and only a rasping buzz is left under the bad word. Glass ticks when a tube catches, arcs snap, breakers clunk, and a reply rings like struck glass. There is no music bed.

## Checks

- Mute it: whole sign, dying sign, bad word, cause, fix, replies, offer.
- The bad word reads in frame 0 and in the tight shot at 360 px wide.
- Dead letters are visible but clearly dead. If they compete, lower `amb` and `street` in `level`.
- Look at a frame in the middle of each move for torn edges round the tubes. If there are any, give that view one more plate (`n=3`).
- The puddle shows the sign's light and changes when letters die.
- Rain is felt, not seen as lines. Captions never sit on a lit word: give a line its own height as a fourth value in `CAPTIONS`, or leave it out when the sign says it.

## Pitfalls

- A tube is a surface that glows, not a lamp inside clear glass: real glass round a light needs a hundred times the samples.
- Two groups with the same seed flicker together and look copied.
- Plates take about 20 MB per position. `out/neon/<id>/plates` can be deleted once a reel is signed off.
- Blender runs on the processor only; two renders at once are slower than one after the other at full size.

## Variations

- OPEN and CLOSED, VACANCY and NO VACANCY: one word lights the other's meaning.
- An arrow that chases, one layer per bulb.
- A Hinglish sign in Latin letters, or Devanagari strokes added to `neon_type.py`. Hindi captions need `CAPTION_FONT` in `film.py`: a file in `studio/public/fonts` that has Devanagari.
- A window sign with the street reflected in the pane.

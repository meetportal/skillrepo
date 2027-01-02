---
name: motion-clear-lens
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which a whole page is too small to read and one clear lens goes over it and finds the word that counts. Real set text drawn as outlines, sharp at every size, with true bending at the rim of the glass; a lens that reads along a line, searches, parts into several, closes round a word, shows another page than the one under it, or grows until it is the picture. Use for magnifier, magnifying glass, loupe, lens over text, small print, fine print, "look closer", "hidden in plain sight", find the word, glass bubble or glass pill over type, refraction on typography, one among many, with a voice or without.
---

# motion-clear-lens

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Example: `reels/334-english-clear-lens` (38 small questions slide until one word stands in a column; the small print is the offer). Starter: `studio/src/v4/starter-clear-lens/` (house notes, 18 s, every part once). Kit: `studio/src/v4/kits/clear-lens/`; all forms of glass and all small things on one picture: `gallery.tsx` (Commands).

## When to use, and when not

- Yes: a thought that is hidden in plenty (one question among forty, the clause nobody read, one odd piece in a thousand); "it was there all the time"; two truths, a large one and a small one; the same page read twice.
- No: a picture that gets sharp (`motion-focus-pull`), a pane with ribs in front of things (`motion-ribbed-glass`), one long text that is scrolled (`motion-long-page`), a letter as a window (`motion-type-window`), something hidden inside an object (`motion-xray-scanner`), words that are marked (`motion-marked-word`).
- Test: would the thought be lost if all of it were large? Then it needs a lens. If the page says nothing worth finding, it is decoration.

## The look, as rules

1. **The page is real.** Every small line is a sentence somebody could have written. People stop the film and read it. Never filler text, never the same line twice side by side.
2. **One glass.** Round or long, exact rim, flat middle, a bent rim, a short shadow. No handle, no hand, no detective, no second effect. Two or three glasses only when the thought has two or three things.
3. **Nothing is scaled.** The kit draws the page again through the profile of the glass, so type in the glass is as sharp as a poster. Do not put a picture under it.
4. **The large word is the picture.** In the glass one to four words, 110 px and more. What stands round it is page.
5. **One colour for one word.** The colour says "this one". It may be seen on the page too, once the glass has found it.
6. The page keeps its place. It moves only when the movement is the point (rows line up, rows go).

| Thing | Value |
|---|---|
| Page text | `size` 22 to 30, `lead` 1.7 to 1.9 times that, `wght` 430 to 520; fills the frame also below y 1300 |
| Key word in the glass | 110 to 210 px; second text 74 to 110; nothing that has to be read under 44 |
| Glass | round 560 to 760; long `[940 to 1000, 300 to 420]`; tall `[620, 1040]`; closing round words `[900, 210]`; three at once 400 to 440 each |
| `strength` | 4 to 8 for page text; 1.2 to 1.5 is "not yet"; over 9 one letter fills it |
| `flat` | 0.74; 0.8 for a low glass; under 0.65 the word itself bends |
| `rim` | 0.5; 1 meets the page without a seam and has a darker rim, 0 no bending at all |
| `fringe` in `look` | 0.3 to 0.4, a hint of colour at the rim; 0 for a dry film; over 0.6 it is an effect |
| Reading zone | the large word inside x 70 to 1010, y 270 to 1300; the glass may reach beyond; optical middle 820 |

## Motion

- The glass moves like a hand that looks for something: quickly there, a little too far, back, stop. `how: "over"`, 20 to 26 frames. `glide` for a decided step, `drift` when it has no aim, `read` along a line.
- Reading aloud: `how: "read"` from the first to the last word, as long as the voice needs. Begin the film in the middle of it: the first picture is a glass with half a sentence in it.
- **A rest is a rest.** 10 frames plus 6 per word, 9 frames for a word that the voice says (`spoken`). The glass must stand when the voice names the word: arrival ends 2 to 6 frames before.
- Runs: two or three quick finds (30 to 40 frames each), then one that stays 60 or more.
- Under the moving glass words rush by, enlarged. That is the suspense; but over 200 px a frame nobody sees anything (the check says so): give it more frames or a nearer goal.
- Growing until it is the picture: 20 to 24 frames, `strength` such that the word is already where it will stay. Then the camera goes on, not the glass.
- Changing size and form on the way from word to word costs nothing and tells the eye what comes: long for a phrase, round for a word, tall for a list.
- First picture: glass on the page, already moving. Last second: one small act of the glass (goes to see whether there is more, lies down, closes).

## From a line of copy to a picture

1. Write the page first: thirty to forty lines on the subject as people would say them. Then look which of your key words already stand in them, and rewrite lines until all do.
2. For each line of copy ask, and stop at the first that works: **(a)** does a line on the page already say it? Go there; **(b)** is it something a glass can do: part, close, wait, lie down, pass over, grow? Let it do that over the word; **(c)** do all lines share it? Line them up; **(d)** is it the opposite of what stands large? Put it small under it, or on the page that only the glass shows; **(e)** only the word, alone on an empty page.
3. Plant it. What the glass finds at the turn must have been on the page from the first frame.

| Line | Bad | Good |
|---|---|---|
| "Everyone asks the same." | question marks fly about | forty different questions; the rows slide until one word of each stands in a column |
| "Read the small print." | a contract with a magnifier icon | a large promise; the glass goes to the one tiny line under it |
| "Give it time." | a clock | the glass stands still, the word in it grows for two seconds |
| "Within limits." | a gauge | the glass closes until its rim touches the words |
| "One in a thousand." | a counter | a thousand small dots, the glass passes them, one is a ring |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Rows line up under one word | it was the same all along | 26 to 34 | block `slide: [{ at, len, step: 0.25, word: "tide", align: "l", x: 488 }]` |
| One glass becomes three | separate them | 24 to 28 | lenses with `from: "a"`, and `slide` with `every: [3, 0]` `[3, 1]` `[3, 2]` |
| Through the glass | now we are in it | 20 to 24 | `size: "frame"`, then `camera: [{ at, through: "a" }]` |
| Another page in the glass | what it really says | 14 to 30 | move with `layer: "truth"`; `pages.truth` with the same places |
| The glass turns it right | wrong until you look | 20 to 50 | `mirror: -1` or `turn: 180`, over text that is set the other way in the glass |
| The odd one | there | 20 to 30 | `grid: { ..., odd: [17, 22], oddForm: "ring" }`, `on: "dots/17,22"` |
| Reads along a line | a voice, a thought | 40 to 70 | `on: "emails", how: "read"` |
| Quick finds | again, and again | 30 to 40 each | `over` from place to place, the same note each time |
| The tall list | all of them | 50 to 70 | `size: [620, 1040], form: "long", strength: 4.2` |
| Same line, further on | and this, too | 24 | the next `on` in the same row |
| Slowly stronger | take your time | 36 to 50 | first `strength: 1.3`, then `strength: "fit", how: "drift"` |
| Closes round the word | a limit, just this | 10 to 14 | `size: [900, 210], flat: 0.8, strength: "fit"` |
| Held up, laid down | settled | 10 to 14 | `lift` 1 to 0, sound `set` |
| Empty glass | nothing there; wait | 10 to 20 | a move to a bare place of the page |
| Page goes | answered | 20 to 30 | block `out: { at, step: 0.6 }` |
| One line left | silence, an answer | 40 and more | a block with `in` on the cleared page |
| Page pales round the word | only this counts | 20 | `dim: [{ at, len, to: 0.5, but: "tide", only: "page" }]` |
| Colour found | that one | 6 to 8 | `words: [{ on, all: true, ink: "accent", at }]`; `only: "lens"` as a secret |
| Underlined in the glass | sure of it | 10 to 14 | `words: [{ on, line: "under", at, len }]` |
| Large over small | says one thing, means another | | a block of `size` 300 over one of 24 |
| Looks for more | dry joke at the end | 12 and 14 | a small `dx` beyond the full stop and back |

Taken by the example film as a signature, do not repeat: questions in a column under one word with a tall glass over it, and a last line of small print that is the offer (334). Taken palette: stone, near black, vermilion (334); pale sage, bottle green, rust (starter). From the references, never rebuild: white grotesque words on black inside a soft glass pebble with rainbow edges that tumbles; a glass that becomes the dot of a logo.

## Six structures

1. **Same word.** Many lines, some read, all lined up: one cause. Then its answers, out of the same lines (334).
2. **Small print.** Large claims fill the frame, one after another; under each a tiny line; the glass reads them. The last claim has none.
3. **Needle.** A field of equal small things, a search with three false finds, the odd one; through the glass into it.
4. **Two truths.** The glass shows another page: what was said, what was meant. At the end the page itself is changed and the glass shows nothing new.
5. **Second reading.** One paragraph, read with five stops as a complaint; read again with five other stops as an offer.
6. **Nearer.** Through the glass three times: in the word is a smaller page, in that a smaller one. The last says one word.

## Colour, type, sound

- Paper: a light tone with a name (stone, sage, oat, pale peach). `glass` is the paper as seen in the lens: nearly white with a hint of a cool colour, clearly lighter than the paper, so the glass is found at once at the size of a thumb. `ink` close to black with a hue. `accent` at least 3.5 to 1 on both. Dark films work: a dark paper, a `glass` two steps lighter, pale ink, `rim` light, `fringe: 0`.
- Type: one text face with real detail, for it is seen at 27 and at 200 px. A text serif is a page, a sans is a label. Kit: `serif` (Source Serif 4, 400 to 700), `instrument` (Instrument Sans). Another: see Commands.
- Sound: the glass sliding on paper is made from its way by itself (`slide: -30`, `false` for none). Add `find` when it stops (the same word, the same note), `set` when it lies down or parts, `click` when it closes, `tick` for rows, `drag` for a page that slides, `sheet` for one that goes, `air` before going through, `deep` on the cut. Others: `tap key thud pluck glass pop draw stretch rim tom hat crease land pat stamp tear dot lift swish ink`. Notes of one chord; -20 is an event, -30 a detail. Bed -36 to -39, silent for the turn.
- Without a voice: put the stops on a pulse of 15 or 20 frames, the same note for the same word, one bar of nothing before the turn; `slide: -22`.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Copy, then the page, then which word is where. Voice cut and word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, pages and lenses, `lens_check`. Twelve stills at half size.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Sounds, draft, sheet of 6 frames a second. A fresh critic with sheet, stills and the rules above. Two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, draft of a 28 s film 35 s, final with both copies about 2 minutes.

## Commands

```bash
cd A1/motion-clear-lens        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every form of glass and every small thing (60), and how they act (150, 200)
(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/clear-lens/gallery.tsx LensGallery ../out/g 60,150,200)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from clear-lens --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p .
bun ../tools/lens_check.ts src/v4/reel<NN>/film.ts           # names, values, what can be read when and how large; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> ../out/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; `encode` at the end: new sound only
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -t 14 -vf "fps=6,scale=180:-1,tile=14x6" -frames:v 1 out/sheet.jpg
# a face of your own, variable, open licence; licence file beside it
.venv/bin/python tools/type_outlines.py studio/public/fonts/lens-<Name>.woff2 --wght 400 700 --out studio/src/v4/kits/clear-lens/<name>.json
#   in film.ts: import face from "../kits/clear-lens/<name>.json"; import { addFace } from "../kits/clear-lens/type"; addFace("<name>", face);   then look.face: "<name>"
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { paper: "#DDE5E1", ink: "#1D2B2A", faint: "#8A9794", accent: "#B4472B", glass: "#F0F6F5", face: "instrument", wght: 500, fringe: 0.3 },
  pages: { main: [{ id: "notes", fill: ["the tap drips only at night", "the key is under the blue pot"], x: -20, y: 40, w: 1120, h: 1900, size: 26, lead: 46, gap: 44 }] },
  lenses: [{ id: "a", at: 0, x: 200, y: 520, size: 640, strength: 4.6, moves: [
    { at: 2, len: 26, on: "tap@420,700", how: "over" },
    { at: 62, len: 26, on: "blue pot@600,900", size: [920, 300], form: "long", how: "over", bow: 0.15 },
  ] }],
  words: [{ on: "blue pot", all: true, ink: "accent", at: 84 }],
  rest_from: 90,                                  // frame at which the last information has arrived
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -38, fade: 30 }], sounds: [{ f: 20, s: "find", note: "D5", db: -27 }],
};
```
Page px are screen px at zoom 1, y down; `y` of a block is the base line of its first row. Frames are whole numbers, 30 a second. Colours are `#RRGGBB` or `"ink" "faint" "accent"`.

- **Block**: `id, x, y, size` and one of `rows: [..]` (one line a row), `text` (running text, needs `w`), `fill: [..]` (lines dealt like cards over `w` by `h`, `seed` deals anew), `grid: { cols, rows, step, form, odd, oddForm }` (forms `dot ring square open dash slash plus letter`, `size` their width). `lead`, `gap`, `align` "l" "c" "r" "justify" (`rows` without `w`: about `x`), `wght`, `track` em, `face`, `ink`. `set: true`: not checked.
  - `in`, `out`: `{ at, step, order: "down" }`, rows come or go one by one, `step` frames apart (`order` also `up`, `mixed`).
  - `slide`: `[{ at, len, word, x, align, step, rows: [0, 9], every: [3, 0], home: true }]`; `move`: `[{ at, len, dx, dy }]`; `dim`: `[{ at, len, to: 0.5, but, only }]`.
- **`on`**, a place on the page: `"blue pot"` the first, `"blue pot#3"` the third, `"blue pot@540,800"` the one nearest to this page point, `"notes/blue pot"` only in that block, `"pot*"` also pots and pot's, `"?"` a sign, `"dots/17,22"` column and row of a grid. A phrase must stand in one row. When the row moves, the glass goes with it.
- **Lens**: `id, at, out, layer, from, moves` and any value below; **move**: `at, len, how, bow` (0.15: bends the way), `past` px (how far `over` goes too far), `layer`, and any value: `on` or `x, y`, `dx, dy` page px beside it, `size` number, `[w, h]` or `"frame"`, `form` "round" "long" "soft" "drop", `strength` number or `"fit"`, `fill` (0.96: share of the middle that "fit" may use), `flat, rim, turn, mirror, lift, shade` (0: no shadow, no shine), `inside` (px kept from the sides of the frame, `false` to let it run off). Name only what changes. With `on` and no `strength` it is `"fit"`.
- **how**: `glide over drift read fall even soft cut`.
- **words**: `on`, `all`, `page`, `at, len, out`, `ink` or `line` "under" "through", `only` "lens" "page".
- **camera**: `{ at, len, v: [x, y, zoom] }`, `{ at, len, on, zoom }`, or `{ at, through: "a" }`: page, paper and size of what lens a showed, without a seam. Before it: `size: "frame"`, upright. End the lens (`out`) at the same frame. After it, sizes in page px are multiplied by the zoom: a text that shall be 92 px on screen has `size: 92 / 7.6`.
- **ground**: `[{ at, len, paper, glass }]`. After `through` paper and glass are the same: give the glass a new tone if it comes back.
- Parts: `<LensFilm film={film} f={f}>` draws all, its children lie above; `<LensPage>` and `<Lenses>` only one of the two; `lensAt(film, "a", f)`, `seenAt(lens, x, y, zoom)` where a page point is seen, `seenIn(film, "a", f)` the words in the flat middle, `wordBox(film, "blue pot", "main", f)`, `fit("blue pot", 900, { face: "serif" })` the size at which it is 900 wide.

## Checks and traps

- The list of `lens_check` is the film as a viewer without sound gets it. Read it aloud. It must be a story.
- **"is never whole in the flat middle"**: the glass is too small for the word at this strength, or leaves too early.
- **The glass shows the word at the edge of the page**: near the sides of the frame it stays inside and looks a little from the side. That is wanted; `inside: false` lets it run off.
- **Neighbour lines fight with the word**: a lower glass, or more `lead`. In a round glass one line above and one below is right.
- **The column trembles**: line up with `align: "l"`, not at the middle of words of different length.
- **Empty glass where a word should be**: the block has `in` later or `out` earlier, or the lens looks at another `layer`.
- **Something pops when the camera goes through**: it stood just outside the frame. Put it further away than 1000 px divided by the strength.
- **A page in even grey**: too many lines of equal length. Mix short and long ones, leave the right side ragged.
- **"no lens and no camera moves"**: a still of more than 75 frames. Let the glass come back sooner.
- **Three glasses overlap**: middle to middle at least their width plus 20.
- Digits are refused: write numbers as words.

## Other subjects

- **A bakery, "Four things."** Oat paper, dark rye ink. A label with forty tiny additives in running text; the glass reads three that nobody can say, each longer than it is wide. The page goes, one row is left; the glass grows tall: flour, water, salt, time.
- **A museum at night, "Look again."** Pale blue grey, indigo. A field of small squares, a search with two false finds; one is open. Through the glass: inside it a page of names, the glass stops on the last, a woman painter, who is now on the wall.
- **A notice for quiet hours, "Shh."** Warm grey, plum. A huge LOUD fills the frame; in the counter of its O a line of 22 px. The glass has to come very near: "thank you."

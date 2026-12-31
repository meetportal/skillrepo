---
name: motion-voice-line
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the voice itself is the picture. One line across the frame trembles with the real recording, frame by frame, and becomes what it says. Its bars settle into the word, it opens to let a word stand in it, curls into a ring, sags, splits, falls away, lies dead flat when nobody answers, or swells until it fills the frame. Two flat fields, one line, one face. Use for voice line, sound wave film, spoken word film, voice becomes text, waveform typography, talking line, two voices, interview, podcast or radio spot, caller and host, silence, whisper, audio driven type, with a voice or with hummed syllables only.
---

# motion-voice-line

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes are not in it (see Voice); what the line needs of them, `voice.json`, is.

Examples: `reels/276-english-voice-line` (a late night advice show, one line: the silence after "nobody answers", and the answer whose light fills the frame), `reels/277-hinglish-voice-line` (two friends: she is a thin wire in the air, hummed, he is a field whose edge is his recorded voice). Starter: `studio/src/v4/starter-voice-line/` ("Is she asleep?", hummed, 18 s). Kit: `studio/src/v4/kits/voice-line/`; every part on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: somebody speaks and it matters how: advice, a confession, a call, two people, a question without an answer, a whisper, a lullaby, a name said aloud.
- No: chat bubbles with recordings (`motion-voice-notes`), a radio with hosts and a dial (`motion-radio-show`), a pulse or a monitor (`motion-vital-signs`), an even line that draws things without a voice (`motion-dot-and-line`), text whose letters change form (`motion-living-type`).
- Test: turn the sound off. Is the line still somebody who speaks, stops, and is answered? If it only decorates, take another skill.

## The look, as rules

1. **One line is the voice.** It moves only while its speaker speaks. In a pause it lies still, and that is a picture.
2. It is the edge of two flat fields, so the lower third is always in the picture. `field` gives the second.
3. Words come out of the line, stand on it or in it, and go back into it. Nothing flies in from outside.
4. One colour for one speaker, or one half: wire and field, right and left (277). A second colour is a second voice, never decoration.
5. One face, one weight. No glow, no gradient, no player, no microphone, no pill with bars in it, no spectrum.
6. The line changes its form four to seven times in a film, each time because of a word.

| Thing | Value |
|---|---|
| Line | `w` 10 to 14; a thick one 24 to 40 for one scene |
| Voice | `amp` 30 quiet, 90 to 130 speaking alone, 160 loud; 20 to 40 near words; `swell` 20 to 60 |
| Place of the line | y 700 to 1150 with words in or on it, down to 1700 without |
| Word in the line (`bars`, `inline`) | baseline 0.35 of the size below the line |
| Word on the line (`rise`) | baseline 30 to 60 above it; with `amp` over 60 leave amp plus 40 |
| Key words | 200 to 380 px, one or two in a picture; second size at most half of it. Widest that fits in 940 px: 6 letters 290, 8 letters 220, 10 letters 200, 15 letters 118 |
| Safe area for words | x 70 to 1010, y 270 to 1300, so a word *in* the line needs the line at y 1150 or higher up |
| Bars | `pitch` 22, `bar` 10; wide ones 40 and 22. Never under 16 and 7 |
| A word in a ring | at most 1.4 times the radius wide |
| Contrast | words 4.5 to 1 on the field they stand on; second field within 1.5 to 1 of the ground |

## Motion

- A new form: 18 to 26 frames, `glide` (default); slow and meant `hand` 24 to 40; a drop 10 to 14 with `fall`. A level line curls into a ring in 26 to 34.
- The voice is shown with a quick attack and a release of about 8 frames; the wave leaves the `mouth` at 13 px a frame and dies after `reach`. Do not add a tremble of your own to a speaking line. `calm` 2 to 3 with `wave` 2 to 3 for slow, tender, sleepy.
- Give `amp` back to 0 six frames after the last word. Then silence: 24 to 45 frames in which nothing moves but at most one `ripple`.
- Words: `bars` 9 to 14 frames, on the frame the word is said; `rise` 10; `spoken` 6 a word. All leave the same way, back into their line in 7 to 9 frames (the kit does it), and the line changes its form only when they are gone. `bye: "down"` for a small text under a word that stands in the line, `bye: "cut"` only when the next word takes the same place or something of your own stands in the way. Two sizes above one line would run through each other: send the one nearest the line 5 frames earlier, or give the upper one `"down"`.
- When a line passes through the place of a word, the word must be gone 2 frames earlier.
- Rest: 10 frames plus 6 per word for silent text, counted from standing to leaving: one `bars` word needs `out` at least 34 after `in`, one `rise` or `spoken` word 30 (the check counts only the frames it stands). From `rest_from` on nothing new comes: at least 75 frames before the end, in a scene of ten seconds at least a third of the whole length.
- First 12 frames: the line already speaks, or a half hidden word waits at the horizon: `how: "rise", in: -30`, baseline 60 below the line, `over: true`, then `moves` lift it. Last 20: the line lies still but for one small `ripple` that ends 4 to 10 frames before the end.

## From a line of copy to a picture

1. Read the script aloud and mark where the voice stops. The longest stop is the second best picture of the film; plan it first.
2. For each sentence ask, and stop at the first that works: **(a)** can the line *do* it (fall, split, sag, close, lie still, not move while others do)? **(b)** can one word come out of the bars, the word that carries the voice? **(c)** can a second line answer, interrupt, agree? **(d)** only then: a word that stands on the line.
3. One word large, the rest small or only spoken. Text on the screen is not a transcript.
4. Let the line be a thing once: put its name on it early ("yourcompany.com"), then everything that happens to the line happens to that thing.
5. Plant a small sign in the silence, pay it back at the end.

| Line | Bad | Good |
|---|---|---|
| "Nobody answers." | the words, waving | the word settles in the line, falls back, then 40 frames of flat line |
| "It goes to spam." | a red word | the line tips, the sentence slides down it, "spam." lies low in the frame |
| "Use separate ones." | three icons | three lines come out of one, each carries a word |
| "Leave it alone." | the word "alone" shaking | the only line that does not move while the voice speaks |
| "He answered." | a tick, a bell | a second colour comes in from the other side |
| "Take your time." | a slow fade | the same voice with `calm: 3, wave: 3` |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Bars settle into the word | this is what was said | 9 to 14 | say `how: "bars"` |
| The answer floods the frame | everything changes | 20 | keys `up`, `down`, `lens: 1` then 0; then `grounds` |
| Flat silence | nobody is there | 30 to 45 | `amp: 0`, one `ripples` entry; a cricket is `amp: 46, len: 12, beats: 2, wide: 56, wave: 54` |
| One line does not move | leave it, trust, calm | 50 | the other lines get the `amp` |
| Two lines become one | we agree | 20 | the same last `form`; the upper line hides the lower, so give both the new `color`, or each its half: `to: 0.5` and `from: 0.5` |
| Bars hang from the line | loud, too much, all of it | 25 to 35 | `bars: 1`, `amp: 440`, `grow: "down"`, `pitch: 40, bar: 20` |
| Title rises behind the horizon | it begins, night, morning | 7 a row | say `how: "rise"` with `moves` |
| Letters ride the wave | a voice, unsure, fun | 20 to 30 | `how: "ride"`, `calm: [from, len]` |
| The line opens for a word | one word interrupts | 10 | `how: "inline"` |
| The line tips, words slide | it goes wrong, one way | 20 tip, 18 slide | `slope()`, `how: "along"` with `run` |
| The line sags | weight, too much on one | 30 | `arc(y, -110)` |
| One becomes three | separate, divide | 18 to 26, 4 apart | `keys: splitOff(flat(850), at, flat(1000), { color: "ink", w: 12 })` |
| Hills, one after another | a little, each day | 14, 6 apart | `hill(y, x, 90, 300)` |
| It curls into a ring | complete, a room, a head, a moon | 26 to 34 | `ring(x, y, r)`, `field` fills it |
| It is wound up | thinking, stuck | 40 | `coil(x, y, r)` |
| It gives way | one interrupts the other | with the voice | `gives: [{ to: "a", px: 200 }]` |
| Two voices cross | both at once | with the voice | same form, `phase: 0.5`, `amp` 100, on a ring `speed: 26` |
| It gets thick when it speaks | near, low, a whisper in the ear | with the voice | `swell: 40`, `amp: 0` |
| It is drawn in from the side | somebody comes in | 16 | `from: 1` then 0, or `to: 0` then 1 |
| A full stop falls on the line | the thought lands, something starts | 9 | `<Stop of={say} at={f} />`, a `ripples` entry with `run` where it lands |
| Letters hop as a ripple passes | a wink, an answer | 20 | `hop: 1`, a ripple `beats: 1, wide: 74, wave: 190, run: 1500` |
| Half in the air, half in the field | two places at once, given way to | with the voice | `under: { line: "him", color: "pale" }` on a say or a line |
| The field rises over a word | he talks over her, it is covered | 18 | the field's line gets a higher `form`; the word has `under` |
| The line gets thicker word by word | warming up, courage, more | 8 a word | `w` 6, 16, 34, 60 with `calm: 3, wave: 2.4` |
| Lines lifted off an edge and laid back | things put in order | 15 each, 14 apart | `splitOff(flat(842), at, flat(560), { color: "her", w: 14 })`, later a key back to `flat(842)` |
| She takes his wave | we laugh together, agreed | with the voice | the second line gets the first one's `who` |
| It takes colour | gets warm, gets better | 24 | `color` |

Taken by the example film, do not repeat as a signature: a cricket in the silence and, at the end, one that is answered by a ripple under the name; a full stop that falls and calls the answer; the second line that opens like an eye and floods night into morning (276); a line that stands up and drops into the field beside "spam", the first picture that returns with one word changed (277). Taken palettes: night blue, lamp yellow, salmon (276); lilac, bottle green, chilli (277); sage, plum, brick (starter). From the references, never rebuild: a black pill with bars and dictated text, a glowing ball with small phrases under it, thin white capitals on black that ride a wave.

## Six structures

1. **The call.** One line speaks for the whole film. Near the end a second colour is seen for the first time (276).
2. **Two people.** Two lines from the start, one restless, one calm. They interrupt, one gives way, they end on the same form (277).
3. **The pause.** Three tries to say it; each time the line stops at the same place. The fourth time the word comes.
4. **Louder and louder.** `amp` grows from picture to picture until bars fill the frame, then one whispered word.
5. **What you hear.** The line becomes the thing each sound is: horizon, cord, ring, hill. The last form was there in the first frame.
6. **Without a voice.** Hummed syllables ask, a rest, a lower hum answers (starter).

## Colour, type, sound

- Ground with a name (night, sage, brick, straw, ice); `below` one step from it, lighter or darker. The line is the strongest colour in the picture and is not the colour of the words, unless the word is made of the line.
- Kit faces: `familjen` (narrow, dry, 400 to 700), `bricolage` (lively, 300 to 800), `schibsted` (sober, 400 to 900). Weight 700 to 750: strips of a light face do not read. Another face: `tools/type_outlines.py <variable woff2> --wght 400 800 --out <json>`, then `addFace("name", json)` in `film.ts`, licence into `studio/public/fonts`.
- Sound serves the voice: `wire` when the line changes its form, `settle` when bars close, `stretch` when it bends, `deep` for a fall, `pluck` for each new line, `swell` for a flood, `cricket`, `tick`, `air`, `glass`. All notes of one key; the bed about 18 dB under the voice, and **no bed in the silence**.
- Without a voice: `hum` sounds are the voice, `{ f, s: "hum", note, to, len, syl }` with `syl` `mm ah oo ee eh`; a question goes up, an answer comes down. See Voice.

## Voice

`voice.json` holds 120 values a second for each speaker and the word starts from the waveform. It is committed, so a film renders without its recording. The recording (`vo.wav`) is only needed for the mix.
- **A recording:** put `vo.wav` and `words.json` (a list of `{ "text", "start", "end", "line" }` in seconds, `line` counts sentences from 0) into `studio/public/vo/<id>/` and run `tools/voice_data.py studio/public/vo/<id>`. Two speakers: `--who 0,1,4=a 2,3=b` (sentence numbers).
- **One recorded, one hummed:** `--also b=out/v4/<NN>_mix_hum.wav` behind the folder adds the hums as speaker b; `--also b` alone writes a silent b, for the time before the first mix.
- **Cut from recorded tracks:** put each track (`vo.wav`, `words.json`) into `studio/public/vo/<track>/`, write `reels/<id>/voice-cut.json`, `{ "voice": "Jade", "lead": 0.12, "lines": [["<track>", 9.72, 13.1, 0.28], ...] }` (track, from and to in seconds, pause after), then `tools/voice_lines.py`. To voice the example again, put the track named there into `studio/public/vo/` and run the same line.
- **No recording:** write the hums into `sounds`, run the check, then `flow_sound.py`, then `voice_data.py --mix out/v4/<NN>_mix_hum.wav --out studio/src/v4/reel<NN>/voice.json`. Again after each change of a hum; until then the line hears the starter, and a second speaker is silent (a NOTE). Two speakers: `who: "b"` on the hums of the second, then `--mix a=out/v4/<NN>_mix_hum_a.wav b=out/v4/<NN>_mix_hum_b.wav`.
- In `film.ts`: `heard(voice, "nobody")` is the frame a word is said, `heard(voice, "domain", 2)` the second time.

## Steps

1. Script, voice cut, `voice_data.py`; all frames into `T` in `film.ts`.
2. One row for each sentence: what the line does, which word is large, where. Vary height, size and side.
3. `new_reel.py` (put your words into `reels/<id>/script.json`); lines, then words, then sounds. `line_check` after each step.
4. Four stills at full size: first frame, silence, signature, end. Would you hang them up?
5. Draft with sound, sheet of 6 frames a second, every change of form frame by frame; a fresh critic with stills and the rules above. Expect three rounds.
6. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 15 s, a draft of 28 s film 30 s, final with both copies 2 minutes. A film one to two hours, most of it words and frames.

## Commands

```bash
cd A1/motion-voice-line        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part on one sheet
# stills are written as jpg, with FORMAT=png in front as png
(cd studio && SCALE=1.2 node stills.mjs src/v4/kits/voice-line/gallery.ts VoiceLineGallery /tmp/g 26,45,64,100)
# new film, a copy of the starter; id: number, english or hinglish, a name
.venv/bin/python tools/new_reel.py --from voice-line --id <NN>-english-<slug> --comp <Comp>
# with a recording
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>      # only if it is cut from tracks
.venv/bin/python tools/voice_data.py studio/public/vo/<id>                                       # then import "../../../public/vo/<id>/voice.json" in film.ts
cd studio
bun ../tools/line_check.ts src/v4/reel<NN>/film.ts             # line, words on it, contrast, when each word stands; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
.venv/bin/python tools/voice_data.py --mix out/v4/<NN>_mix_hum.wav --out studio/src/v4/reel<NN>/voice.json      # without a recording
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # needs both renders
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg      # ten seconds: without -t, tile=11x6
```
Exit code 1 of a check means a line that starts with FAULT.

## How the kit thinks: `film.ts`

```ts
import type { Film, Voice } from "../kits/voice-line";      // splitOff and heard come from the same place, without `type`
import { flat, ring } from "../kits/voice-line/forms";
import data from "./voice.json";
export const film: Film = {
  id, frames: 540, look: { ground: "#CFDACF", below: "#B3C6BA", ink: "#2C2A4A", second: "#C8452E", font: "schibsted", wght: 750 },
  voice: data as Voice,
  lines: {
    her: { who: "a", keys: [
      { at: 0, form: flat(980), amp: 110, w: 12, color: "ink", field: "below" },      // the state in frame 0
      { at: 112, len: 14, amp: 0 },                                                    // only what changes
      { at: 262, len: 30, form: ring(540, 800, 300), amp: 26 },
    ], ripples: [{ at: 372, x: 0.12, amp: 30, len: 14 }] },
  },
  says: [{ say: "Shh.", x: 540, y: 1052, size: 330, in: 118, out: 204, how: "bars", line: "her" }],
  grounds: [["ground", 0], ["#F4C9A0", 300]],      // colour, frame, optional length of the change; two far hues turn grey on the way: cut, flood, or set a third colour between
  rest_from: 460, bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -38 }], sounds: [{ f: 118, s: "settle", note: "D3", db: -20 }],
};
```
- **Keys** of a line stand in order of `at`. `len` 18, `curve` `glide | soft | hand | fall | cut`. Values: `form`, `amp` (px), `bars` 0 to 1, `swell` px, `w` px, `up` and `down` px of extra solid, `lens` 0 to 1, `mouth` 0 to 1 along the line, `reach` px, `speed` px a frame, `calm` 1 to 3, `wave` 1 to 3, `from` and `to` 0 to 1, `color` and `field` (a name in `look`, hex; `field: "none"`), `op`. Two keys may share a frame.
- **A line** also has `who`, `ripples: [{ at, x, amp, len, beats, wide, wave, run }]` (x 0 left to 1 right, on a ring clockwise from its opening, the rest px and frames), `gives`, `phase`, `pitch` and `bar` (px), `grow: "both" | "up" | "down"`. Order in `lines` is depth; all fields lie under all lines.
- **Forms**, all px: `flat(y, x0, x1)`, `slope(x0, y0, x1, y1)`, `step(y0, y1, from, to)`, `hill(y, x, high, wide)` or `hill(y, [[x, high, wide], ...])`, `arc(y, rise)` (below 0 it sags), `swing(y, high, waves)`, `ring(x, y, r, "top" | "bottom", part)`, `coil(x, y, r, turns)`, `through([[x, y], ...])`, `moved(form, dx, dy)`. Without x they run over both edges. Each bends into each other. A ring made from a level line opens at the top; take `"bottom"` for an arch.
- **says**: `x`, `y` (baseline of the first row, `\n` for more, `lead` times size), `size`, `align` `"c" | "l" | "r"`, `in`, `out`, `how`, `line` (default the first), `len`, `bye: "back" | "down" | "cut"`, `byeLen`, `starts` (a frame for each word), `color` (default `ink`, not the line's), `wght`, `track`, `font`, `pairs: { "Yo": -0.03 }`, `moves: [{ at, len, x, y, size, color, curve }]`, `hop` 0 to 1. Checked differently: `last` (frame of the last spoken word), `set: true` (may be cut), `over: true` (a line may run through it), `on` (its ground, for contrast). `under: { line, color }` gives a say, or a line, a second colour inside the field of that line, cut at its edge with the voice in it.

| `how` | Place it | Own values |
|---|---|---|
| `bars` | line at 0.35 of the size above the baseline; one row | `also: ["other"]` lines that open for it too, `keep: true` line stays closed |
| `inline` | the same | `also`, `keep` |
| `rise` | baseline above the line; hidden below it, so it may wait half risen | `starts` |
| `ride` | rides `off` above the line; y counts only after `calm` | `off` px above the line, `calm: [from, len]` |
| `along` | x, y do nothing | `u` 0 to 1 start on the line, `off`, `run: [{ at, len, u, curve }]` |
| `spoken` | anywhere, near the line | `starts` |
| `cut` (default) | anywhere | `starts` |

## Parts, one line each

```tsx
<Scene film={film} f={f} />                                                    // everything: fields, lines, words
<Scene film={film} f={f}><Field film={film} f={f} name="her" /><VoiceLine film={film} f={f} name="her" /><Says film={film} f={f} only={(s) => s.line === "her"} /></Scene>
<Words film={film} f={f} s={film.says[0]!} />
<Stop film={film} f={f} of={film.says[0]!} at={96} len={9} />                  // the say is written without its full stop; draw it after <Everything film={film} f={f} />
```
For own drawings (all from `../kits/voice-line`): `colorOf(film.look, "ink")` a colour, `lineAt(film, "her", f)` gives `pts` with `x y` (with the voice), `bx by` (without), `nx ny`, `s`, `h` (loudness there); `yAt(lineAt(film, "her", f), 540)` its height at x; `hear(film.voice, "a", "loud", f)` the voice, 0 to 1 (`loud low mid high`); `blockOf(film, say, f).box` the ink of a text; `groundAt(film, f)`.

## Checks and traps

- "a line runs through": raise the word, lower `amp`, or put the word in the line with `inline`. A descender needs 0.23 of the size below the baseline.
- "flickers": `amp` over 160 on a plain line. Loud pictures are made with bars. When going to bars and back, let `amp` rise after `bars` is 1 and fall before it is 0; the way back is short, `amp` 8 frames and `bars` 7 from its middle on, or a row of dots stays behind.
- "lies still while a speaks": a note. Right for `bars` words and for the line that is left alone, wrong everywhere else.
- **A word seen too long as strips** does not read: `bars` of at least 200 px, `len` at most 14, at most 9 letters in 900 px.
- **Flood**: a flooded line does not open for words; put the word on the flooding line, change `grounds` when it covers the frame, and in the same frame set that line `op: 0, curve: "cut"`.
- **Lines that cross** while they change places look like a mistake: move the lowest first.
- A line that leaves another has the same `w`; `splitOff` hides it until it moves.
- **The wave races** when `calm`, `wave` or `speed` glide while the voice is heard: bring `amp` to 0, change them with `curve: "cut"`, let `amp` rise again.
- The wave of a line that ends inside the frame is held at its ends, so keep `mouth` away from 0 and 1 there.
- **A short shout fills only the middle** of a row of bars: `speed: 26`, or start it 20 frames before the picture.
- **Words that `rise` over a hill or slope** come up crooked: make the line level first.
- **Two lines that merge** run as a double line for some frames: give both the same `len` and `curve`, 14 frames, or let one be drawn away with `to: 0`.
- **Lines released from one** each start on the line above them, 13 frames apart. Three that leave together cross and flicker.
- **Left edges**: `align: "l"` puts the ink itself on x, so all sizes share one x.
- Never two words at the same height in a row with the same `how`.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A museum guide, "Please do not touch."** Straw and ink green, Bricolage. The line whispers with `swell`; "Closer." opens it inline; it curls round one empty place; bars fall silent; "That is enough." Signature: two lines come near each other and stop a finger apart.
- **A choir looking for one more voice.** Four lines braid on one form with different `phase`, one place among them is empty and flat. Hums only. The fifth line is drawn in from the left and the chord is whole: "Tuesday. Bring yours."
- **A hearing test shop, "Pardon?"** Ice and brick, Schibsted. She speaks, his line lies flat; `amp` grows, bars fill the frame; "Pardon?" stands in his line. Then his line starts to follow hers, half a beat late, then together.

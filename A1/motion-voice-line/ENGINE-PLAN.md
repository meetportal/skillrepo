# Engine plan: motion-voice-line

**Idea.** One line across the frame is the voice. It is the edge between two flat fields, the ground above and a second tone below, so the lower third always takes part. The line trembles only while somebody speaks, exactly with the recording. It then *becomes* what was said: its bars settle into the word, it opens to let a word stand in it, it closes to a ring, it splits, it lies dead flat when nobody answers.

**Look.** Two flat fields, one line (6 to 14 px, round), one ink, a second line colour only for a second speaker. One face. No glow, no player, no microphone, no rounded player bars in a pill.

**How it works.** A film is data, `film.ts`, like the other A1 skills. Drawing parts are thin.

```ts
import voice from "../../../public/vo/<id>/voice.json";       // committed, made by tools/voice_data.py; films render without the recording
export const film: Film = {
  id, frames, look: { ground, below, ink, second, dim, font, wght },
  voice,
  lines: {
    her: {
      color: "ink", w: 10, who: "a",                           // who: speaker in voice.json
      keys: [                                                  // names only what changes, like poses
        { at: 0, form: flat(900), amp: 90, body: "wave", mouth: 0.5 },
        { at: 60, len: 20, form: ring(540, 780, 250), amp: 20 },
        { at: 120, len: 16, form: flat(1100, 90, 990), amp: 0, bars: 1 },
      ],
    },
  },
  says: [{ say: "Nobody", x: 540, y: 880, size: 200, in: 30, out: 90, how: "bars", line: "her" }],
  grounds: [["#102B28", 0]], rest_from, bed, sounds,
};
```

| Part | What |
|---|---|
| `tools/voice_data.py` | wav + words to `voice.json`: loudness, low / mid / high, voiced, pitch, onsets, 120 values a second, one track for each speaker. Also reads the mix of a film without a voice. |
| forms | `flat(y, x0, x1)`, `slope(x0, y0, x1, y1)`, `arc(...)`, `hill(...)`, `sag(...)`, `ring(cx, cy, r, open)`, `path(d)`, `under("say")` (underline of a word); every form blends into every other |
| line values (keys) | `amp` px of voice, `bars` 0 a line to 1 a row of bars, `swell` px the line gets thicker with the voice, `mouth` 0..1 where the voice leaves the line, `calm` 0..1 smoothing, `w` thickness, `color`, `from` / `to` 0..1 the drawn part, `shift` |
| `how` of a say | `bars` the line's bars settle into the word and close to the solid letter; `rise` it comes up out of the line, cut off at it; `inline` the line opens for it; `ride` its letters stand on the wave and calm down; `spoken` word by word with the voice; `cut` |
| `<Scene>`, `<VoiceLine name>`, `<Says>`, `<Field line>` | ground; the line; all words; the flat field under a line |
| two voices | two lines, each with its `who`; `push` one bends away from the other; `weave`, `agree` both on the same form |
| `ripple` in a line | a small authored tremble at a place, for silence, a cricket, a knock |
| no voice | `hum` sound (wordless syllables) in `flow_sound.py`, then `voice_data.py` on the mix |
| checks | `tools/line_check.ts`: words cut by the line, line moving without voice or dead while someone speaks, reading time, forms that jump |

**Film 276** owns: night to dawn, the flat silence with a cricket and its answer at the end, words that settle out of bars, the line that falls away. Film 277: two lines in different colours on a light or strongly coloured ground, its own typeface, not the cricket.

---
name: motion-voice
description: Voice a Mail Infra motion reel so it sounds like a person, not text to speech. Picks a library voice by audition, generates every line separately with its neighbours as context, keeps several takes, assembles the chosen takes with hand-set gaps, checks the words with speech to text and writes word timings for the picture. Use after the script is approved, when a voice sounds flat, robotic, rushed or wrong, or when switching voices or languages.
---

# motion-voice

A flat, evenly paced read is the strongest sign that an ad was machine made. The fix is direction, not settings: choose a conversational voice, generate one line at a time, keep the best of several takes, and place the pauses by hand. Background and sources: `research/r6-audio.md`.

## Pick the voice

1. Search the voice library (free to browse): `curl -s "https://api.elevenlabs.io/v1/shared-voices?page_size=15&language=en&use_case=conversational&sort=trending" -H "xi-api-key: $KEY"`. Prefer voices labelled conversational, natural, casual or social media; avoid narrator, storyteller, announcer, anchor, and the most cloned voices, which viewers already recognise. Prefer a long notice period.
2. Audition: the same two script lines in four or five voices (about 10 credits per voice), and let the brand owner pick by ear.
3. Hinglish needs an Indian voice trained on Hindi or Hinglish speech; an American voice will not sound Indian. Test the romanised script first; if a word comes out wrong, give it a `shown=said` pair with the Hindi word in Devanagari.

Voices in use:

| Use | Voice | Id |
|---|---|---|
| English, warm and quick | Jade | `g7LVvkPWALzPxOQbF6OE` |
| English, calm and dry (works until 2026-12-31 only) | Brian | `nPczCjzI2devNBz1zQrb` |
| Hinglish, a friend talking | Raju | `3gsg3cxXyFLcGIfNbM6C` |
| Hinglish, a character with humour | Guddu | `EYuRJHRGEiUhUtCLc33A` |
| Hinglish, female, clear and warm | Pari | `06llJPvI62CjqSWOX9Gp` |
| Hinglish, coach | Sanket | `hg1icMxI2KADq9a81ecq` |
| Hinglish, young founder | Yashraj | `N0QA9HCeaKXxBMW50uql` |

Exactly these were approved by ear on 2026-12-22. Do not use any other voice without a new audition. Raju and Guddu are also approved reading Devanagari. Rotate them so two reels in a row never share a voice.

Library voices work over the API without adding them to the account. The default voices, Brian included, stop working after 2026-12-31, so generate every take a Brian reel may need before then. Tracks already generated stay usable.

## Script format

`reels/<id>/script.json`:

```json
{
 "voice_id": "g7LVvkPWALzPxOQbF6OE",
 "model_id": "eleven_v4",
 "voice_settings": {"stability": 0.4, "similarity_boost": 0.75},
 "takes": 3,
 "lines": [
  {"text": "Same email.", "gap_after": 0.1, "direction": "flat, matter of fact"},
  {"text": "Start free at mailinfra.co=mailinfra_dot_co.", "gap_after": 0.12},
  {"text": "You only pay once it's working.", "gap_after": 0, "take": 2}
 ]
}
```

- `stability` 0.35 to 0.45 gives a varied read; `style` and `speed` do nothing on this model, so leave them out.
- `take` pins the take for a line; without it the build picks the take whose length is closest to the median, which drops rushed and dragged outliers.
- `waits` puts silence inside a line, so a word can land on the picture: `{"4": 0.5}` is half a second before the fifth word. `tempo` (up to 1.1) tightens a line; `tools/voice_fit.py` sets it when a voice has to fit a finished picture.
- `tag` is an audio tag sent with every line, such as `"[Indian accent]"`, for `eleven_v3` only. It is cut from the word timings.
- Punctuation is direction: a question mark lifts, an ellipsis hesitates, a full stop between fragments gives weight. Write the emotion into the words rather than adding tags.

## Generate and assemble

```bash
python3 tools/voice.py all reels/<id>/script.json --out studio/public/vo/<id>
```

- `gen` requests each line with the previous two lines and the next line as context, so pitch and energy flow, and saves `line<NN>_take<k>.mp3` with its alignment. Existing takes are never regenerated, so it is safe to rerun after editing one line (delete that line's takes first).
- `build` trims each chosen take, joins them with the `gap_after` silences, and writes `vo.wav`, `words.json` (each word with `start`, `end` and `line`) and `takes.json` (chosen take, start and length per line).
- Cost: about a fifth of a credit per character per take; a 35 s reel with three takes is about 450 credits. Check the balance with `curl -s https://api.elevenlabs.io/v1/user/subscription -H "xi-api-key: $KEY"`.

## Check

- Transcribe the assembled track and compare it with the script: `curl -s -X POST https://api.elevenlabs.io/v1/speech-to-text -H "xi-api-key: $KEY" -F model_id=scribe_v1 -F file=@studio/public/vo/<id>/vo.wav`. Any wrong word means a new take for that line.
- A line that follows a one-word line can come back as the sentence before it, in every take, because the model reads the context instead of the line. The transcript shows it as a repeated sentence. Reword the line, delete its takes and generate again.
- The account allows five requests at once and the tool uses all five, so voice one reel at a time. On a smaller plan set `VOICE_WORKERS=2`.
- Listen once at phone volume. A line that sounds flat, too fast or oddly stressed gets a pinned different take or a rewritten line, not a settings change.
- Brand words: "Mail Infra" as two words, the URL as "mailinfra dot co".

## Robotic tells and their fixes

| Tell | Fix |
|---|---|
| every sentence ends on the same falling pitch | questions and fragments in the script; pick takes with different endings |
| even gaps between sentences | hand-set `gap_after`, shorter inside a thought, longer before a reveal |
| one long generation drifts in energy | line by line with context (the default) |
| no breaths, dead silence between words | the mix keeps breaths (no gate, no denoise) and lays room tone under everything |
| squashed, loud, airless voice | the gentle chain in `tools/mix.py` (2.5:1 compression, a little early reflection) |
| narrator voice reading an ad | a conversational voice; a person talking to one viewer |

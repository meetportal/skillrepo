# Engine plan: motion-word-objects

The meaning of the word happens to the word itself. All type is drawn as outlines, so any letter can be cut, swapped, bent or opened, and centred by its real ink instead of its text box.

## Look
- One pale ground, one deep ground, one ink, one accent for the whole film. No shadows under type; objects get one soft contact shadow.
- Faces: Archivo at 900 for everything that must simply be read, Instrument Serif italic for the human voice, the others (Bodoni, slab, pixel, condensed, mono, brush) only for single letters.
- Pulse 120 BPM: 15 frames a beat, cards last whole beats.

## Files
- `tools/word_glyphs.py` makes `studio/src/v4/kits/word-objects.glyphs.json` (outlines, advances, kerning, ink boxes) from open licence fonts.
- `studio/src/v4/kits/word-objects.tsx`: layout (`setWord`), drawing (`Type`), three curves (`soft`, `glide`, `leave`) and `weigh` for objects, `Film`, desktop signs, objects.
- `studio/src/v4/starter-word-objects/`: a five second film that runs.
- `tools/word_objects_check.py`: beats, reading time, digits, safe area, brightness changes.

## Film file format
`film.json` is plain data: colours and cards `{ id, beats, ground, say, on, bleed?, tiny? }`, where `on` holds the event frames. `index.tsx` maps each id to a component that gets the card's own frame `f` and length `len`. Cuts are hard unless a card carries its neighbour itself. The check and the sound both read the data, never the picture.

## What film B may rely on
The names above, the curves, the film format and the check. Colours and faces are parameters.

## Taken by film A (reel 230), so film B stays away
"Hi" whose i is a door with a bell; a letter slot; blind-embossed "seen"; "spam" packed in a tin; a spirit level under a word; a mailbox flag on the d of "address"; a fingerprint as an o; a match as the l of "cold"; palette sage, deep green, orange.

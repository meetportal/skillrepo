# voice-notes: engine plan (for film B)

**The look.** A real place at night or dusk, a phone in it, and the voice standing in that place as a row of glowing glass tubes. The tubes are the waveform (their height is the real loudness of the voice), and on a key word the same tubes slide into the letters of that word: a thick word sliced into 30 to 70 vertical tubes. They light the wood, the glasses and the steam around them, are mirrored in the table, can stand, lie flat on the table, hang on a wall or in front of a window, fall over, be eaten one by one, burn out. There are no captions; the voice spells its own key words.

**Signature move the engine offers.** A word whose tubes hang at different depths: from everywhere else it is a loose waveform, from one place in the room it snaps into the word. The camera flies to that place. (Film A uses it for SPAM. Film B should choose another signature, for example rain drops on the window lit as a waveform, or tubes that die one by one into morning light.)

**How.** Blender (Cycles, `bpy` 5.x) makes plates per view: the empty set, one layer per lamp group, plus light cells where the tubes will stand, with depth. `vnote_film.py` (numpy + numba) mixes the light, warps the plates to the moving camera by true depth, ray casts the tubes, their mirror image, the phone screen, steam, cars, then lens blur, bloom, grain. Words, timing, colours, lamps over time, focus and sound need no new plates. Camera places, set and word positions do.

## Film file `reels/<id>/film.json` (metres; table top is z = 0, x right, y away from the usual camera, z up)

```json
{"place": "tapri", "duration": 28.9,
 "says": [{"name": "spam", "word": "SPAM", "at": {"word": 7}, "from": 2.3, "until": 5.2, "pos": [0,0,0.02], "size": [0.6,0.2], "yaw": 0, "lie": 0, "columns": 36, "color": "red", "enter": "wave", "leave": "drop", "scatter": 0.6, "eye": [0,-1,0.2]}],
 "lanes": [{"name": "run", "path": [[-0.5,-0.2,0],[0.6,0.1,0]], "height": 0.08, "pitch": 0.014, "color": "amber", "from": 0, "until": 5}],
 "light": [{"at": 0, "set": {"sky": 1, "bulbs": 1}, "secs": 0.4}],
 "views": {"hook": {"path": [{"eye": [0,-1,0.25], "at": [0,0,0.15], "fov": 38}], "ap": 5}},
 "shots": [{"view": "hook", "from": 0, "focus": "spam"}],
 "phone": [], "steam": [], "cars": []}
```

Times are seconds, `{"word": i}`, `{"word": i, "end": true}`, each with `"plus"`.

**Your place** is `reels/<id>/place.py` with `build(T)` that fills the set `T` (`T.box`, `T.tube`, `T.lathe`, `T.model` for Poly Haven models, `T.surface` for scanned surfaces, `T.emit(name, colour, power, group)` for lamps you want to dim, `T.phone(...)`). See `tapri` in `tools/vnote_places.py` when it lands.

## Rely on
Tubes, words, lanes, lamp groups over time, still views with a small live camera, flights through several places, lens blur, mirror in the table, phone screen with a chat drawn by the engine, sound from events, `check`, `finish`. Fonts: Anton and Archivo. `tools/vnote_cut.py` (voice cut from recorded tracks, `takes.json`) works now, use it at once: see `studio/public/vo/200-hinglish-voice-notes/takes.json`.

## May not come
People with faces, hands, moving props other than tubes, cars and steam, moving sun.

Start now with: voice cut, storyboard with one key word per beat (3 to 9 letters read best), your set and props, screen texts.

# Chat-story engine: plan (film B designs against this)

**Look.** Typed messages filmed like a drama. Real phones lie, lean or buzz in real rooms (no hands). The lens is close over the glass: lamp reflections, depth of field, the screen lights the wood. Messages may leave the phone: bubbles become heavy slabs, envelopes become small paper actors on the table. Not a floating phone, no bokeh wallpaper.

**How.** `Blender` traces a few plates per view (every lamp and every screen glow as its own layer, screen black, with depth and glass mask). A **developer step** draws the chat as vectors straight through the camera onto the glass (sharp at any distance), blurs it by the lens, mixes lamps, tints the glow with what is on the screen, adds bloom, grain and grade. So words, chat timing, typing, lamp levels and grade need **no new plates**; camera, set, props and actors' moves do.

| File | Does |
|---|---|
| `tools/chat.sh` | every step: `setup new check look plates stills film finish` |
| `tools/chat_core.py` | film file, times, camera, actors' moves |
| `tools/chat_ui.py` | the phone interface, own design (skia) |
| `tools/chat_props.py` | phone, slab, envelope, vault, guard, scans, rooms |
| `tools/chat_plates.py`, `chat_film.py` | Blender step, developer step |
| `tools/chat_sound.py`, `chat_check.py`, `chat_finish.py` | sound from events, plan check, delivery |

**Film file** `reels/<id>/film.json`, all times in seconds or `{"word": i, "plus": s, "end": true}` or `{"line": n}`:

- `duration`, `vo_at`, `grade`
- `rooms`: name -> `{"base": "backroom" | "car" | "kitchen" | your own}`; own rooms in `reels/<id>/place.py` with `def <name>(S)` (S gives `box, scan, model, lamp, window...`, metres, table top at z = 0)
- `phones`: name -> `{"room", "at": [x,y], "turn", "lean", "chat"}`
- `chats`: name -> `{"title", "me", "look", "events": [{"at", "from", "text", "size", "kind"}]}`; kinds `text typing typed read react photo card voice missed system`; `size` big words fill the phone
- `cast` + `acts`: slabs, envelopes, own props, and their moves (`slide hop drop slam tip`); every landing makes its own sound
- `light`: `[{"at", "set": {"lamp": 0..2 or [r,g,b]}, "secs", "how": "fade|snap|fail"}]`
- `views`: `{"room", "at", "from", "fov", "focus", "fstop"}`; with `path` it is a real camera move with parallax; with `run` every frame is traced so actors can move (camera nearly still)
- `shots`: `[{"view", "from", "move": {...}}]`

**B may rely on** the film file keys above, own rooms through `place.py`, any number of phones, Latin text of any size, typing / deleting / read marks / someone who never answers, light that changes on a word.

**May not come**: hands or people, falling water you can see in detail, phones that fly, cloth.

**Render budget**: still view about 1 to 2 min, path of 3 s about 6 min, a run about 10 s a frame, developing a film a few minutes.

**Trap list from the old version (r05)**: a phone floating in dark bokeh for the whole film; small bubbles, every spoken word captioned; bad and good both orange on navy; no place, no table, no shadow; a cream end card.

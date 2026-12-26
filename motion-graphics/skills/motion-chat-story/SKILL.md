---
name: motion-chat-story
description: Film typed messages between people as a real little drama (1080x1920, 30 fps), with no footage. Real-looking phones lie on tables, car seats and kitchen counters in lit rooms; the lens goes close over the glass with reflections and depth of field; someone types, hesitates, reads and does not answer; and messages leave the phone as heavy slabs and small paper envelopes that build, slam, fall and hop on the table. Blender traces plates, a developer step draws the chat sharp through the lens, sound comes from the events. Use for "a crew plans it in a group chat", a client who does not answer, a fight or a deal over text, peer advice, any pitch that works as a conversation, in English or Hinglish.
---

# motion-chat-story

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora, no emoji. Words stay inside x 70 to 1010, y 270 to 1300. This skill has no music; the room and the things in it are the sound.

You film people who are not in the picture. Their phones, their rooms and what their messages do to the table are the actors. Decide first: who wants what, who does not answer, and which ONE message becomes a thing.

## What went wrong in the first version, so do not repeat it

A phone floated in dark bokeh for the whole film. No table, no room, no shadow. Small bubbles repeated every spoken word. Problem and fix were both orange on navy. The end was a cream card. `chat.sh check` now looks for most of this. Treat each `!!` line as something to solve.

## The story in pictures

- **One message, one picture.** A shot carries one key message of one to four words, 110 px high or more, better 200. Older messages may stay above it, out of focus.
- **The chat says something else than the voice.** Voice: "And now the guard knows our face." Screen: a photo with red brackets, "Blocked.", three small faces that have read it, and nobody writes.
- **Silence is acting.** Typing dots that stop, read marks without an answer, a word taken back in the composer. Use one such moment per film.
- **A message leaves the phone once or twice**, at the point where talk turns into fact. It rises out of the glass, flies, and lands with weight on its word.
- **Another room for another person.** Two to four rooms; time of day tells the turn: night for the problem, first sun for the answer.
- **Bad and good never look alike.** Bad: one red lamp, the others almost out, things thrown about. Good: warm light out of an open door, green eye, one calm envelope at a time.
- **First frame is a poster**: a big message that promises trouble, and dots that already move.
- **The offer is a chat too**: START FREE large, then the address, then the pay line in two lines ("Pay only when / it's working."), so nobody reads "pay once". After the last line one more thing happens: somebody answers.

A shape that works for 28 s: macro of the first message (1.7 s) → the plan climbs out of the phone (4, two views) → plan A, typed (1) → the crowd rushes (2) → macro: from where (1.5) → alarm (1) → the chat goes quiet (2) → plan B (1) → flight over new phones (2.5) → one at a time (2) → another room (2) → from inside the vault (1) → the answer at dawn (1.5) → offer (5.5).

### Other stories it can tell

- *The client who read it.* One phone, night to morning: read marks, no answer. The unpaid invoice slab gets heavier on the table; at dawn an answer lifts it off.
- *Family group.* Everyone writes at once, slabs pile up over one small important message; the fix is a table of its own for it.
- *Two flatmates in two kitchens.* The same words arrive as a warm lamp in one room and as a locked box in the other.
- *The apology.* A person types, deletes, types. The words they delete drop off the phone and stay lying there.

## How it works

Blender traces each view with **black screens**, every lamp and every screen's glow as a layer of its own. `chat_film.py` mixes the layers, moves the camera through them by depth, draws the chat as vectors through the same lens onto the glass, blurs it by the depth of field, and hides it where a thing stands in front. So **words, chat timing and grade never need new plates**. In still and path views lamp levels are free too. In a run the light is mixed while tracing.

| View | Traced | Use |
|---|---|---|
| still | one picture | macros over the glass; `move` and the hand give life |
| `path` | a row of pictures on the way | one or two real camera moves with parallax; nothing on the table may move |
| `run` | one clean background, then per frame only the area where things move | slabs, envelopes, doors, falling; the camera nearly stands |

| File | Does |
|---|---|
| `tools/chat.sh` | every step |
| `tools/chat_core.py` | film file, times, cameras, moves |
| `tools/chat_ui.py` | the interface |
| `tools/chat_props.py` | phones, slabs, envelopes, vault, guard, rooms |
| `tools/chat_plates.py`, `chat_film.py` | Blender step, developer step |
| `tools/chat_sim.py`, `.mjs` | real falling |
| `tools/chat_sound.py`, `chat_check.py`, `chat_finish.py` | sound, plan check, delivery |

## Steps

```bash
tools/chat.sh setup                          # once per machine; CHAT_ENV = place of the python env
tools/chat.sh new 210-english-my-chat        # reels/<id>/film.json from the starter film
tools/chat.sh check 210-english-my-chat      # until "no problems"
tools/chat.sh ui 210-english-my-chat mine 0.5,2,4   # a screen alone
tools/chat.sh sim 210-english-my-chat        # only if something is thrown; before plates
tools/chat.sh look 210-english-my-chat       # small plates of all views (runs: every 15th frame)
tools/chat.sh sheet 210-english-my-chat 0,45,90,150
tools/chat.sh plates 210-english-my-chat     # full plates; a stopped job goes on
tools/chat.sh film 210-english-my-chat       # out/chat/<id>/raw.mp4
tools/chat.sh finish 210-english-my-chat my-name
```

`sheet` and `stills` take frame numbers (30 a second), `ui` takes seconds. After `look` a run has only every 15th frame, so ask for its first frame plus multiples of 15. In a test shorter than 20 s the `!!` lines about length, number of shots and the 25 percent always remain.

Voice first (`motion-voice`): `studio/public/vo/<id>/vo.wav` and `words.json`. Then plan and `check`, `look` at everything, fix, and only then full plates. Changing `chat_props.py`, `place.py`, a phone's place or a cast entry makes the plates of that room new. In a remote session run plates and film detached and wait in the same turn.

Times on four cores without a graphics card: `look` of a whole film 6 minutes; full plates: a still 60 s, one key of a path 40 s (3 s of flight = 24 keys, 17 minutes), a run 8 to 20 s a frame; developing 1 to 2 s a frame, a fast flight up to 17 s. The reference film, 28.6 s with 15 shots and 290 traced frames: plates 100 minutes, developing 17, finish 6. Changes to words, chat timing or grade: only the parts they are in, `film <id> 3,4`.

## film.json

Times are seconds in the film, or `{"word": i, "end": true, "plus": s}`, `{"line": n}`, `{"shot": i}`. Lengths are metres. Table top is z = 0, y goes away from the viewer. Read `starter-film.json`, then `reels/202-english-chat-story/film.json`.

### phones and chats

`phones`: `{"room", "at": [x, y], "turn", "lean", "lift", "body": colour, "case": colour, "chat", "wakes": [t], "sleeps": t, "bright", "track"}`. `lean` raises the top edge. `track` `[[t, [x,y,z], [rx,ry,rz]], ...]` moves a phone freely (view must be a `run`). `chat` may be a list `[{"at", "chat"}]`: the same phone shows another part of the talk after a cut.

`chats`: `{"me", "title", "members", "look": "night|day", "composer": 74, "head": 96, "events": [...]}`; `head: 0, composer: 0` gives a bare screen. `people` hold name and colour.

| kind | keys |
|---|---|
| text (default) | `text`, `size` `xs s m l xl xxl` or a number (390 is the screen's width; 88 fills it with nine letters), `accent` `red green yellow blue white black teal violet orange ghost`, `name: true`, `align: "center"`, `y` a fixed place, `until`, `strike` |
| typing | `from`, `secs`: the dots |
| typed | `text`, `secs` in the composer, uneven like a person; `script: [[0, "Hey"], [0.5, "He"], [0.8, "Hello"]]` for words taken back |
| read | `by: [...]`, `text`, `r` their size (20 if it matters): faces that have seen it |
| photo | an envelope, `seal` colour, `brackets` colour for a scan, `label` words under it |
| system, missed, tint | a grey line, a missed call, the whole screen in a colour |

Lines set with `\n` stay as they are and shrink to fit. Give big messages `\n` yourself.

### cast and acts

`cast`: name -> `{"room", "prop", "at", "rot", "scale", "from", "until"}`. Props: `slab` (`size [w, h, d]`, `text`, `accent` or `bg` and `ink`, `fill` height of the letters), `envelope` (`big`, `seal`, `paper`; `count, cols, gap` makes a crowd), `gate`, `vault`, `drum` (ring, door, lit room behind, all with radius `r`), `guard`, `model` (any Poly Haven object, `size`). Own ones in `place.py`: `def prop_<kind>(S, a)` returns an object.

`acts`: `{"who", "at": the moment it ARRIVES, "secs", "how", "to" or "by", "rot", "scale", "arc"}`; `how` `fly slide drop slam swing push hop physics`. A slab lies on its back with the text up; `"rot": [90, 0, 0]` stands it facing the viewer, and then `at` is the middle of its back, so z = half its height when it stands on the table. `hop` walks (`steps`, `high`). `wob` is the rattle after landing (0 none), `lag` the seconds between members of a crowd. `physics` throws (`push` m/s, `spin`, `slow`), falls on table, phones and other actors, and is pushed by doors that move. `tracks` turn the guard's `head` and the vault's `wheel`.

To let something climb out of a phone: start it below the glass (z about -0.03, over the screen), first act straight up to z 0.012 in 0.28 s with `"mute": true`, second act flying to its place. It must fit inside the glass (62 x 135 mm) or start with a `scale`. A long word lies along the phone: start with `"rot": [0, 0, 90]`; seven letters want a slab of 160 x 46 mm that starts at scale 0.78.

Follow every way with your eyes: two things that cross at the same height at the same time go through each other. Let one wait or come from the side.

### rooms and light

`backroom` (night, worn table, one lamp; layers `lamp fill back alarm eye gold`), `car` (seat, street light through a wet window; `street cool`), `kitchen` (first sun; `sun day`). `rooms`: name -> `{"base": room, "grade": {...}}`; the same base may be used under two names. Every light with its own name is a layer: `light: [{"at", "set": {"alarm": 1, "lamp": 0.1}, "secs", "how": "fade|snap|fail"}]`. Switch `alarm`, `eye` and `gold` to 0 at the start.

Own room: `def office(S)` in `place.py` with `S.box, S.cyl, S.ball, S.scan` (Poly Haven surface, fetch with `python tools/chat_setup.py tex:name model:name`), `S.paint, S.model(name, at, turn, size), S.lamp(name, at, to, size, power, color), S.glow, S.sky, S.cloth_noise`. Give every model a `size`: some scans come in the wrong unit, and one shelf of twenty metres swallowed all lamps here. Put the key lamp at the front left, so slabs that face the lens are lit; a weak cold light from behind draws their edges; far lamps out of focus make the depth.

### views and shots

`at` a point `[x,y,z]` or on a screen `{"phone", "ui": [0..390, 0..843]}`; from `az` (0 = from the bottom of the table, plus = from the right), `el` above the table, `dist`; or `from [x,y,z]`. `fov` 20 to 34 (60 only inside something), `fstop` 6 for things, 13 to 17 for words close to the glass, `roll`, `shift [x, y]` in pixels moves the picture like a shift lens: minus y lifts the words into the safe zone.

| Shot | Start from |
|---|---|
| macro | ui [190, 560], az 14, el 40, dist 0.17, fov 27, fstop 16, roll -4, shift [0, -190], move in 0.10. Look at the left edge: `shift` x or a smaller `move` keeps dots and letters whole |
| from above | az 0, el 82, dist 0.20, fov 25, shift [0, -230] |
| things come out | at [0, 0.06, 0.05], from [0.045, -0.40, 0.30], fov 20, fstop 9, `focus` on the landing place, run. Phone and landing place must both fit: lower the y of `at` until they do |
| hero from below | at the thing, camera under its middle, fov 25, fstop 6, run |
| from inside | camera behind the door looking out, fov 62, fstop 9 |

`focus` is a point like `at` (default: `at`). The depth of field of the letters is drawn later, so `fstop` may be raised after the plates to sharpen words.

`path`: places with `k` 0 to 1; the camera flows through them. A word on a phone it only passes will be blurred and cut: let each phone show a whole picture in one colour and end where all can be read. `shots`: `{"view", "from", "move": {"in", "x", "y", "roll"}, "kick": [{"at", "size"}], "key": the word that counts, "free": true` for a shot without words`}`; `arrive` the time a path ends, `ease` `soft inout linear in out`, `hand` 0 to 2 how alive the camera is. No view above 25 percent of the film, neighbours differ in distance by a factor of two or by 25 degrees.

### sound

Everything in the film sounds by itself: arrivals by weight and material, steps, falling, taps, sends. `hits` `{"at", "kind"}`: `low alarm lamp lift gold reply wind car`. `hush` empties the room before a blow. `ambience`: room -> `{"tone": "room|rain_car|morning|office|street"}`. `effects_db` lifts all of it; the voice always stays above. Nobody here can hear: read the numbers `finish` prints and say that sound was only measured.

## Checks

- [ ] `check` prints no problem you cannot explain
- [ ] hook, turn, blow and answer side by side at thumb size: four different pictures
- [ ] with the sound off a stranger can tell who wanted what, what went wrong, what changed
- [ ] every frame of one run, one path and every landing at full size: no shimmer at the edge of the traced area, nothing passes through anything
- [ ] a cut every 1 to 3 s, on a word; the offer complete for 1.2 s and still moving
- [ ] `finish`: about -14 LUFS, true peak at or under -1 dB; look at every frame `flashes.py` names

## Limits

- No hands, no people. Phones move by themselves only when they buzz or fall.
- In a run the lamps are traced in: a new light time there means new frames.
- In a path nothing on the table moves.
- Shadows of moving things are only traced near them; very low lamps throw longer ones than the area holds.
- Leather, cloth and paper hold up to about 30 cm of picture height; closer, the scan gets soft.

# Client taste: brief for all machines

The client showed two short films and said: this is our taste. No complex animation, no cartoons, no characters, no 3D worlds. Elegant. We build **two new skills** in that taste and **two films with each** (four films). Similar in taste, not copies: nobody should be able to lay our film beside a reference and find the same shot, line of copy or palette.

Think as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself.

## The two references, as seen

**Reference A, "word play"** (14 s, landscape, no sound track). A new typographic card about every half second.
- Warm off-white ground, near-black ink, one blue. Now and then a pure white card, once a dark one.
- Words are built from things: a letter is replaced by a stack of discs, a chess piece stands between curly braces inside a word, a keyboard keycap sits at the start of a line. Each letter of a word may come from another typeface (high-contrast italic serif, tight heavy grotesque, pixel, brush), and it still reads as one word.
- Desktop language as ornament: folders, a text selection box with handles, a caret typing, a magnifier, a pixel lasso, a small round badge. Never a full user interface.
- Set pieces between the small cards: balls with letters roll into a line; rings of repeated text turn around one keycap; the camera pulls back over a field of folders; ransom-note tiles; a huge two-line word fills the frame.
- Scale contrast is the drama: one tiny word alone in an empty frame, then type that fills it.
- Letters arrive one after the other, a few frames apart, with a small overshoot, then rest. Some cuts pass through sliced speed-lines for two or three frames. Mostly hard cuts.
- Ends calm: keycap with the envelope, the word mark settles from mixed typefaces into one, the address gets selected. Held for about three seconds.

**Reference B, "gradient and white"** (50 s, portrait, with sound). A brand statement told in short phrases.
- A slow, soft, two-colour gradient field that never stops moving (one saturated colour into black), switched hard against pure white cards.
- One geometric sans. The key word is bold italic or sits in a white rounded pill. Small, centred, a lot of air.
- A mouse cursor is the actor: it drags a word into the line, clicks, a circle ripples out, the word becomes a selected pill. A marquee box selects the key word and the camera moves in on it.
- Simple flat icon objects with one behaviour: a bin whose lid lifts and which squashes as it takes in labels; an eye that blinks and looks at each round glass badge as it appears; a ball rolling along a glowing white wave while the camera follows; rounded cards orbiting a word; a letter replaced by a globe.
- Moves: letters fade in one by one, whip with directional blur between phrases, card wipes, gentle push-ins. A lock-up of two stacked lines built from strokes. Ends on a white card, the logo, the cursor leaves.

**What both share, this is the taste**
1. One idea per picture. One or two words, or one object. Everything else is empty.
2. Type is the picture. Few typefaces per card, tight tracking, real optical spacing, exact alignment.
3. Two grounds and one accent colour for the whole film.
4. Small objects with one clear, physical, witty behaviour. The object says what the word says.
5. Quick arrival, soft landing, real rest. Nothing wobbles for ever. Nothing decorates.
6. Rhythm: runs of quick cards, then one that breathes. Contrast of scale, contrast of light and dark.
7. A clean, confident brand ending.

`motion-graphics/research/taste/STUDY.md` on branch `claude/client-taste` extends this with more films in the same taste. `FILMS.md` beside it studies nineteen more films in this taste, frame by frame, and holds a library of devices. Both win over the notes above where they are more exact.

Video sites are blocked on the cloud machines; the references and the nineteen films are on Drive, see `research/taste/ACCESS.md` for how to fetch them. Film machines start at once with the engine, voice, copy ideas and objects, but lock the storyboard only after reading both files, or 50 minutes after the start if they are not there.

## The two skills

**`motion-word-objects`** grows out of A. Words made from and changed by objects. The meaning of the word happens to the word itself. Desktop bits and tactile little objects, mixed letterforms, set pieces. Fast, dry humour, elegant.

**`motion-gradient-flow`** grows out of B. A living gradient field against clean cards, a cursor that directs the film, pills, glass badges, one flowing line. Slower, smoother, more premium. Camera moves glide through one continuous space where possible.

They must be clearly different from each other and from `motion-kinetic-type`, `motion-one-shape`, `motion-type-tunnel`, `motion-launch-film` and `motion-search-bar`.

| Reel | Skill | Role | Sound | File name |
|---|---|---|---|---|
| `230-english-word-objects` | motion-word-objects | lead | no voice, designed sound carries the rhythm | `word-objects-v1-english` |
| `231-english-word-objects` | motion-word-objects | film B | voice | `word-objects-v2-english` |
| `232-english-gradient-flow` | motion-gradient-flow | lead | voice | `gradient-flow-v1-english` |
| `233-english-gradient-flow` | motion-gradient-flow | film B | no voice, designed sound | `gradient-flow-v2-english` |

The two films of a skill differ in idea, copy, palette, set pieces and pace. No film uses the exact palette of a reference (off-white, ink, blue; or red, black, white).

## Where this overrides the house rules

`motion-build` asks for a physical world, a filled frame, no gradients and no logo card. For these two skills the taste above wins: empty space is wanted, a soft gradient field is wanted (rendered well: no banding, dithered, with fine grain), and the film ends on a designed brand lock-up that moves into place and stays alive. Everything else in `motion-build`, `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` still holds unless this file says otherwise.

## Rules for every film

- 1080x1920, 30 fps, 18 to 28 s. Native size, no upscaling. Remotion, 2D or light three.js. Small tactile objects (keycap, discs, pin) may be prerendered in Blender as crisp stills or short turns with alpha. No path-traced films.
- Brand on screen: Mailinfra, mailinfra.co. Offer in the ending: start free, pay only when it works; broken so it cannot be read as "you only pay once". No digits on screen, no invented results, no customer logos, no real product look-alikes, no people.
- Write copy a person would say. One thought per film, a small turn in the middle, a line worth repeating. Cold email that does not land, and the setup that fixes it, is the subject. Test: read only the words on screen, in order; it must make sense and sound good.
- First frame is already a designed picture, and something moves before 0.4 s.
- Type: key words are the largest thing and readable on a phone at arm's length. Tiny type is allowed once or twice as a deliberate contrast, never for something needed to understand the film. Nothing under 44 px that must be read. Text inside x 70 to 1010 and y 270 to 1300, unless it is a set piece that runs off the frame on purpose. Optical centre, not maths centre: the app covers the bottom third.
- No Poppins or Lora. Open licence fonts only, licence file beside each.
- At least three set pieces that are not "a word on a ground", and one signature moment people would replay. No device used twice the same way.
- Motion: letters 2 to 3 frames apart, arrivals 8 to 14 frames, overshoot at most 6 percent and only for objects with weight, exits faster than entries, short true motion blur on fast moves. Everything rests before it leaves; a phrase stays readable for at least its reading time.
- No strobing: never more than two strong brightness changes in any second. Quick cards stay on the same ground.
- Voiced films: ElevenLabs is blocked here and there is no key. Cut the voice from recorded tracks in `studio/public/vo/*` (`vo.wav`, `words.json`; `voice_name` in `reels/<id>/script.json`). Whole sentences or clean phrases, one speaker, natural pauses, 5 ms fades, no sentences nobody said, no numbers. Choose the lines first, then design to them. On-screen words are the key words, not subtitles.
- Sound: every event has its own small, dry, high-quality sound (key, tick, roll, paper, soft thud, air), in one key and on a pulse that the cuts follow. A quiet self-made tonal bed is welcome; no library music. Voice always clearly above. About -14 LUFS, true peak at most -1 dB.

## How the work runs

4 cores, 15 GB, no GPU. Commit and push often to your own branch; the worker may restart. Long steps detached (`setsid nohup`, log file), wait with foreground calls under 9 minutes, no ScheduleWakeup, never end your turn before delivery. Use subagents on your machine for independent parts (voice, sound, objects, critic), one heavy render at a time.

**Lead** (branch `claude/word-objects` or `claude/gradient-flow`, from `origin/main`)
1. Look at the references yourself, frame by frame, and at the study. Write `skills/motion-<skill>/ENGINE-PLAN.md`: look, components, film file format, what film B may rely on. Push early.
2. Build the kit (`studio/src/v4/kits/`), a starter that runs, and a check for timing, reading time, safe area, digits and brightness changes. Push `ENGINE-READY.md` with exact commands as soon as it is usable, then go on improving.
3. Make your film.
4. Write `SKILL.md` in the repo's format: when to use, the taste in rules with numbers, a library of devices with when each one fits, how to turn a line of copy into word-object ideas or cursor actions, steps, type and colour choices, sound, checks, traps, honest times, and other subjects it suits. The skill must carry the taste so that an agent who never saw the references can work in it. Give a fresh subagent only the SKILL.md and let it make a five second scene; fix what it stumbles on. Add rows to `README.md` and `CREDITS.txt`.

**Film B** (branch `claude/word-objects-b` or `claude/gradient-flow-b`, from `origin/main`)
Start with the copy, storyboard, voice cut and still designs. Fetch the lead's branch every few minutes and merge it when `ENGINE-READY.md` is there. Write faults to `reels/<id>/ENGINE-ISSUES.md`; the lead reads it. If the engine is not there after 2 h, finish with your own code on what exists.

**Every film**
1. Three style frames at full size before animating. If they would not hang on a wall as posters, redesign.
2. Animatic with sound. Then a fresh subagent as a strict creative director, given only the stills, the sheet and "What both share" above. Fix. Render. Critic again on the finished film. At most three rounds.
3. Check: ffprobe; `tools/qa.py`, `tools/flashes.py`; a sheet at 4 frames per second; every transition at full size; spelling; digits; safe area; kerning of every key word; events within 2 frames of their sound or word.
4. Two copies, x264 slow, yuv420p, faststart: normal about 6 to 8 Mbps with AAC 192k, Drive copy at most 6.6 MB with AAC 96k, same picture size. Watch for banding in gradients in the Drive copy.
5. Normal copy with SendUserFile. Drive copy with the Google Drive `create_file` tool into the folder from your start message, title `<file name>.mp4`, contentMimeType `video/mp4`, `base64Content` `sha256:<hash>:<absolute path>`. Search the folder for the title first; no second upload. Only this one file.
6. Commit source (no renders, nothing over 5 MB), push to your own branch only. No pull request. Last push: `reels/<id>/DELIVERED.md` with delivered yes or no, length, sizes, what is weak.
7. Aim to deliver within 3 h, at most 4 h 30. End with a short plain message: link, length, what you checked, what is weak. You cannot hear: say the sound was only measured.

The repo is PUBLIC: no personal names, emails, Drive ids or links, and no frames or files from the references or other people's films in it.

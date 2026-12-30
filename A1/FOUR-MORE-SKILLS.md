# Four more skills, eight films: brief for all machines

We build four new skills out of the style research (`motion-graphics/research/styles/LIBRARY.json` on branch `claude/style-library`) and two films with each. The client is a film maker, animator, designer and editor and looks at every frame. Two things count: skills without gaps, and films worth showing to a professional. On time counts too.

Work as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself.

Start from branch `claude/four-more-skills`. It holds this file and four finished skills of the same family in `A1/`: `motion-living-type`, `motion-dot-and-line`, `motion-shape-posters`, `motion-one-control`. Read, in this order: this file, `A1/motion-one-control/SKILL.md` (the form and depth your `SKILL.md` must have, and the working tool chain), your reference pack (id in your start message, a zip from Drive: `README.md` with each style's device, look, beats and rhythm, and dense frame sheets).

## The taste

1. One idea per picture. One or two words, or one thing. Everything else is empty.
2. Type and simple form are the picture. Exact spacing, exact alignment, few sizes with great contrast.
3. Few flat colours with a reason. Every film has its own palette.
4. The movement says what the words say. Anything that can be removed without breaking the sentence goes.
5. Quick arrival, soft landing, real rest. Nothing wobbles for ever, nothing decorates.
6. Things turn into the next thing. Few hard cuts, each on purpose.
7. Runs of quick pictures, then one that breathes.
8. Dry humour. Pay the joke off with less than expected.
9. A calm, confident brand ending that grows out of the film's own device.

No characters, no cartoons, no faces, no 3D worlds, no stock icons, no glow or particles for their own sake, no complex animation. Simple does not mean poor: the difference is made by curves, spacing, timing and the idea.

**Never copy.** Nobody may be able to lay a film beside a reference and find the same shot, line or palette. Also stay away from the signature moments of the eight example films in `A1/*/reels/`, and from red with black and white.


## What the last round taught

- Critics gave 7.8 to 8.4, never the 8.5 we aimed for. The weakest part was nearly always **the middle, where the product comes in**, and an **ending that stands still**. Design these two first, not last.
- A picture that needs the voice to be understood lost marks each time.
- Second films were weak when they used own code beside the kit. The kit is where the quality sits.
- Blind testers stumbled over props without an example, never over missing theory. Every part needs one copyable line of use.

## The skills

They must be clearly different from each other, from the four in `A1/`, and from the older skills in `motion-graphics/skills/`. Test: a still from the middle of the film must tell which skill made it.

### 1. `motion-one-sheet`
**One sheet of paper in an empty field is the whole film; it folds, opens, tears, is stamped and turned, and becomes the next thing.** Styles from the research: envelope and letter, folded sheet, unfolding paper, rubber stamp, ticket and stub, turning pages, paper plane.
- Look: flat and exact, drawn like good packaging, not like a photo. One paper tone, one colour on its back or lining, one plain strong ground, one ink, one book face or slab. Fold faces differ by one flat tone; one soft contact shadow; hairline creases. No texture photos, no desk, no props, no torn-collage look.
- The kit needs: a sheet as polygons with fold lines and true hinge geometry in 2D projection (front, back, tone from the angle, nothing passing through itself), type printed on a panel that folds and foreshortens with it, chains of folds, envelope, card, ticket with a perforated tear, a page turn with a gentle bend, a stamp that leaves a print (slightly uneven ink, no grunge), a plane made from the same sheet, a shadow that follows height.
- Hard part: area and edges must be conserved. The viewer must believe it is **the same sheet** all the way. Paper has weight: quick lift, slow fall, a crease that springs back 2 to 4 percent.
- Not `motion-paper-desk`, `motion-paper-zine`, `motion-instruction-manual`, `motion-receipt-printer`.

### 2. `motion-dot-field`
**Hundreds of equal dots fill or share the frame, and everything the film says is made by the same dots.** They change size, state or place and become a word, a form, a crowd, a wave. Styles: one dotted form speaks, halftone field, dither field, dots regroup, dot grid that speaks, dots as people.
- Look: one dot, one grid, two or three flat colours, one accent for the few dots that matter. Two modes: the still grid whose dots only swell and fill, and the flock whose dots travel. Small smooth type beside it, or words made from the dots, large enough to read on a phone.
- The kit needs: grids (square, offset, ring, sphere outline), a source that drives dot size or state (text, shape, wave, moving light, own function), assignment between two layouts of equal dot count with short non crossing paths and staggered departures, flock motion that is a pure function of the frame, readable words from dots with a legibility check, a single dot that can be followed, SVG or canvas fast enough for 3,000 dots.
- Hard part: no moiré, no shimmer and no strobing after compression at phone size, and words that read at first sight. Render deterministic: no state between frames.
- Not `motion-dot-and-line`: there a few dots act beside a sentence. Here the mass is the picture; a single dot matters only against the mass. Not an old LED sign, not `motion-split-flap`.

### 3. `motion-live-edit`
**A text is being worked on in front of us, and the edits tell the story.** What is typed, taken back, struck, marked, moved and replaced says more than the final line. Styles: cursor edits the word, type and delete, many cursors in one line, what stays, fill the blank, code makes room, comment pins, highlighter in the paragraph, paragraph lights up.
- Look: a plain sheet of ground, no window, no toolbar, no app. One excellent text face, large; caret, selection, handles, name flag and comment are drawn by us and look like no known product. Ink, one pale tone, one or two editor colours.
- The kit needs: a text model with a list of edits as data (type, delete, select, replace, drag, insert between lines, strike, mark, blot out, comment, undo) from which every frame is computed; line breaks and spacing that glide when text changes, never jump; human typing rhythm with thinking pauses; cursors with natural paths that arrive, rest and leave; a selection that wraps lines; a camera that goes from paragraph to word.
- Hard part: text must stay readable while it changes, and reflow must feel calm. Each edit must be a decision by somebody: we should sense who is writing.
- Not `motion-red-pen` (a paper marked by hand), `motion-search-bar`, `motion-terminal`, and not the cursor scenes of `motion-gradient-flow`.

### 4. `motion-soft-light`
**One source of light moves through a dark or pale room without objects, and what it touches can be read.** Light and shadow are the only actors. Styles: eclipse, travelling orb, window light, sky clock, aura rings, words out of the blur, light switch.
- Look: photographic calm made by hand: wide smooth falloff, warm against cool, deep but never dead black, thin elegant type that belongs to the wall and takes the light. One source per film: a disc, a window, a lamp's cone, a slit under a door.
- The kit needs: a light with position, size, softness, warmth and strength; words lit by it (edge, face, shadow that lengthens and turns with the source), window and blind shadows with a penumbra that grows with distance, eclipse and crescent, a day that passes, focus that travels through a line, switch and dimmer curves of real lamps (tungsten lag, a flicker used once), dithering against banding in every gradient.
- Hard part: **no banding and no dirt after H.264 at Drive bitrate**, contrast high enough for reading on a phone in daylight, and light that behaves physically: shadow direction, softness and falloff agree in every frame. Not a glow effect: a room.
- Not `motion-gradient-flow` (moving gradient with cards), `motion-neon-sign`, `motion-shadow-puppets`, `motion-xray-scanner`.

## The films

Every film has its own idea, copy, palette, typeface and signature moment. The subject is always cold email that does not arrive and the setup that fixes it, but **no two films may use the same line of thought**. These are given; develop them, do not swap them.

| Reel | Made by | File name | Voice | Thought |
|---|---|---|---|---|
| `252-english-one-sheet` | lead | `one-sheet-v1-english` | track 140 (Brian) | **Please review this card.** A calm safety notice, folded. Each fold opens the next instruction; the same sheet ends as the letter that arrives. |
| `253-hinglish-one-sheet` | B | `one-sheet-v2-hinglish` | track 146 | **Lala ji ka khaata.** One account slip: refused, folded away, opened again, stamped. Trust is given a little each day. No shop, no person drawn. |
| `254-english-dot-field` | lead | `dot-field-v1-english` | track 133 (Brian) | **Dawn on the open inbox.** A nature film about a flock of dots; the one that rushes, the filter that watches. No animals drawn. |
| `255-hinglish-dot-field` | B | `dot-field-v2-hinglish` | track 143 | **Yatri kripya dhyan dein.** A station announcement spoken by a still grid of dots: too much on one line, then small ones, on time. No train drawn as an icon: carriages are blocks of dots. |
| `256-english-live-edit` | lead | `live-edit-v1-english` | track 159 (Brian) | **Two founders, same Monday.** Two cursors in one text, same sentence, different habits. Leave out every spoken number. |
| `257-hinglish-live-edit` | B | `live-edit-v2-hinglish` | track 163 | **Raat ke do baje.** Somebody rewrites the plan at night; what is deleted is the lesson. Plain text on a plain ground: no terminal, no window. |
| `258-english-soft-light` | lead | `soft-light-v1-english` | track 120 (Brian) | **One wire.** Everything hangs on one light. It goes out. Then several small ones come up slowly, and one may fail without anybody noticing. |
| `259-hinglish-soft-light` | B | `soft-light-v2-hinglish` | track 160 | **Subah ke saat baje.** The same wall on two mornings; only the light and one word are different. No phone drawn. |

**Voice.** ElevenLabs is blocked and there is no key. Recorded tracks are in `motion-graphics/studio/public/vo/<number>-*/` (`vo.wav`, `words.json`), text in `motion-graphics/reels/<number>-*/script.json`. Use **only your track**, except the closing line, which may come from another track of the same speaker. Cut whole sentences with `tools/voice_lines.py` or `tools/voice_onsets.py`, natural pauses, 5 ms fades, never a sentence nobody said, never against the meaning. Take word starts from the waveform. Read the cut as text: it must be a complete, good short script of its own. Choose what to leave out: 28 s is the limit and silence is part of it.

**Offer at the end.** mailinfra.co, start free, pay only when it works, worded so it cannot be read as "you only pay once". Brand on screen: Mailinfra. No digits on screen, no invented results or numbers, no customer names or logos, no look-alike of a real product.

## Rules for every film

- 1080x1920, 30 fps, 18 to 28 s, native size. Remotion. No Blender.
- The first frame is a designed picture and something moves before 0.4 s. The viewer must want the second sentence by second 2.
- Key words are the largest thing, readable at arm's length. Nothing under 44 px that has to be read. Text that has to be read inside x 70 to 1010 and y 270 to 1300; forms may run off the frame. Optical centre near y 820: the app covers the bottom.
- At least four pictures worth a screenshot, one signature moment people would replay, no device used twice in the same way.
- No Poppins, Lora, Inter or Arial. Open licence fonts only, licence file beside each. Two films of one skill do not share a typeface.
- Motion: arrivals 8 to 14 frames, larger glides 18 to 26, exits faster than entries, overshoot 6 percent at most and only for things with weight. Text rests at least 10 frames plus 6 per word. No strobing: never more than two strong brightness changes in any second.
- Sound: every contact has its own small, dry sound on its frame, in one key. A quiet tonal bed made by you. No library music. Voice clearly above everything, about -14 LUFS, true peak at most -1 dB. In a film without voice the sound must carry the rhythm: write it like music, with a motif that returns, a rest before the turn and an end.
- Read only the words on screen, in order. They must make sense, sound like a person and be worth repeating. Hinglish: natural Latin spelling, the same in the whole film.

## Where things go

Everything of a skill lives in **one self-contained folder `A1/motion-<skill>/`**, built like `A1/motion-one-control/`: `SKILL.md`, `CREDITS.txt`, `.gitignore`, `studio/` (own trimmed `package.json` and lock file, kit in `studio/src/v4/kits/<skill>/`, starter, films, fonts with licences), `tools/`, `reels/<id>/`. All paths in this brief that begin with `skills/`, `studio/`, `tools/` or `reels/` mean paths inside that folder; `skills/motion-<skill>/X.md` means `A1/motion-<skill>/X.md`. Copy what you need from the four finished folders; never import from outside your folder, never edit the finished folders or anything outside your own. No tool may need something that is only on this machine: Remotion brings its own browser, use that, not Playwright. Do not commit voice recordings: only their cut lists and word times, with a line in `SKILL.md` saying how to put a voice in. Whole folder under 10 MB.

## How the work runs

Each machine: 4 cores, 15 GB, no GPU. Commit and push often, to your own branch only; the worker may restart, then go on from your last push. Long steps detached (`setsid nohup`, log file), wait with foreground calls under 9 minutes, no ScheduleWakeup, never end your turn before your last step. Use subagents on your machine for independent parts (sound, tools, critic), one heavy render at a time.

Branches: lead `claude/<skill without motion->`, film B `claude/<...>-b`, for example `claude/one-sheet`, `claude/one-sheet-b`.

### Lead
1. Study the pack sheet by sheet. Write `ENGINE-PLAN.md` in the skill folder: look, components with their names and props, film file format. Push within 12 minutes: B designs against it.
2. **Kit first, film second.** Kit, starter that runs and shows every part once, a check tool for what can go wrong in this skill, a first real `SKILL.md`. Push `ENGINE-READY.md` with exact commands within about 45 minutes. A smaller kit that works beats a large one that is late; then go on improving without breaking names.
3. Make your film on the kit.
4. Read `reels/<id>/ENGINE-ISSUES.md` on the B branch every 20 minutes and fix the kit.
5. **Harvest.** When B has pushed `DELIVERED.md` (wait for it, at most 3 h 30 after your start), take every good part back into the kit in general form, its lessons into the skill, and its final sources into your branch. Both films must still render.
6. **Close the gaps.** `SKILL.md`, at most about 220 lines: description with trigger words; when to use it and when another skill is better; the look as rules with numbers; type, colour, layout, motion, sound; at least fifteen devices in a table with what each says, frames, and the kit part; from a line of copy to a picture, with bad and good examples; six film structures; three worked subjects that are not email; steps; exact commands; checks; traps; honest times; which parts are taken by the example films. Every command, path, component and prop in it must exist: test them by script.
7. **Blind tests.** A fresh subagent gets a copy of the skill folder alone, outside the repo, and makes a ten second film on a subject that is not email. Fix what it stumbled on. Then a second one on another subject. Stop when one gets through without opening the kit source, at most four. Write down what each stumbled on.
8. `CREDITS.txt` complete, ENGINE files and test films removed. From a clean copy of the folder alone run: install, type check, `new_reel.py`, starter stills, a 24 frame draft render, the checks. Then push `DONE.md`: what the skill holds, test results, what is weak.
9. **Last step:** a clean branch `a1-motion-<skill>` from `origin/main` that adds only `A1/motion-<skill>/` in one commit. Check with `git diff --stat origin/main` that nothing else is in it, scan it for Drive ids, emails, home paths and keys, push it. Do not open a pull request.

### Film B
1. Pack, plan, copy, voice cut, storyboard, three stills as posters. Fetch the lead's branch every ten minutes.
2. **The film is built on the kit.** Merge the lead's branch when `ENGINE-READY.md` is there. What is missing you write as a new part inside the kit folder, in general form, and name it in `ENGINE-ISSUES.md` of your reel. Own code beside the kit only for what this one film needs. Only if there is no usable kit 1 h 45 after your start may you go on alone.
3. Keep it different from the lead's film: fetch its storyboard and stills and check.

### Every film
1. Push `reels/<id>/STORYBOARD.md` early: thought, script, pictures with frames, palette, typeface, signature moment.
2. Three style frames at full size. Would a designer hang them up? If not, start again.
3. Animatic with sound. A fresh subagent as a strict creative director sees only stills, sheet, copy and "The taste": what is weak, what is ordinary, what is unclear, a mark out of ten. Fix. Render. A new fresh critic on the finished film. Go on until a fresh critic gives 8.5 or better, at most four rounds; push the marks honestly.
4. Check: ffprobe; `tools/qa.py`, `tools/flashes.py`, the skill's check; a sheet at 6 frames a second for the whole film and every transition frame by frame; spelling; digits; safe area; spacing of each key word at full size; events within 2 frames of their sound or word; the film with sound off; the film at 270 px width.
5. Two copies, x264 slow, yuv420p, faststart: normal at high quality with AAC 192k, Drive copy at most 6.6 MB with AAC 96k, same picture size.
6. Normal copy with SendUserFile. Drive copy with the Google Drive `create_file` tool into the folder from your start message, title `<file name>.mp4`, contentMimeType `video/mp4`, `base64Content` `sha256:<hash>:<absolute path>`. Search the folder for the title first; never upload twice, never anything but this one file. If you have to correct a delivered film, upload it as `<file name>-fixed.mp4`.
7. Also push a contact sheet of the finished film, `reels/<id>/sheet.jpg`, 2 frames a second, under 1.5 MB.
8. Commit sources, no renders, nothing over 5 MB. No pull request. Last push of a film: `reels/<id>/DELIVERED.md` with delivered yes or no, length, sizes, critic marks, what is weak.

Aim: films delivered within 2 h of the start, at most 3 h 30. Quality before speed, but no polishing nobody can see. End with a short plain message: link, length, what you checked, what is weak. You cannot hear: say that the sound was only measured.

The repo is PUBLIC: no personal names, emails, Drive ids or links, and nothing from the reference packs in it.

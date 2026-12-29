# Four new skills, twelve films: brief for all machines

We build four new skills out of the style research (`motion-graphics/research/styles/LIBRARY.json` on branch `claude/style-library`) and three films with each. The client is a film maker, animator, designer and editor and looks at every frame. Two things count: skills without gaps, and films worth showing to a professional.

Work as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself.

Start from branch `claude/four-skills` (it holds this file, the skill `motion-gradient-flow` and its tools). Read, in this order: this file, `skills/motion-gradient-flow/SKILL.md` (the quality bar and the working tool chain), your reference pack (id in your start message, a zip from Drive: `README.md` with each style's device, look, beats and rhythm, and dense frame sheets).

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

**Never copy.** Nobody may be able to lay a film beside a reference and find the same shot, line or palette. Also stay away from the devices in the "taken" list of the gradient-flow skill, and from red with black and white.

## The skills

They must be clearly different from each other and from `motion-word-objects`, `motion-gradient-flow`, `motion-kinetic-type`, `motion-type-tunnel`, `motion-swiss-grid` and `motion-one-shape`. Test: a still from the middle of the film must tell which skill made it.

### 1. `motion-living-type`
**The letters act, and nothing else is on screen.** No object, no cursor, no icon, no line. A word performs its meaning with weight, width, height, spacing, slant, position or a missing letter. Styles from the research: the word acts itself, packed block, width accordion, weight wave, letters from parts, letter into letter, punctuation as actor.
- Look: one variable family per film with real weight and width axes (more axes if you find an open licence face that has them), solid flat grounds, one ink, at most one accent. From one small word in an empty frame to a block packed edge to edge.
- The kit needs: outlines at any axis position, a justified block whose rows trade height and whose letters trade width without the outer edge moving, a wave that travels through a word, letter by letter acts (leave, wait, duck, lean, fall, swell), letters built from plain parts, one letter flowing into the next, and exact optical spacing in every state.
- Hard part: letters must be **redrawn** by the axes, never stretched. Stems stay even, spacing is right in every frame, not only at the ends.

### 2. `motion-dot-and-line`
**A small sentence in a wide empty field, and a few dots, circles and thin lines act out what it says.** Styles: small line and moving shapes, the dot does everything, one line leads the film, one line drawing, orbit, connected points.
- Look: two quiet grounds, one light and one dark, small calm type, shapes in the ink colour, one accent for one dot. The shapes are the big thing, the sentence stays small but always readable on a phone (never under 52 px).
- Continuous: the last shape of a scene is the first shape of the next. Preferably no hard cut in the whole film.
- The kit needs: a stage of named dots, circles, arcs and lines that keep their identity from scene to scene, morphs between point sets, line drawing with an even pen speed, orbits, simple gravity, contact and spring, constraints (a dot on a line, a line between dots), a camera that follows. Even line weights at every scale.
- Hard part: abstract, yet understood at first sight. If a viewer needs the voice to know what the shapes mean, find a simpler picture. Never a diagram, never a network graph.

### 3. `motion-shape-posters`
**Every beat is a finished flat poster built from a few plain shapes; the shapes of one poster build the next.** Styles: poster series, shape kit from the mark, mark as ground, dot flood, inverting edge, trading circles, quarter turn tiles, two circles meet.
- Look: discs, half discs, quarters, bars, squares, in three or four strong flat colours, large and cropped with courage, one small grotesque for the words and one or two very large words in the film. The boldest and most colourful of the four, still orderly.
- The kit needs: shapes on a grid as data, a poster as a list of shapes plus type, a solver that maps the shapes of poster A to poster B (move, turn by quarters, split, merge, grow to the ground), colour exchange where shapes overlap or cross an edge, tile waves, and a poster test (balance, margins, contrast).
- Hard part: each resting state must be good enough to print and hang up. Compose with tension, not centred symmetry six times over. The shapes must say the line, not decorate it.

### 4. `motion-one-control`
**One control stays in the middle of the frame and tells the whole story by changing its form, content and state.** Styles: shape-shifting pill, one button film, calm close-up of a control, wheel picker, light switch, prompt box, icon changes state, glowing outline (used once at most).
- Look: beautifully made interface parts, drawn by us and like no known product: a pill, a switch, a slider, a field, a wheel, a card. Plain ground, very near, with material: true corner curves, hairlines, inner light, soft contact shadow, crisp small type. One live colour. A finger or cursor is never shown; the control reacts as if pressed.
- Not `motion-one-shape`: no glossy blob, no burning button, no headline above and chip below. The words live **in** the control.
- The kit needs: one rounded form that changes size, radius and content on one curve, content that leaves and arrives in step with the form, split and merge, press with depth, a wheel, a switch, a slider, a ring that fills, a caret that types with human timing, a tick drawn by a pen, a light outline, a very close camera.
- Hard part: the feel. Press, delay, release and settle as in the best interfaces; content never squashed, clipped or late.

## The films

Every film has its own idea, copy, palette, typeface and signature moment. The subject is always cold email that does not arrive and the setup that fixes it, but **no two films may use the same line of thought**. These are given; develop them, do not swap them. The words "it was never the words, it was the setup" are used up.

| Reel | File name | Voice | Thought |
|---|---|---|---|
| `240-english-living-type` lead | `living-type-v1-english` | track 144 (Jade) | **Waiting.** "Still sending." Letters that wait, lose patience, load, and at last arrive. |
| `241-english-living-type` B | `living-type-v2-english` | none, designed sound | **Loud and quiet.** Shouting at everybody gets you filtered; a quiet word gets an answer. Weight and size are the volume. |
| `242-hinglish-living-type` C | `living-type-v3-hinglish` | track 73 (Sanket) | **First day at the gym.** Nobody lifts the heaviest weight on day one. Letters gain weight day by day. Devanagari is not needed: the track is shown in Latin letters. |
| `243-english-dot-and-line` lead | `dot-and-line-v1-english` | track 78 (Brian) | **The road between two people.** You, them, and a filter in between. We look after the road. |
| `244-english-dot-and-line` B | `dot-and-line-v2-english` | none, designed sound | **No answer.** One dot sends, nothing returns. The silence is the drama; the first dot that comes back is the signature moment. |
| `245-hinglish-dot-and-line` C | `dot-and-line-v3-hinglish` | track 74 (Guddu) | **The filter speaks.** A line introduces itself as the spam filter and explains, dryly, whom it lets through. The line is a line, not a character. |
| `246-english-shape-posters` lead | `shape-posters-v1-english` | track 125 (Brian) | **Two jars, same marbles.** All today, or a few each day. "Patience, with a schedule." No jars drawn: two fields and discs. |
| `247-english-shape-posters` B | `shape-posters-v2-english` | none, designed sound | **A series.** A set of posters, one short word each, that reads as one sentence about keeping what matters apart. The series is the film. |
| `248-hinglish-shape-posters` C | `shape-posters-v3-hinglish` | track 139 (Yashraj) | **The town and its one post office.** One block carries everything and jams; small new ones share the work. No town drawn: plan-like blocks and discs. |
| `249-english-one-control` lead | `one-control-v1-english` | track 99 (Brian) | **Closer.** The view goes nearer and nearer to one address field until only what stands after the at sign is left. |
| `250-english-one-control` B | `one-control-v2-english` | none, designed sound | **The send button that learns patience.** "Send all" does not give what you want; the same control becomes one that sends a few, each day. |
| `251-hinglish-one-control` C | `one-control-v3-hinglish` | track 82 (Pari) | **"OK mat dabao."** Error, OK, error, OK. Then someone opens the details. One control, no old computer. |

**Voice.** ElevenLabs is blocked and there is no key. Recorded tracks are in `studio/public/vo/<number>-*/` (`vo.wav`, `words.json`), text in `reels/<number>-*/script.json`. Use **only your track**, except the closing line, which may come from another track of the same speaker. Cut whole sentences with `tools/voice_lines.py` or `tools/voice_cut.py`, natural pauses, 5 ms fades, never a sentence nobody said, never against the meaning. Take word starts from the waveform. Read the cut as text: it must be a complete, good short script of its own. Choose what to leave out: 28 s is the limit and silence is part of it.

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

## How the work runs

Each machine: 4 cores, 15 GB, no GPU. Commit and push often, to your own branch only; the worker may restart, then go on from your last push. Long steps detached (`setsid nohup`, log file), wait with foreground calls under 9 minutes, no ScheduleWakeup, never end your turn before your last step. Use subagents on your machine for independent parts (sound, tools, critic), one heavy render at a time.

Branches: lead `claude/<skill without motion->`, films `claude/<...>-b` and `claude/<...>-c`, for example `claude/living-type`, `claude/living-type-b`.

### Lead
1. Study the pack sheet by sheet. Write `skills/motion-<skill>/ENGINE-PLAN.md`: look, components with their names and props, film file format. Push within 15 minutes: B and C design against it.
2. **Kit first, film second.** `studio/src/v4/kits/<skill>/`, starter `studio/src/v4/starter-<skill>/` that runs and shows every part of the kit once, a check tool or an extension of `tools/flow_check.py` for what can go wrong in this skill, a first real `SKILL.md`. Reuse the type outlines, field, render and sound tools of gradient-flow; do not fork what can be imported. Push `ENGINE-READY.md` with exact commands within about 60 minutes. A smaller kit that works beats a large one that is late; then go on improving without breaking names.
3. Make film A on the kit.
4. Read `ENGINE-ISSUES.md` on both film branches every 20 minutes and fix the kit.
5. **Harvest.** When B and C have pushed `DELIVERED.md` (wait for them, at most 5 h after your start), look at their films and code, take every good part back into the kit in general form, and write their lessons into the skill.
6. **Close the gaps.** `SKILL.md`, at most about 220 lines: description with trigger words; when to use it and when another skill is better; the look as rules with numbers; type, colour, layout, motion, sound; at least fifteen devices in a table with what each says, frames, and the kit part; how to get from a line of copy to a picture, with bad and good examples; six different film structures; how to use it for a subject that is not email, with three worked examples; steps; exact commands; checks; traps; honest times; which parts are taken by the example films. Every command, path, component and prop in it must exist: test them by script.
7. **Blind tests.** A fresh subagent with only the skill folder makes a ten second film on a subject that is not email. Fix what it stumbled on. A second fresh subagent does another subject. Repeat until one gets through without a guess and its film looks like the skill. Say in `DELIVERED.md` what each one stumbled on.
8. Rows in `README.md` and `CREDITS.txt`, the skill in `tools/new_reel.py`. Remove ENGINE files and tests. Merge the final sources of films B and C into your branch, make sure all three still render. Last push: `skills/motion-<skill>/DONE.md`: what the skill holds, test results, what is weak.

### Films B and C
1. Pack, plan, copy, voice cut or music plan, storyboard, three stills as posters. Fetch the lead's branch every ten minutes.
2. **The film is built on the kit.** Merge the lead's branch when `ENGINE-READY.md` is there. What is missing you write as a new part inside the kit folder, in general form, and name it in `reels/<id>/ENGINE-ISSUES.md`. Own code beside the kit only for what this one film needs. Only if there is no usable kit 2 h 30 after your start may you go on alone.
3. Make the film, keep it different from the other two: fetch their storyboards and stills and check.

### Every film
1. Push `reels/<id>/STORYBOARD.md` early: thought, script, pictures with frames, palette, typeface, signature moment.
2. Three style frames at full size. Would a designer hang them up? If not, start again.
3. Animatic with sound. A fresh subagent as a strict creative director sees only stills, sheet, copy and "The taste": what is weak, what is ordinary, what is unclear, a mark out of ten. Fix. Render. A new fresh critic on the finished film. Go on until a fresh critic gives 8.5 or better, at most four rounds; push the marks honestly.
4. Check: ffprobe; `tools/qa.py`, `tools/flashes.py`, the skill's check; a sheet at 6 frames a second for the whole film and every transition frame by frame; spelling; digits; safe area; spacing of each key word at full size; events within 2 frames of their sound or word; the film with sound off; the film at 270 px width.
5. Two copies, x264 slow, yuv420p, faststart: normal at high quality with AAC 192k, Drive copy at most 6.6 MB with AAC 96k, same picture size.
6. Normal copy with SendUserFile. Drive copy with the Google Drive `create_file` tool into the folder from your start message, title `<file name>.mp4`, contentMimeType `video/mp4`, `base64Content` `sha256:<hash>:<absolute path>`. Search the folder for the title first; never upload twice, never anything but this one file. If you have to correct a delivered film, upload it as `<file name>-fixed.mp4`.
7. Also push a contact sheet of the finished film, `reels/<id>/sheet.jpg`, 2 frames a second, under 1.5 MB.
8. Commit sources, no renders, nothing over 5 MB. No pull request. Last push of a film: `reels/<id>/DELIVERED.md` with delivered yes or no, length, sizes, critic marks, what is weak.

Aim: films delivered within 3 h of the start, at most 5 h. Quality before speed, but no polishing nobody can see. End with a short plain message: link, length, what you checked, what is weak. You cannot hear: say that the sound was only measured.

The repo is PUBLIC: no personal names, emails, Drive ids or links, and nothing from the reference packs in it.

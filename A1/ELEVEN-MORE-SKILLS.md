# Eleven more skills, twenty-two films: brief for all machines

We build eleven new skills out of the style research (`motion-graphics/research/styles/LIBRARY.json` on branch `claude/style-library`) and two films with each. The client is a film maker, animator, designer and editor and looks at every frame. Two things count: skills without gaps, and films worth showing to a professional. On time counts too.

Work as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself. Read only your own skill's paragraph and film rows closely; the others are there so that you stay clear of them.

Start from branch `claude/eleven-more-skills`. It holds this file and eight finished skills of the same family in `A1/`. Read, in this order: this file, `A1/motion-one-sheet/SKILL.md` (the form and depth your `SKILL.md` must have, and the working tool chain), your reference pack (id in your start message, a zip from Drive: `README.md` with each style's device, look, beats and rhythm, and dense frame sheets; a style without sheets is described in words only).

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

**Never copy.** Nobody may be able to lay a film beside a reference and find the same shot, line or palette. Also stay away from the signature moments of the example films in `A1/*/reels/`, and from red with black and white.

## What the last two rounds taught

- Critics gave 7.6 to 8.4, never the 8.5 we aimed for. The weakest part was nearly always **the middle, where the product comes in**, and an **ending that is correct but not surprising** or stands still. Design these two first, not last.
- **Captions stood in one place for the whole film.** Words must take part in the picture: change size, side and height with the thought.
- **The lower third stayed empty.** Nothing that must be read may stand there, but the form, the ground or the movement should use it.
- A picture that needs the voice to be understood lost marks each time. If an object stands for a domain or an inbox, the picture must say so once, early.
- The first seven seconds were often the slowest. Get to the turn sooner.
- Films were changed after their last critic and then not marked again. Keep one round for the finished film.
- Second films were weak when they used own code beside the kit. The kit is where the quality sits.
- Blind testers stumbled over units, value types, curve signatures and props without an example, never over missing theory. Every part needs one copyable line of use, and every wrong value a clear error from the check.

## The skills

They must be clearly different from each other, from the eight in `A1/`, and from the older skills in `motion-graphics/skills/`. Test: a still from the middle of the film must tell which skill made it.

### 1. `motion-type-window`
**The world exists only inside the letters.** Huge words are windows cut in a flat ground; behind them something moves, and the word opens, slides apart, or lets us through into the next scene. Styles: type as window, the word opens a window, through the letter, shape as a window.
- Look: one very heavy face, letters that nearly fill the width, one flat ground, and behind it a drawn world of our own: moving colour, sky, water, rows, a second layer of type. No stock photos, no footage.
- Kit: glyph outlines as clip paths, one continuous world behind several words, letters that part and close, a zoom through a counter or stroke whose colour becomes the next ground, ground and window that swap, parallax of the world against the letters, a check that the word reads from its silhouette in every resting frame.
- Hard part: the word must read although its filling moves, and the zoom through a letter must stay sharp and end exactly on the new ground.
- Not `motion-glass-words`, `motion-type-tunnel`, `motion-infinite-zoom`, `motion-living-type` (there letters change form; here they are holes).

### 2. `motion-ink-line`
**One pen writes and draws the whole film in wet ink.** The line has pressure and speed, pools where it stops, dries from dark to pale; a word becomes a drawing and a drawing becomes a word. Styles: wet ink line, written by hand, logo drawn by its own strokes, pencil and eraser.
- Look: one paper tone, one ink, at most one second ink; the hand of a good calligrapher, not a script font revealed by a mask.
- Kit: strokes as centre lines with a width from pressure and speed, a single line alphabet (Latin, upper and lower case, that joins) made by us or traced from an open licence script face with stroke order, wet end and drying, pooling, dry brush at speed, taking a stroke back, crossing out, a line that leaves the word and becomes a form, writing rhythm in time with the voice.
- Hard part: real stroke order and believable speed: slow in curves, quick in straights, a lift between words. Text must be spelled right and read at first sight.
- Not `motion-marker-board`, `motion-red-pen`, `motion-dot-and-line` (there an even geometric line without a hand).

### 3. `motion-laid-out`
**Small flat things are laid in perfect order on a plain ground, and the order tells the story.** Seen straight from above; one comes in, the others make room; order breaks, is cleared, and is made anew. Styles: laid out in order, word built from things, sticker on and off.
- Look: ten to twenty five objects designed by us as one family: same angle, same line of shadow, same radius, three or four colours; right angles and equal gaps. Beautifully drawn, not icons from a set.
- Kit: a family of at least twenty four drawn objects with one drawing rule and a recipe for new ones, a packing layout with equal gaps that solves again when something is added or taken, slide, turn to square, lift with a shadow, knock and domino, sweep clean, things that gather into a word, a sticker that peels, one object that is followed.
- Hard part: spacing exact to the pixel in every resting picture, and weight: things stop, they do not float.
- Not `motion-paper-desk`, `motion-word-objects` (there one letter becomes a thing), `motion-clay-*`.

### 4. `motion-plain-chart`
**One honest chart is the whole film.** A line, a few bars or an area draw themselves and the chart argues, jokes and turns into the next picture. Styles: one line chart, bars that argue, counter, sliding timeline.
- Look: like the best page of a serious paper: one ground, thin axis, one accent, generous type; only the newest stretch is bright. **No digits, no invented data:** axes carry words ("today", "trust", "later"), and a small line says it is a drawing, not a measurement, if it could be taken for one.
- Kit: line, bars, area, dots, range, step line, all from data as plain lists; an axis that glides when the range changes; a camera that follows the head of the line; annotation that leads the eye; a bar that becomes a rule, a column of text, a door; a line that becomes a horizon or an underline; a counter in words for skills users who do have true figures.
- Hard part: chart changes must keep the data true at each moment, no wobbling scales, and every chart must be understood in one second.
- Not `motion-stock-ticker`, `motion-vital-signs`, `motion-wrapped-stories`.

### 5. `motion-two-inks`
**Two transparent inks, and everything that matters happens where they overlap.** Flat forms of two colours glide over each other; the third colour appears, and with it the word. Styles: overprint, two circles meet, trading circles.
- Look: fine two colour print: true multiply on warm stock, solid forms, big type in either ink, a hairline of misregister used on purpose. No grunge, no fake halftone everywhere.
- Kit: two ink plates with real multiply and a chosen, tested third colour; forms and words that exist only in the overlap or only outside it; half a word on each plate; register that drifts and snaps; plates that slide, turn, wipe; an ink that runs out; a small tool that shows contrast of all four colours for a pair of inks.
- Hard part: colour pairs whose overlap is beautiful and readable, and edges without fringes after compression.
- Not `motion-shape-posters` (opaque posters), `motion-newsprint`, `motion-versus-split`.

### 6. `motion-ribbed-glass`
**A pane of ribbed glass stands between us and the message.** What is behind it is broken into upright strips and becomes whole when the pane moves, the thing comes nearer, or a clear lens passes. Styles: fluted glass pane, clear lens.
- Look: real optics, calm: ribs of equal width, each bends and repeats a slice of what is behind, a fine light on every edge; large soft colours and big type behind; one more clear lens as second instrument.
- Kit: refraction per rib as a function of distance and rib profile (shader or slices), so things near the glass are sharper than far ones; pane that slides, turns to horizontal, opens like a door; rib width that changes; round lens with true magnification; words that pass from broken to whole; soft forms behind that read as shapes only; dithering against banding.
- Hard part: beautiful in stills and calm in motion: no shimmer at the ribs at phone size, broken words that still tease, whole words perfectly crisp.
- Not `motion-glass-ui`, `motion-glass-words`, `motion-xray-scanner`, `motion-soft-light`.

### 7. `motion-stripes`
**The frame is a set of stripes, and their edges do everything.** They open like a blind, spread like an accordion, run like tracks, cross and invert, and what they leave free is the stage for the word. Styles: stripes open and close, opening panels, inverting edge, sliding sheets, gradient bars.
- Look: full height or full width bands, three or four flat colours, razor edges, one confident face; type that is cut by an edge and inverts on it.
- Kit: a band layout as data (widths, colours, direction) with exact conservation of the frame; blind that turns slats with a back side; accordion; tracks with things running along them; type inverted at each edge; bands that turn by ninety degrees into rows; bands that bend round one corner; a band that becomes a letter stem or rule; check against strobing and moire.
- Hard part: many parallel edges can flicker after compression: minimum widths, speeds and contrast are found by test and written down.
- Not `motion-shape-posters`, `motion-swiss-grid`, `motion-metro-map` (no map, no stations drawn).

### 8. `motion-long-page`
**One tall, beautifully set page is the whole film, and the camera reads it.** Headline, column, pull quote, footnote, list, dictionary entry, margin: the film moves down, across and close, and typography itself is the picture. Styles: long column, open letter, dictionary entry, magazine spread, big numeral list, one long scroll.
- Look: book and magazine typography at the highest level: real grid, baseline, drop cap, small caps, hanging punctuation, footnote marks, rules; paper tone, one ink, one accent. Flat, no paper texture, no page curl, no browser.
- Kit: a page as data on a baseline grid with these parts, line breaking and hyphenation control, a camera with stops, reading speed and a pull to one word, layers at two speeds, text that sets itself as the camera arrives, a footnote that takes over the frame, a margin note, a column that runs on evenly, a correction of a definition, checks of line length, widows, rivers and reading time.
- Hard part: at each stop the crop must be a finished composition with something large enough for a phone, and the viewer must feel it is one page.
- Not `motion-newsprint`, `motion-fable-book`, `motion-live-edit` (nobody edits here), `motion-one-sheet`.

### 9. `motion-voice-line`
**The voice itself is visible, as one living line or row of bars, and it becomes what it says.** Driven by the real recording, frame by frame. Styles: voice becomes text, speaking orb, line on a wave.
- Look: one quiet ground, one line or row with exact spacing, one or two colours (two when two people speak); words grow out of the line and go back into it. No app, no player, no microphone picture.
- Kit: analysis tool (loudness, bands, voiced and unvoiced, onsets) that writes a small data file which is committed with the reel, so films render without the recording; line, bars, ring and ribbon that take these values with well tuned attack and release; line that settles into a baseline, underline, horizon, closed ring, a word; letters that ride the wave and calm down; silence as a picture; two voices that interrupt, overlap and agree; a version for films without a voice, driven by the designed sound.
- Hard part: it must feel alive and exact, never like a music visualiser; and words must be readable while the line speaks.
- Not `motion-voice-notes`, `motion-radio-show`, `motion-vital-signs`, `motion-dot-and-line`.

### 10. `motion-word-weight`
**Words are bodies with weight.** They lie on a beam, tip it, fall, stack, sink, lean on each other, fill a space, and what is heavy in meaning is heavy in the picture. Styles: two words on a beam, glass that fills, bin with a lid.
- Look: solid words in one heavy face, one or two plain supports (beam, ledge, cord, bowl drawn with one line), one ground, one accent; contact shadows only where things touch.
- Kit: a small deterministic physics (computed once, stored or solved in closed form, same result every render) for words as rigid bodies with their true outline: fall, land, tip, slide, roll, lean, swing on a cord, float and sink at a level; beam that weighs; stack that gives way; lift and drop; authored end poses so that words always come to rest upright and readable; sound events from contacts with their strength.
- Hard part: physics that looks true and still ends exactly on the layout and on the word of the voice. Settling dies quickly; nothing jitters.
- Not `motion-tower-stack`, `motion-chain-reaction`, `motion-marble-jar`, `motion-living-type` (there letters change form; here they stay rigid and have mass).

### 11. `motion-type-rings`
**Rings of type turn round one centre, and when they line up the sentence can be read.** Styles: rings from one centre, clock hands, word wheel, text on a path.
- Look: concentric rings of finely set small caps or sans with one reading place, one hand or window that shows where to read, very large rings that run off the frame, one centre that may be empty. Like a beautiful instrument, but flat and without numbers or a known product.
- Kit: type on circles with true spacing by radius, rings as lists of words with one reading place, turning in steps with a detent or evenly, rings that line up into a sentence, a hand that leaves a trace, a ring that opens, unrolls into a straight line and closes again, a view that goes from ring to ring towards the centre, a ring that closes when something is complete, dividers and ticks.
- Hard part: text on a ring is hard to read: the reading place must be large, level and still when it counts, and the eye must know where to look at every moment.
- Not `motion-smartwatch-rings`, `motion-slot-machine`, `motion-one-control`, `motion-dot-and-line`.

## The films

Every film has its own idea, copy, palette, typeface and signature moment. The subject is always cold email that does not arrive and the setup that fixes it, but **no two films may use the same line of thought**. These are given; develop them, do not swap them. The older film that first used a track has its own look: do not look at it and do not repeat it.

| Reel | Made by | File name | Voice track | Thought |
|---|---|---|---|---|
| `260-english-type-window` | lead | `type-window-v1-english` | 102 (Brian) | **Look behind it.** "Pause." One email seen through its own letters, and behind it everything that follows from the same domain. |
| `261-hinglish-type-window` | B | `type-window-v2-hinglish` | 155 (Yashraj) | **Sankranti ki chhat.** The sky is seen only through the letters; the string runs from word to word. No people, no roof drawn. |
| `262-english-ink-line` | lead | `ink-line-v1-english` | 114 (Brian) | **A very good letter.** An old tale told by one pen that draws and writes. No castle picture book: a gate is two strokes. |
| `263-hinglish-ink-line` | B | `ink-line-v2-hinglish` | 126 (Raju) | **Saanp seedhi.** One stroke is a snake or a ladder, depending on how you go. No board, no dice. |
| `264-english-laid-out` | lead | `laid-out-v1-english` | 147 (Brian) | **Please, no touching.** Two collections in two rooms: the big heap, and a few well placed pieces. |
| `265-hinglish-laid-out` | B | `laid-out-v2-hinglish` | 161 (Raju) | **Ek desk ki planning.** Chai, plan, one click, and the order is gone. Clear it, lay it again. Leave out the name spoken in the first line if the cut allows. |
| `266-english-plain-chart` | lead | `plain-chart-v1-english` | 117 (Brian) | **Slow is the strategy.** Reputation as one line nobody ever sees. No ticker, no market look. |
| `267-hinglish-plain-chart` | B | `plain-chart-v2-hinglish` | 128 (Guddu) | **Ek ek run.** Bars like the over by over picture of an innings: one mad bar, then small ones that win. No players, no pitch, no scoreboard. |
| `268-english-two-inks` | lead | `two-inks-v1-english` | 130 (Jade) | **It is a match.** Two colours meet; most of the time nothing happens; once it does. No phone, no swiping cards, no hearts. |
| `269-hinglish-two-inks` | B | `two-inks-v2-hinglish` | 152 (Sanket) | **Fit nahi hua.** Two plates out of register, forced and broken, then set down carefully one after the other. No jigsaw pieces. |
| `270-english-ribbed-glass` | lead | `ribbed-glass-v1-english` | 134 (Jade) | **Let us see.** Somebody reads the future in a pane of glass and slowly gets a clear picture. No cards, no crystal ball, no mysticism props. |
| `271-hinglish-ribbed-glass` | B | `ribbed-glass-v2-hinglish` | 72 (Pari) | **Ruko. Yeh dekho.** A calm examination: subject fine, copy fine, then the part nobody looked at. No clinic, no scanner. |
| `272-english-stripes` | lead | `stripes-v1-english` | 105 (Brian) | **All on one line.** A dry service announcement; one band carries everything until it is stuck; new bands open. |
| `273-hinglish-stripes` | B | `stripes-v2-hinglish` | 157 (Sanket) | **Factory ko dobara design karo.** Everything on one belt, then own lines with own speed. Belts are bands; no machines drawn. Leave out the spoken number. |
| `274-english-long-page` | lead | `long-page-v1-english` | 123 (Brian) | **The part nobody makes posters about.** An essay on words whose real point stands in a footnote. |
| `275-hinglish-long-page` | B | `long-page-v2-hinglish` | 129 (Pari) | **Sach yeh hai.** Question, no. Question, no. Then the paragraph that explains it. A page, not a news channel and not a newspaper. |
| `276-english-voice-line` | lead | `voice-line-v1-english` | 153 (Jade) | **Late night, first caller.** A voice in the dark gives plain advice. No radio drawn. |
| `277-hinglish-voice-line` | B | `voice-line-v2-hinglish` | 67 (a woman and Raju, both in the track) | **Bola tha na.** Two friends, two lines: one worried, one relaxed; at the end they agree. No chat, no phone. Find who speaks in `script.json`. |
| `278-english-word-weight` | lead | `word-weight-v1-english` | 138 (Jade) | **One push.** What falls takes the rest with it; then the same words set apart, each on its own support. No domino run, no track toy. |
| `279-hinglish-word-weight` | B | `word-weight-v2-hinglish` | 148 (Pari) | **Pakda, pakda, gir gaya.** Lifting everything at once, and dropping it; then one light word at a time. No claw, no machine. |
| `280-english-type-rings` | lead | `type-rings-v1-english` | 149 (Jade) | **Ring closed.** Too much on day one, then small rounds that close one after another. No watch, no activity app look. |
| `281-hinglish-type-rings` | B | `type-rings-v2-hinglish` | 85 (Guddu) | **Kismat pe nahi.** The one who spins everything at once, and the one who changes the setup. Rings line up when it is done properly. No slot machine, no casino, no money. |

Never two films of one skill on a dark ground, and not red with black and white. Palettes already used by the eight finished skills are on their `sheet.jpg`: look at two or three and go elsewhere.

**Voice.** ElevenLabs is blocked and there is no key. Recorded tracks are in `motion-graphics/studio/public/vo/<number>-*/` (`vo.wav`, `words.json`), text in `motion-graphics/reels/<number>-*/script.json`. `motion-graphics/reels/<number>-*/script.json` also names the speaker. Use **only your track**, except the closing line, which may come from another track of the same speaker. Cut whole sentences with `tools/voice_lines.py` or `tools/voice_onsets.py`, natural pauses, 5 ms fades, never a sentence nobody said, never against the meaning. Take word starts from the waveform. Read the cut as text: it must be a complete, good short script of its own. Choose what to leave out: 28 s is the limit and silence is part of it.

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

Everything of a skill lives in **one self-contained folder `A1/motion-<skill>/`**, built like `A1/motion-one-sheet/`: `SKILL.md`, `CREDITS.txt`, `.gitignore`, `studio/` (own trimmed `package.json` and lock file, kit in `studio/src/v4/kits/<skill>/`, starter, films, fonts with licences), `tools/`, `reels/<id>/`. All paths in this brief that begin with `skills/`, `studio/`, `tools/` or `reels/` mean paths inside that folder; `skills/motion-<skill>/X.md` means `A1/motion-<skill>/X.md`. Copy what you need from the eight finished folders; never import from outside your folder, never edit the finished folders or anything outside your own. No tool may need something that is only on this machine: Remotion brings its own browser, use that, not Playwright. Do not commit voice recordings: only their cut lists and word times, with a line in `SKILL.md` saying how to put a voice in. Whole folder under 10 MB.

## How the work runs

Each machine: 4 cores, 15 GB, no GPU. Commit and push often, to your own branch only; the worker may restart, then go on from your last push. Long steps detached (`setsid nohup`, log file), wait with foreground calls under 9 minutes, no ScheduleWakeup, never end your turn before your last step. Use subagents on your machine for independent parts (sound, tools, critic), one heavy render at a time.

Branches: lead `claude/<skill without motion->`, film B `claude/<...>-b`, for example `claude/ink-line`, `claude/ink-line-b`.

### Lead
1. Study the pack sheet by sheet. Write `ENGINE-PLAN.md` in the skill folder: look, components with their names and props, film file format. Push within 12 minutes: B designs against it.
2. **Kit first, film second.** Kit, starter that runs and shows every part once, a check tool for what can go wrong in this skill, a first real `SKILL.md`. Push `ENGINE-READY.md` with exact commands within about 45 minutes. A smaller kit that works beats a large one that is late; then go on improving without breaking names.
3. Make your film on the kit.
4. Read `reels/<id>/ENGINE-ISSUES.md` on the B branch every 20 minutes and fix the kit.
5. **Harvest.** When B has pushed `DELIVERED.md` (wait for it, at most 3 h 30 after your start), take every good part back into the kit in general form, its lessons into the skill, and its final sources into your branch. Both films must still render.
6. **Close the gaps.** `SKILL.md`, at most about 220 lines: description with trigger words; when to use it and when another skill is better; the look as rules with numbers; type, colour, layout, motion, sound; at least fifteen devices in a table with what each says, frames, and the kit part; from a line of copy to a picture, with bad and good examples; six film structures; three worked subjects that are not email; steps; exact commands; checks; traps; honest times; which parts are taken by the example films. Every command, path, component and prop in it must exist: test them by script.
7. **Blind tests.** A fresh subagent gets a copy of the skill folder alone, outside the repo, and makes a ten second film on a subject that is not email. Fix what it stumbled on. Then a second one on another subject. Test the first one early, before the film is polished. Stop when one gets through without opening the kit source, at most four. Write down what each stumbled on.
8. `CREDITS.txt` complete, ENGINE files and test films removed. From a clean copy of the folder alone run: install, type check, `new_reel.py`, starter stills, a 24 frame draft render, the checks. Then push `DONE.md`: what the skill holds, test results, what is weak.
9. **Last step:** a clean branch `a1-motion-<skill>` from `origin/main` that adds only `A1/motion-<skill>/` in one commit. Check with `git diff --stat origin/main` that nothing else is in it, scan it for Drive ids, emails, home paths and keys, push it. Do not open a pull request.

### Film B
1. Pack, plan, copy, voice cut, storyboard, three stills as posters. Fetch the lead's branch every ten minutes.
2. **The film is built on the kit.** Merge the lead's branch when `ENGINE-READY.md` is there. What is missing you write as a new part inside the kit folder, in general form, and name it in `ENGINE-ISSUES.md` of your reel. Own code beside the kit only for what this one film needs. Only if there is no usable kit 1 h 45 after your start may you go on alone.
3. Keep it different from the lead's film: fetch its storyboard and stills and check.

### Every film
1. Push `reels/<id>/STORYBOARD.md` early: thought, script, pictures with frames, palette, typeface, signature moment.
2. Three style frames at full size. Would a designer hang them up? If not, start again.
3. Animatic with sound. A fresh subagent as a strict creative director sees only stills, sheet, copy and "The taste": what is weak, what is ordinary, what is unclear, a mark out of ten. Fix. Render. A new fresh critic on the finished film. Go on until a fresh critic gives 8.5 or better, at most four rounds, the last one always on the finished film; push the marks honestly.
4. Check: ffprobe; `tools/qa.py`, `tools/flashes.py`, the skill's check; a sheet at 6 frames a second for the whole film and every transition frame by frame; spelling; digits; safe area; spacing of each key word at full size; events within 2 frames of their sound or word; the film with sound off; the film at 270 px width.
5. Two copies, x264 slow, yuv420p, faststart: normal at high quality with AAC 192k, Drive copy at most 6.6 MB with AAC 96k, same picture size.
6. Normal copy with SendUserFile. Drive copy with the Google Drive `create_file` tool into the folder from your start message, title `<file name>.mp4`, contentMimeType `video/mp4`, `base64Content` `sha256:<hash>:<absolute path>`. Search the folder for the title first; never upload twice, never anything but this one file. If you have to correct a delivered film, upload it as `<file name>-fixed.mp4`.
7. Also push a contact sheet of the finished film, `reels/<id>/sheet.jpg`, 2 frames a second, under 1.5 MB.
8. Commit sources, no renders, nothing over 5 MB. No pull request. Last push of a film: `reels/<id>/DELIVERED.md` with delivered yes or no, length, sizes, critic marks, what is weak.

Aim: films delivered within 2 h of the start, at most 3 h 30. Quality before speed, but no polishing nobody can see. End with a short plain message: link, length, what you checked, what is weak. You cannot hear: say that the sound was only measured.

The repo is PUBLIC: no personal names, emails, Drive ids or links, and nothing from the reference packs in it.

# Twelve more skills, twenty-four films: brief for all machines

We build twelve new skills out of the style research (`motion-graphics/research/styles/LIBRARY.json` on branch `claude/style-library`) and two films with each. The client is a film maker, animator, designer and editor and looks at every frame. Two things count: skills without gaps, and films worth showing to a professional. On time counts too.

Work as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself. Read only your own skill's paragraph and film rows closely; the others are there so that you stay clear of them.

Start from branch `claude/twelve-more-skills`. It holds this file and nineteen finished skills of the same family in `A1/`. Read, in this order: this file, `A1/motion-ink-line/SKILL.md` (the form and depth your `SKILL.md` must have, and the working tool chain), your reference pack (id in your start message, a zip from Drive: `README.md` with each style's device, look, beats and rhythm, and dense frame sheets; a style without sheets is described in words only).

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

## What the last three rounds taught

- Critics gave 7.5 to 8.5; one film of thirty reached the 8.5 we aim for. The weakest part was nearly always **the middle, where the product comes in**, and an **ending that is correct but not surprising** or stands still. Design these two first, not last.
- **Captions stood in one place for the whole film.** Words must take part in the picture: change size, side and height with the thought.
- **The lower third stayed empty.** Nothing that must be read may stand there, but the form, the ground or the movement should use it.
- A picture that needs the voice to be understood lost marks each time. If an object stands for a domain or an inbox, the picture must say so once, early.
- The first seven seconds were often the slowest. Get to the turn sooner.
- Films were changed after their last critic and then not marked again. Keep one round for the finished film.
- Second films were weak when they used own code beside the kit. The kit is where the quality sits.
- Blind testers stumbled over units, value types, curve signatures and props without an example, never over missing theory. Every part needs one copyable line of use, and every wrong value a clear error from the check.
- The one film with 8.5 (`A1/motion-ink-line/reels/262-english-ink-line`) had one clear little story, one joke that returned, and an end that answered the beginning. Look at its sheet.
- Side by side the last twenty-two films looked related: lilac with dark green came again and again. Each film now has a **given colour world** in the table. Keep to it. No lilac, no violet ground, no dark green ground in any film.
- The brand scene was nearly always the name, two lines and the address under each other at rest. Build it out of the film's own device, with something that still happens in the last second.

## The skills

They must be clearly different from each other, from the nineteen in `A1/`, and from the older skills in `motion-graphics/skills/`. Test: a still from the middle of the film must tell which skill made it.

### 1. `motion-echo-type`
**One word says itself again and again, and the repeats mean something.** Rows of the same word stack, squeeze flat towards one end, lag behind, drift apart, fill a wall; then one row differs. Styles: echo stack, pattern wall.
- Look: one heavy sans in capitals or tight lower case, rows with exact equal steps, one ink on one ground, one accent that belongs to the odd row only. Outline rows allowed when they are at least 3 px and do not flicker.
- Kit: a stack as data (word, count, step law, squeeze law, delay per row, direction), rows that fan open and shut like a blind, echoes that follow a path with lag, a wall of words on a strict rhythm with one place that changes, one row that stops, leaves, is missing or turns the other way, echoes that run together into one crisp word, an echo that dies away, change of word running through the rows as a wave, row count as loudness.
- Hard part: many equal edges must not strobe; repeats must say "again", "all", "crowd" or "still waiting", never decorate; the one readable row must be obvious in every resting frame.
- Not `motion-living-type` (letters change form), `motion-stripes` (empty bands), `motion-type-tunnel`, `motion-dot-field`.

### 2. `motion-clean-slice`
**A straight cut goes through word or form, and the parts slide out of line and back.** Two to six clean strips; what is wrong is out of line, what is right clicks together. Style: sliced word.
- Look: one very heavy face or one plain form, razor cuts at one or two angles per film, flat colours, the cut itself a hair of ground. What lies between the parts can hold a small second line.
- Kit: cutting any word or form by any line into true pieces (outline geometry, not masks that overlap), slide along the cut, offset per strip, half of one word on half of another, a gap that opens for a line of text, parts that jam and come free, parts that go separate ways and become whole words of their own, a cut that runs on and divides the frame, a strip that turns over to another word, joining with a click. Check that the word still reads at the largest offset that rests.
- Hard part: no seams when whole, no sliver at the edges, and a cut word must be readable or be a deliberate tease of under a second.
- Not `motion-stripes`, `motion-ribbed-glass`, `motion-type-window` (ours are solid parts of the word, not holes), `motion-two-inks`.

### 3. `motion-letter-tiles`
**One small set of letter tiles makes every word of the film.** Tiles slide, swap, drop out and close up; the same letters say one thing and then another. Styles: letter tiles, same letters new word, letters from parts.
- Look: square tiles with a fine radius and a soft short contact shadow seen straight from above, or no tile at all and only letters on a strict step; one ground, one tile colour, one accent tile; enough empty ground. No points, no board, no known game.
- Kit: a solver that gives each letter its way from word to word with fewest crossings (swap, hop over, slide round), tiles that come from and go to the edge, a spare tile, a blank tile, a tile turned over with another letter on its back, a row that closes up with a knock, long words that break over rows, tiles as plain blocks for a picture (steps, a wall, a gate), a tool that searches word pairs which share letters in English and Hinglish, spelling check on every rest.
- Hard part: the eye must follow which letter goes where: few moves at a time, order by meaning; spacing of capitals on equal tiles.
- Not `motion-word-guess`, `motion-crossword`, `motion-split-flap`, `motion-living-type`, `motion-laid-out`.

### 4. `motion-plain-cards`
**A few blank cards with one word each are the whole cast.** They are dealt, fanned, shuffled, turned, stacked, squared up, and one grows until it is the next scene. Styles: cards fan out, card deck shuffle, card carousel, card opens into the next scene, colour cards.
- Look: cards of one size and one radius, off white or one flat colour, one word or one plain form on each, one short believable shadow; one strong ground. No suits, no game, no interface.
- Kit: a deck as data, deal, fan round a true pivot, riffle and overhand shuffle as clear moves, flip with real perspective and thickness, cut the deck, square up with a tap, carousel, a card that slides out from the middle, lean and slide with friction, a card that grows into the full ground with its corners going square, a pile that gets too high, word on a card that changes only while face down. Shadow from height.
- Hard part: weight and contact; the order of layers must be right in every frame; words on turning cards stay sharp.
- Not `motion-trading-cards`, `motion-poker-table`, `motion-tarot-reading`, `motion-swipe-match`, `motion-ui-cards`, `motion-gradient-flow`.

### 5. `motion-turning-tiles`
**A strict grid of square tiles with quarter circles, and the only thing that ever happens is that tiles turn.** Turned one way they are chaos; turned another way a path, a letter, a ring, a wave appears. Styles: turning tiles, lines that loop.
- Look: one square block of tiles with air around, or a full frame of them; only squares, quarter circles, bars and triangles in two to four flat colours; large, never fussy.
- Kit: tile set as data (which edges connect), turning by quarter steps with weight, one after the other, as a wave, or all at once, a solver that finds the turns which make a given path, word or picture, a path that is open or blocked and something that runs along it, letters made from tiles that can really be read, one tile that refuses, grid that gets finer or coarser by a clean step, tiles that close up into one flat ground, a place in the grid where type stands.
- Hard part: no gaps or hairlines between tiles while they turn (decide what shows behind a turning square), legible letters, calm waves without strobing.
- Not `motion-shape-posters` (its shapes travel; here nothing leaves its place), `motion-bento-grid`, `motion-jigsaw-puzzle`, `motion-isometric-city`.

### 6. `motion-focus-pull`
**The camera's focus is the storyteller.** Words stand at different distances in one empty space; what matters becomes sharp, everything else dissolves. Styles: out of the blur, too big for the frame.
- Look: true depth of field: near things huge and soft, far things small, one plane crisp; one ground with a quiet fall of light, one or two colours of type, one accent; discs of blur with an even, optical quality, not a smear.
- Kit: a scene as data (words and plain forms with a distance), lens with focal length and aperture, blur radius worked out from distance, good lens blur (disc shaped kernel, several sizes prepared, correct for light on dark and dark on light), focus pull with the small breathing of a real lens, push in, slide sideways with parallax, near word that goes past the lens, one word hidden behind another until the focus finds it, aperture that opens and closes, hand over between two speakers. Dithering against banding, a check that at every rest exactly one plane is sharp.
- Hard part: render time of large blurs (prepare them), no halo and no banding, sharp plane really crisp, no feeling of a video filter.
- Not `motion-soft-light` (light is the actor there), `motion-ribbed-glass`, `motion-infinite-zoom`, `motion-type-tunnel`.

### 7. `motion-marked-word`
**One word stays in the middle of the frame, marked, while the texts around it change.** Page after page after page cut on that one word, each in another face and setting: law, recipe, letter, notice, poem. Styles: marked word match cut, highlighter in the paragraph.
- Look: real running text, well set, in many good faces, soft towards the frame edges; one flat marker colour; the marked word always at the same place and the same height. White, grey or tinted stock, no torn paper, no newspaper, no noise.
- Kit: a page as data (face, size, leading, column, tint, text), automatic registration of the marked word by its real outline, x height and centre, hard match cuts in runs of 3 to 8 frames that never strobe (limit for brightness steps, tested), marker stroke with a hand's speed, edge softness, the marked word that changes its neighbour (`not`), leaves the page, becomes the headline or the only thing left, two marked words that together make the sentence, pages that slow down and stop on the one that matters. Written filler text of our own, meaningful and worth reading when paused.
- Hard part: exact registration, no flicker trouble, and every filler text real, correct and our own.
- Not `motion-long-page` (one page, a moving camera), `motion-newsprint`, `motion-live-edit`, `motion-evidence-board`.

### 8. `motion-type-cast`
**Every voice has its own typeface.** Faces are cast like actors: the loud one, the careful one, the one who doubts; they interrupt each other, whisper, agree, and one word can change its face in the middle of a thought. Styles: faces cast by meaning, one word per card, brand specimen.
- Look: three to five excellent open licence faces with clearly different characters, matched in visual size and baseline, one ground at a time, very few colours; size and position play the scene.
- Kit: a cast list as data (role, face, size rule, colour, side, entrance, tempo), optical size and baseline matching between faces by measured x height, a dialogue layout that gives each role its place, interruption, overlap, aside in small, shout, silence, a word that turns from one face into another through clean cuts on beats or by a true outline blend, a line in which single words are spoken by another role, a role that takes over the look of another, an end where the roles share one line. A table of proved open faces by character.
- Hard part: contrast between faces must look chosen, not like a ransom note: at most two faces in a picture at rest, all optically level.
- Not `motion-kinetic-type`, `motion-living-type` (one variable face), `motion-voice-line`, `motion-chat-story`.

### 9. `motion-two-halves`
**The frame is cut once, and the halves answer each other.** Same thing, two fates; a question above and its answer below; the border moves and the argument is won. Styles: two halves that answer, drag the divider, question then answer.
- Look: one exact border, upright, level or slanting; two flat grounds, the same layout on both sides in exact register so that the one difference jumps out; large type that may cross the border and belongs to both.
- Kit: two scenes from one data set with a list of differences, border with position and angle as the only camera, things handed over the border, an action on one side with its echo or its opposite on the other, a border that pushes, hesitates, tips, turns by ninety degrees or vanishes, type that reads across both halves, a delay between the halves, symmetric and broken symmetry, a single line under both. Check that both halves are in register and that only one side asks for attention at a time.
- Hard part: the viewer can read only one side at a time: direct the eye. No left loser right winner with red and green.
- Not `motion-versus-split` (characters and scores), `motion-stripes`, `motion-two-inks`, `motion-myth-or-fact`.

### 10. `motion-guide-lines`
**Hairlines, circles and measures come first; the form appears where they agree.** A letter, a sign or a layout is constructed in front of us, checked, corrected, and the guides leave. Styles: logo from its construction, wireframe fills in, points get connected.
- Look: one ground, guides as even hairlines of at least 2 px in a quiet tone, one solid colour for what is decided, small precise labels in words (no digits), large calm construction. Elegant like the drawing of a type designer; no blueprint blue, no paper grid, no technical clutter.
- Kit: guides as data (lines, circles, arcs, tangents, axes, margins), real geometry (intersections, tangent points, boolean faces) so that the solid is truly made from the guides, guides that overshoot and trim, a compass move, snapping, a handle that is pulled and changes the curve, a part that does not fit and is redrawn, solid that floods a cell, a whole word constructed letter by letter from circles and bars, guides that fold away into an underline, layout guides that text obeys.
- Hard part: hairlines must survive compression at phone size, and construction must be true, not decoration laid over a finished letter.
- Not `motion-blueprint`, `motion-dot-and-line`, `motion-instruction-manual`, `motion-shape-posters`.

### 11. `motion-live-frame`
**The picture frame itself is the actor.** One window in the dark of the screen changes its shape: letterbox, slit, square, tall door, two frames, a frame too small for what is in it. What is shown and what is cut off tells the story. Styles: shape as a window, opening panels, window as a stage.
- Look: one or two rectangles with exact edges on one flat ground, one large continuous world behind (our own plain forms, colour fields and very large type), strong cropping like in cinema; words inside, outside and cut by the frame.
- Kit: a world larger than the screen plus frames as data (place, size, what part of the world they look at), frame that moves over a still world and world that moves behind a still frame, aspect ratio changes with a film maker's timing, pan, tilt, crane and dolly as named moves, frames that split, meet, line up and join, a frame that is pushed from inside, a frame that misses what matters and then finds it, text outside the frame as a narrator, closing to a slit and opening to full screen. Check for cropping through the middle of a word at rest.
- Hard part: the viewer must sense the world outside the frame; timing of reframing; edges on whole pixels.
- Not `motion-type-window` (letters are the window), `motion-stripes`, `motion-comic-page`, `motion-movie-trailer`, `motion-retro-desktop`.

### 12. `motion-plain-list`
**One short list, and what happens to its rows is the drama.** Rows are added, ticked, struck, moved up, pushed down, grouped, left open. Styles: tick the list, hover list, manifesto cards.
- Look: large well set rows on one ground, hanging marks, one face, one accent, thin rules or none; the marks (tick, ring, dash, bar) drawn by us with care. No app, no window, no paper, no digits.
- Kit: a list as data and events on it (add, tick, strike, reorder with the others making way, indent, group, fold, rename while it moves, postpone to the end, drop off), one row that grows to fill the frame and returns, a row that refuses its tick, a mark that travels from row to row, a list that becomes a single sentence when its first words are read down, empty row as suspense, list longer than the frame, dimmed and lit rows. Ease for reordering so that it is clear who passes whom.
- Hard part: a list is dull unless the order matters: every event must change the meaning; large type and still four or five rows readable on a phone.
- Not `motion-long-page`, `motion-live-edit` (no cursor and no typing here), `motion-tier-list`, `motion-warmup-calendar`, `motion-recipe`.

## The films

Every film has its own idea, copy, palette, typeface and signature moment. The subject is always cold email that does not arrive and the setup that fixes it, but **no two films may use the same line of thought**. These are given; develop them, do not swap them. The older film that first used a track has its own look: do not look at it and do not repeat it.

| Reel | Made by | File name | Voice track | Thought | Colour world |
|---|---|---|---|---|---|
| `282-english-echo-type` | lead | `echo-type-v1-english` | 90 (Brian) | **Now boarding.** Everything through one gate: the same word pushes up row behind row until the whole stack is late. Then a few short stacks, each leaving on time. No board, no airport. | warm sand, ink blue, one orange row |
| `283-hinglish-echo-type` | B | `echo-type-v2-hinglish` | 164 (Guddu) | **Pip aur uske bhai.** One small word goes out, and it is not alone: the crowd behind it is its own echo. Later two, then a few. Leave out every line that calls it clay. Pip stays a word, no figure. The spoken number never appears as digits. | bright yellow ground, black, white |
| `284-english-clean-slice` | lead | `clean-slice-v1-english` | 75 (Brian) | **So we split it up.** A quiet investigation: each suspect is cut open and is clean; the one that carried everything is the one that has to be cut. No board, no crime props. | pale grey, charcoal, one signal orange |
| `285-hinglish-clean-slice` | B | `clean-slice-v2-hinglish` | 135 (Sanket) | **Atak gaya.** The word jams along its cut; it is pushed, hit, nothing. Then new small parts that run freely. No machine drawn. | turquoise ground, cream, dark brown |
| `286-english-letter-tiles` | lead | `letter-tiles-v1-english` | 77 (Jade) | **Same words, different address.** The message is rearranged again and again and still nobody answers; then not the letters but the place they start from changes. | dusty rose ground, ivory tiles, oxblood letters |
| `287-hinglish-letter-tiles` | B | `letter-tiles-v2-hinglish` | 82 (Pari) | **OK mat dabao.** ERROR, OK, ERROR, OK with the same few tiles, until somebody stops pressing and looks underneath. No computer, no window. Another cut of this voice was used before with a button: choose other sentences where you can and tell it differently. | off white ground, cobalt tiles, white letters, one yellow tile |
| `288-english-plain-cards` | lead | `plain-cards-v1-english` | 136 (Jade) | **The rare card stays home.** One card is played for everything until it is worn; then a small deck of plain ones. No game look, no levels. | brick orange ground, cream cards, navy |
| `289-hinglish-plain-cards` | B | `plain-cards-v2-hinglish` | 160 (Pari) | **Do subah.** Two mornings in cards: bad news lands on bad news until the pile slides; next morning two cards, both good. No phone. | sky blue ground, white cards, deep brown, a little coral |
| `290-english-turning-tiles` | lead | `turning-tiles-v1-english` | 158 (Jade) | **The last tile fills itself.** One tile after the other is turned right; the last one turns by itself. Leave out spoken counting where it would need digits. | cream, tomato, ink, pale blue |
| `291-hinglish-turning-tiles` | B | `turning-tiles-v2-hinglish` | 139 (Yashraj) | **Jam.** A town of paths made of tiles: one middle for everything, then it blocks; small new ways are turned open round it. No houses, no cars, no map. | mustard, off white, dark navy |
| `292-english-focus-pull` | lead | `focus-pull-v1-english` | 70 (Jade) | **Oh. There it is.** Everything in front is sharp and fine; the fault stands small and blurred at the back, and the focus finds it: the From line. | warm grey to white, near black type, one vermilion |
| `293-hinglish-focus-pull` | B | `focus-pull-v2-hinglish` | 163 (Yashraj) | **Raat ke do baje.** Night, one plan close to the eye, a far answer nobody sees; at the end one line in the distance comes sharp. No screen, no code. | deep petrol blue night, pale warm type, one amber |
| `294-english-marked-word` | lead | `marked-word-v1-english` | 131 (Brian) | **Guilty.** The same word in text after text, and in the end one small word in front of it changes everything. No court pictures, no gavel. | white and grey stock, black, one fluorescent yellow green marker |
| `295-hinglish-marked-word` | B | `marked-word-v2-hinglish` | 74 (Guddu) | **Bhejne wale ko.** Somebody who reads ten thousand letters tells us that they only look at one word: who sends it. That word stays, the letters round it change. Another cut of this voice was used before: tell it differently. | pale pink and cream stock, dark blue text, orange marker |
| `296-english-type-cast` | lead | `type-cast-v1-english` | 80 (Jade) | **What could go wrong?** One person, several moods, each with its own face: the confident one, the one who says oh no, the one who learns. No game look, leave out "New game" if the cut allows. | butter yellow, black, one brick red |
| `297-hinglish-type-cast` | B | `type-cast-v2-hinglish` | 76 (Yashraj) | **Myth ya fact.** The one who claims and the one who answers, two faces that never agree until the last line. No quiz, no buttons. | white, black, one strong blue |
| `298-english-two-halves` | lead | `two-halves-v1-english` | 66 (Jade) | **Same email, same minute.** Two halves in perfect register, one difference. Shorten hard: this voice runs long. | pale blue half, warm terracotta half, ink, white |
| `299-hinglish-two-halves` | B | `two-halves-v2-hinglish` | 146 (Guddu) | **Do grahak.** One wants everything on the first day, the other comes a little every day, and the border slowly moves. No shop, no book. | cream half, deep maroon half, one saffron |
| `300-english-guide-lines` | lead | `guide-lines-v1-english` | 96 (Brian) | **Some assembly required.** A dry manual voice; the thing that is being built is one single letter form. Nobody reads the first page. No exploded view, no tools. | light stone ground, graphite hairlines, one solid ultramarine |
| `301-hinglish-guide-lines` | B | `guide-lines-v2-hinglish` | 124 (Guddu) | **Nishana.** Childhood marbles as pure circles: the ring, the line of aim, the tangent, the hit. Circles only, no glass, no jar. | terracotta ground, cream hairlines, one solid white, one turquoise |
| `302-english-live-frame` | lead | `live-frame-v1-english` | 154 (Brian) | **In a world.** The voice of a film trailer and a frame that takes itself very seriously, for an email. Letterbox, slit, full screen. No titles of known films, no lens flare. | near black outside, inside warm ochre and bone, one pale blue |
| `303-hinglish-live-frame` | B | `live-frame-v2-hinglish` | 79 (Raju) | **Pet kharab.** The frame is the domain: a little goes in each day and it is happy; then everything at once and it bursts its edges. No animal, no face. | white outside, inside coral and dark aubergine brown, one mint |
| `304-english-plain-list` | lead | `plain-list-v1-english` | 132 (Jade) | **Plan A. Plan B.** The plan as a list: the first is struck row by row, the second works because of its order. No vault, no mask. | pale apricot ground, black, one deep blue |
| `305-hinglish-plain-list` | B | `plain-list-v2-hinglish` | 73 (Sanket) | **Roz ek tick.** Nobody lifts the heaviest weight on day one. A list that wants to be finished today, and one that gets a single tick a day. No gym, no calendar. | pale sea blue ground, ink, one hot coral |

The colour world is the direction; you find the exact tones. Palettes of the finished skills are on their `sheet.jpg`: if yours comes close to one, move away. Not red with black and white.

**Voice.** ElevenLabs is blocked and there is no key. Recorded tracks are in `motion-graphics/studio/public/vo/<number>-*/` (`vo.wav`, `words.json`), text in `motion-graphics/reels/<number>-*/script.json`. `motion-graphics/reels/<number>-*/script.json` also names the speaker. Use **only your track**, except the closing line, and at most two short sentences where yours leaves a hole, which may come from another track of the same speaker (match level and room tone). Cut whole sentences with `tools/voice_lines.py` or `tools/voice_onsets.py`, natural pauses, 5 ms fades, never a sentence nobody said, never against the meaning. Take word starts from the waveform. Read the cut as text: it must be a complete, good short script of its own. Choose what to leave out: 28 s is the limit and silence is part of it.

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

Everything of a skill lives in **one self-contained folder `A1/motion-<skill>/`**, built like `A1/motion-ink-line/`: `SKILL.md`, `CREDITS.txt`, `.gitignore`, `studio/` (own trimmed `package.json` and lock file, kit in `studio/src/v4/kits/<skill>/`, starter, films, fonts with licences), `tools/`, `reels/<id>/`. All paths in this brief that begin with `skills/`, `studio/`, `tools/` or `reels/` mean paths inside that folder; `skills/motion-<skill>/X.md` means `A1/motion-<skill>/X.md`. Copy what you need from the finished folders; never import from outside your folder, never edit the finished folders or anything outside your own. No tool may need something that is only on this machine: Remotion brings its own browser, use that, not Playwright. Do not commit voice recordings: only their cut lists and word times, with a line in `SKILL.md` saying how to put a voice in. Whole folder under 10 MB.

## How the work runs

Each machine: 4 cores, 15 GB, no GPU. Commit and push often, to your own branch only; the worker may restart, then go on from your last push. Long steps detached (`setsid nohup`, log file), wait with foreground calls under 9 minutes, no ScheduleWakeup, never end your turn before your last step. Use subagents on your machine for independent parts (sound, tools, critic), one heavy render at a time.

Branches: lead `claude/<skill without motion->`, film B `claude/<...>-b`, for example `claude/echo-type`, `claude/echo-type-b`.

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

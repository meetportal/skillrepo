# Eighteen more skills, thirty-six films: brief for all machines

We build eighteen new skills out of the style research (`motion-graphics/research/styles/LIBRARY.json` on branch `claude/style-library`) and two films with each. The client is a film maker, animator, designer and editor and looks at every frame. Two things count: skills without gaps, and films worth showing to a professional. On time counts too.

Work as one team: film maker (idea, rhythm), graphic designer (layout, type), animator (timing), editor (cuts, sound). Nobody can answer questions: decide yourself. Read only your own skill's paragraph and film rows closely; the others are there so that you stay clear of them.

Start from branch `claude/eighteen-more-skills`. It holds this file and thirty-one finished skills of the same family in `A1/`. Read, in this order: this file, `A1/motion-ink-line/SKILL.md` (the form and depth your `SKILL.md` must have, and the working tool chain), your reference pack (id in your start message, a zip from Drive: `README.md` with each style's device, look, beats and rhythm, and dense frame sheets; a style without sheets is described in words only).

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

## What the last four rounds taught

- Critics gave 7.5 to 8.5; one film of fifty-four reached the 8.5 we aim for. The weakest part was nearly always **the middle, where the product comes in**, and an **ending that is correct but not surprising** or stands still. Design these two first, not last. Write in `STORYBOARD.md` in one sentence each what is surprising in them.
- **The same layout again and again:** type above, device below, lower third empty. Nothing that must be read may stand in the lower third, but the form, the ground or the movement should use it. Words take part in the picture: change size, side and height with the thought.
- The brand scene was nearly always the name, two lines and the address under each other at rest. Build it out of the film's own device, with something that still happens in the last second.
- A picture that needs the voice to be understood lost marks each time. If an object stands for a domain or an inbox, the picture must say so once, early.
- The first seven seconds were often the slowest. Get to the turn sooner.
- Films were changed after their last critic and then not marked again. Keep one round for the finished film.
- Second films were weak when they used own code beside the kit. The kit is where the quality sits.
- Blind testers stumbled over units, value types, curve signatures, `rest_from`, frozen last frames and props without an example, never over missing theory. Every part needs one copyable line of use, and every wrong value a clear error from the check.
- Words nearly all stood at the left edge at a similar size. Use the whole range from one giant word to one small line.
- The one film with 8.5 (`A1/motion-ink-line/reels/262-english-ink-line`) had one clear little story, one joke that returned, and an end that answered the beginning. Look at its sheet.
- Each film has a **given colour world** in the table. Keep to it. No lilac, no violet ground, no dark green ground in any film.
- The library gives only one or two films for some styles. Then work from the written device and from your own judgement; do not stretch a weak reference.

## The skills

They must be clearly different from each other, from the thirty-one in `A1/`, and from the older skills in `motion-graphics/skills/`. Test: a still from the middle of the film must tell which skill made it.

### 1. `motion-what-stays`
**A full text is covered, and the few words left open say the truth.** Blocks of flat ink slide over word after word; what nobody covered forms the real sentence. Style: what stays.
- Look: one beautifully set text that fills the frame, one ink for the covering bars, one ground; the words that stay keep their exact place, and the eye goes from one to the next.
- Kit: a text as data with real word boxes, covering in any order (by word, by line, from the edges, all but one), bars with exact ends and a hand's or a machine's speed, bars that join into one field, slide off again, or become the next ground, several hidden sentences in one text, a word uncovered last, open words that leave their place and close up into a line, a tool that searches a text for hidden sentences in reading order.
- Hard part: the text must be good when read whole AND when read as what stays; path of the eye in the right order; no strobing of many bars.
- Not `motion-marked-word`, `motion-long-page`, `motion-live-edit` (nothing is typed or deleted), `motion-newsprint`.

### 2. `motion-one-slot`
**A sentence stands still, and only one place in it changes.** Every new word in the slot changes what the sentence means. Styles: the last word changes, fill the blank, wheel picker, word wheel, drag into the gap.
- Look: one large sentence, one face, one ground; the slot has an accent or only its own movement; the line closes up to the new width.
- Kit: a sentence as data with one or two slots, change by roll, lift, push, drop, turn of a short wheel with neighbours seen pale, empty slot as suspense, a wrong word that will not go in and springs back, a slot that grows until it is the whole picture, the slot wandering from the last word to the first, the line re-spaced smoothly in exact kerning, two sentences that share a slot, runs that get faster and then one that stays.
- Hard part: the same sentence for a long time is dull unless each word is a turn; fitting widths without jumps; it must not look like a gambling machine.
- Not `motion-live-edit` (no caret), `motion-slot-machine`, `motion-split-flap`, `motion-letter-tiles`, `motion-one-control`.

### 3. `motion-close-type`
**One huge word is a landscape, and the camera travels in it.** So close that a stem is a wall and a counter is a square; then back, and the word can be read. Styles: too big for the frame, through the letter.
- Look: one or two flat colours, extreme crops of excellent letter forms, tiny lines of text standing at the edge of a giant curve; great contrast of scale.
- Kit: true outlines at any scale, camera as data (place, height, turn) with named moves (glide along a stem, follow a curve, tip over an edge, drop through a counter, pull back), places found from the real outline (counter of e, joint of n, dot of i), small type that sits on, in or under a giant form and keeps exact distance, a letter's ground that becomes the next picture, scale change without loss of speed (logarithmic zoom), a word read only on the pull back.
- Hard part: orientation: the viewer must feel lost for a second and never longer; speed limits for large edges; crops that are compositions.
- Not `motion-infinite-zoom`, `motion-type-tunnel`, `motion-type-window` (nothing is seen through letters), `motion-focus-pull`.

### 4. `motion-letter-relay`
**One form writes the word: a letter leans, flows into the next letter and stands upright again.** There is never more than what is needed; the word exists in time. Styles: letter into letter, letters from parts, wide title stroke by stroke.
- Look: monoline or geometric letters built from a few round-ended strokes, large, one or two colours, much air.
- Kit: an alphabet as strokes with matched points, morph by length and curvature that stays a good shape in every frame, hand over from letter to letter with travel, letters that leave a copy behind so that the word stays, parts that roll, stretch and dock, very wide set words that come stroke by stroke in clever order, one stroke shared by two letters, a stroke that refuses its place, strokes of one word regrouped into another, a last stroke that closes everything.
- Hard part: in-between shapes must be beautiful; the reader has to get the word although it comes letter by letter (limit length, leave traces).
- Not `motion-ink-line` (handwriting), `motion-living-type` (one variable face), `motion-guide-lines`, `motion-neon-sign`.

### 5. `motion-plain-signs`
**One flat sign at a time does its one proper thing, and by one clean change it is the next sign.** Pictograms of a system that does not exist, with dry wit. Styles: one icon one joke, one icon many states, icons through a ring, same shape new thing.
- Look: our own family of bold pictograms on one grid (same stroke, same radius, same optical weight), very large in an empty frame, one colour on one ground at a time; short words in one sans.
- Kit: signs as parts with named states, a grid and a check for weight and size, one-step changes from sign to sign that keep as much as possible in place, a sign's small act (opens, tips, drops, refuses), signs on a plate, pairs and rows of signs that read as a sentence, a sign that is wrong by one detail, arrows that disagree, a plate that turns or slides, a start set of at least thirty signs of our own.
- Hard part: understood in half a second without its word; no clip art, no faces, no look-alike of a known icon set or a real road sign.
- Not `motion-one-shape`, `motion-shape-posters`, `motion-safety-card`, `motion-laid-out`, `motion-word-objects`.

### 6. `motion-hidden-edge`
**There is one edge nobody sees, and words live behind it.** They rise, look out, duck, are pulled down, wait below; only when they come over it can they be read. Styles: lines rise from an edge, one word per card.
- Look: pure type on a flat ground; the edge is never drawn, only known by what it cuts; one heavy face, two or three sizes, perfect base lines.
- Kit: one or more invisible edges at any height and angle, rise, peek (only the top of the letters), duck, sink, drop from above and be swallowed, letters that come over one after another, a tall word that needs two steps, something that pushes from below, an edge that moves up and takes the words with it, an edge that tilts so that things slide off, tops of words as a skyline, words recognised by their tops, a check for what can be read when.
- Hard part: masks are everywhere, here the edge must be a place with a story; half words must be a tease under a second; rhythm.
- Not `motion-echo-type`, `motion-live-frame`, `motion-word-weight`, `motion-stripes`.

### 7. `motion-water-line`
**One level rises and falls, and everything depends on it.** A flat body of liquid fills the frame or a simple vessel, words float, sink, are under it or stay dry. Style: glass that fills.
- Look: one flat liquid colour with an exact, calm surface, one or two vessels as fine outlines or none at all, large type; the part of a word under the surface changes its colour exactly at the line.
- Kit: a surface with honest behaviour (level, slow swell, slosh that dies away, tilt), volume kept when vessels differ, pour as a clean stream, drops, overflow over a rim, drain, words with buoyancy (float, tip, sink, surface again), two tone type at the line, line marks that must not be crossed, connected vessels that settle to one level, a frame that fills completely and becomes the next ground, sound made from level and flow.
- Hard part: flat design that still feels like liquid; no cartoon splash; slosh that ends; legibility at the line.
- Not `motion-word-weight`, `motion-marble-jar`, `motion-stripes`, `motion-two-halves`.

### 8. `motion-flip-book`
**A small thick book of thick paper, and the thumb lets the pages go.** Single pages turn with one word each; then many in a flick, and the picture on them moves. Styles: turning pages, folder opens.
- Look: one book straight from above or slightly from the front, blank cover in one strong colour, warm pages, one word or one plain drawing a page, real bend of the paper and one soft light; one flat ground.
- Kit: a page as data (front, back), turn with true bend and shadow in the gutter, slow turn, quick flick with accelerating and braking, drawings that move from page to page with the slight play of paper, a page that sticks, two pages turned at once, leafing back, a page half turned that hides and shows, thickness that goes from right to left, cover that opens and shuts, full page that grows into the ground, no hand drawn.
- Hard part: paper physics and layer order in every frame; text on bending pages sharp; flick without strobing (limit brightness steps).
- Not `motion-fable-book`, `motion-one-sheet`, `motion-plain-cards`, `motion-comic-page`, `motion-long-page`.

### 9. `motion-peel-off`
**Something sticks on top, a corner curls, it comes off, and the truth is under it.** Sticker on, sticker off.
- Look: flat labels, dots and strips in few strong colours with a fine soft sheen, a real curl that shows the pale back and throws a short shadow; large type; one ground.
- Kit: any outline as a sticker, peel from any corner or edge with a true cylinder curl, back side, lifted shadow, stop half way, snap back, a slow start and sudden release, pressing on with a stroke that drives out air, layers on layers, a strip pulled through the whole frame that uncovers the next ground, a torn rest that stays, a sticker that carries a word away, one stuck on crooked and put right, the whole ground as a sticker, dry sounds of glue made by rule.
- Hard part: geometry of the curl with print that bends correctly; it must look like material without texture photos; every peel must uncover a meaning.
- Not `motion-one-sheet`, `motion-plain-cards`, `motion-paper-zine`, `motion-retro-collage`.

### 10. `motion-soft-orb`
**One soft ball of coloured light is the only actor.** It breathes, listens, gets excited, sinks, calms down; short lines of text stand beside it. Styles: speaking orb, mark as ground, aura rings.
- Look: one body of light with two or three colours that turn inside it, a rich but quiet ground, true smooth gradients with fine dither, small and large crisp type.
- Kit: an orb as data (size, colours, inner flow, edge from sharp to mist, pulse, tension), moods as named states with honest transitions, pulse driven by the voice or a heart's rhythm, soft rings that leave it, division into several and joining, a ball that swells to be the whole ground and returns, light it throws on the ground and on type, something that dims it, orbit, a face is forbidden; band check and colour check on compressed copies.
- Hard part: no banding, no look of an assistant app or a wallpaper; the ball must act, so that the film works with the sound off.
- Not `motion-gradient-flow`, `motion-soft-light` (light on a wall), `motion-dot-field`, `motion-pocket-pet`, `motion-vital-signs`.

### 11. `motion-lit-edge`
**All light lives on an edge.** In a dark field a run of light travels round the outline of one plain form; the form opens, stretches and closes into the next, and words are seen by its light. Style: glowing outline.
- Look: nearly black ground with a hue, one line of light with a bright head and a long fall off, soft glow on the near ground, one or two light colours, quiet type that gets its brightness from the nearness of the light.
- Kit: any closed or open path as a light line, head, tail, speed, pause and flare as data, form to form change with equal arc length, two lights that meet, a gap where the light cannot pass, edge that lights only where something touches it, letters outlined by the light's way, type lit by distance, light that fades to an ember, a frame edge as the path, glow calculated in linear light with dither.
- Hard part: glow without kitsch, no banding, not a neon tube; black must stay deep and clean after compression.
- Not `motion-neon-sign`, `motion-soft-light`, `motion-ink-line`, `motion-dot-and-line`, `motion-one-control`.

### 12. `motion-give-and-take`
**A few circles stand in one row and share one width: when one swells, the others must shrink.** One gets all, or all get enough. Style: trading circles.
- Look: three to seven flat circles that touch exactly, edge to edge, two or three colours, a word in the one that has room, a strict line through their centres.
- Kit: a row as data with shares that always add up, exact contact in every frame, trade between two, a greedy one, a wave of shares, one that is squeezed to a point and comes back, one that leaves so that the rest grow, words fitted to the size of their circle, a row that stands upright, a row round a ring, sharing by area or by width, a row in a row, a circle that grows to be the ground, one that will not give, a note whose pitch is the size.
- Hard part: it must be seen that the sum is fixed; text that scales without trembling; not a chart.
- Not `motion-shape-posters`, `motion-plain-chart`, `motion-dot-and-line`, `motion-dot-field`.

### 13. `motion-one-bit`
**Every picture is made of hard square points in two inks, and shade is only how many there are.** When the light turns, the grain crawls over simple forms and big words. Style: dither field.
- Look: coarse square points (at least 6 px, exact on the pixel grid), two inks a picture, simple solids, slopes, balls, steps and heavy type with light and shade; crisp small type on calm fields.
- Kit: a tone image to points by several laws (ordered pattern, blue noise, error diffusion made steady in time), points that hold still while the light moves, light as data (turn, rise, go out), simple bodies with true shading, type as body or as cut out, change from picture to picture through the threshold, coarse to fine in clean steps, wipe by density, two inks that change on a beat, a steadiness check (share of points that flip a frame), export settings that keep the points clean.
- Hard part: flicker and compression: test the Drive copy; stepping at a chosen rate (for example every third frame) as a style; must not be retro computer nostalgia.
- Not `motion-dot-field` (round dots that travel), `motion-pixel-quest`, `motion-newsprint`, `motion-terminal`.

### 14. `motion-one-sky`
**One view stands still, and only the sky runs through the day.** The blend of the sky and the light on two or three plain forms tell the time and the feeling. Styles: sky clock, gradient bars.
- Look: a low horizon, a wide sky of real smooth colour, at most three plain forms (a hill line, a wall, a pole) as flat tones with one side lit, a sun or a moon as a plain disc; calm large type in the sky.
- Kit: a day as data (colours at named times from an honest sky model of our own), sun's path, length and turn of shadows, haze, first light, blue hour, night with few lights, quick days passing one after another without strobing, a day stopped and run back, weather as one soft change, type that takes its colour and contrast from the sky, rows of panes each at another hour, a sky that folds down into one band and a brand end, dither and band check.
- Hard part: no banding, beauty without kitsch, type readable at every hour, days that pass fast but calm.
- Not `motion-soft-light` (a room), `motion-gradient-flow`, `motion-weather-map`, `motion-isometric-city`.

### 15. `motion-clear-lens`
**A whole page is too small to read, and one clear lens goes over it and finds the word that counts.** Style: clear lens.
- Look: a quiet field of small, real, well set text or a plain pattern of small things; one round or long lens with an exact edge, true bending near its rim, sharp enlarged type in the middle, a small clean shadow; no handle, no detective.
- Kit: a page as outlines drawn twice (small and large) so that everything in the lens is sharp, lens as data (place, size, strength, form), true refraction profile with a flat middle, moves like a hand that searches (drift, overshoot, return, stop), lens that grows until it is the frame, two lenses, lens that shows something else than what is under it (another layer of truth), lens laid down, lens that turns the word round, text that is fine without and wrong within, a check for what is enlarged at every rest.
- Hard part: small text must be real and the large word must be read in time; the rim optical, not a filter; the search must have suspense.
- Not `motion-focus-pull`, `motion-ribbed-glass`, `motion-long-page`, `motion-glass-words`, `motion-xray-scanner`.

### 16. `motion-one-cable`
**A soft cable with a plug at its end wants to get somewhere.** It is laid, pulled tight, knotted, plugged in wrong, pulled out, and when the joint closes something runs through. Style: wire the nodes.
- Look: one or a few even round cords in strong flat colours with a plain plug and plain sockets, seen from the front or above, real slack and weight, big empty ground, large type; sockets may sit in words.
- Kit: a cord as physics baked to data (length kept, gravity or lying flat, stiffness, friction), ends that are led along a path, plug in with a click and a small give, plug that does not fit, pull out with whip, tangle and true knot with over and under, several cords through one socket, a pulse that travels inside as a swelling or a light patch, cord that writes a word or underlines it, cord that goes taut and lifts a word, neat bundle, same result in every render.
- Hard part: real slack without wobbling for ever; crossings correct; same physics on every frame order (bake it).
- Not `motion-dot-and-line`, `motion-ink-line`, `motion-metro-map`, `motion-chain-reaction`, `motion-blueprint`.

### 17. `motion-credit-roll`
**The story is told by the closing credits.** One narrow column of type moves up at an even speed; who did what, in order of appearance, is the whole drama. Styles: long column, open letter.
- Look: one centred or hinged column (role left, name right), one fine serif or sans, small caps, generous leading, one dark or light ground with a fade at top and bottom; the comedy is in the text and in breaks of the even speed.
- Kit: credits as data (role, name, groups, single cards, thanks, small print), exact even speed in whole or smoothly resampled pixels without jitter, a stop, a hurry, a roll back, one line that stays while the others go on, a name that is crossed in by a late change, columns that swap sides, a name that leaves its line, a scene after the credits, an empty place for a name, hinged and centred settings, a reading time check at the given speed.
- Hard part: smooth slow text movement at 30 frames (subpixel text as outlines), short lines that can be read while moving, really funny credits; no film look-alike, no real names of people or companies.
- Not `motion-long-page`, `motion-plain-list`, `motion-movie-trailer`, `motion-type-cast`.

### 18. `motion-line-fields`
**Two fields of even lines lie over each other, and a picture exists only where they meet.** Each alone is plain; shift one by a hair and a wave, a word, a door appears. Style: lines that loop.
- Look: bold even lines (at least 6 px with gaps at least as wide), one or two inks on one ground, full frame or one large plain form; broad calm patterns; type large and solid beside or made by a shift of the lines.
- Kit: a field as data (pitch, width, angle, bend, offset map), two fields over each other with slow slide, turn and change of pitch, words and forms shown only by an offset or a thicker stretch of the lines, lines that swell like an engraving, lines that bend round something unseen, a field that comes to rest and locks, lines combed straight, one line that leaves the field, a pattern's speed worked out from the field's speed, a moire and strobing check on full size and on phone size.
- Hard part: **aliasing and scaling**: it must be calm at 1080, at 540 and at 270 px; never fast alternating light and dark over large areas; no op art poster, a message.
- Not `motion-stripes` (few wide bands that act), `motion-dot-field`, `motion-ribbed-glass`, `motion-voice-line`, `motion-type-rings`.

## The films

Every film has its own idea, copy, palette, typeface and signature moment. The subject is always cold email that does not arrive and the setup that fixes it, but **no two films may use the same line of thought**. These are given; develop them, do not swap them. Every Hinglish track was used once or twice before by another film: choose other sentences where you can, tell it differently, and do not look at the older films. The same is true for the English tracks and the older film that first used them.

| Reel | Made by | File name | Voice track | Thought | Colour world |
|---|---|---|---|---|---|
| `306-english-what-stays` | lead | `what-stays-v1-english` | 141 (Jade) | **Always read the label.** A friendly text that praises an email, word by word covered until only the warning in it stands open. Not laid out as a food label. | pale mint paper, ink brown text, one bar colour: deep teal |
| `307-hinglish-what-stays` | B | `what-stays-v2-hinglish` | 129 (Pari) | **Sach yeh hai.** Three excuses in one long text; each is covered, and the truth was written there all the time. No news channel. | warm white, black text, bars in strong cobalt |
| `308-english-one-slot` | lead | `one-slot-v1-english` | 137 (Brian) | **You chose today.** One sentence, one choice: the same words with "today" and with what comes after it; then back, and another word goes in. No book, no game. | pale grey blue, near black, slot word in coral |
| `309-hinglish-one-slot` | B | `one-slot-v2-hinglish` | 72 (Pari) | **Sab theek hai.** "... theek hai", one thing after the other; then one word for which the sentence is not true. No clinic. | pale yellow, deep navy, slot word in tomato |
| `310-english-close-type` | lead | `close-type-v1-english` | 99 (Brian) | **Closer.** From far it looks fine; closer; closer; there, after the at sign. Only letters, no map, no planet, no screen. | cream and deep blue, one orange |
| `311-hinglish-close-type` | B | `close-type-v2-hinglish` | 139 (Yashraj) | **Yeh hai aapka shehar.** One giant word seen from above is the town: its stems are streets, its counters are squares; one street is jammed. No houses, no cars. | dusty pink ground, dark brown letters, one turquoise |
| `312-english-letter-relay` | lead | `letter-relay-v1-english` | 78 (Brian) | **The road it takes.** One stroke walks from letter to letter; at one letter it is stopped and looked at; then it gets through. No road, no gate drawn. | white, one strong green (bright, not dark), ink |
| `313-hinglish-letter-relay` | B | `letter-relay-v2-hinglish` | 128 (Guddu) | **Ek ek akshar.** The whole word in one go falls apart; one letter at a time it stands. Leave out the cricket words where the cut allows, or let them stay words only. | deep aubergine brown ground, pale peach strokes, one yellow |
| `314-english-plain-signs` | lead | `plain-signs-v1-english` | 150 (Brian) | **This way out.** Signs that should lead out of the spam folder; every sign is right and still points back in, until one detail is changed. No room, no lock puzzle. | signal yellow ground, black, white |
| `315-hinglish-plain-signs` | B | `plain-signs-v2-hinglish` | 143 (Raju) | **Yatri kripya dhyan dein.** A station announcement in pictograms of our own: too many on one platform, then small ones on time. | sky blue, white, dark navy, one orange |
| `316-english-hidden-edge` | lead | `hidden-edge-v1-english` | 108 (Brian) | **Quiet, please.** A whispered commentary; words look over the edge, watch, duck, and wait for one to come up. No sport drawn. | pale sand, near black, one fresh grass green |
| `317-hinglish-hidden-edge` | B | `hidden-edge-v2-hinglish` | 148 (Pari) | **Gir gaya.** A word is lifted over the edge, nearly, and falls back; a smaller one gets over. No claw. | hot coral ground, white, dark plum brown |
| `318-english-water-line` | lead | `water-line-v1-english` | 68 (Brian) | **Never past the line.** One vessel for everything overflows; several fill slowly, and the good one stays dry. Vessels as plain outlines, no bucket. | off white, one clear blue water, ink, one yellow |
| `319-hinglish-water-line` | B | `water-line-v2-hinglish` | 124 (Guddu) | **Roz thoda.** Everything poured in at once goes over; a little every day finds its level. Leave out the marbles; no jar drawn, the frame itself is the vessel. | pale pink ground, tomato liquid, ink blue type |
| `320-english-flip-book` | lead | `flip-book-v1-english` | 156 (Jade) | **To be continued.** A little book with a hero that is one plain envelope; the first story ends badly; leaf on. No comic panels, no speech bubbles. | tangerine cover, cream pages, black drawing, pale blue ground |
| `321-hinglish-flip-book` | B | `flip-book-v2-hinglish` | 161 (Raju) | **Do hafte baad.** A plan book: one page with everything on one day, then leaf after leaf a little. Leave out the name spoken in the first line. No dates in digits. | navy cover, white pages, warm grey ground, one red orange |
| `322-english-peel-off` | lead | `peel-off-v1-english` | 87 (Brian) | **What that shortcut cost you.** Cheerful labels; each comes off and the price is under it; then the thing is relabelled properly. No receipt. | pale apricot ground, labels in ultramarine, white, one lemon |
| `323-hinglish-peel-off` | B | `peel-off-v2-hinglish` | 76 (Yashraj) | **Iske neeche kya hai?** Claims stuck on the wall; one corner lifts; under every claim the same word. No quiz. | warm white, tomato, mint (pale), black |
| `324-english-soft-orb` | lead | `soft-orb-v1-english` | 111 (Brian) | **Boring. Perfect.** A calm pulse; it is asked for too much; it loses its rhythm; then it is boring again. No medical look, no curve on a monitor. | deep warm brown ground, orb in peach, rose and gold |
| `325-hinglish-soft-orb` | B | `soft-orb-v2-hinglish` | 79 (Raju) | **Dekho kitna khush hai.** The orb is the domain: fed a little it glows, fed everything it goes dull. No animal, no face. | pale cream ground, orb in turquoise, blue and lime |
| `326-english-lit-edge` | lead | `lit-edge-v1-english` | 81 (Brian) | **It goes quiet.** One question at night runs round every corner, all fine, until it reaches the one where it stops. No terminal, no laptop. | near black blue, light in warm white with amber |
| `327-hinglish-lit-edge` | B | `lit-edge-v2-hinglish` | 155 (Yashraj) | **Dor dheere dheere.** A line of light let out all at once tears; let out slowly it holds and climbs. No kites drawn. | near black brown, light in cyan to white, one magenta end |
| `328-english-give-and-take` | lead | `give-and-take-v1-english` | 151 (Jade) | **All in.** One circle takes the whole width and then loses it all; then several with a fair share, and the big one stands apart. No cards, no chips. | stone ground, cobalt, mustard, white |
| `329-hinglish-give-and-take` | B | `give-and-take-v2-hinglish` | 152 (Sanket) | **Jagah banao.** Something too big is forced into the row and squeezes out the rest; small ones fit. No puzzle pieces. | pale aqua ground, dark brown, coral, cream |
| `330-english-one-bit` | lead | `one-bit-v1-english` | 84 (Brian) | **Now, a correction.** A report in two inks; the light turns, and the same object shows its other side. No newspaper. | ink blue points on cream; for the correction cream on ink blue, one scene in warm orange |
| `331-hinglish-one-bit` | B | `one-bit-v2-hinglish` | 85 (Guddu) | **Phir se.** The same try again and again on the same slope, each time the same fall; then the slope is changed, not the try. No gambling machine. | dark brown points on bright turquoise and on sand |
| `332-english-one-sky` | lead | `one-sky-v1-english` | 69 (Brian) | **Run that day again.** Nine in the morning twice: the same view, two different days. No phone. | natural sky of dawn, noon and dusk; forms in warm grey |
| `333-hinglish-one-sky` | B | `one-sky-v2-hinglish` | 73 (Sanket) | **Kuch hafte baad.** Days pass over one wall, each leaves a little more light on it. No gym, no calendar. | warm dusty sky, peach to teal blue, night in ink blue |
| `334-english-clear-lens` | lead | `clear-lens-v1-english` | 92 (Brian) | **Everyone is searching the same thing.** A field of small questions; the lens reads some of them, and then finds what they share. No search bar. | pale stone paper, black text, lens with a hint of blue, one vermilion word |
| `335-hinglish-clear-lens` | B | `clear-lens-v2-hinglish` | 82 (Pari) | **Details kholo.** All the big words say OK; only the lens shows what stands small beneath. No window, no computer, no button. | pale peach, deep blue text, one strong pink word |
| `336-english-one-cable` | lead | `one-cable-v1-english` | 71 (Brian) | **That is a choice.** A dry voice leads the plug; it goes the wrong way with full confidence; recalculating. No map, no road. | light grey, one orange cord, black sockets, white |
| `337-hinglish-one-cable` | B | `one-cable-v2-hinglish` | 157 (Sanket) | **Sabki apni line.** Everything through one cord until it knots; then each its own. No factory; leave out the spoken number. | sunny yellow ground, cords in navy, white and brick |
| `338-english-credit-roll` | lead | `credit-roll-v1-english` | 162 (Brian) | **In order of appearance.** The tale told by its cast list: the letter, the five hundred brothers, the gatekeeper, and the invoice as an innocent bystander. No castle, no puppets; numbers as words. | deep bordeaux ground, warm ivory type, one pale gold |
| `339-hinglish-credit-roll` | B | `credit-roll-v2-hinglish` | 164 (Guddu) | **Pip, aur baaki sab.** Credits of a small film about Pip; the line of his brothers takes very long. Leave out every line that calls it clay. | pale blue grey ground, black type, one tomato |
| `340-english-line-fields` | lead | `line-fields-v1-english` | 125 (Brian) | **Patience, with a schedule.** Two equal fields; one hurries and breaks up into noise that says nothing, the other moves a hair a day and a word appears. Leave out the jars and marbles where the cut allows. | warm white, deep petrol blue lines, one orange field |
| `341-hinglish-line-fields` | B | `line-fields-v2-hinglish` | 74 (Guddu) | **Main hoon spam filter.** The filter speaks: two fields of lines; most things do not get through, and what fits passes without a sound. No machine, no person. | pale lime ground, dark aubergine brown lines, white |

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

Branches: lead `claude/<skill without motion->`, film B `claude/<...>-b`, for example `claude/what-stays`, `claude/what-stays-b`.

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

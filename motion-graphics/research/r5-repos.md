# Round 5: three public repos, read for new styles and structures

Three repositories, read on 2026-12-21. Clones live only in the session scratchpad. Nothing was run from them. No code or artwork is copied into the project; this file only describes ideas.

1. https://github.com/Vincentwei1021/anything2explainer
2. https://github.com/nexu-io/openmotion
3. https://github.com/yihui-dev/awesome-opus5-5-videos (called "the curated video list" below)

Frame counts below are at 30 fps unless a source says otherwise.

---

## 1. anything2explainer

**What it is.** An agent skill plus a Remotion 4 template that turns a topic into a narrated explainer: black canvas, white line art, one purple accent, ultra bold headline type, burned-in subtitles, a chapter progress bar and a top HUD pill. Output is 1280x720 landscape, 2 to 8 minutes. It ships one reference film (a 44-shot explainer about retrieval and knowledge bases), its full paper trail, and six bad/good frame pairs (`examples/contrast/`). Almost all reference docs are in Chinese.

**Licence.** PolyForm Noncommercial 1.0.0. Commercial use needs the author's permission, so we take ideas only, never code. Bundled fonts are SIL OFL 1.1.

**How it structures a video.**

- Nine stages: scaffold, research (every on-screen number needs a source URL), narration, voice and timeline, storyboard, overlays, a 30-second pilot, parallel build (one React component per shot, 5 to 7 shots per builder), render, then QC and fixes in two rounds.
- Four human checkpoints: length and language, narration sign-off, voice choice, first 30 seconds.
- A blank line in the narration is a paragraph, and a paragraph is one shot. Shots are cut by picture unit, not by sentence. Short sentences (under 3 s) become a beat inside a neighbouring shot. Minimum shot length 120 frames.
- Timing gaps: 10 frames between sentences inside a paragraph, 30 frames at a paragraph end, 45 frames before a chapter. The film runs 5 to 8% longer than raw speech on purpose; that is the "hold budget".
- Every element enters within -6 to +3 frames of the subtitle chunk that names it.
- Transitions: the outgoing shot fades to exactly zero in its last 8 frames, the next shot starts entering on its first frame. Never cut while something is still above 20% visible. Chapter boundaries must carry the previous chapter's hero object into the next chapter instead of clearing the stage.

**Style catalogue.** One fixed look, two backdrops only: a star field with bottom fog, or a dot-field wave (48 px grid, dots 2 to 2.7 px, a diagonal wave front crossing every 9.3 s). Instead of styles it has a "shot pattern table": the relation a sentence expresses, mapped to how to draw it. The useful rows:

- One subject plus its parts: subject icon left, numbered dashed slots on the right that fill one by one.
- Analogy object: one big everyday object (at least 260 px wide) plus one label.
- Hero entrance (set piece): clear stage, three light sweeps, a stage line, a ghost outline of the word, then the word glitches in. Limited to 2 per film.
- Source or year: a paper card plus a big counting year; a year never stands alone on an empty screen.
- Ordered process: input, processor box, output, arrows drawing on.
- Three-way trade-off: three columns, red crosses and one green tick.
- Funnel filter: cards fall through funnel layers, rejected ones grey out.
- Big number (set piece): number counts up in 20 frames, a unit, one comparison object, an orange question mark.
- Closing payoff (set piece): return to the opening situation, symbol rises with a halo ring under it, conclusion word glitches in.
- "Many": 2 to 3 layer parallax walls, never scattered confetti icons.

**Techniques worth taking (with their numbers).**

- Entrances: "SoftIn" is 8 frames, opacity ease-out from about 25% plus a 10 px rise. Slide-up uses remaining distance (1 - n/22)^2.5 over 22 frames, with travel capped at 120 px so it never crosses the caption band. Side slide 18 frames over 260 to 320 px. Scale-in 21 frames on cubic-bezier(0.1, 0.1, 0.35, 1). Stagger 2 frames per item. Draw-on lines 16 to 28 frames. Typewriter one character per 2 frames. Counters 14 to 26 frames.
- Glitch entrance: a 12-frame opacity template, at most once per shot, only on that shot's key word. Everything else soft-fades.
- Emphasis pulse: scale 1 to 1.11, 13 frames up, 4 hold, 13 down.
- Exits: opacity 1 - (n/N)^1.5 with N 6 to 12, last frame exactly zero. Glow dims 6 frames before the body fades.
- Camera budget, measured from the film that inspired the look: 6.6 whole-frame camera moves per minute, average 16 frames. Their weak early films had 2.2 to 2.5 per minute and no push-ins, and that was the biggest visible quality gap. Rules: at least 3 moves per chapter, at most 1 per shot, 30 to 45 frames ease-in-out, scale never above 1.33.
- Named moves: push-in 1 to 1.33 over 33 frames on bezier(0.6, 0.05, 0.4, 0.95); pull-back 37 to 42 frames on bezier(0.55, 0.05, 0.4, 1); "handoff" where the old hero shrinks to 0.6 and slides to a corner in 16 frames to make room for the new one; whole-page scroll 43 frames; parallax at 6.4 / 9.6 / 12.8 px per frame with the back layer dimmed to 0.43; whip of 1 to 3 frames, at most 2 per chapter; top and bottom vignette at alpha 0.38 to 0.42 fading in over 18 frames during a push.
- Composition: exactly one hero per shot. Hero at least 170 px tall at 720p (about 450 px on our 1920-tall frame) or headline type at least 96 px. Supporting objects 60 to 110 px, labels 22 to 30 px, nothing in between. At most 4 supporting objects and 6 labels. If the largest object is under 110 px for more than 45 frames, that is an "empty stage" defect.
- Light follows the hero: one hero glow (breathing on a 30-frame cycle, plus or minus 15%), at most one extra accent glow per frame, white flash only for events (3 to 6 frames). Supporting objects never glow.
- Continuous action and hold: every subtitle chunk's verb must have a visible action that runs to the next beat (data flowing, a dot running along an arrow, typing, cells lighting up). Nothing fully still for more than 3 s. Do not add floating or breathing just to look busy. After the last element lands, hold 30 to 45 frames before the exit, with no new elements and no camera move. A slow 1.0 to 1.05 push is the default continuous move for a shot with no other camera move.
- Narration rules (their `narration-guidance.md`): open inside a situation, not a definition; one spine, so sections cannot be shuffled; motivation before mechanism; every number converted to a felt scale or cut; analogies only when they let the viewer infer something; jargon is a label for an idea already explained; the ending returns to the opening scene.
- Review: two scripts measure every rendered frame. One measures hero size, glow area and "purple fragment" count; the other measures longest still stretch and the final hold length. A QC agent then checks each subtitle chunk start at -6, 0, +3 and +8 frames.
- A lesson worth copying: when the topic itself is geometric, build the real geometry instead of faking it with CSS.

---

## 2. openmotion

**What it is.** An open-source, agent-driven video studio. Videos are HTML compositions (HTML, CSS, JS and a timeline animation library) rendered in a headless browser and encoded to MP4. It ships a Studio editor, an MCP server, several agent skills (director, production, recreate, template-to-video, video-to-template, design, media, game) and a large template library.

**Licence.** Apache-2.0 for the application. The `template-library/` folder is an upstream Apache-2.0 example set. The game handbook is ported from an MIT upstream. Reference footage, brands, screenshots and fonts inside templates keep their original rights, so only ideas are usable.

**How it structures a video.**

- **Motion.md.** A Markdown format for one film: title and duration, then one section per segment with a time range (for example "0 to 2.2 s"), what happens, a palette line of hex values, a typography line, a list of objects, production rules, and a "content replacement" rule that names what must be kept when the content is swapped (for example "keep single digit, then family, then loop"). Each template also has `style.json`, `timeline.json` and `tracks.json`. This is a neat way to package our own SKILL.md scene recipes.
- **Director skill.** Write one sentence first: "what change will the viewer go through". Separate what the text announces from what the picture lets the viewer experience. Find one memorable "visual event" per film. For each key action, write its time shape: anticipation, fast travel, contact, follow-through, settle. Treat the main action, its secondary follow-through and the copy as one phrase, not three separate entrances. Adjacent segments must share attention, not necessarily the same object; a matched hard cut is fine.
- **Review skill.** Judge visual appeal and motion organisation separately. Results are "holds", "needs change" or "unverified", never a fake score. A ladder for diagnosing the "slideshow feel": expression first (is it only a static list?), then structure (same layout, same entrance, wait, clear, repeat), then attention (does the viewer have to re-find the subject after each cut?), then timing, and only then easing details.
- **Sound.** Decide the job of sound before choosing it. Sync sound to the perceptual moment (contact, settle, the word swapping), not to the animation start. Do not click on every word. Leave dynamic headroom for the one real accent. Silence is a valid choice.
- **Anti-cliche list** (from the catalogue's "motionmaxxing" entry): never ship slide layouts with title left and card right, colour-block wipes between sections, near-black backgrounds with a radial glow, badges and counters as filler, invented numbers, or a web-footer ending. Sample frames, fix the three biggest failures, at most two passes.
- **Game feel tiers** (game skill): small events get camera shake 0.08 to 0.18, no freeze, 0 to 4 particles; medium events 0.25 to 0.45 shake, a 45 to 70 ms freeze, 6 to 12 particles; heavy events 0.55 to 0.85 shake, 80 to 120 ms freeze, 14 to 24 particles. Volume-preserving squash for blobs: sz = 1 + A sin(wt), sx = sy = 1 / sqrt(sz).

**Catalogue.** Two catalogues.

*A. Template library:* 287 reference-film templates in `library/templates/catalog/`, most 4 to 100 s, mostly brand and product films. Structures that are new to us (IDs are the catalogue folder names):

- `motion-36220499` Countdown numeral system: 3, 2, 1 in giant numerals on purple, lime, magenta floods, then pull back into a nine-cell family.
- `motion-9515f460` Compressed countdown flow: a countdown that jumps, the claim button appears only at zero.
- `motion-b8332d8d` Domain dot transformations: the dot in a domain name is the hero; a long URL splits, the dot expands into scenes, lands on a short suffix.
- `motion-68d80741` Continuous symbol morphing: one shape keeps changing meaning through notches, holes and subdivisions around one centre, never a fade.
- `motion-d75c22e1` Multi-material numeral: different media all share the silhouette of one number; recognition comes from the fixed shape.
- `motion-d9149cb4` Creative variations: one mark cycles through line, metal, flowers, collage at a fixed position.
- `motion-dfbe2224` A growing stack of characters: each lands on the previous one, the whole stack sways after contact.
- `motion-e0faf135` OFF to ON: an uncontrollably duplicating desktop is busywork; one switch organises the noise.
- `motion-6b037a5c` A collaborative graph writes its own title: several coloured cursors trace letter curves.
- `motion-6deb74b6` A request and answer on the lock screen: timing between notifications carries the story.
- `motion-4c3e677d` Recurring task calendar: whole calendar first, then push into one task.
- `motion-bb9fab32` One task card persists while its status moves through five stages.
- `motion-c74e1725` Tasks flow neatly, then crowd; helpers take over and restore order.
- `motion-2208d0c1` Five components in one viewport: the frame and labels never move, only the inside changes.
- `motion-f1c07057` A continuous zoom from a full poster into one curve, with a fixed magnification label.
- `motion-0053d84c` Wireframe tunnel: perspective lines grow from a pinhole into a four-sided grid and fly forward.
- `motion-0dbe4710` A plaster cube cracks along its edges and its faces spread outward to reveal a letter.
- `motion-de5c331a` Particle phrase: particles assemble a sentence, then the same particles leave.
- `motion-a1c471ae` A frontier horizon: background drifts slowly while copy swaps in the same place.
- `motion-cbe77bbc` Living waveform poster: background waves breathe, headline fixed.

*B. Skill catalogue* (`studio/src/motion/skillCatalog.ts`): 101 named styles with a one-line technique each. The ones new to us:

- Clay Explainer: plasticine shapes with lumpy edges, soft highlight, simple faces, moves on twos, surface shifts between poses.
- Felt Stop Motion: wool felt with fuzzy edges and dashed cream stitching, poses stepped at 12 fps with a hand-placed wobble.
- Paper Stop Motion: cut paper with white borders and hard offset shadows, moved on twos with jitter, red marker shows the hidden mechanism.
- Paper Diorama: 4 to 6 flat paper layers rise back to front, slow push with parallax, change shown by light (dusk, windows switching on).
- Paper Map Journey: whole map, zoom to stop one, a red route draws while the camera follows the line head, pop-up landmarks.
- Storybook Myth: watercolour scenes with wobbly edges and paper grain, a hero walks a path, each line writes onto a parchment page with a red drop cap.
- Red Pen Archive: aged documents slide in like paper on a desk; one red pen circles, strikes and corrects only the claim being spoken.
- Highlighter Notes: serif lines on an off-white card, one yellow stroke sweeps behind the key phrase on the spoken word, each note holds long enough to read twice.
- Anatomy: the object is the explanation, for example a message queue as a marble run, built from many small solid parts, no boxes or arrows.
- Hairline: an isometric line figure; the part under the pointer lifts and its neighbours rise less.
- Pixel Art Explainer: drawn at 160x90 and scaled up, every move stepped at 12 fps, dialogue box, each fact earns a star.
- Light Shadow Product: warm plaster set, one side light, blind and leaf shadows drift, camera pushes 100% to 112%.
- Relight Reveal: product in near-black, two beam passes from opposite sides, then one full relight.
- Premium Halo: a comet draws a ring, the ring tilts into a floor halo, the object rises into it, glass spec chips orbit in.
- Time Freeze: action freezes at its peak with a short white flash and cool tint, the camera dollies through the still scene, a softer flash releases it.
- Push-In Type: each two or three word layer grows toward the viewer and rushes past with blur as the next emerges behind it.
- Split Slot Type: a fixed phrase with a masked column that spins, overshoots and settles on the landed word.
- Giant Flip Type: full-width caps flip top to bottom with a 70 to 100 ms stagger.
- Echo Stack Type: one word repeats in solid and outline rows that echo, collapse and burst into the next word.
- Shutter Bands: six horizontal colour bands close from alternating sides, the scene swaps underneath, bands open.
- Ring Mask Reveal: circles become bars become backgrounds; words are clipped by shapes, never faded.
- Liquid Blob: one saturated blob splits, stretches, merges and floods via a goo filter.
- Magnet Particles: a dot cloud is pulled into a line, released into an orbit, pulled into the mark.
- One Bit Dither: two inks, ordered dither on a canvas, headlines always on solid cards, diagonal checkerboard wipe.
- Sticker Peel: each scene lifts at a corner and peels along a diagonal fold with a shaded paper back to reveal the next.
- Mystery Box Reveal: plain boxes with question-mark stickers, a hopping highlight, the chosen box shakes and pops open.
- Retro Print Poster: two spot inks slightly off register that settle into register, halftone blooms.
- Storyboard To Motion: every shot enters in reading order, holds exactly on its approved frame, exits toward the side the next shot enters from, one easing family for the whole film, no blank frame between shots.

---

## 3. The curated video list

**What it is.** A list of 703 short videos that people generated by asking a code-writing assistant to animate in HTML, Canvas, SVG or three.js, each with the prompt the creator shared (`prompts/*.md`, `data/videos.json`). Categories: motion 369, 3D 117, explainer 116, interactive 101. The README is largely a sales page for a paid skill library. Many prompts are one line and say little; the long ones are gold.

**Licence.** MIT for the list. Each video and prompt belongs to its creator (linked post). Ideas only.

**How the good prompts structure a video.**

- Everything is a pure function of time: one `draw(t)` or `seek(t)`, no timers, no state carried between frames. The same t always gives the same picture.
- Render one still per beat as a contact sheet first, fix anything cramped, then render the full film.
- Motion blur by averaging 6 sub-frames per output frame at 60 fps.
- A second-by-second storyboard with locked copy, one line per time range (for example "0.00 to 3.00: SUPPOSE THE LIST ENDS. Six engraved wheels lock into a rack."), and an explicit "decisive visual event" for each line.
- A 120 BPM beat grid with "something happens on every beat".
- Short launch structures: 5 scenes (the customer's problem, what we do, how it works in 3 steps, one proof point, the name) or 9 beats (pain, reframe, name, how it works, objection, range, mechanism in numbers, offer, call to action).

**Style catalogue (the entries that teach something new).**

- `verbove-268381`, `morse-369333`: one shape, never cut; every state is the same element changing size, radius and colour while its content swaps; a cursor drives it; the last frame equals the first.
- `nft-chen-068069`: fifteen 10 to 12 second micro-styles in one prompt: coloured shadow puppets, isometric 2.5D flow, a true-scale size comparison with a pull-back, a whiteboard marker doodle, a morphing character, a three.js exploded view, a 16-bit pixel fable with 1.6 s hard cuts, a crayon picture book, a dark maths visualisation, an old parchment map with a red route and a seal, a paper-folding doubling infographic, flat shapes with no outlines, a 120 BPM beat-cut type piece, a halftone comic with one red, a horizontal timeline with the camera travelling along the axis.
- `tanabe-fragm-322001`: an ad made of about 190,000 tiles. For 25 s the viewer thinks it is a tiling time-lapse, only in the last seconds does it turn into the ad. Timeline: 0 to 3 s one dark tile, camera at floor level; 3 to 10 s tiles spiral in from one starting point; 10 to 21 s they spread fast while the camera pulls back; 21 to 24 s the whole picture, text areas still blank; 24 to 26 s letter tiles flip over left to right; 26 to 30 s top-down hold and a cursor clicks the button tile, which sinks slightly. Depth of field starts wide and ends sharp.
- `nischalsharma-587738`: a glass and gold-leaf wall mosaic whose tiles were never glued, so they lift, flip, fly and reform.
- `agioyaz-397647`, `agioyaz-986461`: vertical 1080x1920, 30 fps, about 37 s, three.js. A dark cathedral; grey cubes stamped with words like "urgent" and "deadline" fly in and block the window faster and faster (3 to 11 s); total darkness (11 to 14 s); one cube falls out and a beam of colour enters (14 to 19 s); a chain reaction of falling cubes uncovers a stained-glass window (19 to 26 s); the camera rises through the light columns.
- `gdgtify-393073`: a proof staged as a machine: engraved number wheels, a multiplication belt, division gates, an end-stop that is physically forced open. "The mechanism must demonstrate the proof rather than decorate a narrated explanation." Rolling numerals only during movement, then settle sharply.
- `perezalexa23-414045`: a 20 s story painted around an ancient Greek vase that rotates as the story moves on.
- `byaiden-vu-755862`: a stick figure lives inside a phone battery icon and fights the red drain line, black ink on cream paper.
- `rneayan-417829`: country populations dropped as marbles, 1 marble = 1 million people, every clink synced to a simulated collision.
- `victortaelin-875778`, `curieuxexplorer-408141`, `aidinzeo-708182`: continuous zooms (room to quarks, fingertip to atoms, an endless fractal).
- `wangyinrec-532344`: Renaissance naturalist manuscript look, with the music bar line as the cut grid.
- `dotey-927166`: an epic chronology where the music is the clock (tempo speeds up with each era), two alternating looks (white line drawing on rice paper, gold on black), a red seal stamped with a drum hit at each chapter boundary.
- `sammmaing-702076`: building-block instructions animated step by step.
- `cryptowluha-060792`: a house grows from a pencil sketch in four stages: first lines, massing, detail, finished.
- `itsolelehmann-762215`: four seasons pass outside a train window while the cosy carriage stays still.
- `emollick-019567`, `nakazakifam-831964`: every few seconds the explanation switches to a radically different visual style.
- entry in a post on X: a two-host commentary format ("5 useful features") with cuts timed to a slow voice.
- `hahazwei-425483`: fuse-bead pixel art (each pixel a bead with a hole) ironed into a white-bordered sticker, on grid paper, karaoke captions.
- `woojinrad-455731`, `0xcodez-474136`: coloured pencil and crayon picture-book looks, wobbly outlines, paper tooth.
- `wikiwayne-080350`, `wikiwayne-486055`: a looping claymation desk scene (mug with steam, plant with five leaves, paper plane circling), 96 frames, animated on twos.

---

## Candidate new styles and structures (41)

None of these repeat our 33. Where one sits near an existing style, the note says how it differs. "20 s" means 600 frames.

| # | Name | Look (one sentence) | Structure of the 20 s (one sentence) | Source | Difficulty |
|---|---|---|---|---|---|
| 1 | One Shape | A single warm-white rounded rectangle on a pale ground with one accent colour, morphing like a premium UI demo. | The same shape never cuts: compose button (0 s), domain pill, warm-up progress bar, daily send counter capped at a safe limit, inbox tab, green check, back to the button so the last frame equals the first, one state per 120 BPM beat with a cursor driving it. | Curated list `verbove-268381`, `morse-369333`; openmotion `motion-68d80741` | medium |
| 2 | Powers of Ten | Clean flat illustration with a fixed magnification readout in the corner. | One continuous zoom out: a single email, the inbox, the sending domain, its IP neighbourhood, the whole provider network, then snap back into the inbox in the last 3 s. | Curated list `victortaelin-875778`, `curieuxexplorer-408141`; openmotion `motion-f1c07057` | medium |
| 3 | Shell Game | Felt card table under one warm lamp, three paper cups, a ball labelled "reputation". | A game: the ball goes under the one-domain cup (0 to 4 s), cups shuffle fast (4 to 10 s), the viewer guesses, the cup lifts on a burnt ball, then replay with three separate domains where losing one cup still leaves two good balls. | Openmotion Mystery Box Reveal skill; game feel tiers | medium |
| 4 | Tower Stack | Chunky toy blocks on a white floor, soft shadows, slight sway physics. | A balance game: each day's send batch drops onto a tower; slow growth stays steady, then a greedy 5,000-email block lands, the tower sways and topples (heavy hit tier), rebuild as three short towers. | Openmotion `motion-dfbe2224`; game list "animal-tower-stack" | medium |
| 5 | Instruction Manual | Flat assembly-booklet drawing: line art, grey parts, big step numbers, a parts bin per page. | Six numbered pages flip: buy separate domains, set records, connect inboxes, warm up 14 days, cap daily sends, done; each page shows the part count and a tiny "x2" style callout. | Curated list `sammmaing-702076`; openmotion Step By Step Tutorial skill | medium |
| 6 | Red Pen Edit | One cold email draft on cream paper, typewriter text, a red pen that acts only on the spoken claim. | One page for 20 s: the pen circles "send 2,000 today", strikes it, writes "50 per inbox"; circles the main domain and writes "use a separate one"; the cleaned email stamps "INBOX" at 17 s. | Openmotion Red Pen Archive and Highlighter Notes skills | easy |
| 7 | Proof Machine | Porcelain background, graphite and industrial green machinery, one warning orange part, tabular numerals. | A mechanism proves one claim in locked lines: engraved wheels hold one domain, a belt multiplies volume, an orange overload unit enters as the decisive event, division gates show spam rate per domain, the end-stop is forced open by three new domain cards. | Curated list `gdgtify-393073`; openmotion Anatomy skill | medium |
| 8 | Marble Jar | Glossy glass jars on a shelf, coloured marbles, every clink audible. | Counting with physics: each marble is 10 emails; one jar overflows and cracks red at 8 s, then the same marbles pour into five jars that each fill to a safe line by 18 s. | Curated list `rneayan-417829`; openmotion Anatomy (marble run) | medium |
| 9 | Lock Screen Day | A phone lock screen with a big clock and stacking notifications, soft wallpaper. | A time-lapse of one sending day: the clock runs 9:00 to 18:00 in 15 s while notifications pile up (replies, then bounces, then "marked as spam", then "domain blocked"), then a second day on Mail Infra with only replies. | Openmotion `motion-6deb74b6`; differs from chat story because time, not dialogue, drives it | easy |
| 10 | Window Seasons | A fixed cosy desk by a window, warm interior, the world outside changes. | The camera never moves; outside the window 30 days pass in 16 s (seasons or weather) while a small warm-up meter on the desk fills day by day, then the window opens onto a bright "inbox" sky. | Curated list `itsolelehmann-762215` | medium |
| 11 | Calendar Flip | A clean month calendar in perspective on a tabletop, cells light up like a habit tracker. | Days 1 to 30 light up one per beat with rising send counts, then the calendar plane flips upright and each day becomes a bar, showing the gentle warm-up ramp against a red spike line. | Openmotion director `motion-craft.md` (calendar plane that flips and grows into bars); `motion-4c3e677d` | medium |
| 12 | Countdown Numerals | Giant custom numerals filling the frame, each on its own colour flood, black and white contrast. | Five beats count 5 to 1, each digit carrying one fact ("5 domains", "4 days to warm", and so on), then pull back into a grid of all five digits and land on the end card. | Openmotion `motion-36220499`, `motion-9515f460`, Sale Countdown skill | easy |
| 13 | Type Tunnel | Warm paper, heavy black type, one orange accent, depth haze. | One continuous forward dolly: each two or three word layer grows toward the lens and rushes past with blur while the next emerges behind it, ending still on the logo. | Openmotion Push-In Type skill, `motion-0053d84c` | easy |
| 14 | Time Freeze | A stylised scene mid-action with a cool tint and a stopped timecode. | The email flies toward a spam trap (0 to 4 s), freezes at the peak with a white flash, the camera dollies through the frozen layers while labels explain each layer (4 to 16 s), a softer flash releases it into the inbox instead. | Openmotion Time Freeze skill | medium |
| 15 | The Dot | Rounded sans type and flat colour, the "." of a domain name as the hero. | Follow the dot: "mailinfra.com" splits, the dot drops out and expands into scenes (a burnt domain, a warm-up sun, a sending meter), then shrinks back into five short domain names. | Openmotion `motion-b8332d8d` | medium |
| 16 | Cell Split | One saturated blob on a pale background, goo filter, soft highlight. | Shape is the story: one fat blob (one domain) swells with sends and pops; rewind; it splits like a cell into five small blobs that each pulse gently, then they merge into the logo. | Openmotion Liquid Blob and Liquid Logo skills, `motion-68d80741` | easy |
| 17 | Long Scroll | A tall illustrated infographic ribbon, like a vertical poster, with snap stops. | The camera scrolls down one 6,000 px ribbon with eased stops at five panels (43-frame page moves), so the whole reel is one scroll from problem at the top to fix at the bottom. | Anything2explainer page scroll (43 frames, power 2.5); openmotion Whiteboard Doodle long board pan | easy |
| 18 | Style Roulette | Each beat in a different one of our existing looks, tied by one recurring object. | Five beats, five styles (marker board, glass, pixel, terminal, clay), one envelope object passing through all of them; a self-aware "every way you say it, the rule is the same" closer. | Curated list `emollick-019567`, `nakazakifam-831964` | medium (reuses our skills) |
| 19 | Two Hosts | Two simple round mascot heads in the bottom corners, a big topic board above, list numbering. | A spoken list in dialogue: host A asks, host B answers, five numbered tips each pop onto the board, small reactions (sweat drop, sparkle) on every answer. | Curated list entry in a post on X | easy |
| 20 | Bead Karaoke | Fuse-bead pixel art on grid paper, each pixel a bead with a hole, white sticker border. | Karaoke: the voice-over words run as a bottom lyric line with a bouncing ball, and each line builds one bead picture (burning domain, thermometer, five mailboxes). | Curated list `hahazwei-425483`; openmotion Caption Styling skill | medium |
| 21 | Wireframe to Final | Grey boxes, outlined text and guide lines that get skinned into the finished brand look. | Five beats each shown first as a wireframe, then a wipe skins it to the final design, with a split view in the last 3 s (final left, wireframe right) to show the build. | Curated list `archiveexplorer-560622`; openmotion Wireframe Style skill | medium |
| 22 | Sketch to Build | Pencil lines on paper that become a solid lit 3D model. | The sending setup grows in four stages (first lines, massing, detail, finished), each about 4 s, ending on a small lit building with five mailboxes. | Curated list `cryptowluha-060792` | hard |
| 23 | Mosaic Reveal | Thousands of glazed tiles with real thickness and bevels, hard top-left sun. | Misdirection: tiles spiral in from one point as if building a picture, the camera pulls back, then letter tiles flip over left to right to reveal the message and the logo in the last 4 s. | Curated list `tanabe-fragm-322001`, `nischalsharma-587738` | hard (3D) or medium (2D) |
| 24 | Stained Glass | A dark stone interior, one tall window, coloured light beams on the floor. | Grey blocks stamped "spam", "bounce", "blocked" fly in and darken the window (0 to 8 s), one falls out and a beam of colour enters (9 s), a chain reaction uncovers a stained-glass inbox (12 to 18 s). | Curated list `agioyaz-397647`, `agioyaz-986461` (already vertical 1080x1920) | hard |
| 25 | Turning Vase | A black-figure Greek vase on a dark plinth, terracotta and black, a serif caption. | The vase turns a quarter for each act: the eager sender, the overloaded domain, the fall into spam, the hero with many domains; the camera stays still. | Curated list `perezalexa23-414045` | medium |
| 26 | Shadow Puppets | Jointed coloured leather puppets behind a backlit paper screen, warm glow. | A three-act puppet play: the sender puppet floods the gatekeeper with letters, the gatekeeper slams the gate, then the sender returns with several small messengers who are let through. | Curated list `nft-chen-068069` (first micro-style) | medium |
| 27 | Field Guide | Renaissance naturalist manuscript: sepia ink, specimen plates, Latin-style labels, pinned cards. | Three specimens are pinned and labelled in turn (the "burnt domain", the "cold IP", the "warmed inbox"), each with a measured drawing and a field note, then the plate is stamped. | Curated list `wangyinrec-532344` | medium |
| 28 | Fable Book | Watercolour night scenes with wobbly edges and paper grain, a parchment page with a red drop cap. | A fable in four lines: the hasty hare blasts letters and is turned away, the patient tortoise warms up slowly and arrives; each line writes onto the parchment as the scene plays; a moral card closes. | Openmotion Storybook Myth skill; curated list `astrothewizard-618782` | medium |
| 29 | Crayon Story | A child's crayon drawing with grainy strokes, wobbly outlines and paper tooth. | "Explain it like I'm five": one simple character, three ideas, each drawn in by crayon strokes and labelled in handwriting, with a scribbled-out wrong way before each right way. | Curated list `woojinrad-455731`, `0xcodez-474136` | medium |
| 30 | Icon Stickman | Black monoline ink on cream paper, a stick figure living inside a UI icon. | A loop: the stickman lives inside a domain-health meter and fights a red "spam rate" line that keeps rising; he fails alone, then four friends appear in four more meters and the line drops. | Curated list `byaiden-vu-755862` | easy |
| 31 | Ink Scroll | Ink line drawing on rice paper alternating with gold on black, a red seal. | A hanging scroll unrolls downward in three chapters; each chapter ends with a red seal stamped on a drum hit, and one big brush keyword per chapter. | Curated list `dotey-927166`, `pradeepxkapoor-641956` | medium |
| 32 | Felt Workshop | Wool felt shapes with fuzzy edges and dashed cream stitching, dusty rose, teal and mustard. | Stop-motion at 12 fps: felt envelopes hop into a felt mailbox, yarn lines grow to show the path, one cosy payoff shape (a stitched heart inbox) holds at the end. | Openmotion Felt Stop Motion skill | medium |
| 33 | Pop-up Book | Layered cut paper that rises from a book spread, soft shadows, light that changes. | Four page turns; on each spread 4 to 6 paper layers rise back to front and the light changes (dusk for the burnt domain, sunrise for warm-up). | Openmotion Paper Diorama and Paper Map Journey skills; differs from paper zine by real depth and page turns | medium |
| 34 | Material Numeral | One huge "50" (safe sends per inbox per day) holding its silhouette. | The numeral never moves while its material changes on each beat (clay, glass, paper, neon, metal, ice), each material carrying one fact, then it settles in brand colours. | Openmotion `motion-d75c22e1`, `motion-d9149cb4` | medium |
| 35 | Plinth Relight | A warm plaster set or near-black stage, one object on a plinth, slow light and shadow. | A premium reveal: a sculpted inbox object sits in darkness, two light passes from opposite sides reveal its parts with short lines between passes, one full relight, then glass spec chips orbit in. | Openmotion Light Shadow Product, Relight Reveal, Premium Halo skills | medium |
| 36 | Magnet Dots | Charcoal dots on warm paper, one teal accent. | A dot cloud (all your emails) is pulled into one bold line, held, released into an orbit, then pulled into five small clusters and finally the logo. | Openmotion Magnet Particles skill, `motion-de5c331a` | medium |
| 37 | Many Cursors | A light dotted canvas with several coloured cursors and black node lines. | Five coloured cursors (five inboxes) trace the letters of the headline together, each leaving node points, then the finished word collapses into one node that becomes the logo. | Openmotion `motion-6b037a5c` | easy |
| 38 | Sticker Peel | Die-cut stickers with white borders and hard shadows on flat pastel. | Each scene peels away at a corner along a diagonal fold to reveal the next, five peels in 20 s, small stickers pop on after each peel. | Openmotion Sticker Peel and Sticker Bounce skills | medium |
| 39 | Shutter Bands | Full-width rows of huge condensed caps in three flat colours, marquee rows drifting both ways. | Every scene change is six colour bands closing from alternating sides and opening on the next statement, five statements, then a still logo. | Openmotion Shutter Bands and Echo Stack Type skills | easy |
| 40 | One-Bit Dither | Two inks only (navy and paper), ordered dither texture, headlines on solid cards. | Patterns resolve from sparse dots into a burning domain, a thermometer and five mailboxes; chapters change with a diagonal checkerboard wipe. | Openmotion One Bit Dither skill | medium |
| 41 | Riso Print | Two spot inks that overprint, halftone dots, off-register ghosts that settle. | Each headline stamps in with a ghost in the other ink that slides into register; the halftone blooms outward per beat; a stamp lands at the end. Near our paper zine in feel, so use only if we want a print look with stronger register motion. | Openmotion Retro Print Poster skill | easy |

**Suggested short list for the 25**, weighted toward a clear storytelling device or premium polish: 1 One Shape, 2 Powers of Ten, 3 Shell Game, 4 Tower Stack, 5 Instruction Manual, 6 Red Pen Edit, 7 Proof Machine, 8 Marble Jar, 9 Lock Screen Day, 10 Window Seasons, 11 Calendar Flip, 12 Countdown Numerals, 13 Type Tunnel, 14 Time Freeze, 15 The Dot, 16 Cell Split, 19 Two Hosts, 23 Mosaic Reveal, 24 Stained Glass, 25 Turning Vase, 26 Shadow Puppets, 28 Fable Book, 30 Icon Stickman, 34 Material Numeral, 35 Plinth Relight.

---

## Making clay read as clay in code

What the sources say:

- Openmotion Clay Explainer skill: rounded plasticine shapes with **lumpy edges**, a **soft highlight**, simple faces; **everything moves on twos**; **the clay surface shifts between poses**; each step plays as a small repeating action.
- Openmotion Felt and Paper Stop Motion skills: poses stepped at **12 fps**, a **tiny hand-placed wobble** or jitter on each held pose, hard contact shadows for paper.
- Curated list `wikiwayne-080350` and `wikiwayne-486055`: a looping desk scene of **96 frames animated on twos**. The poster shows matte clay with visible grain, slightly uneven rims on the mug, leaves that are flattened sausages, and a soft pastel light. Nothing is glossy.
- Openmotion Surreal 3D Poster: a one-tone world, soft top-left light, each form drifting on its **own** timing so nothing moves in lockstep.
- Openmotion game skill: volume-preserving squash, sz = 1 + A sin(wt), sx = sy = 1 / sqrt(sz).

How to apply it in three.js inside Remotion (this matches our own diagnosis of the clay diorama: it read as smooth plastic, had no tool marks, no stepping, no boil):

1. **Step time.** Drive every animated value from `floor(frame / 2) * 2` (on twos, 15 poses per second). Keep the camera either locked or also on twos; a smooth camera over stepped objects looks like 3D, not stop-motion.
2. **Boil.** Re-seed a small vertex noise displacement every 2 frames (amplitude about 0.5 to 1% of object size), so the surface shifts slightly between poses even when the object holds still. Use a few seeds in rotation so it does not look random-flickery.
3. **Hand placement jitter.** On each new pose add a tiny random offset and rotation (well under a pixel to about 1 px on screen, under half a degree), seeded per object per pose.
4. **Imperfect geometry.** No perfect bevels or lathe profiles. Jitter radii along lathe profiles, make bottoms flat where objects sit, let rims wobble, build characters from separate rolled pieces with visible seams.
5. **Surface.** Matte material, roughness about 0.6 to 0.85, no clearcoat, no strong specular. Add a fingerprint and tool-mark normal map (thumb smudges, flat spatula strokes) and a faint colour variation per piece. A soft wrap or sheen term reads as the slight translucency of plasticine.
6. **Light and lens.** One warm key light, soft fill, soft contact shadows or ambient occlusion where pieces touch, shallow depth of field so the set feels small. A very slight exposure flicker (about plus or minus 2%) between poses sells real lights.
7. **Squash and stretch** with the volume-preserving formula on landings and launches, stepped like everything else.
8. **Composition.** Fill the vertical frame with the set (no empty sky), keep one framing or move between framings with a visible stepped camera move instead of cuts between unrelated views.

---

## Rules worth folding into our skills

- One sentence per reel before building: "what change will the viewer go through". (openmotion director)
- One hero per shot; on our 1080x1920 frame that means a hero roughly 450 px tall or more, headline type large; supporting 160 to 290 px; labels never below phone-readable size. (anything2explainer, scaled from 720p)
- Last element lands, then hold 30 to 45 frames before any exit; nothing fully still for more than 90 frames; no fake floating. (anything2explainer)
- Camera: at least one real camera move every 5 to 10 seconds, 30 to 45 frames, scale at most 1.33. (anything2explainer)
- Exits fade to exactly zero before the cut, glow first. (anything2explainer)
- Every reel has one decisive visual event, named in the storyboard. (curated list, openmotion)
- Contact sheet of one frame per beat before the full render. (curated list)
- Sync sound to contact and settle moments, keep the biggest accent for one moment. (openmotion)
- Never ship: slide-style title left and card right, colour-block wipes between sections, near-black with a radial glow, filler badges or counters, invented numbers, a web-footer ending. (openmotion)

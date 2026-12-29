---
name: motion-dot-and-line
description: Make a quiet, witty film (1080x1920, 30 fps, 18 to 28 s, or one scene of 5 to 10 s) in Remotion in which one small sentence stands in a wide empty field and a few dots, circles and thin lines act out what it says, in one unbroken chain without cuts. The line that is a horizon becomes a ring, a wall, a road, a letter. Use for "dots and lines", "minimal shapes", "abstract explainer", "one line", "orbit", a relation, a change, a wait, a rule or an idea that needs no object, with a voice or with designed sound only.
---

# motion-dot-and-line

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their word times, notes, sheets and code are. The other skills named in this text live in `motion-graphics/skills/` of this repository and are not needed.

> `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` hold. `motion-build` holds except where this file differs: here empty space is wanted, nothing has texture or shadow, and the film has no hard cut.

Examples, each with `STORYBOARD.md` and `sheet.jpg` in its `reels` folder and its code in `score.ts`: `reel243` the thing between (voice), `reel244` no answer (designed sound), `reel245` the filter speaks (Hinglish voice). Starter: `studio/src/v4/starter-dot-and-line/score.ts`, most parts once in one chain; learn the format there, do not imitate its scenes. Kit: `studio/src/v4/kits/dot-and-line/` (`core.ts` holds the pure parts, `rod.ts` the stiff line and throws, also pure, `index.tsx` draws; a score imports from the first two only).

## When to use, and when not

- Yes: something between two parties, a before and after, waiting, trust, rhythm, few or many, inside or outside, a rule. Anything you would explain to a friend with a pen and two coins.
- No: features, figures, an interface, a place, a joke that needs a face.
- Large words that act: `motion-gradient-flow` or `motion-word-objects`. One glossy object: `motion-one-shape`. Flat coloured posters: a poster skill. Routes with stations: `motion-metro-map`.
- Test: a still from the middle shows one short sentence, at most a handful of dots and one or two lines, and a lot of nothing.

## The look, as rules

1. **One sentence, one event.** While a sentence stands, one thing happens to the shapes, and it is what the sentence says.
2. **The shapes are the big thing.** The sentence is 64 to 76 px (never under 52), weight 500, the same size and the same place in the whole film, above the shapes or below them. Large are only the name at the end and at most two words that are an event ("Spam.", "Re:").
3. **Two grounds, tinted, never pure white or black.** The ink of one is the ground of the other. The dark one appears as a wall, a flood or a road, for a reason.
4. **One accent, on one dot, with one meaning.** Say it in a sentence: "coral is the email". When another dot turns coral, it has received the email.
5. **Everything keeps its identity.** A dot that is "you" stays "you". Tell two parties apart by form (full dot, empty ring), not by colour.
6. **The last shape of a scene is the first of the next.** No cuts, no fades of shapes. A shape leaves by falling out, being swallowed or becoming something.
7. **Cause and effect.** Every change has a visible cause: a knock, a touch, a weight. If a dot grows "because the voice says so", find the cause.
8. **Never a diagram.** No arrows, labels, boxes, dashes, no line from many to many. More than three lines at rest is a diagram.
9. **One change of scale** in the film at least: closer, a very small dot, or a shape that fills a third of the frame.
10. **Less than expected.** The email is not crossed out, it drops. Approval is a wall that gets thinner.

## Numbers

| Thing | Value |
|---|---|
| Sentence | one left edge at x 84, first baseline y 500, two lines, three only if the lines are short; or below the shapes, first baseline near y 1190; or centred on 540 in the whole film, never both |
| Axis of the shapes | y 900 to 980; a road or floor 58 px lower |
| Air | 40 px between a word and any shape; a word inside a shape has the same air left and right |
| Lines | 8 px, fine 6, strong 14; the same at every zoom (so where something lies on a line while the camera is close, half the weight counts divided by the zoom, `ride(path, t, r, 8 / s)`; the same for a thick line that plays an object) |
| Dots | party 50 to 64 radius, message 24 to 30, crowd 14 to 22, resting never under 9; made small on purpose 13 to 16 |
| Rings | 230 to 320 radius when a ring is the picture, weight 8 |
| Arrival of a dot | `land`, 12 frames; small move `soft` 14; journey `hand` or `pen` 20 to 36, across a changing landscape with the camera up to 70; gravity `fall` 12 to 18 |
| Hop | 26 to 46 px high, 6 up and 6 down |
| Line | drawn in 14 to 26 frames, curl 15 to 30, taken back in 14 |
| Knock | dent 30 to 46 px, still after 26 frames |
| Camera | at most 3 moves, 26 to 30 frames, zoom 0.8 to 1.6; plan the radius for the zoomed frame: r 84 at 1.6 is a third of the width |
| Words | 1 frame before they are spoken; without a voice 3 to 4 frames apart; leave 3 frames before the next sentence |
| Rest | from its first word a silent sentence stays 10 frames plus 6 per word; one that comes word by word stays at least 8 after its last word, better 15; 15 to 25 frames without a word before the turn, the shapes may stand |
| End | name complete 5 to 8 s before the end if a voice reads the offer, the last text in place at least 75 frames (`rest_from`: the frame at which the last new words are there; what moves later does not count) |
| Ground changes | at least 45 frames apart, at most 4 in a film |
| One scene of 5 to 10 s | two or three sentences, two devices, one ground change or none, the last words in place for a third of the length; no name needed: the last picture is the end, with one small meant movement in its last 20 frames, or the check calls it frozen |

## From a line of copy to a picture

1. Write the film as six to nine spoken lines with a turn. Read only the screen words: complete, human, no digits.
2. Name the parties. You are a dot. Who or what else is there? Give each a form and write it down. Three kinds of thing are enough.
3. For each line ask **who does what to whom**, and draw that with coins and a thread. Take the verb, not the noun: "filter" is not a sieve, it is something that stands between.
4. Cover the sentence. Would a stranger say roughly the right thing? If they say "two circles", add a cause or an effect, not a shape.
5. Chain it: write the end shape of each line and the start shape of the next side by side. They must be the same thing.
6. Bring the first line of the film back at the end as something else.

| Line | Bad | Good |
|---|---|---|
| "a filter" | a funnel icon; a dotted line with a cross | the ring between two dots springs open, stands up and grows into a wall |
| "it checks who sent it" | a magnifying glass; a scan bar | a fine line reaches over the email, straight to the sender, who gets very small |
| "we look after the road" | an arrow from A to B | the wall itself tips over and is the road |
| "nobody answered" | three grey dots with question marks | one dot, one line that runs off the frame, and two seconds in which nothing comes back |
| "a few each day" | a bar chart | one dot steps off the edge, a rest, then the next |
| "everyone at once" | a hundred particles | seven dots try to pass one gap in the same frame and none does |
| "trust takes time" | a progress ring | a thread takes one dot, sags, holds; then a second |

## Devices

Use a device once per film. Marked ones are taken by an example film: use the part, find another meaning.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Line sags to a bowl and closes to a ring (243) | container, a place that receives | 32 | `wire`, `arc`, `how: "curl"` |
| Ring springs open to an upright line (243) | something stands between | 15 | `curl` from `circle(.., 0)`, swap the start point with `len: 0` before |
| Line grows to a wall or band (243) | obstacle, rule, border | 10 | flood `half` with `rim`, `hug`, `thick` |
| Wall tips over and is the ground (243) | obstacle becomes the way | 14 and one small rebound | a path from an angle, flood `hug` |
| Dot knocks, the wall gives a little | refused, tried | 26 | `knock`, `ease: "fall"` in, `soft` back |
| Dot rolls or rides on a line | journey, progress | 24 to 40 | `along`, `ride`, `steps` |
| Line becomes a hill, a step, a valley | effort, a hurdle | 24 | `spline`, `morph` |
| Line answers a landing | contact, a reply, weight | 24 | `pluck` the whole line, `ripple` runs outwards, `knock` one place |
| Thread or shelf gives under weights and comes back | trust, load, stock, patience | 16 | one: `sag`, `land`; several that come and go: `shelf`, `press` |
| One splits into a few | share, spread, team | 18 and 3 apart | `split`, `row`, `ringOf` |
| Many go into one | collect, decide, focus | 12 and 2 apart | `gather`, `skins` |
| One circles another, slows and stops | attention, waiting, routine | period 60 to 90 | `orbit` with `stop`, `end` |
| Weight on a thread swings to rest | hesitation, calm | period 44 | `swing`, `between` |
| Dot falls out of the frame | dismissed, over | 17 to 20 | key to y 2010, `ease: "fall"`, then `r: 0` |
| Full dot empties to a ring, a ring fills | nobody home; received | 18 | `ring: 0` and `ring: 8` |
| A ring is drawn round a dot (243) | proof, protection, belonging | 20 | `circle` following the dot, `draw` |
| Fine line reaches over, touches, goes back (243) | check, question | 18 to 22, back 14 | `fromD`, `draw` with a later `[.., 0, 0]` |
| Dot hops from place to place | step by step, days | 12 a hop, rest 4 | `hop` and its `hits` |
| Dot floods the frame | everything changes, inside it | 18 | flood `open`, `from` |
| Frame closes into one dot | what is left, focus | 20 | flood `close`, `into` |
| Small dot buds off a large one (244) | sent, said | 10 | `skins`, `neck` |
| A loop in the line | detour, second thoughts | 24 | `loop`, `along` |
| A dot becomes a full stop or the point of an i (243) | it works, it is complete | 17 to 20 | `letterOf`, `hop`, `bare`, `toWorld` |
| Sentence is pushed, bumped out, found again (244) | the words are a thing too | 6 to 10 a push | `move` on `say` |
| Dot goes flat, is a dash, comes back (244) | no, minus, pause | 10 | hide the dot, round `wire` from half a pixel to its length while `w` falls from the diameter |
| Line lies across, dots collect, it tips (245) | judgement, balance lost | 16, 11 degrees are enough | `seesaw`, `steps` |
| Line bows, leans, turns to something (245) | greeting, attention; it is a line and stays one | 12 down, 8 rest, 14 up | `rod`, `bows`, `aim` |
| Line runs along under the words like a finger (245) | reading, attention | the voice | `rod` lying, `x` by `steps` on the word frames |
| Dot is thrown to a place | delivery | 14 to 18 | `toss` and its `hit` |
| Dot stands on tiptoe, ducks before it sends (244) | hope, effort; no face needed | 34; 11 | `tiptoe`, `crouch` |
| Camera goes up and finds what was sent (244) | the reveal, the reason | 34 | `camera`, everything that left is still there |
| Two dots are the colon of a word (244) | reply, introduction | 18 | `colonOf`, `hide` |
| Line grows thick until it is the ground (245) | calm takes over | 18 | flood `swell`, `line` |

Taken by the client's references, never use: polygons turning round a sentence, dust bursting out of a large word, a hill of dots tipping over, a world map, a dot grid that parts, a row of swinging balls, a line that closes a filled circle and then a filled square, a dot hopping out the letters of a name, numbered points joined to letters, a disc with a satellite and a pulse.

## Six ways to build the film

1. **The thing between** (243): two parties, an obstacle, the same obstacle as the way.
2. **The unanswered dot** (244): one actor, repetition, silence, one small arrival.
3. **The line that talks** (245): one line is the narrator; dots come to it and are let through or not.
4. **One day, then the next**: the same short movement five times, each time a little more; the last one lands.
5. **Closer**: a dot is a ring is a room; each zoom answers the question before.
6. **Both sides**: a horizon; what happens above comes back below, turned round.

## Other subjects, worked out

- **A bakery, "We bake a few good loaves. When they are gone, they are gone. Come early tomorrow."** (made in ten seconds as a test) Full dots are loaves, empty rings are people, the line is the shelf and gives under every weight. The rings come, each lands round a loaf and leaves with it, the shelf straightens. One ring comes too late, hops along the empty shelf, finds nothing and waits. The ground wipes to night and back; the accent loaf rolls in under the ring that waited.
- **A piano teacher for grown-ups, "You may play slowly. And wrong. The tune will come to you."** (test) The accent is you, the line is the tune, every hollow in it is a note. You drop into one, rest, hop to the next, and it goes flat behind you. Then you land beside the hollow, a semitone off, and lie there. Silence. The hollow comes over and takes you in, and the line grows into the ground you lie in.
- **A bank, "No is also an answer. We say it within a day."** A dot knocks at a wall. In other places: silence, the wall grows. Here the wall leans over at once, touches the dot, and a second, lower way opens. Dry end: the dot is through before the sentence is.

## Film format

`score.ts` exports `score = film({...})`; no React in it. Start from the starter. The parts you need most:

```ts
const you = dot({ x: 142, y: 962, r: 0 }, [
  { at: 20, len: 12, r: 58, ease: "land" },          // a key names only what changes and starts from where the dot is
  { at: 60, len: 24, ease: "hand", x: 700, arc: 80 },
  { at: 90, on: along(road, steps(0, [[90, 40, 1, "hand"]]), 58) },   // stay with something that moves
]);
const road = wire(line([-120, 1020], [1200, 1020]), [{ at: 40, len: 26, how: "curl", to: circle(540, 962, 236) }], { w: 8, draw: [[0, 20, 0, 1]] });
say("Between you\nand them,", { at: [174, 185, 190, 195], out: 262, x: 84, y: 500, align: "l" });      // one frame per word
floods: [{ at: 200, to: "dark", from: "you", len: 18, back: 222 }];    // "you" becomes the ground and grows again at `back`; without `back` it is gone. Or how: "close" | "wipe" | "half"
```

| Call | Gives |
|---|---|
| `steps(start, [[frame, length, value, "hand"], ...])` | a number that moves from value to value |
| `along(wire, t, r)`, `ride(path, t, r)`, `onPath(path, t)` | place on a line `{ x, y }`, t from 0 to 1; with r the dot lies on top. `atX(path, x)` gives t, `touching(r1, r2)` the distance of two dots that touch on a floor |
| `hop([p, q, ...], { at, len, h, rest })`, `drop({ at, from, y, len, bounce, n })` | flight and fall; `h` may be a list and a place a function of the frame; `.hits` are the contact frames |
| `orbit({ x, y, r, period, phase, at, stop, end })`, `swing({ x, y, length, angle, at })` | angles in degrees, 0 right, -90 up |
| `shelf({ from: -240, to: 1320, y: 980, loads: [{ x: 540, w: press(20, 90) }] })` | from, to are x; `x` may be a function of the frame; `.path(f)` for a wire, `.on(f, x, r)` for a dot |
| `split("kid", places, { at, from, r, then })`, `gather(i, { at, into })` | many dots `kid0`, `kid1` ...; the keys that send them home |
| `between(a, b, gap)`, `sag(p, q, depth)`, `pluck(path, f, at, amp, where)`, `ripple(..)`, `knock(..)` | lines that hold, hang, hum, answer like water, give at one place; `where` is t from 0 to 1, `atX(path, x)` finds it |
| `rod({ x, y, a, len, bow })`, `seesaw({ x, y, tilt })`, `toss({ at, len, from, to })` | from `kits/dot-and-line/rod` |
| `floods: [{ at, to, how: "wipe", angle, len }]` | 0 runs to the right, 90 down, 180 to the left |
| a path | `[x, y][]`, any number of points, or made by `line arc circle spline wave loop polyline join fromD`; `to` of a wire key and the first argument of `wire` may also be a function of the frame. Wire keys and dot keys also take `w`, `o`, `accent` (1 is the accent colour) and `tone` (1 is the ground) |
| `letterOf(say, type, index).tip`, `lockup({ at, end })` | the dot in an i or a full stop; the last scene |

- A `say` leaves with 7 frames of fade before `out`; `exit: 0` and `out` at the end of the film for what stays.
- A dot in a ring that flies with it: `bound: { loaf: "ring" }`, or it stretches more than the ring. `flex: 0` keeps a fast dot round.
- With a voice: `const w = cues(words)` from `words.json`; `w(3)` are the word frames of line 3. Hang every event on a word, not on a number, and keep them in one object `F`. A new cut of the voice then moves the film by itself.
- Dots and lines are in world coordinates, sentences stand on the frame (`world: true` takes them along). `camera` returns the world point in the middle and the zoom; to keep a point P in place while zooming by s: `x: P.x + (540 - P.x) / s`, the same for y with 960.
- A line that becomes a wall, a road or the ground below: `{ at: 239, how: "half", to: "dark", rim: "road", hug: [239, 620], thick: steps(0, [[239, 10, 252, "land"]]), edge: (f) => ({ x: 540, y: 1020, a: 0 }), until: 620, then: "light" }`. The new ground lies on the right hand of the line's direction (`a` in degrees: 0 below, -90 to the right of an upright line). `edge` counts only outside `hug`. Without `thick` it reaches to the end of the frame; `parallel: true` lets the far side follow a bent line.
- `draw: [[from frame, to frame, tail, head], ...]`: `tail` and `head` are the two ends of the visible part, 0 to 1 along the line, reached at `to frame`. `[0, 20, 0, 1]` draws it, `[90, 110, 1, 1]` rubs it out from the start, `[90, 110, 0, 0]` pulls it back in.
- `draw` alone means the line is not there before its first entry. One that is there from the start and leaves later: `[[-1, 0, 0, 1], [90, 110, 1, 1]]`.
- A line that has to reach the frame edges runs at least 200 px past them, also when it turns.
- `ring` is a weight on the frame, 0 is a full disc.
- `ease: "land"` overshoots by 5 percent; for sizes and places, never for lines that must meet.
- Drawing of your own: `<Play score={score} under={(f, c) => ...} over={...} frame={...} />`; `under` and `over` in world coordinates, `frame` on the frame; `c` has `ink`, `ground`, `accent` and the zoom `s`, already inverted inside a flood.
- Typefaces in the kit: `figtree`, `outfit`, `onest`, weights 300 to 800, all with round dots. Another: `tools/type_outlines.py`, then `addFace("name", json)` from `kits/gradient-flow/type`. Check that its full stop is round. Use ’ and not '.

## Sound

- One small dry sound on the frame of each contact, taken from the same variables as the picture (`F.hit`, `fall.hits`). One key.
- A dot has a note of its own in the whole film; the accent is the highest. A refused knock is a `pluck` a semitone off the calm chord, a received one is `glass` on the root.
- A line that is drawn sounds only while it is drawn (`draw`, `to`), 6 dB under the contacts. Things that fall out go down in pitch and end in a very quiet `tick` or nothing.
- The bed is two or three sine notes, 15 to 20 dB under the voice; it changes chord when the ground changes and stops for the dry joke. Without a voice write a motif of three or four notes for the main movement and bring it back at the end, complete.

## Steps and commands

1. Copy, parties with their forms, picture per line, chain. Voice cut (`tools/voice_lines.py`, take word starts from the waveform) or a pulse.
2. Score, test, sheet, again. This loop takes a few seconds; do it twenty times.
3. Three stills at full size as posters. Then sound, draft, critic with fresh eyes, fix, final.

```bash
cd A1/motion-dot-and-line        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome)      # only where no browser can be downloaded
.venv/bin/python tools/new_reel.py --from dot-and-line --id 300-english-my-film --comp MyFilm
bun tools/dot_film.ts studio/src/v4/reel300/score.ts reels/300-english-my-film/film.json          # test; --scene for a scene of 5 to 10 s
(cd studio && JOBS=4 SCALE=0.3 node stills.mjs src/v4/reel300/entry.ts MyFilm /tmp/s $(seq -s, 0 15 700))
# much faster with a small public folder: mkdir -p /tmp/pub && cp -r studio/public/fonts /tmp/pub, then PUBLIC=/tmp/pub in front of node
montage /tmp/s/*.jpg -tile 12x -geometry 160x+4+4 -background '#888' /tmp/sheet.png
.venv/bin/python tools/flow_check.py reels/300-english-my-film/film.json [out/v4/film.mp4] [--scene]
.venv/bin/python tools/flow_sound.py reels/300-english-my-film/film.json --out out/v4/300-english-my-film_mix.wav [--voice studio/public/vo/300-english-my-film/vo.wav]
FLAT=1 tools/flow_render.sh src/v4/reel300/entry.ts MyFilm <frames> 300-english-my-film my-film-v1 [draft]     # the final needs the mix
.venv/bin/python tools/flashes.py out/v4/300-english-my-film_draft.mp4        # must list none
.venv/bin/python tools/qa.py --shots shots.json --out /tmp/qa out/v4/300-english-my-film_draft.mp4       # shots.json: [{"id": "a", "from": 0, "to": 65, "what": "ring"}, ...]; only pops and judder count here; its unsafe frames are lines that run off the frame on purpose
```

Order: score, `flow_sound.py`, then the draft; with a mix it is also written as `<id>_draft-sound.mp4`. Without a voice put the screen words into `script.json`. Names of sounds: head of `tools/flow_sound.py`.

`dot_film.ts` walks through every frame: jumps, shape on sentence, sentence on sentence, sizes, digits, two accents, dots that cut into each other, too many lines, empty frames, sounds without movement. FAULT must go, or be allowed with a reason: `allow: [[230, 234, "the ring springs open"]]`. A NOTE is a question. `flow_check.py` lists strong brightness changes for information; only its FAULT lines count.

Honest times on 4 cores without a graphics card: test under a second, sheet of 50 stills 20 to 45 s, draft 30 to 60 s, final with both copies 1 to 2 minutes. A film takes one to three hours, nearly all of it looking.

## Traps

- **An even row at an even speed strobes**: it moves by half its own spacing in a frame. Let the front ones go first and pull the row apart; give small dots in a row `flex: 0.45` or they look like beans.
- **Dots first, letters second.** Points and full stops are in place before the word comes in round them; the other way round dots fall across letters. Dots in the bowls of b and o are eyes: a dot in a word needs a job the alphabet knows.
- A gesture has one meaning and one direction in the whole film.
- **A barrier that slides away needs somebody behind it**, and that is a new sign to explain. Let the barrier become the somebody, or the way.
- The reveal in the middle is where critics lost all three films. Show the product as one touch with one visible answer, and give it a third of the time you planned.
- **Ring with a few dots at the bottom looks like a face or a bowling ball** when there are three. Take four or one. Two dots and a slanted line read as a percent sign: pass quickly or keep one dot away.
- **A soft bulge that reaches out of a wall** looks like a body, not like a check. Let a fine line reach.
- A colour that blends from ink to accent goes through brown. Let the accent dot grow over the other one, then hand over with `len: 0`.
- A line that lies on the edge of a ground shows as a double line. Name it as `rim` of the flood; with `hug` the edge follows every swing.
- An arc that ends in a wall shows a light tip inside it. End it 7 px before the wall, and tie its foot to the wall if the wall moves.
- Two paths of the same circle with different start points bend open at different places. Choose the start point opposite to the side that should lead.
- "Almost aligned" is worse than not aligned: left edge of the words, of the dot and of the name are one number.
- The first text and the first movement cross in the first half second. Start the movement before frame 0 (`at: -14`).
- An event that starts on the word is late. Start so that the **contact** falls on the word.
- The picture stands still while a voice reads the address. Give one dot a small, meant impatience, not an endless wobble.
- `qa.py` reports a pop when a large area changes with a curve that starts fast (`soft`, `glide`). Use `hand` for walls and floods.

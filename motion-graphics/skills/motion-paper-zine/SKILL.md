---
name: motion-paper-zine
description: Make voiced cut-paper zine reels (1080x1920, 30 fps) in Remotion with no footage. One tall zine spread lies on a cutting mat and the camera travels down it in stepped moves, one section per sentence: ransom-note headlines that span the width, torn paper with a white core, two shadows per piece, tape, stickers, halftone envelopes, paper flames and two-ink misregistration that settles, all animated on twos. Ends with a pull-back that shows the finished zine. Use for problem then fix explainers, myth busting and step lists, in Hinglish or English.
---

# motion-paper-zine

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The zine is the story: every sentence gets its own section of one long spread, and the viewer reads it top to bottom as the camera steps down the page. Nothing cuts to another background; the torn edge of the last section is always visible at the top of the next. New ideas need new sections and new pieces; the spread, paper, ransom type, tape, stickers and stepped camera stay.

Starter: none. Start a reel from the example reel with `python3 tools/new_reel.py --from 61 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/61-hinglish-zine-spread/` (code in `studio/src/v4/reel61`, composition `ZineSpread`), voiced with the voice-over of reel 07.

## Design system

| Token | Value | Use |
|---|---|---|
| Section papers | `Z.news` `#E4DED0`, `Z.black` `#1E1D22`, `Z.sky` `#A9C8EC`, `Z.peach` `#F6BE9A`, `Z.mint` `#9FD9B6`, `Z.yellow` `#F5CF3D`, `Z.tomato` `#E0483A` | one big torn sheet per section, each a different paper |
| Card | `Z.white` `#FBF8F0`, `Z.cream` `#F3EBDA` | tickets, tags, inbox cards, the white core of every torn edge |
| Ink | `Z.ink` `#17161B` with `Z.riso` `#F0507A` as the second ink | all printed text; light text uses `Z.yellow` as the second ink |
| Accent | `Z.tomato` for the mistake (marker X, flames, SPAM), `Z.green` `#2E9B63` for the fix (SET and check stickers) | one meaning each |
| Desk | `Z.mat` `#2F5446` cutting mat with a white grid | only seen in the final pull-back |

- Type: ransom letters mix Poppins Black, Playfair Display Black (`DISPLAY`), Lora Bold Italic and JetBrains Mono ExtraBold (`MONO`), each on its own torn chip; `Ransom` fits a line to 920 px, so a headline always spans the width (120 to 280 px). Tickets and tags use Poppins 800 to 900 at 64 to 122 px; strips 70 px with a Lora italic accent.
- Motion: everything moves on twos (`onTwos`). A piece slaps in over four poses (scale 1.10, 1.03, 0.99, 1.00 with a small rotation) while its soft shadow shrinks from lifted to resting. Every piece boils on its own seed (1 to 2 px, under half a degree), grain swaps every pose, and the misregistered second ink starts about 7 px off and settles to 1 px over eight frames, then keeps breathing.
- Camera: `zineCam` moves on twos over 16 frames between stops, with a small hand-placed tilt (half a degree) at each stop and a faint jitter.

## Layout

The spread is 1220 px wide (it overhangs the frame by 70 px each side so jitter and tilt never show the desk) and is split into sections of `SEC` = 1640 px; section `i` has its centre at `mid(i)`, and `y(i, dy)` places a piece `dy` px below the top of section `i`. At camera scale 1 on `mid(i)`, the safe band `y` 250 to 1650 on screen is `dy` 110 to 1510; the 140 px of the sections above and below that stay in view are the layered paper that fills the edges. Put the headline ransom at `dy` 180 to 300, the hero pieces between 450 and 1150, and a second ransom or a row of small pieces at 1150 to 1300. A section that starts empty gets a closer camera stop (scale 1.1 to 1.2) on the first piece, or a `Sunburst` behind it, until the rest arrives. Tape strips cover every join between sections.

## Components (`studio/src/v4/kits/zine.tsx`)

| Component | Props | For |
|---|---|---|
| `Spread` | `f`, `sheets` (`{y0, y1, color, seed, kind, rot, pattern}`) | the torn section sheets, top to bottom |
| `DeskMat` | | cutting mat under the spread |
| `zineCam`, `inView` | `f`, `stops` (`{at, y, x, s, r}`), `len` | stepped camera transform; skip sections outside the view |
| `Piece` | `f`, `at`, `out`, `x`, `y` (centre), `w`, `h`, `color`, `rot`, `seed`, `rough`, `edges`, `core`, `kind`, `lift`, children | any torn paper piece with white core, two shadows, slap-in, boil and grain swap; `out` lifts it off |
| `Ransom` | `f`, `at`, `text`, `x`, `y`, `size`, `seed`, `palette`, `maxWidth`, `stagger` | ransom-note headline, letters land one pose apart |
| `Strip` | `f`, `at`, `x`, `y`, `w`, `text`, `accent`, `size`, `color` | a torn strip with a typed line and an italic accent |
| `Ink` | `f`, `at`, `seed`, `color`, `second` | two-ink misregistered text inside any piece |
| `Tape`, `Sticker`, `LogoSticker` | `x`, `y`, `rot`, `seed`, `at`; `Sticker` takes `size`, `color`, `shape` (`round`, `star`, `burst`) and children | joins, ticks, stars, the Mail Infra label |
| `Envelope` | `f`, `at`, `x`, `y`, `w`, `rot`, `seed`, `color`, `lift` | halftone envelope cutout |
| `Flames` | `f`, `at`, `x`, `y` (base), `w`, `h`, `seed` | three-layer cut-paper flames that swap shape on twos |
| `Marker` | `f`, `at`, `d`, `len`, `color`, `width` | red marker stroke drawn in three poses |
| `Sunburst` | `f`, `at`, `x`, `y`, `size`, `colors`, `seed`, `spin` | flat paper rays behind a hero |
| `Halftone`, `PrintBars`, `Grid`, `Dots` | | printed textures for sheets and pieces |
| `Photocopy` | `f` | toner speckle and vignette over the whole frame |

## Scene grammar

| Section | Job | Pieces | Timing |
|---|---|---|---|
| Hook | the question | width-spanning ransom on frame 0, the domain ticket, envelopes piling onto it | ransom letters from frame 0, one pose apart |
| Mistake | name it | marker X over the pile, a small and a huge ransom word | camera settles a step lower on the first mistake word |
| Damage | what it costs | camera steps to a dark sheet, the ticket chars from below while paper flames fill the frame, envelopes fall into a SPAM panel | flames on the burn word, panel on "spam" |
| Fix sections | one per fix | logo sticker on a sunburst, ransom, then tags, inbox cards or tickets with green stickers | each piece on its word, stickers on the confirming word |
| Final | the promise | two ransom lines per phrase over a fan of envelopes | one line per word |
| Payoff | the zine is done | the camera pulls back to scale 0.6 with a tilt, showing the finished spread on the mat, then the Mail Infra sticker slaps on | about 8 frames after the last word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` with a headline in the reel's language | `END_AT = t(<url word>) - 6` |

## Writing a script for this style

- 35 to 50 words, one idea per sentence, problem first, then the fix, then `mailinfra.co`; each sentence becomes one section.
- Ransom lines at most 10 characters (EK DOMAIN, SAFE LIMIT); longer ideas go on a `Strip` (at most 24 characters).
- Name things the paper can show: a domain ticket, envelopes, inboxes, DNS tickets, a gauge.
- No numbers, prices or stats on any piece.

## Variations

- A recipe zine: each section is a step, the payoff shows the finished page.
- A myth zine: myth sections on black paper are torn off (`out`) to show the fact on the sheet beneath.
- A two-column spread for longer lists, the camera zig-zagging.
- A night print: black sheets with yellow and pink ink only.
- Topics that fit: setup checklists, "what went wrong" stories, before and after.

## Sound

`07-rustle` at the start, `07-slap` or `13-slap` when ransom and stickers land, `06-flip` for each envelope, `07-scribble` with the marker, `07-stamp` for the mistake word, `07-sheet` on every camera step, `07-fire` with the flames, `09-thud` for SPAM, `06-stamp` for tickets, `11-pop` for stickers, `05-send` for paced envelopes, `14-whoosh` on the pull-back, `05-sting` on the end card.

## Checks

- Every frame: paper from edge to edge, no section showing a large empty sheet for more than half a second.
- Ransom lines never wider than 920 px, so a 1.08 camera stop still keeps them inside `x` 60 to 1020.
- Text on pieces at least 56 px; the second ink never makes light text unreadable on dark chips.
- Each camera stop keeps its content inside `y` 250 to 1650 on screen.
- Stills on every stop and every camera move, and one on the pull-back.

## Pitfalls

- Pieces render in source order: a `Strip` written before `Flames` is hidden by them, so put text pieces after the effects they sit on.
- `Ink` blends with multiply for dark ink; light ink must stay in the `LIGHT` set or it vanishes on dark chips.
- Two camera stops closer than 16 frames never finish their move.
- A burn or overlay that covers the domain name in under a second hides the very thing the voice names; keep it readable for at least 40 frames.

---
name: motion-museum-exhibit
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a guided walk through a quiet modern museum, drawn in code with no footage. A dark old wing with spotlit glass cases, museum labels on plinths and a velvet rope holds the problem as exhibits; a doorway leads into a bright modern wing where the fix stands on white plinths, the precious thing sits under a glass dome, the payoff is unveiled from a velvet drape, a donor wall names the product, and the call to action is lit on the gift shop sign. The voice is a calm museum guide and the captions are an audio guide. Use for "a tour of what went wrong", history of a mistake, before and after told as old and new rooms, in English or Hinglish.
---

# motion-museum-exhibit

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

Everyone knows how a museum works in one glance: a spotlight means "look here", a label tells you what it is, glass means precious, a rope means do not touch. The guide's deadpan tone turns a mistake into an exhibit ("This first piece is called The Blast"), which is funny without a single joke drawn. The old wing is the problem kept behind glass as history; the modern wing is the fix, displayed as the way things are done now. The problem and the fix are the same kind of object (an envelope on display) in two rooms, so the change reads with the sound off.

The device is the argument `device` of this skill: any story that can be walked as rooms of exhibits. What varies per story is the exhibit objects, the label text and the room order. The gallery walls, cases, plinths, labels, rope, spot beams, dome, drape, donor wall and gift shop stay.

## Start a new reel

1. Copy `studio/src/v4/reel147/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PLAQUE`, `FOLDER`, `RARE`, `MODERN`, `DOMAINS`, `WARM`, `MAIN`, `FINAL`, `BRAND`, `SHOP`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. `GUIDE` holds the audio guide caption lines; leave out the lines a label or sign already shows large.
3. Edit the exhibit components in `index.tsx` (`BlastCase`, `BlastPlinth`, `InvoiceCase`, `InvoicePlinth`, `DomainPlinth`, `MainVitrine`, `FinalPiece`, `DonorWall`, `GiftShop`), the world positions at the top, and the camera keys in `camera()`; then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/147-english-museum-exhibit/` (composition `MuseumPiece`, code in `studio/src/v4/reel147`).

## Design system

| Token | Value | Use |
|---|---|---|
| Old wing | `MX.wall` `#2A2420` warm charcoal with fine vertical texture, stone floor `MX.stone` | the problem rooms, `DarkWall`, `Floor tone="stone"` |
| Modern wing | `MX.white` `#F2EFE9` gallery white, pale oak floor `MX.oak`, a black ceiling track with spot heads | the fix rooms, `WhiteWall`, `Floor tone="oak"`, `Track` |
| Light | warm `MX.light` `255,233,196` beams from the top left and soft pools on the wall | `Beam`, `Pool`; a spotlight turning on is the beat's accent |
| Labels | `MX.card` cream card, ink type, a warm read highlight and brass bar on the row being spoken | `Plaque`, `PlaqueRow` |
| Brass and velvet | `MX.brass` posts, frames, seals; `MX.velvet` rope, cushion, drape | the museum furniture |
| Danger | `MX.spam` `#D2382A` | the SPAM folder, stamps, the "main domain" tag |
| Fix | `MX.safe` `#1F8A55` | tags, status pills, the reply card stripe |
| Donor wall | `MX.slate` panel with a brass inset border and the white logo | the product, `StatusRow` |
| Gift shop | walnut wall, a warm lightbox sign, totes and mugs | the call to action |

- Type: wall lettering Geist 700 at 150 to 170 px world with an Instrument Serif italic first line; label titles Geist 720 at 70 to 88 px world, rows Geist 680 at 40 px, label sub lines Instrument Serif italic at 46 px; the sign Geist 760 at 228 px, the url at 116 px, the offer in Instrument Serif italic 76 px. Audio guide captions Geist 640 at 60 px on a dark pill with a brass headphone glyph. Two families per frame: Geist and Instrument Serif.
- No digits: no years, dates or catalogue numbers on labels; use words ("A rare find", "On loan from the inbox"). Warm-up is a ledger of day names with envelope pips.
- Motion: camera moves 40 to 46 frames `EASE.inOut` between exhibits, then a slow linear zoom drift; spotlights turn on over 8 frames, never flicker; label rows highlight over 14 frames as spoken; stamps and tags land on `snap`; the dome falls on `EASE.in` with a small bounce and a 12 frame shake; the drape lifts over 18 frames; the sign letters glow on as spoken.

## Layout

World coordinates (1 unit is 1 px at zoom 1; the screen centre shows `cam.x`, `cam.y`):

- Old wing `x` -900 to 2320: wall lettering at (86, 388); the first case at `x` 30 to 1050, `y` 660 to 1300 on a plinth to 1770 with its label at (150, 1340); the second case at `x` 1200 to 1980; the velvet rope posts at `x` -80 and 1160, base `y` 2010.
- Doorway `x` 2300 to 2460, a full height jamb that hides the floor change.
- Modern wing from `x` 2440: wall lettering at (2880, 296); three plinths 340 wide at `x` 2870, 3240, 3610 (`y` 980 to 2050) with acrylic hoods above, the domain split at its ending on two lines (`trywillowrig` over `.com`) so it fits at 54 px, and a low rope in front that fills the floor in the ledger view; the dome at `x` 4650; the final plinth at 5950; the donor wall at 7250; the gift shop at 8550.
- Camera stops: hook (540, 1010) zoom 1.08; label (540, 1530) 1.32; folder (540, 1290) 1.4, with the wall lettering dimmed so no cropped title shows; second case (1590, 1000) 1.38, reached by a hard cut on the beat; plinths (3410, 1000) 0.97 so all three stand whole with a margin, ledgers `y` 1500; dome (4650, 940) 1.32; final (5950, 960) 1.18; donor (7250, 980) 1.14; shop (8550, 930) 1.12, low enough that the sign clears the corner wordmark. At each stop the hero object is wider than the frame or nearly so.
- Captions sit at screen `y` 1226, and move to 946 in the folder view so they sit in the gap between case and label. Plinth labels that fall below `y` 1300 are supporting detail; the readable state (case contents, the domain names, the seal, the reply, the sign) stays inside 270 to 1300.

## Components (`studio/src/v4/kits/museum-exhibit-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `shakeAt`, `abs` | `cam` (`{x, y, zoom}`), `shake`, `bg`; keys `{at, dur, ease, cam}` | the camera walking the galleries |
| `DarkWall`, `WhiteWall`, `Floor`, `Track` | `x0`, `x1`, `y0`, `y1`; `tone`; `heads` | the rooms |
| `Beam`, `Pool`, `Shade` | `sx`, `sy`, `tx`, `ty`, `tw`, `on`, `strength`; `x`, `y`, `rx`, `ry`, `on`, `blend`; `a` | spot cones, light pools, unlit areas |
| `WallLettering` | `small`, `big`, `color`, `bigSize`, `smallSize` | room titles |
| `GlassCase`, `Plinth` | `w`, `h`, `back`, `lit`, `cap`; `w`, `h`, `tone` | vitrines with glass glare and a dimmer, plinths with a cast shadow |
| `Plaque`, `PlaqueRow`, `Tag` | `w`, `h`, `tone`; `label`, `value`, `read`, `accent`; `text`, `color`, `p` | museum labels, rows lit as they are read, solid tags |
| `Envelope`, `Thread`, `SpamFolder` | `w`, `seed`, `crushed`, `paper`, `mark`, `glow`; `x`, `y0`, `y1`; `w`, `h`, `stuffed` | clean or crushed envelopes, hanging threads, the stuffed folder |
| `Invoice`, `Stamp` | `w`, `stamp`, `to`, `rot`; `text`, `p` | pinned papers and the rubber stamp |
| `VelvetRope`, `HangSign` | `posts`, `top`, `base`, `sag`, `drop`; `text`, `swing`, `p` | rope with brass posts, the hanging "do not touch" sign |
| `Cloche`, `Cushion`, `BrassSeal` | `w`, `h`; `d`, `top`, `main` | the precious object under glass |
| `ReplyFrame` | `name`, `initials`, `org`, `subject`, `body`, `p` | the payoff in a gilt frame, the body printing left to right |
| `BrandLogo`, `StatusRow` | `width`, `variant`; `label`, `state`, `p` | the donor wall panel |
| `Tote`, `Mug` | `w`, `color` | gift shop shelves |
| `GuideCaptions` | `f`, `lines`, `y` | the audio guide caption pill |

## Scene grammar

| Scene | Job | Museum | Timing |
|---|---|---|---|
| Welcome | the hook | the dark room, its title on the wall, the first case already showing the problem (crushed envelopes frozen mid blast above a SPAM folder), the rope in front | frame 0 |
| The Blast | the name | the case spotlight clunks on | on the exhibit's name |
| Label | the cause | push into the label; each row lights as spoken, a red tag names the main domain | one row per phrase |
| Detail | the result | the light narrows to the SPAM folder | on "spam folder" |
| Rare find | the decisive event | hard cut to a second case; its spotlight comes on; each invoice takes a SPAM stamp | on "rare find", one stamp per beat |
| Modern wing | the turn | a long pan through the doorway into the white room and its title | on "next room" |
| Plinths | the fix | each sending domain plinth lights | one per word |
| Ledger | the pace | tilt to the plinth fronts; day rows light a few envelopes each | across the warm-up line |
| Under glass | the safety | a dome drops over the main domain seal with a thud, a green tag lands | on "behind glass" |
| Final piece | the proof | the drape lifts off the framed reply; the do not touch sign swings in | on "a reply" and "no touching" |
| Donor wall | the product | logo and three status rows | on the brand name |
| Gift shop | the call to action | the sign lights Start free and the url, then prints the offer word for word; hold | on "start free" |

## Writing a script for this style

- 80 to 100 words in a calm guide's voice: "Welcome to...", "This first piece is called...", "Note the...", "Beside it...", "This next room...", "And our final piece.", "Please, no touching."
- Give the first exhibit a title in two words or fewer so the label can carry it.
- Label rows are short (two or three words) and spoken as written so the caption can hide on them.
- The reply on the frame is short and new each time; never reuse a reply from another reel.

## Variations

- A natural history hall: the problem as a fossil in a case, the fix as a living plant under a dome.
- An art gallery opening: framed paintings with critics' labels, the reply as the sold sticker.
- A science museum: an interactive exhibit with a big button that fails, then works in the modern wing.
- Hinglish: labels in short Latin-script Hinglish, the guide in the same register.
- Topics that fit: post-mortems, "how we used to do it", old tools against new, a history of a bad habit.

## Sound

`r6-room-1` under everything; `15-clunk` every time a spotlight turns on; `r6-whoosh` rotated for camera walks and `14-whoosh` for the doorway; `r6-tap` as label rows light; `12-click` for the narrow spot and each plinth light; `06-stamp` for each stamp with `r6-spam-1` on the last; `15-whir-short` then `r6-thud-1` and `11-lock1` for the dome; `r6-riser-1` into `07-rustle` for the drape and `10-chime` for the reply; `r6-pop` and `r6-check` for tags, the sign and status rows; `r6-marker-short` for the url underline.

## Checks

- Every frame is filled by a case, plinth, label, dome, frame, donor wall or sign that is wider than the frame or nearly so; walls, floor and the rope fill the rest. No small case in an empty room.
- The bottom third always carries the plinth, the rope, a bench or the shop shelves, never bare floor.
- Each scene opens with its exhibit already in frame; a spotlight turning on changes the light, not what exists.
- No digits anywhere: labels, ledgers and the shop use words.
- Lights fade on over several frames; nothing flashes or strobes.

## Pitfalls

- The corner `Wordmark` crosses from the colour logo on white walls to the white logo on the walnut shop wall.
- `Beam` uses `mix-blend-mode: screen`; on the white wing it vanishes, so use `Pool` with `blend="normal"` there.
- `GlassCase` clips its contents; anything that must stick out of the glass (tags, stamps on the frame) goes outside it.
- The world is drawn in one tree, so later siblings cover earlier ones: the old wing and doorway are drawn last so the jamb hides the floor step.
- Labels on plinths sit low; at zoom near 1 their lower rows fall below screen `y` 1300. Keep the spoken fact in the case or on the first label row, or push the camera in.
- Hanging envelopes sway a few degrees only; more reads as wind in a sealed case.

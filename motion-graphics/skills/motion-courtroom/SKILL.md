---
name: motion-courtroom
description: Make voiced courtroom drama reels (1080x1920, 30 fps) in Remotion with a lit 3D courtroom built in code. A wood-panelled room in hard window light, the judge's bench seen from below with a brass nameplate and a backlit judge drawn in a court sketch artist's style, a gavel and sound block, exhibit boards on an easel, the defendant's dock, verdict sheets that take a slammed stamp, and a court record that types the call to action. Use for "on trial" stories: a charge, the evidence, a verdict, an appeal with new evidence and an acquittal, in English or Hinglish.
---

# motion-courtroom

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, a script length or sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win.

The trial is the argument. The thing that failed stands in the dock, each cause is an exhibit, the verdict is the problem landing, the appeal brings the fix as new evidence, and the acquittal is the payoff. Everyone understands a courtroom in the first second: a gavel, a bench, a stamp. The device is `courtroom` (pass a different set dressing in the arguments, for example a tribunal or a school disciplinary hearing, and keep the bench, exhibits, dock, verdict and record).

## Start a new reel

1. Copy `studio/src/v4/reel131/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and rebuild every beat from `w(index)`; snap cuts with `beat()`.
3. Rewrite the board, sheet and card art in `art.ts` for the new story; keep their sizes (`BOARD`, `VERDICT`, `NOTICE`, `RECORDSHEET`) so the cameras still frame them.
4. Regenerate `reels/<id>/cues.json` and `shots.json` from `sound.ts` (`buildCues`, `buildShots`) with a small `bun` script.

Example reel: `reels/131-english-courtroom/` (composition `TheVerdict`, code in `studio/src/v4/reel131`, kit `studio/src/v4/kits/courtroom-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Walnut | `walnut()`, `darkWalnut()`, `floorWood()` canvas grain with normal maps | bench, dock, panelling, easel, tables, floor |
| Window light | warm key `CT.key` `#FFE0B0` through `windowGobo()` (one large window, a soft cross of mullions) | every shot; one key from the top left, shadows down and right |
| Window | `Window`, emissive panes behind the bench | backlights the judge in the hook |
| Paper | `CT.paper` `#F4EDDD`, `CT.foam` board stock, paper normal map | exhibits, sheets, record |
| Brass | `CT.brass` `#D4A24C`, metal with environment reflections | nameplates, dock rail, gavel bands |
| Problem | `CT.red` `#C8141A` solid stamps and red marker | Spam, Guilty, circles and brackets |
| Fix | `CT.green` `#0D8045` solid stamps, green marker, domain cards | Not guilty, Inbox, Under the limit |
| Tag | `CT.tag` `#F2C230` evidence tags | Exhibit A to D, the defendant's tag |
| Brand | `CT.brand` `#1F55D6`, the logo drawn into paper | the defence brief, the URL on the record |

- Type: Geist for everything printed and stamped (headers 104 to 150, body 50 to 76 in texture pixels, shown at about 0.8 to 1.1 on screen), Instrument Serif only for court titles (nameplate, Verdict, Notice of Appeal, Court record), Kalam for marker notes and the signature. Captions are Geist on a dark pill with a thin brass edge (`CourtCaptions`). Never three families in one frame.
- Figures are drawn in a court sketch artist's style (`sketchArt`): pastel fill, cross-hatching, chalk rim light, a loose charcoal line that boils every few frames. No faces: the judge is a backlit silhouette, other people are hands and sleeves.

## Layout

Each set lives at its own `x` in one world so cuts are free: bench at `0`, dock at `60`, easel at `-60`, tables at `120`, gallery pew at `180`, bench top at `240`. Units are 100 texture pixels.

- Upright boards: `frameOn(cx, cy, s, { mid })` puts world point `cy` at screen `mid` with `s` screen pixels per unit. Exhibit boards are 11 by 10.4 at `s` 82 to 86 (900 px wide, y 300 to 1160).
- Flat paper on a table: `tableCam(cx, cz, s, { tilt, mid })` looks down at `tilt` radians from vertical. Sheets are about 9.4 wide at `s` 94 to 104.
- Captions sit at y 1196; keep every readable thing between y 280 and 1170 and above the pill. The bottom 35 percent is floor, bench panels or table: honest texture, nothing to read.

## Components (`studio/src/v4/kits/courtroom-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `CourtStage` | `f`, `cam`, `light`, `ambient`, children | the three.js canvas: camera rig, window key light with shadows, fill, reflections, dust motes |
| `Wall`, `Floor`, `Window` | position, size, `glow` | panelled walnut wall with raised panels, plank floor, a glowing window |
| `Bench` | `at`, `label`, `w`, `h` | the judge's bench with panels, ledge and brass `Nameplate` |
| `Chair`, `Figure`, `judgeArt(pose, v)` | `pose` up or down, `v` boil variant | the judge's chair and the sketched judge with the gavel |
| `Gavel`, `SoundBlock`, `gavelAngle` | `angle`; `f`, `hits` | a real gavel; `gavelAngle` gives the raise, slam and bounce for each hit frame |
| `Easel`, `Board`, `exhibitTag` | `front`, `back`, `flip`, children, `backChildren` | an exhibit board that can flip to its back on a hinge |
| `Dock`, `Envelope` | `gate` 0 to 1, `label`; `front` | the defendant's box with a swinging brass rail; the paper defendant |
| `Table`, `Pew` | `at`, size | the counsel table and the public gallery |
| `Sheet`, `Ink`, `Slam` | `tex`, size, `p` reveal, `at` hit frame | paper with a slight curl; ink that writes left to right; a stamp that slams with overshoot |
| `stampArt`, `handArt`, `typedLine`, `art` | label, colour, size | canvas textures for stamps, marker notes, typed lines with per-letter stops, any printed art |
| `armArt(kind, v)`, `sketchArt`, `boil` | bailiff or counsel; drawing callback | sketched sleeves and hands, the pastel pen, frame-stepped boiling |
| `Dust`, `Shafts`, `shake` | hit frame; strength; hit list | impact puffs, light shafts over the frame, camera shake |
| `CourtCaptions` | `lines` from `timing.ts` | the caption pill with word highlight |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Order | hook | low angle on the bench, backlit judge with the gavel already raised, nameplate names the accuser | gavel lands on the first and last word |
| The defendant | setup | the failing thing stands in the dock, a tag names it, a charge card slides up and the charge is stamped | stamp on the charge word |
| Exhibits | the causes | one board per cause on the easel, a yellow tag, red marker circles, brackets and a stamped card | one exhibit per line, hard cut on the beat |
| Verdict | the problem lands | bench top, the gavel slams, Guilty stamps the verdict sheet, shake and a red flash | slam on the verdict word |
| Sentence | the cost | the board flips and stamps land on everything else that suffers | one stamp per word, the worst one pops forward |
| Appeal | the turn | a sketched hand signs a Notice of Appeal | signature across the line |
| New evidence | the fix | new exhibits: the fix as cards, a log that grows a little each day under a limit line | one card per fix word |
| Acquittal | payoff | same bench top, Not guilty in green; the dock opens and the defendant is stamped with where it goes | slam on the verdict word |
| Delivery | proof | a bailiff's arm lays the reply on the table | lands on the reply word |
| Brief | product | the defence brief carries the product logo and its panel turning healthy | before the call to action |
| Record | call to action | the court record types the offer at hero size, the last 2 to 3 seconds hold | typed with the voice |

## Writing a script for this style

- 80 to 100 words in a dry court voice: "Order in the court.", "Exhibit A.", "Guilty.", "The defence would like to appeal.", "Not guilty."
- One defendant, two or three exhibits, one verdict, one appeal with at most three pieces of new evidence, one acquittal, one reply, then the offer.
- Exhibit text is three to six words and never repeats the caption word for word; stamps are one or two words.
- No digits anywhere: days are words, quantities are rows of envelope icons, limits are a dashed line.

## Variations

- Hinglish: "Adalat mein shanti", exhibits in Latin script, stamps stay short ("Spam", "Bari").
- Tribunal or hearing: swap the nameplate and the chair; keep the stamp grammar.
- Cross-examination: a witness box (reuse `Dock`) and the exhibit marked live with red marker while the voice asks questions.
- Jury: twelve sketched sleeves raise cards on the verdict, all red, then all green.
- Topics that fit: deliverability on trial, a bad process "convicted", a product defended against a myth.

## Sound

Room tone under everything (`r6-room-1`), `r6-thud` plus `r6-tap` for gavel raps, `r6-thud` plus `r6-spam` for red stamps, `r6-thud` plus `r6-check` for green stamps, `r6-whoosh` on board flips and cuts into a new set, `r6-marker` for circles, brackets and notes, `r6-marker-short` for the signature, `r6-pop` for rows and pills, `r6-click` for the dock gate, `r6-notify` when the reply lands, `r6-key` for the court record (at most one every 2 frames), `r6-riser` into the verdict.

## Checks

- Frame 12 already shows the raised gavel and the nameplate; nothing important sits under the caption pill.
- Every board and sheet is at least 900 px wide on screen and ends above y 1170.
- Stamps never cover the words they judge: place them on the empty lower half of the card or sheet.
- The judge's head is dark against the window; no facial features anywhere.
- No digits on boards, logs, calendars or the record; the offer line on the record matches the voice exactly.

## Pitfalls

- A paper sheet resting on a box at the same height z-fights into black blocks; keep 0.04 units between them.
- Sketch textures with too much paper tooth let the set show through the figure (the chair turned the judge's face brown); keep the tooth alpha near 0.1.
- The window gobo with many small panes draws a net over every board; keep one window with a soft cross.
- A camera push on a board crops headers at the frame edge; push to at most the board's full width.
- Text drawn into canvas before fonts load falls back to a system face: wait for `fontsReady` and `loadLogo()` before the first frame.

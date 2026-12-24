---
name: motion-safety-card
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an airline safety card tucked in a seat pocket, drawn in code with no footage. A laminated fold-out card of flat illustrated panels, each with a coloured header band, a letter roundel and calm faceless passengers whose bodies are envelopes; the camera slides from panel to panel, oxygen masks drop as a panel floods red, an invoice rides the evacuation slide into a SPAM raft, a passenger snaps into the brace position, exits light up with the fix written on them, and the call to action is printed on the back of the card. Use for deadpan "in case of" warnings, safety procedures, step-by-step fixes and "what to do first" stories, in English or Hinglish.
---

# motion-safety-card

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The card is the argument. Everyone has read one, so the viewer knows the grammar in a second: panels in order, a letter for each, calm figures doing the right thing while something terrible happens around them. The joke is the deadpan tone; the story is the order of the panels. The first half is the emergency (the whole list sent at once, masks drop, the panel turns red, an invoice slides into the SPAM raft, BRACE), the second half is the procedure (note the exits, a slow boarding, secure your main domain first), the last panel is the reward (a reply on the tray table), and the back of the card carries the offer.

The device is the argument `device` of this skill: any story that can be told as an emergency and a procedure. What varies per story is the panel list (header word, colour, illustration), the passengers and their labels, and the back of the card. The seat back, tray table, pocket, laminated card, header bands, passengers, masks, slide, raft and exit signs stay.

## Start a new reel

1. Copy `studio/src/v4/reel140/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `EMAIL`, `CROWD`, `MASKS`, `INVOICE`, `BRACE`, `EXITS`, `WARM`, `FIRST`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out lines a header band or the card shows large.
3. Edit the panel functions and the `PANELS` list in `index.tsx` (one function per panel, panel `i` sits at `px(i)`), the camera keys in `camera()`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/140-english-safety-card/` (composition `InCaseOfSpam`, code in `studio/src/v4/reel140`).

## Design system

| Token | Value | Use |
|---|---|---|
| Seat back | `S.fabric` `#26324A` woven fabric with a small diamond motif, `TrayTable` above | the world around the card, `SeatBack` |
| Card | `S.card` laminate, `S.panel` `#F3EEE2` panels, a moving gloss streak | `CardBase`, `Panel`, `Sheen` |
| Ink | `S.ink` `#1B2538`, 4 to 6 px outlines | every illustration |
| Calm | `S.navy` `#1F3A63` bands, `S.wall` cabin grey, `S.seat` blue seats | normal panels |
| Danger | `S.red` `#CF3A2C`, `S.redWall`, `S.redDeep` bands | masks, slide panel, BRACE |
| Fix | `S.green` `#21925A` bands and exit signs | exits, warm-up |
| Safety yellow | `S.yellow` `#F3BE2C` | masks, slide, luggage tags, the back's url |
| Brand | `S.brand` `#2870BC` band with the white logo | the Mailinfra panel only |

- Type: header titles Geist 720 at 100 to 140 px in cream on the band; the cover title Geist 760 at about 158 px in red; tags and signs Inter 700 at 42 to 48 px; captions Geist 620 at 58 px on a navy pill; the back in Geist 134 to 196 px with one Instrument Serif italic line.
- Illustration is flat safety-card style: solid fills, one ink outline weight, no gradients on figures, faceless round heads, a single shade stroke on the head.
- Motion: pans between panels 26 to 32 frames `EASE.inOut`, then a slow 2 percent push; the BRACE beat is a hard cut with a zoom kick; masks drop on `snap` with a staggered bounce; the red flood wipes down over 14 frames; tags swing in on `settle`; the back flips in 18 frames.

## Layout

World coordinates: panel `i` covers `x` `px(i)` to `px(i) + 1000` (`PITCH` 1040), `y` 120 to 1720. Camera `x` `px(i) + 500`, `y` 960, zoom 1 shows one panel edge to edge with a sliver of each neighbour.

- Header band: `y` 120 to 420 (roundel and plane mark in the platform zone, the title at `y` 286 to 406).
- Illustration: `y` 440 to 1680. Keep labels above `y` 1150; the caption pill sits at screen `y` 1196.
- Pocket: its elastic hem crosses everything at `y` 1680, so the bottom of every frame is the seat pocket.
- Hook and back: zoom 0.9 to 0.95 so the tray table and the card's edges show; this is the shot that says "seat pocket" in the first second.

## Components (`studio/src/v4/kits/safety-card-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `Place` | `cam` (`{x, y, zoom}`), `shake`; keys `{at, dur, ease, cam}` | the camera over the seat back |
| `SeatBack`, `TrayTable`, `Pocket`, `CabinLight` | `x`, `w`; `x0`, `x1`; `x`, `y`, `r` | the world around the card |
| `CardBase`, `Panel`, `Sheen` | `from`, `to`; `i`, `bg`, `flip`; `i`, `f` | the laminated card, one clipped panel, the gloss |
| `Band` | `letter`, `title`, `color`, `size`, `titleP` | the coloured header with roundel |
| `Pax`, `POSE`, `mixPose`, `walkPose`, `paxPoint` | `x`, `y` (hip), `s`, `dir`, `pose`, `kind` (email, invoice, main), `suit` | the passenger; poses sit, brace, reach, stand, relax, alarm, slide; `paxPoint` returns the head or hand position for masks |
| `Seat`, `SeatAhead`, `SeatRow` | `x`, `y`, `s`, `dir`; `xs` | a side-view seat at the same hip point, the seat in front, a foreground row seen from behind |
| `Wall`, `Floor`, `Window`, `Bins` | `y0`, `y1`; `y`, `dots`; `x`, `y`, `f`; `hatches` (`{x, open}`) | cabin parts |
| `Mask` | `from`, `at`, `s`, `sway`, `strap` | an oxygen mask on its tube; `strap` puts it on a face |
| `Slide`, `slidePath`, `Raft`, `Sea`, `Fuselage` | `from`, `to`; `part` (back, front), `label`; `door`, `label`, `ring` | the evacuation scene; draw passengers between the raft's back and front |
| `FloorPlan`, `ExitSign`, `Arrow`, `MiniEnv` | `exits` (`{y, lit}`); `domain`, `named`, `color`, `head`, `strike` | the top-view cabin, EXIT and NO EXIT signs, drawn arrows, walking envelopes |
| `WarmMeter`, `Sun`, `Check`, `Tag` | `p`; `p`, `f`; `p`; `text`, `rot`, `ring` | warm-up bar, day suns, ticks, luggage tags with a red ring |
| `ReplyCard`, `SafetyChecks`, `BrandLogo` | `name`, `subject`, `body`, `tick`; `rows`, `warm`, `secure` | the reply, the Mailinfra panel rows |
| `CardCaptions` | `f`, `lines` | the caption pill |

## Scene grammar

| Scene | Job | Card | Timing |
|---|---|---|---|
| Cover | the hook | "Safety card" band, a red "In case of spam.", a passenger looking up at a dangling mask, the tray table above | frame 0 |
| Your email | the hero | panel A, one big passenger in a seat, a yellow tag with the sender | on "your cold email" |
| All at once | the cause | panel B, passengers pour in until seats and aisle are full | one per beat of the list line |
| Masks | the decisive event | hatches snap, masks bounce down, the wall and band flood red, "In spam.", everyone reaches up | on "land in spam" |
| Casualty | the cost | panel C, the invoice rides the slide into the SPAM raft; its tag and the door sign are ringed and joined | on "invoices" and "same domain" |
| Brace | the punchline | hard cut to a red panel D, the passenger snaps into the brace position | on "brace" |
| Exits | the fix | panel E, three exits light, signs name the sending domains, NO EXIT strikes the main domain | one sign per name |
| Warm-up | the pace | panel F, a meter fills; Mon, Tue, Wed board one, two, three passengers | on the day words |
| Main first | the rule | panel G, the main domain passenger puts its own mask on, a tick, then helps the invoice | on "first" and "others" |
| Reply | the proof | panel H, the passenger relaxes, a reply card lands with a tick | on "reply" |
| Brand | the product | panel I in brand blue, safety check rows tick | on the brand name |
| Back | the call to action | the card flips; the offer is printed in a dark tone and lights up as it is read | on "start free" |

## Writing a script for this style

- 80 to 95 words in the flat voice of a cabin announcement: "Please take a moment to review this card.", "In the event of...", "Brace.", "Please note the exits.", "Secure your own... before assisting others.", "Thank you. Enjoy your...".
- One emergency line per panel, one procedure line per panel; a header word of at most three words must echo each.
- Say "Brace." alone so it can be a hard cut with no caption.
- The reply is short and new each time; never reuse a reply from another reel.

## Variations

- A ditching card: the whole first half on water, life vests inflate instead of masks.
- A two-column fold-out: the camera moves down as well as across, panels side by side for "do" and "do not".
- Hinglish: header bands in short Latin-script Hinglish, the cabin voice stays deadpan.
- A night flight: cabin lights dimmed, only the floor path lighting and the signs glow.
- Topics that fit: incident playbooks, launch checklists, migrations, security basics, onboarding steps.

## Sound

A cabin `09-ding` on frame 2 and again, lower, when the masks drop; `r6-tap` rotated for each passenger boarding; `r6-riser` into the masks with `r6-thud` and `r6-spam`; `14-whoosh` for the slide and `r6-spam` plus `r6-thud` on the raft; `r6-thud` low on BRACE; `10-chime` into the exits; `r6-pop` for each lit exit and `r6-check` for each name; `r6-toggle` for warm-up; `r6-notify` for the reply; `06-flip` for the card turning over; `r6-whoosh` rotated on every pan.

## Checks

- Every panel has a header band with a letter and a title of at most three words, and one illustration that tells its line alone.
- The bottom of every frame is the seat pocket or illustration, never bare card.
- Signs exist on the card from the start (grey) and light up, so no half of a panel is ever empty.
- Captions hide when a header shows the same words (the cover line, "your cold email", "In spam.", "Brace.", "Enjoy your reply") and on the back.
- No digits anywhere: days are words, the warm-up is a bar, the limit is passengers.
- Only one or two things pulse at a time; the red flood is a downward wipe, never a flash.

## Pitfalls

- `Panel` clips with `clipPath: inset(120px ... round)`; anything placed above `y` 120 in a panel disappears.
- `Pax` angles are in degrees in the torso frame: arms from straight down toward the front, legs from horizontal forward. Mix poses with `mixPose`; a `snap` value above 1 gives a small overshoot, cap it near 1.08.
- Seats and passengers share the hip point; a floor must sit at hip plus 206 times the scale or the seat legs float.
- Draw passengers in the raft between `Raft part="back"` and `Raft part="front"`.
- The back replaces panel 9 during the flip; panel 9 must not also render underneath.
- Render only panels near the camera (the `visible` test in `CardWorld`) to keep frames fast.

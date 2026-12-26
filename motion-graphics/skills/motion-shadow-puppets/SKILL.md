---
name: motion-shadow-puppets
description: Make voiced shadow puppet play reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A carved wooden puppet theatre with red velvet curtains, oil lamps and an audience in silhouette; behind a backlit paper screen with a warm flickering glow, jointed coloured leather puppets (pinned joints, punched light holes, dark outlines, visible control rods) act a three-act play: the hasty one causes trouble, a big moment (a gate slams), the lamp dims for the act break, then the patient way wins. Hanging cut-out title boards carry the words. Use for folk-tale style contrasts and morals, especially in Hinglish, and also in English.
---

# motion-shadow-puppets

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The play is the argument: act one is the mistake, the slam is the consequence, the lamp dim is the act break, act three is the right way and the open gate is the payoff. New ideas need new puppets and props; the theatre, screen, lamp, title boards, ground strip and rods stay.

Starter: `studio/src/v4/starter-shadow-puppets/` (composition `ShadowPuppets`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-shadow-puppets/words.json`). Start a reel with `python3 tools/new_reel.py --from shadow-puppets --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/59-hinglish-shadow-puppets/` (code in `studio/src/v4/reel59`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Screen glow | radial `#FFF0C8` to `#F0A04A` to `#B85A22`, paper fibre and grain | the lit screen |
| Outline | `OUTLINE` `#2A1206` | puppet outlines, pins, rods, strings |
| Holes | `HOLE` `#FFF1CF` | punched dots and eyes, cut-out title text |
| Puppets | `SENDER` red and saffron, `GUARD` green and gold, `RUNNERS` blue, mustard, green | characters, one palette each |
| Theatre | `WOOD` `#4A2412`, `GOLD` `#D9A441`, `VELVET` `#7E1420` | frame, valance, curtains, apron |

- Type: Playfair Display 900 (`STAGE_SERIF`, loaded by the kit) in capitals on dark title boards; size is `min(84, 1150 / characters)` so long lines still fit (never under 56 px).
- Light: everything on the screen sits in a multiply layer, so the colours glow like dyed leather; `lampAt` adds a constant oil lamp flicker and the act break dim; a warm light burst pours through the open gate.
- Motion: puppets move like puppets: two-pose leg swings, arms on pinned joints, a lean for emotion, a pop up from below the screen when a puppet enters, rods that follow the hand. Title boards drop from strings and sway. The camera pushes in gently (up to 1.08) with a hard jolt on the slam.

## Layout

The screen spans `x` 70 to 1010 and `y` 250 to 1530 with the floor line at `y` 1390. Title boards hang at `y` 300. Main puppets stand at scale 1.3 to 1.4 (head tops near `y` 700); small puppets at 0.78. The palace gate stands at the right (`GATE_X` 770, scale 1.12), the sender at the left, the guard between them. The apron with three oil lamps and the audience silhouettes fill `y` 1530 to 1920; curtains open over the first second.

## Components (`studio/src/v4/kits/shadow-puppets.tsx`)

| Component | Props | For |
|---|---|---|
| `Theatre` | `f`, `curtain` 0 to 1, children | frame, valance, curtains, apron, lamps, audience |
| `Screen` | `lamp`, `burst`, children | the backlit paper and the multiply puppet layer |
| `Layer` | children, `blur` | the SVG in screen coordinates for puppets and props |
| `Figure` | `x`, `y`, `s`, `flip`, `pal`, `pose`, `hat`, `moustache`, `hold`, `backHold`, `rods`, `opacity` | a jointed puppet; `pose` has `arm`, `elbow`, `back`, `backElbow`, `lean`, `step`, `nod` in degrees |
| `Palace` | `cx`, `shut` 0 to 1, `spam`, `light`, `banner`, `bannerText` | the gate, the SPAM stamp, the light through the arch and the INBOX banner |
| `Sack`, `Chitthi`, `Pennant`, `Spear` | | props for hands (`hold`, `backHold`) |
| `Ground` | | the grass and punched floor strip that hides the rod ends |
| `TitleBoard` | `f`, `text`, `at`, `y`, `size` | the hanging caption board |
| `lampAt`, `stageCam`, `jolt` | | lamp level with flicker and dims, camera transform, impact shake |

## Scene grammar

| Scene | Job | Device | Timing |
|---|---|---|---|
| Curtain | hook | the curtains part on the lit screen, board "EK KAHAANI" | first word |
| Act one | the problem | the hasty puppet rushes in with a big prop; each board on its word | each beat on its first word |
| The flood | the mistake | the prop bursts, dozens of letters arc into the guard and gate | on the quantity word |
| The slam | the decisive event | the guard raises a hand, the doors slam, a jolt, letters fall away, SPAM stamp | doors close on the "closed" word |
| Act break | the turn | the lamp dims nearly to black and rises again | between the two acts |
| Act three | the solution | the sender returns calm; small helpers pop up from below, each with its own pennant | each beat on its first word |
| Slowly, safely | the method | the helpers advance slowly with gaps; the guard nods | on the method words |
| Gate opens | the payoff | the doors swing open, light pours through, helpers pass one by one, INBOX banner drops and holds | on "open" and "inbox" |
| End card | CTA | `EndCard reveal="dissolve" top={420}`, Hinglish headline | at the URL word |

## Writing a script for this style

- 35 to 45 words, storyteller voice: "Ek kahaani...", "Phir...", short sentences.
- Two acts that mirror each other with the same characters; one big sound word for the slam.
- Boards are two to three words; Hinglish stays in Roman letters on screen.
- No numbers: "hazaaron" is fine as a word, never as digits.

## Variations

- A single tall puppet tree or palace for a growth story; a boat on painted waves for a journey.
- A blue night play with a moon disc behind the screen.
- English version: "Once upon a time" boards with the same play.
- Characters from folk tales: a clever crow, a patient potter, a village postman.
- Topics that fit: deliverability habits, patient outreach, gatekeepers and approvals.

## Sound

`06-slide` for the curtain and `10-swell` under it, `08-whip` for the hasty entry, `07-rustle` and `11-whoosh` for the flood, `15-clunk` as the guard acts, `09-thud` plus `11-lock1` on the slam (the biggest accent), `07-stamp` on SPAM, `14-sub` for the dim, `11-pop` as helpers pop up, `08-tick` for slow steps, `11-lock3` and `10-chime` as the gate opens, `14-chime` on the INBOX banner, `05-sting` on the end card.

## Checks

- Puppets never overlap so much that a face or hand is lost; keep the guard between sender and gate.
- Every board fits inside the screen; long boards shrink but stay at 56 px or more.
- The SPAM stamp sits on the doors, not behind the guard.
- The INBOX banner sits above the guard's helmet and holds at least 30 frames before the end card.
- Nothing important outside `x` 60 to 1020 and `y` 250 to 1650; the camera never crops the main puppet.

## Pitfalls

- Puppets and props must be inside `Layer` (inside `Screen`) or they will not glow through the paper.
- Rods are computed from the pose; if you add a new hand prop, keep the arm angle sensible or the rod crosses the face.
- The guard in act three moves; check the helpers' queue against the guard's skirt.
- `lampAt` dims also darken the boards; switch the board text to empty during the dim.

## Premium kit

`studio/src/v4/kits/puppet-theatre-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. The coloured leather puppets become a carved wooden puppet theatre seen from the audience: a dark walnut proscenium with gilded scrolls, a crest and rosettes, red velvet curtains with a swagged valance and gold tie-backs, brass footlights with living flames and a row of audience heads at the bottom. Inside, a backlit mulberry paper screen glows amber with real fibres, a lamp hot spot that breathes and a soft vignette. On it the play runs in crisp black silhouettes with fine cut-out details: punched lace holes, pinned and hinged limbs, cut-out eyes and lettering that the lamp shines through, and the control rods visible below each puppet. Scenery (castles, gatehouses, cottages) is a translucent dark brown so the black puppets always read in front of it; far hills are soft and pale and a big blurred branch hangs near the lamp, so depth comes from blur, tone and scale. Painted wooden boards on ropes hang in front of the screen in full colour for titles, the act break and the call to action. Everything is 2D: no CSS 3D, no blend modes, one SVG for the whole shadow world. Use it instead of the old kit for new puppet reels; build to `motion-build`.

Textures live in `studio/public/puppet-theatre/` (`screen.jpg`, the lit paper with fibres, hot spot and edge falloff baked in; `wood.jpg`, the walnut grain). Both are mounted by `Preload`, which every reel must render once, because the painted boards use the wood as a CSS background.

Example reel: `reels/162-english-shadow-puppets/` (composition `TaleOfTheColdEmail`, code in `studio/src/v4/reel162`: `index.tsx` holds the scenes, the view pan and camera keys, `timing.ts` the word frames, `sound.ts` the cues and shots). The curtains part behind a painted board, "Tonight's play: The tale of the Cold Email". A caped envelope hero walks out of a castle whose gate banner reads `willowrig.co`; envelope brothers pour out after him in three depth rows while a rod-held card counts up to five hundred. The scenery slides to the Inbox gatehouse, where a tall gatekeeper with a big key raises his hand, turns the key and drops the portcullis with a gentle shake and dust; the crowd tumbles away, then the Invoice envelopes walk in, bump the bars and a "locked out" card pops up. The curtains close on a painted "Act II, A wiser path" board and open on three cottages at three depths whose hanging signs swing in with the sending domains. Messengers tiptoe out a few at a time while a sun, a moon and the sun again arc over on rods; the gatehouse is open, glowing, and the gatekeeper nods each one through. The castle gate gets a small "invoices only" sign, a winged letter flies back to the hero and opens into a large silhouette reply card from Clara Bennett, three cottages rise as a hammer taps them under a painted Mailinfra plank, and a painted sign lowers on ropes with the call to action.

| Component | Props | For |
|---|---|---|
| `TheatreStage` | `f`, `curtain` 0 to 1, `cam` (`s`, `x`, `y`), `jolt`, `screen`, `front`, `caption` | the whole theatre under one camera; `front` holds the painted boards, `caption` the surtitle |
| `PaperScreen` | `f`, `lamp`, `dim`, children | the lit paper, breathing hot spot, dim for night and edge shading; put one `ShadowLayer` inside |
| `ShadowLayer` | children | one SVG in stage coordinates (`STAGE` x 60 to 1020, y 340 to 1500, floor `FLOOR` 1250) |
| `Envelope` | `x`, `y`, `s`, `flip`, `phase`, `walking`, `cape`, `cap`, `label`, `face`, `arm`, `backArm`, `tilt`, `hold`, `rods` | the envelope puppet with hinged legs and arm, lace holes, cut-out face or a cut-out label such as Invoice |
| `Gatekeeper` | `x`, `s`, `nod`, `keyTurn`, `keyArm`, `raise`, `mood` | tall robed puppet with a hinged head, a stop hand and a big key |
| `Castle`, `InboxGate`, `Cottage` | `id`, `x`, `s`, banner or `sign` text, `drop`, `light`, `signIn`, `door`, `squash` | scenery with real cut-out windows and arches (masked), banners, a portcullis, hanging signs on brackets, chimney smoke |
| `Banner`, `HangSign`, `CutCard` | `text` or `lines`, `size`, `swing`, `rise` | black cut-out lettering with a glowing border; `CutCard` is a rod-held placard that pops up from below |
| `Sun`, `Moon`, `FlyingLetter`, `Hammer`, `Puff` | | rod-held props for days passing, a winged letter that opens, building taps and dust |
| `ReplyCard` | `name`, `subject`, `lines`, `s` | an ornate scalloped silhouette frame with black text on the lit paper |
| `Ground`, `FarHills`, `Branch` | `v` | lace ground strip that hides rod roots, soft far hills (with an optional distant castle) and the blurred foreground branch |
| `PaintedBoard` | `x`, `y`, `w`, `h`, `down`, `swayAt`, children | a framed painted board on two ropes that drops, swings and lifts away |
| `Surtitle` | `f`, `words`, `voAt`, `hide` | captions in the carved plaque above the screen; shows a gilt ornament while hidden |
| `lampAt`, `shake`, `swing`, `drop`, `pop`, `Preload` | | lamp flicker, the slam shake, damped sign swings, board and card springs, hidden image mounts |

Making a reel: draw the world in stage coordinates and slide scenery with a view offset `v` (subtract it from every world `x`), the way puppeteers slide sets; cut between sets on the beat or close the curtains for an act break. Keep labels at 46 px or more after scale: a sign's on-screen size is `size` times the scenery scale. Put moving characters in front of open paper or translucent scenery, never on another black puppet. Give each act one painted board and keep the camera gentle (scale up to about 1.06, centre near y 940) so the surtitle plaque stays inside the safe band.

Rules that keep it working: no CSS 3D and no blend modes; one shadow SVG, with blur only as small SVG filters on far rows and the branch; masks only on the few big scenery pieces; every texture in `Preload`. Check one real video render of the slam with `--timeout=60000`, not only stills.

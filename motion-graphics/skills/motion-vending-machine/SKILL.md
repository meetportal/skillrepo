---
name: motion-vending-machine
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an office vending machine at night, drawn in code with no footage. A tall machine with a lit header sign, a glass front of spiral coils holding labelled packets, a buzzing tube light, an LED display, a big "Replies" button, a letter keypad, an "emails in" slot and a push flap tray fills the frame; the camera pushes between glass, panel and tray. The problem is a packet stuck on its coil, the fix is a new machine with one row per sending domain, and the payoff drops out of the tray. Use for "you jammed it by pushing everything at once" stories, slow and steady fixes and any order-and-deliver metaphor, in Hinglish or English.
---

# motion-vending-machine

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The machine is the argument. Everyone knows a vending machine and everyone has watched a packet hang on the coil edge and refuse to fall. The old machine is the problem: the whole list is crammed into the slot, every coil spins at once, a packet jams, shaking and thumping do nothing, the invoice jams beside it, every shelf label reads the same domain and the header relights as a red SPAM sign. The new machine is the fix: one row per sending domain, a few envelopes a day, the main domain locked in a cabinet on the wall away from the machine. One coil turns slowly, a packet drops, the flap opens and a reply rises out. The header sign is where the call to action lights up. The viewer follows it with the sound off because every packet, shelf strip, display and sign says what it is.

The device is the argument `device` of this skill: any story where something is ordered, fed in and delivered. What varies per story is the packets (kind and label), the shelf strip texts, the display words, the header texts, the cabinet contents and the reply. The machine body, glass, coils, panel, tray, room and light stay.

## Start a new reel

1. Copy `studio/src/v4/reel135/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `INTRO`, `FEED`, `JAM`, `SHAKE`, `INVOICE`, `SPAM`, `NEW`, `SLOTS`, `DAILY`, `MAIN`, `KHAT`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges, short enough to fit one line at 60 px).
3. Edit texts in `index.tsx` (`OLD_PACKETS`, `NEW_KINDS`, display words in `oldDisplay` and `newDisplay`, the reply, the stack labels) and in the kit defaults (`HeaderBrand`, `SpamHeader`, `HeaderOffer`), then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by `bun`.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/135-hinglish-vending-machine/` (composition `VendingJam`, code in `studio/src/v4/reel135`, kit `studio/src/v4/kits/vending-machine-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `V.room` `#05070D`, tiled wall `V.wall` `#141B28`, lino floor with a glow pool under the machine | the office at night |
| Old body | `V.oldBody` `#A42A21` with highlight and shadow tones, lit cream header | the problem machine |
| New body | `V.newBody` `#14606B`, mint white header | the fix machine |
| Glass | cool white interior lit by one buzzing tube on the left, two diagonal reflections | the coils and packets |
| Problem | `V.red` `#FF3B30` shelf strips, display, SPAM header, red wash in the glass | jam and spam |
| Domains | `BAG.try` orange, `BAG.get` violet, `BAG.email` teal, `BAG.main` white with a red band, `BAG.invoice` yellow | packets and shelf strips |
| Fix | `V.green` `#25C46E` display, reply tick, safe tag, Healthy pills, tray glow | the fix and the result |
| Brand | `V.brand` `#2870BC` | only the URL on the header |

- Type: Geist 680 to 840 for packets, strips, display, header and captions; Inter for the reply card and the Mailinfra tag; Instrument Serif italic for the header tagline and the offer line; Kalam only for the stack's paper tag. Two families per frame.
- Light: one key from the top left (a screen-space wash), the machine's own glow on wall and floor, `buzz()` drives every tube so the light flickers like a real one, hard flicker on the jam and the spam beat.
- Motion: coils turn with `turn` (one full turn is one packet), packets advance and scale toward the glass, a jam is a `snap` into the hanging pose, a drop is an ease-in fall, the machine rocks from its base, the camera glides 26 to 45 frames between glass, panel, tray and cabinet and holds with a slow push.

## Layout

World units: the machine is `M` 1200 by 2400 with its top left at (0, 0). Header `M.header` y 36 to 536; glass `M.glass` x 60 to 820, y 600 to 1860; panel x 850 to 1160 with display (y 620), Replies button (y 822), emails in slot (y 966), keypad (y 1140), cup and grille below; tray `M.tray` y 1900 to 2180. `GRID.old` is four rows of two coils (row 315), `GRID.new` three rows of two (row 420); `cell(layout, r, c)` gives each coil's box and shelf. Room props: window and plant at x minus 1150 to minus 500, water cooler at x minus 400, notice board and the wall cabinet at x 1380 to 2050, counter with kettle and mugs under the cabinet, a plant at x 1990, a drinks machine from x 2330.

Cameras that work: wide `(600, 1240, 0.78)` fills the frame with the whole machine; glass `(440, 1230, 0.92)`; panel `(1000, 820, 1.4)`; slot `(1000, 1010, 1.5)`; a jammed coil in row two `(630, 1190, 1.66)`, which keeps the hanging packet above the caption line; cabinet `(1750, 1100, 1.12)`; tray `(440, 1720, 1.1)`; header for the offer `(600, 760, 0.94)`. Captions sit at screen y 1222.

## Components (`studio/src/v4/kits/vending-machine-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `shakeAt`, `buzz` | `cam`, `shake` / start and keys / time, amplitude / frame, seed, hard | the flat world camera, shakes, tube flicker |
| `Room`, `FloorGlow` | `glow`, `glowO` / `color`, `o` | wall, skirting, floor, light spill |
| `Machine` | `layout`, `header`, `headerLight`, `glass`, `display`, `press`, `keyLit`, `slotGlow`, `light`, `red`, `tray`, `flap`, `front` | the whole machine; `front` draws over everything (stacks, impact rings) |
| `Slot` | `packets`, `turn`, `advance`, `jam`, `fall`, `sway`, `depth` | one coil with its packets, back loops behind, front arc and tip in front |
| `Packet` | `kind`, `label` | a crimped snack bag with an envelope, invoice or reply icon |
| `LabelStrip` | `text`, `lit`, `color`, `size` | the shelf price strip, here a domain name |
| `Display` | `text`, `color`, `pips`, `blink` | the LED panel screen; pips count days without digits |
| `ReplyButton`, `Keypad`, `ListSlot` | `press`, `glow` / `lit` / `glow`, `jam` | the panel controls (letters only) |
| `HeaderBrand`, `SpamHeader`, `HeaderOffer` | `title`, `tag`, `flick` / `p` / `free`, `url`, `under`, `pay` | the header sign in its three states |
| `EnvelopeStack` | `count`, `label`, `band`, `tag`, `splay` | the list fed into the slot, crammed or a few at a time |
| `WallCabinet`, `Padlock` | `lock`, `glow`, `tag` | the main domain kept away from the machine |
| `ReplyCard`, `ServiceTag` | name, role, subject, text / `rows`, `warm`, `limit` | the reply out of the tray and the Mailinfra machine check |
| `Thump` | `p` | impact rings on the glass |
| `WaterCooler`, `Plant`, `Bin`, `Extinguisher`, `NoticeBoard`, `NightWindow`, `DrinksMachine`, `Counter`, `CeilingLamp` | sizes, `f` | room props, large and cropped at the edges |
| `MachineCaptions`, `Place` | `lines` / `x`, `y`, `rot`, `s` | captions on a dark pill with an amber rim; centring a child on a world point |

## Scene grammar

| Scene | Job | Machine | Timing |
|---|---|---|---|
| Jammed | hook, frame 0 tension | close on the hanging packet, display SPAM, labels red | first words, cut on the device name |
| The machine | the promise | wide, calm and lit; push to the panel, a key and Replies pressed, the display types | on "order" |
| Whole list | the cause | close on the slot, a fat banded stack crammed in, slot glows red | on "poori list" |
| All at once | the cause | glass, every coil spins and every packet lurches | on "ek saath" |
| Stuck | decisive event, part one | push into one coil: the packet creeps, tips and catches; hard flicker | on "atak gaya" |
| Shake, hit | the struggle | the machine rocks, a thump lands, the packet only sways | one beat per verb |
| Collateral | the cost | the invoice jams beside it | on "invoice" |
| One domain | the reason | pull back, every shelf strip lights red with the same domain | on "ek hi domain" |
| Spam | decisive event | wide, the header dies letter by letter and relights as a red SPAM sign | on "band kar diya" |
| New machine | the turn | hard cut, the new machine's tubes flicker on | on "nayi machine" |
| One row each | the fix | shelf strips light with the sending domains | one per name |
| A few a day | warm-up and limit | three envelopes slide in; the display steps day words with pips, one packet drops per day | on "roz thoda" |
| Main domain | protect the main asset | pan to the wall cabinet, padlock shuts, green safe tag | on "paas bhi nahi" |
| Khat | the result | one coil turns slowly, the packet drops with a clunk | on the sound word |
| Reply | proof | the flap opens with a green glow and the reply card rises | on "reply" |
| Brand | the product | the Mailinfra machine check tag swings onto the glass | on the brand words |
| Offer | call to action | tilt up to the header: start free, the URL, the offer line | on "free" |

## Writing a script for this style

- 70 to 90 words, short punchy lines, the voice of a coworker telling the story in the pantry.
- Give the jam its own line with a pause ("Aur... atak gaya.") and the struggle as single verbs ("Hilaya. Maara. Kuch nahi.").
- Name the sound of the drop ("khat!") so the clunk lands on the word.
- One line per fix idea: one slot per domain, a little each day, the main domain away from the machine.
- No digits on screen: days are words, counts are pips and packets.

## Variations

- A ticket machine at a station: tickets jam, the fix is one window per route.
- A claw machine: grabbing everything at once drops it; one prize at a time wins.
- A coffee machine: too many cups at once overflows; one cup per spout.
- Topics that fit: sending volume, onboarding pace, support queues, anything ordered and delivered.

## Sound

`r6-room-1` under the whole reel; `r6-key-*` for the typed display and the letter key, `r6-click-1` for the Replies button; `r6-thud-1` as the stack crams in; `r6-toggle-1` for coils turning; `r6-riser-1` into the jam and `r6-thud-2` on the catch; `r6-thud-1` and `r6-thud-2` for rock and hit; `r6-pop-*` as each shelf strip lights; `r6-spam-1` plus `r6-thud-2` on the SPAM sign (the biggest accent); `r6-click-*` and `r6-toggle-1` as the new tubes flicker on; `r6-check-*` for domain strips, the safe tag and Healthy rows; `r6-click-1` for the padlock; `r6-thud-1` on the drop; `r6-notify-1` as the reply rises; `r6-pop-*` and `r6-marker-*` for the header offer.

## Checks

- Frame 0 shows the hanging packet and the SPAM display large, never a calm machine.
- Every close-up keeps the focal packet above screen y 1180 so the caption never covers it.
- Every shot is full of machine or room: the glass fills the frame, or a cropped prop sits at each edge and the counter, plant or tray fills the bottom.
- Labels are at least 40 px on screen after the camera zoom; packets in wide shots are context, the shelf strips carry the names.
- The header is the largest thing in the last two to three seconds and holds with only the tube buzz and a slow push.
- No digits anywhere: keypad keys are letters, days are words, counts are pips.

## Pitfalls

- A jammed packet hangs into the row below, so render jammed slots after the others or the lower row covers it.
- The `front` prop of `Machine` renders after the panel; anything fed into the slot must go there or the panel hides it.
- The coil's front arc is only the lower half of the loop; drawing the full ring in front crosses the packet labels.
- The red state multiplies over the glass; keep it light or the packets turn to mud.
- In zsh, pass the stills frame list as one comma-separated argument; an unquoted variable is not split.

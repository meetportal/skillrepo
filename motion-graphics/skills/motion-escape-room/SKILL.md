---
name: motion-escape-room
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an escape room, drawn in code with no footage. A chained steel door held by a huge brass word padlock whose four wheels roll to the answer words, clue cards pinned to a dark wallpapered wall and revealed by a UV torch, an hourglass draining sand as the timer, an iron cage holding the thing that got trapped, a door that swings open on a corridor of light and a glowing green EXIT sign as the call to action. Use for "you are stuck, here are the clues, here is the code" stories in English or Hinglish.
---

# motion-escape-room

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The room is the argument. The viewer is locked in (the problem), the clue cards say why (the causes, made visible by UV ink), the cage shows what else got trapped (the collateral), and the padlock's four wheels roll to the answer words one by one as the voice names the fix. "Click." opens the shackle, the door swings onto light, the reward waits in the corridor and the exit sign carries the offer. A viewer follows it with the sound off because the wheels, the glowing ink and the stamp say what is happening.

The device is the argument `device` of this skill: any story that can be told as escaping a room with a code. What varies per story is the badge on the padlock (the room's name), the clue cards' faces, the caged item, the four wheel words with their icons, the reward and the sign. The door, chain, padlock, hourglass, torch, cage and corridor stay.

## Start a new reel

1. Copy `studio/src/v4/reel150/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `CLUE1`, `CLUE2`, `CAGE`, `CODE`, `FIX`, `OUT`, `BRAND`, `CTA`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges, one line of at most about 26 characters each) and leave out the words the exit sign shows.
3. Edit the texts in `index.tsx`: `STRIPS` (each wheel's strip ends on its answer word, with an icon), the clue faces (`ClueOneFace`, `ClueTwoFace`), the invoice fields, the reply and the sign. Then edit `sound.ts` and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by bun.
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/150-english-escape-room/` (composition `LockedIn`, code in `studio/src/v4/reel150`, kit `studio/src/v4/kits/escape-room-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `ER.wall` `#2A1A1D` oxblood with a faint envelope damask (`Wallpaper`), warm light from the top left | every room shot |
| Door | `ER.door` `#3C444C` riveted steel panels, `DoorSlab` | the locked door, the opening door |
| Brass | `ER.brass` `#D6AC52`, `brassHi`, `brassDeep` | the padlock body, icon plates |
| Wheels | bone `#E9DFC8` bands, Geist 760 at 104 px, ink letters | the code |
| Problem | `ER.red` `#E2392D` | padlock badge, stamps, warning lamp, one soft red wash |
| UV | beam `ER.uv` `#7A4CFF`, glowing ink `ER.glowInk` `#DDFF4C` in Kalam 700 | everything the clues reveal |
| Fix | `ER.green` `#17B169` | solved wheels, the Solved card, the reply |
| Exit | `ER.exit` `#0E9E58` with a white inner border and a soft green glow | the call to action |
| Light | `Corridor` warm white `#FFF4D8` | the way out |

- Type: Geist for the wheels, card titles, invoice heading and the sign; Inter for interface text (40 px or more) and captions (58 px); Kalam 700 only for UV ink; Instrument Serif italic once, on the sign's offer line. Two families per frame.
- Motion: wheels roll with `EASE.out` and a small damped bump on landing, then their icon plate and LED turn green; cards are already on screen at each cut; the UV spot travels along a path with `EASE.inOut` and then floods the card over 14 frames; stamps land with `snap` and a shake; the shackle springs with `snap`, the chain falls with gravity; the door swings over about 34 frames.

## Layout

Every scene is screen-space with a slow `Push` (1 to 5 percent), cut hard on beats. Hero objects are large and cropped by the frame:

- Lock: `Padlock` body at x 112, y 392, scale 0.95 (about 855 by 770, wheels y 580 to 1130), shackle arc near the top edge, chain at y 226 to both door handles at the frame edges. Below: the red `WarningLamp` bottom left, the `Hourglass` bottom right (cropped by the bottom edge), a chain tail coiling to the floor and a diamond tread kick plate.
- Clue: `ClueCard` 960 by 900 at x 60, y 250. The next or previous clue card peeks in the bottom corner, cropped, and the `Torch` comes in from the other bottom corner, its tail off frame, as if the viewer holds it.
- Cage: the invoice 860 by 900 at y 250 behind `CageBars` (bars every 170, cross bars at y 170 and 1250), a pile of spam envelopes filling the bottom, a red `SmallPadlock` hanging on the lower cross bar. Bars push faster than the content for depth.
- Out: `Corridor` with the vanishing point at (540, 760), the door swinging on its left hinge, the open padlock lying cropped bottom left, the reply card in the safe band.
- Exit: `ExitSign` 980 by 900 at y 236, hung on two rods; the lit doorway below it, the open padlock on the floor.
- Captions: `RoomCaptions` at y 1196 on a dark pill with an hourglass mark; every hero ends above y 1170.

## Components (`studio/src/v4/kits/escape-room-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Wallpaper` | `light` | the room wall with its damask and light falloff |
| `DoorSlab` | `w`, `h`, `hinge` | riveted steel door panels |
| `Chain` | `points`, `link`, `id`, `tint` | heavy links along a polyline, alternating face and edge |
| `Padlock` | `wheels`, `open`, `badge`, `badgeColor`, `glow` | the hero lock; `open` 0 to 1 springs the shackle |
| `WheelSpec` | `strip`, `roll`, `solved`, `icon` | one wheel: `roll` is a float index into `strip` |
| `RoomIcon` | `kind` (`split`, `warm`, `limit`, `safe`, `unknown`) | symbols on the wheel plates |
| `Hourglass` | `f`, `sand`, `flowing`, `w` | the timer; `sand` 1 is full, never digits |
| `WarningLamp`, `RedWash` | `glow` / `p` | the caged red lamp and one soft red wash; feed both with `pulse()` |
| `ClueCard` | `w`, `h`, `title`, `tag`, `accent`, children | pinned paper card with a coloured header |
| `UVSpot`, `UVReveal`, `GlowInk`, `GlowRing` | spot `x`, `y`, `r` / text | the violet spot, the hidden layer seen only inside it, glowing handwriting and rings |
| `Torch`, `Beam` | `w`, `on` / `from`, `to`, `r` | the UV torch and its cone |
| `Envelope` | `w`, `tag`, `color`, `rot` | envelopes for clues and piles |
| `CageBars`, `SmallPadlock` | `x0`, `gap`, `t`, `cross` / `w` | the cage and its lock |
| `InvoiceSheet`, `Stamp` | `to`, `item`, `due`, `stamp` / `text`, `p` | the trapped document and the rubber stamp |
| `Corridor` | `glow`, `vx`, `vy` | the corridor of light behind the door |
| `ReplyNote`, `SolutionCard` | sender and text, `badge` / `rows` | the reward and the Mailinfra panel as a green Solved card |
| `ExitSign` | `free`, `url`, `under`, `pay`, `payText` | the call to action |
| `RoomCaptions` | `f`, `lines` | captions |
| `Push`, `pulse`, `rattle`, `shake` | | slow camera push, one soft pulse, lock rattle, impact shake |

## Scene grammar

| Scene | Job | Room | Timing |
|---|---|---|---|
| Locked | hook, frame 0 tension | close on the padlock and chain, wheels on question marks, hourglass draining, a rattle and one soft red pulse | first words |
| Solve | the rules of the game | the wheels try to turn and jam | on "solve the room" |
| Clue one | first cause | card on screen at the cut, UV spot sweeps, then floods and the hidden answer glows | on "clue" and the key word |
| Clue two | second cause | same grammar, torch from the other side | on "clue" and the key word |
| Cage | collateral, decisive event | the trapped item behind bars, SPAM stamp, shake, one red pulse | on the item word |
| Code | the turn | back on the padlock, sand nearly gone, wheels twitch | on "code" |
| Fix | the answer | one wheel rolls to its word per phrase, plate and LED turn green | one per fix phrase |
| Click | release | shackle springs, chain drops, sand stops | on "Click" |
| Out | payoff | the door swings onto light, the reply floats out | on "out" and "reply" |
| Brand | the product | the green Solved card with the Mailinfra logo | on the brand words |
| Exit | call to action | the EXIT sign: Start free, the URL underlined, the offer line | on "Start" |

## Writing a script for this style

- 70 to 90 words, a game master's calm voice: "You're locked in...", "First clue:", "Second clue:", "So what's the code?", "Click.", "You're out."
- Name the room in the first line so the metaphor lands at once; the padlock badge says the same word.
- Each clue is one cause in one sentence, ending on the word the UV ink reveals.
- The fix is exactly four short phrases, one per wheel; pick wheel words of four or five letters that sum each phrase up.
- "Click." alone, with a pause after it, is the best hit.

## Variations

- A bank vault: the padlock becomes a dial safe whose ring has words instead of digits.
- A submarine: the door is a round hatch with a wheel, the lamp is a periscope light.
- A haunted library: clue cards become book spines, the UV torch becomes a candle.
- Topics that fit: onboarding blockers, security checklists, any "three causes, four fixes" story.

## Sound

`11-lock1` to `11-lock3` on rattles and each wheel landing, `10-rack` while a wheel rolls, `15-clunk` and `15-thunk` on hard cuts to heavy things, `07-slap` when a card is on screen, `15-whir-short` for the torch, `05-sting` on each UV reveal, `06-stamp` plus `r6-spam-1` and a low `r6-thud-2` on the stamp (the biggest accent), `14-buzz` very low under a red pulse, `r6-riser-1` into the click, `08-lock` plus `12-snap` on "Click.", `r6-whoosh-2` and `10-swell` as the door opens, `r6-notify-1` on the reply, `r6-check-*` for the Solved rows and `09-ding` on Start free.

## Checks

- Frame 0 shows the padlock, chain and draining hourglass large, not a wide room.
- Every scene opens with its main object already on screen; no scene has an empty side or bottom.
- Lock words are words or symbols; the timer is sand, never a number.
- Red light only as one or two soft pulses; nothing blinks.
- The wheels' answer words appear in the order the voice says them, one per phrase.
- Captions sit at y 1196 and every hero ends above y 1170; captions hide on the exit sign.
- No digits anywhere: days are words, limits are dots.

## Pitfalls

- The UV hidden layer must use the same coordinates as the visible card face; pass the spot in card space, not screen space.
- `mask-image` needs the `WebkitMaskImage` twin or the reveal shows everywhere.
- Wheels that roll on `EASE.inOut` look mechanical and late; roll on `EASE.out` from a start a few frames before the word and land on the key word.
- The door's `rotateY` past about 85 degrees shows its back edge-on; stop there.
- A red wash longer than one beat reads as an alarm; keep it to one soft pulse.

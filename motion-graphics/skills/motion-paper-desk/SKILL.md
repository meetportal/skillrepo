---
name: motion-paper-desk
description: Make voiced top-down paper-craft desk reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A cut-paper laptop on a coloured desk, paper arms that type in stop motion, the script typed on the laptop screen as the caption, and desk props that react to the story (mug steam, a bin that swallows envelopes, sliding paper tags, a heart mug), ending with a zoom into the screen. Use for calm, relatable "your workday" explainers, how-tos and before and after stories, in Hinglish or English.
---

# motion-paper-desk

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

A desk seen from above, made of paper, where the laptop screen carries the words and the props carry the feeling. New ideas only need new screen content and different props.

Reference build: reel 17, `reels/17-hinglish-paper-desk`, composition `PaperDesk`, code `studio/src/v4/reel17/`. Start a new one with `python3 tools/new_reel.py --from 17 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | `DESK` `#E2474D` | any saturated flat colour works (brand blue `#2F6FAE`, mustard `#E0A42E`, teal `#1F8A8A`); keep it one colour for the whole reel |
| Screen idle | `SCREEN` `#857B72` | the default laptop screen |
| Screen problem | `#B9232F` red | the failure moment |
| Screen fix | `C.navyPanel` | the brand moment |
| Screen payoff | `#F4EFE4` cream | the calm ending (email draft, success) |
| Paper | `CREAM` `#F6F1E8`, sleeves `SLEEVE` `#F289A6`, skin `SKIN` `#F0C3A0` | props and arms |

- Type on screen: Poppins 700, 52 to 68 px, `lineHeight` 1 to 1.12; one accent line in yellow `#F6C93C` or Lora italic. The screen text is the caption, so it follows the voice word by word with `typed()`.
- Material: flat paper with a hard offset shadow (`PAPER`: `drop-shadow(0 10px 0 rgba(120,20,30,0.28))`); tint the shadow toward the desk colour on other desks.
- Motion: stop motion at 15 fps feel (`step(f, 2)`), a 1.5 px camera wobble, typing hands that alternate a 14 px lift; the screen dips for 4 frames when its content changes.

## Layout

The laptop is fixed: lid `LX` 110 to 970, `LID_Y` 560 to 1060 with the screen inside (`SX`, `SY`, `SW` 772, `SH` 420); keyboard deck below to 1490. Arms come up from the bottom between x 290 and 790. Free space for props: top left (mug), top centre (tags), top right (notebook), bottom right (bin). Keep props out of the lid and the arm lanes.

## Components (`studio/src/v4/kits/desk.tsx`)

| Component | Props | For |
|---|---|---|
| `Lid` | `bg`, children | the screen; put any content inside (it is 772 x 420) |
| `Keyboard` | | key rows and trackpad |
| `Hands` | `typing`, `reach` | paper arms; set `typing` while the screen is typing |
| `Lines` | `lines` (`{text, at, color, size, font}`) | typed caption lines with a block cursor |
| `Mug` | `kind` (`plain`, `heart`), `heat` 0 to 1, `x`, `y` | mood: more steam for "warm", heart mug for the happy ending |
| `Notebook` | | sketchbook and pencils, set dressing |
| `Bin` | `inAt`, `outAt`, `label`, `x`, `y` | the place failures go (SPAM, BOUNCED, BLOCKED); label sits above it |
| `Tags` | `names`, `at`, `outAt`, `x`, `y`, `gap` | paper tags sliding onto the desk (domains, inbox names, steps) |
| `Envelope` | `w`, `color` | paper envelopes for stacks and flights |
| `Cursor` | | blinking cursor (used by `Lines`) |

The reel file adds its own screens (problem, fix checklist, email draft) and the envelope flight from the screen into the bin; copy those from reel 17 and change their text.

## Scene grammar

| Scene | Job | Screen | Desk | Timing |
|---|---|---|---|---|
| Typing intro | relatable opener | `Lines` typing the first two sentences | mug steaming, notebook | lines start at their first word |
| Problem build | show the cause | a pill or list that fills (envelopes stack on one domain) | hands keep typing | one item per spoken word |
| Failure | the cost | red screen, one huge word ("SPAM.") | desk shake 8 f, envelopes fly into the `Bin` | on the failure word |
| Fix checklist | the solution | navy screen, logo, checklist rows ticking | `Tags` slide in, mug heats up | row on its word, tick 10 f later |
| Payoff | the calm after | cream screen, an email typing, Send turns to "Sent" | heart mug | button on the last verb |
| Zoom to end card | CTA | | camera zooms into the screen 2.2x over 22 f | end card fades up at the URL word |

## Writing a script for this style

- 30 to 45 words. Open with a time or a mood ("Monday hai", "New quarter, new list"). Keep sentences short enough to type on the screen: at most about 16 characters per screen line, three lines per screen.
- One failure word and one list of three to four fixes. End on something the viewer does ("Phir aap bas likhiye", "You just write").

## Variations

- Desk colour per brand or mood; arms in a different sleeve colour; a second pair of hands for a team story.
- Props: a phone that buzzes, sticky notes, a calendar page that flips, a plant that grows across the reel, a coffee that empties.
- Screen styles: chat app, inbox list with rows going green, a dashboard with paper bars, a calendar.
- Topics that fit: daily routines, onboarding steps, before and after a setup, "what happens when you hit send".

## Sound

`10-keys` every 36 frames while typing (-27 dB), `11-click` on screen changes, `pop` on items, `10-error` on the failure, `14-whoosh` and `11-plop` for the envelope flight, `10-chime` on the logo, `07-rustle` for tags, `05-send` on Send, `05-sting` on the end card.

## Checks

- Screen text at least 50 px; checklist rows `lineHeight: 1` so four rows fit in 420 px.
- No prop under the lid or in the arm lanes; bin labels above the bin.
- The screen never sits blank for more than 4 frames.

## Pitfalls

- Props drawn before the laptop disappear under it; place them in the free corners listed under Layout.
- Long bin labels below the bin get hidden by the right arm; the kit puts the label above.
- A dip of the screen at each change is enough; a full white flash reads as a glitch.

## Premium kit

`studio/src/v4/kits/papercraft-desk-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. The flat coloured desk becomes a handmade paper-craft set shot top-down and close: a kraft paper desk mat with visible fibres, and every prop cut from layered cardstock with its own fibre texture, a light cut edge and soft drop shadows that grow when a piece lifts. Everything moves like stop-motion cutouts: positions are sampled on twos (`twos`), held pieces boil slightly every four frames (`boil`), entrances are snappy springs (`hop`). The laptop screen is a printed card that swaps by sliding out while the next card drops in. Everything is 2D: no CSS 3D; flips are `scaleY` squashes with a face swap, depth is draw order and shadow size. The camera stays top-down and moves in gentle pans and push-ins; the desk always fills the frame. Use it instead of the flat desk for new paper desk reels; build to `motion-build`.

Textures are generated once with `python3 tools/paper_textures.py studio/public/papercraft-desk` (`kraft.jpg` for the mat, `fibre.png`, a tileable fibre multiplied into every card). Both are mounted by `Preload`, so the renderer waits for them.

Example reel: `reels/161-hinglish-paper-desk/` (composition `SamKaDesk`, code in `studio/src/v4/reel161`: `index.tsx` holds the desk layout, screen cards, camera keys and the sweep, `timing.ts` the word frames, `sound.ts` the cues and shots). A big sticky on the laptop reads "Cold email: Poori list. Ek saath." and a red marker underlines and circles it while an envelope pile grows on the keyboard. The sticky peels away to show the screen card, where `sam@willowrig.co` is typed into From and marked. A paper hand presses Send, forty envelopes burst off the laptop, BOUNCE and SPAM stamps flap down and the paper phone rocks with a client call card, "Invoice kahan hai?". A flat paper hand sweeps the mess off the desk, a new sticky is written ("Naya plan"), and three small laptops slide in with the sending domains on their screens, each with a warm-up thermometer that fills a step per day and a Limit dial that snaps into the green. The camera pushes in so the three rows fill the frame. The big laptop rises over them with a "sirf invoices" sticker, then drops off the desk as a tear-off calendar flips to "Do hafte baad". Three big reply cards stack and a large centred hero reply lands on top; the pile slides away before the Mailinfra checklist card is clipped on alone, and a layered paper banner unrolls with the call to action.

| Component | Props | For |
|---|---|---|
| `Desk`, `DeskLight` | `left`, `top`, `width`, `height` | kraft mat clipped to the area the camera can reach (default world -150 to 1310 by -260 to 2400) and the top-left key light; widen it only if a camera key shows past the edge |
| `Card` | `x`, `y`, `w`, `h`, `id`, `f`, `color`, `radius`, `rot`, `depth`, `amp`, `clip`, `sx`, `sy`, `origin`, `print` | the cardstock piece everything is made of; `depth` sets the shadow, `clip` takes a CSS polygon, `print` adds fibre over the printed text |
| `PaperLaptop` | `x`, `y`, `w`, `id`, `screens` (`at`, `node`, `color`), children | lid, bezel, printed screen card that swaps at each `at`, keyboard deck; `laptopDims(w, deck, lid)` gives the screen size for its content; `deck` and `lid` are height ratios for short rows of small laptops |
| `Sticky` | `size`, `color`, `rot`, `sx`, `sy`, children | sticky note with an adhesive band and a curled corner |
| `Hand`, `Stroke` | `text`, `at`, `cps`, `size` / `d`, `at`, `dur`, `width` | handwriting that appears letter by letter on twos; marker strokes drawn along a path |
| `Envelope`, `FlyingEnvelope` | `w`, `color`, `stamp` / `from`, `to`, `at`, `spin`, `rest`, `push` | paper envelopes; the flying one lifts (bigger, longer shadow) mid-flight and can be pushed by a sweep |
| `Stamp` | `at`, `word`, `rot`, `size`, `push` | a red cardstock stamp that flaps down from its top edge |
| `PaperPhone` | `ringFrom`, `ringTo`, `push`, children | paper phone that rocks gently with paper ring arcs while ringing, never flashing |
| `PaperHand` | `pose` (`point`, `flat`), `s`, `sleeve`, `press` | cut-paper hand and sleeve; `x`, `y` is the fingertip |
| `ChaiCup` | `r`, `wild` | cup on a saucer with a curling paper steam ribbon; `wild` whips the steam and rattles the cup |
| `Thermo`, `LimitDial` | `level`, `steps`, `label` / `turn`, `safe` | stepped warm-up thermometer; dial with green, amber and red zones and a Limit tab that turns mint |
| `CalendarPad` | `pages` (`top`, `big`, `hand`), `flips`, `flipDur` | tear-off calendar whose pages flip in 2D over the binding |
| `Sticker`, `PaperClip`, `Pencil` | | stickers that slap on, clips and desk dressing |
| `PaperCaption` | `f`, `words`, `voAt`, `y`, `hide` | captions on a white paper strip; move `y` to the top when the device fills the lower band |
| `Banner` | `at`, `y`, `h`, children | layered paper banner that unrolls from the centre with notched tails, for the call to action |
| `Preload` | `extra` | hidden `Img` for the grain tiles, both paper textures and the logo |

Making a reel: lay the desk out once in world coordinates (the frame at camera scale one) and move a single camera over it; keep the hero device in the safe band and let props fill the top and bottom. Tell the problem with mess that piles up on the desk and the fix with order: a sweep, then neat rows. Swap screen cards on the beat rather than animating inside them. Keep text at 44 px or more inside anything the camera shows below scale one.

Rules that keep it working: no CSS 3D; one world layer with one camera, never stacked full-page copies; drop mess off the render tree once it has been swept off frame. Any image used as a CSS background must be in `Preload`. Keep the desk clipped: when the camera pushes in, an oversized mat makes the scaled world surface large enough to give tiled frames. Check real video renders of the busiest stretch (the burst and the stamps) and of a pushed-in stretch, not only stills.

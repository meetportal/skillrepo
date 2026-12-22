---
name: motion-one-shape
description: Make voiced one-shape morph reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. One glossy rounded shape on a pale dotted ground never cuts: it starts as a send button, gets pressed by a cursor until it overheats and burns, cools, splits into separate pills, lines up as a segmented warm-up bar, rounds into a limit dial, shrinks into a green check, stretches into an Inbox pill and returns to the send button so the last frame matches the first. Use for premium product-demo explainers, "one thing, many states" stories, setup checklists and before/after fixes, in Hinglish or English.
---

# motion-one-shape

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The shape is the argument: every idea in the script is a state of the same object, and the viewer watches one thing change instead of reading a list. There are no cuts and no new scenes; the headline above and the status chip below swap words, the shape morphs on a spring between states. New ideas need new states (a toggle, a card, a meter, a badge), not new backgrounds.

Starter: `studio/src/v4/starter-one-shape/` (composition `OneShape`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-one-shape/words.json`). Start a reel with `python3 tools/new_reel.py --from one-shape --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/52-english-one-shape/` (code in `studio/src/v4/reel52`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Ground | `GROUND` `#EEF1F6`, drifting dot grid, a slow tinted glow, soft vignette (`Ground`) | the only background, never cut |
| Accent | `ACCENT` `#2870BC` | the shape at rest (send button, domain pills), the accent word in the headline |
| Warm | `WARM` `#F09C48` | overheating, warm-up fill |
| Hot | `HOT` `#F05468` | burned state, embers glow, the red zone of the dial |
| Good | `GOOD` `#30C898` | check, inbox, safe zone; the ground glow turns mint while it is green |
| Cool | `COOL` `#C3CAD6` | the cooled, neutral shape between problem and fix |
| Face | `FACE` `#FFFFFF`, `TRACK` `#DCE2EC` | white states (segments, dial) and their tracks |
| Ink | `INK` `#141828`, `MUTED` `#7A8196` | headline, status text, ticks |

- Type: Poppins ExtraBold. Headline 128 px, tight tracking, one or two lines, one accent word marked with `*word*`. Labels inside the shape 86 to 110 px with a Lucide-style glyph. Status chip 56 px semibold.
- Motion: the shape morphs on a spring (damping 15, stiffness 120) so every state change overshoots a little and settles; colour changes are clamped so they never overshoot. `soft: true` on a key uses a slow critically damped spring for heat and cooling. Slots can `stagger` a few frames so a split peels off one pill at a time. The shape breathes (scale 0.8 percent) so it is never still, and the camera (`stage`) eases between framings over 30 frames.
- Light: every `Blob` has a top highlight, a darker bottom edge, an inner shadow and a soft blurred floor shadow; a `glow` prop adds a coloured halo for the burned state.

## Layout

The shape lives in world coordinates on a centre line `CY` 1030. The button is 900 x 300, split pills 900 x 228 at `CY` and plus or minus 268, warm-up segments 290 x 400 side by side 306 apart, the dial 760 round, the check 580 round. The headline sits fixed at top 290 (two lines end near 560) and the status chip at top 1530; the logo for the brand line sits at top 1470 after the chip leaves. The camera pushes to at most 1.06 on the single button and pulls to 0.98 for the split so the pills stay inside `x` 60 to 1020.

## Components (`studio/src/v4/kits/one-shape.tsx`)

| Component | Props | For |
|---|---|---|
| `Ground` | `f`, `tint` | the pale dotted ground and its glow; change `tint` per state |
| `morph` | `f`, `keys` (`{at, shapes, stagger, soft}`), `slot` | the interpolated `Rect` for one slot; keep three slots and give a merged state one shape (it is reused for all slots) |
| `Blob` | `rect`, `scale`, `lift`, `glow`, children | draws one slot as a glossy rounded shape; children are clipped to it |
| `Label` | `f`, `from`, `to`, `icon`, `text`, `size`, `color` | icon and word inside the shape, blurs in and out |
| `Fill` | `value`, `color`, `radius` | a progress track inside a shape (warm-up) |
| `Dial` | `f`, `at`, `value`, `limit`, `label` | a gauge face with a green safe arc, red zone and needle |
| `Check` | `f`, `at`, `color` | a drawn check mark |
| `Embers` | `f`, `from`, `to`, `rect` | sparks rising off a burning shape |
| `Ring` | `f`, `at`, `cx`, `cy`, `w`, `h`, `color` | the expanding outline on a decisive change |
| `Cursor` | `f`, `from`, `to`, `path`, `clicks` | a pointer that glides in and presses |
| `press`, `shake` | | squash on each click, screen shake on a hit |
| `Headline` | `f`, `items` (`{at, text, accent}`), `outAt` | the swapping headline, word by word |
| `Status` | `f`, `items` (`{at, text, color}`), `outAt` | the chip with a pulsing dot that names the state |
| `stage`, `ease` | | continuous camera and eased value tracks with no jumps |

## Scene grammar

| Beat | Job | Shape | Timing |
|---|---|---|---|
| Button | the object | blue send button, cursor glides in | first word, cursor on "send" |
| Push | the mistake | cursor clicks fast, the button squashes, warms to orange, label becomes the cause | clicks on the stressed words |
| Burn | the cost | red, tilted, embers, shake, label "Burned" | on "burns" |
| Cool | the turn | grey, smaller, embers fade | on "Instead" |
| Split (decisive) | fix one | the middle pill stays, two peel off above and below with a ring | on "separate" |
| Warm-up | fix two | pills slide into a row of white segments that fill one after another | on "slow" |
| Limit | fix three | segments merge into a dial, the needle climbs and stops in the green | on "safe" |
| Check | result | the dial shrinks, turns green, a check draws | on "green" and "check" |
| Inbox, back | payoff and loop | an Inbox pill, then the same blue send button as frame one, logo below | on "inbox", then on the brand line |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words, one state per sentence; each state is something a shape can become (button, pill, bar, dial, check, badge, toggle).
- Start with "This is your ..." so the shape is named in the first second.
- Headline lines at most 4 words; the status chip at most 16 characters.
- No numbers anywhere: segments, ticks and pills carry no digits; name split items with letters or words.

## Variations

- Toggle story: a switch that flips through states (off, risky, on).
- Card story: the shape is a message card that folds into an envelope and lands as an Inbox badge.
- Dark mode: swap `GROUND` for a deep navy and keep the same glossy shape.
- Two shapes: a "theirs and ours" version where one shape copies the other's states a beat later.
- Topics that fit: product walkthroughs, setup checklists, "what happens when you click send".

## Sound

`05-pop` as the button appears, `12-click` on every cursor press (getting louder), `07-fire` plus `09-thud` on the burn, `14-suck` on the cool, `14-hit` plus `11-pop` on the split (the biggest accent), `10-swell` under the warm-up, `15-whir-short` and `08-lock` for the dial, `11-plop` and `10-green` for the check, `09-ding` on inbox, `15-whoosh` back to the button, `05-chip` on the logo, `05-sting` on the end card.

## Checks

- The shape is never smaller than about 450 px in its main dimension, and the frame between headline and chip is never empty.
- No still shows an empty white shape: content of the old state stays until the next state's content is ready.
- Labels inside the shape stay inside it at every key (shorten the text or widen the state).
- The last frame before the end card matches the first frame: same button, same colour, same label.
- Text on screen at least 56 px; nothing important outside `x` 60 to 1020 and `y` 250 to 1650 after the camera scale.

## Pitfalls

- `morph` keeps three slots; a merged state must place all slots on the same rect, otherwise ghost shapes show. The reel draws slots 1 and 2 only when they differ from slot 0, so overlapping copies do not stack shadows.
- Slot 0 is the one that carries content in merged states; put it in the middle of a split so it stays still while the others peel off.
- `Key.stagger` delays later slots; the next key must come at least 20 frames later or a slot will still be travelling.
- Spring overshoot can push a wide state past the safe area; leave 40 px of margin on widths.

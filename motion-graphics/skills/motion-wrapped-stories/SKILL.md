---
name: motion-wrapped-stories
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a year-in-review story deck on a phone, drawn in code with no footage. Full-screen story slides in bold colour fields with a segmented progress bar, a story header, huge kinetic type that rises word by word with the voice, and one big graphic per slide (an envelope tower, a donut chart, a mystery card that blows up into a giant word, a podium, a week of stacked bars, a beach); a thumb taps the right edge to move on, the deck restarts for "next year", and the call to action is the share slide. Use for year-in-review, "your stats" and before-and-after stories told as superlatives (top destination, top reply, most surprising guest), in English or Hinglish.
---

# motion-wrapped-stories

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The deck is the argument. Everyone has tapped through a year-in-review story, so the viewer knows the grammar in a second: one superlative per slide, a big reveal, then the next tap. The joke is that the superlatives are bad news delivered with party energy ("Your top destination... Spam."). The first deck is this year (sent a lot, all from one domain, top destination Spam, the invoice as the surprise guest, top reply nobody). The progress bar then rebuilds as a new deck, "Next year", and the same graphics come back in their fixed state: the donut splits into three sending domains, the podium fills, the mystery card blows up into INBOX. The share slide carries the offer.

The device is the argument `device` of this skill: any story that can be told as superlatives about a period. What varies per story is the slide list (colour, headline words, graphic) and the two decks. The full-screen story frame, progress bar, header, rising type, tap and thumb, mystery card reveal, podium and share slide stay. Every look is invented: no real app's colours, logo, fonts or layout.

## Start a new reel

1. Copy `studio/src/v4/reel142/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`SENT`, `FROM`, `DEST`, `SPAM`, `GUEST`, `NOBODY`, `NEXT`, `SPLIT`, `WARM`, `OFF`, `DEST2`, `INBOX`, `REPLY`, `BRAND`, `SHARE`) to word indexes with `w(i)`, `beat()` and `cut(i)` (a cut lands four frames before the word, snapped to the beat). Nothing is typed as a frame number. Update `SLIDES` (slide id, start, deck, segment), `DECK_SEGS` and `TAPS`.
3. Edit the slide functions in `index.tsx` (one function per slide returning `{ bg, body, shake }`, registered in `RENDER`). Headlines use `wd(i)` so each word rises on its spoken frame. Then edit `sound.ts` and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/142-english-wrapped-stories/` (composition `YourYear`, code in `studio/src/v4/reel142`).

## Design system

| Token | Value | Use |
|---|---|---|
| Fields | `WS.tangerine`, `magenta`, `violet`, `burgundy`, `red`, `night`, `teal`, `cobalt`, `orange`, `sky`, `forest`, `green`, `coral`, `brand` | one solid field per slide with a slow pattern (`rings`, `stripes`, `dots`, `rays`) in a darker or lighter tone, a key light from the top left and a shade at the bottom right |
| Type | `WS.cream` `#FFF5E6`, `WS.ink` `#17121D` | headlines cream on colour; one accent word in ink or pink |
| Paper | `WS.paper` `#FFFBF4` | envelopes, cards, the mail list, the share card |
| Problem | `WS.red` `#D9382F`, `WS.wine` | the SPAM slide, stamps, tags |
| Fix | `WS.green`, `WS.mint`, `WS.sun`, `WS.pink` | INBOX, the three sending domains, avatars |
| Medals | `WS.gold`, `WS.silver`, `WS.bronze` | podium steps (stars, never numbers) |
| Brand | `WS.brand` `#2870BC` | the Mailinfra slide and the share slide |

- Type: headlines Geist 720 at 106 to 176 px, tracking -0.048 em, left aligned at x 70 from y 280; one accent word in Instrument Serif italic up to 270 px; giant reveal words Geist 820 at 300 to 410 px, centred; interface text Inter 600 to 760 at 40 to 52 px.
- Colour order matters: neighbouring slides change hue but never jump from a dark field straight to a bright one. Dark reveal slides (burgundy, forest) only reach bright red or green through the card blow-up, never a cut.
- Motion: words rise out of a mask with `settle` on their spoken frame; slides change on a hard cut at the tap; everything inside a slide pushes in 2.5 percent; graphics enter with `settle` or `snap`; the reveal card shakes harder, flips in 7 frames and scales up to fill the frame in 7 more; the giant word's letters slam in 2 frames apart with a small shake.

## Layout

The frame is the phone screen, edge to edge, no bezel.

- Chrome: status bar icons at y 6 to 60 (no clock), progress bar at y 66, story header (avatar, name, deck line, more and close) at y 104 to 200, over a soft dark scrim at the top.
- Headline: y 280 to about 650, three lines at most.
- Graphic: y 650 to the bottom edge. Every graphic bleeds off the bottom (tower, grid, tray, mail list, podium, sand), so the lower third is never empty.
- Taps land at x 930, y 1040 (the right edge, where a real tap moves forward).

## Components (`studio/src/v4/kits/wrapped-stories-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Field` | `f`, `color`, `pattern`, `tone`, `ox`, `oy` | the colour field, its moving pattern and the light |
| `StatusBar`, `Progress`, `StoryHeader` | `fg`; `n`, `i`, `p`, `grow`; `title`, `sub`, `initials` | the story chrome; `grow` rebuilds the bar for a new deck |
| `Words`, `Wd` | `lines` of `{text, at, accent, color, size}`, `size`, `color`, `accentColor`, `weight`, `x`, `y` | headlines that rise word by word |
| `Tap`, `Thumb` | `at`, `x`, `y`; `x`, `y`, `p`, `press`, `rot` | the tap ripple and the thumb that makes it |
| `Envelope`, `EnvelopeTower`, `EnvelopeGrid`, `FallingEnvelopes` | `w`, `h`, `label`, `stamp`; `count`, `step`, `lean`, `falling`; `cols`, `rows`, `rate`, `scroll`; `n`, `gap`, `yFrom`, `yTo`, `neat` | the mail itself: a teetering pile, a grid that overflows, rain into a tray or a neat landing |
| `Donut`, `LegendRow` | `segs` (`{color, from, to}`), `gap`, children for the centre; `color`, `label`, `value`, `outline` | the share chart; the same donut returns split |
| `MysteryCard`, `BigWord`, `Tray` | `shake`, `flip`, `scale`, `back`, `face`, `label`; `text`, `at`, `size`; `label`, `icon`, children between back and front | the reveal: face-down card, blow-up, giant word, the folder tray |
| `MailCard`, `InvoiceCard`, `Sticker` | `title`, `rows`, `rowAt`; `to`, `from`, `stamp`, `ring`; `text`, `rot`, `p` | the spam folder, the invoice with its SPAM stamp and ringed sender, a label sticker |
| `Podium`, `Avatar`, `Tumbleweed`, `Confetti` | `tops`, `people` (`{initials, name, color, p}` or null for an empty dashed spot); `initials`; `x`, `y`, `r`, `rot`; `at`, `n` | top replies, empty or full |
| `Sunrise`, `DayBars`, `Holiday` | `sunY`, `bands`; `days` (`{label, count, at}`), `limit`, `limitLabel`; `label`, `sign`, `p`, `signP` | the new deck cover, the warm-up week under a daily limit, the main domain on holiday |
| `ReplyBubble`, `BrandPanel`, `ShareButton` | `name`, `subject`, `body`; `rows` (`{label, state, at}`), `logoAt`; `text`, `p`, `press` | the reply, the Mailinfra panel, the share call to action |

## Scene grammar

| Slide | Job | Graphic | Timing |
|---|---|---|---|
| Cover | the hook | the title already on screen, a leaning tower of envelopes from the main domain, letters sliding off | frame 0 |
| A lot | the cause | an envelope grid that fills and keeps scrolling | on "sent" and "a lot" |
| All from | the cause | one solid donut ring, the main domain in the middle, "Anything else: None" | on "all of it" |
| Top destination | the suspense | a face-down card shaking harder | on the line, flip on the pause |
| Spam | the decisive event | the card blows up, giant SPAM letters, envelopes rain into the Spam tray | on "Spam" |
| Surprise guest | the cost | the spam folder full of your own emails, the invoice drops on top, stamp and ring | on "invoices" |
| Nobody | the punchline | the empty podium, a tumbleweed | on "nobody" |
| Next year | the turn | the progress bar rebuilds, a sun rises | on "next year" |
| Domains | the fix | the same donut cracks into three coloured sending domains | one colour per name |
| Warm-up | the pace | week bars stack one more envelope a day, under a daily limit line | on the day words |
| Year off | the rule | the main domain in sunglasses on a deckchair, "Out of office" | on "year off" |
| Inbox | the payoff | the card blows up to INBOX, envelopes land neatly | on "inbox" |
| Top reply | the proof | the same podium, full; the top reply's bubble | on the name |
| Brand | the product | the Mailinfra panel rows tick | on the brand name |
| Share | the call to action | the share card with the offer, a share button, the thumb presses it | on "start free" |

## Writing a script for this style

- 80 to 95 words, a bright host voice reading superlatives: "Your top destination...", "Your most surprising guest there?", "Your top reply...".
- Leave a pause before every reveal word so the card can shake and blow up; say the reveal word alone ("Spam.").
- The second half repeats the first half's superlatives with the good answer, so the same graphics return fixed.
- The reply is short and new each time; never reuse a reply from another reel.
- No numbers in the script that would need digits on screen: "a lot", "a few a day", "nobody".

## Variations

- Monthly recap: twelve thin segments, month letters under the bars.
- Team recap: the podium holds team members, the donut splits by channel.
- Hinglish: headlines in short Latin-script Hinglish, the same reveals.
- Dark mode deck: night fields only, the reveals glow.
- Topics that fit: launch retros, onboarding funnels, churn stories, "where your time went".

## Sound

`r6-tap` rotated on every slide cut; `r6-pop` runs for envelopes and legend rows; `15-sweep` for the donut ring; `r6-riser` under each suspense card, `06-flip` on the flip; `r6-spam` plus `r6-thud` on SPAM; `06-stamp` and `r6-spam` on the invoice; `07-rustle` for the tumbleweed and a soft `14-fail` on "nobody"; `10-swell` into next year; `12-snap` as the donut cracks; `08-tick` per warm-up day; `10-green` and `10-chime` on INBOX with `08-land` per envelope; `r6-notify` for the top reply; `r6-check` and `r6-toggle` on the panel; `r6-click` on the share press.

## Checks

- Every slide has a headline that carries the spoken line and one big graphic that reaches the bottom edge.
- No digits anywhere: no clock in the status bar, no counts, no percentages; bars, dots, stars and words only.
- Colour order: no cut from a dark field to a bright one; reveals go bright only through the card blow-up.
- Only one or two soft pulses at a time (a tap ripple, a confetti burst); never a whole-frame flash.
- The progress bar fills through each segment and rebuilds for the new deck.
- The share card is the largest thing in the last three seconds and shows the offer line word for word.

## Pitfalls

- `Words` reserves every word's space from the start, so a line never reflows; keep each line under about 940 px (Geist at 0.5 em a character).
- The `MysteryCard` must cover the whole frame before the next slide starts, or the cut shows a corner: scale near 2.9 from a centre near y 960.
- `Podium` draws empty spots as dashed circles; pass `null` people for the "nobody" state and objects with `p` for the full state.
- `EnvelopeGrid` skips cells below the frame; scroll it with `scroll` rather than adding rows.
- Keep the tray label clear of falling envelopes: draw them as `Tray` children so the front panel covers them.

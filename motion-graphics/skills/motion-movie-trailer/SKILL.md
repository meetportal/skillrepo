---
name: motion-movie-trailer
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a big film trailer, drawn in code with no footage. Huge title cards that build line by line over full-frame film shots, anamorphic light streaks, film grain, slow push-ins and hard cuts on the beat: a colossal filter gate with a red lens, the sender's tower with its domain on a roof sign, an envelope storm, a giant red SPAM title over a spam folder, invoices falling in slow motion, a dawn skyline, a STARRING row of theatre marquees, a brass warm-up gauge, a shield dome, a reply card rising out of an envelope, a studio ident with searchlights and a final poster title card as the call to action. Use for "in a world where..." stories with a fall and a heroic comeback, in English or Hinglish.
---

# motion-movie-trailer

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The trailer is the argument. Act one is the world and its threat (the filter), act two is the fall (everything sent at once, the SPAM card, the invoices falling), act three is the comeback cast (the sending domains starring on marquees, the warm-up gauge, the main domain under a shield) and the payoff is one reply. The studio ident carries the product panel and the last title card carries the offer, so the call to action never leaves the cinema. A viewer follows it with the sound off because the title cards say the story in a trailer's own voice and every film shot shows its object huge.

The device is the argument `device` of this skill: any story that fits "in a world where..., one company..., then..., now..., starring..., one reply changes everything". What varies per story is the title card words, the threat object, the hero's tower and sign, the cast on the marquees, the gauge words, the reply and the billing block. The grade, the anamorphic light, the title card grammar, the ident and the poster card stay.

## Start a new reel

1. Copy `studio/src/v4/reel154/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `CO`, `ALL`, `SPAM`, `INV`, `NOW`, `STAR`, `WARM`, `SAFE`, `REPLY`, `BRAND`, `CTA`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `CAPTIONS` for the lines no title card shows.
3. Edit the texts in `index.tsx`: the title card lines of each scene, the invoice fields, the marquee cast (`DOMAIN.sending`), the gauge words, `REPLIES`, the panel rows, the billing block and the poster lines. Then edit `sound.ts` and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by bun.
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/154-english-movie-trailer/` (composition `ComingSoon`, code in `studio/src/v4/reel154`, kit `studio/src/v4/kits/movie-trailer-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Night | `Sky mood="night"`, near black `#05070A` to steel blue, blue rim light `MT.rim` `#9FD8FF` | act one, the threat, the ident |
| Fall | `Sky mood="red"`, black to `#8E1A12`, `MT.redHot` `#FF5A3C` type with a red glow | the SPAM card, the falling invoices |
| Dawn | `Sky mood="dawn"`, navy to amber `#F7C27A`, gold `MT.gold` `#F3CF86` | NOW, the shield, the poster |
| Title type | Geist 720, upper case, 124 to 340 px, tracking about -0.035 em, bone `MT.bone` `#F4EDE0` with a soft glow, one accent word in red or gold | every title card |
| Light | `Anamorphic` horizontal streak with a bright core at every light source, `Haze` low fog, `Dust` motes | every shot |
| Fix | `MT.green` `#1FB36A` solid badges and pills, warm gold dome | Protected, Healthy, Replied |
| Captions | Inter 660 at 58 px, bone on near black between two gold rules | lines no title card shows |

- Type: Geist for title cards, signs, marquees, gauge words and the poster; Inter for interface text (40 px or more) and captions; Instrument Serif italic only for "presents" and the poster's offer line. Two families per frame.
- Motion: title lines fade in over 5 frames while settling from 110 to 100 percent, each on its spoken word; slams use `settle` from 135 percent with a short shake; stamps use `snap`; every shot has a slow 3 to 6 percent push; cuts are hard and on the beat. No white flashes, no strobing bulbs, no flicker: light changes are soft swells.

## Layout

Every scene is screen-space with a slow `Push`, cut hard on beats, and fills the frame edge to edge with no letterbox bars:

- Title cards sit at x 70, y 270, filling the top half of the safe band; the film shot under them fills the rest of the frame, its hero partly cropped by the frame.
- Hook: `FilterGate` 1400 wide centred low (top at y 600), lens at y 1300 with a red `Anamorphic` streak, the sealed hero `Envelope` cropped bottom left.
- Tower: `Tower` fills the frame from y 720 down, its roof sign (150 px) at y 250 to 450; envelopes leave the windows toward camera (`FlyerLayer`).
- SPAM: the word at 340 px centred at y 300 to 660 over a `SpamFolder` 1180 wide from y 800, cropped by the bottom; falling envelopes and a pile are passed as its children so they sink behind the front panel.
- Invoice: `InvoiceSheet` 840 by 880 at y 200 to 1150, tilting in 3D, the spam folder mouth below.
- Starring: three `Marquee` signs 960 by 240 at y 380, 650 and 920, a red carpet with ropes filling the bottom.
- Gauge: `Gauge` 1300 wide at y 180, its day dots above y 1130, a brass nameplate filling the bottom.
- Reply: `ReplyCard` 940 wide at y 640 rising out of an open envelope that fills the bottom; on the second title it lifts and shrinks a little and two `ReplyRow`s rise to y 1000 and 1150.
- Ident: logo 600 wide at y 270, "presents" at y 410, `StudioPanel` at y 600, stage steps below, `Searchlights` behind.
- Poster: `PosterCTA` at y 262 (tagline, Start free., the URL underlined, the offer line), `Skyline` with the dome from y 760, `BillingBlock` at y 1560.
- Captions: `TrailerCaptions` at y 1196; heroes in caption scenes end above y 1180.

## Components (`studio/src/v4/kits/movie-trailer-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Sky` | `mood` (`night`, `dawn`, `red`) | the graded background of each act |
| `Anamorphic`, `Haze`, `Dust` | `x`, `y`, `w`, `color`, `strength`, `core` / `y`, `h` / `f`, `n`, `speed` | light streaks, fog, motes |
| `TrailerTitle` | `f`, `lines`, `at` (one frame per line), `size`, `align`, `accent`, `glow`, `leading` | title cards; wrap one word in `*` for the accent colour |
| `Envelope`, `FlyerLayer`, `storm`, `fall` | `w`, `seal`, `dark`, `red` / `items` / generators (`storm` takes an `arc` of angles so the storm avoids the title) | the envelope hero, flying envelopes, a storm toward camera, envelopes falling away |
| `FilterGate` | `d`, `glow`, `spin`, `id` | the threat: a round steel gate with a hex mesh and a red lens |
| `Tower`, `towerWindows`, `TOWER` | `mood` (`storm`, `calm`), `signGlow` | the sender's building with the domain on its roof sign |
| `SpamFolder` | `w`, `h`, `glow`, `label`, children | the giant red folder; children render between its back and front panels |
| `InvoiceSheet`, `Stamp` | `to`, `item`, `due`, `stamp`, `heat` / `text`, `p` | the collateral document and its stamp |
| `Marquee` | `text`, `lit`, `size` | a theatre marquee with bulbs for each cast member |
| `Gauge` | `value`, `days`, `labels`, `dayWords`, `dayLabels` | the brass warm-up gauge, words not digits |
| `ShieldDome`, `Badge` | `p` / `text`, `icon` | protection over the main domain, solid state badges |
| `ReplyCard`, `ReplyRow` | sender, subject, text, `tag`, `color` / sender, text, `color` | the payoff reply and the replies that follow it |
| `StudioPanel`, `BrandMark`, `Searchlights` | `rows`, `reveal` / `w`, `p` / `f` | the studio ident with the Mailinfra panel |
| `Skyline`, `BillingBlock`, `PosterCTA` | `glow`, `dome` / `lines` / `free`, `url`, `under`, `pay`, `payText`, `tagline` | the final poster title card |
| `TrailerCaptions` | `f`, `lines` | captions |
| `Push`, `shake`, `pulse`, `lerp`, `abs` | | camera push, impact shake, helpers |

## Scene grammar

| Scene | Job | Shot | Timing |
|---|---|---|---|
| In a world | hook, frame 0 tension | the filter gate and the lone sealed envelope, the title building line by line, the lens heating on the threat word | first line |
| One company | the hero and the mistake | the tower at night, envelopes bursting from every window, push to the roof sign | on "one company", "one domain" |
| All at once | the rush | envelope storm toward camera, one title word per beat | on each word |
| SPAM | decisive event | the red SPAM card slams over the spam folder | on "Spam" |
| Invoices | collateral | the invoice tumbling in slow motion, stamped | on the collateral word |
| Now | the turn | dawn over the skyline, NOW... | on "Now" |
| Starring | the fix cast | three marquees light one by one | one per name or word |
| Warm-up | the slow part | the gauge needle eases, day dots fill | on "warm-up" |
| Kept safe | protection | the same tower, calm, under a shield dome, Protected | on "safe" |
| One reply | payoff | the reply card rises out of an envelope, more replies fan in on "changes everything" | on "reply" |
| Presents | the product | studio ident with the Mailinfra panel | on the brand words |
| Coming soon | call to action | the poster title card | on "Start" |

## Writing a script for this style

- 60 to 80 words in the trailer voice: short lines, long pauses, "In a world...", "One company...", "All at once.", "And then...", "Now...", "One reply. Changes everything.", "Mailinfra presents."
- Every line is one title card or one film shot; the turn is a single word.
- The fix is three short phrases, each one a scene.
- End with the offer as the last title card, the tagline "Coming to an inbox near you" standing in for a release date.

## Variations

- A noir trailer: rain, venetian blind light, a black and white grade with one red accent.
- A monster movie: the filter as a creature rising from the sea, the domain as a lighthouse.
- A space epic: the domain as a mothership, the sending domains as three small ships, the inbox as a planet.
- Topics that fit: launches, comebacks, any "it all went wrong, then the right team arrived" story.

## Sound

Low subs (`05-sub`, `08-sub`, `09-sub`, `12-sub`, `14-sub`) under every title card, `15-thunk` as each title line lands, `14-hit`, `15-hit`, `06-hit` on hard cuts and slam words, `impact` plus `r6-spam-1` and `r6-thud-2` on the SPAM card (the biggest accent), `06-stamp` plus `r6-spam-2` on the invoice stamp, `10-swell` on dawn and the dome, `15-clunk` plus `05-bloom` as each marquee lights, `15-whir` and `10-tick` for the gauge, `r6-notify-*` for replies, `r6-check-*` for panel rows, `05-sting` on "presents", `impact` and `09-ding` on the poster card.

## Checks

- Frame 0 shows the filter gate, the envelope and the first title line large.
- Every scene opens with its hero already on screen and fills the frame: no letterbox bars, no empty lower half or side.
- No digits anywhere: no release dates, ratings or countdowns; the tagline is words.
- Nothing strobes: no white flashes, no blinking bulbs, only soft swells and hard cuts on the beat.
- Title lines appear on their spoken words; captions hide while a title card shows the same words.
- The final poster carries Start free, the URL and the spoken offer line word for word.

## Pitfalls

- Upper case Geist is wide: keep each title line to about 11 characters at 124 px, 7 at 170 px and 4 at 340 px, or it runs past x 1010.
- A dark overlay to rescue legibility reads as a half-faded layer; place the title over the dark part of the sky instead.
- Many `blur` filters on full-size layers are slow; blur only the few background sheets.
- The roof sign scales with the push; keep the push small enough that the domain never touches the frame edge.
- Envelope generators are frame-pure; never keep state between frames.

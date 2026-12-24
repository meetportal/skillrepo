---
name: motion-swipe-match
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a dating app on a phone held in hand, drawn in code with no footage. A card stack of illustrated profiles with glass action buttons, cards that tilt and fly as a thumb swipes them, solid NOPE and LIKE stamps, Spam and Inbox edge tags, an Edit profile screen with photo tiles, toggles and a pace row, a full-screen match burst, a chat thread where the reply lands, and the call to action as a message in the thread. Use for "rejected, fixed the profile, matched" stories, where something is judged at a glance and a better version wins.
---

# motion-swipe-match

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The swipe is the argument. Something gets judged in a second: left for no, right for yes. The first half is a profile that deserves the swipe left, with its red flags written on the card, and the damage that follows (the next card from the same sender is swiped left on its own). The second half is the fix done in the app's own Edit profile screen, then a better profile that gets swiped right, a match, and a reply in the chat. With the sound off the viewer still follows it, because the stamps, flags, tags and messages say what happened.

The device is the argument `device` of this skill: any story that can be told as profiles being judged by swipes. What varies per story is the cards (photo, name, sub line, flag or tick chips), the edit screen sections (the fix) and the chat (the outcome). The phone, stack, buttons, stamps, burst and thread stay.

## Start a new reel

1. Copy `studio/src/v4/reel130/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PROFILE`, `NOPE`, `REMEMBER`, `EDIT`, `PACE`, `MAIN`, `LIKE`, `MATCH`, `CHAT`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` for the captions.
3. Edit the card lists `FIRST` and `SECOND`, the `SWIPES` table, the `Edit` sections and the two threads in `index.tsx`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/130-english-swipe-match/` (composition `SwipeRight`, code in `studio/src/v4/reel130`, kit `studio/src/v4/kits/swipe-match-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| App night | `C.night` `#120F16`, `C.nightRaised`, `C.nightLine` | the screen behind every card, composer and tab bar |
| Card | `C.card` `#FFFDF9`, `C.ink`, `C.inkSoft` | profile cards, settings cards, received bubbles |
| App accent | `C.apricot` `#FF8A4C` | logo mark, sent bubbles, active tab, Done, the add buttons; never a verdict |
| No | `C.nope` `#E23B47`, `C.nopeSoft` | NOPE stamp, Spam edge tag, flag chips, the pressed cross button |
| Yes | `C.like` `#1FA463`, `C.likeSoft` | LIKE stamp, Inbox edge tag, tick chips, toggles, the match burst |
| Product | `C.brand` `#2870BC` | only inside Mailinfra: verified badge, warm-up toggle, the link button |
| Place | warm bar bokeh in `Backdrop`, a dark titanium phone body with a top left glint, skin `C.skin` | the world around the screen |

- Type: Geist 700 to 820 for card names (84 px), stamps (150 px), the large Edit profile title (92 px), the match title and the call to action (196 px); Instrument Serif italic only for "match."; Inter 550 to 800 for chips (42 px), rows, bubbles (52 to 86 px) and captions (54 px). Two families per frame.
- Light: one key light from the top left: the phone body glint, a diagonal sheen across the glass, every card and bubble shadow falls down and right, `Grain` and `Vignette` on top.
- Motion: cards drag with `EASE.out` and fly with `EASE.in` over 14 frames, rotating with their offset around a point below the card; stamps fade in with the drag or slam from 1.9x with `snap` on the verdict word; chips and pills pop with `snap`; screen scrolls in the edit screen take 20 frames with `EASE.inOut`; bubbles rise with `settle`; shake only on the decisive NOPE, the automatic NOPE and the match heart.

## Layout

- The phone body sits at x 58 to 1022 from y 46 and runs off the bottom; the screen is 940 wide from x 70, so screen-local x 0 to 940 is the safe width. Screen-local y = frame y minus 58.
- Discover: status bar, header at local y 92, the top card at local (22, 190), 896 by 1150, photo 500 tall, then name, sub line and up to three chips ending near local y 1090. The caption pill sits at local y 1132 (frame y about 1190 to 1285), the buttons are centred at local y 1338 over the card's bottom edge, the tab bar at 1690. Edge tags sit at local y 470.
- Edit profile: the large title stays pinned and the content scrolls in pages of 1480 px. Every page has an upper block from local y 300 to 1110 (the readable state), a gap for the caption pill, and a lower block from local y 1260 to the tab bar at 1690, so the screen is full top to bottom: big photo tiles plus a settings card, a tall warm-up week plus a "next week" card, a large main domain card plus an "Invoices stay in the inbox" card.
- Threads: header with avatar at local y 76 to 208 on an opaque band drawn above the content, messages from local y 236 down to the composer at local y 1560: a short exchange first, then the decisive message, then reactions, suggested replies or a short answer. The decisive message ends above local y 1240. Captions hide in the threads; the screen carries the voice line instead ("Maya wrote back", the panel title "Sets up the profile for you").
- The thumb enters from the bottom right with its tip near the card's right edge, so it never covers the name or chips; three fingertips grip the left edge.

## Components (`studio/src/v4/kits/swipe-match-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Backdrop` | `f` | warm bar bokeh and a table edge behind the phone |
| `Phone` | `children`, `background` | body, screen clip, punch-hole camera and glass sheen; children use screen-local coordinates |
| `StatusBar`, `AppHeader`, `LogoMark`, `TabBar` | `title`, `large`, `right`, `active` | the app chrome, with an invented logo mark and no clock |
| `ProfileCard` | `f`, `photo`, `name`, `sub`, `chips`, `verified`, `badge`, `badgeAt`, `glow` | a profile: photo on top, name, sub line, chips that can pop in at a frame |
| `Chip`, `ChipSpec` | `text`, `kind` (`flag`, `ok`, `info`), `at` | red flag, green tick or neutral chips |
| `CardStack`, `StackItem`, `SwipeSpec`, `swipeState` | `items` with `swipe: { at, dir, drag, hold, fly, stampAt }` | the stack: depth scale, drag, fly and stamps from one table |
| `Stamp` | `kind`, `p`, `scale` | solid NOPE and LIKE stamps |
| `EdgeTag` | `side`, `p`, `y` | the red Spam and green Inbox tags where cards leave |
| `ActionBar` | `f`, `nopeAt`, `likeAt`, `y` | glass cross, star and heart buttons that fill when pressed |
| `Thumb`, `Grip` | `x`, `y` (tip), `p`, `press` | the hand holding the phone |
| `BuildingPhoto` | `f`, `sign`, `mood` (`dusk`, `morning`), `pour`, `awning`, `seed` | the domain as a building: a tired tower pouring envelopes or a small fresh shop |
| `MegaphonePhoto`, `WindowPhoto`, `DocPhoto` | `f`, `tint`, `title`, `from`, `tone` | other profile photos: a mass mailer, a trusted sender, a document such as an invoice |
| `PhotoTile`, `SettingsCard`, `Toggle`, `DotRow`, `Pill` | `at`, `label`, `tag`, `dim`; `on`; `count`, `at` | the Edit profile screen |
| `MatchBurst` | `f`, `at`, `titleAt`, `leftName`, `rightName`, `right` | the full-screen match with two avatars, a heart and flying hearts |
| `InboxAvatar`, `Initials`, `VerifiedBadge` | `size`, `text`, `color` | avatars |
| `ChatHeader`, `Bubble`, `TypingDots`, `Divider`, `Composer` | `name`, `status`, `avatar`; `at`, `side`, `text`, `size`, `meta` | the thread where the reply and the call to action arrive |
| `MailinfraPanel` | `f`, `rows`, `warmAt`, `hiddenAt` | the compact product card: logo, domains Healthy, warm-up, main domain not on the app |
| `CaptionPill` | `f`, `lines` | dark caption pill with word-by-word highlight |
| `shake` | `f`, `at`, `amp`, `dur` | camera shake offsets |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Hook | tension at frame 0 | a card already mid-swipe left with NOPE showing and the thumb on it | it flies on the first stressed word |
| Rules | how the world works | one card flies left past the Spam tag, one right past the Inbox tag | each on its word |
| Profile | the cause | the hero profile tops the stack with a "Your profile" badge, red flag chips pop one per phrase, the photo shows the problem (envelopes pouring) | camera pushes in 8 percent and back |
| Nope | decisive event | thumb drag, the NOPE stamp slams, shake, the card flies into Spam | the verdict word, hold the stamp |
| Remember | the damage | the next card from the same sender (the invoice) glows red, gets a flag, and is swiped left with no thumb, two more follow fast | on the damage words |
| Edit profile | the fix | hard cut to the Edit profile screen; new tiles fill, tagged with the fix | one tile per word |
| Pace | slow and steady | warm-up toggle, a few envelope slots a day, more each day | one row per phrase |
| Main | what stays safe | the main photo dims, "Not on the app" lands, the switch goes off, Safe row | the "not" word |
| Like | payoff begins | the new profile with green ticks is thumbed right, LIKE | the turn word |
| Match | celebration | full-screen burst, two avatars meet on a heart | "match" |
| Reply | proof | chat with the person: your opener Seen, typing dots, their reply | the "wrote" word, hold 36 frames |
| Mailinfra | product | a verified Mailinfra thread with the panel card | brand word |
| Offer | call to action | the panel scrolls away, Mailinfra messages "Start free", a link button and the offer line, a heart reaction lands | each line on its word, hold to the end |

## Writing a script for this style

- 80 to 100 words in first person, the sender telling their own dating story: "This was my profile.", "Swipe left.", "So I fixed my profile.", "Then this happened.", "It's a match."
- Name the rule early ("Left for spam. Right for the ones it trusts.") so every later swipe reads at once.
- Card names at most 16 characters, chips at most 26, bubbles one or two short lines.
- The reply is a short chat line that fits a dating app and still means business; never reuse one from another reel.
- No digits anywhere: no clock in the status bar, no counts, no ages; days are words and amounts are envelope slots.

## Variations

- Light mode: cream screen, ink cards with white text, same verdict colours.
- Super like: the star button sends one card up with a gold stamp for a rare, best-fit outcome.
- Rewind: the rewind button brings the rejected card back, now fixed, instead of a new profile.
- Two phones side by side for a before and after split, each with its own thumb.
- Other topics: a job application judged by recruiters, a product listing judged by shoppers, any "first impression decides" story.

## Sound

Room tone at the start, `r6-whoosh` on every card fly with `r6-tap` on left and `r6-pop` on right, `r6-click` per flag chip, `r6-thud-2` plus `r6-spam-1` on the decisive NOPE and `r6-thud-1` plus `r6-spam-2` on the automatic one, `r6-pop` per tile and envelope row, `r6-check` per fix tag, `r6-toggle-1` on each switch, `r6-riser-1` into the match and `r6-notify-1` on its heart, `r6-msg-sent` and `r6-notify-2` when the reply lands, `r6-msg-sent` on each call to action message.

## Checks

- Every swipe goes the right way for its verdict: left is NOPE and Spam, right is LIKE and Inbox.
- The thumb never covers a card name or chip, and the caption pill never covers the stamps or the reply.
- No clock, counter, age or number in the status bar, cards, rows or bubbles.
- No real dating app look-alike: no flame, no gradient pink and orange, invented logo mark and colours.
- Captions hide during the match burst and the call to action, where the screen says the same words.
- The call to action is the largest thing in the last two to three seconds and arrives as messages in the thread.

## Pitfalls

- `CardStack` drops cards once their fly ends; a card with no `swipe` stays as the floor of the stack, so always leave one under the last card that flies before a cut.
- A swipe whose drag starts before frame 0 is how the hook opens mid-swipe; give it a negative `stampAt` so NOPE shows at once and keep `hold` near 45. The card rotates around a point below it, so a larger hold pushes the name off the left edge. The same goes for the decisive swipe: let the stamp carry the moment, not the drag distance.
- `BuildingPhoto` and the other photos use SVG gradients by id; give every instance on screen a different `seed`, or two cards share one gradient.
- `PhotoTile` scales the 896 by 500 photo to fit; very wide or tall tiles crop the sign, so keep tiles near square.
- The camera push scales the whole phone; text measured at 1x is larger in the zoomed beat, never smaller, so check sizes at 1x.

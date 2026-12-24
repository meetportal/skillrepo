---
name: motion-kirana-ledger
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a neighbourhood kirana shop counter, drawn in code with no footage. Big glass jars of sweets across the top, a red cloth-bound bahi khata open across the whole frame, sacks of rice and dal, a chai glass, spectacles and a bill spike, and the shopkeeper's hand writing in the ledger with a pen in live handwriting. The problem is an entry the shopkeeper refuses with a big red cross and MANA, the fix is new accounts with small daily entries, green ticks and trust stars, and the call to action is written on the ledger's last line. Use for trust, credit, reputation and "start small, pay on time" stories, in Hinglish or English.
---

# motion-kirana-ledger

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The ledger is the argument. Everyone knows the mohalla shop and Lala ji's khaata: regulars get credit because they pay on time, a stranger asking for everything on day one gets refused. A spam filter thinks the same way. The new customer's huge credit list is written line after line, each line ending in red "udhaar", and the shopkeeper crosses the whole entry out with two red strokes and writes MANA across it. The page turns: the spam filter's page refuses a new domain that sends the whole list on day one (tally marks race across the page), and the company domain's page gets the same cross with an invoice slip pinned under it and stamped ATKA. Then a clean spread: a sensible customer opens separate accounts, one per sending domain, each with its own coloured cloth tab, small daily entries with two tally marks, a green tick for every one paid on time, and trust stars that fill gold. A reply note drops onto the accounts, the main domain's page shows only invoices and client mail, ticked and circled Safe, a printed Mailinfra card is pasted in, and the call to action is written on the last line of the page. The viewer follows it with the sound off because every word on the page is the story.

The device is the argument `device` of this skill: any story about trust earned slowly, credit, limits, reputation or keeping two accounts apart. What varies per story is the page headings, the entries, the account names, the slips and the reply. The counter, the jars, the open ledger, the hand and the handwriting stay.

## Start a new reel

1. Copy `studio/src/v4/reel146/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `MANA`, `SPAM`, `INV`, `FIX`, `ROZ`, `TRUST`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number, except the hook list, which starts before frame 0 so the page is already full of tension. Rebuild `GROUPS` (caption word ranges short enough for one line at 60 px) and `HIDDEN` (the frames where the page shows the same words large).
3. Edit the page marks in `index.tsx` (`LEFT_A`, `rightA`, `leftB`, `rightB`, `rightC`, `LEFT_C`, `ctaMarks`), the domains, the days, the slip, the reply note and the card rows. Then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short `bun` script.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/146-hinglish-kirana-ledger/` (composition `Udhaar`, code in `studio/src/v4/reel146`, kit `studio/src/v4/kits/kirana-ledger-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Counter | `K.wood` `#8E5934` teak planks with grain lines, a dark lip and a dark floor beyond | everything sits on it, edge to edge |
| Wall and jars | `K.wall` `#2D5A55` painted wall, a shelf line, six tall glass jars with coloured lids, sweets packed inside and a paper label | the top band of every frame |
| Ledger | `K.cover` `#A81F1B` red cloth with a weave and dark edge, cream pages `K.paper` `#F7EED8` with blue rules, a red double margin and a red column line, white thread stitches at the spine, a page block under each page | the hero object, always larger than the frame |
| Ink | `K.ink` `#1D2A5E` blue black for entries, `K.red` `#D0281C` for udhaar, crosses, MANA and the url, `K.green` `#178A47` for ticks, Safe and the fix heading underline | the story is written, never typed |
| Trust | `K.gold` `#F0AE1E` stars with a dark gold edge | growing reputation |
| Domains | `K.try` orange, `K.get` violet, `K.email` teal, as cloth tabs and as the ink of the account names | one account per sending domain |
| Paper props | white invoice slip with an ink header bar and a zig-zag tear, white reply note with a green edge, a white Mailinfra card with a brand rule | slips that land on the page |
| Brand | `K.brand` `#2870BC` | only the card rule, the warm-up toggle and the logo |

- Type: Kalam 700 for everything written in the ledger, drawn letter by letter with a tiny jitter per glyph (positions are the sum of single letter widths); Inter for the slip, the reply note and the card; Geist only for the captions and the ATKA stamp. Two families per frame.
- Light: one warm key from the top left, a warm screen wash in that corner, every object casts an offset shadow down and to the right, a gutter shadow at the spine, the page shades slightly toward the binding. `Vignette` and `Grain` on every frame.
- Motion: the pen is the only thing that writes. Text reveals left to right at writing speed, strokes draw with `pathLength`, the pen tip rides the stroke and travels with `EASE.inOut` between marks, lifting and casting a longer shadow when it is off the paper. Crosses and stamps land with a short shake. Slips slide in with `settle`, pins and tabs with `snap`. The camera glides 40 to 50 frames between pages and then holds with a slow push.

## Layout

World units: spine at `x` 0, left page from `x` -720 to -20, right page from 20 to 720, pages from `y` -760 to 760 with rules every 70 from -612 (`line(k)` gives the baseline of rule `k`), the jars stand on the counter's back edge at `y` -790 and reach about -1410, sacks sit beyond the counter lip around `y` 1130. Text on the right page starts at `x` 118, the right column (udhaar, ticks) at 575; on the left page at -624 and -120.

Cameras that work: the jar-top opening `(370, -460, 1.22)` with the jars huge across the top third and the page heading just under them, used for the hook and every page that starts empty; one page `(±370, -60 to -150, 1.08 to 1.15)` with the jar bottoms in the top band, the heading at screen `y` about 300 to 400 and the props and the hand filling the bottom third; the fix page `(370, -80, 1.1)` for three accounts of 244 units each; the brand page `(-400, -130, 1.1)`; the last line `(-330, 400, 1.4)` so the url is the largest thing on screen and the wordmark sits clear of the card. Jar labels must be either whole or out of frame at the top edge.

Fill rule: hero objects are always cropped by the frame. When a page view leaves paper empty below the writing, put the chai glass, the spectacles, the bill spike and the hand there; never an empty lower half.

## Components (`studio/src/v4/kits/kirana-ledger-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `rig`, `World`, `toScreen`, `shakeAt` | camera keys / camera, shake / point | the camera and the hits |
| `textW`, `letterXs` | text, size | measured Kalam, single letter advances |
| `Mark`, `TextMark`, `LineMark`, `textMark`, `underline`, `tickMark`, `crossMarks`, `tallyMarks`, `curve` | text, position, size, colour, `at`, `dur`, rotation, halo / points | every written thing is a mark with a start and a duration |
| `Ink`, `InkText`, `InkLine`, `markP`, `markTip` | marks, frame | draws marks up to the current frame |
| `penAt`, `PenHand` | marks, frame, rest point / tip, down, ink | the shopkeeper's hand and pen following the active mark, pen body in the ink colour |
| `Ledger`, `Page`, `PAGE` | left, right, flip / side, column, lastLine | the cloth-bound bahi khata, ruled pages, a landing page turn, the double red last line |
| `BackWall`, `JarRow`, `Jar`, `Counter`, `Sack` | spans / fill kind, lid, label | the shop that fills the frame |
| `ChaiGlass`, `Spectacles`, `ChitSpike` | position, size | props that fill the lower page |
| `Tab`, `Star` | colour, p / outline, fill | account tabs and trust stars |
| `InvoiceSlip`, `RubberStamp`, `PushPin` | from, to / text, p | the cost of using the main domain |
| `ReplyNote`, `MailinfraCard` | name, role, subject, text, p / rows, warm | the proof and the product |
| `LedgerCaptions` | lines, hidden ranges | captions on a dark pill with a red cloth edge |

## Scene grammar

| Scene | Job | Ledger | Timing |
|---|---|---|---|
| Dukaan | hook, frame 0 tension | jars huge on top, the new customer's long list already filling the page, the pen adding red udhaar to each line; the regulars page with green ticks shows at the left edge | the shop line |
| Naya grahak | the ask | glide onto the page, the list grows, then a huge red udhaar underlined twice | on "poora saamaan udhaar" |
| Mana | decisive event | the pen lifts on the question, two red strokes cross the entry, MANA written across it | on "Mana" |
| Spam filter | the analogy | hard cut to a page already half written in big ink (heading, analogy line, the new domain, a first row of big tallies), more tally rows racing down the page for the whole list, a red cross and a MANA rubber stamp | on "spam filter", "poori list", "Mana" |
| Invoice | the cost | the company domain's page, crossed, an invoice slip pinned and stamped ATKA | on "invoice" and "atak" |
| Samajhdaar | the turn | clean spread with three ruled accounts and empty trust stars, heading underlined in green, cloth tabs pop out | on "alag khaata" |
| Roz thoda | the fix | small daily entries for every account, then a tick for each | on "roz", "time pe" |
| Bharosa | trust | stars fill gold, account by account | on "dheere dheere" |
| Reply | proof | a reply note drops and is pinned with a green pin | on "reply" |
| Mailinfra | the product | the main domain's page, Safe; the Mailinfra card pasted in | on the brand word |
| Offer | call to action | the hand writes the offer on the last line, url in red with a double underline | on "free" |

## Writing a script for this style

- 70 to 100 words, short spoken lines, the voice is a neighbour telling a story about Lala ji.
- First the human scene (the shop, the ask, the refusal) in four lines, then "Spam filter bhi Lala ji jaisa hai" style bridge, then the same refusal for the domain.
- Name the invoices in their own line so the slip can land on it.
- One line per fix idea: separate accounts or domains, small amounts every day paid on time, trust that grows slowly.
- End with the reply, the brand as the one who keeps the ledger, and the offer.
- No digits or amounts on screen: words, ticks, crosses, tallies and stars only.

## Variations

- A chai stall's slate of regulars, chalk instead of ink.
- A school report card: one subject failed in red, the fix is steady weekly marks.
- A library card with stamps: a new member borrowing every book on day one.
- Topics that fit: sender reputation, warm-up, daily limits, credit and trust.

## Sound

`r6-room-1` under the whole reel; `r6-marker-short-*` and `r6-marker-*` for written lines (one per line, not per letter); `r6-riser-1` into the first cross, `r6-spam-1` with `r6-thud-2` on it (the biggest accent), `r6-marker-1` for MANA; `r6-tap-*` for the racing tallies; `r6-spam-2` with `r6-thud-1` on the second cross; `r6-send-1` as the slip slides, `r6-click-1` on the pin, `r6-thud-2` on the stamp; `r6-whoosh-*` on page turns and glides; `r6-pop-*` for tabs and stars, `r6-check-*` for ticks and the card rows; `r6-notify-1` on the reply note; `r6-toggle-1` for warm-up; `r6-marker-*` for the call to action lines.

## Checks

- Frame 0 shows the open ledger with the long list already written, red udhaar going in, the jars across the top and the hand writing, never an empty page.
- Every frame is filled to all four edges: jars or jar bottoms at the top, the ledger cropped at the sides, props and the hand in the bottom third.
- Handwriting on screen is at least 40 px after the camera scale; the url is the largest thing in the last two to three seconds.
- No digits anywhere: no prices, totals, dates or page numbers.
- No strobe: crosses and stamps are short shakes, nothing flashes the whole frame.
- Captions hide while MANA and the call to action are on the page.

## Pitfalls

- Glyph positions come from single letter widths; measuring pairs returns ligatures and squeezes the handwriting.
- `penAt` follows the latest active mark; give overlapping marks distinct times or the pen jumps.
- MANA is written over the crossed entry; give it a paper halo (`halo`) or it melts into the blue list. A second refusal reads better as a `RubberStamp`, which needs no hand over it.
- Writing fills a page from the top, so a page that starts empty leaves the lower half bare: open such pages on the jar-top camera, pre-rule the structure (account boxes, star outlines), and keep props in the lower page.
- The hand rest point must be eased between pages (`restBetween`), or the hand jumps on a glide.
- Clip ids must be unique per mark; reuse of a mark id across pages makes text disappear.
- The page turn scales the left page around the spine; content outside the page box leaks while it lands.
- Measured text needs the fonts loaded; keep the `fontsReady` gate in the composition.
- In zsh, pass the stills frame list as one comma-separated argument.

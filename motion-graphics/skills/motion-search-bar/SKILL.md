---
name: motion-search-bar
description: Make voiced search page reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A clean, unbranded mobile search page: one big search bar types the viewer's own question letter by letter, the autocomplete dropdown swaps harmless recent searches for the worried suggestions everyone types (the scary word highlighted red), the results page strikes the wrong answers as RARELY, a top answer card names the real cause row by row, then a new query types the fix and the top answer becomes a checklist that ticks green, with a Mail Infra result underneath. Use for "why is this happening" hooks, myth correction, FAQ style explainers and "what people get wrong" stories, in English or Hinglish.
---

# motion-search-bar

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The search bar is the viewer's own question, so the first second is the hook: they have typed this. The autocomplete is the crowd ("everyone asks this"), the struck results are the myths, the top answer is the diagnosis, and the second query is the turn to the fix. New ideas need a new question, new suggestions and new answer rows; the page, bar, dropdown, cards and tap stay.

Starter: `studio/src/v4/starter-search-bar/` (composition `SearchBar`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-search-bar/words.json`). Start a reel with `python3 tools/new_reel.py --from search-bar --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/38-english-search-bar/` (code in `studio/src/v4/reel38`), voiced from the starter's sample script. The decisive event, the dropdown filling with "go to spam" suggestions, runs from frame 49 to 110 and the red highlight sweeps them at frame 112.

## Design system

| Token | Value | Use |
|---|---|---|
| Page | `BG` `#F6F7FB` with two slow blurred blobs (blue top, pink bottom) and a faint dot grid | the whole background; it bleeds past every edge |
| Card | `CARD` white, radius 44 to 56, `SHADOW` soft two-layer | bar, dropdown, results, answers |
| Ink | `INK` `#16192A`, `MUTED` `#6E7487`, `LINE` `#E3E6EF` | text, secondary text, dividers |
| Link | `LINK` brand blue | caret, focus ring, active tab, result titles, the Mail Infra result outline |
| Bad | `RED` `#E5384B` on `RED_SOFT` | hot words in suggestions, struck titles, RARELY tags, the diagnosis title and x marks |
| Good | `GREEN` `#1FA97A` | the fix title and the ticks; the page takes a faint green wash as the ticks land |

- Type: Poppins. Query 60 px SemiBold, suggestion completion 66 px ExtraBold with its prefix 40 px Medium above it, result title 72 px Bold, result body 50 px, answer title 96 px ExtraBold, answer rows 70 to 72 px Bold (never wrapped), kickers and site names 34 to 40 px (decoration).
- No search engine name, logo or colour scheme: the page has no wordmark at all, only the bar.
- Motion: typing at 1.5 frames a character (erasing at 0.5); dropdown rows slide in from the left with a back-out over 12 frames and the card grows with them; the hot word gets a red marker that wipes left to right over 14 frames; a tap dot drops onto the picked row, the dropdown fades in 8 frames and the bar lifts 130 px over 16 frames into results mode; cards rise 60 to 80 px with expo-out over 16 frames; strikes draw in 10 frames; ticks pop with a back-out. The camera (`pageCam`) moves between 1.0 and 1.05 over 24 frames.

## Layout

The hook bar sits at `y` 330 with the dropdown attached under it from 462 in rows of 195 px, so six rows reach about 1640. Page content must span about `y` 250 to 1650 in every beat; if a beat ends near 1250, grow the rows or the type, not the gaps. In results mode the bar sits at `y` 270 (it wraps to two lines), tabs under it, and cards start at `y` 600. The answer card header is `ANSWER_HEAD` (262 px) plus one row height per row; anything under it is placed with `answerGrow` so it slides down as rows appear. The fix checklist uses tall 212 px rows while it is alone and eases them to 150 px just before the brand result lands under it. Every card is `x` 60 to 1020, so keep the camera at or under 1.05.

## Components (`studio/src/v4/kits/search-bar.tsx`)

| Component | Props | For |
|---|---|---|
| `Page` | `f`, `tint`, `tintAmt` | background with a mood wash |
| `typeTrack` | `f`, `steps` (`{at, text, speed}`) | the query text over time: it erases back to the shared prefix, then types; returns `text` and `typing` |
| `SearchBar` | `f`, `text`, `typing`, `y`, `size`, `focus`, `open` | the bar with caret, magnifier and mic; `open` squares the bottom for the dropdown |
| `Suggestions` | `f`, `y`, `prefix`, `rows` (`{at, text, hot}`), `hotAt`, `pickAt`, `pick`, `outAt`, `rowH` | the autocomplete card; a second instance on top replaces the first |
| `Tabs` | `f`, `at`, `y`, `items`, `active` | the results tab row (decoration) |
| `ResultCard` | `f`, `at`, `y`, `site`, `url`, `title`, `body`, `brand`, `strikeAt`, `tag`, `outAt` | one search result; `strikeAt` strikes and greys it, `tag` stamps a pill like RARELY |
| `AnswerCard` | `f`, `at`, `y`, `kicker`, `title`, `titleColor`, `icon`, `rows` (`{at, text, mark, checkAt}`), `rowH`, `size`, `outAt` | the top answer: x rows for causes, check rows that tick on `checkAt` |
| `ANSWER_HEAD`, `answerGrow` | `f`, `rows` | to place cards under a growing answer |
| `Tap` | `f`, `at`, `x`, `y` | the finger that picks a suggestion |
| `pageCam` | `f`, `shots` (`{at, s, x, y}`) | camera transform for the page layer (origin `0 0`) |

## Scene grammar

| Scene | Job | Page | Timing |
|---|---|---|---|
| Hook | the viewer's question | the bar types the question word by word over a dropdown of harmless recent searches | each word typed as it is spoken |
| Autocomplete | everyone asks it | a new dropdown grows over the old one, one worried completion per beat, then the red marker sweeps the hot words | rows from the first worry word, marker on "everyone" or "searches" |
| Pick | commit | tap on the first row, the bar completes the question, lifts to the top | just after the sentence ends |
| Myths | the wrong answers | result cards for the usual advice, struck and tagged RARELY | strike on "rarely" or "not" |
| Diagnosis | the real cause | the top answer card titled in red, one x row per cause, the myths slide below | rows on each cause word |
| Fix | the solution | the bar erases and types the fix query, the top answer becomes a checklist, each row ticks green on its word | ticks on the fix words |
| Payoff | the brand | the Mail Infra result card with its outline under the full checklist, hold | on "Mail Infra" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- Open with the question itself, 6 to 9 words, as the viewer would type it, then one short "everyone asks this" line.
- Suggestion completions at most 22 characters, each with one hot word (spam, junk, blocked).
- Myth result titles at most 22 characters; answer rows at most 19 characters (Safe sending limits is the longest that fits at 68 px).
- The fix query at most 24 characters so it stays on one line.
- No numbers in queries, results or rows.

## Variations

- Image results: the results page shows a grid of tiles that flip from red to green.
- "People also ask": the diagnosis is an accordion of questions that open one by one.
- Voice search: the mic pulses and the query appears as spoken, for Hinglish scripts.
- A no-results page for the myth ("no results for: one domain forever"), then the fix.
- Topics that fit: deliverability, myths about copy or tools, onboarding questions, any FAQ.

## Sound

`10-keys` under each typing run, `05-pop` as the dropdown opens and `05-tick` for each row, `10-spam` with the red marker sweep, `12-click` on the tap, `06-slide` when results arrive, `06-pen` plus `06-stamp` for the RARELY strikes, `14-hit` for the diagnosis title, `10-error` for each x row, `10-green` for each tick, `10-chime` for the Mail Infra result, `14-whoosh` and `05-sting` on the end card.

## Checks

- The typed text always matches the words already spoken; the bar never runs ahead of the voice.
- No real search engine, brand or domain on screen besides Mail Infra and mailinfra.co; site names are generic ("Writing guide").
- Every card stays inside `x` 60 to 1020 and above `y` 1650 in every camera shot.
- Strikes and RARELY tags land on the word that rejects them, not before.
- The dropdown never shows an empty frame: the replacing list grows over the old one before the old one leaves.

## Pitfalls

- `typeTrack` erases only back to the shared prefix with the previous step, so a new query that starts with the same letters keeps them.
- Two `Suggestions` with the same `y` stack by render order; put the replacing list second and give the first an `outAt` after the second has covered it.
- `AnswerCard` grows downward as rows land; position anything under it with `ANSWER_HEAD + answerGrow(f, rows) * rowH`, or it will be covered.
- A long query wraps the bar to two lines and makes it taller; leave 200 px for the bar in results mode.

## Premium kit

`studio/src/v4/kits/night-search-pro.tsx` moves the search page onto a real laptop in a dark bedroom at night: moon and rooftops in the window, a curtain, an unlit wall lamp, a phone face down and a mug on the desk, and the screen as the only real light, spilling blue onto the keys and the wood. The camera sits so close that the search box fills the frame, and every keystroke lights its key on the keyboard below. The neutral page has no engine name or logo, only a slim browser bar, a glowing white box with a huge Inter query and a real blue caret, and white result cards. The same room turns to sunrise for the payoff (warm sky, a light shaft across the desk, steam from the mug, the page switches to light mode), and a world of hundreds of other laptops and phones can surround the hero laptop for a pull back. Use it instead of `kits/search-bar.tsx` for new reels; build to `motion-build`.

Example reel: `reels/92-english-search-bar/` (composition `SearchTheFix`, code in `studio/src/v4/reel92`). Hook: the night room with "why do my cold emails go to spam" already in the box over recent searches asking the same thing; the camera pushes in, the text is selected and wiped, and the question is typed again word by word. The autocomplete drops "go to spam", "get no replies", "stop working" as the voice reads them, each hot word turning red. The camera pulls back into a wall of hundreds of glowing screens typing the same query, every screen flips to the same results page, and the camera dives back in. A trick result is struck, the top result opens to "It's your setup." and expands into a diagram of willowrig.co carrying cold email, invoices, hiring and support on strings until it turns red (the decisive event). A held backspace run eats the query, "fix my cold email setup" is typed, and three result cards slide in with a domain signs, sand timer and speed dial icon. Sunrise: the laptop wakes to one new result, a reply from Lena Park, then a compact Mailinfra result. The call to action is typed into the box at hero size and becomes the top result.

| Component | Props | For |
|---|---|---|
| `camAt(f, path)`, `worldStyle(cam)` | `{ at, s, x, y }` keys | camera in world coordinates; scale is interpolated in log space so a pull back from one screen to the whole wall and the dive back in feel even |
| `Room`, `DeskFront` | `f`, `dawn` (0 night to 1 sunrise), `screen` (screen light) | the bedroom behind and the props in front of the laptop; one `dawn` value drives sky, sun, shaft, wall, desk and steam |
| `Laptop`, `Keyboard` | `f`, `presses` (`{ at, key }`), `light`, `dawn`, `sleep`, children | lid, bezel, screen (children in screen coordinates, 1800 by 1150), glass sheen, deck and keys; pressed keys sink and glow |
| `typeParts`, `deleteTimes`, `countAt`, `keyFor` | `[word, frame, gap]` parts | typing timed word by word to the voice, a held backspace run (first delete, pause, then two characters a frame), and the key presses that go with them |
| `Page`, `Column`, `BrowserBar` | `day` | the neutral search page (dark or light) and its centred column, `x` 420 to 1380 |
| `SearchBox` | `f`, `text`, `size`, `caret`, `selected`, `open`, `day` | the glowing box; it wraps and grows with the text, `selected` shows a select-all highlight |
| `Dropdown`, `HistoryRow`, `SuggestRow` | `prefix`, `text`, `hot`, `p`, `hotP`, `active` | recent searches and autocomplete rows that drop in one by one; the hot words turn red with a marker underline |
| `TopResult`, `TrickResult`, `LoadDiagram` | title words with frames, `openAt`, `diagramAt`, `loads` | the top result card that opens and then grows into a diagram of one domain carrying everything; a decoy result struck "not it" |
| `FixCard`, `IconTile`, `DomainSigns`, `SandTimer`, `SpeedDial`, `CheckBadge` | `at`, `checkAt`, `title`, `snippet`, `icon` | fix results with small physical icons that move: signs swing, the timer flips and runs, the needle settles in green |
| `ReplyResult`, `ReplyRow`, `BrandResult`, `CtaResult` | names, body, `replyAt`, `items`, `pay` | the reply as a search result, the compact Mailinfra result, the call to action as the top result |
| `tilesFor(cam)`, `WallTile` | `query`, `flipAt` | the wall of other screens around the hero laptop, culled to the camera, each typing the query at its own pace and flipping to results in a ripple |
| `SearchCaptions` | `f`, `lines`, `y` | dark caption pill at `y` 1168, on empty screen space under the column |

Rules that keep it working: the box always shows what the voice has already said, never ahead; every typing, delete and key frame comes from `words.json`; the column stays inside `x` 420 to 1380 so it stays in the safe band at camera scale one; captions show only for lines the screen does not spell out; keep the wall only while the camera is pulled back, it is the slowest part to render; the room props sit outside the close-up frame, so they can be skipped while the camera is close.

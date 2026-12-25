---
name: motion-red-pen
description: Make voiced red pen edit reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. One typewritten plan on cream paper lies on a dark desk; a red pen underlines the title, circles each bad line and strikes it through on the voice's word (a double strike for the worst one), writes the fix by hand on ruled lines, an APPROVED stamp lands on the sign-off line, then the page folds in thirds into an envelope that drops into an INBOX tray and gets a Mail Infra seal. Use for "let's fix your plan" hooks, mistake corrections, rewrites, before and after edits, in Hinglish or English.
---

# motion-red-pen

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The page is the argument: every typed line is something the viewer believes, every red mark is the voice correcting it, and the handwriting is the fix. New ideas need new typed lines and new handwritten fixes; the desk, paper, pen, stamp, fold and tray stay. One page for the whole reel, never a second background.

Starter: `studio/src/v4/starter-red-pen/` (composition `RedPen`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-red-pen/words.json`). Start a reel with `python3 tools/new_reel.py --from red-pen --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/39-english-red-pen/` (code in `studio/src/v4/reel39`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | `DESK` `#2A1F1A` with wood grain and a warm lamp pool | behind the page |
| Paper | `CREAM` `#F5EEDC` with grain and a soft light falloff | the page, the folded panels, the envelope |
| Type ink | `TYPE_INK` `#2A2622` | typewritten lines, each letter nudged and faded a little like a real typewriter |
| Red | `RED` `#C8202C` | every pen mark and the handwriting |
| Green | `STAMP_GREEN` `#1F8F5C` | the APPROVED stamp, the INBOX label glow |
| Brand blue | `#2870BC` | only the wax seal with the Mail Infra icon |

- Type: JetBrains Mono ExtraBold (`TYPE`, loaded by the kit) for the plan: title 70 px, lines 60 px, the sign-off label 44 px. Lora Bold Italic (`HAND`) for handwriting at 74 to 86 px. Poppins ExtraBold 92 px for the tray label. The stamp is mono 100 px.
- Motion: the pen travels between marks in 6 to 16 frames with a small lift (its shadow grows and blurs), then its tip follows each mark exactly: circles in 20 to 22 frames, strikes in 6 to 8 frames, handwriting at about 1.5 frames a letter with the tip bobbing along the baseline; the stamp slams from 190 percent in 6 frames with a camera kick; the fold takes 22 frames (bottom third up, then top third down); the envelope flap closes over 10 frames; the drop lifts 6 percent then lands 13 percent smaller with a kick.

## Layout

World coordinates equal screen coordinates at camera scale 1. The page is `PAGE` (x 100, y 250, 880 by 1450) and everything on it uses page coordinates: the title at `y` 100, the first item at 290 and 372, the second at 540 and 622, the ruled writing lines at 1004, 1129 and 1254, the sign-off at 1310. Keep the camera at scale 1.15 or less so the whole page width (and the circles) stay inside `x` 60 to 1020. The fold splits the page into thirds, so the folded packet is the middle third (world `y` 733 to 1216), exactly where the envelope appears; the INBOX tray (centre `y` 990) slides up under it.

## Components (`studio/src/v4/kits/redpen.tsx`)

| Component | Props | For |
|---|---|---|
| `Desk`, `Lamp` | | background and light |
| `deskCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the world layer (origin `0 0`) |
| `Paper`, `Paperclip` | `w`, `h` / `x`, `y` | the sheet and its clip |
| `Typed` | `x`, `y`, `text`, `size`, `weight`, `color` | a typewritten line |
| `Ink` | `path` (`d`, `at`, `dur`, `width`) or `write` (`x`, `y` baseline, `text`, `size`, `at`, `dur`) | one pen mark |
| `InkLayer` | `f`, `inks` | draws every mark up to the current frame |
| `penAt`, `Pen` | `f`, `inks`, `rest`, `exitAt` / `x`, `y`, `lift`, `show` | where the pen tip is, and the pen itself (render it inside the page group, after the page) |
| `loopPath`, `strikePath`, `underlinePath`, `arrowPath`, `checkPath` | coordinates and a seed | hand-drawn shapes for `path` marks |
| `Stamp` | `f`, `at`, `x`, `y`, `text`, `color`, `rot`, `size` | APPROVED, REJECTED, REVISED |
| `FoldPage`, `foldProgress`, `FOLD_LEN` | `f`, `foldAt`, `w`, `h`, children | the page that folds in thirds |
| `Envelope` | `f`, `at`, `w`, `h`, `sealAt` | wraps the folded page; the seal carries the Mail Infra icon |
| `InboxTray` | `f`, `at`, `y`, `h`, `label`, `glowAt` | the top-down tray with earlier delivered envelopes |
| `kick` | `f`, frames, amount | the hit on the decisive strike, the stamp and the landing |

## Scene grammar

| Scene | Job | Page | Timing |
|---|---|---|---|
| Hook | the plan to fix | close on the typed plan, the pen underlines the title | underline on the subject word |
| Mistakes | the causes | the pen circles each bad line while the voice reads it, then strikes it on "cross that out" | circle on the line's first word, strike on the verdict |
| Decisive strike | the worst mistake | a double strike, thicker, with a kick | the second stroke on the next word |
| Fix | the solution | the pen writes "Instead:" and one fix per ruled line | each write on its fix word |
| Approve | the verdict | the pen leaves, the APPROVED stamp lands on the sign-off line | stamp on "approved" |
| Payoff | the result | fold, envelope, drop into INBOX, the tray glows and the seal pops | fold 14 frames before "inbox", seal on "Mail Infra" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in editor words: edit, cross out, write this instead, approved.
- Two or three typed mistakes, each at most 22 characters per line and two lines.
- Fixes at most 18 characters each so the handwriting fits a ruled line at 86 px.
- Ask each mistake as a question, then give the verdict ("Cross that out."), so the circle and the strike get their own words.
- No numbers: write "day one", not a digit; no dates, versions or counts on the page.

## Variations

- A contract: clauses struck and initialled, a signature instead of the stamp.
- A to-do list: items struck, the last one ticked, the page torn off a pad.
- A subject line rewrite: one big typed line, rewritten three times above itself.
- A teacher's mark: a big red grade letter instead of APPROVED (letters, not numbers).
- Topics that fit: plan reviews, copy edits, checklists, myths corrected one line at a time.

## Sound

`07-sheet` under the opening page, `06-pen-short` for the underline, `07-scribble` for each circle and each handwritten line, `06-pen` for every strike (louder for the double strike, with `09-thud`), `07-stamp` for APPROVED, `07-sheet` and `06-sheet` for the fold, `06-slide` for the tray, `08-land` for the drop, `10-chime` with the seal, `14-whoosh` and `05-sting` into the end card.

## Shoot it on the desk

The marked-up plan can be laid on a photo-scanned desk with real light, shadows and a handheld camera instead of the drawn background. See "Shoot paper on a real desk" in `motion-build`. Tested: the crossed-out plan lies there, and the corrected one lands on "instead". Use a sheet 980 wide with the content moved in by 50, because the loops run past the 880 page. Lay a red pen beside it. Keep the drawn version when the moving pen is the point.

## Checks

- Every typed line and every circle stays inside `x` 60 to 1020 in every camera shot (camera scale at most 1.15).
- The pen tip is on the ink while a mark draws; it never covers the word being read for longer than the mark takes.
- Handwriting sits on its ruled line and ends before the right edge of the page.
- The stamp covers the sign-off line, never a fix.
- The fold starts only after the stamp has held for at least 15 frames.

## Pitfalls

- The composition id must not appear inside kit names: `tools/new_reel.py` replaces it everywhere in the copied code. That is why the pen component is `Pen`, not `RedPen`.
- `write` marks take the baseline as `y`; `Typed` takes the top of the line.
- `writeWidth` estimates the handwriting width from the letter count; for very wide or narrow words pass `w` so the pen tip and the reveal stay together.
- `FoldPage` renders its children three times (one per panel); keep heavy content out of it and keep filter ids unique.
- Render the page shadow from `foldProgress`, or a full-size shadow stays behind the folded packet.

---
name: motion-terminal
description: Build a voiced terminal-style reel (1080x1920, 30 fps) in Remotion with no footage. A modern dark terminal of our own design where typed commands, streamed output, split panes and DNS records tell the story in sync with the voice, shot with a 2D and 3D virtual camera (macro on the cursor, rack focus between windows, whip pan, tilted glide), ending with the block cursor growing into the cream end card. Use for Mail Infra setup, deliverability or DNS explainers in English or Hinglish, or any developer-flavoured SaaS that swaps in its own brand.json.
---

# motion-terminal

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/10-english-terminal` (composition `Terminal`, code in `studio/src/v4/reel10/`, entry `entry.ts`). Same voice pipeline as the other skills: `tools/tts.py` (Brian for English), scribe check, then `tools/space_vo.py --gap 0.45`. Render with `GL=swangle CONC=2 ENTRY=src/v4/reel10/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=31 MUSIC_DB=-11 tools/build.sh 10-english-terminal Terminal <name> <cover s>`.

## Story shape

1. Macro on the prompt: the command is typed but not run ("in one command"), camera follows the cursor at about 2.5x, then pulls back for one big Poppins and Lora overlay.
2. A second window (`check`) rises over the first, which racks out of focus (blur 16 px, brightness 0.4). Each problem prints as a red cross line on its spoken word; the camera pushes in and tracks line by line; the verdict line ends in a red `SPAM` chip plus a slammed overlay, a 14 frame red flash and a decaying shake.
3. The check window falls away, the first window racks back into focus and the Enter key lands on "Mail Infra". Output streams with spinners that resolve to green checks; the domains print as a tree.
4. The window splits into three tmux-style panes, one inbox each, with a block bar and a sparkline filling to `warm ✓`.
5. Whip pan to a `setup log` tab that keeps the earlier output dimmed above as scrollback, seen through a tilted 3D camera (rotateX 24 deg easing to 0) while TXT records stream at 3 characters per frame.
6. Limit meters start over-full in red and ease down into a green safe range, each tagged `safe`.
7. A re-check is typed, the log scrolls, six green checks cascade, a "green." overlay slams, then the final block cursor grows sideways and then vertically into the cream end card (`EndCard reveal="dissolve"`).

## Kit (`studio/src/v4/reel10/`)

| Piece | File | What it does |
|---|---|---|
| `Win`, `Tab`, `Line`, `Out`, `spin`, `K`, `MONO` | `term.tsx` | rounded window with tab bar and a tmux-like status bar; a mono line made of coloured segments with a typed character count and a solid or blinking block cursor; output lines that fade in over 3 frames; JetBrains Mono (OFL, `studio/public/fonts/10-*`) loaded with `delayRender` |
| `TYPED`, `shown`, `ENTER` | `typing.ts` | every typed string with a human gap pattern; the same schedule drives the picture and the key sounds |
| cameras, scenes, overlays, cursor wipe | `index.tsx` | `camStyle` maps a world point to screen centre with scale, roll and optional rotateX in a perspective parent; `follow()` eases the camera to each new line |
| `events.ts`, `sfx.py` | `reels/10-english-terminal/` | `bun events.ts` exports every keystroke and event frame from the TS timing, `sfx.py` synthesizes one full-length key track plus return, chime, error blip, slams, rack and whip whooshes, and writes `cues.json` |

## Rules from the blind review

- Frame the whole window rather than a deep macro: any prompt text cut by the frame edge reads as a bug. Inset the terminal 64 px and keep tabs and the status bar inside y 220 to 1650.
- Size each window to its content and hold the camera so the newest line sits low with history above; a tall window with five lines of output is dead space.
- Never replay earlier output as scrollback for a new shot; open the new tab on one dimmed line.
- Overlay type must be gone before the next window rises into its space.
- Keep the status label next to its tag on the left, so push-ins cannot clip it.
- Use one motivated top light and parallax dot layers for depth; stray coloured glows read as smudges.
- Voice pauses of 0.45 s before payoffs; key clicks low-passed and well under the voice.
- Placeholder DNS values must look finished (`include:_spf.yourbrand.co`), wrapped rather than cropped.

## Rules found while building

- Never let the camera show the window edge in a macro: give the terminal dimmed scrollback above the prompt (a previous `./send` with "replies none" also tells the story).
- Keep every line at or under 32 characters at 40 px when the camera is above 1.2x, or the line clips at the frame edge and reads as a bug. Size the camera to the longest visible line, not to the window.
- Clip each window's content to its own content box, or exiting lines slide over the tab bar.
- Text stays at 36 px or more everywhere, including tabs and the status bar; mono only for terminal text, Poppins and Lora for overlays.
- Placeholder domains only (`yourbrand.co` variants, `example.com`) and no numbers on bars, meters or sparklines.
- Typing sounds come from the same schedule as the picture (one rendered track cued at 0), so they never drift.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 10 --id <NN>-<language>-<slug> --comp TerminalNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a modern dark terminal of our own design, typed commands and streamed output in sync with the voice, split panes and DNS records, a virtual camera with macro and rack focus.
- Change for the new idea: the commands, their output lines, the panes, the final success state.
- Scene grammar: command hook; output showing the problem; a pane for each cause; the fix commands; green success; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 sentences that can be commands or output lines; at most 50 words.
- Variations: theme colours, prompt style, pane layout.
- Fits: technical setups, checks, automation stories.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

## Premium kit

`studio/src/v4/kits/night-terminal-pro.tsx` turns the terminal into a place: one laptop on a desk in an empty office at night, one desk lamp, city lights through the window. The camera pushes into the laptop until the terminal window fills the frame, the story is told in huge monospace output, and the ending leaves the terminal only to close the lid and come back to it. Built on `kits/premium.tsx`; mono type is JetBrains Mono as `MONO`.

Example reel: `studio/src/v4/reel81/` (composition `NobodyReplying`). Start a new reel by copying that folder, pointing `timing.ts` at the new `words.json`, and rewriting the two screen components in `index.tsx`.

### World and camera

The scene is one world in pixels where the terminal window sits at `WIN` (x 40 to 1040, y 150 to 1340). At camera scale 1 the window fills the frame with 40 px margins and the backlit keyboard fills the bottom of the frame; at about 0.36 the whole desk is in view. Move the camera with log-scale zoom keys (see `camPath` in the example) and `worldStyle(cam, shake)`. The office background is a separate layer that scales a third as much, for parallax.

| Component | Props | What it is |
|---|---|---|
| `OfficeBack` | `f`, `dawn` | window wall with mullions, empty desks in silhouette, and `CityWindow` behind: skyline with lit windows, blinking aircraft lights, street bokeh. `dawn` 0 to 1 moves night to morning |
| `DeskTop`, `DeskLamp` | `dawn`, `lamp`, `screen` / `on` | desk surface with the lamp pool and the cool screen spill; an architect lamp with a soft light cone, key light from the top left |
| `Laptop` | `lid`, `screen`, `dawn`, `lamp`, `keyLit`, children | perspective keyboard deck drawn with `projDesk`, keys that light and press from `keyGlow`, and a real 3D lid: `lid` 0 is open, `LID_SHUT` is closed on the deck; children render on the display in world coordinates |
| `TermWindow` | `title`, `tint`, children | the terminal window with one tab; children are clipped below the tab bar |
| `Typed`, `BlockCursor`, `PromptMark` | text, count, size | typed mono text with a solid cursor while typing and a blinking block when idle; `humanTimes` gives a human key rhythm, `shownAt` the count |
| `CheckRow` | `label`, `at`, `doneAt`, `result`, `tone`, `stallAt`, `stopAt` | spinner, label, dotted leader and an inverse result chip; it can stall and fall silent before the result |
| `DepTree` | `root`, `kids`, reveal and spread frames | a dependency tree: children appear, the trunk joins them to the root, then a red flag on one child climbs to the root and runs down to every other child |
| `MailinfraPanel` | `domains` with `at`, `len`, `recordsAt` | the product panel with the logo: each domain provisions with a block progress bar that turns into its spf, dkim and dmarc ticks |
| `WarmupRow`, `BlockBar` | `p`, `done` | a slow amber block bar with no numbers; green when done |
| `PhoneOnDesk` | `wake`, `cardAt`, notification text | a top-down phone on a sunlit desk that lights up and receives a notification |
| `NightCaptions` | `lines` | caption pill under the terminal content; hide it while the terminal shows the same words |

### Scene grammar

Wide desk with the problem already on the screen (a big red result chip), push in, type the question, checks pass one by one, the decisive check stalls, the cause draws itself as a tree and turns red, a short fix command, the panel provisions and ticks, pull back and close the lid, a time change in the light, the outcome on a second device, then open the lid on the call to action as the terminal's last output at hero size.

### Checks

- Terminal lines at 56 px or more; a 920 px text column holds about 25 characters at 60 px, so split long output into rows instead of shrinking it.
- Keep terminal content above y 1220 so the caption pill and the platform overlay never cover it.
- Progress is block cells and ticks only, never digits; key caps carry no legends.
- The lid is the only 3D element; keep it at 0 while text must be read so it renders flat and sharp.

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

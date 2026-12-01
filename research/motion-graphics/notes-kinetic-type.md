# Kinetic typography notes for the mailinfra reel skill

Target: vertical 1080x1920, 30 fps, Remotion/React, navy backgrounds, Poppins body, Lora Italic accent words, voiceover-driven.
Conventions below: `f` = frames at 30 fps (1 s = 30 f). "Source" numbers are what the tutorial states; "Translation" numbers are my conversion into a Remotion value when the video gave only a feel or an After Effects setting.

## 1. Sources

| id | channel | title | url | what it covers |
|---|---|---|---|---|
| UahA-6QYfC0 | Motion Nations | Typography Motion Graphics Animation in After Effects, Kinetic Typography | https://www.youtube.com/watch?v=UahA-6QYfC0 | Masked word reveals, one shared ease curve, a 3D null acting as a camera that rotates/scales to each new word, anchor placement, ending zoom into a letter |
| PrEdG3pX44I | Tarik, Video Editor | How to Edit VIRAL Short Form Motion Graphic Reels in After Effects | https://www.youtube.com/watch?v=PrEdG3pX44I | Full 1080x1920 reel on a voiceover: captions timed to spoken words, size hierarchy, circular reveal transitions, ripple pulses, list stacking, frame counts for fades, glow, grain, camera on a drawn line |
| Cz-GcIITNrs | Joshua Craigie | 10 Motion Design Principles Every Animator Needs | https://www.youtube.com/watch?v=Cz-GcIITNrs | Timing/spacing, easing types, weight, anticipation, arcs, squash/stretch, follow-through, exaggeration, secondary motion, appeal |
| f393grXJn9E | MoSidd | Full Remotion Tutorial to Create Insane Motion Graphics | https://www.youtube.com/watch?v=f393grXJn9E | Remotion basics (frames, props panel), prompt structure by section, staggered bars, easing comparison, div-as-camera with scale 1 to 2.8 and holds, voiceover-first reel where each line is a scene, blur burst, texture overlays |
| MAhkbZHcbLA | Zinho Automates | Create Motion Graphics with Claude Code + Remotion | https://www.youtube.com/watch?v=MAhkbZHcbLA | Prompting tips (exact durations, brand assets, vibe words, aspect ratio, scene-by-scene), mistakes (too much in one prompt, not iterating), limits |
| Phhp1fosMuY | Tool Drop | Gemini Skills: I Rebuilt Any Motion Graphic in My Own Style | https://www.youtube.com/watch?v=Phhp1fosMuY | Decode a reference clip into a style file, separate brand file, a skill that merges style + brand + script, plan-before-build with reading-time check, test render, scored comparison loop |

## 2. Rules

### 2.1 Entrances and exits

1. **Reveal words through a mask, not a fade.** Text slides into its final spot from just outside a box that clips it, so it appears to rise out of an invisible slot. Source: UahA-6QYfC0 [01:22]-[02:10]. Translation: travel = 100-110% of line height (about 130-150 px for a 120 px Poppins line), 10-14 f. Remotion: wrapper `overflow: hidden; display: inline-block; line-height: 1.1`, child `translateY(interpolate(p, [0,1], [110, 0]))%` where `p` is an eased 0..1 progress. Pad the wrapper bottom by ~0.15em so descenders are not cut, and add no opacity change.
2. **Vary the entry direction per word, keep the curve identical.** The second word came from the side while the first came from the top, but both used the same ease. Source: UahA-6QYfC0 [03:12]-[03:43]. Translation: alternate up / left / scale-from-0 across a page; never mix curves. Remotion: one shared `ease` constant imported by every component.
3. **Scale-from-zero entries need a deliberate anchor.** Set the pivot to the edge the word should grow from (top, left) so it unfolds from a side rather than the center. Source: UahA-6QYfC0 [05:40], [06:29], [10:43]. Remotion: `transformOrigin: 'left center'` or `'top left'`, `scale` 0 to 1 over 12-15 f with ease-out.
4. **Stagger siblings by a few frames.** Bars, list items and particles start a few frames after the previous one, never together. Source: f393grXJn9E [08:20]; PrEdG3pX44I [18:46] (some elements start a few frames earlier, some later). Translation: 2-4 f per word inside a phrase, 4-6 f per list item. Remotion: `delay = i * 3`, `spring({frame: frame - delay, fps, ...})`.
5. **Pop-in with a ripple ghost.** Duplicate the card 3 f later, scale it 100% to 125% while opacity goes 100 to 0 over 13 f. Gives a sonar pulse on arrival. Source: PrEdG3pX44I [08:03]. Remotion: absolutely positioned copy, `interpolate(frame - start - 3, [0, 13], [1, 1.25])` and `[1, 0]` opacity, both clamped.
6. **Short jump on arrival.** A bounce preset shortened by about 3 f made each list card land with a small hop. Source: PrEdG3pX44I [08:54]. Translation: total hop 8-10 f, peak offset 12-18 px. Remotion: `spring({ config: { damping: 12, stiffness: 180 } })` on translateY, or a two-key interpolate up then down.
7. **Fade-ins of supporting elements: 9-16 f; fade-outs of a whole scene: about 7 f, then unmount.** Source: PrEdG3pX44I [13:56] (16 f), [18:46] (9 f), [14:12] (7 f out then cut). Remotion: wrap each page in `<Sequence from durationInFrames>` so it unmounts after its exit; exit opacity `interpolate(frame, [end-7, end], [1, 0])`.
8. **Exits are faster than entrances.** Implied by the 7 f scene-out versus 9-16 f fades in (PrEdG3pX44I [14:12], [13:56]). Translation: exit = 50-70% of entrance length, ease-in rather than ease-out. Remotion: `Easing.in(Easing.cubic)` for exits.
9. **Use anticipation sparingly.** A small pull back before a move makes it read as intentional; a few frames is enough. Source: Cz-GcIITNrs [01:54]. Translation: 3-4 f, 8-15 px opposite to travel, only on hero words or the logo. Remotion: interpolate `[0, 4, 16]` to `[0, -12, target]`.

### 2.2 Easing and spring feel

10. **Never linear for position or scale.** Linear looks robotic; ease-out starts fast and settles, ease-in-out is smoothest. Source: Cz-GcIITNrs [00:48]-[01:22]; f393grXJn9E [10:14]-[10:30]. Remotion: default curve `Easing.bezier(0.16, 1, 0.3, 1)` (expo-out style, matches the steep "pull handles in" speed graphs in UahA-6QYfC0 [07:17]); `Easing.inOut(Easing.cubic)` for stage/camera moves.
11. **One curve for the whole piece.** The tutorial copies the exact same speed graph onto every keyframe pair. Source: UahA-6QYfC0 [03:27], [07:17], [09:08], [11:30]. Remotion: export `EASE_IN`, `EASE_STAGE`, `SPRING_POP` from one `motion.ts`; components may not define their own.
12. **Spring pop reads cartoonish; keep it out of editorial or B2B pieces.** Source: f393grXJn9E [10:30]-[10:46]. Translation: for this brand default to critically damped springs, `config: { damping: 200 }` (no overshoot, settles in ~20-25 f), and allow mild overshoot (`damping: 14, stiffness: 160`, about 3-6% overshoot) only on one hero number or the CTA.
13. **Weight changes timing.** Light things are snappy and bounce more; heavy things move slower and barely bounce. Source: Cz-GcIITNrs [01:22]. Translation: small labels 8-10 f, headline words 12-15 f, full-screen cards and stage moves 20-30 f. Remotion: add `mass: 1` to `mass: 2` in spring config for big elements.
14. **Follow-through: not everything stops on the same frame.** Overlap the settle of children after the parent stops. Source: Cz-GcIITNrs [02:57]-[03:30]. Remotion: child spring delayed 2-3 f with slightly lower damping than the parent.
15. **Squash/stretch and exaggeration are seasoning.** Effective when subtle, out of place when overdone. Source: Cz-GcIITNrs [02:41], [03:30]. Translation: max 4-6% non-uniform scale on impact; skip on text glyphs.
16. **Ambient drift on decorative shapes.** Background orbs get a slow wiggle so the frame is never dead. Source: PrEdG3pX44I [06:44] (1.8 Hz, 12 px), [18:46] (1.2 Hz, 30 px). Remotion: `noise2D` from `@remotion/noise` on `frame / 30 * freq`, amplitude 10-30 px; never on body text.

### 2.3 Pacing and sync to voice

17. **Each word or phrase appears exactly when it is spoken.** A static page of all captions felt flat; revealing them one by one at their spoken word fixed it. Source: PrEdG3pX44I [04:00]-[04:17]; UahA-6QYfC0 [02:25]. Translation: entrance lands on the word onset; start the move 2-3 f before onset so the word is readable as it is heard. Remotion: derive `from` frames from word-level timestamps (`@remotion/captions` / Whisper JSON), `startFrame = Math.round(onsetSec * 30) - 2`.
18. **Speed of the move follows the speed of speech.** Quick words get quick moves; drawn-out words get slower ones. Source: UahA-6QYfC0 [02:25]-[02:42]. Translation: entrance length = clamp(spoken word duration, 6 f, 18 f).
19. **Voiceover first, then one scene per VO line.** The script is iterated 2-3 times before any animation; each sentence becomes its own scene. Source: f393grXJn9E [15:24]-[15:57]. Remotion: a `scenes[]` array where each entry has `{text, startFrame, endFrame, accentWords}` computed from the VO alignment.
20. **Readability budget: 20-25 words per 10 s.** More than that cannot be read; 8 words in one short scene was too fast. Source: Phhp1fosMuY [03:03], [03:53]-[04:09]. Translation: about 2-2.5 words/s, so plan at least 12-15 f of screen time per word on a page, max 3-5 words per page, no page shorter than ~40 f.
21. **Hold at each stop.** In the timeline piece each stop holds about 1.5 s before moving on. Source: f393grXJn9E [11:55]-[12:11]. Translation: 45 f hold after a key word or stat finishes animating; shorter (20-30 f) for connective phrases.
22. **List items keyed to the spoken step.** Steps appear about 1 s apart, each stacked below the previous, shifting a few frames after the word. Source: PrEdG3pX44I [09:11]-[09:42]. Remotion: map `items[i].startFrame` to VO onsets, `translateY = i * rowGap` with rowGap about 180-220 px on 1920 tall.
23. **Specify motion in frames or seconds, not adjectives.** Source: f393grXJn9E [05:05]; MAhkbZHcbLA [07:44]-[08:01]. Applies to the skill: every beat in the plan names start frame and duration.

### 2.4 Hierarchy and layout

24. **One word per page is huge.** The number word was made far bigger than its neighbors; other words sized down. Source: PrEdG3pX44I [03:29]-[03:45]; UahA-6QYfC0 [08:19]. Translation: base caption ~100 px, hero word 1.8-2.5x (180-240 px), connective words 0.6-0.7x (60-70 px). Tarik's numbers: caption 100 [03:14], card text 70 [07:47], punch word 180 [26:24]. Remotion: Poppins 600-800 for hero, Lora Italic for the accent word at ~1.1x the size of surrounding Poppins to compensate for its smaller x-height.
25. **Highlight the key term with a color sweep.** A marker-style block behind the word lands with each title. Source: f393grXJn9E [07:14], [13:00]. Remotion: absolutely positioned span behind the word, `scaleX` 0 to 1 from `transformOrigin: left`, 8-10 f, starting 3-4 f after the word lands; brand accent color at 85-100% opacity.
26. **Stay inside title/action safe.** Guides were on for every layout. Source: PrEdG3pX44I [00:50], [02:58]. Translation for 1080x1920 reels: keep text inside x 90-990 and y 250-1550 (leaves room for platform UI at top and caption/CTA area at bottom).
27. **Rounded cards for list content.** Cards with roundness 65-80 and a subtle edge light. Source: PrEdG3pX44I [07:00], [24:31], [25:02]. Remotion: `borderRadius: 40-56px`, 1-2 px top border in a lighter navy, inner gradient two navy steps apart.
28. **Background: radial dark blue to near black, plus a soft vignette.** Source: PrEdG3pX44I [05:23] (radial ramp, center dark blue, edge almost black), [02:58] (grid masked with feather 400 at 50% opacity). Remotion: `radial-gradient(circle at 50% 45%, #13254a 0%, #070d1c 75%)`; optional grid div with `mask-image: radial-gradient(...)` at 0.3-0.5 opacity.
29. **Unify the look with grain and a single tint.** Noise amount 12 monochrome, a tritone pass so all colors sit in one palette. Source: PrEdG3pX44I [11:03]-[11:19]; f393grXJn9E [10:46], [18:07]. Remotion: full-frame SVG `feTurbulence` or a grain PNG at 4-6% opacity, `mix-blend-mode: overlay`, re-seeded every 2 f.
30. **Halftone or a shared filter to unify mismatched assets; offset drop shadow to lift them off the page.** Source: f393grXJn9E [13:32]-[14:22]. Remotion: CSS `filter` stack applied to every icon/logo; `box-shadow: 12px 12px 0 rgba(0,0,0,.35)`.

### 2.5 Camera and stage motion

31. **Parent all text to one stage and move the stage.** A null/camera rotates, scales and translates so each new word swings into the center while previous words drift out of frame. Source: UahA-6QYfC0 [03:43]-[04:50], [07:17]-[09:08]. Remotion: one `<div style={{transform: \`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)\`}}>` holding all words; animate x/y/s/r between keyframes per word with `EASE_STAGE` over 15-24 f. Lay words out like a crossword (rotated 90 deg, side by side) in stage coordinates.
32. **Remotion has no camera; the camera is a div.** Start wide, punch in (scale 1 to 2.8), then move the container between stops. Source: f393grXJn9E [12:26]-[13:00]. Remotion: as above; keep `transformOrigin` at the stage center and compute translate so the target word's center lands at (540, 960).
33. **Slow push, then accelerate.** Scale 1 to 1.16 slowly, then rip to 6.8x over about 30 f (frames 46-76) to fly through an object into the next scene. Source: f393grXJn9E [16:14]-[16:45], [18:41]. Translation: ambient push 1.00 to 1.04-1.08 across a whole page (barely felt), and a fast zoom-through only at section changes. Remotion: `interpolate(frame, [0, 45, 75], [1, 1.16, 6.8], {easing: Easing.in(Easing.cubic)})`.
34. **Blur burst at the fastest moment.** Blur ramps 0 to ~9 px and back, peaking when velocity peaks. Source: f393grXJn9E [17:01], [19:14]. Also motion blur on all moving layers, PrEdG3pX44I [06:27]. Remotion: `filter: blur(${interpolate(frame,[54,61,72],[0,9,0])}px)`, or `<CameraMotionBlur samples={6}>` from `@remotion/motion-blur` on fast moves only (cost is render time).
35. **Background keeps breathing.** Grid scales 100% to 150% over 5 s under the content. Source: PrEdG3pX44I [02:42]. Remotion: background layer `scale = interpolate(frame, [0, 150], [1, 1.5])` linear is fine here because it never stops on screen.
36. **Dramatic end: zoom deep into one letter.** Source: UahA-6QYfC0 [12:59]-[13:15]. Remotion: stage scale to 6-10x with origin on the glyph, 20-25 f, ease-in, cut to next page at peak.
37. **Camera travels along a line as it draws.** Trim-path line draws over 4 s while the camera follows its head. Source: PrEdG3pX44I [26:07], [27:45]-[28:00]. Remotion: SVG path with `strokeDasharray` = length, `strokeDashoffset` animated; use `getPointAtLength` from `@remotion/paths` to drive stage translate.

### 2.6 Transitions between pages

38. **Circular reveal of the next background.** A small circle mask expands to cover the frame in 12 f with a soft edge (feather 200), while the hero object scales down in sync. Source: PrEdG3pX44I [05:40]-[06:11]. Remotion: next page with `clipPath: circle(${r}px at 540px 960px)`, r from 0 to 1100 over 12 f with ease-in-out; soften with a blurred radial mask if needed.
39. **Scale-down entry for a new scene.** Hero shape enters at 240% and settles to 100% over ~30 f while opacity goes 0 to 100. Source: PrEdG3pX44I [15:17]-[15:51]. Remotion: `scale = interpolate(p, [0,1], [2.4, 1])` with expo-out; good as a section opener.
40. **Supporting glow arrives with the new scene in 5 f.** Source: PrEdG3pX44I [13:24]. Remotion: glow layer opacity 0 to 1 over 5 f at the cut.
41. **Glitch only at a hard narrative turn.** Used once, at the final scene. Source: PrEdG3pX44I [28:15]. Translation: max one per reel, 6-8 f.
42. **Portal / weld trick.** Two elements travel as one through the zoom, then separate at a set frame. Source: f393grXJn9E [16:45]-[17:01], [18:58]. Remotion: same transform for both until frame N, then the outer one continues while the inner one springs to its own rest.

### 2.7 Sound sync

43. **Sound effects ship as separate stems and are generated per hit.** The workflow builds SFX and music in code and exports them separately for mixing. Source: Phhp1fosMuY [06:18]-[06:34]. Remotion: `<Audio src={whoosh} startFrom...>` inside the same `<Sequence>` as the visual it belongs to, so moving the scene moves the sound.
44. **Motion events align to audio events.** Captions on spoken words, and visual emotion (a ball repositioned every 6 f) mirrors the mood of the line. Source: PrEdG3pX44I [04:17], [16:40]-[16:55]. Translation: whoosh starts 2-3 f before a stage move, pop/tick lands on the frame the word reaches rest, riser ends exactly on a section cut. Keep SFX 12-18 dB under the VO.
45. **Brand file decides whether there is SFX and music at all.** Source: Phhp1fosMuY [01:22]-[01:39]. Put a `sound: {sfx: bool, music: bool}` switch in the skill input.

### 2.8 Mistakes to avoid

46. All captions present from frame 0: static and dead. Reveal on the word (PrEdG3pX44I [04:00]).
47. Different ease curves per element: looks unplanned (UahA-6QYfC0 [03:27]).
48. Linear moves (Cz-GcIITNrs [01:05]; f393grXJn9E [10:14]).
49. Bouncy springs on editorial content (f393grXJn9E [10:30]).
50. Too many words per scene; animation looks good but cannot be read (Phhp1fosMuY [03:53]-[04:09]).
51. Leaving finished scene layers alive under the next scene: fade 7 f and unmount (PrEdG3pX44I [14:12]).
52. Asking for a whole 30 s, 10-scene video in one prompt (MAhkbZHcbLA [11:02]-[11:18]).
53. Accepting the first render; the first pass is around 80% (MAhkbZHcbLA [11:18]-[11:50]).
54. Running the big build before a 10 s smoke test render (Phhp1fosMuY [05:47]-[06:03]).
55. Overdoing squash/stretch or exaggeration (Cz-GcIITNrs [02:41], [03:30]).
56. Expecting complex physical effects (shattering glass, spinning balls) from code; text and light styles translate best (Phhp1fosMuY [07:54]-[08:10]; MAhkbZHcbLA [11:50]).

## 3. Skill and prompt structure from the AI-tool videos

**Separate three inputs** (Phhp1fosMuY [00:49]-[02:45]):
- A *style file* decoded from a 10-20 s reference: every scene, how each element enters and leaves, palette, sound. Kept as Markdown so headings and lists survive.
- A *brand file*, filled once: colors, Google font, SFX yes/no, music yes/no.
- The *script* for this video.
The skill is a translator that reads all three and writes the exact build request, so the builder never has to guess which colors are the reference's and which are the brand's.

**Request form fields** (Phhp1fosMuY [03:03]-[03:37]): style file name, script, total duration, number of scenes (or let the planner pick), words to highlight, extra ideas (or "none").

**Plan before build** (Phhp1fosMuY [03:37]-[04:42]): the planner outputs per scene its timing, on-screen text, which part of the reference it reproduces, what it dropped and why, and a reading-time check. Only an approved plan becomes the build prompt. Planning is cheap; a broken built scene costs real budget.

**Prompt sections for one composition** (f393grXJn9E [06:59]-[08:37], [18:24]-[19:33]):
- Build/format: what it is, style reference, size, fps.
- Copy: exact text, which word gets the highlight treatment and how.
- Data: exact values (inline or attached).
- Assets: where files live, which are cutouts.
- Colors: base palette plus the one emphasized element.
- Motion: order of arrival, stagger, frame ranges for each phase, easing.
- Texture: grain, blur burst frames, stepped frame rate if any.
Leave fine numbers adjustable through Remotion props (Zod schema) so they can be tuned in Studio instead of re-prompted (f393grXJn9E [06:09]-[06:26], [19:14]).

**Tips** (MAhkbZHcbLA [07:44]-[09:25]): give exact durations instead of adjectives; point at brand assets by path; name the vibe (here: corporate, calm, precise); state aspect ratio up front; describe scene by scene.

**Build-loop hygiene**: smoke test 10 s render first (Phhp1fosMuY [05:47]); build each animation as a reusable component so the next video in the same style is cheaper (Phhp1fosMuY [06:18], [08:10]); inspect stills like a designer before the final render (Phhp1fosMuY [06:34]); compare against the reference on motion and layout only, score 1-10, fix the listed gaps, stop at 8 or after about 2 passes (Phhp1fosMuY [06:50]-[07:38]); iterate past the first 80% draft (MAhkbZHcbLA [11:18]).

Implied skill outline for mailinfra: (1) inputs: VO audio + word timestamps, script, brand tokens, sound switches; (2) planning step producing a scene table with frames, words per page, hero word, accent (Lora Italic) word, entry type, camera move, transition, SFX cue; (3) a reading-time and safe-area lint on that table; (4) a shared `motion.ts` with curves, springs and durations; (5) component library (MaskReveal, HeroWord, AccentWord, HighlightSweep, Stage, CircleReveal, RippleCard); (6) still checks at key frames, then full render; (7) critique pass.

## 4. Top 10 rules by visual impact

1. Reveal each word or phrase on its spoken onset, never all at once (PrEdG3pX44I [04:17]). Start 2-3 f early.
2. Masked slide-up reveals via `overflow: hidden`, 10-14 f, 100-110% line height travel (UahA-6QYfC0 [01:22]).
3. One huge hero word per page at 1.8-2.5x the base size; connective words at 0.6-0.7x (PrEdG3pX44I [03:29]).
4. A single shared expo-out curve for every move; no linear, no cartoon springs (UahA-6QYfC0 [03:27]; f393grXJn9E [10:30]).
5. Move a stage div between words (translate/scale/rotate, 15-24 f) so the frame itself travels (UahA-6QYfC0 [04:15]; f393grXJn9E [12:26]).
6. Readability cap: 20-25 words per 10 s, 3-5 words per page, hold key stats about 45 f (Phhp1fosMuY [03:03]; f393grXJn9E [12:11]).
7. Stagger siblings by 2-4 f per word, 4-6 f per list item (f393grXJn9E [08:20]).
8. Page changes via a 12 f circular reveal or a scale-through zoom with a 0-9 px blur burst at peak speed (PrEdG3pX44I [05:56]; f393grXJn9E [19:14]).
9. Accent highlight sweep behind the key term, 8-10 f from the left, 3-4 f after it lands (f393grXJn9E [13:00]).
10. Living background: radial navy gradient, slow 1.0 to 1.5 grid drift or subtle push, 4-6% grain, ambient wiggle on decorative shapes only (PrEdG3pX44I [02:42], [05:23], [11:19]).

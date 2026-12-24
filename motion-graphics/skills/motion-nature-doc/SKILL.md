---
name: motion-nature-doc
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a wildlife documentary at dawn on a painted savannah, drawn in code with no footage. Golden haze, a huge long-lens sun, heat shimmer on the far hills, thin letterbox bars, a herd of envelope creatures, a sleek big cat predator with camera-lens eyes, documentary lower thirds and subtitles, a slow-motion pounce, a time-lapse of days, a water hole, and the call to action as the film's end title. Use for "the reckless one gets caught, the patient herd makes it" stories told with a deadpan narrator.
---

# motion-nature-doc

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The documentary is the argument. The narrator describes behaviour, the picture shows it, and nature decides who survives. The first half follows one reckless individual that rushes ahead alone and is taken by the predator, dropping everything it carried. The second half follows the patient herd that travels in small groups, slowly, a little further each day, while the precious one rests in the shade, until they reach the water hole and something remarkable happens. With the sound off the viewer still follows it, because the lower thirds name each animal, the tags name each group and the outcome lands on screen.

The device is the argument `device` of this skill: any story that can be told as animals behaving on a plain. What varies per story is the cast (who is the herd, who is the predator, what they carry), the lower thirds and tags, and the outcome at the water hole. The sky, plain, grass, lens, letterbox and documentary type stay.

## Start a new reel

1. Copy `studio/src/v4/reel133/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `YOUNG`, `SEND`, `MISTAKE`, `WATCH`, `THERE`, `FALL`, `INVOICE`, `ELDER`, `HERD`, `MAIN`, `WATER`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` and `STARTS` for the captions.
3. Edit the scenes in `index.tsx` (one component per shot, picked by `scene(f)`), the lower third and tag texts, the reply card and field card rows, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/133-english-nature-doc/` (composition `TheHerd`, code in `studio/src/v4/reel133`, kit `studio/src/v4/kits/nature-doc-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Dawn sky | `N.skyTop` `#2A1A2E` to `N.skyMid`, `N.skyLow`, `N.skyHorizon` | every sky; `skyColors({ dusk, night })` shifts it for dusk and the time-lapse |
| Sun | `N.sun`, `N.glow` | one huge long-lens disc low on the left with haze bars across it; it is the key light, so every shadow falls down and right |
| Plain | `N.hillFar`, `N.hillMid`, `N.ground`, `N.grass`, `N.grassLight`, `N.grassDeep` | hills with heat shimmer, golden ground, lit grass with a warm rim `N.rim` |
| Herd | `N.env`, `N.elder`, `N.leg`, `N.horn` | envelope creatures: cream envelope bodies with a flap V, slender legs, small heads with horns |
| Predator | `N.cat`, `N.catLight`, `N.catSpot`, lens rings in `N.lens` and `nd-metal` | the Spam Filter: slate big cat with rosettes and camera-lens eyes |
| Verdict | `N.red` red lens glow, claw marks, SPAM stamp; `N.green` Replied and Healthy pills, calm green lens glow | the only bold accents |
| Documentary type | `N.gold` rule and sub lines, plates in near-black umber at 0.9 | lower thirds, tags, day title, subtitles, end title |
| Product | `N.brand` `#2870BC` | only the warm-up toggle on the Mailinfra field card |

- Type: Geist 600 to 720 everywhere (lower third titles 84 px, tags 50 px, subtitles 56 px, reply body 82 px, end title 196 px); Instrument Serif italic for sub lines ("the young domain"), the day title, "field notes" and the accent word "works.". Two families per frame, no Inter.
- Light: the sun is the key light, placed top left of the plain; creatures carry a warm rim on their top edges; a screen-blended `Haze` sits on the sun; `Vignette` and `Grain` on top; thin black `Letterbox` bars top and bottom.
- Motion: long-lens shots, a slow camera push of three to eight percent per shot, hard cuts between shots on the voice; creatures walk, run and prance from a phase value; slow motion is a slower phase and slower particles; shake only on the pounce and the stamp.

## Layout

- Each shot is an SVG `Stage` with parallax `Layer`s: sky at depth 0.15, far hills at 0.3 (shimmer or blur), ground at 0.55, mid grass at 0.7 to 0.85, subjects at 1, foreground grass at 1.15. A layer with depth `d` moves `d` times the camera.
- The subject stands on a ground line between y 1220 and 1330, so its head and the action sit inside y 270 to 1300; the foreground field (lit ground plus two blade layers) fills the frame to the bottom edge and covers the feet.
- Herd shots are long-lens close-ups, never a thin band of small animals: the nearest group is at least a third of the frame wide and cropped by the bottom and sides, the middle group fills the centre, the far group sits just under the tags, and the resting predator fills a bottom corner. The resting hero fills the lower half of its shot.
- Group tags are 100 px Geist on solid plates, stacked as rows from y 450 to 960 with their pointer lines drawn under every plate (`DocTag` with `part="line"` first, then `part="box"`).
- Lower thirds, the slow motion tag and the day title sit top left at y 290 to 300. Group tags float at fixed screen spots with a pointer line to the animal (`toScreen`). Subtitles sit at y 1192. Hero cards (reply, field card) span x 70 to 1010 from y 300 to about 1000. The end title is centred from y 330.

## Components (`studio/src/v4/kits/nature-doc-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Stage` | `f`, `shake` | the SVG frame with shared filters (shimmer, blurs) and gradients |
| `Layer`, `track`, `toScreen`, `Cam` | `cam`, `d`, `filter` | parallax camera layers and screen positions for overlays |
| `Sky`, `skyColors` | `horizon`, `sun`, `tone` (`dusk`, `night`), `sunUp` | the dawn sky with the long-lens sun, haze bars and night stars |
| `Hills`, `Ground`, `Acacia` | `seed`, `y`, `amp`, `color`; `top`, `bottom`, `streaks` | the plain and its trees |
| `Grass` | `seed`, `n`, `y0`, `y1`, `h`, `colors`, `rim`, `sway`, `tall` | swaying blade fields; `tall(x)` shortens blades in front of a face |
| `Grazer`, `GrazerMode`, `Pack` | `mode` (`walk`, `run`, `stand`, `rest`, `prance`), `phase`, `elder`, `head`, `rot`, `shade`, `seal`, `pack` | an envelope creature: young or elder, a wax seal, a stack of letters and an invoice on its back, a silhouette amount |
| `Filter`, `CAT`, `mixCat`, `stalkCycle`, `CatPose` | `pose`, `glow`, `focus`, `calm` | the predator in side view: stand, stalk, crouch, leap, rest, blended and cycled |
| `FilterFace`, `LensEye` | `glow`, `focus`, `open`, `calm` | the predator's face with two lens eyes whose apertures focus |
| `Letter`, `Kestrel`, `Reed`, `Water` | `x`, `y`, `s`, `r`; `flap`, `perch`, `card`; `sunX`, `tone` | flying letters, the bird that brings the reply, reeds and the water hole with sun glitter |
| `InvoiceSheet` | `claw`, `stamp`, `to`, `from` | the dropped invoice with three red claw marks and a solid SPAM stamp |
| `LowerThird`, `DocTag`, `SlowTag`, `DayTitle` | `title`, `sub`; `text`, `x`, `y`, `tx`, `ty`; `days` | documentary graphics |
| `ReplyCard`, `FieldCard`, `EndTitle` | `name`, `org`, `subject`, `body`; `rows`, `warmAt`, `mainAt`; `startAt`, `urlAt`, `payAt` | the outcome, the Mailinfra field notes card and the end title call to action |
| `DocCaptions`, `CaptionLine` | `lines` | dark subtitle pill with word-by-word highlight |
| `Haze`, `Letterbox`, `Shadow`, `shakeAt`, `mix` | | finish and helpers |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Hook | tension at frame 0 | the herd tiny on the ridge against the sun, the predator's lens eyes glowing in the foreground grass, the film's title | eyes already open on frame 0, one blink |
| Individual | meet the hero | long lens on the young one with its pack, lower third with its name | prances on the eager word |
| Mistake | the cause | it sprints ahead alone and its letters burst into the sky at once | the burst on "all at once" |
| Predator | the threat | extreme close-up, apertures snap; then the cat stalks with a lower third | apertures on the warning word |
| Pounce | decisive event | crouch, haunch wiggle, launch; hard cut to slow motion: impact, tumble, letters scatter and fall | launch on the last word of the line, impact on "falls" |
| Damage | what it costs | the invoice drops into the grass, claw marks, SPAM stamp | stamp on the damage word |
| Elders | the turn | long lens on an elder, lower third | on "older" |
| Herd | the fix | three groups at three depths with domain tags, calm predator, a time-lapse of days with the day title | one tag per name, one day per phrase |
| Rest | what stays safe | the precious one resting in the shade, guards walk in | on "protected" |
| Water hole | the outcome | the herd drinks, the kestrel brings the reply card | the card on "reply", hold 36 frames or more |
| Field notes | product | the Mailinfra field card with Healthy rows | brand word |
| End title | call to action | dusk silhouettes, the predator asleep, the end title | each line on its word, hold to the end |

## Writing a script for this style

- 90 to 110 words in a calm, dry narrator's voice, present tense, short sentences: "Dawn on the open inbox.", "It's a mistake.", "And there it is.", "Remarkable."
- Name the predator and its rule early ("always watching for the one that rushes"), so the pounce feels inevitable.
- Lower third titles at most 16 characters, sub lines at most 26, tags at most 18.
- The reply fits the world and still means business ("Spotted this. Let's talk?"); never reuse a reply from another reel.
- No digits anywhere: days are words with dots, amounts are letters on a back.

## Variations

- Night shoot: `tone={{ night: 0.8 }}`, a moon instead of the sun, the predator's eyes as the only colour.
- Underwater: the same grammar with a reef, a school of letter fish and a shark filter.
- Arctic: white plain, a lone young seal and a polar filter, the floe as the inbox.
- Migration map: a documentary map insert with a dotted route for the time-lapse.
- Other topics: a startup herd and an investor predator, job seekers at a career fair, any "slow and together beats fast and alone" story.

## Sound

Room tone from the start, `r6-whoosh` on each shot cut, `r6-click` on lower thirds, `r6-send` on the letter stream and burst, `r6-toggle-1` on the lens focus, `r6-riser-1` into the launch, `r6-thud-2` plus `r6-spam-1` on the impact, `r6-thud-1` plus `r6-spam-2` on the SPAM stamp, `r6-pop` per group tag, `r6-check` per day and field row, `r6-msg-sent-1` plus `r6-notify-1` when the reply lands, `r6-pop` per end title line.

## Checks

- The sun stays top left of the plain in every shot and every shadow falls down and right.
- The lower half is a lit, detailed field in every shot: never a flat dark band.
- Lower thirds, tags and cards never collide with the subtitles at y 1192; subtitles hide during the end title.
- The predator never pounces on the herd; in the second half its eyes are calm green.
- No digits on screen, no real documentary channel look-alike, no real animal photograph.

## Pitfalls

- `Grass` caches blade lists by its props; changing `n` or ranges per frame defeats the cache and slows renders.
- The `nd-shimmer` filter is cheap only on the far hills layer; never put it on a full-frame layer.
- `Grazer` with `shade` draws the creature twice; use it only for silhouettes.
- `Filter` legs are angle based; a pose that lifts the body without changing the legs leaves paws floating, so blend whole poses with `mixCat`.
- Gradient ids in `Sky`, `Ground` and `Water` come from the `id` prop; give every instance in one shot a different id.

---
name: motion-infinite-zoom
description: Make voiced infinite-zoom reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. One continuous camera move through nested flat illustrations: an open email, the spam folder it sits in, the domain blade whose screen shows that folder, the shared server rack the blade sits in, then a pull back to the server room that reveals the domain on fire; the rack is rebuilt with separate domains, and the camera dives back through a new blade, an Inbox folder, to the same email now marked Inbox. A zoom readout in the corner names each level. Use for "zoom out to see the real cause" stories, systems explainers and "it is bigger than you think" hooks, in Hinglish or English.
---

# motion-infinite-zoom

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The zoom is the argument: each level explains the one inside it. The viewer starts on a symptom (one email in spam), the camera pulls out level by level to the cause, the widest shot shows the cost, and the fix is a dive back in through the repaired world to the same first frame with a better outcome. There are no cuts: every plate is drawn inside a window of the plate around it, so the camera is one continuous exponential move.

Starter: `studio/src/v4/starter-infinite-zoom/` (composition `InfiniteZoom`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-infinite-zoom/words.json`). Start a reel with `python3 tools/new_reel.py --from infinite-zoom --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/53-english-infinite-zoom/` (code in `studio/src/v4/reel53`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall, floor | `WALL` `#E4EAF2`, `FLOOR` `#CCD5E2` | the room; flat, so plates join with no seam |
| Rack | `RACK` `#2A3142`, `RAIL` `#3A4358`, recess `#1D2231` | server cabinets, empty slots |
| Paper, screen | `PAPER` `#FFFFFF`, `SCREEN_BG` `#F3F5FA` | email page, mail screen |
| Sender hues | `HUES` (muted violet, ochre, teal, coral, slate, khaki, mauve) | other senders' blades: busy and shared |
| Blue | `BLUE` `#2870BC` | your email avatar, Mail Infra blades |
| Red, green | `RED` `#F05468`, `GREEN` `#30C898` | Spam tag and header, fire; Inbox tag, header, safe limit |
| Fire | `RED`, `ORANGE` `#F09C48`, `YELLOW` `#F4C424` | flame layers, embers, warm-up bar |

- Type: Poppins ExtraBold. Email subject 96 px, folder title 112 px, blade label 68 px, captions 70 px in a white card, the readout 48 px. Small text inside far plates is illustration; the caption always carries the meaning.
- Motion: the camera level `z` moves on `zTrack` (in-out ease per key). One level per beat takes 34 to 46 frames; the final dive crosses three levels in 30 frames. Because zoom speed is exponential in `z`, equal steps of `z` feel like equal speed at every level. Fire flickers per tongue, smoke puffs rise, LEDs blink at their own rates, blades slide in and out of the rack and spread apart on a word.

## Layout

Each plate is a full 1080 x 1920 drawing. A plate's `win` is a 9:16 rectangle (`x`, `y`, `w`) where the next plate inside sits at scale `w / 1080`, with an optional `clip` (the container's real outline, for example a blade) that opens to the full window as the camera arrives. In the example: the room plate holds the server plate at (270, 420) scale 0.5; the server plate holds the rack at (270, 480) scale 0.5 and its window is the middle blade; the rack plate's window is the blade's portrait screen (776, 786, 196 wide); the mail screen's window is the centre card (405, 936, 270 wide); the email page is the innermost plate. The readout sits top left at `y` 262, captions at `y` 1500.

## Components (`studio/src/v4/kits/infinite-zoom.tsx`)

| Component | Props | For |
|---|---|---|
| `ZoomStack` | `z`, `plates` (`{render, win}`) | renders the camera at level `z`: the plate at `floor(z)` plus every plate nested inside it |
| `zTrack` | `f`, keys (`{at, z, len}`) | a continuous camera level with no jumps when keys interrupt each other |
| `project` | `z`, `plates`, `level`, `x`, `y` | the screen position and scale of a point on any plate, for overlays (fire, callouts) |
| `EmailPage` | `good`, `ours`, `seed` | an open email, Spam or Inbox tag; other senders' versions for thumbnails |
| `MailScreen` | `good`, `ring` | the folder screen: title and a grid of email cards with yours ringed |
| `RackBody`, `Blade` | `blades(slot)` returning `{kind, label, hue, burn, warm, safe, slide, dy}`, `sign` | the rack drawn in rack units; draw it again scaled inside an outer plate so both levels match |
| `Room` | `floorY` | wall and floor; outer plates must put the floor at the mapped height |
| `Flames`, `Smoke` | `f`, `x`, `y`, `w`, `p` | screen-space fire and smoke anchored with `project` |
| `Callout` | `f`, `at`, `x`, `y`, `text`, `below`, `outAt` | a red pill with a pointer, names what is burning |
| `Readout` | `z`, `levels` | the zoom readout: level ladder and level name, no numbers |
| `Caption` | `f`, `items` (`{at, text, color}`) | the white caption card, accent words in `*stars*` |

## Scene grammar

| Beat | Job | Camera | Timing |
|---|---|---|---|
| Symptom | one email | starts slightly out on the folder grid, pushes into the email | first word |
| Pull back | each cause | one level per sentence: folder, domain blade, shared server | the level lands on its noun |
| Reveal (decisive) | the cost | pull past the server to the room; the blade ignites, flames, smoke, red glow, "Your domain" callout | pull starts on "Zoom out", fire full on "burning" |
| Rebuild | the fix | fire dies, push back to the rack, old blades slide out, the sign becomes the logo, new blades slide in and spread apart | logo on "Mail Infra", spread on "separate" |
| Fixes | the steps | warm-up bars fill, Safe limit chips pop | on each fix word |
| Dive | the payoff | three levels in one second to the same email, now tagged Inbox | lands on "Inbox", hold 30 frames |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words; name a level in every sentence of the first half ("in a spam folder", "from one domain", "on a server everyone shares").
- Say "zoom out" before the reveal and "zoom back in" before the fix, so the camera move is narrated.
- Captions at most 5 words; readout names at most 12 characters.
- No numbers: no zoom factors, no counts on blades or folders.

## Variations

- City version: letter, mailbox, house, street, city, with a storm at the wide shot.
- Body version: a cell inside an organ inside a person, for health topics.
- Loop version: end the dive on exactly frame one and cut the end card so the reel loops.
- Reverse version: start wide on the fire and dive in to find the cause.
- Topics that fit: root causes, infrastructure explainers, "your problem is upstream".

## Sound

`15-whir-short` under the first push, `14-whoosh` or `15-whoosh` for each level out, `10-spam` on "spam", `10-rack` at the server, `14-suck` then `07-fire` plus `14-hit` on the reveal (the biggest accent), `05-pop` for the callout, `13-eraser` as the fire dies, `06-slide` for blades, `05-chip` for the logo, `08-lock` as blades seat, `10-swell` under warm-up, `15-click` for safe limits, `11-whoosh` for the dive, `10-green` on Inbox, `05-sting` on the end card.

## Checks

- At every integer level the frame is filled by that plate (no plain wall areas larger than a quarter of the frame); add side racks or neighbours that both levels draw.
- Scrub across every level boundary: a plate and the copy of it drawn inside its parent must match (same component, same state), or the switch pops.
- Hide a window (`hidden`) whenever its container is moving or gone, otherwise the inner plate floats in mid air.
- The readout and the caption never cover the thing the voice names; text in the safe area `x` 60 to 1020, `y` 250 to 1650.

## Pitfalls

- `win` must be 9:16 (`h` is derived from `w`); a container of another shape goes in `clip`, with the 9:16 window around it.
- Plates deeper than about 0.003 of screen scale are skipped; very small windows inside small windows disappear early, so keep each window at least a sixth of its plate.
- Outer plates must draw anything that sits inside the inner window identically (walls, floor line, neighbour racks), because the clip opens to the full window near each level.
- `zTrack` keys closer than their `len` interrupt the move; leave at least 30 frames between level changes or the camera never settles.

## Premium kit

`studio/src/v4/kits/deep-zoom-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. Flat plates joined at 9:16 windows become nested illustrated worlds joined at real openings: a city block at dusk seen from high above, the office behind one lit window, the mail window on the laptop on the desk, and a folder preview card inside that mail window. Every world is a full vector drawing (SVG shapes and HTML text, no raster images inside the zoom), so it stays crisp at any size, and every opening (window glass, an app window, a rounded card) is the clip the next world is drawn in, so each seam is a physical edge. The camera is one continuous move: each key names a world, a centre and a scale; the log of the scale is interpolated with a monotone cubic, so speed never jumps and a dive feels like constant speed, and the centre follows the exact fixed point of each segment, so the screen motion is a pure scale about one point with no swimming. A world changes state (dusk to night, spam to inbox, no replies to a reply) only while it is off screen, so the pull back finds the same places changed. No CSS 3D anywhere. Use it instead of `kits/infinite-zoom.tsx` for new reels; build to `motion-build`.

Example reel: `reels/99-english-infinite-zoom/` (composition `Closer`, code in `studio/src/v4/reel99`). Hook: a warm brick office at dusk from high above, WILLOWRIG on its rooftop sign, tiny envelopes flying out of one lit window; the camera creeps in until the window frames the team cheering behind a laptop. On each "Closer" it dives: through the glass into the laptop's mail window (Replies: "No replies yet"), into the red Spam card of a "Where it landed" tracker (a spam folder of junk with Sam's email in it), then into the from line until `sam@willowrig.co` fills the frame with the part after the at sign highlighted, a "Why is this in spam?" band, a hand note "your real domain" and a cascade of cold emails from the same domain. "Change that one thing": the old letters fall away and `trywillowrig.com` types in green, a chip flips to "Only for sending" and a compact Mailinfra panel rises with a warm-up thermometer ("Warmed up") and a pace dial ("Never rushed"). "Now pull back": the same zoom reverses through the folder (now an Inbox), the Replies screen (Ruth Silva is typing, then her reply), the office at night with every light on, and out through the window to the building, whose rooftop sign is repainted with the call to action at hero size.

| Component | Props | For |
|---|---|---|
| `DeepZoom` | `f`, `fams`, `cam` | draws the deepest world whose opening covers the frame, and every world nested inside it |
| `Family` | `render`, `win` (`x`, `y`, `a`: where the child's 1080 by 1920 frame sits in the parent, at scale `a`), `aperture` (the clip in parent units, at least as large as the window; its corners straighten as it fills the frame), `over` (drawn in parent units above the child: glass glare, flying envelopes) | one world |
| `cameraAt` | `f`, `fams`, keys (`at`, `fam`, `x`, `y`, `s`) | the camera; a key can sit in any world, and `s` below one shows the parent around the opening |
| `project`, `famScale`, `topFamily`, `chain` | | screen position and scale of a point in any world, for overlays and fades |
| `City` | `f`, `night`, `hero` (the window), `sign`, `lift` | the block from above: sky with sun or moon and stars, skyline, two rows of buildings, the brick office with a big hero window, a street with moving cars and lamps, rooftops in front |
| `RooftopSign` | `night`, box, `coatAt`, `oldText`, `lines` (`text`, `size`, `color`, `at`, `dur`, `top`) | the billboard on the roof: the old painted name, a fresh coat rolled over it, each new line brushed in with a ragged edge |
| `Office`, `LAPTOP` | `night`, `team`, `energy`, `screen`, `poster` | the room behind the window: back window, shelves, string lights, pendant lamps, desk and props, the open laptop; `LAPTOP.screen` places the app window |
| `Person` | `look` (`skin`, `hair`, `shirt`, `style`), `pose` (`cheer`, `fists`, `clap`), `energy` | a flat illustrated team member; arms are drawn from shoulder to a moving hand target |
| `EnvelopeFlock`, `Envelope` | origin, `from`, `to`, `every`, `size`, `speed`, `angle`, `grow`, `life` | envelopes launching from a point and flying out, growing toward the camera |
| `ScreenGlare` | box, `opacity` | diagonal light on glass; fade it out before its opening fills the frame |
| `AddressLine` | `user`, `from`, `to`, `size`, `markAt`, `swapAt`, `note` | an address whose domain is marker highlighted and annotated, then swapped: old letters fall, new ones type in |
| `Thermometer`, `PaceDial` | `fill`; `value`, `r` | warm-up and pace gauges with ticks and colour zones, no digits |
| `Pill`, `Avatar`, `TypingDots`, `LogoMark`, `Preload` | | interface pieces; `Preload` mounts a hidden `Img` for every CSS texture (the grain tiles) |
| `mix`, `DZ` | | colour mixing for dusk to night, and the palette |

Rules that keep it working: an opening must contain the child's window, and the child must draw past its own frame wherever the opening is larger; inside a world keep the camera where that world's frame still covers the screen (centre `y` between `960 / s` and `1920 - 960 / s`), or the parent shows through; change a world only while it is off screen; give the deepest close-up room, because a 28 px line at scale four is a cropped wall of type, so push neighbouring lines out of the frame (the example row grows by 550 units when it opens); keep raster images out of the zoomed worlds, since they blur when magnified; keep fixed points of consecutive dives close or put a slow hold between them, so the zoom never changes direction at speed; mount the grain with `Preload`; no CSS 3D; check one real video render across a dive, not only stills.

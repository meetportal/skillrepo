---
name: motion-lock-screen
description: Make voiced reels of a phone lying on a desk that look filmed (1080x1920, 30 fps), for any topic. A physically lit phone with smudged glass sits on photo-scanned oak next to a coffee; ordinary notifications arrive, it buzzes on the wood, goes to sleep, and the light in the room tells the time of day. The bad day fills with bounces, the light runs backwards to nine in the morning, and the same day goes well. Blender renders the room, Remotion the screen, a compositor puts one on the other in linear light. Use for "a day in the life" stories, before and after timelines, alert fatigue, and any message where the phone talks instead of a person, in English or Hinglish.
---

# motion-lock-screen

> **This skill sets the look, the motion and the sound.** `motion-brief`, `motion-voice` and `motion-review` apply as usual, and so do the safe zones, brand spelling, no-end-card and call-to-action rules in `motion-build`. Where they disagree on digits, captions, light, grain or music, this file wins.

**Film the phone, do not draw the screen.** A lock screen that fills the frame is a design mock-up, however well it is made: everyone has the real thing in their pocket and knows it has an edge, a reflection, a thumb smear, and that it moves on the table when it buzzes. So the phone is an object in a room, and the reel is what a second phone would have recorded.

Example: `reels/222-english-lock-screen/` (43 s, on the shortened voice-over of reel 69). Compare it with `reel69`, the best drawn version of the same script, to see what this skill is for.

## How it works

| Layer | Made by | Changes cost |
|---|---|---|
| Room, phone body, glass, reflections, sunlight | `tools/phone_scene.py` (Blender, one plate every 12 to 30 frames) | hours |
| What the phone shows | `studio/src/v4/kits/phone-real.tsx`, drawn from data | minutes |
| Screen on glass, glow on the desk, buzz, focus, exposure, noise, captions | `tools/phone_comp.py` | minutes |
| Buzz, side key, quiet room | `tools/phone_sound.py`, cued from the picture | seconds |

The screen is never in the Blender render: there it is black glass. It is added afterwards in linear light, so reflections and smears stay on top of it, and words, timing and notifications can change without rendering the room again. **Settle cameras, light and props on the check sheet before the plates; leave the words for later.** Plates are made coarse to fine: once every shot has its first, last and glow plate, `finish` gives a complete film, and every further plate makes it better. The frames between are moved to the right place, not faded: the desk by its height, the reflection by its depth below the glass.

```bash
tools/phone.sh setup                                   # once: Blender and the CC0 scans
tools/phone.sh new    <id>                             # start from reel 222
tools/phone.sh screen <id> src/v4/reel<NN>/entry.tsx PhoneScreen<NN>
tools/phone.sh check  <id>                             # one small finished picture per shot
tools/phone.sh plates <id>                             # the long step; carries on after an interruption
tools/phone.sh finish <id> <name> <cover s>            # comp, sound, export
tools/phone.sh light  <video> <mix> <out.mp4>          # only a small file to share, no master
```

To use a voice-over again in a shorter cut: `tools/voice_cut.py <from id> <to id> cut.json` keeps the spans you name and moves the word timings along.

## One file per reel

`reels/<id>/film.py` holds everything, keyed to spoken words with `w(i)`:

- `LIGHTS`: moments of the day. `sun` (energy, azimuth, elevation, colour), `room`, `lamp`, `glare` (the window as the glass sees it).
- `SHOTS`: camera keys `(frame, eye, target, roll, lens)`, where the phone lies, what else is on the desk, how much the hand shakes.
- `SCREEN`: per shot the clock, the battery and what the phone receives. The buzz, its sound and the wake of the screen all come from these entries.
- `LOOKS`: exposure, how much the camera reacts to the screen, noise. `CAPTIONS`: which words, until when.

## The phone tells the truth

What gave the drawn version away, and what to do instead:

| Looks generated | Looks real |
|---|---|
| the clock says "Nine" in a serif | `9:00`. Digits are allowed on this phone for the clock and the time stamps, nowhere else |
| every alert is about the campaign | one ordinary thing per shot: Mum, the standup. The same ones come back at the same time on the second day |
| red and green cards the size of a headline | every card is the same pale grey. The app icon and the words carry the news |
| a Send button, a verdict banner, a progress bar | only what an app can really put on a lock screen: icon, title, one or two lines, a time |
| a card that says "Your invoice: in spam" | the client writes it: "hey, never got the invoice?" then "oh wait. it's in my spam" |
| "now" on everything | `now`, `12m ago`, `2h ago`, and the battery runs down through the day |
| a gradient or a rendered landscape that changes colour with the plot | one ordinary holiday photo that never changes |
| the clock rolls, words slide up | digits change. A card drops in 8 frames and pushes the others down |

Titles stay under 24 characters, one-line bodies under 34. Product messages carry the product's name as the title, the way app messages do.

## The light tells the story

- The room is the clock: low warm sun at nine, higher at ten, flat cloud when things go wrong, blue dusk and one lamp at five. Two shots with the same light should be the same hour.
- Props keep time as well: a croissant and a full mug in the morning, glasses and half a cup at noon, a nearly empty one in the evening.
- The turn is physical: the camera is locked off, the sun runs back across the desk, the clock counts down, the cards leave in reverse.
- Let it be dark. The phone going to sleep and lying there black, with only the window in the glass, is the strongest pause in the reel.

## Camera

- A phone filming a phone: a 50 mm view from 17 to 26 cm above the glass, 20 to 30 degrees off vertical, a few degrees of roll. Never square to the frame.
- The hand is always there (`shake=1`), except on the time-lapse, which is a tripod.
- One slow push per shot. Cut on the first word of a phrase, and change the side the camera leans from, the light, or the distance at every cut.
- Distances: wide (phone about half the frame, once at the start and once at the end), working (cards about 750 px), close (cards about 950 px) for the two or three messages that matter.
- Captions are white words with a soft shadow, a phrase at a time, no box and no word-by-word highlight. They stay still while the phone moves, which is what tells them apart from the screen.

## Sound

Only what the desk would hear: the motor on the wood (hard for bad news, soft for the rest), the side key when it sleeps, the note, a quiet room about 24 dB under the voice, the voice. No music, no chimes, no whooshes. The rewind is the same buzz played backwards.

- `tools/phone_sound.py` makes all of it. With an ElevenLabs key, first run `python3 tools/sfx_gen.py tools/sfx_phone.json --out out/phone/sounds`: it then cuts the buzzes from those takes, to the two pulses the picture shows, 11 frames apart, no two in a row alike. Without a key it synthesises them, as in the example. For an ad, use takes from a paid plan.
- The room is a morning or an evening, like the light, and changes on the cut.
- The opening buzz is as loud as the voice: it is the hook.
- The voice belongs in the same room. The owner reading the script into a phone at arm's length beats any generated voice.

### Another language on the same picture

`reels/223-hinglish-lock-screen/film.py` is reel 222 in Hinglish: it takes shots, light and plates from reel 222 and replaces the words, the messages and the note. Write each line to fit its shot, then `tools/voice.py gen`, `tools/voice_fit.py <script.json> 222-english-lock-screen` (starts every line where the picture expects it, at most 10 percent faster) and `tools/voice.py build`. The messages people send are in the language they would really use; system alerts stay in English. An American voice reading Hindi is as fake as a drawn phone: use one from the Hinglish list in `motion-voice`. Reel 223 comes with its script and word timings but no voice file: voice it before `finish`.

### A shorter cut for Instagram

A finished reel can be cut from 43 to under 30 seconds without a new plate. `Shot.clip(first, last, start, speed)` takes a piece of a finished shot into another edit; `PLATES` in the film names the reel whose plates it uses.

- Shorten by leaving words out, not by speaking faster. Native Hindi voices say about 11 characters a second, so 30 seconds hold about 56 words. First to go: what the phone already shows (the hour, "delivery failed").
- The first frame carries a two line hook (`TITLES`) in words from the script, under a stack of at most three cards.
- Captions 72 px, at y 1370, never wider than 840 px: Instagram puts its buttons right of x 960 and the name and caption under y 1560.
- For an Indian audience everyone on the phone has an Indian name and writes Hinglish. System alerts stay in English.

## Ending

A sticky note on the sleeping phone, written by `tools/hand_note.py` from `STICKY` in `film.py`: the call to action as someone would leave it for themselves. Every letter is bent and placed differently, so no two are the same. It appears on a cut, already there. Nobody's hand is needed, and none should be shown: a rendered hand undoes everything else.

## Rules learned while making reel 222

- Work out where the sun is mirrored in the glass: a white dot on the clock looks like a fault. Turn the sun until it falls beside the phone.
- A sticky note in full sun clips to a plastic yellow. Its paper is duller than you think.
- Dust, thumb prints and a smear only show where something bright is reflected. Without the window (`glare`) in one corner the glass looks like plastic.
- The picture of the screen needs a black border of about 2 mm inside the glass, or it looks pasted on.
- A buzz is a blur of a fifth of a millimetre. Averaging three positions reads as a double exposure; six read as a buzz.
- Scanned props have their own idea of where the ground is: check the height of each new one, spectacles sink.
- Nothing may lie under or across the phone.
- The camera reacts: when the screen lights a dark room, the exposure drops a little and comes back slowly.
- It is a rendered scene. Never call it real footage, and never write a caption that says so.

## Make it yours

- One real photo as the wallpaper (`studio/public/phone/`) and the owner's own voice, recorded on a phone, do more than any setting.
- Other days: a launch day, a night shift, a week of Mondays. Other surfaces: a bedside table, a kitchen counter, a car seat. Change the scan in `desk()`, the props in `stage`, and the light.
- Good news only: one run, ending on the message that pays.

## Checks

- [ ] cover the captions: does the phone still tell the story?
- [ ] every message is one a real app or person would send, at a time that fits the clock
- [ ] cards are readable at 360 px wide, and the ones that matter are inside x 70 to 1010, y 270 to 1300
- [ ] frame by frame at the first buzz, at the sleep, at the start and end of the rewind
- [ ] nothing sinks into the desk, floats above it or runs under the phone
- [ ] no two neighbouring shots share angle, light and distance
- [ ] sound follows picture: a buzz for every card that arrives awake, none for those already there

## The drawn version

`kits/lock-screen.tsx`, `starter-lock-screen` and reel 36 are the first version of this style, and `kits/lock-screen-pro.tsx` with reel 69 the second. Both draw the screen edge to edge in Remotion. Reel 160 is the third: a drawn phone on a drawn bedside table, described under "Premium kit (drawn)" below. Keep them for a quick social cut when there is no time for plates (`tools/new_reel.py --from 69`; its wallpaper is a shader, which needs `GL=angle-egl` in `tools/build.sh` on machines where the default reports "webgl2 is required"). Do not start anything new from the starter: it still carries Poppins, blurred gradients and an end card, which `motion-build` rules out.

## Premium kit (drawn)

`studio/src/v4/kits/bedside-phone-pro.tsx` puts the lock screen back inside a real phone lying on a wooden bedside table at dawn. The camera is close, so the screen fills most of the frame; around it the viewer sees honey-toned wood, the corner of a chai cup on its saucer, a white charging cable looping into the port and soft window light falling across the table in four panes. The phone has a titanium edge with side buttons, a thickness slab and a drop shadow whose direction follows the light. The lock screen inside is iOS-like: a big clock, a date, glass notification cards in Inter, grouped piles, widgets and the flashlight and camera buttons. Everything is 2D: the phone flip is a `scaleX` squash with the back face swapped in at the midpoint, depth is draw order and shadows, and the light is a pre-rendered window print with alpha (`studio/public/bedside-phone/gobo-light.png`) moved over a pre-rendered wood print (`wood.jpg`) with plain alpha, no blend modes. Both come from `studio/src/v4/reel160/prints.tsx` (render frames 0 and 1 with `stills.mjs` at full scale; convert the wood to JPG and turn the window print's brightness into alpha with ffmpeg `geq`) and are mounted once in `Preload`.

Example: reel `160-hinglish-lock-screen`, composition `MorningGlance`, folder `studio/src/v4/reel160`. Start a new reel by copying that folder: `timing.ts` holds every beat through `w(index)` plus the caption lines, `index.tsx` has one camera rig (`CAMS`), one light track (`LIGHT`) and three screens (the bad morning, the setup page and the good morning), and `sound.ts` builds `cues.json` and `shots.json` from the same timing.

| Component | Props | For |
|---|---|---|
| `Table`, `Grade`, `LightOver` | `look` | the wood, the window light, the time-of-day grade (warm dusk, blue night) and the light falling across the phone's back |
| `LOOKS`, `lookAt`, `mixLook` | steps `{at, dur, to}` with `dawn`, `noon`, `dusk`, `night`, `predawn` | the light track; running the steps in reverse order is the rewind time-lapse |
| `camAt`, `camCss` | keys `{at, dur, s, x, y}` | the camera over the table in world coordinates (phone centre 540, 960) |
| `Phone`, `PhoneBack` | `look`, `flip` (0 face up, 1 face down), `lift`, `on` (screen brightness), children | the phone body and screen; `on` at 0.3 is an always-on dim state |
| `ChaiCup`, `Cable`, `RedSpill`, `Dust` | position, `look`, `amount` | the props, the red glow on the wood and motes in the light |
| `Wallpaper` | `red`, `calm`, `setup` | a dusky dawn wallpaper that can flood red, a calm blue and peach morning, a slate page for widgets |
| `StatusBar`, `LockGlyph`, `LockClock`, `BottomControls` | `time`, `date`, `battery` | lock screen chrome |
| `NoteCard` | `kind` (`mail`, `bounce`, `chat`, `reply`, `mailinfra`), `tone` (`plain`, `red`, `dark`), `title`, `body`, `meta`, `app`, `hero`, sizes, `extra` | one notification, compact or hero |
| `NoteStack` | `items` `{id, at, h, node, drop}`, `top`, `pileAt`, `squeeze`, `maxPile` | the live stack: new cards drop on top and push the rest down into an iOS-like pile; raising `pileAt` and `squeeze` makes it overflow off the screen |
| `GroupPile` | `layers`, `tone` | a collapsed group with layers peeking under the top card |
| `RepliesWidget`, `DomainsWidget`, `WarmupWidget`, `InvoiceWidget`, `Widget`, `Chip` | frames for each fill | the empty replies count, the sending domains, a week bar filling Mon to Sun with envelopes stacking a few a day, the main domain with a green check |
| `OfferWidget` | word frames | the call to action as a hero lock screen widget: logo, start line, address button and offer line with an underline |
| `Touch`, `BedCaptions` | | a tap ripple, captions on a dark pill at a fixed frame height |

Scene grammar in the example: frame 0 is already lit with a red grouped pile of failed deliveries under a big clock; a tap opens the group onto last night's campaign card, where an amber marker sweeps the company domain; failed deliveries cascade in and pile up, two hero cards slam in on the spoken words, a client's chat asks about the invoice and a replies widget drops in empty; the stack overflows and the screen becomes a steady red glow that spills onto the wood; the phone flips face down and the window light runs backwards through night and evening into daylight; it flips up onto a setup page where three widgets fill on their words while the page scrolls under the status bar; the screen dims to always-on, the light runs forward to a new dawn and the phone wakes to calm replies, the hero one turning blue on the spoken question; a Mailinfra notification lands and grows into the call to action widget.

Checks for this kit: keep every text 50 px or more in screen space, sender lines, stamps, widget headers and weekday labels included, so nothing drops under 36 px at phone size even with the camera out at 0.86; on notification beats push the camera in to about 1.2 and start the stack low, so cards fill the middle and lower screen and the clock may crop at the top, and start a lone first card lower still so the lower half is never an empty gradient; on setup pages scroll the page instead of pushing the camera, so content is cut by the bezel, never the frame edge; keep the caption pill near frame height 1770, under the stack and below the lock-screen buttons; the window light never falls over a lit screen (it washes the cards into ghosts), only over the back; avoid `mix-blend-mode` on full-frame layers and drop cards that are fully off the screen, because the overflowing stack under a glow is where the GPU runs out of memory and renders tiled frames; give stacked cards distinct `at` values; run one short real video render of the flood and flip section to check for flicker, not only stills.

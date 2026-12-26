---
name: motion-slot-machine
description: Film a real-looking five-drum slot machine (1080x1920, 30 fps) in a lit room, with no footage. Each drum carries one giant letter, so SPAM, INBOX, REPLY or FREE land letter by letter with real suspense, and the marquee, pay glass, plates, dial, lamps and tokens tell the rest. Cameras fly past the drums, the cabinet comes apart in the air and another locks together, tokens pour with real physics. Blender traces plates light by light, a developer step prints letters, spins drums, mixes lamps and grades. Use for "stop gambling with X", luck versus setup, near misses, jackpots, before and after, one risk versus many small safe ones, in English or Hinglish.
---

# motion-slot-machine

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the machine is the music.

You are filming a machine you want to touch, in a room where something is at stake. The drums are the screen. A verdict is not a caption under the machine, it is what the five drums land on.

## What went wrong before, so do not repeat it

- A drawn or plastic cabinet, seen from the front for the whole film.
- Three small reels with icons nobody could read, and a label below that did the talking.
- Caption pills repeating the voice, soft bokeh instead of a place, a neat diagram as the inside of the machine, a sign as the ending.
- In the first tests of this engine: a lamp mirrored as a white blob over a sign, exploded parts that left the frame before anyone saw them, an old word still on the drums after the machine had changed, all signs lit at once so nothing was the subject.
- Tokens lying inside the metal of the tray, one token frozen in the air behind a cut, a blurred cherry stem that read as a seven, an R whose leg hid behind a post (REPLY became BEPLY).

## The story in pictures

- **One idea a picture.** If the drums speak, put symbols on the pay glass (`"text": "", "tiles": ["envelope", "star", ...]`; an empty glass looks unfinished) and the marquee quiet.
- **Five letters is a gift**: INBOX, REPLY, START, BLOCK, SETUP, TRUST. Four letters plus a symbol: SPAM + skull, FREE + envelope, GONE + burnt envelope. A symbol first: invoice + GAYA.
- **Suspense is a drum that crawls**: I N B O and the last drum slides past the X. The same word lands complete in the second half; that is the pay-off.
- **The same object carries problem and fix**: one slot becomes five, the cabinet changes colour, the word that failed lands.
- **Bad and good never look alike**: bad = red letters on soiled ivory, the room dark, red dome and columns, bulbs dead. Good = green or gold letters, bulbs running, warm signs, daylight in the room.
- Shots that work: drums from the side at letter height, the coin plate with tokens thrown at it, the lever ball coming at the lens, the marquee from far below, valves, gauge, tray, and one wide that shows the room.
- **The offer is built on the machine**: FREE on the drums, address on the marquee, the pay line on the glass, one after the other; bulbs and light keep living. If the voice says "you only pay once it's working", the glass says it in two lines that break after "pay", or "PAY WHEN IT WORKS".

Other stories: all in on one stack (one slot, one shaft); three shortcuts that each cost something (three pulls, three ways to lose); "it worked once" (a jackpot that never repeats); a rigged machine opened from behind; two machines side by side, one for luck and one for setup; a sleeping parlour where one machine after the other wakes up; any brand whose key words fit five letters.

## How it works

| File | Does |
|---|---|
| `tools/slot.sh` | every step |
| `tools/slot_core.py` | time, cameras, drums, parts, lamps; no pictures |
| `tools/slot_machine.py` | the cabinet and its works in metres, every part movable |
| `tools/slot_places.py`, `slot_setup.py` | rooms, scans (Poly Haven, CC0), helpers for your own room |
| `tools/slot_art.py` | tiles, signs, plates, dial, door art, token |
| `tools/slot_sim.py` | tokens with physics, contacts kept for the sound |
| `tools/slot_plates.py` | Blender: pictures per camera, light by light |
| `tools/slot_film.py` | developer step: letters, spins, lamps, flight, bloom, grade |
| `tools/slot_events.py`, `slot_sound.py` | one sound per event, synthesised, under the voice |
| `tools/slot_check.py`, `slot_finish.py`, `slot_voice.py` | plan check, delivery, voice cut |

Every lamp is its own picture, and the drums are traced once white and once black. So **words, symbols, spin timing, signs, lamp levels, chase, shake, grade and sound need no new plates**. Camera, parts, tokens, machine colours, plates and a lamp that was off in a shot do.

## Steps

```bash
tools/slot.sh setup                              # once per machine
tools/slot.sh voice 212-my-film                  # reels/<id>/voice.json -> vo.wav, words.json
tools/slot.sh new 212-my-film                    # film.json from the starter film
tools/slot.sh check 212-my-film                  # until "no problems"
tools/slot.sh sim 212-my-film                    # token physics, seconds; look and plates do it too
tools/slot.sh look 212-my-film 0,3 20,180        # shots (from 0), frames of the film: half size, in out/slot/<id>/look
tools/slot.sh plates 212-my-film "" good         # everything, resumable; or shots: 3,4
tools/slot.sh stills 212-my-film 0,180,600
tools/slot.sh film 212-my-film
tools/slot.sh finish 212-my-film my-name
```

Order: voice, plan, `check`, `look` at every shot, stills side by side, critic, `plates`, `film`, `finish`. In a remote session run long steps detached and wait in the same turn. Plates have a hash as a name: change one shot and only that shot is traced again. The name covers the film's machines and its own room; raise `"rev"` after you change the engine's machine, room or art. Two workers: a second run of `slot_plates.py` with `--backwards` starts at the other end; about 4 GB each, not three at once.

Times on four cores without a GPU, quality `good`, with the parlour: still view 2 to 2.5 minutes; key of a flight 75 s (a flight of 2.7 s has 14); patch with the lever or needle 5 to 12 s a frame; patch full of tokens 20 to 40 s; camera and parts moving together 60 s a frame. Reel 212 took about 4 hours of tracing (with corrections, two workers), 8 minutes to develop all frames, 2 to finish. The cheap film has two flights, no exploded machine and one pour: about 75 minutes. Tokens and exploded parts are what costs.

## film.json

Times are seconds in the film, or `{"word": i}`, with `"end": true` and `"plus": s`. `starter-film.json` is a whole film that runs as it is (it borrows the voice of reel 212 through `vo`); it uses nearly every feature. Take it apart, do not copy its story.

| key | meaning |
|---|---|
| `duration`, `vo_at`, `vo` | length, start of the voice, another voice folder |
| `place` | `parlour`, or a file `reels/<id>/place.py` with `build(S, spec)` (example at the top of `slot_places.py`) |
| `machine` or `machines` | one, or two for before and after; a view takes the second with `"variant": 1`, both with `"all"` |
| `strips.main` | what runs past while the drums turn |
| `spins` | see below |
| `signs` | `marquee`, `pay`: list of `{"at","text","tiles","style":{"glass","ink"},"letters"}`; `letters`: `[{"at","to":0 or 1,"secs","order"}]` lets letters die or light one by one |
| `lamps`, `light` | start levels; changes `{"at","set":{group: level or [r,g,b]},"secs","how"}`, `how` `fade snap fail warm` |
| `chase` | `{"at","until","hz","depth"}` the bulbs take turns; keep hz under 2 |
| `moves` | `{"part","at","secs","to":{x,y,z,rx,ry,rz},"ease"}` metres and degrees away from home; `secs: 0` puts it there; part `1:face` belongs to the second machine; z -99 is gone |
| `coins` | `{"name","kind","at","secs","n"}`, kinds: `feed` thrown at the coin slot, `slots` one into each of five, `jackpot` bursts from the tray, `full` a full tray (`fill`) into which `n` more drop, `rain`. Also `pour` seconds, `power`, `rush` (over 1: most at the start), `shutter`. A pour belongs to the shot it starts in |
| `views`, `shots` | cameras; `{"view","from","what"}` with `frozen` (tokens and parts stay as the shot finds them, no patches), `read` (`["marquee"]`: check that this sign stays in the safe area), `hide`, `zoom`, `hand`, `slide`, `exposure` |
| `hits` | `{"at","px"}` the camera takes a knock |
| `sounds`, `room_tone` | extra sounds; drums, lever and tokens sound by themselves |
| `grade` | `exposure contrast sat bloom vignette grain tint` |

### Machine

`colors` (`shell face accent ball`, linear rgb; `trim` `chrome` or `brass`; `collars` five colours), `plate` (words on the coin panel), `slots` 1 or 5, `warm` (plate under the valves), `dial` (words on the gauge), `plate_style`, `belly_style`, `dial_style` (see `slot_art.py`), or own pictures `belly_file`, `dial_file`.

Parts: `side_l side_r back base crown face drum0..4 marquee pay deck panel tray belly lever-base lever shaft motor0..4 valves gauge needle stopper`. Metres, floor z 0, front y 0: marquee z 1.74, drums 1.42, pay glass 1.13, deck 0.98, coin plate 0.84, tray 0.58, door art 0.29; valves 1.03 and gauge 0.30 stand inside, so hide `face pay deck marquee panel` or `belly tray` to see them.

### Spins

`{"at","from","land":[5 tiles],"lead","stops":[5 times],"creep","set"}`. `at` is the last drum, `lead` (0.44) how much earlier the first one lands. A tile is a letter or `envelope open skull burnt fire cherry bell star clover diamond crown coin tick cross arrow invoice question blank`, with `:bad`, `:good` or `:gold`; or `reels/<id>/tiles/<name>.png`. `creep` `{"drum","secs","tiles","pass":["X:good"]}` lets one drum crawl, with these tiles sliding past. `set: true` puts a result there at once; use it behind a cut when the machine changes.

- Key word on its word: `{"word": n, "plus": 0.1}`; the drum needs a hair longer than the voice.
- A word must stand 0.6 s. Before a verdict let the drums run at least 0.7 s.
- Keep cherries out of `strips.main`: blurred they look like a digit.

### Camera

`at` point looked at, `dist` metres, `az` plus from the right, `el` plus from above, `roll`, `fov` across, `px` where `at` sits in the picture, `ap` aperture in mm. All five drums fill the safe width at `dist` 1.15, `fov` 40. `path`: two or more places, flown through during the shot; `ease`, `rest: [start, end]`, `every`: a traced picture every n frames (6 for slow, 4 for fast flights, 1 when parts move too).

- `check` wants at least six clearly different framings, no view over a quarter of the film, and neighbours that differ by 15 degrees of `az`, 12 of `el`, a third of `dist` or 0.2 m of place.
- Low angles make the machine a giant; more than `el` -30 hides the drums behind the frame.
- The posts between the drums hide the edge of a letter from the side: over `az` 20 look at every letter in a still.
- From the side (`az` over 35) the letters shrink: go closer.
- White blob on glass or lacquer: the key lamp is mirrored. Turn the camera 10 degrees or lower `key`.

### Light

Groups: `drums` (tubes in the window), `marquee`, `pay`, `bulbs`, `bulbs2`, `columns` (glass columns, any colour), `dome`, `tray`, `inside`, `hot` (the one shaft), `valve0..4`; from the parlour `key fill room street alarm sun`. Signs shine only when they are stronger than the room: `marquee` 1.5 to 2 with `key` at 0.6 to 0.8. Verdict bad: `key` to 0.12, `room` 0.25, `alarm` and `dome` 1, columns red. Strong changes at most two in any second.

### Sound

Drums tick with their true speed, stops clunk, tokens ring at every contact of the physics. Add with `sounds`: `verdict` (`mood`), `buzz relay whoosh motor valve gauge clank assemble paper spark bell sub`. Fields: top of `slot_sound.py`. Effects stay 7 dB under the voice. You cannot hear: read the report and say so.

## Checks

- [ ] `check` prints no problem
- [ ] hook, verdict, turn, pay-off side by side at thumb size: four different pictures
- [ ] every frame of one landing, one flight and the signature moment at full size: no jump when a drum rests, no ghost on chrome, no crawl
- [ ] no old word on the drums or signs after a cut
- [ ] about -14 LUFS, peak at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still move

`qa.py` reports edge clipping everywhere because the scene fills the picture; the safe area is judged by `check`.

## Limits

- A drum lights its surroundings as if it were plain ivory; the colour of its letters does not spill.
- In a flight, reflections move with the surface they are on. With `every` 6 this is invisible at slow speed, not in fast flights.
- Paper does not bend, tokens are the only free bodies, no people.
- A lamp keeps its place; only level and colour change.
- Lamps that stay at one level during a flight, patch or traced shot are stored as one sum: changing them means tracing that shot again. Lamps that change stay free.
- A lamp group at zero during a shot is not traced; marquee and pay glass can still be lit later, without spill.
- Fully traced frames (parts and camera together) are the expensive ones: keep them under 90 a film.
- Sound is measured, never heard.

## Quick drafts

The drawn versions still exist for a storyboard: `studio/src/v4/starter-slot-machine`, `kits/slot.tsx`, `kits/mela-slot-pro.tsx`. Never deliver them.

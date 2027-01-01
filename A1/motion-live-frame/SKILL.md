---
name: motion-live-frame
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the picture frame itself is the actor. One or two exact rectangles on a flat dark or light screen change place, size and shape (letterbox, slit, square, tall door, three panes, full screen) and look at one large world behind them; what they show, cut off, miss and find tells the story. Use for a cinematic or film trailer look without footage, letterbox animation, aspect ratio changes, reframing, split screen, window or panel reveal, a camera move over huge type, "something outside the picture", with a voice or with sound only.
---

# motion-live-frame

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here.

Starter: `studio/src/v4/starter-live-frame/` (a museum is open late, 18 s). Kit: `studio/src/v4/kits/live-frame/`; every form, ratio, split and push on three stills: `gallery.ts` (Commands).

## How the kit thinks: `film.ts`

Everything is data; `index.tsx` only draws it. Copy from the starter.

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { outside: "#C8D3C6", inside: "#22406B", ink: "#F4EAD5", face: "urbanist-black" },   // dark: [{ at, len, ink }] changes the colour outside
  things: [
    { id: "ring", draw: ring(560, 150), x: 2400, y: 640, ink: "#F0765A" },                     // back to front, world pixels, y down
    { id: "late", say: "late", size: 400, x: 540, y: 4150, at: 330, enter: "rise" },           // x middle, y base line, size height of a capital
  ],
  panes: [
    { id: "a", box: ratio("scope", { cy: 760 }), view: [1900, 980, 0.75], camera: [{ at: 0, len: 78, pan: 420, curve: "creep" }], shape: [{ at: 78, len: 20, box: ratio("door", { h: 940, cy: 740 }) }] },
  ],
  outside: [{ id: "n", say: "You have seen", size: 84, x: 540, y: 1100, at: 4, out: 76, enter: "rise", leave: "rise", beats: [4, 9, 14], ink: "#22406B" }],   // screen pixels
  rest_from: 465,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -36, fade: 30 }], sounds: [{ f: 98, s: "knock", note: "D3", db: -24 }],
};
```
See `ENGINE-PLAN.md` for every key until this file is complete. The check names every wrong key and value.

## Commands

```bash
cd A1/motion-live-frame        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/live-frame/gallery.ts LiveFrameGallery /tmp/g 0,40,80)      # all parts on three stills
# another typeface: npm pack @fontsource/<font> has woff2 files and the licence
.venv/bin/python tools/make_face.py <font file> <name> [--axes wght=800,wdth=90]      # then look.face: "<name>"
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from live-frame --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/frame_check.ts src/v4/reel<NN>/film.ts           # names, values, contrast, words cut at rest, empty panes, reading time; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
```

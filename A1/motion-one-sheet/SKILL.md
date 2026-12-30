---
name: motion-one-sheet
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one sheet of paper in an empty field is the whole film. It folds, opens, pleats, tears, is stamped, turned and flown, and becomes the next thing.
---
# motion-one-sheet (working version, grows during the build)

Everything is data in `film.ts`; `index.tsx` only draws `<Scene><Sheet/></Scene>` and a stamp. Paper is cut once along all fold lines, so nothing can stretch.

## Commands (from this folder)
```bash
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
.venv/bin/python tools/new_reel.py --from one-sheet --id <NN>-english-<slug> --comp <Comp>
cd studio
SCALE=0.8 node stills.mjs src/v4/kits/one-sheet/gallery.ts OneSheetGallery /tmp/g 20,60,110      # every form
bun ../tools/sheet_check.ts src/v4/reel<NN>/film.ts       # paper whole, words readable, writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> [draft|encode]
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
```

## Folds
`{ name, line: [[x,y],[x,y]], side: [x,y], dir: "over" | "under", only?, carry?, bend?, max?, free? }`. The line is given on the sheet as it lies after the folds before it; `side` is any point on the part that moves. `moves` close (`to: 1`) and open (`to: 0`) them; open in the reverse order, or together in one move. The crease springs back by itself (`flat: true` stops it).
Ready forms: `card(w,h,n,dir)` p1.. ; `zigzag(w,h,n)` z1.. (move all together); `gate` left right; `quarter` across down; `pleat(w,y0,y1)` tuck back (together): swallows the band y0 to y1; `letter(w,h)` sideL sideR cornerL cornerR pocket flap + `letterBox(w,h).on`; `envelope(w,h)` gives `{outline, folds, on, w, h}` left right bottom top; `plane(w,h)` cl cr dl dr half wing wing2; `page(x,h)` page, with a bend.
Several forms in one film: `acts`; the change must happen while the sheet is flat, old creases stay visible.

## Words
`says` in sheet pixels, `y` = baseline. `seen: ["pocket", ..]` means: x and y are meant on the sheet as it lies when these folds are closed; the kit finds the panel and the side. `side: "back"` is written as read after turning the sheet about its upright axis (`turn: 180`). `how: "stamp", in: f` with `<Stamp>` in `index.tsx` (see the starter). `set: true` for words that may be cut.

## More than one piece
`film.more: { stub: { sheet, forms, acts, moves, poses } }`, drawn with `<Sheet name="stub">`; its words say `within: "stub"`. `cut(outline, { y })` gives two halves with a perforated edge, `tearOff(f, at, restPose, corner)` their motion, `between={{ fold: "left", node }}` puts a card into an envelope, `flight(points, f, at, len)` flies the plane (nose at the sheet's top), `drift(f, at, len, pose)` lets a sheet fall, `tap(f, at)` a touch (add to `lift`), `Words` type on the ground (brand end only).

## Sounds
`sheet` (len) while a panel moves, `crease` (note) when it closes, `land` `pat` `stamp` (note) `ink` `tear` (len), and tap tick thud pluck glass air.

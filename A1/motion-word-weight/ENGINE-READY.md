# motion-word-weight: the kit is ready
```bash
cd A1/motion-word-weight
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from word-weight --id 279-hinglish-word-weight --comp WordWeight279   # copies the starter
cd studio
bun ../tools/weigh.ts src/v4/reel279/film.ts            # physics: motion.json, contacts, reading times, faults; --draft: one take only
SCALE=0.5 node stills.mjs src/v4/reel279/entry.ts WordWeight279 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/279_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel279/entry.ts WordWeight279 <frames> 279 <file name> draft    # without draft: final with sound, two copies
```
After every change of film.ts run weigh.ts again. All forms are in `kits/word-weight/film.ts` (types with comments); the starter shows beam, cords, ledge, bowl, pool. Every support is placed by its middle x and its top edge y. `cord.from` may be `{ above: y }`: straight over the knot.
Good to know: caps in one colour melt together when they lie on each other, alternate colours. A drop needs sqrt(2 * from / gravity) frames before `land`. `{ at, pay: 300, len: 34 }` lets a cord down by 300 px, negative pulls up. A cord let down faster than about 12 px a frame goes slack.
Film 278 takes: a word pushed off a ledge, a beam that is itself a word and spills everything into a level named spam, small words that level a beam, a last push that does nothing. Lagoon, indigo, papaya, cream; Archivo. For you: `rubik`, lifting and dropping (cords, carry), pile in a bowl, falling letters (`letters: { each }`, act `break`).
New since the first push: `gallery/film.ts` in the kit shows every part once (letters, break, bin with lid, mobile, slow motion, ledge that gives way, level that rises, layers). Slabs: `say: "THE\nWHOLE\nLIST", width: 430`. `solid: "box"` for words that slide or stand in stacks (true outlines catch on each other), with `look.air: 8` for a hairline between stacked words. Acts `grip`, `fly` (thrown, lands exactly on the frame), beam acts `limit`, `stiff`. `foot: { kind: "post", on: "id" }`. `texts: [{ with: "id" }]` rides on a pool or body.
Your four additions (cord `slack`, body `through`, cord from the foot of a word, length of a ground change) are merged. The space between words is 0.06 em wider now: weigh again after merging and look at widths. `weigh.ts` now judges a word where it is largest, long enough and in the safe area.

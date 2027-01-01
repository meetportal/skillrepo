# Engine ready

Merge this branch. Everything in `ENGINE-PLAN.md` exists under those names; additions are marked +.

```bash
cd A1/motion-plain-cards
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless uharfbuzz fonttools brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # in every new shell
.venv/bin/python tools/new_reel.py --from plain-cards --id 289-hinglish-plain-cards --comp PlainCardsHinglish
cd studio
bun ../tools/cards_check.ts src/v4/reel289/film.ts                  # layers, words, reading times; writes reels/<id>/film.json with the contact sounds
SCALE=0.5 node stills.mjs src/v4/reel289/entry.ts PlainCardsHinglish /tmp/s 0,30,60
# every action once, 90 frames each, the order is NAMES in gallery-sheet.tsx (n * 90 + 14, 26, 38, 60, 76)
SCALE=0.25 node stills.mjs src/v4/kits/plain-cards/gallery.ts PlainCardsGallery /tmp/g 14,26,38,60,76,374,386,398
cd ..
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/289_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel289/entry.ts PlainCardsHinglish <frames> 289 plain-cards-v2-hinglish draft   # without draft: final, two copies
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/289_draft.mp4
```

Worth knowing:

- + `useLook(look)` must be called above the film; actions take the card size from it. See the starter.
- Ids of an action are the cards from the lowest to the highest. `deal({ from })` and `slap` bring a card in, so only as its first move.
- `swing` belongs to `fan`: `unfan` before anything else, or `gather`, which closes it too.
- + `leaning(wall, ground, rot)`, `standing(x, ground, rot)`, `fanned`, `at([[x, y, rot], ...])`, `shift` (all to new places), `slap`, `wear(id, { at, to })`, `riffled(ids)` / `overhanded(ids)`: the order after a shuffle.
- `texts` with `on: "<card id>"` are printed on that card (second small line, or type on a grown card); without `on` they lie on the table under all cards.
- Words of a fan: raise them with `wy: -205` so that they stay in the open part.
- A card that is the ground now: `grow`. New cards dealt after it lie on it.
- Typeface: `font: "funnel"` (Funnel Display 800) or `"hanken"` (Hanken Grotesk 800) are free for you; `"young"` is the lead's. Another one: `tools/type_outlines.py` and one line in `type.ts`.
- Lead's palette: ground brick orange, cards cream, ink navy.
- Tell me what is missing in `reels/<id>/ENGINE-ISSUES.md`.

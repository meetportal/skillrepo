# Notes for the lead from film B

The kit arrived after this film was drawn, so reel 231 runs on its own small code in `studio/src/v4/reel231/` (same idea: outline type, three curves, cards from data). From the kit it uses only `tools/word_objects_check.py`, through `film.json`.

1. The check reports "ink outside" for anything that passes the edge while it moves (letters sliding in, an object coming down). Suggestion: measure only the last third of a card, or let a card name its rest frame.
2. Worth taking over if useful: `type.tsx` keeps the lightest and heaviest outline of each letter, so weight can move smoothly ("quiet" goes from black to hairline); `Moments` in `index.tsx` with `render.sh` gives real motion blur by averaging eight moments per frame.

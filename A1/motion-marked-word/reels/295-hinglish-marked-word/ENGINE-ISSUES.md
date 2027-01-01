# Found while building 295 on the kit

1. `edit`: a new word at the end of a line was put into the line below it ("Aapka invoice" to "Aapka spam"). Fixed in `film.ts`, `respell`: a new word belongs to its own line first.
2. `edit` to a page that is the same but longer: new lines now stand where that page has them, letter by letter, and keep their place through further edits. Good for an ending that writes itself: pages made with `.slice(0, n)`, one edit each.
3. Devices worth keeping: the second word on its own line under the slot, larger from page to page (`size` 2.1, 2.9, 4.3); a page whose text grows by a line on each cut above a fixed signature; the signature's mark taken off (`out`) while strokes run down the lines of the letter: he reads it.
4. x height 56 to 66 is too wide for a capital word with a name behind it: 50 at x 246 holds "Aapka kirayedar" and "Aapka spam filter" on one line.
5. `tools/flow_render.sh`: the small copy came out at 6.86 MB with a limit of 6.6. The rate now aims at 5.9e6 bytes.
6. A reading sweep: `out` of each line begins one frame before its stroke is done, the next line starts then. It says "he reads" without leaving four bars behind.
7. A mark that is being taken off left a hair of colour at its end for two frames. It now goes when it is narrower than a fifth of its height.

# Engine issues and new kit parts (film 261)

New parts, all in `kits/type-window`, general, old films unchanged:
- `slice` on a cut: `slice: [{ at, len, line: [[x, y], [x, y]], slip, gap }]` cuts the word along a line; the halves slip and part, the world behind stays. Give several words the same line.
- `splits` on the film: `[{ at, len, from, to, line, slip }]` a whole wall is cut and its halves leave; scene `to` lies behind. Continues a `slice` on the same line. Scene `from` ends at `at`.
- `open` keys take `rise` (the window climbs above the capitals), `top: "arch"`, `side` (wall left between letter and window).
- `side` may be keyed and go below 0: the windows then grow over the place of letters that are shut.
- `letters` keys take `show: 0`: single letters shut, `show: 1` opens them again.
- sound `snap`: a tight string is cut.

Notes:
- The counters of narrow Anybody capitals (D, P under width 60) are slits; a cap height of about 230 to 330 at 940 px keeps them wide enough for a pass.
- `cutAt` throws while another scene is shown; own worlds must guard by frame.
- A world that paints itself in the colour of the wall leaves a hairline round the letters; end the cut (`out`) when it is closed.
- `window_read` reports calm 0.9 to 1.0 for LIST, KAT GAYI and TEEN: the yellow kites stand strongly against the sky. The words read well at 270 px and the outline is whole (edge 1.00). Left so on purpose; perhaps the check should allow one small accent.
- The windows that shrink to three dots (`Shrink` in `reel261/film.tsx`) are drawn in the film itself; a general "pane turns into a shape" would be worth having in the kit.
- Dotless i and a dot of its own: the name is set as "Mailınfra", the dot is drawn by `Dot`. Text lists show it that way.

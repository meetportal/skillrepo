# Engine issues and new kit parts (film 261)

New parts, all in `kits/type-window`, general, old films unchanged:
- `slice` on a cut: `slice: [{ at, len, line: [[x, y], [x, y]], slip, gap }]` cuts the word along a line; the halves slip and part, the world behind stays. Give several words the same line.
- `splits` on the film: `[{ at, len, from, to, line, slip }]` a whole wall is cut and its halves leave; scene `to` lies behind. Continues a `slice` on the same line. Scene `from` ends at `at`.
- `open` keys take `rise` (the window climbs above the capitals), `top: "arch"`, `side` (wall left between letter and window).
- sound `snap`: a tight string is cut.

Notes:
- A sheet with `box` y 0 is drawn 6000 px upwards, so it cannot wait below the frame: write y 2. Could be left out for sheets with `y` keys.
- The counters of narrow Anybody capitals (D, P under width 60) are slits; a cap height of about 230 to 330 at 940 px keeps them wide enough for a pass.
- `cutAt` throws while another scene is shown; own worlds must guard by frame.
- A world that paints itself in the colour of the wall leaves a hairline round the letters; end the cut (`out`) when it is closed.

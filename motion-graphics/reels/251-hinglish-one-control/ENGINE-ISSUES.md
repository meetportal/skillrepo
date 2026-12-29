# Notes for the kit, from film 251

Added in general form in the kit folder (the lead has them now): `Press.on`, `Control lift`.

Wishes:
- A part that lets a colour leave one label and settle under another (words stay, the button moves). Here: words drawn above `Control name="btn"`.
- `control_check` counts a key with `curve: "cut"` as a form that is never seen.

Found in the finished render, fixed in the kit:
- **A text gone for one frame.** `Focus` mounted its blur filter on the first frame it was needed. Now and then the browser draws that frame before the new filter exists, and leaves out everything that uses it (frame 647: "Haath mat lagao." missing, back on 648). `flashes.py` does not see it. The filter is now always on the page and `Says` keeps the same tree when words leave. Other films rendered with the old `Focus` should be checked again.
- `tools/dropouts.py <draft> <final>` compares two renders of the same sources frame by frame. Such faults fall on other frames each time, so any difference is one.
- One render piece hung with no load on the machine; stopping it and starting again was enough.
- `flow_render.sh`: a piece that was stopped by hand counted as finished and the old file of that piece was joined in. Delete the pieces of the last run before a new one starts. Twice it was the middle piece that hung; three bundlers starting at once on one cache are the likely reason (webpack reports a failed rename there).
- `flow_sound.py` and `control_check.ts` were fine as they are.

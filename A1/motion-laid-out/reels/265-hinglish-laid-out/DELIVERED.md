# 265, Ek desk ki planning

Delivered: yes. 28.0 s, 840 frames, 1080x1920, 30 fps. Normal copy 7.9 MB, Drive copy 6.46 MB.

**Critic marks** (each a fresh reader, stills and sheets): 8.0 animatic, 8.0 second animatic, 8.3 finished film, 8.4 finished film.
The three faults named in the last round were fixed after it (Ruko. centred, the ring drawn as one stroke, the brand stands about ten frames longer), and one leftover title behind the laptops was taken out. That version was checked, but not marked again: four rounds were used. The aim of 8.5 was not reached on paper.

**Checked:** lay_check and flow_check clean, no dropped frames between two renders, flashes.py names frame 466 (looked at: only the ruler coming to rest, nothing flashes), transitions frame by frame, the film at 270 px. About -14.6 LUFS, true peak -1.9 dB or lower in both copies. `tools/qa.py` is not in this folder and was not run. The sound was only measured, nobody listened to it.

**Weak:** "Sirf invoices" (565 to 640) is the calmest picture and leaves the bottom third empty. The phone stands still but for its three buzzes. The voice has no word for bounce; the picture says it ("Wapas.").

**For the kit:** `nudge` in `lay.ts`; `same()` (lines set to one width) and the drawings chai, ring, laptop, bill, wapas, phone in `reel265/film.ts`. A thing that leaves unseen by `out: "near"` can cross the picture if the camera comes back at that moment: let it go earlier.

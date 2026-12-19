# Reel 11 builder QA notes

Final (review round 2 fixes): `deliverables/v4/mailinfra_reel11_clay-diorama_hinglish.mp4`, 26.8 s, -14.0 LUFS, -1.7 dBTP, one full render through light.sh (53 min at idle priority). QA: frames 384 to 387 are the solid peak of the clay splat wipe; pops at 216 (crack) and 652.

Voice: Bella (Hinglish), 48 words; since review round 2, `tools/space_vo.py --gap 0.45` adds 6 sentence pauses (24.0 s). Music: hear-what-they-say.mp3 from 62 s (reels 05 and 07 use 0, reel 10 uses 31), bed at -12 dB.

## Finishing pass (after the handover)

Stills at half scale of every shot from the interrupted draft, then targeted stills after each fix.

- Headlines sat at y 220 to 250, under the Instagram top bar: all moved to y 290 to 300.
- "Mail Infra" was a small Lora kicker that only appeared once "alag" began, so the brand name was spoken over a frame with no words: it is now a big brand blue clay headline landing on the spoken "Mail", with "ALAG" and "DOMAINS." stacking under it on their words.
- The shop signs sat behind the roof eave, so every low shot cropped the top of the letters and the warm-up close-up showed a giant cut "trybrand.co": signs moved onto the door beam, and the warm-up camera raised and pulled back so the whole room front is in frame.
- The SPF and DMARC plates and the limit dial clipped at the frame edges: lock and limit cameras pulled back about 1.5 units and the limit target moved toward the dial.
- Smoke from the cracked roof drifted behind the MAIL INFRA headline: puffs now finish within about 1.3 s.
- The payoff headline was still fading while the end card dissolved in (double exposure): it now clears 9 frames before the end card, and the end card starts 7 frames later (on the voice's "mailinfra.co").
- "HAR INBOX WARM." ended at y 1520: moved up to y 1210.
- After the full build: crack smoke sat behind "TOOT JAATA HAI." for the whole shot; puffs now hug the roof (lower, smaller, drifting sideways). The orange splat wipe held solid for 6 frames; its hole now opens on the cut frame.
- Wrote `cues.py` so the cue list and shot list follow the timing (the end card moved), with a pop on the MAIL INFRA word and a squish on the end card arrival.

## Review round 1 fixes (blind score 7)

Findings in `reviews/reel11_r1/review.md`; checked with half-scale stills through light.sh.

1. Weak collapse: the house is rigged with pivoted walls; on "toot" the roof halves split, then on "jaata" the walls topple outward with a bounce, the roof drops onto the envelope pile, dust bursts from seven impact points, and the camera gets a 2 frame jolt. The rubble later sinks into the ground instead of squashing.
2. Unreadable envelopes: the clay envelope has a darker V flap, two crease bars and a bigger orange seal; the pile leans toward the camera so faces read instead of edges.
3. End card hold: END_LEN 135 frames (4.5 s), so the card holds well over 3 s after it builds.
4. Wash-out flash: replaced by a dark vignette pulse on the impact (and a small one on the crack).
5. Signs: the street shot is framed so "getbrand.co" and "trybrand.co" read in full; the padlocks hang lower (y 0.9) and the gate camera is raised so the "trybrand.co" sign reads above them; the limit camera targets the gauge so it sits inside the frame.
6. Title moves by meaning: GHAR and KAISA HAI rise in place, TOOT and JAATA HAI crack in from two halves, MAIL INFRA drops and bounces, SPF/DKIM/DMARC, SAFE LIMIT and SAFE DOMAINS stamp down, SCALABLE SENDING drops.
7. Stray duplicate: the hook lines rise in at full size, no tiny pop.
8. HAR INBOX WARM sits in the sky above the roof.
9. Dead lower half: close-ups use a view offset that puts the buildings around y 900 to 1400, plus three foreground bushes in front of the street.
10. Audio: 0.3 s sentence pauses (air before MAIL INFRA), a synthesized low clay thud (`11-thud`) and a squish on the impact, three distinct lock clicks (`11-lock1` to `11-lock3`) on SPF, DKIM, DMARC; `reels/11-hinglish-clay-diorama/sfx.py` now holds the synth.

## Review round 2 fixes (blind score 7)

Findings in `reviews/reel11_r2/review.md`, compared with round 1; hard defects verified with half-scale stills at each cited moment before the render.

1. Collapse read as a cut: the world animates on twos but the collapse now runs on ones over 16 frames (gravity ease in, a small rebound), so the walls visibly fall; impact dust, jolt and thud moved to the new impact frame.
2. and 3. Overlapping titles: no title drops through another any more. SAFE DOMAINS SCALABLE SENDING is four lines, each in its own slot (SAFE stamps, the rest rise); LIMIT., DKIM. and DMARC. rise instead of stamping; the stamp starts at 1.3x instead of 1.7x.
4. Envelopes through titles: the gate envelopes fly low and sideways out of frame (height 1.4 to 2.2, small arcs), below the title band.
5. Missing or cropped title: SAFE LIMIT. leaves just before SAFE lands, and the new lines never scale past the frame.
6. Cropped signs and gauge: the gate, limit and wide cameras pull back with a 40 degree lens and target the middle of the street, so the neighbour signs and the gauge sit inside the frame.
7. Title typography: titles 108 to 160 px with crisp 6 px shadows; "har inbox pe" 66 px.
8. Empty field after the collapse: the first new house rises as MAIL INFRA lands, the others follow on "alag" and "domains".
9. Slow hook: the opening camera is about 40 % closer, so the house and envelopes fill the frame.
10. Mix: 0.45 s pauses (air before MAIL INFRA); thud and squish on the new impact frame; distinct lock clicks kept.

## Known weaknesses

- QA flags frames 370 to 373 as empty: the solid orange clay splat at the peak of the wipe into the locks.
- QA flags edge clipping on every frame because the 3D world fills the frame; nothing important clips (checked on stills).
- The clay is convincing in stills, but the orbit is slow in the first half and the room shots rely on the stop-motion squash for life.

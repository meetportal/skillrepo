# Reel 08 self QA

Style: Globe Arcs (English, Brian). One continuous camera around a dot-matrix night globe; no hard cuts.

| # | Frames | Voice | Picture |
|---|---|---|---|
| 1 | 0 to 76 | Every cold email takes a trip. | dolly in from orbit; acme.co pin lights, one teal arc launches toward Europe |
| 2 | 76 to 122 | Most never land. | the arc turns red mid-flight and falls into the Atlantic; three more fail |
| 3 | 122 to 231 | Send it all from one domain, and it ends in spam. | dive to a horizon close-up on the pin; sixteen arcs fire, the pin heats blue to orange to red with a heat bar; on "spam" every arc turns red and drops, red edge flash |
| 4 | 231 to 331 | Mail Infra spreads your sending across separate domains | whip back to orbit; four new sender pins slide out along dotted trails to separate places, each with a domain pill; teal arcs land with pulses |
| 5 | 331 to 384 | warms every inbox | push into Europe; inbox points glow orange with breathing rings, soft orange arcs arrive |
| 6 | 384 to 504 | sets SPF, DKIM and DMARC | arc over the Atlantic to a close-up on acme.co; three orbit rings snap on per word and lock green with chips |
| 7 | 504 to 588 | and keeps each inbox under a safe limit. | horizon shot over Africa; evenly spaced green launches from Berlin and Cairo; sending-pace meter springs from risky into the safe band and pulses on each launch |
| 8 | 588 to 628 | Built to land. | pull far back; a ring of green arcs lands with persistent trails |
| end | 628 to 718 | mailinfra.co | cream end card opens as a circle from the globe centre |

## Checks

- Stills from a bundle at every shot and around every camera whip; frame strips across 231, 384, 504 and 628.
- Fixed in self QA: Catmull-Rom overshoot pushed the sender out of frame in shot 6 (monotone tangents); giant pink heat ring and white-clipped arcs in close-ups (zoom-scaled pins, rings, heads, thinner tubes, lower head gain); acme.co label under the headline (flips below in close-ups); near-black frames on the Europe to Atlantic and Atlantic to Africa whips (routed through a higher orbit); pacing shot showed no launch point (reframed so Berlin sits on the horizon).
- qa.py: no holds; the only pop is the end-card circle at 639 (intended).
- Audio: -14.0 LUFS, -1.8 dBTP.

## Known weaknesses

- Domain names are mock (acme.*) and the sender locations are symbolic; a domain is not a place.
- Pacing arcs leave the frame upward quickly; the meter carries the idea more than the arcs.
- Headlines share one top-left treatment across shots; variety comes from the camera.

## Fix round 1 (blind review 5.5/10)

Part of this round was in the checkpoint commit d320ee3 from the interrupted builder and is verified here on stills; the rest is new.

1. Headline overlap: each headline block leaves inside a per-line mask in 6 frames and finishes the frame before the next block starts, so ENDS IN never slides over ONE DOMAIN.
2. Headline gaps: blocks chain back to back on the voice; the limit block now reads KEEPS EACH INBOX / UNDER A SAFE LIMIT. with SAFE LIMIT. landing on "safe" instead of appearing on "and".
3. Transitions: no motion blur on anything. Moves are a dive into the acme.co pin, a hard cut on a bass hit with a brand-blue flash (Mail Infra), a push into Europe, a hard cut with a green flash (SPF), a whip to the Africa horizon and a pull back to the whole globe.
4. FX through headlines: the headline band has an opaque scrim (0.97 at the top, 0.95 down to y 430, clear by y 700), so arcs and beams no longer run through the letters.
5. End card: the globe blooms into cream from its centre and the reel's own card opens from there (118 px headline, 52 px proof rows, 104 px pill, logo and pill hit on the beat, a looping shine and drifting dots, no dead stillness).
6. Domain chips are projected from their 3D anchors every frame with leader lines and flip side to stay on screen.
7. The sending pace meter sits at y 1150 to 1430 with 44 px labels; SPF, DKIM and DMARC chips at y 1300.
8. Music: bass-lifted arpent bed (`make_bed.sh`) from 60 s at -9 dB; impacts on every cut and on the pill.
9. Hook: the first headline is already on frame 0 and six teal trip arcs leave acme.co for Europe during the first two seconds; ambient arcs keep moving underneath.
10. Right rail: chips and pills are clamped to x 900; headlines fit 820 px from x 76.

Build: `bash reels/08-english-globe-arcs/make_bed.sh`, then `GL=swangle CONC=2 ENTRY=src/v4/reel08/entry.ts OUT=out/v4 MUSIC=out/v4/08-english-globe-arcs_bed.wav MUSIC_START=60 MUSIC_DB=-9 tools/build.sh 08-english-globe-arcs GlobeArcs mailinfra_reel08_globe-arcs_english 6.5`. Final 23.800000 s, -14.0 LUFS, -1.4 dBTP, LRA 1.5 LU, render 26 min at CONC=2. qa.py: no pops, holds or empty frames. Strips checked at the hook, the dive, both hard cuts, the whip to Africa and the bloom into the end card.

Known weaknesses: the voice is dense so LRA stays low; sender locations are symbolic; the hard cut at SPF lands on a near-empty green-flashed horizon for about 6 frames before SETS arrives.

## Fix round 2 (blind review 7/10, reviews/reel08_r2, last round)

Survivors from r1: headline gaps and clipped swaps, a short end hold, a small meter, a flat mix. Kept: the dotted globe craft and the dive into the pin, the colour script (cyan travel, red spam, orange warm-up, teal auth and limits), the trip premise and the SPF/DKIM/DMARC orbits.

1. End card holds about 3 s after it is built (END_LEN 116).
2. Headlines at 128 px fitted to 820 px, at most two words per line, three lines where needed, under a deeper scrim.
3. Swaps: each headline exits in 4 frames ending on the frame the next one enters (entry starts a frame early), so there is no empty frame and no two headlines share a mask.
4. Lower frame: the sending-pace meter is larger (54 px labels, 64 px knob, 320 px panel at y 1170 to 1490) and flashes teal when the knob settles in SAFE; chips sit at y 1360; domain labels stay between y 790 and 1440.
5. MOST NEVER LAND: six failing arcs instead of three, each ending in a larger red flash and ring.
6. Warm-up: three orange beams to three inboxes, 12 frames apart, instead of ten.
7. DNS chips hold 0.4 s longer and the meter enters only after they are gone.
8. Meter doubled in presence (see 4).
9. Domains renamed to the yourbrand family (yourbrand.com, tryyourbrand.com, yourbrandhq.com, getyourbrand.co, yourbrand.co).
10. Mix: launch and land whooshes thinned, 0.3 s of air before "spam." and 0.35 s before "Built to land.", 0.14 s at sentence ends, a sub hit under SPAM. and under LAND., an impact on "Built".

Hard-defect pass (stills at every cited time, mapped to the new timing): headline swaps overlapped glyphs (frame 360) and the auth chips faded under the meter (540), fixed; the taller headlines then pushed the domain chips into DOMAINS. and into each other (354), fixed with a lower band (y 790+) and a vertical de-overlap with an upward fallback; all re-checked on stills before the final render.

Round 2 build: 25.7 s, -14.0 LUFS, -1.7 dBTP, LRA 1.4 LU, render 20 min. qa.py: no holds; pops are the hard cuts and flashes. Final checked at 0, 120, 188, 255, 330, 360, 380, 433, 535, 540, 575, 640, 656, 680, 720, 770.

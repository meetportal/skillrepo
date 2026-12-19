# Reel 09 builder QA notes

Final (review round 2 fixes): `deliverables/v4/mailinfra_reel09_myth-or-fact_hinglish.mp4`, 26.8 s, -14.1 LUFS, -1.7 dBTP, one full render through light.sh. QA: pops are the title and stamp slams; frames 663 and 664 are the 2 frame handoff where the end card logo arrives on the cream.

Voice: Bella, 41 words, scribe transcript matches the script. Per-word pauses from `space.py` give each question a beat of about 0.4 s for the countdown; total 23.5 s of voice, reel 25 s.

## Pass 1 (draft at half resolution, then full build)

- Envelopes landed on top of the domain chip text: they now fly behind the chip and shrink into it.
- "Domain burn ho jaata hai." overflowed the frame on one line with the cross icon clipped at the left: now two centred lines under the cross.
- Myth 1 stamp was small and sat on the question; enlarged and moved to the card corner.
- Myth 3 stamp left too early for a full-bleed moment; holds 16 frames now, "Teeno zaroori." arrives sooner.
- QA: empty frames 0 to 4 (title not yet slammed) and 51 to 58 (cream page before the card). MYTH is already landing on frame 0; the card flips in during the page wipe and the banner drops in with it.
- Myth 2 opened on 14 frames of empty yellow and navy: the wipe now completes on the spoken "Naya", gauge pops in with it.
- The split panels opened too slowly into Myth 3: now 12 frames.

## Pass 2

- Stamp texture read as uniform TV noise at full resolution (fine-grained holes): replaced with sparse low-frequency ink blotches plus rare fine specks; reads as rubber stamp ink in stills.

## Pass 3 (finishing build after the handover)

Half-scale draft, full-resolution stills of every shot and 30 fps strips around each transition.

- The MYTH ya FACT banner sat at y 222 under the Instagram top bar: moved to y 268.
- The Myth 1 stamp landed on "do?" and the strike-through was one fixed-width bar: the card is taller (430 to 990), the stamp sits in the card's empty lower right with its ink splat thrown mostly downward (`Splat up` factor), and each question line gets its own strike that fits the line width.
- Myth 1's explanation ("Domain burn ho jaata hai.") ended at y 1580 and the gauge label in Myth 2 at y 1700, inside the caption zone: explanation moved up with a smaller cross, gauge recentred at y 1336 with r 300 and its label at y 1384.
- Myth 3 opened on about 12 frames of empty navy: the three tiles now drop in at the cut as dim slots and light up on SPF, DKIM, DMARC.
- The screen-wide Myth 3 stamp sat on the tile labels: a navy scrim rises under it for the 10 frames it holds, then the stamp leaves before the toggles flip on.
- The FACT shot dissolved into the end card through a muddy double exposure: the cream fact card now grows to full frame (12 frames) while its content fades, and the end card content dissolves in on top of the same cream.
- Title MYTH and FACT? touched the frame edges at full slam size: 230 and 216 px.
- Swoosh moved to the card growth, low thud added under the end card arrival.

## Review round 1 fixes (blind score 7)

Findings in `reviews/reel09_r1/review.md`; checked with half-scale stills through light.sh.

1. Dead green frame: FACT slams big (940 px) at the centre while the iris is still opening, then shrinks to the top as the card flies in on a snap spring (landed within 0.3 s); the card starts fully off frame, so no sliver peeks.
2. Unused bottom: the SPF/DKIM/DMARC tiles are 25 % bigger (200 px rows, 112 px labels, 1.25x toggles) with "optional?" and the verdict under them, ending around y 1420; the gauge is 20 % bigger (r 360) and sits lower with its label under it.
3. Myth 2 stamp: lands on the "full speed?" headline in the yellow band; the gauge stays readable.
4. Muddy dissolve: the fact card fills to flat cream (its text fades first), then the end card builds on clean cream.
5. End card hold: END_LEN 120 (4 s).
6. Header collision: the MYTH ya FACT pill fades and lifts away during the split push and returns once the toggles shot settles.
7. Empty containers: the quote card and the fact card land with their words already written in ghost grey; each word turns full colour on its spoken word; the toggle rows land with their labels and toggles.
8. Thin illustration: the gauge needle shakes harder and the gauge glows red at "full speed?" (green when it settles); toggles squash the knob and the track when they click on; the quote card and the fact card lift with a growing shadow.
9. Shake edges: the yellow and navy panels are overscanned by 60 px.
10. Mix: more air before "Fact" (word gap 0.35 s in `space.py`), countdown ticks 7 dB quieter, and a synthesized sub (`09-sub`) under all four stamps.

## Review round 2 fixes (blind score 7, last round)

Findings in `reviews/reel09_r2/review.md`, compared with round 1 (the reviewer reversed two round 1 choices: ghost text and the stamp on the headline); hard defects verified with half-scale stills at every cited moment.

1. Blank cream before the end card: a local fast end card (`reel09/endcard.tsx`, 8 frame build, logo visible from its first frame) starts while the grown fact card's text is fading.
2. Unused bottom: the split seam moved up to y 880 and the gauge grew to r 420 centred at y 1400; the setup tiles are 228 px rows with "optional?", the timer and "Teeno zaroori." under them down to y 1490.
3. Stamp on the claim: the myth 2 stamp lands beside the claim on the seam (x 360, y 936), clear of "full speed?" and of the gauge's red zone, slamming from 1.45x.
4. "Teeno zaroori." holds about a second: it lands as the takeover stamp lifts, and the voice gap before "Fact" is 0.5 s.
5. Ghost text: the quote card lands with the whole question at full strength.
6. Tiny secondary UI: header pill 66 px, domain chip 70 px, MYTH/FACT pills 380 x 150 at 74 px, countdown ring 232 px with a 110 px "?".
7. Card through the stamp: FACT shrinks to the top first (frames +3 to +10), then the card slides in below it.
8. Grey checklist: no ghost rows; each row builds with its tick on its word; "Mail Infra" lands with the card.
9. Illustration: gauge glow and redline shake, toggle squash and card shadows kept from round 1.
10. Mix: countdown ticks a further 5 dB quieter; sub under every stamp kept.

## Known weaknesses

- The flat 2D look has no depth beyond drop shadows and the stamp shadow.
- During the Myth 2 to Myth 3 split the outgoing question passes under the banner pill for about 6 frames.
- The fact card sits half empty for about a second while "Mail Infra" is spoken, before the checklist starts.
- "yourdomain.com" is a placeholder domain on the chip.
- QA flags edge clipping on the split and full-bleed shots: those are the deliberate full-bleed colour panels.

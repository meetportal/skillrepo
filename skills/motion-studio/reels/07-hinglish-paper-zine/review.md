# Reel 07 paper zine: builder QA notes

Voice: Bella, 44 words, scribe transcript matched the script word for word ("Mailinfra" spoken as one word, as intended). Six sentence pauses of 0.28 s, VO 23.0 s. Final 24.8 s, -14.0 LUFS, -1.8 dBTP.

## Pass 1 (half-scale preview, contact sheets)

- Ransom words overflowed the frame (SAARI SENDING?, MAIL INFRA, SAFE LIMIT, DOMAINS., SCALABLE): added auto-fit to 940 px.
- Pink scribble vanished on the pink scrap behind it: that scrap is now sky blue.
- Burn shot sat high with an empty lower half: card and flames moved down 100 px.
- Suns were hidden behind the inbox trays: bigger suns, moved out to the sides, bigger trays.
- The SET stamp covered the C of DMARC: stamps now sit over the ticket edge, labels 96 px.
- Removed a decorative "sorted." scrap that was not in the voice.

## Pass 2 (full render, qa.py, full-res stills)

- qa.py: no holds, no empty frames. Pops at 180 (SPAM bin slap), 314 and 316 (inbox trays slap), 426 (DMARC ticket): all intended slaps.
- First frame was only one letter on two scraps: the title now starts six frames early so frame 0 already shows "EK" landed.

## Known weaknesses

- Flames are a regular row of tongues; they read as paper flames but are simple.
- Lower third of the auth and limit pages is quiet.
- The burnt half of the domain card is a gradient, not a charred paper edge.

## Fix round 1 (blind review 5/10)

Most fixes were already in commit df058a1 (seamless paper texture, paper flames with char and embers, varied transitions, eased knob, bigger end card, targeted pauses, stereo sfx) but had not been rendered. This round verified them on full-resolution stills and added:

- Sync: every visual was 6 frames ahead of the voice (the mix starts the voice at 0.2 s). `t()` in `timing.ts` and `cues.py` now add 6 frames; the hook title still lands on frame 0.
- DNS stamps: smaller (42 px text, 7 px border), moved to x 470 on the ticket so the scaled group ends at about x 870, with a clear gap after the C of DMARC; DMARC label 70 px.
- Auth page: the three ticket blanks slide in with the punch transition and each label wipes in on its word, so the page no longer opens on 15 frames of bare kraft.
- Warm page: inbox cards arrive with the tear instead of waiting for "inbox".
- Final page: DOMAINS., SCALABLE and SENDING. fitted to 800 px around x 500 (they reached x 1000), the black scrap narrowed to match, tapes moved off the S and the full stop, the whole block lowered 100 px to centre around y 900.
- Music: `music.sh` now cuts a steady section from 96 s of hear-what-they-say, widened, at -10 dB.

Build: `bash reels/07-hinglish-paper-zine/music.sh`, then `GL=swangle CONC=3 ENTRY=src/v4/reel07/entry.ts OUT=out/v4 MUSIC=out/v4/07-music-wide.wav MUSIC_START=0 MUSIC_DB=-10 tools/build.sh 07-hinglish-paper-zine PaperZine mailinfra_reel07_paper-zine_hinglish 3.4`.
Final 25.7 s, -14.0 LUFS, -1.7 dBTP, LRA 2.4 LU, render about 14 min. qa.py: no holds, no empty frames; pops are the intended slaps.

## Fix round 2 (blind review 6.5/10)

Findings in `reviews/reel07_r2/review.md`. Hard defects first, each checked with half-scale stills at the cited moments (through light.sh) before one full render. Final 26.7 s, -14.0 LUFS, -1.7 dBTP; qa.py: no empty frames, no holds; pops at frames 88 to 94 are the three marker strikes.

1. Unused bottom: the hook pile, domain card and YAHI GALTI sit 60 to 80 px lower; the burn is bigger and lower (card at y 960, SPAM bin at y 1250); the infra domain cards and the limit envelope pile are on the page from its first frames.
2. Hard cut to a near-empty frame: the hook page now tears away (the Tear transition) over the burn page, whose caption has already landed.
3. Blank sheet after the SPAM flip: MAIL INFRA lands on the flip's last frame and the three domain cards follow within 12 frames.
4. Slow ransom type: every word drops whole, each letter 0 to 4 frames late (jitter), instead of one letter per 2 frames.
5. Empty containers: the inbox warm bars start filling as the cards land; the DNS tickets land with their SPF, DKIM and DMARC labels.
6. Small burn: flames 1,000 x 620 px, the page pushes in while it burns, SPAM is 150 px on a 780 px bin; the flames, smoke and falling envelopes stay below the caption strip.
7. Envelopes cut at the edges: they wait in a pile inside the frame (x 170), travel to x 900 along the dashed line and stack there.
8. Smeared strike: three bold rough strikes with gaps replace the eleven-bar scribble.
9. End card hold: END_LEN 130 frames.
10. Mix: a paper tear under the hook tear and the limit page, a louder fire crackle under the burn plus a second crackle, stamps and slaps on the infra arrivals; the voice already has a 0.45 s pause before MAIL INFRA.

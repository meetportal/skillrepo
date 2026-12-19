# Reel 14 versus split: builder QA notes

Voice: Brian, script unchanged, spaced with `tools/space_vo.py --gap 0.25` (seven pauses, 25.75 s; raw timings in `words_raw.json`).

Build: `GL=swangle CONC=2 ENTRY=src/v4/reel14/entry.ts OUT=out/v4 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=80 MUSIC_DB=-10 tools/build.sh 14-english-versus-split VersusSplit mailinfra_reel14_versus-split_english 10.8`. Render about 21 min at CONC=2.

| Shot | Frames | Voice | Picture |
|---|---|---|---|
| 1 split | 0 to 113 | There's a hard way and a right way to set up cold email. | divider sweeps in from the right on frame 0, a crumpled red envelope against a calm navy one, THE HARD WAY and THE RIGHT WAY pills on their words, SET UP COLD EMAIL across the split |
| 2 hard | 113 to 356 | The hard way: one domain, cold inboxes, missing records, no limits. Straight to spam. | divider slides right, dashed slots, four jittering rows slap in with red X badges and strikes, the envelope arcs into a SPAM tray that shakes |
| 3 good | 356 to 669 | The Mail Infra way: separate domains, warmed inboxes, SPF, DKIM and DMARC set, safe limits per inbox. | divider slides left, the pill becomes THE MAIL INFRA WAY on "Mail", four calm rows check off, SPF, DKIM and DMARC light word by word, the gauge settles in green |
| 4 inbox | 669 to 727 | Straight to the inbox. | divider sweeps off to the left, the Mail Infra world fills the frame, the envelope lands in the INBOX tray with a green burst |
| end | 727 to 827 | mailinfra.co | cream iris with a green rim from the tray, end card with hit and shine |

## Pass 1 (stills at 0.4 scale)

- Intro pills and envelopes were sized by the shared column scale and came out small (pills about 30 px tall). Fix: pills and the hero envelope get their own fit scale from the region width (pill text about 59 px at the split).
- Rows felt sparse. Fix: rows scale up to 1.08 when their side has room, dashed slots appear with each divider move so the section never opens empty.
- The flying envelope crossed STRAIGHT TO THE. Fix: lower arc and the line sits on a dark backing in front of the flight.
- The end card said "Link bio mein hai" in an English reel. Fixed to "Link in bio".

## Pass 2 (full build)

- qa.py: no holds; the pop at 716 is the iris start; empty frames 720 to 724 were the iris filling the frame before the card. Fix: eased iris over 13 frames with a 1650 px radius so the card starts as the iris completes.
- Mail Infra badges reached x 930. Fix: right content bound 905 and the column scale capped at 1.08.

## Final

27.6 s, -14.1 LUFS, -1.7 dBTP, LRA 2.0 LU, render 11.5 min. qa.py: no pops, no holds; frames 723 and 724 are the full cream iris just before the card content (2 frames). Strips checked at the hook, both divider moves, SPAM, the full sweep, INBOX and the iris.

Known weaknesses: the envelope's final flight is partly hidden behind the STRAIGHT TO THE backing; the losing side at its narrowest is only a dim sliver; the end card leaves the lower fifth to the cream glow.

## Fix round 1 (blind review 6.5/10, reviews/reel14_r1)

Kept: the INBOX box blooming into the teal-rimmed cream iris, the 6-frame divider whips with rim glow, the maroon hatch against navy grid colour logic and the end card.

1. Hook: COLD EMAIL wipes in on frame 1 and holds to the first divider move (3.5 s); THE HARD WAY and THE RIGHT WAY pills land on frames 2 and 5 instead of on their words.
2. VS badge: tilts only with the divider's speed (capped at 28 degrees) and is level once a move settles; 92 px; pills keep at least 72 px from the divider, so 24 px or more clear of the badge.
3. No dashed placeholder slots: each row builds from nothing on its voice cue.
4. Vertical use: rows scaled about 13 % (136 px tiles, 56 px labels, 180 px pitch) and centred on y 960; the envelope docks at the bottom (y 1420) and flies into the payoff box.
5. Slivers: a side narrower than 0.42 of the column shows only its colour, texture and one round X or check icon, no micro list.
6. Payoffs: SPAM. and INBOX. are 132 px words in a 600 px box (about 60 % of the frame) at the centre of the side, landing with a pop, a flash, a shake (spam) or a particle ring; the rows dim to 14 % behind it.
7. One container per payoff (the tray's back panel is gone) and the STRAIGHT TO label sits 52 px above the box.
8. No strike-through: hard-way words desaturate to muted after their red X.
9. Audio: 0.4 s of air inserted before "spam." and "inbox." (`pauses.py`, on top of the 0.25 s sentence pauses), a synthesized sub hit plus a hit under each payoff, music bed raised 2 dB to -8.
10. End card: the green iris glow inside the card fades out within 7 frames.

Round 1 build: 28.4 s, -14.0 LUFS, -1.6 dBTP, LRA 1.7 LU, render 11.4 min at CONC=1. qa.py: no pops, no holds; frames 746 to 748 are the full cream iris just before the card. Stills checked at 6, 30, 250, 330 to 345, 470, 620, 712 to 760 and the final at 4, 336, 340, 727 to 760.

## Fix round 2 (blind review 6.5/10, reviews/reel14_r2)

Survivors from r1 were structural (static hook, unused space, a parked envelope, ghost rows, the end-card glow, a flat mix), so this round changed the structure rather than patching. Kept: the 6 to 9 frame divider whips with rim glow, the losing side reduced to a strip with one icon, the iris out of the INBOX box, the colour logic and the end card.

1. Hook: COLD EMAIL at 124 px on frame 0 (about 3x), envelopes breathe, and the divider whips to the hard side on "hard" (0.47 s), to the right side on "right" and back to centre on "set up".
2. Space: the talking side now gets the frame (divider at 880 and 160) and its column scales up to 1.25 around y 960; no parked envelope.
3. Payoff boxes grow continuously from "Straight" and land SPAM. or INBOX. on their last scale frame; no empty box with an icon.
4. The envelope is a courier: it hops to each row as it is named, bounces off the hard-way X (recoil and shake) or glides past the check, then flies into the front of the box and shrinks into it as the box pulses.
5. Rows slide away and fade to zero before the payoff; nothing ghosts behind the box.
6. INBOX. holds 0.8 s before the iris, and a copy of the box sits above the bloom for its first 6 frames so the word is never covered.
7. The green origin glow on the end card is gone.
8. No typewriter wipes: every word pops in whole with a 3-frame scale and fade.
9. Depth: rows sit on shadowed cards, the envelope has a drop shadow and a path, the grid and hatch parallax with the divider.
10. Mix: 0.5 s of air before "spam." and "inbox.", 0.3 s at sentence ends, a reverse whoosh into each payoff, sub and hit under both, whoosh and hit on the intro whips.

Build: 29.3 s, -14.1 LUFS, -1.7 dBTP, LRA 1.8 LU, render 8.6 min. qa.py: no holds; pops are the intro whips; frames 774 and 775 are the full cream iris before the card.

## Fix round 3 (reviews/reel14_r3, targeted at hard defects)

- Minimum sizes: row labels 64 px in a wider 880 px column (52 to 57 px on screen at the narrowest side), header pills never shrink below 44 px main text: a pill that would go smaller is hidden instead (the side then shows only its strip icon), the VS badge moves below the pills during the intro so both pills fit at the centre split.
- No overlaps: the list slides away 12 frames before STRAIGHT TO / STRAIGHT TO THE, each row has its own 130 px envelope slot between the text and the badge, and the envelope is fully absorbed one frame before SPAM. or INBOX. lands.
- Payoffs: the box scales in over 6 frames and the word lands on its last scale frame; INBOX. keeps full contrast under a copy of the box for the first 8 frames of the bloom.
- Layout: rows on a 200 px pitch centred on the frame (about y 640 to 1340), payoff box 700 px at y 1000.
- End card starts as the iris completes (no flat cream frames).
- Stand-off at the centre split: both envelopes pulse a ring and the hard one shakes harder.
- 0.55 s of air before both payoffs.

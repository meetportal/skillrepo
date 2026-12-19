# Reel 06 blueprint: own QA notes

## Pass 1 (half-scale preview, contact sheet of 24 frames)

- Hook frames 0 to 20 showed only pencil guides on empty paper. Fix: the envelope draws from frame 0 in 14 frames, camera starts close on it.
- The pan from the title to the column crossed 400 px of empty paper with only the pen floating. Fix: a section line A-A with arrowheads, circled letters and an italic note sits between the regions and is drafted during the pan.
- The camera left the warmed inboxes before the warm-up curve finished. Fix: chart draws 8 frames earlier and faster, camera holds on it until 14 frames before SPF.
- Finale lines overlapped the tilted sheet. Fix: sheet zooms out further and drops 250 px during the tilt; the extra footer line was cut.
- MAIL INFRA was 985 px wide at the 1.12 push. Fix: size 124.

## Pass 2 (full build, full-resolution frames)

- QA flagged empty frames 1 to 3 and 120 to 122. Fix: the envelope and its pencil guides start before frame 0 so the first frame is mid-draw; the ground line of the next region starts 6 frames earlier so the whip lands on drawing.
- The crack and the REV. B shots were framed top-heavy with 400 px of empty paper below. Fix: push in to 1.13 to 1.24 and recentre; the red callout moved inward to stay inside the narrower view.
- WARMED INBOXES collided with the warm rings. Fix: label down 36 px, rings smaller, chart down 40 px.
- Finale: the last lines landed on the sheet before it finished tilting. Fix: tilt starts on the stamp and runs 34 frames; a dark desk band fades in behind the two lines.

## Pass 3 (final)

QA: no pops, no holds, no empty frames. Export -14.0 LUFS, -1.7 dBTP, 24.7 s.

Known weaknesses: the line-drawn 3D is oblique projection only (no real perspective objects), the REV. B arrival holds about a second with only the heading drawn, and the voice is the band-limited free-tier TTS.

## Fix round 1 (blind review 5/10)

1. Pen over words: the pen now leans down-right from its nib and only follows diagram strokes (the text sweeps were removed from `LEADS`); it keeps its shadow.
2. Broken letters: `DText` reveals with a clean left-to-right clip wipe (at most 12 frames) and a thin ink line on the wipe edge instead of stroke-dashed outlines.
3. Pans cutting headlines: the camera now frames each section once with all of it inside the safe area (title z 0.95, one domain z 0.86, Mail Infra z 0.86, SPF/DKIM/DMARC z 0.84, safe limit z 0.88, title block z 0.89) and moves between sections with 12-frame whips. Finished regions fade out while the camera works below them (no stray IT CRACKS. above SAFE LIMIT, no chart above SPF, no "fitted" above the title block) and return for the overview.
4. Empty openers: the envelope and its guides are fully drawn on frame 0 under a 1.7x close-up that pulls back; INFRA and STRUCTURE guides are drafted from frame 8; the Mail Infra section drafts pencil construction boxes, envelope slots and chart axes during "redraws it".
5. Safe zones: no headline above y 340; checkmarks end at x 850; the APPROVED stamp ends at x 880 inside its table; the paper now extends far past every view (no black band at the top or right).
6. Margins: REV. B sits at x 116; "outbound" at x 136; fitting labels moved to x 1700 so the brackets clear the D; the stamp is 10 % smaller and stays in its border.
7. End card: the sheet flips over in 14 frames to its cream back, which is the reel's own bigger end card (logo, 74 px headline, 52 px proof rows, 96 px pill, hit at frame 50, shine loop).
8. Audio: voice spaced with 0.22 s pauses at the nine sentence ends; music raised to -9 dB (arpent from 30 s); crack sound moved to the crack's first visible frame, stamp sound to the snap landing (+6 frames) and the shake with it; flip, hit and sting on the end card, a final hit on the pill.
9. Secondary motion: the red failure blob became a clean red hatch over the column; the pull-back now runs straight into the flip, no frozen tail.

Build: `GL=swangle CONC=2 ENTRY=src/v4/reel06/entry.ts OUT=out/v4 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=30 MUSIC_DB=-9 tools/build.sh 06-english-blueprint Blueprint mailinfra_reel06_blueprint_english 7.0`. Final 26.8 s, -14.0 LUFS, -1.7 dBTP, LRA 2.0 LU, render 18 to 25 min at CONC=2.

QA: no pops, no holds. qa.py still reports short empty stretches inside the three whips (frames 240 to 245, 513 to 515, 126, 562): those are the 12-frame moves between sections where the speed blur leaves only grid; each is 6 frames or less. Strips checked at 0, 130, 136, 240 to 300, 540, 600, 650 and across the flip (700 to 720).

Known weaknesses: the line-drawn 3D is oblique projection only; the flip passes through one near edge-on frame; the end card leaves the lower fifth to the cream glow.

## Fix round 2 (blind review 7/10, reviews/reel06_r2)

Kept: the blueprint concept (cross-section, REV. B redraw, SPF/DKIM/DMARC rail, gauge, APPROVED title block), the type hierarchy (outlined INFRA, solid STRUCTURE., Lora accent, red IT CRACKS.), the recap tilt and the cream end card.

1. Near-empty frames: the opener holds a 1.6x close-up on the drawn envelope until INFRA lands; the Mail Infra page turn cuts 4 frames before its heading; the gauge and the title block are drafted before their whips land; the dashed placeholder boxes are gone and the three domain boxes draw on "redraws it".
2. Space and scale: one drawing scale for every section (camera zoom 0.88 to 0.94), each section centred on its own content.
3. Reverse scroll: the move from the crack back up to REV. B is now a forward page turn (a fresh blueprint sheet sweeps across in 8 frames and the camera cuts under it).
4. Crack: the beam tilts 7 degrees, a chunk of the column breaks off and falls, the envelope stack slides, a red hatch fills the column and the shake is stronger.
5. Secondary type: notes in full white at 58 to 74 px.
6. No dark frames at the end: the cream card is rendered underneath and the blueprint turns away like a page from its left edge.
7. Scale consistency: see 2.
8. Pen: hidden whenever its nib is outside the safe frame, eased between leads, never off the bottom edge.
9. Recap tilt shortened to about 1.7 s (from 3.4 s), starting after the title block has been seen.
10. Mix: 0.45 s of air before "Mail Infra" and "Approved.", pen and ruler sounds 6 dB lower, stamp louder with an impact.

Hard-defect pass: stills at every cited time; qa.py on the first build flagged 8 blank frames in the page turn and blank whip landings at 520 and 569, fixed (cut later with REV. B drawn on the cut, gauge and title block drafted early) and re-checked before the final render.

Round 2 build: 27.3 s, -14.1 LUFS, -1.7 dBTP, LRA 2.1 LU, render 14.5 min. qa.py: no holds; low-content frames only inside the 4-frame page sweep (249 to 252) and the A-to-B whip (125 to 127). Final checked at 15, 45, 130, 236, 253, 300, 521, 569, 650, 690, 716, 724.

## Defect pass (reviews/reel06_r3)

Hard defects fixed, each checked with a half-scale still at the cited time:

- 4.17 to 4.27 s near-empty whip landing: ONE DOMAIN and the column start drawing during the whip, so the landing frame already carries the headline and linework.
- The section-cut label that sat cropped on the top edge from 4.2 to 8.3 s now shows only in the final recap.
- 7.6 to 8.3 s "single point of failure" off the left edge: the callout sits right of the column, inside the safe area.
- 22.5 to 22.9 s SAFE DOMAINS. over "DMARC the policy" and "fitted": a solid dark band covers the top 30 % before the headline lands, and the title block shot frames lower so it stays clear of the band.
- Small annotations: notes 70, "outbound" 60, axis labels 54, title-block keys 48 (sheet units, about 0.9x on screen); the 22 px zone letters on the sheet border are gone.

Defect pass build: 27.3 s, -14.1 LUFS, -1.7 dBTP, render 48 min under shared load. qa.py: no holds; low-content frames only inside the 4-frame page sweep (249 to 252).

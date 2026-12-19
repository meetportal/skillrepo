# Blind review log

Each round: the delivered MP4 is copied to an empty folder and a fresh agent with no context gets only the file and one aim (judge it frame by frame and score it). Its findings drive the next pass.

## Reel 01 (Hinglish, spam folder)

| Round | Composition | Typography | Animation | Transitions | 3D craft | Colour | Pacing | Audio | Ending | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 5 | 5 | 4 | 6 | 6 | 6 | 7 | 6 | 5 |
| 2 | 6 | 6 | 5 | 4 | 5 | 6 | 6 | 7 | 5 | 5 |
| 3 | 5 | 6 | 5 | 5 | 4 | 5 | 6 | 7 | 6 | 5 |
| 4 | 6 | 6 | 5 | 4 | 5 | 6 | 5 | 7 | 6 | 5 |
| 5 | 6 | 5 | 5 | 4 | 5 | 6 | 5 | 7 | 5 | 5 |
| 6 (final) | 6 | 6 | 5 | 4 | 5 | 6 | 6 | 7 | 5 | 5 |

Round 1 fixes: headline auto-fit to 900 px and left aligned, no dead frames between caption pages, masks clear letters fully, morphing logo instead of a jump, 16 frame eased end card wipe from the tray, CTA in at 0.5 s, single green tick colour, 12 sample motion blur, text band kept clear of objects, envelopes land and stay in the tray, clay flames, grounded shadow, scan bar inside the gate, half distance whips (empty frames 12 to 1).

Round 2 findings: one transition type repeated with empty frames, logo morph colliding with the outgoing headline, solution sentence in fragments, payoff stream popping and crossing the gate posts, warm-up card cropped near the bottom, header under the TikTok tabs, blurry first frame, seal tags too small and DMARC overflowing, double images on fast moves, static end card with colour meaning changing, toy materials.
Round 2 fixes: shots overlap by 8 frames and cross-dissolve at peak blur (no empty frame), lines reveal as phrases, the brand sentence is one block under the logo, the gate headline clears before the logo rises, header logo moved to y 228 (inside brand.json centerYMax 280), 16 blur samples and 1.5x supersampled 3D, equal width seal chips with fitted labels, stream enters through the gate opening and stacks neatly, end card slow push and native language secondary line, heat glow behind the flames.

## Reel 02 (English, one domain)

| Round | Composition | Typography | Animation | Transitions | 3D craft | Colour | Pacing | Audio | Ending | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 6 | 5 | 4 | 5 | 6 | 5 | 7 | 6 | 5 |

Round 1 findings: one blur slide transition repeated, finished sentences leave too fast, logo used as sentence subject reads ungrammatical, collisions and clipping inside cards, neighbouring panel edges bleed into the top band, turning point shows an empty card, end card wipe effectively 4 frames (the sequence started at the wipe's 33 % point), status labels under the platform side buttons, banding and 2.9 Mbps, static end card hold.
Round 1 fixes: whole sentence blocks reveal at once and hold while spoken, shorter 10 frame moves with varied direction, off-focus panels hidden, panels 820 px wide inside x 80 to 900, domains split on "load", two inbox rows, tighter auth rows, sharp "No reply" end state, end card sequence starts 8 frames early with an 18 frame eased wipe, darker larger "Link in bio", higher quality encode with adaptive quantisation, brand line spoken as text with the header logo fixed.
| 2 | 6 | 6 | 5 | 4 | 5 | 6 | 6 | 7 | 7 | 5 |

Round 2 findings: stepped DOM motion blur (ghost text), repeated whip with empty frames, headlines held about 1 s, "Mail Infra" vs logo "Mailinfra" (kept: the brand caption dictionary spells it "Mail Infra"), tiny illegible tilted payoff, banding, half empty cards, chart clipped on the right, static end card and shine over the URL, centred logo against left aligned headlines, accent colours without fixed meaning.
Round 2 fixes (v3 of reel 02): camera world replaced by one card slot where each card tilts up into place and the previous one lifts out (overlapping, no blur, no empty frame); 0.42 s pauses inserted at the nine sentence ends of the voice with `tools/space_vo.py` (cuts only between words) so finished headlines hold; payoff is a full size "Mail Infra setup" card whose three rows check off; cards sized to content; real email subject rows in the risk stack; chart inset; crossfaded status words; accents locked (red problem, green solution, blue brand); header logo left aligned on the headline margin; end hold 3.7 s; stronger dither and CRF 10.
| 3 | 5 | 6 | 5 | 4 | 5 | 6 | 6 | 7 | 6 | 5 |

Round 3 findings (reel 02): stray "T" from the kicker under the domain chips, rows clipped by card bottoms, labels covered, the same overlapping cross-fade nine times, hard sliced headline exits, off-centre layout, end card wipe from a random point, dangling commas, crooked roll, funnel scribble, gauge label colour out of sync.
Round 3 fixes: one persistent morph card (height eases between sizes, contents leave then the next contents stagger in, label band reserved), content anchored under the label, heights verified per card on stills, headline exits fade, roll removed, wipe from the chart end dot, full stops, funnel removed, gauge label tied to the needle.
| 4 | 5 | 6 | 5 | 4 | 5 | 6 | 6 | 7 | 5 | 5 |
| 5 | 5 | 7 | 6 | 5 | 5 | 7 | 7 | 7 | 6 | 6 |
| 6 | 6 | 6 | 5 | 4 | 6 | 7 | 5 | 7 | 5 | 5 |
| 7 (final) | 6 | 7 | 6 | 4 | 5 | 6 | 6 | 8 | 4 | 5 |

Reel 02 round 5 reached 6 overall after the persistent morph card, voice pauses, headline holds and centred card. Round 5 fixes: bigger and lower card, incoming content overlaps outgoing (no empty shell), card label changes with the headline even when content stays, checks complete before the headline claims them, headline exits fade and rise without a slicing mask, crisp eased circle wipe, end card block raised out of the caption zone with a button press accent, equal domain tiles, aligned rows, labels that add information, brighter secondary text.

Reel 01 round 4 fixes: missing seals read as missing (dark chips, red ✕), the gate bounces the envelope back, the tray is labelled Inbox, background glow crossfades per beat, check leaves with the envelope, warm bars fill across the whole brand beat, redundant giant SPAM removed, gate and payoff framed below the headline band.

Spelling note: two reviewers asked to unify "Mail Infra" and the "Mailinfra" wordmark. The brand caption dictionary mandates "Mail Infra" in text and the wordmark is the official logo file, so both stay; the pure blue icon on the cream end card is the brand colour logo, also kept.

Round 5 (reel 01) and round 6 (reel 02) both caught a regression: letting headlines exit until the next one began removed the gaps but made old and new headlines overlap for about 10 frames. Rule now: the outgoing headline finishes leaving exactly on the frame the next one starts (`chain`: out = next - 10 - words). The reveal mask also clipped descenders for 10 frames ("Safelv"), so reveals are now a fade and rise with no mask. The end card now opens dark over 24 frames before turning cream, removing the flash.

Final round: both reviewers flagged a grey disc at the end card wipe, introduced by the dark-start layer added the round before; it was removed (crisp cream circle from the chart dot or envelope, 20 eased frames) and verified on stills after the final review, together with the burn shot pills clear of the headline, the hook badge fade, rolling status labels and a slower gauge swing. These last fixes were checked by frame QA and stills but not by another blind round.

Where it stands: the blind scores moved from 5 to 6 on reel 02 once and otherwise held at 5 overall across rounds, while sub-scores rose (typography 5 to 7, pacing 5 to 6, audio 7 to 8, animation 5 to 6). Each fresh reviewer is harsher in new places, and the recurring ceilings are the same: one transition family reused, a light end card that departs from the dark body (a brand rule), the "Mail Infra" spelling (a brand rule) and 3D that reads as clean clay rather than premium product rendering. The next real step up is a different film structure (one continuous camera move and a hero object morphing through every beat), not more polish passes.

## Reel 04 (Hinglish, glass UI, light product film)

| Round | Composition | Typography | Animation | Transitions | 3D craft | Colour | Pacing | Audio | Ending | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 6 | 5 | 4 | 3 | 5 | 7 | 6 | 5 | 5 |
| 2 | 5 | 6 | 6 | 4.5 | 5 | 6.5 | 5.5 | 6.5 | 4.5 | 5.5 |
| 3 | 5 | 6 | 6 | 4 | 4 | 6 | 6 | 7 | 5 | 5.5 |
| 4 | 5 | 7 | 6 | 4 | 4 | 6 | 6 | 6 | 5 | 5 |

Round 1 findings: payoff (envelope into the Inbox folder) wiped by the end card after 4 frames; washed, translucent 3D icons with no highlights; shield over the headline and in the right rail; card morphs and headline swaps cross-dissolve so text doubles; bottom 35 % empty and no camera moves; CTA frozen for 2.4 s; six accent colours with no meaning. Strengths: word-accurate sync, clean toggle, slider and check micro-interactions, loudness on spec.
Round 1 fixes: success state held 20 frames with a sting, end card dissolves in (scale and blur) and the cursor taps the URL pill; ACES tone mapping, saturated gloss with face and rim softboxes; shield moved under the card into the empty band; card content leaves before the next arrives (clipped card, kicker out then in), headline exits in 5 frames before the next block; camera pushes in on the rows, toggles, slider and Send; accents cut to red problem, green fix, blue brand.

## Reel 03 (English, glass words, dark 3D)

| Round | Composition | Typography | Animation | Transitions | 3D craft | Colour | Pacing | Audio | Ending | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 5 | 5 | 4 | 5 | 6 | 6 | 4 | 3 | 5 |
| 2 | 5 | 5 | 5 | 4 | 4 | 5 | 6 | 6 | 5 | 5 |
| 3 | 5 | 5 | 5 | 4 | 4 | 5 | 6 | 6 | 4 | 5 |

Round 1 findings: 2.4 s of dead air on a static end card and a blank white hold before it; the same push, blur and streak transition six times, half of them silent; music bed inaudible between phrases; headlines run to the frame edges and the slam ghost is twice the size; lock scene collisions (shackle over SPF, DMARC chip on the frame edge, ring through chip text); the brand line has no hero beat; dark mini envelopes and a translucent arrow. Strengths: colour carries the story (blue, burning red, amber, green), clear serif kicker over heavy sans word, loudness on spec.
Round 1 fixes: four transition types (push, match cut on the domain tile with no camera jump, tilt up, pull back, side whip) with streaks only on two of them and a whoosh on every move; MAIL INFRA hero word; headline width 85 % and slam from 1.3x; orbit radius 0.88 with chips in front of a faint ring; lit mini envelopes and an opaque emissive arrow; bloom dissolves straight into the end card, end hold cut to 3.2 s with a CTA press and sting; music raised 4 dB.

Reel 04 round 2 findings: envelope floats in front of the folders instead of landing in them; headline swaps still overlap for a frame; one layout for every beat with push-ins too subtle to register; 3 s dead end card with a wandering cursor; shield touching the card and the bottom UI zone; '@' chips overlapping; no air between voice phrases; sub-heavy music bed. Strengths: pastel palette and frosted surfaces with no banding, the sans plus italic serif type idea with red problem and green fix, the setup card that turns crosses into checks.
Reel 04 round 2 fixes: envelope flies behind the opening lid and sits inside the folder before it shuts; headlines exit together in 5 frames before the next block; push-ins of 12 to 20 % on the rows, toggles, slider and Send; end hold cut to 2.8 s with one cursor tap on the URL and no wandering; shield at 72 % above y 1500; chips spaced; 0.3 s pauses at sentence ends (`tools/space_vo.py`); music high-passed at 60 Hz.

Reel 04 round 3 findings: the stronger push-ins cropped the card off the frame edges; every card change still the same dissolve; setup rows left with red crosses; near-static first half second; headlines off-centre while words reveal; card labels too small; cursor parked on the end card. Fixes: push-ins centred and capped at 10 %, card content slides up out and in from below, rows not yet handled turn into dashed pending rings when Mail Infra arrives, hook clicks Send on frame 5 and the folder lands at frame 26, each headline line appears whole, card labels 36 px, no cursor on the end card.

Reel 03 round 2 findings: bloom fell to a dark ghost frame before the end card; banding in the glows; glass lock showing back faces and chips running into it; slam letters overlapping into junk words; empty bottom third; snapped envelope spin and tile split; falling envelopes crossing the type; muddled kicker order; no hit on the bloom. Fixes: end card background solid from its first frame with only the content dissolving in, riser and impact on the bloom; grain at 17 %; frosted lock and a wider orbit; whole-word slams and 9 frame gaps between swaps; camera target raised so the scene sits lower and kickers at y 560; eased spin and split; envelopes stream in from the sides below the type; EMAILS on frame 0, kicker order fixed.

Reel 03 round 3 findings: banding and blocks in the glows, stream cards passing through the tile, chips cutting into the lock, letters overlapping in slams and cascading out, end card off-style and static, flat mix. Fixes after it (not re-reviewed): whole-word slams scale as one unit, exits leave as one word with 12 frame gaps, wider orbit, intermediate render at crf 6 and the delivery encode tuned for grain.

Reel 04 round 4 findings: the end card cut in on one frame (a regression from the reel 03 end card change), opening order of folder and envelope, folder model edges, dead air in three pauses, idle cursor, header announcing the fix while rows still showed red, every transition the same. Fixes after it (not re-reviewed): fade reveal for the end card, all rows go pending when Mail Infra arrives, cursor only on screen while it acts, shield clears before the limits card.

Where both reels stopped: scores flat at 5 to 5.5 after 3 and 4 rounds. The ceilings named every round are the same as v2: one card layout or one shot grammar repeated, clean but simple 3D, a light brand end card, the "Mail Infra" caption next to the "Mailinfra" wordmark (both brand rules), and a TTS voice band-limited at 15 kHz.

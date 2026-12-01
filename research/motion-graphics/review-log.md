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

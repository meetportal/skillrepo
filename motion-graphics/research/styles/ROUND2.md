# Style library: brief for the last look

`reviewed/<family>.json` holds the reviewed styles (`REVIEW.md` explains the fields and verdicts). New links for them were opened since. You look at one group of new sheets and give verdicts, with the same strictness as `REVIEW.md`: LOOK at every picture, no verdict from titles, a frame that never changes, a template shop preview, a tutorial or a software recording is `wrong`. Finding that a style still has no matching film is a good result; say so.

1. Fetch your zips from Drive. `index.json` in zip 1 has one row per link; each openable link has `<id>.jpg`, 16 frames in two rows over at most the first 60 seconds.
2. Verdict, taste and `seen` for every link with a picture. A film may be put under any style of your families where it fits better (`style` = where it belongs, `moved_from` = where it came from). Do not add new styles.
3. Where a matching film shows a style more exactly than its text, send better text in `rewrite`.
4. Write `motion-graphics/research/styles/round2/<group>.json` on branch `claude/round2-<group>`:

    {"group": "a", "links": [{"id": "...", "family": "...", "style": "...", "url": "...", "platform": "...", "title": "...", "duration": 0, "verdict": "match|partly|wrong", "taste": 0, "seen": "...", "moved_from": null}],
     "rewrite": [{"family": "...", "style": "...", "device": "...", "look": "...", "pattern": "...", "rhythm": "..."}],
     "still_none": ["styles in this group that still have no match"]}

Check by script that it parses, every id is in the index and every style slug exists in `reviewed/`. Use two or three subagents to look. Finish within 25 minutes. The repo is PUBLIC: text only, no pictures, no private names, no Drive ids. Push, then push `round2/<group>.DONE` last and keep your turn alive until then.

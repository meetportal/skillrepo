# Style library: brief for the scouts

Goal: about **150 distinct video styles** in the client's taste, each good enough to become its own skill, each with links to real public videos that show it. Read `../../CLIENT-TASTE.md` first, above all "What both share". For this job ignore its film rules.

**The taste:** simple, elegant, mostly type and small flat objects, one idea per picture, lots of air, two grounds and one accent, quick arrival and soft landing. A mouse cursor, pills, a soft gradient, a letter swapped for an object are typical. **Out:** complex animation, cartoons, characters, 3D worlds, heavy VFX, particles, glitch, busy collages, template packs with ten effects at once.

## What counts as one style
A style is a repeatable recipe: a **driving device** (what makes the picture change), a **look** and a **rhythm**. Two styles are different only if the driving device or the structure of the film differs. Another colour, font or topic is not another style. Test: could someone write separate build instructions for it, and would a viewer say "that is a different kind of video"?

## The six families (stay in yours; put good strays in `strays`)
- **type**: only words. Letter, word and line behaviour, weight and width changes, mixed faces, scale, tracking, masks, stacks, tickers, type on paths, single-word runs.
- **objects**: words with small things. Letter swaps, keycaps, stickers, folders, stamps, tags, tiles, emoji-free icons with one witty behaviour, desktop ornaments, tactile little props.
- **grounds**: the background does the work. Gradient fields, grain, glass, blur, light and shadow, paper, colour cards, spotlight, texture, dark and light switches, photo behind type.
- **interface**: bits of software as actor. Cursor, selection box, search field, typing, notification, chat, toggle, slider, cards, floating panels, calm product close-ups, before and after of a screen.
- **editorial**: layout and information. Swiss grid, magazine spread, quote, list, numbers, simple charts, comparison, timeline, carousel, captions, question and answer, manifesto, step by step.
- **lines-and-structure**: line, dot and simple shape as actor, shape changes, logo reveals and logo endings, transitions that carry a whole film, seamless loops, split screen, simple cut patterns, person or product shot with quiet type.

## What each scout delivers
On branch `claude/styles-<family>`, file `motion-graphics/research/styles/<family>.json`, valid JSON:

    {"family": "...", "styles": [{
      "slug": "short-kebab-name", "name": "Plain name",
      "device": "what makes the picture change, one sentence",
      "look": "ground, type, colour, one sentence",
      "pattern": "the beats of a 15 to 30 s film, in order",
      "rhythm": "card lengths, speed, pauses",
      "fits": "messages it suits",
      "complexity": 1-3,
      "existing_skill": "motion-... if the repo already has this device, else null",
      "links": [{"url": "...", "platform": "...", "title": "as the search gave it", "why": "words in the search result that point to this style"}]
    }], "strays": [...], "not_found": ["styles for which no link turned up"]}

- **32 styles** per family, **4 to 6 candidate links** each, from at least two platforms where possible. Across the family use Pinterest, Instagram, TikTok, YouTube and Shorts, Vimeo, Behance, Dribbble, X and LinkedIn. Aim for at least a third from Pinterest and Instagram.
- A link is the address of **one video or one post**, copied exactly from a search result. Never build, guess, complete or remember an address. No boards, tag pages, profiles, shops, template stores or tutorials about software. No link used for two styles.
- Video sites cannot be opened on these machines. WebSearch works, text only: use `allowed_domains` for one site at a time (`site:` in the query does nothing). Vary the words: device, mood, brand, studio, "motion design", "brand film", "launch video", "type animation", other languages. So a link is a **candidate, not seen**. Say nothing about how it looks beyond what the search text says. Another step looks at every video later and drops the wrong ones.
- The style descriptions are your own design judgement; that is fine. Only links must be facts.
- Complexity 1 or 2 for nearly all; 3 only if it is still calm and elegant.
- Look at `motion-graphics/skills/` on `origin/main` and fill `existing_skill` honestly. Prefer styles the repo does not have.

Work: list 40 style ideas first, cut the ones that are twins, then search with two or three subagents. Check the JSON with a script (parses, count, no address twice, address is a single post). Commit and push after every ten styles. The repo is PUBLIC: no names or emails of private persons, no Drive ids, no media files. No pull request, nothing to Drive. Finish within 60 minutes; keep your turn alive until the last push. Last commit adds `<family>.DONE` beside the JSON with counts: styles, links, links per platform. End with a short plain summary.

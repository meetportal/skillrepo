# The kit runs

Names are those of `ENGINE-PLAN.md`; read `SKILL.md` (film file, commands) and `studio/src/v4/starter-marked-word/film.ts`, which uses every part once. Found while building, and different from the plan:

- A page finds its width by itself so that the marked word falls in the middle of the line: `place` 0.5; `place: false` keeps your width.
- `mark.lead` makes room before the word and pushes the words there aside. `room("not", "late", "newsreader", 62)` tells how much.
- `edit: { at, page }` keeps the lines as they are; new words come letter by letter at `arrive`.
- One stroke over two named phrases: `on: "not+@"`.
- `stage v: ["end", 720, 104]`: a page name instead of x puts the column of that page in the middle of the frame.
- Sounds of cuts and of the felt tip are made by themselves (`cuts`, `felt`).
- `tools/marked_check.ts` also writes `reels/<id>/PAGES.md`: all texts in order, for proof reading.

Write what is missing into `reels/<id>/ENGINE-ISSUES.md` on your branch.

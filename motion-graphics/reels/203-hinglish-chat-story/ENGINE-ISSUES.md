# Wishes and faults from film B

1. A phone must be able to crawl on a table in short buzz steps, hang over an edge, tip, fall about half a metre and land (traced `run`). `place.py` or the film file should let me give a free pose track: `[[t, [x,y,z], [rx,ry,rz]], ...]`, with the screen still drawn through the moving glass.
2. Screens of several phones in one view (row of four), each with its own chat and its own glow.
3. A sun or window lamp with a leaf pattern that can move slowly (or two plates to blend).
4. A phone body with a cracked corner as an option.

## Film B's own tool, free to take over

The first engine push has phones that lie or lean, but none that move freely, and film B lives from a phone that crawls, hangs, tips and falls. So this film runs on its own small tool in this folder. It is built as ENGINE-PLAN.md describes (lamps as light groups, screen black, chat drawn through the lens). What may be useful for the skill:

- `plan_b.py`: `crawl` (buzz steps), `tipped` (turning about a table edge), `bed_pose` (the whole fall); `_aim` turns every camera until the words sit in x 90 to 990, y 290 to 1280.
- `states_b.py`: only frames whose pose changes are traced, and only the part of the picture around the phone.
- `plates_b.py`: light groups give every lamp in ONE render, so there is no render per lamp.
- `dev_b.py`: `draw_panel` puts the chat on a glass in any position, with blur by depth and by movement; `reproject` fills the frames between traced frames of a camera move.

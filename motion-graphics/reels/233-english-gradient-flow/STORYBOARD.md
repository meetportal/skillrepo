# 233 gradient-flow, "Knock, knock."

A cold email is a knock on a door. The film is a knock-knock joke with the answer missing, until the setup is done.
No voice: the knock is the rhythm. Pulse 100 BPM, 18 frames a beat, a knock-knock is 9 frames apart. About 28 s.

White card = the outside of the door. Living field = the room behind it. So the switch between the two grounds means something.

| Beats | Ground | Words | What happens |
|---|---|---|---|
| 0 to 4 | field | Knock, *knock.* | the cursor is the knuckle: each click lands one word and one ring |
| 4 to 8 | card | You wrote a *good email.* | quiet line, then the loud one |
| 8 to 11 | card | No answer. | tiny, alone. The cursor taps twice more, politely |
| 11 to 14 | card | It wasn't the words. | the full stop grows |
| 14 to 21 | field | From inside, you looked like *a stranger.* | the full stop was a peephole: we are inside now, the sender is seen bent through the lens. The cover swings shut |
| 21 to 24 | card | So we introduce *you.* | "you" gets a pill |
| 24 to 31 | card | Domain. Inboxes. Warm-up. | three pills are the bolts of the door, the cursor draws them back, the seam lets in a little more light each time |
| 31 to 33 | card | Knock, knock. | the same two knocks |
| 33 to 38 | field | Oh, it's *you.* | signature: the card swings open, the camera goes through |
| 38 to 46 | card | Mailinfra. Start free. Pay only when it works. mailinfra.co | the name arrives without its two dots; two knocks, two dots |

Not used, because reel 232 or the reference films have them: sunrise, line that writes, typing dots, words edited by the cursor, eye, bin, wave, globe, orbiting cards. Colour stays away from pine and apricot.

Build, from `motion-graphics/`: `python3 tools/flow_b_sound.py studio/src/v4/reel233/timing.ts out/233.wav`, then render `studio/src/v4/reel233/entry.ts`, composition `KnockKnock`, with `--scale=2 --gl=angle --muted`, and shrink to 1080x1920.

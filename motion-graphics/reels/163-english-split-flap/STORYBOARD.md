# The night the replies stopped (reel 163)

A station hall after midnight, rain on the big window, one tube failing. The board is the witness. Board 8 x 4, two lines of big words.
Colour code: white = question, green = cleared or answered, red = the culprit only, amber = the repair and the morning.

| # | time | said | board | camera | light and room |
|---|---|---|---|---|---|
| 1 | 0.0 | Nobody heard a thing. | NO REPLY, stands from frame 0 | hook: low from the left, hall behind | night; the tube dies on "thing" |
| 2 | 2.0 | One day, the replies just... stopped. | REPLIES runs to STOPPED, the last flap hangs through the pause and falls on the word | rake along the row, near the flaps | only the ticket window is left |
| 3 | 4.7 | First suspect. | STOPPED small in the dark | hall, wide and still | somebody walks past in front of us |
| 4 | 6.2 | The copy. Alibi checks out. | COPY, then CLEARED in green | read from the right | warm lamp swings on: questioning |
| 5 | 8.3 | Second suspect. The list. | COPY and CLEARED fall away, LIST | from above, steep | same lamp |
| 6 | 9.9 | Clean. | LIST, CLEAN in green | very low, near | |
| 7 | 11.2 | Then we traced where it was sent from. One domain. | everything runs to black, then DOMAIN in red | **the camera move**: round the edge of the board and in | the hall goes out lamp by lamp; dark on the pause; red on "domain": **the moment to replay** |
| 8 | 14.4 | It was just doing too much. | envelopes fill every module round the word | close, tilted, from the left | red |
| 9 | 16.3 | So we split it up. | one envelope becomes two, white and amber | read | red goes, warm lamp returns |
| 10 | 17.5 | Cold email gets its own domains, | OWN DOMAIN, amber | rake from the right | |
| 11 | 19.7 | warmed up slowly. | a sun rises over the board from the bottom | hall from the other side | first light in the window, slowly |
| 12 | 21.0 | And this morning? | black; one single flap turns | macro on one hinge | morning light on the flap |
| 13 | 22.3 | A reply. | REPLY in green, runs out from that flap | near read, left | all tubes on, someone walks past |
| 14 | 23.2 | Start free at mailinfra.co. | START FREE, then MAILINFRA.CO | from below, then read | day |
| 15 | 25.8 | Pay once it works. | the address stays, PAY ONCE IT WORKS below | hall edge, slow pull | day, a traveller passes to the last frame |

## As delivered

- Board 8 x 6 in the `tight` cell; classic cells cut the big letters to pieces. Every word is a print from `letters.py`, which moves letters a few millimetres so no stroke falls into a gap.
- Changed after two critics: envelope in the first frame, SUSPECT in the wide shot, MAIN and COLD over the two envelopes, OWN DOMAINS, and the pay line broken as PAY / ONCE IT WORKS (PAY ONCE / IT WORKS was read as a one-time price).
- `python3 plan.py` writes `film.json`; `cut_voice.py` makes the voice cut; `letters.py` the prints. Views and `place.py` need new plates when they change, light and words do not.
- `rain.pane` in `tools/flap_film.py` keeps the rain behind the window; added on this branch only.
- Known weak: the sun stands complete for only about ten frames; most shots share the hanging board in the upper half.

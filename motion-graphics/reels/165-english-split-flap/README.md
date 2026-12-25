# 165-english-split-flap: The wall

27.6 s, 1080x1920, 30 fps. One wall of 64 x 88 small flaps (5632 modules) in a daylight concrete hall. The wall becomes pictures in waves; one small person with an orange letter gives the scale. Two inks (dark, bone) and one accent (orange): orange is always the letter and the person it is for; when the filter shuts, orange and daylight leave together, and both come back with the tick.

This film does not use the plates of `tools/flap_*`: a wall this fine with a free camera is traced ray by ray here (numba, about 12 s a frame on four cores). Shared with the skill: click and room sounds, voice chain, encoder, meters.

| File | Does |
|---|---|
| `cut_voice.py` | cuts `vo/78-english-launch-film` to whole phrases, corrects word starts |
| `story.py` | what the wall shows when, waves, light, person, 14 shots; run it for the timing list |
| `pictures.py` | pictures and the lettering drawn on the flap grid |
| `hall.py` | boxes, scans, baked daylight (20 s once) |
| `wall_core.py` | flaps, person, light, ray tracer |
| `film.py` | `look 0,40 --scale .4 --spp 6`, `film --spp 7 --out ...` (parts of 23 frames; delete a part and start again to renew it) |
| `sound.py`, `finish.py` | one click per flap, voice, loudness, both copies |
| `check.py` | words inside x 70 to 1010, y 270 to 1300, letter height |

Needs once: `tools/flap.sh setup` and `tools/flap_setup.py tex:concrete_wall_008 tex:brushed_concrete`. Then `film.py film --spp 7 --out ../../out/flap/165-english-split-flap/full` and `finish.py split-flap-v7-english`.

| Shot | From | Picture | Camera | Spoken |
|---|---|---|---|---|
| hook | 0.0 | envelope, orange rings run out from the seal | low, from the right, person at the edge | This is an inbox |
| rake | 2.2 | flaps fall towards the lens | close along the wall | On the other side of it |
| someone | 3.7 | portrait; it smiles on "love" | low, from the left, moving in | someone you'd love to work with |
| above | 6.0 | bars come down over the face | from under the ceiling | Between you and them |
| shut | 7.5 | FILTER, daylight dies | low and wide | a filter |
| reverse | 9.0 | a search light finds the person | from the top of the wall | Before anyone reads your pitch |
| who | 11.3 | eye and WHO? | from the left, dark | it checks who sent it |
| macro | 13.3 | one flap turns orange, then all around it | three flaps wide | So we built the part |
| tick | 14.2 | the eye is orange with a tick, lamps come back | wide, from the right | it checks |
| write | 15.2 | a letter writes itself | floor level | You write the email |
| road | 17.0 | signature: the wave opens the road, the letter travels, the sun rises | real move: from the person's shoulder up and back | the road it takes. Mailinfra |
| free | 20.7 | START FREE | from the right | Start free |
| address | 21.8 | MAILINFRA .CO | from the left | at mailinfra.co |
| end | 23.7 | pay line, address, sun keeps sending rings, the person walks on | wide, higher | You only pay once it's working |

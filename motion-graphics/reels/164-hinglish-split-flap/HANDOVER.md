# Reel 164: the board is a slot machine

`split-flap-v6-hinglish`, 28.97 s, 869 frames, 1080 x 1920, 30 fps, voice Guddu (cut from reel 85, real words only).
Whole frames in Cycles, no plates: every flap, the lever, the drawers, the tokens and the lamps are really in the scene.

## Storyboard

| Shot | From | Picture | Camera |
|---|---|---|---|
| hook | 0.0 | drums run under COLD EMAIL and stop on J U A, then ? ? ? | medium, a little left and low |
| rows | 2.0 | EK DOMAIN, three envelopes, POORI LIST | from the floor, right |
| lever | 4.1 | the lever is pulled, words flip away | side of the machine |
| rake | 5.1 | drums stop one by one: tick, tick, the last flap sticks | travelling along the drums |
| spam | 6.2 | cross, SPAM!, red lamp, bulbs die | tilted, close, from the left |
| room | 7.2 | PHIR SE, second pull; the machines around go dark | wide |
| blocked | 8.3 | fish, bomb, skull, BLOCKED | from above, tilted |
| luck | 9.4 | clover, star, horseshoe under KISMAT?, all turn to crosses, NAHI | from the right, long lens |
| rebuild | 11.8 | signature: the whole skin of the machine turns over in a wave, lamps come back | real flight from the left side out into the room |
| three | 13.6 | TEEN ALAG DOMAINS, the drums come out as three drawers | right, level |
| warm | 15.4 | a sun rises as a flip book, ROZ THODA WARM-UP | macro, then pulls back |
| spin | 17.0 | a calm pull | from above the lever |
| inbox | 18.0 | INBOX, INBOX, HAR SPIN | left, above |
| third | 19.2 | the third drum slows, its last flap sticks | macro from the right |
| jackpot | 20.1 | JACKPOT, gold and red rings of flaps, tokens pour, all machines light up | close, flies back |
| reply | 21.1 | REPLY, an envelope lands among the tokens | down on the tray |
| offer | 22.3 | MAILINFRA .CO, FREE MEIN | swings round from the left |
| end | 25.2 | PAISE TAB, JAB, KAAM KARE, a last wave back to MAILINFRA .CO, START KARO | from below up to the board |

## Files

`plan.py` words, landings, lever, lamps, cameras; `art.py` the cards; `place.py` the set; `tokens.py` the rigid body run (result in `tokens.npz`);
`render.py` frames; `develop.py` colour and grain; `sound.py`; `finish.py` both copies; `check.py` where each word stands; `sheet.py` quick contact sheet.

```bash
cd reels/164-hinglish-split-flap; PY=/opt/flapenv/bin/python; W=../../out/flap/164-hinglish-split-flap
$PY cut_voice.py; $PY check.py; $PY sheet.py $W/look.png .3 4
./film.sh $W/full 1 6 2            # about four hours on four cores, goes on where it stopped
$PY develop.py $W/full $W/raw.mp4 && $PY finish.py $W/raw.mp4 split-flap-v6-hinglish
```

## After the render

- `patch.py` took two tokens out of finished frames that had come to rest on invisible edges; `tokens.py` now drops such tokens by itself.
- `even.py` writes `even.json`: a calm exposure for the two macro shots, where pale and dark cards made the frame jump. Run it on `raw.mp4`, then develop again.
- Measured: 28.96 s, 868 frames, -14.3 LUFS, peaks at -1.4 dBTP, landings within a frame of the plan, `flashes.py` clean. Nobody has heard the sound.
- Weak: upper words in low angle shots are 140 to 170 px high; some words are cut by the frame for a few frames in the lever and macro shots while they flip away;
  START KARO stands under one second with the address (the address itself also stood from 22.9 to 25.3 s); no hand pulls the lever.

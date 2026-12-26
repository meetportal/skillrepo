# Chat-story engine: ready

Merge `claude/chat-story`. Everything below runs; read `starter-film.json` and `reels/202-english-chat-story/film.json` as examples.

```bash
tools/chat.sh setup                 # once
tools/chat.sh new <id>
tools/chat.sh check <id>            # seconds: views, framings, word size, safe area, timing
tools/chat.sh ui <id> <phone> 1,2,3 # a screen alone
tools/chat.sh look <id> [views]     # small plates, 10 to 60 s a view
tools/chat.sh sheet <id> 0,45,90    # stills side by side from the best plates there are
tools/chat.sh sim <id>              # thrown things
tools/chat.sh plates <id> [views]   # full plates; goes on where it stopped
tools/chat.sh film <id>             # all frames
tools/chat.sh finish <id> <name>    # sound, two copies, reports
```

Set `CHAT_ENV` if the python env is not `/opt/mv/v`.

Your wishes: (1) a phone on a free way: `"track": [[seconds, [x,y,z], [rx,ry,rz]], ...]` on the phone, view with `"run": true`; the screen follows. (2) Any number of phones per room, each with its own chat and glow. (3) Not in: a moving leaf pattern; build two lamps in `place.py` with different masks and fade between their names. (4) Not in: a cracked body; add it as an own prop over the phone.

Own rooms and props: `reels/<id>/place.py`, `def <room>(S)` and `def prop_<kind>(S, a)`; see `reels/202-english-chat-story/place.py` and the rooms at the end of `tools/chat_props.py`.

Limits: about 0.5 million samples a second on four cores. Plates: still 60 s, one key of a path 40 s, a run about 5 to 25 s a frame depending on how much of the picture moves. Changing `tools/chat_props.py` or `place.py` makes all plates of that film new; decide the props before the full plates.

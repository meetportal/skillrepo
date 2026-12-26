# Skills upgrade: brief for all machines

Eleven style skills are rebuilt in parallel. Each skill has two cloud machines, each delivering one film:

- **Lead (A)**: branch `claude/<skill>`. Rebuilds the skill (tools, starter, SKILL.md) and makes film A with it.
- **Film (B)**: branch `claude/<skill>-b`. Designs film B from minute one, renders it with the lead's rebuilt skill.

Your start message names your skill, role, reel id, file name and Drive folder. Nobody can answer questions: decide yourself. Work as the best videographer, animator, editor and graphic designer would, together.

## The order from the owner

Improve each skill to its absolute best, leave no gaps, then show the improvement in videos. Fast, without giving up quality. The skill's text and tools must carry the quality, so that any agent can make such a film again; no one-off tricks.

## Faults the owner has complained about. None may appear

The same front view for half the film. A camera that only drifts. Lists of small words. Captions repeating every spoken word. Bad and good looking alike. An empty world around the subject, computer-looking empty floors, a generated look. A still text list as the ending. Cropped or half-hidden words that look like mistakes. Objects passing through each other. Low finish: soft upscaled frames, judder, flicker, denoiser crawl.

## Rules for every film

- 1080x1920, 30 fps, 24 to 29 s (never 30 or more). Native render size, no upscaling.
- Brand on screen: Mailinfra, address mailinfra.co. No digits on screen. No real company, app or game look-alike. No real people. No Poppins or Lora, no `EndCard`, no emoji as icons, no music tracks; a designed sound bed is welcome.
- Frame 0 is a poster with tension; something moves before 0.8 s. At least 8 shots, at least 6 clearly different framings, no view over 25 percent of the film, one real camera move with parallax, one signature moment people would replay.
- One idea per picture. Key words at least 200 px high where the shot allows, always inside x 70 to 1010 and y 270 to 1300. The scene still fills the rest.
- The same object carries problem and fix. Bad and good differ in colour, light and behaviour. The world answers every verdict.
- The offer (start free, mailinfra.co, pay only when it works) is built in the device's own language in two or three beats, complete for at least 1.2 s, and the picture keeps living. Break the pay line so it cannot be read as "you only pay once".
- No strobing: never more than two strong brightness changes in any second.
- Hinglish on screen in Latin letters, spelled as people type it.

## Voice

ElevenLabs is blocked and there is no key: cut the voice from recorded tracks in `studio/public/vo/*` (all have `vo.wav` and `words.json`). Each film has a suggested source. Use whole sentences or clean phrases in an order that makes sense, natural pauses, no clipped breaths, 5 ms fades, one speaker per film. You may take lines from other tracks of the SAME voice (see `voice_name` in `reels/<id>/script.json`) if level and tone match. Drop lines with numbers. End with the start-free line and the pay line. Do not cut words together into sentences nobody said. Result: `studio/public/vo/<ID>/vo.wav`, `words.json`, `takes.json`.

## Machine

4 cores, 15 GB, no GPU. `apt-get install -y libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick`; python 3.13 in a uv venv outside the repo with `bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile`. npm, PyPI and Poly Haven (CC0) work.

**Speed is part of the task.** Films made here by path tracing every frame cost 20 s a frame, 4 to 5 h a film, and every correction hours more. Do not do that. Measure seconds per final frame in the first 40 minutes and stay at or under 7 s of machine time per frame (a film in about 90 minutes). The proven way is in `origin/claude/split-flap-next` (`tools/flap*`, `skills/motion-split-flap/SKILL.md`): Blender path traces a few **plates** per camera view (set, object, light by light, depth, normals, position), and a numpy/OpenCV **developer step** puts everything that changes on top, following the lens, light, reflection, shadow and blur; a whole film develops in minutes and every text, timing or light change is nearly free. Camera moves come from plates with depth, or from a short run of really traced frames. Good alternatives: Remotion/three.js with baked light, or 2D that is truly hand-made in look where the style is 2D (pixel art, marker). Choose per skill what looks best AND meets the budget. Path traced frames are fine for one short signature shot.

Other examples, read only: `origin/claude/tower-stack` (`tools/tower*`: physics baked to a cache, sound made from contacts, grading, film check, delivery copies), `origin/claude/motion-embroidery` (`tools/stitch*`), `origin/render-raw-81-82` (`tools/desk*`), and the newest kits `studio/src/v4/kits/*-pro.tsx`.

Traps already paid for: persistent data plus motion blur flashes black in Blender; low samples crawl, check 20 consecutive full-size frames; the worker may restart and kill background jobs, so write frames one by one, make every step resumable, commit and push often; one huge sound eats the loudness headroom.

Keep your turn alive until delivery: long steps detached (`setsid nohup`, log file), wait with foreground Bash calls under 9 minutes. No ScheduleWakeup. A session that ended its turn during a render never delivered. Use subagents on your machine for independent parts (voice cut, props, sound, critic) from the start, but only one heavy render at a time.

## Lead (A)

1. 0:00 Branch `claude/<skill>` from `origin/main`; test pushing with `--dry-run`. Read `motion-build`, `motion-brief`, `motion-sound`, `motion-review`, the skill, its reels and kits. Render stills of the existing versions (listed below) and write down honestly what is weak: that is your trap list.
2. By 0:30 push `skills/motion-<skill>/ENGINE-PLAN.md`: the look, how it is built, film file keys, commands, what film B may rely on, what may not come. Film B designs against it.
3. Build. Real or truly crafted world, material, light, depth, camera with weight, the signature event, sound tied to events. Per-film files describe a film; a new film needs no engine change. A `check` command judges a plan against the rules above (views, framings, word size, safe area, digits, timing against words). A starter that runs.
4. By 2:00, at the latest 2:30, push `ENGINE-READY.md`: exact commands, measured times, limits. Leave out what is not good enough rather than delay. This is film B's start signal.
5. Film A: animatic with sound, stills of every shot, a fresh subagent as strict film critic who gets only the stills and the spoken text, fix, render, deliver.
6. Every 20 minutes while rendering: read `reels/<ID of B>/ENGINE-ISSUES.md` on `claude/<skill>-b`, fix real engine faults, push.
7. Rewrite `SKILL.md` in the repo's format: when to use, the story in pictures, traps of the first versions, steps, film file, camera, light, sound, checks, limits, honest times. Describe other stories the skill can tell, not only this one. Then give a fresh subagent only the SKILL.md and let it set up a small scene; fix what it stumbles on. Update the skill's row in `README.md` and `CREDITS.txt`.

## Film (B)

1. Branch `claude/<skill>-b` from `origin/main`. Cut the voice, write the storyboard, build your own set, props and pictures at once. Film B must look clearly different from film A: other place, light, colours, camera and signature moment.
2. Fetch `claude/<skill>` every few minutes: ENGINE-PLAN.md first, then working parts. Write faults and wishes to `reels/<ID>/ENGINE-ISSUES.md` on your branch.
3. When ENGINE-READY.md is there, merge that branch into yours. If it is not there 3 h after your start, go on with what the branch has and finish the rest yourself.
4. Animatic, stills, critic, fix, render, deliver, as in A5.

## Delivery, both

1. Check the finished file: ffprobe (1080x1920, 30 fps, 24 to 29 s, sound); `tools/qa.py`, `tools/flashes.py`; a contact sheet at 3 frames per second; every frame of the signature moment and of the camera move at full size; spelling; digits; safe area; events within 2 frames of their word; voice clearly above all effects; about -14 LUFS, true peak at or under -1 dB.
2. One more critic round on the finished film's sheet and frames. Fix real faults and render those shots again. No endless rounds: deliver within 5 h of your start, at most 6.
3. Two copies from the frames, two-pass x264 slow, yuv420p, faststart: normal about 6 Mbps with AAC 192k, Drive copy at most 6.6 MB with AAC 96k. Same picture size.
4. Normal copy with SendUserFile. Drive copy with the Google Drive `create_file` tool into the folder from your start message, title NAME.mp4, contentMimeType `video/mp4`, `base64Content` set to `sha256:<hash>:<absolute path>`. Search the folder for the title first; if it exists, do not upload a second. Only this one .mp4, change nothing else on Drive. On failure keep the exact error.
5. Commit source and voice cut (no renders, nothing over 5 MB) and push only to your own branch. No pull request, nothing to main or other branches. The repo is PUBLIC: no personal names, emails, Drive ids or links in it.
6. As the very last push add `reels/<ID>/DELIVERED.md`: delivered yes or no, length, sizes, what is still weak. No links in it.
7. End with a short plain message: delivered or not, length, sizes, Drive link or exact error, what you checked, what is weak. You cannot hear: say the sound was only measured.

## The skills

Old versions: `r09` means `reels/09-*` with `studio/src/v4/reel09`. Directions are a start, not a cage: take a better idea if you have one.

### voice-notes (new skill, no folder yet; r67, `kits/messenger.tsx`)
Create `skills/motion-voice-notes`. A friend explains in voice notes. Today it is a flat chat screen. Make the voice itself the picture: a real phone in a real lived-in place, the waveform as something with body and light that the camera can travel along, the place reacting to what is said. Different from chat-story: there it is typed messages between people, here sound you can see.
- A `200-hinglish-voice-notes`: Raju, from 67 (a friend's advice). A tea stall at dusk or similar Indian place, steam, passing headlights.
- B `201-english-voice-notes`: Jade, from 77 ("You know that feeling... when you hit send, and then nothing?"). A quiet late night room, rain, one lamp, later morning.

### chat-story (r05)
Typed messages between people as a filmed drama: real phones, hands-off, real rooms, macro shots over glass with reflections, typing hesitation, read marks, someone who does not answer. Not a floating phone in bokeh.
- A `202-english-chat-story`: Jade, from 132, the heist: a crew plans in a group chat ("Okay. Here's the job."). The plan spills out of the phone onto the table.
- B `203-hinglish-chat-story`: Pari, from 160: the morning after the campaign, the client writes that the invoice never came. Bedside to office.

### myth-or-fact (r09, r76, `kits/myth-or-fact-pro.tsx`)
A verdict machine with weight: a real quiz show stage, buzzer, lights and doors that decide, the audience of envelopes reacts. Each myth is physically destroyed in another way; the fact is built.
- A `204-hinglish-myth-or-fact`: Guddu, from 74: the spam filter itself is the host ("Sach bataun?").
- B `205-english-myth-or-fact`: Brian, from 68 and 123: "Everyone thinks spam is a copy problem. Usually? It's not."

### marker-board (r13, r68, `kits/live-board.tsx`)
A real whiteboard, glass wall or paper roll in a real room, ink that is wet, pools and squeaks, the drawing comes alive and moves; the camera travels along the strokes at board height. Drawings with a good illustrator's line, not icons. No fake hand unless it is convincing.
- A `206-english-marker-board`: Brian, from 120: one wire for the whole building, lights out.
- B `207-hinglish-marker-board`: Yashraj, from 139: the city with one post office. Other surface than A.

### pixel-quest (r27, r80, `kits/pixel-quest-pro.tsx`)
Top-class original pixel art: rich palettes, many-frame character animation, lit particles, parallax, weather, real game feel (squash, hit stop, screen shake, readable stakes), optionally the game shown on a real arcade or handheld screen for opening or ending. Steady pixel grid.
- A `208-english-pixel-quest`: Brian, from 127: a boss fight against the spam filter in rounds.
- B `209-hinglish-pixel-quest`: Raju, from 126: snakes and ladders as a climbing platformer.

### tier-list (r40, r86, `kits/tier-board-pro.tsx`)
Rankings with consequences: a physical board or shelf wall, heavy trays, objects with character that are judged, dropped, crushed in F, and lifted to S. Every placement is an event.
- A `210-english-tier-list`: Brian, from 86.
- B `211-hinglish-tier-list`: native Hindi voice, from 76 (Yashraj, advice being judged) or 152 (Sanket); choose lines that rate advice and make sense without the myth format.

### slot-machine (r41, r85, `kits/mela-slot-pro.tsx`)
A machine you want to touch: chrome, glass, real reels with weight and inertia, lever, coins with physics, lamps that light the room. The camera goes inside the mechanism. The fix rebuilds the machine.
- A `212-hinglish-slot-machine`: Guddu, from 85.
- B `213-english-slot-machine`: Jade, from 151: all in on one stack; adapt so machine and words fit.

### word-guess (r45, r89, `kits/tile-game-pro.tsx`)
A five letter puzzle with real suspense: tiles with material that flip, fall and lock, the viewer guesses along, near misses hurt. Our own game look, not a known one.
- A `214-english-word-guess`: Brian, from 89.
- B `215-hinglish-word-guess`: Sanket, from 152 (the puzzle that does not fit); adapt to letters and tiles.

### sports-broadcast (r46, r108, `kits/sports-broadcast.tsx`, `kits/golf-broadcast-pro.tsx`)
A live match as television shoots it: long lenses, crowd, floodlights, slow motion replay from another angle, drawn analysis on the frozen picture, own scoreboard graphics without digits. The ball or player is the email.
- A `216-english-sports-broadcast`: Brian, from 108 ("Quiet, please."): another sport than golf, for example a penalty kick at night; drop words that only fit golf.
- B `217-hinglish-sports-broadcast`: Yashraj, from 155: kite fighting over the roofs, covered like a final.

### xray-scanner (r47, r72, `kits/xray-pro.tsx`)
See-through beauty: real x-ray physics look (density, overlap, edge glow, material colours), objects with real inner life, the scan bar as the storyteller, belt, curtains, monitor glow on the room.
- A `218-hinglish-xray-scanner`: Pari, from 72, moved to an airport style security belt.
- B `219-english-xray-scanner`: Brian, from 102: nice outside, look what hangs behind it. Large scale, for example a freight scanner or a plane.

### gps-reroute (r49, r71, `kits/gps-reroute.tsx`, `kits/route-pro.tsx`)
A drive, not a map screen: a living city or mountain road in true perspective, the route as light on the road, dashboard, weather, traffic jam, the wrong exit, the reroute as the big move. Map and real world melt into each other.
- A `220-english-gps-reroute`: Brian, from 71.
- B `221-english-gps-reroute`: Brian, from 137: two roads, "You chose... today." Then back to the fork.

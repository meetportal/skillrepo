# Mail Infra motion graphics reels

Voiced motion graphics reels (1080x1920, 30 fps, no footage) for Mail Infra, built in Remotion, and the skills that make them.

| Path | What |
|---|---|
| `skills/motion-kinetic-type/SKILL.md` | skill 1: kinetic typography reels |
| `skills/motion-ui-cards/SKILL.md` | skill 2: animated UI cards explainer reels |
| `skills/motion-glass-words/SKILL.md` | skill 3: dark glass 3D objects under huge refracted words |
| `skills/motion-glass-ui/SKILL.md` | skill 4: light frosted product film with a cursor and glossy 3D icons |
| `skills/motion-chat-story/SKILL.md` | skill 5: a phone in a dark bokeh room where a text thread plays out |
| `skills/motion-blueprint/SKILL.md` | skill 6: an engineering drawing drafted line by line on a blue sheet |
| `skills/motion-paper-zine/SKILL.md` | skill 7: cut-paper zine with torn scraps, ransom letters and halftone cutouts |
| `skills/motion-globe-arcs/SKILL.md` | skill 8: a dot-matrix night globe with glowing great-circle arcs |
| `skills/motion-myth-or-fact/SKILL.md` | skill 9: flat-colour quiz show where myths get stamped |
| `skills/motion-terminal/SKILL.md` | skill 10: a dark terminal with typed commands, streamed output and DNS records |
| `skills/motion-clay-diorama/SKILL.md` | skill 11: a tilt-shifted clay island in 3D |
| `skills/motion-swiss-grid/SKILL.md` | skill 12: International Typographic Style on a visible twelve column grid |
| `skills/motion-marker-board/SKILL.md` | skill 13: whiteboard explainer drawn in marker strokes |
| `skills/motion-versus-split/SKILL.md` | skill 14: split screen, hard way against right way |
| `skills/motion-exploded-view/SKILL.md` | skill 15: a 3D sending unit that comes apart into its parts |
| `skills/motion-retro-collage/SKILL.md` | skill 16: retro paper collage with cut-out figures, a TV head and tearing pages |
| `skills/motion-paper-desk/SKILL.md` | skill 17: top-down paper-craft desk with a typing laptop |
| `skills/motion-brick-phone/SKILL.md` | skill 18: a retro brick phone typing SMS lines over grungy backgrounds |
| `skills/motion-retro-desktop/SKILL.md` | skill 19: a CSS 3D CRT, 90s error popups and a chrome emblem |
| `skills/motion-split-flap/SKILL.md` | skill 20: an airport split-flap departures board, statuses, lamps and a boarding pass |
| `skills/motion-comic-page/SKILL.md` | skill 21: a comic book page whose panels fill in as the camera flies between them, with an envelope hero |
| `skills/motion-metro-map/SKILL.md` | skill 22: a transit map where lines draw on, stations pop, an envelope train rides, and new lines open into INBOX |
| `skills/motion-newsprint/SKILL.md` | skill 23: a vintage front page that spins in, stamped headlines, red pen marks and a late edition with the fix |
| `skills/motion-weather-map/SKILL.md` | skill 24: a TV weather forecast with storm clouds, radar, lightning, a sweeping front and day cards that flip to sunshine |
| `skills/motion-pixel-quest/SKILL.md` | skill 25: an original 8-bit side-scroller with an envelope hero, a heart bar, GAME OVER, power-ups and LEVEL CLEAR |
| `skills/motion-sorting-line/SKILL.md` | skill 26: a flat factory conveyor, a red filter gate over a SPAM bin, then three lanes through a warm-up oven and a limits gate |
| `skills/motion-replicate/SKILL.md` | skill 27: recreate a reference video frame by frame as a Mail Infra reel, measured and compared beside the original |
| `skills/motion-launch-film/SKILL.md` | skill 28: a light product launch film, word-by-word headlines on an accent pill, cards that rise, a progress line lighting each step, tags that wipe from SPAM to INBOX |
| `skills/motion-evidence-board/SKILL.md` | skill 29: a detective corkboard, typed clue cards, red string to a suspect stamped GUILTY, then green sticky notes and CASE CLOSED |
| `skills/motion-neon-sign/SKILL.md` | skill 30: neon tubes on a brick wall at night that flicker on, a sign that sparks and dies, a buzzing SPAM sign, then a lit INBOX sign |
| `skills/motion-vital-signs/SKILL.md` | skill 31: a patient monitor where the ECG speeds up, alarms pop, it flatlines, then a defibrillator shock brings back a steady green pulse |
| `skills/motion-bento-grid/SKILL.md` | skill 32: a product bento grid of rounded tiles, the camera focusing each tile while the rest dim, a small animation inside every tile |
| `skills/motion-recipe/SKILL.md` | skill 33: a top-down cooking show, everything burnt in one pan with a SPAM tag, then separate bowls on low heat and a dish served to INBOX |
| `skills/motion-review/SKILL.md` | shared by every style: notes from a viewer mapped to exact fixes, and the first-draft checklist |
| `reels/<id>/script.json` | the script (at most 50 words), voice, model and settings |
| `studio/` | Remotion project: `src/kinetic`, `src/cards`, `src/lib` (brand, fonts, logo, end card, icons, sound), `src/reels` |
| `tools/tts.py` | ElevenLabs voice-over plus per-word timings |
| `tools/export.py` | loudness, delivery encode, cover, SRT, report |
| `tools/mix.py` | voice chain (high-pass, denoise, EQ, de-ess, compression), sidechain ducked music, word keyed SFX |
| `tools/space_vo.py` | sentence-end pauses in the voice-over, cut only between words, word timings shifted |
| `tools/qa.py` | frame by frame QA against the shot list: size and frame rate, coverage, pops, holds, quiet seconds, empty frames, edge clipping, 30 fps strips |
| `tools/build.sh` | render, QA, mix, export in one command; renders every frame at 2x and shrinks it back so slow moves glide (`SS=4` for very slow drifts, `SS=1` for a fast draft) |
| `tools/new_reel.py` | start a new reel by copying any style's reference reel or starter under a new id and composition |
| `tools/sample_words.py` | placeholder word timings for a script, to preview a starter or a new reel before it is voiced |
| `studio/src/v4/starter-*` | starters with placeholder timings, the quickest way into a style (`split-flap`, `comic-page`, `metro-map`, `newsprint`, `weather-map`, `pixel-quest`, `sorting-line`, `launch-film`, `evidence-board`, `neon-sign`, `vital-signs`, `bento-grid`, `recipe`), each with a sample script |
| `tools/study.py` | study a reference video: a steady 30 fps 1080x1920 copy, labelled sheets of every frame, cuts, jumps, holds, sound hits, a breakdown to fill in (`refs/studies/<id>`) |
| `tools/look.py` | frames of a study or a render, with a crop and a pixel grid |
| `tools/measure.py` | an element's box, centre, size, colour and amount over frames, and the easing curve that fits its move |
| `tools/compare.py` | our reel beside the reference: REF, OURS, MIX, DIFF and a score per frame |
| `tools/replica_scaffold.py` | start a replica reel from a study, one placeholder per scene and the end card |
| `studio/src/v4/kits/board.tsx`, `neon.tsx`, `vitals.tsx`, `bento.tsx`, `recipe.tsx` | the kits for skills 29 to 33: corkboard and string, neon tubes and flicker, the ECG monitor, bento tiles and the focus camera, top-down cookware and heat |
| `studio/src/v4/kits/replica.tsx` | frame-exact helpers for replicas: `ramp`, `keys`, `settle`, `track`, `Span`, `DirBlur`, the same curves `measure.py` fits |
| `tools/vo_bars.py` | voice-note waveform bars (`bars.json`) for styles that show the voice as a waveform, such as chat story |
| `tools/beats.py` | turn `reels/<id>/beats.json` (shots and SFX keyed to word indexes) into `shots.json` and `cues.json` |
| `studio/stills.mjs` | bundle once and render any number of stills, for checks (`SCALE=1` for full size, default 0.4; `FORMAT=png` for lossless stills) |
| `research/` | tutorial notes (`notes-kinetic-type.md`, `notes-ui-cards.md`), `sources.md` |

## Reels

| Id | Language | Skill | Script |
|---|---|---|---|
| `01-hinglish-spam-folder` | Hinglish | motion-kinetic-type | why cold emails land in spam, and what Mail Infra sets up |
| `02-english-one-domain` | English | motion-ui-cards | scaling on one domain burns it, spread the load |
| `03-english-glass-words` | English | motion-glass-words | your setup is the problem, one domain burns, Mail Infra spreads, warms, authenticates and limits |
| `04-hinglish-glass-ui` | Hinglish | motion-glass-ui | spam is a setup problem; the card fixes domains, warm-up, SPF, DKIM, DMARC and limits |
| `05-hinglish-chat-story` | Hinglish | motion-chat-story | a friend asks why cold emails land in spam |
| `06-english-blueprint` | English | motion-blueprint | cold email is infrastructure, build it like one |
| `07-hinglish-paper-zine` | Hinglish | motion-paper-zine | one domain for all sending is the mistake |
| `08-english-globe-arcs` | English | motion-globe-arcs | every cold email takes a trip, most never land |
| `09-hinglish-myth-or-fact` | Hinglish | motion-myth-or-fact | three cold email myths, busted |
| `10-english-terminal` | English | motion-terminal | the whole setup in one command |
| `11-hinglish-clay-diorama` | Hinglish | motion-clay-diorama | what your cold email house looks like |
| `12-english-swiss-grid` | English | motion-swiss-grid | good cold email is a system |
| `13-hinglish-marker-board` | Hinglish | motion-marker-board | the setup explained on a whiteboard |
| `14-english-versus-split` | English | motion-versus-split | the hard way and the right way |
| `15-hinglish-exploded-view` | Hinglish | motion-exploded-view | what sits inside a cold email setup |
| `16-english-retro-collage` | English | motion-retro-collage | not your copy, your setup |
| `17-hinglish-paper-desk` | Hinglish | motion-paper-desk | Monday at the desk: one domain goes to spam, Mail Infra sets it up |
| `18-english-brick-phone` | English | motion-brick-phone | your cold emails never arrive, until the setup is right |
| `19-hinglish-retro-desktop` | Hinglish | motion-retro-desktop | errors everywhere, then setup sorted |
| `20-english-burning-collage` | English | motion-retro-collage | is your domain burning: the warning signs, then the spread |
| `21-hinglish-warmup-desk` | Hinglish | motion-paper-desk | naya inbox: no bulk blasts, warm up slowly, safe limits |
| `22-english-split-flap` | English | motion-split-flap | every cold email is a flight: delayed, cancelled, then on time |
| `23-hinglish-comic-page` | Hinglish | motion-comic-page | the envelope hero gets tired on one domain, then reaches every inbox |
| `24-english-metro-map` | English | motion-metro-map | one line jams and terminates at Spam, new lines open into Inbox |
| `25-english-newsprint` | English | motion-newsprint | breaking news: emails vanish into spam, today's update has the fix |
| `26-hinglish-weather-map` | Hinglish | motion-weather-map | a storm on your domain and spam rain, then sunshine in every inbox |
| `27-english-pixel-quest` | English | motion-pixel-quest | game over on one domain, power-ups clear the level |
| `28-hinglish-sorting-line` | Hinglish | motion-sorting-line | one line into the spam bin, then three lanes into the inbox |
| `29-english-replicate` | English | motion-replicate | the card graphics of a team talking-head reel rebuilt as pure motion: one domain burns, the right provider, a smarter setup |
| `30-english-launch-film` | English | motion-launch-film | cold email that actually lands, from the spam folder to the inbox |
| `31-english-evidence-board` | English | motion-evidence-board | the case of the vanishing emails: the suspect is your setup |
| `32-hinglish-neon-sign` | Hinglish | motion-neon-sign | the sign breaks into SPAM, then lights up INBOX |
| `33-english-vital-signs` | English | motion-vital-signs | the domain flatlines, then a steady, healthy pulse |
| `34-english-bento-grid` | English | motion-bento-grid | everything cold email needs, tile by tile |
| `35-hinglish-recipe` | Hinglish | motion-recipe | one burnt pan of spam, then a dish served to the inbox |

## v2 (current)

Compositions `SpamFolderV2` (3D world, `studio/src/v2/reel01`) and `OneDomainV2` (morph card UI, `studio/src/v2/reel02`). Delivered files in `deliverables/v2/`. The research behind them is in `research/` (`motion-bible.md` first), and every blind review round with scores and fixes is in `research/review-log.md`.

```bash
tools/build.sh 01-hinglish-spam-folder SpamFolderV2 mailinfra_reel01_spam-folder_hinglish_v2 3.6
tools/build.sh 02-english-one-domain OneDomainV2 mailinfra_reel02_one-domain_english_v2 5.2
```

## v3 (round 3 looks)

Compositions `GlassWords` (`studio/src/v3/reel03`) and `GlassUI` (`studio/src/v3/reel04`), built from the references in `research/r3-references.md`. Delivered files in `deliverables/v3/`.

```bash
OUT=out/v3 CONC=4 MUSIC_DB=-9 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=0 tools/build.sh 03-english-glass-words GlassWords mailinfra_reel03_glass-words_english 1.6
OUT=out/v3 CONC=4 MUSIC_DB=-11 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=2.3 tools/build.sh 04-hinglish-glass-ui GlassUI mailinfra_reel04_glass-ui_hinglish 4.0
```

## v4 (reels 05 to 35)

One composition per reel under `studio/src/v4/reelNN`; every skill has at least one reel. Reels 22 to 35 were started from the starters and voiced with each starter's sample script, and reel 29 is the `motion-replicate` example (study in the gitignored `refs/studies/v25`). Reels 16 to 19 share the paper kit in `studio/src/v4/craft.tsx`; `EXPORT_TP` lowers the export ceiling when sharp SFX overshoot after AAC. Delivered files in `deliverables/v4/`. Reels 07 and 08 use music beds cut from the library tracks; those beds live in the gitignored `out/v4/`.

```bash
OUT=out/v4 CONC=5 ENTRY=src/v4/reel05/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=66 MUSIC_DB=-10 tools/build.sh 05-hinglish-chat-story ChatStory mailinfra_reel05_chat-story_hinglish 5.0
OUT=out/v4 CONC=5 ENTRY=src/v4/reel06/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=30 MUSIC_DB=-9 tools/build.sh 06-english-blueprint Blueprint mailinfra_reel06_blueprint_english 7.0
OUT=out/v4 CONC=5 ENTRY=src/v4/reel07/entry.ts MUSIC=out/v4/07-music-wide.wav MUSIC_START=0 MUSIC_DB=-10 tools/build.sh 07-hinglish-paper-zine PaperZine mailinfra_reel07_paper-zine_hinglish 3.4
OUT=out/v4 CONC=5 ENTRY=src/v4/reel08/entry.ts MUSIC=out/v4/08-english-globe-arcs_bed.wav MUSIC_START=60 MUSIC_DB=-9 tools/build.sh 08-english-globe-arcs GlobeArcs mailinfra_reel08_globe-arcs_english 7.3
OUT=out/v4 CONC=5 ENTRY=src/v4/reel09/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=58 MUSIC_DB=-12 tools/build.sh 09-hinglish-myth-or-fact MythOrFact mailinfra_reel09_myth-or-fact_hinglish 5.0
OUT=out/v4 CONC=5 ENTRY=src/v4/reel10/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=31 MUSIC_DB=-11 tools/build.sh 10-english-terminal Terminal mailinfra_reel10_terminal_english 12.6
OUT=out/v4 CONC=5 ENTRY=src/v4/reel11/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=62 MUSIC_DB=-12 tools/build.sh 11-hinglish-clay-diorama ClayDiorama mailinfra_reel11_clay-diorama_hinglish 7.4
OUT=out/v4 CONC=5 ENTRY=src/v4/reel12/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=90 MUSIC_DB=-12 tools/build.sh 12-english-swiss-grid SwissGrid mailinfra_reel12_swiss-grid_english 2.8
OUT=out/v4 CONC=5 ENTRY=src/v4/reel13/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=92 MUSIC_DB=-12 tools/build.sh 13-hinglish-marker-board MarkerBoard mailinfra_reel13_marker-board_hinglish 6.4
OUT=out/v4 CONC=5 ENTRY=src/v4/reel14/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=80 MUSIC_DB=-10 tools/build.sh 14-english-versus-split VersusSplit mailinfra_reel14_versus-split_english 10.8
OUT=out/v4 CONC=5 ENTRY=src/v4/reel15/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=108 MUSIC_DB=-9 tools/build.sh 15-hinglish-exploded-view ExplodedView mailinfra_reel15_exploded-view_hinglish 16.1
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel16/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=40 MUSIC_DB=-12 tools/build.sh 16-english-retro-collage RetroCollage mailinfra_reel16_retro-collage_english 9.0
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel17/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=20 MUSIC_DB=-12 tools/build.sh 17-hinglish-paper-desk PaperDesk mailinfra_reel17_paper-desk_hinglish 6.4
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel18/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=75 MUSIC_DB=-12 tools/build.sh 18-english-brick-phone BrickPhone mailinfra_reel18_brick-phone_english 11.3
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel19/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=100 MUSIC_DB=-12 tools/build.sh 19-hinglish-retro-desktop RetroDesktop mailinfra_reel19_retro-desktop_hinglish 7.9
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel20/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=12 MUSIC_DB=-12 tools/build.sh 20-english-burning-collage BurningCollage mailinfra_reel20_burning-collage_english 1.3
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel21/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=48 MUSIC_DB=-12 tools/build.sh 21-hinglish-warmup-desk WarmupDesk mailinfra_reel21_warmup-desk_hinglish 4.6
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel22/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=40 MUSIC_DB=-12 tools/build.sh 22-english-split-flap SplitFlap mailinfra_reel22_split-flap_english 10.2
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel23/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=30 MUSIC_DB=-12 tools/build.sh 23-hinglish-comic-page ComicPage mailinfra_reel23_comic-page_hinglish 14.7
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel24/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=60 MUSIC_DB=-12 tools/build.sh 24-english-metro-map MetroMap mailinfra_reel24_metro-map_english 19.1
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel25/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=100 MUSIC_DB=-12 tools/build.sh 25-english-newsprint Newsprint mailinfra_reel25_newsprint_english 18.8
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel26/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=10 MUSIC_DB=-12 tools/build.sh 26-hinglish-weather-map WeatherMap mailinfra_reel26_weather-map_hinglish 13.7
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel27/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=55 MUSIC_DB=-12 tools/build.sh 27-english-pixel-quest PixelQuest mailinfra_reel27_pixel-quest_english 18.8
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel28/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=80 MUSIC_DB=-12 tools/build.sh 28-hinglish-sorting-line SortingLine mailinfra_reel28_sorting-line_hinglish 14.5
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel29/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=120 MUSIC_DB=-12 tools/build.sh 29-english-replicate Replicate mailinfra_reel29_replicate_english 12.0
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel30/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=2.3 MUSIC_DB=-12 tools/build.sh 30-english-launch-film LaunchFilm mailinfra_reel30_launch-film_english 14.0
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel31/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=95 MUSIC_DB=-12 tools/build.sh 31-english-evidence-board EvidenceBoard mailinfra_reel31_evidence-board_english 22.2
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel32/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=100 MUSIC_DB=-12 tools/build.sh 32-hinglish-neon-sign NeonSign mailinfra_reel32_neon-sign_hinglish 12.7
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel33/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=15 MUSIC_DB=-12 tools/build.sh 33-english-vital-signs VitalSigns mailinfra_reel33_vital-signs_english 17.8
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel34/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=30 MUSIC_DB=-12 tools/build.sh 34-english-bento-grid BentoGrid mailinfra_reel34_bento-grid_english 18.0
EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel35/entry.ts MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=90 MUSIC_DB=-12 tools/build.sh 35-hinglish-recipe Recipe mailinfra_reel35_recipe_hinglish 15.7
```

## Make a new reel in any style

Every `motion-*` skill can make new reels with a different idea. The steps are the same for all of them; the skill tells you which scenes and components to use.

1. Start from the style's reference reel (any of 05 to 21) or its starter (`split-flap`, `comic-page`, `metro-map`, `newsprint`, `weather-map`, `pixel-quest`, `sorting-line`, `launch-film`, `evidence-board`, `neon-sign`, `vital-signs`, `bento-grid`, `recipe`). This copies its code and gives the new reel its own id and composition (to copy a video someone likes instead, follow `skills/motion-replicate/SKILL.md`):
   ```bash
   python3 tools/new_reel.py --from 16 --id 22-english-warmup-collage --comp WarmupCollage
   python3 tools/new_reel.py --from split-flap --id 22-english-delivery-board --comp DeliveryBoard
   ```
2. Write `reels/<id>/script.json`: at most 50 words, one idea per sentence, problem first, then the fix, then `mailinfra.co`. Hinglish words carry a Devanagari pronunciation after `=` (see any Hinglish reel).
3. Voice it and add sentence pauses:
   ```bash
   .venv/bin/python tools/tts.py reels/<id>/script.json --out studio/public/vo/<id>
   cp studio/public/vo/<id>/words.json studio/public/vo/<id>/words_raw.json
   .venv/bin/python tools/space_vo.py studio/public/vo/<id>/vo.mp3 --words studio/public/vo/<id>/words_raw.json --gap 0.28 --out-vo studio/public/vo/<id>/vo.wav --out-words studio/public/vo/<id>/words.json
   ```
   If `new_reel.py` said the style reads `bars.json`, run `.venv/bin/python tools/vo_bars.py <id>` now.
   Print the word list with its index (`python3 -c "import json;[print(i,w['text']) for i,w in enumerate(json.load(open('studio/public/vo/<id>/words.json')))]"`). Every visual event is keyed to a word index: `t(i)` is the frame where word `i` starts (plus a 6 frame lead).
4. Rewrite the beats: in `timing.ts` set one scene start per sentence (`S_X = t(i) - 6`), in `index.tsx` change the scene contents to the new idea using the style's kit components. Keep the style's look rules from its skill.
5. Check with stills, not full renders: `cd studio && node stills.mjs src/v4/reel<NN>/entry.ts <Comp> <out-dir> 30 120 240 ...`, one frame inside every scene and one on every transition.
6. Fill `reels/<id>/beats.json` (shot starts and sound cues by word index, see `tools/beats.py`), then `python3 tools/beats.py <id>` writes `shots.json` and `cues.json`.
7. Render: `EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel<NN>/entry.ts MUSIC=studio/public/music/arpent.mp3 MUSIC_START=<s> MUSIC_DB=-12 tools/build.sh <id> <Comp> mailinfra_reel<NN>_<slug>_<language> <cover s>`. The last line must show about -14 LUFS and a true peak at or under -1 dBTP.

Notes on a delivered reel: follow `skills/motion-review/SKILL.md`. Checks before calling it done: text that carries meaning is at least 44 px on screen (36 px for mono lines), nothing important outside x 60 to 1020 and y 250 to 1650, no unapproved numbers or claims, captions say "Mail Infra", the gold CTA pill only on the cream end card, no blank or half-built frame at any transition.

## Setup

```bash
cd studio && bun install
/opt/homebrew/bin/python3.12 -m venv ../.venv && ../.venv/bin/pip install numpy opencv-python-headless scipy soundfile
printf 'ELEVENLABS_API_KEY=...\n' > ../.env
```

Then follow the pipeline in either skill. Assets: Poppins and Lora (SIL OFL), the Mail Infra logo files and Lucide icons (ISC) from the `mailinfra-brand` kit, CC0 music and SFX listed in `CREDITS.txt`.

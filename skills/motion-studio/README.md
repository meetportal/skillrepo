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
| `reels/<id>/script.json` | the script (at most 50 words), voice, model and settings |
| `studio/` | Remotion project: `src/kinetic`, `src/cards`, `src/lib` (brand, fonts, logo, end card, icons, sound), `src/reels` |
| `tools/tts.py` | ElevenLabs voice-over plus per-word timings |
| `tools/export.py` | loudness, delivery encode, cover, SRT, report |
| `tools/mix.py` | voice chain (high-pass, denoise, EQ, de-ess, compression), sidechain ducked music, word keyed SFX |
| `tools/space_vo.py` | sentence-end pauses in the voice-over, cut only between words, word timings shifted |
| `tools/qa.py` | frame by frame QA against the shot list: coverage, pops, holds, empty frames, edge clipping, 30 fps strips |
| `tools/build.sh` | render, QA, mix, export in one command |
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

## v4 (reels 05 to 15)

One composition per reel under `studio/src/v4/reelNN`, each with its own skill. Delivered files in `deliverables/v4/`. Reels 07 and 08 use music beds cut from the library tracks; those beds live in the gitignored `out/v4/`.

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
```

## Setup

```bash
cd studio && bun install
/opt/homebrew/bin/python3.12 -m venv ../.venv && ../.venv/bin/pip install numpy opencv-python-headless scipy soundfile
printf 'ELEVENLABS_API_KEY=...\n' > ../.env
```

Then follow the pipeline in either skill. Assets: Poppins and Lora (SIL OFL), the Mail Infra logo files and Lucide icons (ISC) from the `mailinfra-brand` kit, CC0 music and SFX listed in `CREDITS.txt`.

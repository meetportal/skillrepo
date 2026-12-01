# Mail Infra motion graphics reels

Everything in this folder runs from `skills/motion-studio`. Voiced motion graphics reels (1080x1920, 30 fps, no footage) for Mail Infra, built in Remotion, and the skills that make them.

| Path | What |
|---|---|
| `../motion-kinetic-type/SKILL.md` | skill 1: kinetic typography reels |
| `../motion-ui-cards/SKILL.md` | skill 2: animated UI cards explainer reels |
| `reels/<id>/script.json` | the script (at most 50 words), voice, model and settings |
| `studio/` | Remotion project: `src/kinetic`, `src/cards`, `src/lib` (brand, fonts, logo, end card, icons, sound), `src/reels` |
| `tools/tts.py` | ElevenLabs voice-over plus per-word timings |
| `tools/export.py` | loudness, delivery encode, cover, SRT, report |
| `tools/mix.py` | voice chain (high-pass, denoise, EQ, de-ess, compression), sidechain ducked music, word keyed SFX |
| `tools/space_vo.py` | sentence-end pauses in the voice-over, cut only between words, word timings shifted |
| `tools/qa.py` | frame by frame QA against the shot list: coverage, pops, holds, empty frames, edge clipping, 30 fps strips |
| `tools/build.sh` | render, QA, mix, export in one command |
| `../../research/motion-graphics/` | the research: `motion-bible.md` first, web and YouTube research, tutorial notes, `sources.md`, the blind review log |

## Reels

| Id | Language | Skill | Script |
|---|---|---|---|
| `01-hinglish-spam-folder` | Hinglish | motion-kinetic-type | why cold emails land in spam, and what Mail Infra sets up |
| `02-english-one-domain` | English | motion-ui-cards | scaling on one domain burns it, spread the load |

## v2 (current)

Compositions `SpamFolderV2` (3D world, `studio/src/v2/reel01`) and `OneDomainV2` (morph card UI, `studio/src/v2/reel02`). Delivered files in `deliverables/v2/`. Rendered files go to `out/` and `deliverables/` (both ignored). The research behind them is in `research/motion-graphics/` (`motion-bible.md` first), and every blind review round with scores and fixes is in `research/motion-graphics/review-log.md`.

```bash
tools/build.sh 01-hinglish-spam-folder SpamFolderV2 mailinfra_reel01_spam-folder_hinglish_v2 3.6
tools/build.sh 02-english-one-domain OneDomainV2 mailinfra_reel02_one-domain_english_v2 5.2
```

## Setup

```bash
cd studio && bun install
/opt/homebrew/bin/python3.12 -m venv ../.venv && ../.venv/bin/pip install numpy opencv-python-headless scipy soundfile
printf 'ELEVENLABS_API_KEY=...\n' > ../.env
```

Then follow the pipeline in either skill. Assets: Poppins and Lora (SIL OFL), the Mail Infra logo files and Lucide icons (ISC) from the `mailinfra-brand` kit, CC0 music and SFX listed in `CREDITS.txt`.

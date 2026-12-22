# R6: Audio for Mail Infra reels (voice, music, SFX, mix)

Scope: 20 to 40 s vertical reels (Instagram, TikTok, Shorts), English and Hinglish, B2B cold email infrastructure. Problem to solve: a synthetic voice and stock music that sound generated. Research date: 2026-12-21. Prices and terms change often; recheck the linked pages before buying anything.

## Two blockers to fix before anything else

1. **Our voice dies on December 31, 2026.** "Brian" is an ElevenLabs Default (premade) voice. ElevenLabs says all Default voices expire on 2026-12-31 and stop being accessible after that date. Brian's suggested replacement is "Sawyer - Midnight Storyteller" (`8dEUmyPMdDdK91vboYih`), which is a storyteller voice, not an ad read. We need to pick a new voice now (candidates below), preferably an "Infinity" voice (ElevenLabs-owned, infinite notice period).
2. **A pay-as-you-go balance on a Free account is not a commercial license, and it does not unlock Voice Library voices over the API.** PAYG "does not change your tier": plan-level restrictions "come from your subscription plan, not your PAYG balance". The Free plan "does not include a commercial license and cannot be used for any commercial purpose", and "Voice Library voices are not available through the API on Free". Paid ads are commercial use. The cheapest fix is the Starter plan ($6/month, or $5/month billed yearly), which carries a commercial license for TTS, music and SFX. PAYG credits can still be topped up on top of Starter. If the account is already Starter or above, ignore this point.

Also note: Kevin MacLeod (incompetech) music is CC BY 4.0, not CC0. It requires a credit line (or a paid no-attribution license, about $30 per track). Freesound clips may be CC BY or CC BY-NC; NC clips cannot be used in ads. Kenney assets are CC0. Audit the current SFX folder for NC or BY licenses.

---

## Top 15 rules

1. **Voice choice beats model and settings.** ElevenLabs' own priority order is voice first, model second, settings third. Pick a voice whose source recordings are already conversational (tags such as "conversational", "natural", "casual", "social media"), not "narrator", "storyteller", "announcer" or "anchor".
2. **Use `eleven_v4` with `stability` 0.35 to 0.45, `similarity_boost` 0.75, and no `style`.** Style and Speed are not available in v4, so our `style: 0.3` does nothing; drop it. Lower stability gives more varied delivery, so generate 3 to 5 takes per line and pick the best.
3. **Write for the ear, not the page.** Contractions, short sentences mixed with fragments, one idea per sentence, numbers written the way they are said, no parentheses or slashes. Read every line aloud before generating it.
4. **Generate line by line, keep context.** One request per sentence or beat, with `previous_text` and `next_text` (or `previous_request_ids`) so pitch and energy flow. This lets you choose the best take per line and control the gaps.
5. **Never use even gaps.** Hand-place pauses between lines: 120 to 250 ms inside a thought, 300 to 500 ms before a reveal or punchline, 0 to 80 ms (or a slight overlap of the breath) when the speaker is "on a roll".
6. **Keep the breaths, lose the over-processing.** Do not gate or denoise breaths away; turn them down 4 to 8 dB instead. Do not run denoise on clean TTS; it adds warble. Compress gently (2:1 to 3:1, 2 to 4 dB of gain reduction).
7. **Give the voice a space.** Add a tiny bit of room: room tone around -60 dBFS under the whole voice track, or a short small-room reverb (decay 0.3 to 0.5 s, 5 to 10% wet, high-passed at 300 Hz). Dead-silent gaps between words are a strong "synthetic" tell.
8. **For Hinglish, use an Indian voice trained on Hindi or Hinglish speech.** Eleven v4 aims for native fluency in the target language rather than keeping the reference voice's accent, so an American voice will not "become" Indian. A/B test romanized Hinglish against Devanagari for the Hindi words with Latin script for the English words.
9. **Replace stock-sounding music with a tempo-locked bed.** Minimal electronic, light tech pulse or percussive lo-fi house at 110 to 124 BPM. 120 BPM is ideal at 30 fps: one beat is exactly 15 frames, and one bar is 2 s.
10. **Edit music to picture, not under it.** Scene changes land on downbeats, reveals get a hit on the downbeat, and the music drops out (or is low-passed) for half a bar to one bar before the CTA, then comes back with a button ending, not a fade.
11. **Music sits 15 to 20 dB under the voice while someone speaks.** It can come up to about 6 to 8 dB under the voice in gaps and at the button. Duck with a sidechain (3:1 to 4:1, attack 10 to 30 ms, release 300 to 600 ms) plus a 2 to 4 dB dip at 1.5 to 3.5 kHz in the music.
12. **One hero sound per beat.** SFX follow the motion: whoosh peak on the fastest frame, impact on the frame where the element settles, nothing on looping or repeated elements. Vary pitch (about 1 to 2 semitones) and level (about 2 dB) on repeats.
13. **SFX sit under the voice.** Clicks and ticks 10 to 15 dB under the voice, whooshes and impacts 3 to 6 dB under the voice peaks while speech plays, and the ambience bed barely audible (30 to 40 dB under).
14. **Master to -14 LUFS integrated, -1 dBTP or lower, and check true peak after AAC encoding.** Keep the voice centered and mono, sum the low end below about 120 Hz to mono, and avoid wide or hard-panned elements.
15. **Judge on a phone speaker at low volume.** Every word must be clear over the music, the kick or bass must still be felt (add harmonics with saturation), and nothing may crackle after upload. Upload as private or unlisted first to catch Content ID claims.

---

## 1. Voice: making ElevenLabs sound like a person reading a reel ad

### 1.1 Current models (ElevenLabs models page)

| model_id | Notes | Use for us |
|---|---|---|
| `eleven_v4` | Flagship, "most emotive, highest quality", 90+ languages including Hindi (`hi`), audio tags, IPA in slashes, no SSML | **Default for all reels** |
| `eleven_v4_turbo` | Real-time v4 with audio tags, about 100 ms latency | Agents only |
| `eleven_v3` | Previous generation, 70+ languages, audio tags, 5,000 char limit. No request stitching, no speed, no speaker boost, no similarity | Fallback only |
| `eleven_multilingual_v2` | Previous generation, "most stable on long-form", supports `<break>` | Fallback if v4 is erratic on a voice |
| `eleven_flash_v2_5` | Cheap and fast, half price | Drafts and timing scratch tracks |

API price (Dec 2026): v4, v3 and Multilingual v2 cost $0.08 per 1K characters; Flash costs $0.04. A 30 s reel script is about 450 characters, so one full take costs about $0.04. Five takes of every line still cost well under $0.50 per reel. Generate takes freely.

### 1.2 Voice settings for conversational ad reads

From the v4 docs: "Style and Speed sliders are not available in Eleven v4, and SSML is not supported." Stability and Similarity are available. "Lower values allow more expressive, varied delivery; higher values keep the performance closer to a fixed baseline." For similarity, "higher values enforce closer adherence to the reference, which can come at the cost of some naturalness."

| Setting | Current | Recommended for v4 ad reads | Why |
|---|---|---|---|
| `stability` | 0.5 | **0.40** (range 0.35 to 0.45). Use 0.30 for a hype hook line, 0.50 for the CTA | More prosodic variation. The playground guide says to lower stability and "generate a few times until you find a performance you like" |
| `similarity_boost` | 0.8 | **0.75** | 0.8+ can reproduce artifacts and costs some naturalness |
| `style` | 0.3 | **remove (0)** | Not available in v4. ElevenLabs recommends 0 on older models too: "we recommend keeping this setting at 0 at all times" |
| `use_speaker_boost` | n/a | `true` (default) | Harmless; not available on v3 |
| `speed` | n/a | omit on v4 | Not available in v4. On v2 models 0.7 to 1.2; keep 1.0 to 1.08 |
| `seed` | n/a | random per take, log it | Best-effort reproducibility for a chosen take |

### 1.3 Audio tags, pauses and emphasis (v4)

- **Tags** go in square brackets: `[laughs]`, `[chuckles]`, `[sighs]`, `[exhales]`, `[whispers]`, `[curious]`, `[excited]`, `[sarcastic]`, `[softly]`, `[rushed]`, `[slowly]`, `[pause]`, `[clears throat]`. Descriptive direction also works: `[low, steady voice, restrained urgency]`.
- **Be explicit and match the voice.** Vague tags can be rendered as sound effects. "A serious, professional voice may not respond well to playful tags." For ads, use at most one tag per two or three lines; stacking tags sounds performed.
- **Pauses:** v4 and v3 do not support `<break>`. Use ellipses (hesitation and weight), commas (breathing rhythm), line breaks (longer beat), and `[pause]`. For exact timing, cut and space the lines in the edit.
- **Emphasis:** CAPS on one word per sentence at most ("It's not your copy. It's your DOMAIN."). Question marks and exclamation marks shape the contour.
- **Pronunciation:** v4 reads IPA between slashes, for example `/ˈmeɪl.ɪnfrə/`, but results vary; generate several takes. For repeated product terms use a pronunciation dictionary (`pronunciation_dictionary_locators`, up to 3).
- **Avoid in ads:** `[sings]`, `[woo]`, sound effect tags like `[applause]` (do SFX in the mix instead), and any tag that does not fit a calm founder voice.

### 1.4 Picking voices from the Voice Library

- **API search:** `GET /v1/shared-voices` with `language`, `accent`, `gender`, `age`, `use_cases`, `descriptives`, `search`, `sort=usage_character_count_1y` or `trending`, `min_notice_period_days`, and `include_custom_rates=false` (avoids voices with custom per-character rates). Example: `GET /v1/shared-voices?language=en&accent=indian&use_cases=conversational&sort=usage_character_count_1y&min_notice_period_days=365&page_size=50`.
- **Add to My Voices via API:** `POST /v1/voices/add/{public_user_id}/{voice_id}` with body `{"new_name": "mailinfra-en-male"}` (Python SDK: `client.voices.share(public_user_id=..., voice_id=..., new_name=...)`). Not available to Free-tier accounts via API, even with PAYG credits.
- **Notice periods:** community voices can be withdrawn. Owners set a notice period of 30 days to 2 years. Check `disable_at_unix` on `GET /v1/voices/{voice_id}`. Infinity voices (marked ∞) have an infinite notice period, so prefer them for a long-running series.
- **Voice traits for a B2B founder audience:** adult (late 20s to 40s), mid or low-mid pitch, relaxed and confident rather than excited, close-mic "podcast" sound (dry, not boomy, not radio), moderate pace, slight casualness (contractions and small smiles come through naturally), no announcer cadence, no "storyteller" breathiness. Labels to prefer: conversational, natural, casual, social media, UGC, podcast. Labels to avoid: narrator, audiobook, announcer, trailer, storyteller, anchor, character.
- **Custom option:** Voice Design v4 (`POST /v1/text-to-voice/design`, `model_id: "eleven_ttv_v4"`) creates a voice from a description, for example "Indian male, early 30s, Bengaluru startup founder, natural Indian English accent, relaxed conversational delivery, close-mic podcast quality, warm and slightly fast". Save the chosen `generated_voice_id` via `POST /v1/text-to-voice`. This gives a voice we own that cannot be withdrawn.

### 1.5 Candidate voices

Test every candidate with the same 3 lines (hook, proof, CTA) at stability 0.40 on `eleven_v4`, blind-rank on a phone speaker, and check `disable_at_unix`. IDs for Infinity voices come from the official ElevenLabs help center replacement table. IDs for community voices come from third-party catalog sites (json2video, apimodels); verify each in the Voice Library before use.

**(a) English, conversational American or neutral**

| Voice | voice_id | Source | Why |
|---|---|---|---|
| Eddie - Natural and Helpful (∞, replaces Eric) | `l7kNoIfnJKPg7779LI2t` | ElevenLabs help center | Natural, helpful male, Infinity voice. **First choice male** |
| Warren - Effortless and Cool (∞, replaces Will) | `7QN34D2r3hCNwbOYIeK0` | ElevenLabs help center | Relaxed, casual; good for hook-heavy reels |
| Caleb - Trusted Guide (∞, replaces Chris) | `AaOhDHYJ1XLZk74lXhdE` | ElevenLabs help center | Calm, credible; good for deliverability or trust topics |
| Jade - Upbeat and Natural (∞, replaces Jessica) | `g7LVvkPWALzPxOQbF6OE` | ElevenLabs help center | **First choice female** |
| Maisie - Friendly Casual Neighbor (∞, replaces Matilda) | `QtY3JBOUKEB5xzrRfOKc` | ElevenLabs help center | Casual female; check accent |
| Lawrence - Bright and Informative (∞, replaces Liam) | `ktkP7Nsj67dw2zcplQYt` | ElevenLabs help center | Brighter male for explainer beats |
| Mark - Natural Conversations (community) | `UgBBYS2sOqTuMpoF3BR0` | json2video catalog | Very popular conversational young male |
| Mark - Casual, Relaxed and Light (community) | `1SM7GgM6IMuvQlz2BwM3` | json2video catalog | Casual middle-aged male |
| Jessa - Easygoing and Effortless (community) | `yj30vwTGJxSHezdAGsv9` | json2video catalog | UGC-style female |
| Jack John - Conversational and Upbeat (community) | `7EzWGsX10sAS4c9m9cPf` | json2video catalog | Ad-friendly male |

Avoid as the main ad voice: Sawyer (Brian's replacement, "Midnight Storyteller"), Finley ("Articulate Anchor"), Alicia ("Polished Global Anchor"), Elara ("Crisp Pro Narrator"). Anchors and narrators are exactly the "AI ad" sound the client is hearing.

**(b) Indian English and Hinglish**

| Voice | voice_id | Gender, age | Label |
|---|---|---|---|
| Raju - Authentic and Relatable | `3gsg3cxXyFLcGIfNbM6C` | male, middle-aged | social media, relatable. **First choice male** |
| Raju - Natural Conversationalist | `pzxut4zZz4GImZNlqQ3H` | male, young | conversational |
| Aakash Aryan - Conversational and Steady | `MXGyTMlsvQgQ4BL0emIa` | male, middle-aged | steady founder-style read |
| Ranbir - Warm and Friendly | `9PvnT6XRzlljoaDG6Knu` | male, middle-aged | warm |
| Viraj - Energetic and Confident | `bajNon13EdhNMndG3z05` | male, young | hook-heavy, energetic |
| Tara - Conversational and Expressive | `P7vsEyTOpZ6YUTulin8m` | female, young | **First choice female** |
| Riya Rao - Confident and Clear | `vYENaCJHl4vFKNDYPr8y` | female, middle-aged | confident ad read |
| Naina - Sophisticated and Youthful | `6BZyx2XekeeXOkTVn8un` | female, young | polished social |
| Monika Sogam - Calm and Natural | `1qEiC6qsybMkmnNdVMbK` | female | popular Indian English and Hindi voice |

All are community voices from third-party catalogs; verify in the library, confirm they were recorded in Hindi or Hinglish as well as English (check the language tags and preview), and filter with `min_notice_period_days`. If none feels like a founder, design one with Voice Design v4 (section 1.4).

### 1.6 Hinglish specifics

- ElevenLabs has no official Hinglish guide. Other Indian TTS vendors are consistent: Sarvam says "Romanised Indic input degrades quality" and recommends Hindi words in Devanagari with English words in Latin ("आपका order confirm हो गया है"). Cartesia supports romanized Hinglish and recommends a Hindi language code even for romanized text, but says never to mix Devanagari and romanized Hindi in one transcript.
- **Test matrix for each Hinglish line** (cheap, about $0.01 per take):
  - A: romanized Hinglish, no `language_code`.
  - B: romanized Hinglish, `language_code: "hi"`.
  - C: Devanagari Hindi words plus Latin English words, `language_code: "hi"`.
  Pick per voice; keep it consistent across a reel.
- Keep tech and brand words in standard English spelling (inbox, domain, warmup, deliverability, cold email), the way Indian founders actually say them.
- Write numbers as they are spoken in the target register ("das hazaar emails" vs "ten thousand emails"); decide per reel.

### 1.7 Writing scripts for the ear (before and after)

Principles: contractions; one idea per sentence; sentence length that varies (3, then 11, then 5 words); fragments are fine; open with the pain in the listener's words; numbers said aloud; no parentheses, slashes, colons or abbreviations; read it aloud and time it (a natural ad pace is roughly 150 to 170 words per minute, so 30 s holds about 75 to 85 words, rule of thumb).

| Before (written for the eye) | After (written for the ear) |
|---|---|
| Our platform provides scalable cold email infrastructure with automated domain warmup and inbox rotation. | Sending cold email at scale? You need more than one inbox. You need... a lot of them. And they all need warming up. |
| Improve deliverability by up to 3x with dedicated IPs and DKIM/SPF/DMARC configuration. | Your emails aren't bad. They're just landing in SPAM. We fix the boring stuff. SPF, DKIM, DMARC. Done in minutes. |
| Get started today with a free trial. | Try it free. Seriously, it takes five minutes. |
| Manage 500+ mailboxes from a single unified dashboard. | Five hundred mailboxes. One dashboard. That's it. |
| (Hinglish) Hamara platform aapko scalable cold email infrastructure provide karta hai. | Cold email bhejte ho? Toh suno. Ek inbox se kaam nahi chalega. Pachaas chahiye. Aur sab warm bhi hone chahiye. |
| (Hinglish) Deliverability improve karne ke liye humare saath judiye. | Emails spam mein ja rahi hain na? [sighs] Problem copy nahi hai, bhai. Setup hai. Hum woh theek kar dete hain. |
| (Hinglish) Aaj hi free trial start karein. | Free mein try karo. Paanch minute lagenge, bas. |

Punctuation tricks that work on v4: an ellipsis before the payoff ("You need... a lot of them."), a line break for a beat, a question to lift the pitch, one CAPS word for stress, a trailing fragment ("Done in minutes.") to avoid the same falling contour on every sentence. Use fillers sparingly: one "so", "look", "honestly", "basically" or "na" per reel reads human; more reads scripted.

### 1.8 Generation workflow: lines, context, takes, stitching

1. Split the script into lines (one sentence or beat each).
2. For each line, generate 3 to 5 takes with different `seed` values, passing `previous_text` (the line before) and `next_text` (the line after). The context stops every line from ending on a "final sentence" falling contour.
3. Alternatively, once a line is chosen, pass its `request-id` response header in `previous_request_ids` for the next line (max 3 IDs, newest last, IDs younger than 2 hours, must be fully downloaded first). Request stitching is documented with `eleven_v4` and is explicitly not available for `eleven_v3`.
4. Pick takes blind, on a phone speaker, judging: natural line-end intonation, no odd emphasis, consistent energy with the neighbors, no artifacts.
5. Log the chosen `seed`, settings and text in the reel's manifest so a take can be approximately regenerated.
6. If a single full-script take sounds great, keep it; you can still splice one or two lines from line takes.

Example request (one line, with context):

```http
POST https://api.elevenlabs.io/v1/text-to-speech/l7kNoIfnJKPg7779LI2t?output_format=mp3_44100_192
xi-api-key: $ELEVENLABS_API_KEY
Content-Type: application/json

{
  "text": "Your emails aren't bad. They're just landing in SPAM.",
  "model_id": "eleven_v4",
  "previous_text": "Sending cold email at scale?",
  "next_text": "We fix the boring stuff. SPF, DKIM, DMARC. Done in minutes.",
  "voice_settings": {
    "stability": 0.4,
    "similarity_boost": 0.75,
    "use_speaker_boost": true
  },
  "seed": 418277,
  "apply_text_normalization": "auto"
}
```

Hinglish line (variant B of the test matrix):

```json
{
  "text": "Emails spam mein ja rahi hain na? [sighs] Problem copy nahi hai, bhai. Setup hai.",
  "model_id": "eleven_v4",
  "language_code": "hi",
  "previous_text": "Cold email bhejte ho? Toh suno.",
  "next_text": "Hum woh theek kar dete hain.",
  "voice_settings": { "stability": 0.4, "similarity_boost": 0.75 },
  "seed": 90211
}
```

Output format notes: `mp3_44100_192` needs Creator or above; `pcm_44100` and `wav_44100` need Pro. On Starter use `mp3_44100_128`; it is fine for social delivery.

### 1.9 What makes TTS sound robotic, and the fix for each

| Tell | Why it happens | Fix |
|---|---|---|
| Even pacing, identical gaps | Model predicts an "average" cadence; concatenating takes with fixed gaps makes it worse | Line-by-line generation; hand-place gaps of 120 to 500 ms; occasionally let lines run together; nudge the pace with punctuation |
| Same falling pitch at every sentence end | Each generation treated as a standalone final sentence | `previous_text`/`next_text`; end some lines on questions or fragments; choose takes with varied contours |
| Perfect diction, "too crisp", "too smooth" | Clean model output plus bright EQ and de-essing | Less presence boost; no extra exciter; conversational voice; stability 0.35 to 0.45 |
| No breaths, dead-silent gaps | Breaths trimmed or gated; denoise kills the floor | Keep v4's breaths at -4 to -8 dB; no gate; add room tone at about -60 dBFS so gaps are never digital silence |
| Over-compressed, flat dynamics | Heavy compressor plus limiter on the voice | 2:1 to 3:1, 2 to 4 dB GR, attack 10 to 20 ms, release 80 to 150 ms; let the final limiter catch only peaks |
| Announcer or narrator cadence | Wrong voice category | Conversational or social media voice (section 1.5) |
| Written-language script | Long clauses, jargon, abbreviations | Rewrite for the ear (section 1.7) |
| Over-acted tags | Too many tags, wrong tags for the voice | Max one tag per two or three lines |
| Metallic or warbly artifacts | Denoise on clean TTS, low bitrate, high similarity | Remove denoise; generate at 44.1 kHz 128 or 192 kbps; similarity 0.75 |

### 1.10 Voice post-processing chain (replace the current chain)

Order: HPF, corrective EQ, de-esser, compressor, gentle tone EQ, optional subtle saturation, room, then everything goes to the mix bus. No denoise (ElevenLabs output has no noise floor to remove). No limiter on the voice track itself.

| Stage | Setting |
|---|---|
| High-pass | 80 to 90 Hz, 12 to 24 dB/oct (90 Hz is iZotope's vocal example) |
| Mud cut | -2 to -3 dB at 200 to 300 Hz, Q 1.0 (phones make this region muddy) |
| Nasal or boxy | -1 to -2 dB around 700 Hz to 1 kHz only if needed |
| Presence | +1 to +2 dB shelf or bell at 2 to 3 kHz; do not exceed +2 dB |
| De-esser | split-band, 5 to 8 kHz, 3 to 4 dB reduction max |
| Compressor | 3:1 soft knee, 2 to 4 dB GR, attack 10 to 20 ms, release about 100 ms |
| Saturation (optional) | tape-style, at or below 1% THD, adds density on phone speakers |
| Room | room tone bed at about -60 dBFS, or small room reverb, 0.3 to 0.5 s, 5 to 10% wet, reverb return HPF 300 Hz and LPF 8 kHz |
| Breaths | keep; lower by 4 to 8 dB with clip gain if loud |
| Timing | per-line clips; vary gaps; trim word starts so the first consonant is not clipped (leave 20 to 30 ms before it) |

ffmpeg sketch of the voice stage (adjust by ear; no `afftdn`, no `agate`):

```bash
ffmpeg -i vo.wav -af "highpass=f=85:poles=2,\
equalizer=f=250:t=q:w=1:g=-2.5,\
equalizer=f=2800:t=q:w=1:g=1.5,\
deesser=i=0.4:m=0.5:f=0.5,\
acompressor=threshold=-20dB:ratio=3:attack=15:release=100:knee=4:makeup=1.4" vo_proc.wav
```

---

## 2. Music

### 2.1 Sources compared (commercial use in paid social ads)

| Source | Paid social ads | Cost | API or download | Notes |
|---|---|---|---|---|
| **ElevenLabs Music** (`music_v2_5`) | Yes on Starter and above: "All online and offline commercial use permitted, except film, TV, radio, and Studio Games". Free plan prohibits commercial use and needs attribution | API $0.15 per minute (a 30 s bed costs about $0.08); Starter $6/month | API `POST /v1/music` | Exact length, BPM, key, sections; no Content ID risk from other rights holders. Self-serve plans are "individual use only" in the terms, and section 4.4 makes you responsible for platform AI disclosure rules; confirm agency or client use with ElevenLabs |
| **Pixabay Music** | Yes, free commercial use, no attribution | Free | Direct download (no official music API) | Some tracks are registered with Content ID (shield icon) and can be claimed; save the license certificate; avoid shield tracks for ads |
| **Uppbeat** | Free plan: **no** ("excludes paid advertising and client work"). Pro or Business: yes | Pro $14.99/month yearly ($24.99 monthly); Business $34.99/month yearly | Download | Good quality; the free tier is unusable for ads |
| **YouTube Audio Library** | Generally **no**: standard license is for YouTube videos; CC BY tracks only with credit | Free | Download in YouTube Studio | Do not use for Instagram or TikTok ads |
| **Artlist** | Pro plan covers "advertising, paid media, branded content" | About $16.58 to $24.92/month billed yearly | Download | Premium sound, stems on many tracks |
| **Epidemic Sound** | Business plan cleared for paid ads and social (brands under $10M revenue) | $30/month yearly or $75 monthly | Download, partner API | Premium, stems, huge SFX library |
| **Kevin MacLeod** (current) | Yes with CC BY 4.0 credit, or buy no-attribution license | Free or about $30/track | Download | Recognizable "stock YouTube" sound; part of why the reels feel cheap |

**Recommendation:** ElevenLabs Music via API as the primary source (once the account is on Starter or above), because it can be generated at the exact reel length and BPM with section boundaries on our cuts. Pixabay as the free fallback (non-shield tracks only). Artlist Pro or Epidemic Business only if the client wants a human-composed premium catalog.

### 2.2 ElevenLabs Music API details

- `POST /v1/music`, `model_id: "music_v2_5"`. Either `prompt` (with `music_length_ms` 3,000 to 600,000 and `force_instrumental: true`) or `composition_plan` (mutually exclusive).
- Composition plan for v2.x: up to 30 `chunks`; each has `text` (section name in brackets, inline directions in braces), `duration_ms` (3,000 to 120,000), `positive_styles`, `negative_styles`, `context_adherence`. Durations are always enforced on v2.x. The first chunk's styles set the tone, so give it 6 or 7 styles.
- Prompt tips from the docs: state BPM and key ("120 BPM", "F minor"); say "instrumental only"; narrate the arrangement in order; use "just" for sparse sections since the model fills silence; use negative styles liberally ("vocals", "lyrics", "epic", "cinematic", "orchestral"); styles must be English; artist names are rejected.
- For ads, the docs suggest short purposeful chunks, a "catchy hook" or "memorable" descriptor in the opening chunk, and "vocals" in negative styles for intros and outros.
- Default output on v2 is `mp3_48000_192`.

Example: 30 s instrumental bed at 120 BPM (2 s per bar), sections on bar lines:

```json
{
  "model_id": "music_v2_5",
  "composition_plan": {
    "chunks": [
      {
        "text": "[Hook] {tight drum fill into downbeat}",
        "duration_ms": 4000,
        "positive_styles": ["minimal electronic", "modern tech brand ad", "120 BPM", "F minor", "punchy dry kick", "crisp claps", "short plucked synth motif", "clean sub bass", "catchy hook"],
        "negative_styles": ["vocals", "lyrics", "epic", "orchestral", "corporate ukulele", "busy lead melody"],
        "context_adherence": "high"
      },
      {
        "text": "[Groove] {steady groove, leave space for voiceover}",
        "duration_ms": 16000,
        "positive_styles": ["background music", "under voiceover", "sparse", "muted plucks", "light hi-hats", "sidechained pad"],
        "negative_styles": ["vocals", "lead melody in midrange", "big builds"],
        "context_adherence": "high"
      },
      {
        "text": "[Break] {just filtered pad and a rising noise sweep, no drums}",
        "duration_ms": 4000,
        "positive_styles": ["breakdown", "low-pass filtered", "tension", "riser"],
        "negative_styles": ["drums", "vocals"],
        "context_adherence": "high"
      },
      {
        "text": "[Button] {full groove returns on the downbeat, ends on a single hard stop hit}",
        "duration_ms": 6000,
        "positive_styles": ["full groove", "confident", "clean ending", "final stab"],
        "negative_styles": ["fade out", "vocals", "reverb wash ending"],
        "context_adherence": "high"
      }
    ]
  }
}
```

Quick prompt variant:

```json
{
  "model_id": "music_v2_5",
  "prompt": "Instrumental only. Minimal electronic ad bed for a modern B2B software brand, 120 BPM, F minor. Dry punchy kick, crisp claps, muted plucked synth, warm sub bass, sparse so a voiceover sits on top. Two-bar intro, steady groove, a one-bar filtered breakdown at 24 seconds, full groove returns and ends on a hard stop at 30 seconds.",
  "music_length_ms": 30000,
  "force_instrumental": true
}
```

Generate 3 to 4 variants and pick; then cut sections in the edit if needed.

### 2.3 Genres and production styles that read "premium SaaS"

| Style | BPM | Feel | Use for |
|---|---|---|---|
| Light tech electronic pulse | 110 to 124 | analog arp, digital pulse, minimal sub | default for deliverability, infra, dashboards |
| Minimal percussive (claps, clicks, plucks, sub) | 115 to 125 | dry, rhythmic, lots of space | UI-heavy reels with many SFX |
| Lo-fi house or deep house, filtered | 118 to 124 | warm, groovy, understated | founder-story, "behind the scenes" |
| Minimal corporate underscore (modern) | 100 to 115 | muted guitar, soft keys, light claps | calm explainer reels |
| No-melody rhythm bed or stems | 80 to 120 | drums and bass only | dense voiceover or Hinglish lines |
| Modern funky bass groove | 110 to 120 | bass, guitar chops, tight drums | playful social ads |

Avoid: "inspiring corporate" piano plus strings, ukulele and whistling, epic trailer builds, EDM drops with big leads, busy melodies in the 1 to 4 kHz voice band, and anything recognizable from free libraries (Kevin MacLeod, top Pixabay tracks), which viewers associate with low-budget content.

### 2.4 Editing music to picture

- **Pick BPM from the frame rate.** At 30 fps: 120 BPM gives 15 frames per beat and 60 per bar; 90 BPM gives 20 frames per beat; 100 BPM gives 18. Avoid tempos that produce fractional frames (for example 128 BPM gives 14.06).
- **Cuts on downbeats**, secondary motion on beats, small UI ticks on off-beats or 16ths.
- **Hits on reveals:** a riser starting 1 to 2 bars (2 to 4 s) before the reveal, ending exactly on the reveal frame, plus an impact or sub drop on the frame the element settles.
- **Drop before the CTA:** cut or low-pass the music for half a bar to one bar (1 to 2 s) before the CTA line, let the voice say the hook in near silence, then bring the groove back on a downbeat with the end card.
- **Button ending:** finish on a hard stop or a final stab synced to the last frame or logo settle. Never fade out under the CTA.
- **Do not cut to every beat.** Hold shots through musical rests; constant beat-cutting is exhausting.
- **Start with sound on frame 1.** No silent lead-in; the hook line or a hit should start within the first 0.2 s.
- **Loop or extend** by cutting on bar lines with a 10 to 20 ms crossfade.

---

## 3. Sound design for motion graphics

### 3.1 How pros layer it

| Layer | What | Level (relative to voice) | Timing rule |
|---|---|---|---|
| Ambience or room bed | very soft air, distant office hum, or a filtered noise bed | 30 to 40 dB under the voice; barely audible | whole reel; fills digital silence |
| UI | soft clicks, taps, toggles, typing, notification blips | 10 to 15 dB under the voice | transient on the exact frame of contact or state change |
| Whooshes | airy swishes for moves, slides and transitions | 3 to 6 dB under voice peaks during speech; up to voice level in gaps | peak at the fastest frame of the motion, which usually means starting 2 to 6 frames early |
| Impacts | soft thuds, sub drops, clean hits | 3 to 6 dB under voice peaks; louder only in speech gaps | transient on the frame the element lands or settles |
| Risers | noise or tonal swells | build to about 6 dB under the voice | start 1 to 2 bars before, end exactly on the hit |
| Foley | paper, clay, glass, metal for "object" metaphors | like UI or impacts depending on size | match the material: glass must sound like glass |

Rules:
- **One hero sound per beat.** Do not stack a pop and a whoosh on the same frame. Keep looping or repeated elements silent.
- **Match energy and size to motion.** Fast snaps (under 8 frames at 30 fps) get tight 150 to 300 ms swishes. Slow eases (over 20 frames) get airy 600 to 1,200 ms whooshes. Small objects get higher pitch, big objects lower.
- **Offset secondary layers by a few frames** for depth (for example a sub thud 1 to 2 frames after the click).
- **Variation:** round-robin 3 or 4 variants per sound role; random ±1 to 2 semitones and ±2 dB on repeats.
- **Duck the music a couple of dB under big impacts**, then release.
- **Pan whooshes with the motion** but stay within about 30 to 50% left or right; keep impacts and UI near center.
- **High-pass SFX** at 80 to 150 Hz unless the sub content is intentional, and dip 2 to 4 kHz on sustained whooshes when they overlap speech.

### 3.2 What makes SFX sound cheap

- Mismatched energy (a trailer boom on a gentle title, or a tiny click on a slam).
- A sound with no visible action, or one that lands after the motion ends.
- The same sample on every element; identical repeats.
- Two sounds in the same frequency range on the same frame (one muddy hit).
- Cartoon or game-y library sounds (boings, laser zaps, generic "swoosh 01") on a premium brand.
- SFX louder than the voice or masking consonants.
- Long reverb tails baked into SFX that smear the next beat.
- SFX that fight a music track already full of sound design.

### 3.3 ElevenLabs Sound Effects API

- `POST /v1/sound-generation`, `model_id: "eleven_text_to_sound_v3"` (v2 is the deprecated default, removal 2027-03-01; looping only works on v2).
- `duration_seconds` 0.5 to 30 (unset means the model chooses), `prompt_influence` 0 to 1 (default 0.3; higher means more literal and less variation), `loop` (v2 only).
- Cost: 40 credits per second when the duration is set; API $0.12 per minute of audio. A 0.5 s whoosh is a fraction of a cent.
- License: generated SFX follow the plan's license; commercial use needs a paid plan (Starter or above).
- Prompt tips: short and concrete for single sounds; for multi-part sounds, list events in order; describe action, material, size, speed, space and tail ("dry, no reverb tail"); use audio terms (whoosh, impact, riser, one-shot, braam, glitch, drone); try several phrasings; generate 4 variants and keep the best 2 or 3 as a round-robin set.

Example request bodies:

```json
{ "text": "Short airy whoosh, fast left-to-right pass, clean and modern, dry, no reverb tail, motion graphics transition", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 0.6, "prompt_influence": 0.6 }
```

```json
{ "text": "Soft premium UI click, single tap on a glass touchscreen, subtle, high-end app interface, dry one-shot", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 0.5, "prompt_influence": 0.7 }
```

```json
{ "text": "Deep clean sub impact with a soft thud, modern tech brand reveal, tight, no rumble tail", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 1.2, "prompt_influence": 0.5 }
```

```json
{ "text": "Filtered white noise riser building tension over four seconds, ends abruptly, no hit at the end", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 4, "prompt_influence": 0.5 }
```

```json
{ "text": "Sheet of paper sliding across a wooden desk, then folding once, close-mic foley", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 1.5, "prompt_influence": 0.5 }
```

```json
{ "text": "Soft modelling clay being squeezed and pressed by fingers, close-mic foley, dry", "model_id": "eleven_text_to_sound_v3", "duration_seconds": 1.0, "prompt_influence": 0.5 }
```

```json
{ "text": "Quiet modern office room tone, distant air conditioning, no voices", "model_id": "eleven_text_to_sound_v2", "duration_seconds": 10, "loop": true }
```

Use `output_format=mp3_44100_128` on Starter; `pcm_48000` or WAV only if the plan allows.

---

## 4. Mixing for Reels, TikTok and Shorts

### 4.1 Targets

| Item | Value |
|---|---|
| Integrated loudness | -14 LUFS (practical target; no platform publishes an official spec; -16 is also safe) |
| True peak | -1 dBTP or lower; aim for -1.5 dBTP in the limiter so the AAC re-encode does not overshoot |
| Loudness range | keep LRA under about 6 to 8 LU; no jumps of 10 dB above the rest of the clip |
| Voice (dialogue) level | about -16 to -15 LUFS short-term while speaking, before the master |
| Music under speech | 15 to 20 dB under the voice (WCAG 1.4.7 asks for 20 dB as the strict accessibility bar; social ads usually run slightly hotter) |
| Music in gaps and buttons | 6 to 8 dB under the voice level, or equal at the final stab |
| SFX | see section 3.1 |

### 4.2 Ducking and EQ carving

- **Sidechain compressor on the music bus, keyed by the voice:** ratio 3:1 to 4:1, attack 10 to 30 ms, release 300 to 600 ms (long enough that music does not pump between words), 6 to 10 dB of gain reduction during speech. For a transparent "rides" feel, use static levels plus 2 to 4 dB of ducking.
- **Spectral carve:** dynamic EQ or a static bell on the music at 1.5 to 3.5 kHz, -2.5 to -4 dB, Q 1.0 to 1.4, keyed by the voice if possible. Also dip 250 to 500 Hz on pads.
- **Automation beats ducking** for short choppy lines: draw the music up in gaps and down under lines; ducking works best for long fluid lines.
- Duck submixes (music bus), not individual stems.

ffmpeg sketch (two-pass `loudnorm` recommended for the final step):

```bash
ffmpeg -i vo_proc.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]asplit=2[vo][key];\
[1:a]highpass=f=35,equalizer=f=2500:t=q:w=1.2:g=-3,volume=-6dB[mus];\
[mus][key]sidechaincompress=threshold=0.05:ratio=4:attack=15:release=450:makeup=1[musduck];\
[vo][musduck][2:a]amix=inputs=3:normalize=0[mix];\
[mix]loudnorm=I=-14:TP=-1.5:LRA=7[out]" -map "[out]" -ar 48000 mix.wav
```

### 4.3 Stereo and phone translation

- Voice mono, dead center. Impacts and UI near center. Whooshes panned with motion but within about 30 to 50%.
- Low end mono below about 120 Hz; check the mix summed to mono (held upright, phone speakers behave close to mono).
- Phone speakers roll off somewhere between about 500 and 800 Hz: give the kick and bass upper harmonics with saturation so they are still felt; high-pass music at about 35 to 40 Hz to save headroom.
- Watch 2 to 5 kHz harshness: phones emphasize this range, so keep the voice presence boost small and the de-esser active.
- Avoid wide stereo wideners on music beds; they collapse in mono.

### 4.4 Master bus and final checks

- Master chain: gentle bus glue (1.5:1, slow attack, about 1 to 2 dB GR), optional soft clip of about 1 dB on transients, true-peak limiter (ceiling -1.5 dBTP, release 50 to 100 ms, no more than 2 to 3 dB of limiting), loudness normalize to -14 LUFS.
- Export 48 kHz; for the delivered MP4 use AAC at 256 to 320 kbps; then measure true peak on the encoded file, not just the WAV.
- Check on a phone speaker at normal and low volume, on AirPods, and on a laptop. Every word must be intelligible over music; nothing may distort.
- Upload as private or unlisted first and wait for copyright checks before publishing or running ads.

---

## Sources

ElevenLabs (official)
1. Models overview: https://elevenlabs.io/docs/overview/models
2. Eleven v4 capability page: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4
3. Prompting Eleven v4: https://elevenlabs.io/docs/best-practices/prompting/eleven-v4
4. Prompting controls (pauses, emphasis, speed): https://elevenlabs.io/docs/best-practices/prompting/controls
5. Prompting Eleven v3: https://elevenlabs.io/docs/best-practices/prompting/eleven-v3
6. TTS best practices: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices
7. Text to Speech API (convert): https://elevenlabs.io/docs/api-reference/text-to-speech/convert
8. Request stitching: https://elevenlabs.io/docs/developers/guides/cookbooks/text-to-speech/request-stitching
9. Text to Speech playground guide (voice settings): https://elevenlabs.io/docs/product-guides/playground/text-to-speech
10. Audio tags blog: https://elevenlabs.io/blog/v3-audiotags
11. Eleven v4 announcement: https://elevenlabs.io/blog/eleven-v4
12. API pricing: https://elevenlabs.io/pricing/api
13. Plans pricing: https://elevenlabs.io/pricing
14. Pay as you go: https://elevenlabs.io/docs/overview/administration/pay-as-you-go
15. Can I publish the content I generate: https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform
16. Eleven Music model-specific terms: https://elevenlabs.io/eleven-music-model-specific-terms
17. Default voices access and expiry: https://elevenlabs.io/docs/help-center/product/voice-customization/my-voices/how-do-i-access-eleven-labs-default-voices
18. Default to Infinity voice replacement table: https://elevenlabs.io/docs/help-center/product/voice-customization/my-voices/what-are-default-voices
19. Notice periods: https://elevenlabs.io/docs/help-center/product/voices/voice-library/what-is-a-notice-period
20. Get shared voices API: https://elevenlabs.io/docs/api-reference/voices/voice-library/get-shared.md
21. Add shared voice API: https://elevenlabs.io/docs/api-reference/voices/voice-library/share
22. Voice Design API: https://elevenlabs.io/docs/api-reference/text-to-voice/design
23. Music compose API: https://elevenlabs.io/docs/api-reference/music/compose
24. Music best practices: https://elevenlabs.io/docs/overview/capabilities/music/best-practices
25. Music composition plans: https://elevenlabs.io/docs/eleven-api/guides/how-to/music/composition-plans
26. Sound effects API: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
27. Sound effects capability page: https://elevenlabs.io/docs/overview/capabilities/sound-effects
28. SFX v3 for developers: https://elevenlabs.io/blog/sfx-v3-for-developers

Voice catalogs (third party, verify IDs)
29. json2video Indian English ElevenLabs voices: https://json2video.com/ai-voices/languages/english/india/
30. json2video US English ElevenLabs voices: https://json2video.com/ai-voices/languages/english/united-states/
31. json2video "India - Husky & Cosmo" voice page: https://json2video.com/ai-voices/elevenlabs/voices/mmSZflZFDoe6qEecRgIO/
32. Famulor Indian voices list: https://www.famulor.io/voices/elevenlabs/languages/en/accents/indian

Hinglish TTS (other vendors)
33. Sarvam TTS best practices: https://docs.sarvam.ai/api-reference-docs/api-guides-tutorials/text-to-speech/best-practices
34. Cartesia advanced capabilities (Hinglish): https://docs.cartesia.ai/build-with-cartesia/capability-guides/advanced-capabilities

Naturalness and script writing
35. Can You Tell It's AI? (perception study, withdrawn pending revision): https://arxiv.org/abs/2602.20061
36. Why AI voice sounds robotic (Humanize Audio): https://blog.humanizeaudio.com/why-ai-voice-sounds-robotic/
37. The art of writing great voice over scripts: https://theelearningcoach.com/elearning_design/the-art-of-writing-great-voice-over-scripts/
38. Artlist, how to write a voiceover script: https://artlist.io/blog/how-to-write-voice-over-scripts/
39. VoiceMap, writing for voice: https://docs.voicemap.me/tour-publishers/writing-for-voice/

Music licensing
40. Pixabay license summary: https://pixabay.com/service/license-summary/
41. Pixabay music and Content ID (Mubert): https://mubert.com/blog/pixabay-music-licence-content-id-claims
42. Uppbeat, licensing stock media for client ads: https://uppbeat.io/blog/royalty-free-and-copyright-free-music/how-to-license-stock-media-for-client-ads
43. YouTube Audio Library help: https://support.google.com/youtube/answer/3376882
44. Epidemic Sound business plan: https://www.epidemicsound.com/our-plans/business-plan/
45. Artlist license: https://help-center.artlist.io/privacy-terms/artlist-license/
46. Incompetech FAQ (Kevin MacLeod): https://incompetech.com/music/royalty-free/faq.html
47. Freesound FAQ (licenses): https://freesound.org/help/faq/

Music style and editing
48. Foxi Music, explainer music styles and mixing benchmarks: https://www.foximusic.com/blog/explainer-video-music-background/
49. Epidemic Sound, music for explainer videos: https://www.epidemicsound.com/blog/part-one-a-guide-to-picking-the-best-music-for-explainer-videos/
50. Larry Jordan, editing short-form ads: https://larryjordan.com/articles/editing-short-form-ads-that-drive-sales/
51. PremiumBeat, editing to music: https://www.premiumbeat.com/blog/how-to-edit-a-film-to-music-without-it-becoming-a-music-video
52. CapCut, montage rhythm: https://www.capcut.com/create/music-video-pacing-emotional-montage-rhythm

Sound design
53. Videohead, motion graphics SFX: https://www.videohead.io/resources/motion-sfx-for-overlays
54. Pitchdrift, sound design tips for motion graphics: https://pitchdrift-productions.com/sound-design-tips-for-motion-graphics/
55. MotionCircles, sound design in motion graphics: https://motioncircles.com/knowledge/sound-design-in-motion-graphics-why-it-matters-and-how-to-start/

Mixing and loudness
56. Cutscore, loudness for Instagram Reels: https://cutscore.io/blog/loudness-for-instagram-reels
57. Mr. Vocal, loudness for Shorts: https://mrvocal.com/posts/loudness-for-shorts
58. Descript, audio levels for video: https://www.descript.com/blog/article/how-to-set-the-perfect-audio-levels-for-video
59. Sound On Sound, ducking (Duck Tales): https://www.soundonsound.com/techniques/duck-tales
60. Audio.com, sidechain compression: https://audio.com/blog/sidechain-compression
61. Sage Audio, voice-over processing: https://www.sageaudio.com/articles/how-to-make-voice-over-sound-better
62. iZotope, how to EQ vocals: https://izotope.com/community/blog/how-to-eq-vocals
63. B&H, practical de-essing: https://www.bhphotovideo.com/explora/audio/tips-and-solutions/practical-de-essing-tips-mix
64. Waves, mixes on small speakers: https://www.waves.com/tips-for-great-mixes-on-small-speakers
65. LANDR, bass on phone speakers: https://blog.landr.com/make-bass-audible-phone-speakers
66. iZotope, mono vs stereo: https://www.izotope.com/en/learn/mono-vs-stereo
67. Sonible, stereo to mono compatibility: https://www.sonible.com/blog/stereo-to-mono/
68. WCAG 2.1, 1.4.7 Low or No Background Audio: https://www.w3.org/WAI/WCAG21/Understanding/low-or-no-background-audio.html

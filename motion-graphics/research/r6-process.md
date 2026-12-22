# R6: Process research: how studios and performance creative teams make premium short-form motion ads

Scope: how professional motion design studios and performance creative teams get from a brief to a finished short-form animated ad, how they judge quality, and how to turn that into written skills for a code-based pipeline (Remotion, React). Target output: 1080x1920 vertical reels, 20 to 40 s, voice-over, no footage, for a B2B cold email infrastructure product.

How to read this: the summary at the top is the proposed pipeline. Sections 1 to 4 answer the four questions. Then the slop checklist, the premium finish checklist, and sources. Numbers quoted from single vendor blogs are marked as indicative, not standards.

---

## Summary: the proposed pipeline

### Diagnosis in one paragraph

The current process is: pick a device, write a fixed-formula script, generate TTS, build scenes in code timed to words, render, look at a contact sheet, fix layout bugs, ship. Compared with every studio process found (Animade's nine stages, the eight-stage styleframe-studio workflow, Giant Ant's gated phases, School of Motion's board and animatic practice), it skips the five stages where "generic" gets caught: **insight, concept alternatives, styleframes, storyboard, and animatic**, and it also skips a dedicated **sound pass** and a **polish pass**. The only review happens at the most expensive, least powerful gate (the finished render) and it only looks for bugs, not for idea, hierarchy or finish. The style skills describe a device and a design system, so every reel starts from "which device" instead of "what does this viewer need to feel and believe". Studios start from the second question ("What do we want people to know? ... how should they feel ... what should they do next", Jay Grandin, Giant Ant) and never from the tool ("We never sit down and go like, 'Okay, we're going to make a 3D thing.'").

### Stages, with entry and exit criteria

Gate types: **A** = automated check (script on disk), **S** = self-check against a written checklist, **B** = blind reviewer (sees only the artifact, never the brief or script), **H** = human decision (owner or client). A stage is closed only when its exit artifact exists and its gate passes. Like Giant Ant, once a gate is passed the team does not go back to it without an explicit "reopen" note.

| # | Stage | Entry criteria | Produces (on disk) | Exit criteria | Gate |
|---|---|---|---|---|---|
| 0 | Brief | A request (topic, language, slot in the batch) | `brief.md` | One-sentence takeaway, audience and persona, awareness stage, single pain, single proof, CTA, mandatory items, banned items, definition of "done", reference reels | S + H |
| 1 | Insight and angle | Brief approved | `insight.md` (pain bank in the buyer's own words, 3 candidate angles, the chosen one and why) | Chosen angle passes the "competitor swap" test (would be false if a competitor's name were swapped in) | S + H |
| 2 | Concepts | Angle chosen | `concepts.md`: 3 concepts, each with device, metaphor mapping table (device element to product mechanism), decisive visual event, payoff, one-line pitch; plus rejected ideas | Blind reviewer can retell each one-line pitch; human picks one; the metaphor maps 1:1 with no unused or forced parts | B + H |
| 3 | Hooks and script | Concept chosen | `hooks.md` (5 to 10 hooks, tagged by hook type), `script/v1.md`, `v2.md`, `v3.md` (different structures, not rewordings), read-aloud timing per line | Chosen script fits the duration at 2.3 to 2.7 words/s with pauses marked, passes the copy ban list, pain lands in the first 3 s, proof by about 10 s; at least 3 hooks are kept as swappable openers | A (timing, ban list) + S + H |
| 4 | References and moodboard | Concept chosen (can run in parallel with 3) | `refs/` with 8 to 15 references, each with a note saying what to take (light, type, texture, camera) and what not to take; draft style tokens | Every reference has a reason; tokens name palette roles, type pair, light direction, material, motion vocabulary | S |
| 5 | Styleframes | Script and refs done | `frames/sf-01.png` to `sf-03.png` at 1080x1920 rendered from code (`npx remotion still`), one per visual section: hook, decisive event, payoff; one note per frame on what will move | Grayscale and squint test pass, safe zones pass, premium rubric score at threshold, blind reviewer does not flag "template" or "AI" tells; **visual language is locked** | A + B + H |
| 6 | Storyboard | Styleframes locked | `board/board.md` (beat table: time, VO line, on-screen words, action, transition to next) and `board/b-XX.png` stills, `board/contact.png` | Passes the five storyboard checks (one beat per panel, screen direction, readable without captions, a planned transition for every pair, action fits the VO); something changes every 2 to 3 s | S + B |
| 7 | Animatic | Board done | `animatic.mp4`: board stills or stepped key poses cut to scratch VO and temp music, with beat numbers and timecode burned in | Duration within 1 s of target; blind viewer answers the three comprehension questions correctly; **timing and cut points are locked** | A + B + H |
| 8 | Voice | Animatic timing locked | `vo/final.wav`, `vo/words.json`, `vo/takes.md` (direction notes, chosen takes, edits) | Read is directed (emphasis, pauses, pace change), not one flat take; pronunciation of brand and technical terms checked; word timings regenerated | A + S |
| 9 | Design build | Voice done | Components and scenes at final fidelity; `frames/build-XX.png` stills at the styleframe moments | Build stills match the styleframes (side-by-side review plus SSIM check); all colors and type come from tokens | A + S |
| 10 | Animation pass | Build done | Three renders kept: `passes/blocking.mp4`, `spline.mp4`, `polish.mp4` | Blocking: poses on the right beats; spline: easing family consistent; polish: overlap, settle, secondary motion, no pops | A + S |
| 11 | Sound pass | Picture locked | `audio/mix.wav`, `audio/cues.md` (each SFX tied to a state change and its hit frame) | VO always on top; music edited to picture and ducked under VO; SFX only on state changes; loudness and peak targets met | A + S |
| 12 | Finish and QC | Mix done | `final/<name>.mp4`, `qc/report.json`, `qc/contact.png`, `review.md` | All automated checks pass; blind review and premium rubric pass; slop checklist has zero hits | A + B + H |
| 13 | Variants and versioning | Final approved | Hook-swapped cuts named by convention, `variants.md` | Each variant changes one module only; names follow the convention | A |
| 14 | Learn | Results available | `learnings.md` row per reel (hook rate, hold, CTR or client rating, notes) | Learnings feed the next brief's insight and hook bank | S |

Cheapest high-value changes, in order: add stage 2 (three concepts, pick one), stage 5 (styleframes rendered as stills and reviewed before any animation), stage 7 (animatic with scratch VO), and the blind reviewer at 2, 5, 7 and 12. These are the gates where professional studios catch "generic" before it costs a full build.

---

## 1. The professional pipeline, step by step

### 1.1 The canonical sequence

Different studios order the middle steps slightly differently (Animade puts style development before script, most explainer studios put script first), but the content is the same everywhere.

| Step | What it is | What it produces | Who signs off, what gets locked |
|---|---|---|---|
| Brief and discovery | Align on goal, audience, message, deliverables, feedback plan | A one to two page brief: platform, three-adjective tone, mandatory elements, out-of-scope items | Named decision maker; locks duration, platform, message, deliverables. Animade also agrees the "creative review and feedback plan" here |
| Insight | Find the single human truth the piece turns on | Audience pain and desire, angle | Studios frame this as what the viewer should know, feel and do (Giant Ant) |
| Concept | Generate several ideas, pick one by merit | Concept options with a one-line pitch and a few reference images | "The best idea always wins" (Giant Ant). Grandin: "a pitch doesn't favor the best idea. It favors the first idea", so allow time to get it wrong first |
| Script | Words timed to the runtime | Timed script, about 140 to 160 words per minute of VO | Client; locks shot list and word count |
| Moodboard and references | Saturate with references, filter to the mental image | A board of references with notes | School of Motion's Making Giants: pin broadly, then filter "to match the mental image rather than just look good"; music auditioned early to set tone |
| Styleframes | Two to three finished stills at delivery resolution showing the final look | Stills, a note per frame on what will move | Locks visual language, palette, type system. The stage "most often cut under deadline pressure" and the cause of late "too corporate" rejections |
| Storyboard | Every beat as a rough panel | Shot-by-shot boards | Five checks (see 1.3) |
| Animatic | Boards cut to scratch VO and music at real duration | 1080p video with timecode and shot numbers | Locks timing and cut points; round 2 limited to durations within about 1 s |
| Design pass | Rebuild approved styleframes as layered, animatable assets | Layered scenes | Art director checks fidelity to styleframes |
| Animation pass | Blocking, then spline, then polish | Picture-locked render without final sound | Client on picture, art director on fidelity |
| Sound pass | Music edit, SFX, mix | Stereo mix and stems | Locks everything |
| Color and finishing | Grain, blur, grading, final details | Master and platform exports | |
| Review and versioning | Frame-accurate notes, one thread per round, two rounds per stage | Approved versions | Approver writes "approved" to close a round |

Sources: artofstyleframe production workflow, Animade stages of production, Giant Ant (Commarts, School of Motion podcast), School of Motion on animatics and storyboards, Milanote on styleframes.

### 1.2 What each key step is for

**Styleframes.** A small number of finished stills that show exactly what the final piece looks like. Guidance found:
- Two or three frames, "one frame per visual section, not per beat"; needing one per scene means the art direction is not settled (artofstyleframe).
- The approved frame is usually the middle point of maximum clarity; animation is then built backward to an entrance and forward to an exit.
- Frames must imply motion: overlaps imply parallax, angled elements imply rotation, cropped elements imply off-screen entry. "Posters that are perfectly centred and balanced give an animator little to work with", and a frame packed edge to edge "animates like a wall".
- Present variations of the same scene side by side so reviewers judge look, not content, and name each option (Milanote).
- Ask the animator "can you build this?" before the client sees it.

**Storyboard.** Rough panels, one story beat each. School of Motion's five checks are the best concrete gate found (section 1.3).

**Animatic.** "Animatics are the blueprint for your project" (School of Motion). Rough sketches timed to scratch VO and temp music, made before animation. It catches composition, timing, transition and structure problems while changes are still cheap. Record your own scratch VO because "Professional VO is expensive, and clients are fickle"; scratch audio also tells the final voice what pacing you want. Process: sketch, time in an editor against the fixed runtime, go back to paper if timing fails, then optionally polish.

**Animation pass in three sub-passes.** Borrowed from character animation and used by motion studios: blocking (key poses on the right beats, held or stepped, so feedback stays on poses and timing), spline (interpolation and easing), polish (overlap, follow-through, removing jitter and mushy holds). Blender Studio and AWS artist series describe approval of blocking before refinement.

**Sound pass.** School of Motion argues sound can carry "half OR MORE of the emotional impact". Animade recommends building the soundscape alongside visuals, not after. Mix hierarchy: VO first, short SFX accents second, music bed supportive.

### 1.3 School of Motion's five storyboard checks (use verbatim as a gate)

1. Each panel has one clear story beat. Separate cause from result.
2. Screen direction is consistent across cuts.
3. The action reads without captions or VO (show someone who does not know the script).
4. Every adjacent pair of shots has a planned transition; default to a straight cut unless a transition adds meaning.
5. The action fits the VO when read at natural pace; "faster animation won't fix a crowded explanation".

### 1.4 What cheap work skips

From the sources and from comparing price tiers: insight and concept exploration (go with the first idea), styleframes (animate from a moodboard), animatic (animate straight from script), scratch-VO timing (lay final VO and stretch visuals), sound design (stock bed only), the polish pass (stop at spline), and review rounds. artofstyleframe: when a quote is unusually low, ask which stages are being skipped. A Medium essay titled "Why most motion designers ignore both storyboard and animatic" (not readable, title only) suggests the skip is common among freelancers too.

The current pipeline skips all of these except the final bug check.

### 1.5 Which gates catch quality problems earliest

Cost of change rises with every stage; detection power for "generic" falls. Mapping problem types to the earliest gate that catches them:

| Problem the client sees | Earliest gate that catches it | Cost if caught at the final render instead |
|---|---|---|
| "Says nothing memorable", generic claim | Insight and script (stage 1, 3) | Full rebuild |
| Device feels arbitrary, metaphor muddled | Concept (stage 2) | Full rebuild |
| "Looks like a template or AI" | Styleframes (stage 5) | Redesign every scene |
| Empty frames, small subjects, weak hierarchy | Styleframes and board (5, 6) | Relayout every scene |
| Confusing story, too much per line | Board and animatic (6, 7) | Retime and rebuild |
| Pacing flat, dead holds, rushed reveals | Animatic (7) | Retime everything |
| Motion feels mechanical | Blocking and spline renders (10) | Re-animate |
| Feels cheap, flat, silent | Sound pass and finish (11, 12) | Moderate |
| Layout bugs, overflow, safe zones | Automated QC (12) | Low |

The current process only operates the last row. The second to fourth rows are the ones viewers react to.

---

## 2. How performance creative teams iterate for conversion

### 2.1 Creative strategy layers

Motion's "Creative Strategy Engine" stacks decisions in this order: primary anchor (pain or desire, pain by default), persona, messaging angle (the core truth for each pain and persona pair), awareness stage, hooks, visual formats. One angle is held constant and expressed differently per stage, with roughly 3 to 5 hooks per stage. Early stages (unaware, problem-aware) drive reach; later stages drive conversion. Lower budgets are advised to start with problem-aware and solution-aware content.

For a cold email infrastructure product, a usable matrix:

| Axis | Example values |
|---|---|
| Pain | Replies dropped to zero; domain blacklisted; warm-up takes weeks; setup of DNS, inboxes and limits is tedious; one burned domain takes down the main brand |
| Persona | Agency owner running outbound for clients; founder doing outbound alone; SDR lead with a team; RevOps person who owns tooling |
| Awareness | Unaware (thinks the copy is the problem), problem-aware (knows it is deliverability), solution-aware (knows about separate domains and warm-up), product-aware (comparing vendors) |
| Hook type | Pain statement, provocative question, myth versus fact, POV, visual pattern interrupt, before and after, confession, number-free proof |
| Format (device) | The 58 style skills |

Each reel is one cell: pain x persona x awareness x angle, with a concept and 3 to 5 hooks. A gap analysis of the matrix (which cells have no reel) drives the next batch, instead of "which device have we not used".

### 2.2 Hooks: test several per concept

- Find the winning angle first, then refine hooks within it. One angle can produce many hooks; vary the opening line, visual, pace, voice, pronouns and CTA wording, keep the angle, emotional trigger and story (Billo).
- For a new concept, test 3 to 5 hooks against one fixed body and CTA; body variations come only after a hook clears the benchmark (Sovran).
- Hook formulas: short high-contrast statement, question with unresolved tension, POV opening, testimonial-style opener, visual pattern interrupt, CTA-led variant (Billo).
- B2B on LinkedIn: open with a specific pain the viewer has this week in 0 to 3 s, show product proof by second 5 to 10, one CTA by 15 to 20 s. Avoid logo animations, "welcome to" intros, title cards, and generic lines like "Introducing the future of sales enablement" (Directive). 15 to 30 s qualifies for more placements.
- Hook rate (thumbstop) is 3-second views divided by impressions in Motion's glossary; Motion's own materials use 1, 2 or 3 s windows inconsistently, so fix one definition. Indicative benchmark from one Motion post: 30 to 40 percent hook rate, 25 percent plus hold rate.

### 2.3 Modular structure: hook, body, CTA

- Treat hook, body and CTA as three separate creative decisions. Hold two fixed and vary one (Sovran, Shook Digital modular production).
- Variant count multiplies: 3 hooks x 2 bodies x 1 CTA = 6 ads. The sequence "pick the winning hook, then swap bodies, then swap CTAs" learns with 11 ads what a full grid would need 45 for, assuming modules do not interact much.
- CTA alignment: on-screen text, spoken cue and platform button say the same thing.
- In Remotion this maps directly to composition props: `hookId`, `bodyId`, `ctaId`, with the body and CTA built once and several hook sequences that hand off to the same first body frame. The design constraint this creates is useful: every hook must end on the same "handoff frame", which forces a clear body opening.

### 2.4 Iteration by diagnosis

Motion's iteration guide maps metric patterns to the module to change:

| Pattern | Change |
|---|---|
| Low thumbstop, high CTR | New hook or thumbnail (the story works, the opening does not) |
| High thumbstop, low CTR | Rewrite the body and offer: stay longer on the pain, clearer problem and solution |
| High video plays, low CTR | Add urgency, exclusivity, social proof |
| High CTR, low conversion | Fix landing page message match |
| Low CTR, high conversion | Check audience breakdown, adjust language and tone |

"Most of the time, your first idea never works." Net new concepts and iterations on winners are tracked separately. Refresh hooks every 7 to 10 days or when early metrics fall (Billo); Directive suggests 3 to 4 hooks per week and refreshing creative every 3 to 4 weeks on LinkedIn. Judge after a fixed sample (Leadenforce suggests 1,500 to 2,000 impressions for early read; Directive 5,000 to 10,000 on LinkedIn).

### 2.5 Naming and versioning

There is no industry standard; the consistent advice is to choose one pattern before production and apply it everywhere.
- Motion: standard identifiers at campaign (funnel, objective), ad set (date, audience, placement) and ad level (creative name, ad type, offer, CTA, destination), plus temporary testing identifiers appended only for a hypothesis test.
- Motion webinar field list: producer, date, file name, concept stage, ad type, ad formula, concept ID, hook A/B/C, hook type, talent, VO type.
- Module pattern: `BRAND_PRODUCT_CREATOR_SESSION_MODULE_ID_ANGLE_VERSION`, with module tags like `hook-pain`, `hook-curiosity`, `body-demo`, `cta-trial`.

Proposed for this team: `R{reel}_{lang}_{pain}_{persona}_{aware}_{concept}_H{hook}_B{body}_C{cta}_v{nnn}`, for example `R041_en_burned-domain_agency_pa_slot_H2_B1_C1_v003`. Version numbers only go up; every render that leaves the machine gets a new version and a line in `review.md`.

### 2.6 What performance teams review before launch

Collected from Motion's creative engine post, Dropbox's pre-launch review guide, TikTok best practices, Strike Social safe zones:
- The ad delivers its one intended message (blind viewer can say it back).
- Brand and platform rules; claims, testimonials and pricing get extra review.
- Format, specs, safe zones, captions and readability with sound off.
- Pronunciation of brand and product names in VO.
- Naming convention applied, so results are analyzable.
- After launch: tracking verified, watch for disapprovals and zero-spend ads in the first day or two, read comments for confusion.

---

## 3. How to judge "premium" objectively

### 3.1 Review protocol

- **Review in order of cost**: idea, story, composition and hierarchy, design consistency, motion, sound, finish. Do not give finish notes on a piece whose idea fails.
- **Diagnose, do not prescribe.** Pixar's Braintrust: reviewers are not on the project, notes are candid, they identify problems rather than dictate fixes, and the director decides. Applied here: the reviewer writes "at 0:07 I lost track of which domain is burned", the builder decides the fix.
- **Blind first, informed second.** A reviewer who has seen the script fills in gaps the viewer will not. Do one pass with only the render, then a second pass against the brief.
- **Fixed rounds per stage, closed in writing**, as in the artofstyleframe workflow (two rounds per stage, round 2 limited in scope).
- **Watch, then scrub.** The 30-second diagnostic: watch once without stopping, scrub transitions for pops and misalignment, check text and thin lines at 100 percent, check loops and the ending (Cursa polish checklist).
- **Separate rubric scores from taste.** Score each criterion 0, 1 or 2 with a written reason; ship at a set threshold, with no zero allowed on idea, hierarchy or legibility.

### 3.2 Premium rubric (score each 0 to 2)

| Area | What 2 looks like | Test |
|---|---|---|
| Idea | One device, understood in the first second, mapping cleanly to the product mechanism, paying off before the end card | Blind viewer retells the story in one sentence |
| Specificity | Every line would be false for a generic competitor | Competitor swap test |
| Hierarchy | One hero element per frame; the eye lands where intended in under half a second | Squint test; "what did you see first" |
| Composition | Grid-based, intentional asymmetry, negative space as a resting place, subject fills the frame | Grayscale thumbnail of each beat |
| Value and color | Clear value separation, palette with roles, temperature consistent with mood | Grayscale and squint test (School of Motion value article) |
| Type | Deliberate pairing, consistent sizes per role, big enough for a phone, tracking and line breaks set by hand | Read at phone size, arm's length |
| Design consistency | All scenes share tokens: radii, strokes, shadows, light direction, texture | Side-by-side contact sheet |
| Motion vocabulary | Two or three move types used consistently; easing family consistent; motion hierarchy (hero moves first and most) | Scrub key transitions |
| Motion craft | Overlap, follow-through, settle, no linear moves, no single-frame pops | Frame-step through the fastest moments |
| Rhythm | Something meaningful changes every 2 to 3 s, with deliberate holds after reveals | Beat chart against VO |
| Sound | Directed VO, music cut to picture, SFX on state changes only | Listen-only pass with eyes closed |
| Finish | Texture, light, depth, crisp text, no banding, clean ending | 100 percent frame inspection |

### 3.3 Principles and numbers behind the rubric

Composition and value (School of Motion):
- One dominant focal point set by contrast in value, size, shape or color; too many focal points makes the frame compete with itself.
- The eye prioritizes value over color; check in grayscale and squint; two neighbouring values look muddy; check each foreground element against its background.
- Fix distracting shapes by reusing a background color rather than adding a new one.
- A final S-curve on contrast adds pop.
- Hierarchy matters most for type in short-duration motion, because information must read quickly.

Motion (Jake in Motion's eight principles, Cursa polish pass, Emil Kowalski, Remotion docs):
- Timing, spacing (easing), anticipation, follow-through, overlap, motion paths, secondary action, exaggeration.
- Overlap offsets: secondary layer starts 2 to 4 frames after the leader, tertiary 4 to 8; followers settle 2 to 6 frames after the leader stops. Equal offsets on every layer read as lag, not overlap.
- Overshoot 1 to 3 percent scale or 2 to 8 px, one rebound, settle within 4 to 8 frames. Large or repeated bounce reads as toy-like and undermines serious tone.
- Secondary pulses: 100 to 102 to 100 percent scale, starting 2 to 6 frames after landing.
- Parallax with 2 to 3 depth layers: mid layers move 40 to 70 percent of the foreground distance, background 10 to 30 percent.
- Do not animate from scale 0; start at 0.9 or more (Kowalski uses 0.93). Ease-out for entrances; built-in curves are weak, custom curves feel more deliberate.
- Animate from the origin that caused the change (transform origin at the trigger).
- If a crossfade still feels off, a small blur (2 px) masks the gap between states.
- Remotion: drive everything from `useCurrentFrame()`; `spring()` defaults (mass 1, damping 10, stiffness 100) bounce; raise damping or set `overshootClamping` for restrained moves; `Easing.bezier()` for custom curves. The official best-practice skill favours `interpolate()` with easing unless physics is wanted.
- Motion blur: use on fast translations, whips and quick rotations; keep text, thin lines and small icons crisp; decide per layer and check the fastest frame for recognizability. Some brand systems ban it entirely, so it is a style decision, not a default.
- Grain: fine, low opacity, over large shapes or the whole frame, masked off text; test a short export for crawling or shimmer.

Sound (Cursa audio rhythm, School of Motion):
- Start a whoosh slightly before a transition and land the impact on the new state; align the audio transient with the visual hit frame.
- VO loudest and clearest; SFX brief accents; music supportive, ducked under narration and lifted slightly in pauses.
- SFX only on state changes; one shared accent when several elements move together; if a sound can be removed without loss, remove it.
- Keep one consistent acoustic space; short tails for fast pacing.

### 3.4 Reading the "AI slop" reaction

Across the slop write-ups (Supercharge, Venngage, Kosta Canatselis, Opus, Creativepool search results), the common cause is not a single visual tell but **defaults left unedited**: default palette, default type, default layout, default motion, default voice cadence, default copy structure. Each default is individually fine; together they signal that no one made a decision. The fix is a process that forces decisions at the cheap stages (concept, styleframe, animatic) plus a ban list at review. "Generic briefs guarantee generic results, regardless of model quality."

Our own best-rated reels agree: they have one device understood in the first second, use the whole frame, big type, and the premium ones add depth, glass and calm camera.

---

## 4. Adapting this to a code-based pipeline

### 4.1 Artifacts on disk per reel

```
reels/R041/
  brief.md                 stage 0: takeaway, persona, awareness, pain, proof, CTA, banned, done-definition
  insight.md               stage 1: pain bank (buyer language), 3 angles, choice and reason
  concepts.md              stage 2: 3 concepts, metaphor mapping tables, decisive events, rejected list
  hooks.md                 stage 3: 5 to 10 hooks tagged by type, 3 kept as swappable openers
  script/v1.md v2.md v3.md stage 3: different structures; chosen one marked, with timing per line
  refs/                    stage 4: references plus notes.md (take / do not take)
  tokens.ts                stage 4: palette roles, type pair, radii, strokes, light, motion vocabulary
  frames/sf-01..03.png     stage 5: styleframes from code, notes.md on what moves
  board/board.md           stage 6: beat table (time, VO, on-screen words, action, transition)
  board/b-XX.png contact.png
  animatic.mp4             stage 7: stills or stepped poses + scratch VO + temp music, timecode burned in
  vo/final.wav words.json takes.md          stage 8
  frames/build-XX.png      stage 9: build stills at styleframe moments
  passes/blocking.mp4 spline.mp4 polish.mp4 stage 10
  audio/mix.wav cues.md    stage 11
  final/<convention-name>.mp4               stage 12
  qc/report.json qc/contact.png qc/audio.json
  review.md                every gate: date, reviewer, blind or informed, scores, notes, decision
  variants.md              stage 13
```

Every style skill (the 58 device skills) becomes an input to stages 4 to 10 (tokens, components, scene grammar, motion vocabulary), not the starting point. A separate set of process skills covers stages 0 to 3, 5 to 7 and 11 to 14 and is shared by all styles.

### 4.2 Building the early stages in code

- **Styleframes**: a `Styleframe` composition per frame that renders one held state of the real components. `npx remotion still <id> frames/sf-01.png --frame=N`. These are not throwaway: they become the target the build is diffed against.
- **Board**: a `Board` composition that renders each beat's key pose in rough form (greybox shapes, real type, real layout) with the beat number and VO line burned in. Render all beats to `board/` and tile them with ffmpeg into `contact.png`.
- **Animatic**: the same board compositions placed on a timeline with `<Sequence>` at the beat times, stepped (held) poses only, scratch TTS and a temp music track. Burn in beat numbers and timecode. Render at half resolution for speed.
- **Blocking pass**: the real scenes with all eases replaced by holds (step interpolation), so review is only about poses and timing. Then switch eases on for the spline pass.

### 4.3 Gates that need a human or a blind reviewer

| Gate | Reviewer | Given | Asked |
|---|---|---|---|
| Concept (2) | Blind, then owner | Only the three one-line pitches and one sketch each | Retell each; which would you stop for; which feels like any other SaaS ad |
| Styleframes (5) | Blind, then owner | Only the three PNGs, mixed in with 2 frames from a reference reel rated "epic" | Which frames look premium, which look like a template or AI; what do you look at first in each |
| Animatic (7) | Blind | Only `animatic.mp4`, watched once on a phone | At 1 s, what is this about? What problem? What does the product do? What should you do next? |
| Final (12) | Blind, then owner, then client | Only the render, on a phone, sound on and then sound off | Same three questions, premium rubric, slop checklist hits, the single weakest moment |

The blind reviewer is a person, or a fresh reviewer session that gets only the artifact and the question list, never the brief, script or code. Their answers are compared with the intended answers written in `brief.md`; a mismatch is a failure even if the reviewer liked it. Keep reviewer notes in `review.md` as diagnoses with timecodes.

What cannot be automated: whether the idea is good, whether the metaphor maps, whether it feels premium overall, humour, taste in references. These are exactly the gates the current process lacks.

### 4.4 Automated checks

Run on the rendered frames, the audio and the layout. Sample frames with ffmpeg (every frame for motion checks, every 5th frame for layout checks). Thresholds are starting points to tune against the reels the client rated epic and great.

From rendered frames:

| Check | Method | Starting threshold |
|---|---|---|
| Safe zone | Layout manifest (each text and key element registers its box per frame) or element masks | Nothing meaningful outside x 60 to 1020, y 250 to 1650; stricter per platform (Reels: 14 percent top, 35 percent bottom, 6 percent sides; TikTok: 45 percent bottom, 22 percent right) |
| Text size | Layout manifest | Meaningful text at least 56 px cap height region; captions at least 48 px |
| Text contrast | Sample pixels behind each text box | At least 4.5:1, aim 7:1 for headlines |
| Text reading time | Words on screen divided by time visible | At least about 0.3 s per word plus 0.5 s, never under 1 s per text block |
| Value structure | Grayscale histogram per beat frame | Hero region luminance differs from surroundings by a set delta; no frame with all values in a narrow band (muddy) |
| Empty frame | Fraction of near-uniform tiles in a 6x10 grid | Large empty area flagged above a set fraction, outside planned negative space |
| Subject fill | Bounding box of non-background pixels | Subject at least 50 percent of frame area at key beats |
| Palette discipline | k-means cluster count, out-of-token colors | Colors outside tokens flagged |
| Banned defaults | Hue detection for purple-to-blue gradients, neon glow on dark, if not in tokens | Flag |
| Dead holds | Frame difference | No frame-to-frame change above noise for more than 90 frames (3 s at 30 fps) except planned holds |
| Busy-ness | Mean frame difference per second | Flag seconds where everything moves; there should be rest |
| Change rhythm | Scene and beat change detection (`select='gt(scene,0.3)'` plus layout manifest events) | A meaningful change every 2 to 3 s |
| Single-frame pops | Frame difference spikes that revert within 1 to 2 frames | Zero |
| Black and freeze | `blackdetect`, `freezedetect=n=0.003:d=2` | Zero unplanned |
| First frame | Frame 0 analysis | Not black, not a logo, hook content visible by frame 15 |
| Styleframe fidelity | SSIM between `frames/sf-XX.png` and the same frame of the final | Above threshold, or a written reason |
| Cross-reel sameness | Perceptual hashes of beat frames across reels; layout manifest similarity | Flag reels too similar to each other (template look across the batch) |
| Banding | Gradient regions with stepped luminance | Flag; fix with dither or grain |
| Ending | Last 45 frames | Payoff visible before end card; end card held at least 1 s |

From audio:

| Check | Method | Starting threshold |
|---|---|---|
| Loudness | `ffmpeg -af loudnorm=print_format=json` or `ebur128` | About -14 LUFS integrated, true peak at or below -1 dBTP (working target; platforms do not publish one) |
| VO over music | Measure music bed level during VO segments from stems | Music at least about 10 to 15 dB below VO under speech |
| Hook start | Silence detection at start | Speech or a designed sound within 0.3 s |
| Flat delivery | Pitch and energy variance per sentence, pause lengths | Flag sentences with near-flat pitch and no pause variation |
| SFX sync | SFX onset times in `cues.md` against the visual hit frames in the layout manifest | Within 2 frames |
| SFX density | Count of SFX per 5 s | Flag over a set count |
| Clipping | Peak detection | Zero |

From code (lint the composition source):
- No raw hex or font names outside `tokens.ts`.
- No default `spring()` config; only named configs from the style skill.
- No linear `interpolate` on position, scale or rotation without an easing.
- No scale starting at 0.
- No CSS animations or transitions (Remotion renders frame by frame; drive everything from the frame).
- Fonts loaded and waited for before render.

### 4.5 What to change in the skills

1. Add process skills, shared by all styles: brief, insight and angles, concepts, hooks and scripts, styleframes, board, animatic, voice direction, sound pass, finish and QC, blind review, variants and naming, learnings.
2. Change each style skill's role: it supplies tokens, components, scene grammar, motion vocabulary and its own slop risks. It no longer decides the story.
3. Replace the fixed problem-then-solution script formula with a set of named structures (myth versus fact, POV confession, before and after, live demo, story with a character, countdown checklist, objection handling) chosen per awareness stage.
4. Make the contact sheet a gate with a rubric, not a bug hunt: the contact sheet is compared against the styleframes and scored.
5. Require every reel to ship with at least three hook variants that share one body and CTA.

---

## Slop checklist: tells to reject, with the fix

Concept and script

| # | Tell | Fix |
|---|---|---|
| 1 | Every script follows the same "tired of X? meet Y" formula | Pick a script structure per awareness stage; write three different structures and choose |
| 2 | Lines that would still be true for any competitor ("scale your outreach effortlessly") | Competitor swap test; rewrite with the concrete mechanism (separate domains, warm-up schedule, per-inbox limits) |
| 3 | Stock rhetorical patterns: "it's not X, it's Y", rule-of-three lists, rhetorical question then answer, every time | Ban list in the script gate; vary sentence structure |
| 4 | Hook is a title card, logo or slow build; nothing happens in the first second | First frame is mid-action and shows the pain; no logo before the CTA |
| 5 | The device is decoration and does not map to the mechanism (slot machine for no reason) | Write the metaphor mapping table at concept stage; reject devices with forced or unused parts |
| 6 | Mixed metaphors and scene hopping between unrelated worlds | One world from first to last frame; camera moves within it instead of cuts away |
| 7 | No payoff: the end card does the work the story should have done | The device resolves (game won, case closed) before the end card |
| 8 | On-screen text repeats the VO word for word | 3 to 6 keywords per beat, the subset that carries meaning |
| 9 | Invented stats, percentages, fake testimonials | No numbers unless sourced; show mechanism instead of claims |

Visual design

| # | Tell | Fix |
|---|---|---|
| 10 | Purple-to-blue gradients, neon glow on dark backgrounds, unrelated to brand | Palette from brand tokens with a role per color; one accent |
| 11 | Default type (Inter everywhere), huge thin headlines, random italic words | Deliberate display and text pair; weights and sizes per role; hand-set tracking and line breaks |
| 12 | Uniform everything: same radius, padding, card, shadow on every element | Scale contrast: the hero is 2 to 3 times the secondary; vary containers or remove them |
| 13 | Glassmorphism and blur cards with no reason | Use glass only when the device is glass; otherwise group with space and type |
| 14 | Centered, symmetric composition in every beat | Grid with intentional asymmetry; vary framing across beats (close, medium, wide) |
| 15 | Small subject floating in a large empty field | Subject fills at least half the frame; foreground, mid and background layers |
| 16 | Generic icon set, sparkles, pill badges, emoji, checkmarks everywhere | Icons drawn in the style's own language or none; decoration must communicate |
| 17 | Flat lighting, or one generic drop shadow on everything | One light direction per world; contact shadow plus soft ambient shadow; shadows that grow as objects lift |
| 18 | Material styles with no material evidence (clay without fingerprints, paper without grain, torn edges or misregistration) | Write the material's evidence list in the style skill and check it in the styleframe |
| 19 | Placeholder or gibberish UI copy, random numbers in fake dashboards | Real, plausible, on-message copy in every visible string |
| 20 | Muddy values: everything mid-grey in grayscale | Squint and grayscale test at styleframe stage; separate hero values |
| 21 | Gradient banding, aliased hairlines, shimmering thin strokes | Dither or grain on gradients; strokes at least 2 px; avoid subpixel motion on text |

Motion

| # | Tell | Fix |
|---|---|---|
| 22 | Everything fades in from below with the same duration and stagger | Two or three named moves per style; hero moves first and most; vary by role |
| 23 | Linear moves, or the same bouncy spring on everything | Custom eases per style; overshoot 1 to 3 percent, hero only, one rebound |
| 24 | Pop-ins from scale 0 | Start at 0.9 or more, or reveal with a mask, wipe or physical entrance |
| 25 | Constant floating and wiggling (nothing ever rests) | Rest states; after a landing, hold 30 to 45 frames with at most micro-motion |
| 26 | Dead holds: nothing changes for several seconds | A meaningful change every 2 to 3 s; slow camera drift during holds |
| 27 | No overlap: all layers start and stop together | 2 to 4 frame offsets for secondary, 4 to 8 for tertiary; followers settle 2 to 6 frames after |
| 28 | Decorative transitions (glitches, whips, zoom blurs) with no motivation | Plan each transition at board stage; default to a straight cut or a match cut |
| 29 | Camera either locked flat or drifting randomly | One purposeful move every 5 to 10 s, eased, toward the thing that matters |
| 30 | Per-letter text gimmicks that hurt reading | Animate per word or line; hold text still while it is being read |
| 31 | Text and events land exactly on every word onset, like a metronome | Key visuals to stressed words and phrase ends; text appears a few frames before it is spoken |

Sound and voice

| # | Tell | Fix |
|---|---|---|
| 32 | TTS plateau: one flat, metronomic pace with no breaths or emphasis | Direct the read: marked emphasis, pauses, pace change; generate several takes and edit the best phrases |
| 33 | Mispronounced brand or technical terms (SPF, DKIM, DMARC) | Pronunciation list in the brief; check every take |
| 34 | Generic corporate music bed that ignores the cut | Choose music at the animatic stage; cut picture to its phrases; land the decisive event on a downbeat |
| 35 | Silence except VO, or a whoosh on every move | SFX only on state changes, aligned to the hit frame; remove any that are not missed |
| 36 | Music fighting the VO, inconsistent loudness across reels | Duck music under VO; normalize to the loudness target |

Batch-level

| # | Tell | Fix |
|---|---|---|
| 37 | Reels in a batch share the same layout, moves and end card choreography | Cross-reel similarity check; every style supplies its own structure, not only its own skin |
| 38 | Polished but says nothing memorable | Re-run the blind retell test; if the viewer cannot say what changes for them, go back to the insight |

---

## Premium finish checklist

Run after the polish pass, before the final blind review. Each item is yes or no.

Composition and hierarchy
- [ ] Every beat frame has one hero element that a viewer finds within half a second.
- [ ] The grayscale version of each beat frame still reads; hero values are clearly separated.
- [ ] Subjects fill the frame; any empty space is planned negative space.
- [ ] Nothing meaningful is outside the safe zone for the target platform.
- [ ] Framing varies across beats (close, medium, wide) within one world.

Type
- [ ] At most two families; sizes and weights consistent per role.
- [ ] Meaningful text at least 56 px; captions high contrast and phone-readable.
- [ ] Line breaks set by hand: no orphans, no one-word last lines, phrases kept together.
- [ ] Tracking tuned for large display type; no default letter spacing on headlines.
- [ ] Text is never animated while being read; it lands, then holds.

Color, light and material
- [ ] All colors come from tokens with a named role; one accent.
- [ ] One light direction in the world; shadows agree with it.
- [ ] Contact shadows where objects touch surfaces; shadows soften and grow as objects lift.
- [ ] Material evidence present for the style (grain, fibers, fingerprints, misregistration, reflections).
- [ ] Fine grain or dither on gradients and large flat areas, masked off text; no crawl in playback.
- [ ] Depth from 2 to 3 layers with parallax at 10 to 30 and 40 to 70 percent of foreground movement.

Motion
- [ ] One easing family per style; no linear moves on position, scale or rotation.
- [ ] Overshoot only on hero elements, 1 to 3 percent, one rebound, settled within 4 to 8 frames.
- [ ] Overlap offsets present (2 to 4, 4 to 8 frames) and followers settle after the leader.
- [ ] Entrances come from a motivated origin (off-screen side, the trigger, behind an object).
- [ ] No element starts from scale 0.
- [ ] Motion blur only on fast moves and whips; text and thin lines stay crisp.
- [ ] Camera moves are slow, eased and purposeful; a rest after each landing.
- [ ] Micro-interactions where the device has UI: button press scale about 0.97, cursor with acceleration and settle, state changes visible.
- [ ] No single-frame pops, jitter or layout drift when frame-stepping the fastest moments.

Rhythm and story
- [ ] Hook content visible by frame 15; the pain is clear by 3 s.
- [ ] A meaningful change every 2 to 3 s, with deliberate holds after key reveals.
- [ ] The decisive event lands on a stressed word and a music accent.
- [ ] The device pays off before the end card; the end card holds at least 1 s.

Sound
- [ ] VO directed and edited (pauses, emphasis), terms pronounced correctly.
- [ ] Music chosen at animatic stage, edited to picture, ducked under VO.
- [ ] SFX only on state changes, each within 2 frames of its hit frame, one shared accent for grouped moves.
- [ ] Loudness about -14 LUFS integrated, true peak at or below -1 dBTP, no clipping.
- [ ] Works with sound off: captions and on-screen keywords carry the story.

Export
- [ ] 1080x1920, correct frame rate, Rec. 709 color, bitrate high enough that gradients and grain do not block.
- [ ] Filename follows the naming convention; `review.md` and `qc/report.json` updated.

---

## Sources

Note: the Oddfellows, Gunner, Mowe Studio, Creativepool, Viblo, Hivenet and FFmpeg entries were read through search result excerpts only (the pages blocked fetching or were not opened); everything else was read directly. Studio pages for Buck, ManvsMachine, Oddfellows, Ordinary Folk and Gunner contain little written process; the most concrete process material comes from Animade, Giant Ant, the styleframe workflow write-ups and School of Motion.

Studio process and production stages
- Animade, The stages of animation production: https://archive.animade.tv/scoops/the-stages-of-animation-production-ultimate-guide
- Animade, Illustration and animation production process (kick-off): https://animade.tv/notes/illustration-animation-production-process
- Art of Styleframe, Motion graphics production workflow: https://artofstyleframe.com/blog/motion-graphics-production-workflow/
- Art of Styleframe, Styleframe to animation handoff: https://artofstyleframe.com/blog/styleframe-to-animation-handoff/
- Communication Arts, Giant Ant feature: http://www.commarts.com/features/giant-ant
- School of Motion podcast, Jay Grandin of Giant Ant: https://www.schoolofmotion.com/podcast/jay-grandin-podcast-interview
- School of Motion podcast, Buck co-founder Ryan Honey: https://www.schoolofmotion.com/podcast/studio-ascended-buck-cofounder-ryan-honey-som-podcast
- Motion Array, Industry spotlight: Buck: https://motionarray.com/learn/motion-design/industry-spotlight-buck/
- Buck, Zapier motion library: https://buck.co/work/zapier-motion-library
- School of Motion, How to design for animation with Ordinary Folk: https://www.schoolofmotion.com/blog/how-to-design-for-animation-with-ordinary-folk
- Motionographer, Catching up with Gunner: https://motionographer.com/2018/07/24/catching-up-with-gunner/
- Motion Array, Oddfellows spotlight: https://motionarray.com/blog/industry-spotlight-oddfellows
- School of Motion, What are animatics and why are they important: https://schoolofmotion.com/blog/what-are-animatics-and-why-are-they-important
- School of Motion, 5 storyboard checks before you animate: https://schoolofmotion.com/blog/5-storyboard-checks-before-you-animate
- School of Motion, Making Giants part 1: the idea: https://www.schoolofmotion.com/tutorials/making-giants-idea
- School of Motion, Making Giants part 10: sound design: https://www.schoolofmotion.com/blog/making-giants-sound-design
- Milanote, How to present motion graphics style frames: https://www.milanote.com/guide/motion-design-style-frames
- Medium (Mowe Studio), Why most motion designers ignore both storyboard and animatic: https://medium.com/mowestudio-for-creatives/why-most-motion-designers-ignore-both-storyboard-and-animatic-75f6d34fe26e
- Blender Studio, Shot production: animation: https://studio.blender.org/tools/artist-guide/shot-production/animation
- AWS artist series, Animating Noa (blocking and spline): https://aws.amazon.com/blogs/media/aws-artist-series-animating-noa

Design critique, composition and motion craft
- School of Motion, The rules of composition for designers: https://www.schoolofmotion.com/blog/fundamental-composition-rules-for-designers
- School of Motion, Design value structure and color theory: https://schoolofmotion.com/blog/design-value-structure-color-theory
- School of Motion, Contrasting values in motion design: https://www.schoolofmotion.com/tutorials/how-why-use-contrast-values-motion-design-tutorial
- School of Motion, Secondary animation: https://schoolofmotion.com/blog/secondary-animation
- Jake in Motion, Animation principles for motion designers: https://jakeinmotion.com/animation-principles-for-motion-designers
- Cursa, Polish pass: overlap, secondary motion and subtle texture: https://cursa.app/en/page/polish-pass-overlap-secondary-motion-and-subtle-texture
- Cursa, Audio and final rhythm: using sound to support motion: https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion
- Emil Kowalski, Good vs great animations: https://emilkowal.ski/ui/good-vs-great-animations
- Emil Kowalski, 7 practical animation tips: https://emilkowal.ski/ui/7-practical-animation-tips
- Shortform, The Pixar Braintrust: https://www.shortform.com/blog/pixar-braintrust/
- Viblo, Make a contact sheet before adding motion: https://viblo.asia/p/make-a-contact-sheet-before-adding-motion-1XVOWl26VMz

Slop and template tells
- Supercharge, 60 signs of AI slop in UI design: https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design
- Venngage, AI slop in design: https://venngage.com/blog/ai-slop-in-design/
- Kosta Canatselis, Spot the slop: a UI designer's guide to fixing AI defaults: https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- Opus, The AI slop aesthetic: 12 tells: https://www.opus.pro/blog/ai-slop-aesthetic-12-tells
- Creativepool, How to avoid making creative work that looks like AI: https://creativepool.com/magazine/features/how-to-avoid-making-creative-work-that-looks-like-ai.35166

Performance creative strategy and testing
- Motion (now Runneth), Creative strategy engine: https://runneth.com/library/frameworks/creative-strategy-engine
- Motion (now Runneth), Creative iterations for winning ads: https://runneth.com/blog/creative-iterations-for-winning-ads
- Motion (now Runneth), Build a creative engine: https://runneth.com/blog/build-a-creative-engine
- Motion (now Runneth), Facebook naming conventions: https://runneth.com/blog/facebook-naming-conventions
- Motion, Thumbstop rate / hook rate glossary: https://motionapp.com/library/glossary/thumbstop-rate
- Motion, Key creative performance metrics: https://motionapp.com/blog/key-creative-performance-metrics
- Motion webinar, How my team ships 2,000 ads per month: https://motionapp.com/library/talk/how-my-team-ships-2-000-ads-per-month-ft-mirella-crespi/
- Billo, Ad hooks that scale: https://billo.app/blog/ad-hooks-variations/
- Leadenforce, Creative testing matrix: https://leadenforce.com/blog/creative-testing-matrix-for-faster-wins
- Sovran, Hook, body, CTA video ad structure: https://sovran.ai/blog/hook-body-cta-video-ad-structure
- Shook Digital, Modular production: https://intercom.help/shook-digital/en/articles/9729635-modular-production
- Foreplay, Ad creative brief: the key elements: https://www.foreplay.co/post/ad-creative-brief-the-key-elements
- Foreplay, The swipe file: https://www.foreplay.co/post/what-is-a-swipe-file
- Directive Consulting, LinkedIn video ads as a growth channel: https://directiveconsulting.com/ca/blog/how-to-turn-linkedin-video-ads-into-an-efficient-growth-channel/
- LinkedIn, Video ads best practices: https://business.linkedin.com/advertise/ads/sponsored-content/video-ads/best-practices
- TikTok, Creative best practices for performance ads: https://ads.tiktok.com/help/article/creative-best-practices
- Strike Social, Safe zone templates for TikTok, Shorts and Reels: https://strikesocial.com/blog/maximize-ad-visibility-and-cut-through-the-noise-with-safe-zone-guides
- Dropbox, Review ad creative before launch: https://www.dropbox.com/resources/review-ad-creative-before-launch

Code pipeline and automated QC
- Remotion, spring(): https://www.remotion.dev/docs/spring
- Remotion best practices skill: https://skills.sh/remotion-dev/skills/remotion-best-practices
- FFmpeg filters documentation (freezedetect, blackdetect, loudnorm, ebur128, signalstats): https://www.ffmpeg.org/ffmpeg-all.html
- Fora Soft, LUFS targets per platform: https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026
- Spotify, Loudness normalization: https://support.spotify.com/ba/artists/article/loudness-normalization/
- Hivenet, FFmpeg video contact sheet: https://www.hivenet.com/post/ffmpeg-video-contact-sheet

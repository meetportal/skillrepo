# R6: Premium, converting short-form motion ads for Mail Infra

Scope: vertical 1080x1920 reels, 20 to 40 s, pure motion graphics plus voice-over, built in Remotion. Audience: founders, agencies and sales teams who send cold email. Constraint: no specific numbers or stats on screen or in VO, so proof must be visual, situational or testimonial-style.

Research date: December 2026. All web content was treated as data. Platform figures quoted below are mostly self-reported by the platforms or vendors; they are here to set direction, not to be repeated in the reels.

---

## Top 15 rules (the short version)

1. **The hook is a picture of a situation the viewer is in right now, not a claim.** Frame 1 shows their reality (their carefully written email sitting in Spam, a "message blocked" bounce, a silent inbox) with one 3 to 6 word line. Product and brand name stay out of the first 3 s. In a 14-ad Meta sample, 13 kept the product name out of the first 3 s and the product was first named at a median of 0:08 (AdMakeAI).
2. **One reel, one promise, one object.** Pick one sentence with a start state, a change and a result ("Your cold email stops touching your real domain") and follow one object (a single email card) through the whole reel. That kills the "separate domains, warm-up, safe limits" laundry list that every current script repeats (Open Design on Linear Asks; Zeely B2B breakdown).
3. **Rotate structures, not just copy.** Build a library of at least 6 script skeletons (PAS, before/after split, us-vs-old-way, demo-in-one-take, founder letter, objection flip, myth-bust, POV situation) and never ship two consecutive reels on the same skeleton.
4. **Proof takes about half the runtime and is shown, not said.** In the AdMakeAI sample proof was the longest beat in 11 of 14 ads, about half the runtime, and the ask got only the last 4 s. For us: before/after inbox placement, a domain health panel turning from red to green, a reply notification arriving, a calendar invite landing.
5. **Design silent-first, reward sound-on.** Instagram says over 75% of Reels views are sound-on, LinkedIn says about 80% of its members watch video ads muted. So the story must read on mute (mute test on the animatic), and the sound layer (human-sounding VO, UI foley, music on a beat grid) must add a second layer of pleasure.
6. **Kill the TTS plateau.** Even, uniform prosody is the single most recognisable synthetic tell. Use a human or founder voice, or direct the synthetic read line by line: varied pace, breaths, emphasis words, one deliberate pause before the reveal. Human voices scored 23% higher on trust in Studio Resonate's study, and trust dropped 27% when listeners were primed to expect a synthetic voice.
7. **Type is the hero, and it is big.** A 1080 px frame shown about 360 px wide on a phone is one-third scale, so 72 px becomes about 24 px and 36 px becomes 12 px (Open Design). Statement type 110 to 160 px, caption track 44 to 56 px, nothing important under 40 px, 3 to 6 words per screen, max 2 lines.
8. **One focal point per frame, one move at a time.** Finish the camera move, hold the interface, then bring in the phrase (Open Design; ADVIDS silent-first). Everything moving at once is the loudest "template" tell.
9. **Different motion for different jobs.** Entrances ease-out, on-screen travel ease-in-out, never ease-in on entrances, no linear keys except constant-speed loops. Use a strong ease-out such as cubic-bezier(0.23, 1, 0.32, 1), not default curves (Kowalski-derived standards, web.dev). Give each element class its own spring or curve so the reel has a texture of timings, not one uniform feel.
10. **Show real-feeling product UI at real density, then go in close.** Captured or faithfully rebuilt screens are winning: ADVIDS saw screen-first SaaS videos rise from 37% to 63% of its 2026 sample while drawn motion graphics fell from 68% to 48%. Believable names, subject lines and domains, a cursor with weight, zooms that land on the evidence cluster during the action, not after it.
11. **Avoid the inherited SaaS look.** Dark slate background plus blurred purple-blue gradient blob plus glowing glass cards is now read as "every SaaS" and as machine-made (Rectangle "Linear effect", Brainy, Kosta Canatselis). Pick a distinct base (warm off-white paper, or off-black with one hard accent), semantic colour only (red = spam, green = inbox), fine grain.
12. **Cut on rhythm, vary the rhythm.** New visual information every 1 to 2.5 s in the first 6 s (TikTok: 2 s of exposure captures 50% of recall lift), then allow 2 to 4 s holds on proof. Never give every scene the same length.
13. **The last 3 s are live product, not a logo slab.** End on the product doing the thing (warm-up switched on, email landing in the main inbox) with a spoken, specific CTA that says what happens after the tap, plus a small persistent wordmark. Make the last frame loop back into the first. Polished end slates break native momentum on TikTok (Sovran).
14. **Offer = the next concrete step, stated plainly.** No numbers allowed, so the offer is a mechanism or a risk reversal: "Free domain health check", "We set up your sending domains for you", "Warm-up starts the day you connect". Ramp's Meta ads show how hard offer-first creative works in B2B (incentive for a demo, "Keep the AirPods either way").
15. **Build to variant, test hooks against a fixed body.** Only about 5 to 8% of creatives become winners (Webtonic, Motion data), so ship 3 to 5 hooks per body and judge them by thumbstop (3 s views / impressions), hold rate and click-through, not taste (Evan Lee, Motion bootcamp; Directive).

---

## 1. What makes a short-form motion ad convert for B2B SaaS

### 1.1 What the platforms actually say

| Platform | Guidance relevant to us | Source |
|---|---|---|
| Meta Reels | 9:16, sound on, key elements in safe zone, hook at the start of the safe zone, CTA at the end. Over 75% of Reels views are sound-on. Ads following the "creative essentials" got 2x higher delivery to Reels. Ad sets with a 9:16 sound-on asset: 4.8% lower CPA, 5.1% higher CTR. | Meta developer blog, Booyah summary |
| Meta safe zone | Keep top 14% (269 px), bottom 35% (672 px), sides 6% (65 px) clear at 1080x1920. Usable text box is roughly x 65 to 1015, y 269 to 1248. | Meta docs via Rocketship |
| TikTok | Hook in the first 6 s, state the proposition in the first 3 s. TikTok's own research puts most recall impact in the first 6 s and 50% of recall lift after 2 s of exposure. Ads with 4 to 5 "event triggers" (audio, scene change, text overlay, movement, brand cue) beat memorability benchmarks 59% of the time. Text overlays raise view time and recall. Sound on is the default. | TikTok creative best practices, Creative Codes |
| TikTok CTA | The in-app CTA button staggers in: text first, background colour later, to stay native. It sits in the bottom band, so do not put your own CTA there. | TikTok Ads Manager CTA docs |
| YouTube Shorts | ABCD: Attention, Branding (early and often, sound-on platform), Connection, Direction. Sound (music or VO) cited as lifting conversions by over 20%. | Google ABCD docs, Shorts guide |
| LinkedIn | About 80% of members watch video ads muted. Bulleted captions raised dwell time about 30% across 13,000 B2B ads. Hook rates average 19% vs Meta 28% and TikTok 33%. | ADVIDS silent-first, Webtonic / Benly |

Practical consequence: one master reel per idea, with a muted-readable type track and a rich sound track, then platform cutdowns (Meta and TikTok fast and native, LinkedIn can take a slower first second).

### 1.2 Hooks that work in the first 1 to 2 seconds

A hook has three jobs (Evan Lee, Motion): trigger an emotional reaction in the customer's own language, target and disqualify (signal who it is for), and connect naturally into the sales story. A scroll-stopping visual that does not lead into the pitch is "hook slop". Anchor one messaging hook and test it across several visual hooks (Ridge's "Your wallet sucks" was shown many ways).

The three verbal hook families that dominated a 14-ad Meta sample (AdMakeAI): name the viewer, name the pain or outcome, make a claim the viewer can check. Directive's B2B rule: name a real problem the viewer had this week; generic hooks sound like every other B2B ad. Example of the tone that works on LinkedIn: "Your CPL looks great. Your pipeline doesn't." (Factors.ai).

**Visual hook types that translate to pure motion graphics** (adapted from Primer's visual hooks, Motion format library, Ramp and Superhuman ad libraries):

| Visual hook | What frame 1 shows | Example line (no numbers) |
|---|---|---|
| Spam folder reveal | A generic mail client, the sidebar "Spam" row highlighted, the viewer's polished email inside it, subtle red tint | "You wrote a great email. Nobody saw it." |
| Bounce / block notice | A plain-text delivery failure notice, the key phrase underlined in real time | "This is what a burned domain looks like." |
| Search bar typing | A search field typing a real query with key sounds | "why are my cold emails going to spam" (typed, no VO for the first second) |
| Text message thread | Founder to cofounder: "any replies?" / "...no" / typing dots that stop | "Silence isn't a copy problem." |
| Notes app list | A plain notes screen titled "things that quietly kill cold email" | "Number one is the domain you send from." |
| Split screen | Same email sent twice: left lands in Spam, right lands in Primary | "Same email. Different domain." |
| Call-out text | Huge type, one line, cursor blinking after it | "Sending cold email from your main domain?" |
| Comment reply | A social comment bubble: "cold email is dead" | "Cold email isn't dead. Your domain is." |
| Domain strike | The viewer's company domain in giant type gets a red strike-through | "Stop risking this." |
| Pattern break sound | Black frame, a notification sound that starts and is cut off | "That's the reply you never got." |

Rules for the first 2 s, synthesised from TikTok, Motion the Agency and Directive:
- Start mid-action, never on a logo or intro card ("First 2 seconds must show someone stuck doing the tedious manual version of the task. No logo, no intro card." Motion the Agency).
- Text on screen by frame 6 to 10 (0.2 to 0.33 s). The line must be readable in under 1 s: 3 to 6 words.
- One visual question: the viewer should want to know "why is it in spam?" or "what happened to the domain?".
- Resolve the tension between conflicting guidance this way: Motion says show the product in the first seconds; SaaS Hero says delay dashboard UI to 8 to 12 s for cold audiences. For us, show a recognisable UI that is not ours (an inbox, a bounce notice) in 0 to 2 s, and reveal our own dashboard around 6 to 10 s.
- Write 3 to 5 hook variants per body (TikTok, Directive). Swapping only the first 3 s against a fixed body is the cheapest test (Lunio).

### 1.3 Script structures with beat timings

Voice pace: the 14-ad Meta sample ran a median 3.1 caption words per second (about 93 words per 30 s); recommended 90 to 110 words for 30 s and 40 to 60 for 15 s (AdMakeAI). For a premium feel aim lower, 2.4 to 2.8 words per second with one deliberate pause, so about 70 to 80 words for 30 s and 50 to 55 for 20 s. A common 30 s clock: hook 0 to 3, problem 3 to 10, solution 10 to 20, proof 20 to 25, CTA 25 to 30 (MHI Growth Engine); the real-ad data shifts more time into proof.

Timings below are for a 30 s master; scale proportionally for 20 s and 40 s.

**A. PAS with a visual proof spine (default for cold audiences)**
- 0.0 to 2.0 Hook: situation picture plus 3 to 6 word line.
- 2.0 to 6.0 Agitate: the consequence they already fear (main domain flagged, the whole team's email at risk). One image, one line.
- 6.0 to 9.0 Mechanism reveal: the one idea ("cold email never touches your real domain"). First appearance of our UI.
- 9.0 to 24.0 Proof as demo: one continuous object journey, 3 to 4 steps, each step 3 to 4 s.
- 24.0 to 27.0 Objection or offer line.
- 27.0 to 30.0 Live CTA end state.

**B. Before / After / Bridge (split screen)**
- 0 to 3 Split screen, same email, two outcomes. Left side desaturated, right side in brand colour.
- 3 to 10 "Before" side plays out: spam, silence, a warning.
- 10 to 20 Bridge: the single change, shown on the right side only (new sending domain set up, warm-up running).
- 20 to 27 "After" side resolves: lands in Primary, a reply arrives.
- 27 to 30 CTA.
Split screen and before/after are in Motion's top hit-rate format group (roughly 5 to 10% of creatives become winners) and read without sound.

**C. Us vs the old way (no named competitor)**
- Category enemy, not a brand: "sending from your company domain", "one inbox doing everything", "blasting on day one". Apple "Get a Mac", Liquid Death and Dollar Shave Club all used an implied rival and one honest edge (Hookd). Apollo runs a version of this on LinkedIn ("1995 sales tactics don't close 2026 deals"); Soro made the expensive status quo the competitor.
- 0 to 3 Two labelled columns or two characters. 3 to 24 three alternating contrast pairs of about 7 s each (old way left, new way right). 24 to 30 CTA. One problem, one contrast, one payoff per pair.

**D. Demo in one take ("watch this")**
- No VO for the first 1.5 s: just a cursor moving with sound. Then VO narrates over an unbroken product sequence: add domain, DNS records fill and turn green, mailbox appears, warm-up toggles on, schedule shows a gentle ramp shape, first send lands in Primary.
- Monday.com's AI chat ad works this way: a request, then a result, no feature tour (Hookd). LangChain and Figma Config cuts let the interface carry the story with music only (ADVIDS, Superside).
- Rule: one camera move per action, hold each result for at least 1.2 s after it becomes legible.

**E. Founder voice / letter**
- Plain backgrounds, typed text or a notes screen, the founder reading in their own voice. Mercury had its founder narrate a funding video instead of hiring a voice actor; The Browser Company built a whole channel on team voices and an unpolished tone (Tella). Ramp's "A note from Ramp:" notes-app ad is the paid-social version.
- 0 to 3 "A note to anyone who sends cold email:" 3 to 22 four short honest sentences (what went wrong for them, what they built). 22 to 30 product end state plus CTA in the founder's voice.

**F. Objection flip**
- Hook is the objection in the viewer's words: "Won't new domains look sketchy?" / "Isn't warm-up just fake email?" / "Can't I just send less?"
- 0 to 3 objection on screen. 3 to 12 "Fair. Here's what actually happens." 12 to 26 proof that answers it visually. 26 to 30 CTA. FreshBooks pairs price and setup objections in one ad (Hookd); for us pair "risk" and "effort" ("we set it all up for you").

**G. Myth-bust**
- "Cold email doesn't land in spam because of your copy." Crossed-out myth in giant type, then the real cause shown. 0 to 3 myth, 3 to 8 "partly true", 8 to 25 reveal and proof, 25 to 30 CTA.

**H. Listicle (signs / mistakes)**
- "Signs your domain is burning:" each sign is a 4 to 5 s vignette with one UI artefact (replies dry up, bounce notices, the main domain's own team emails getting flagged). Listicle is in Motion's top hit-rate group and is a middle-of-funnel format. Avoid counting the list out loud if "no numbers" is read strictly; use "First." / "Then." / "And the one nobody checks."

**I. POV micro-story**
- "POV: you just launched outbound." A tiny 3-act story told entirely through screens: setup excitement, silence, discovery of the cause, fix, reply. HighLevel's testimonial opens on a contradiction (successful but still stuck), which is a strong template for agencies: "Clients are happy. Their inboxes aren't."

### 1.4 Proof without numbers

What persuades B2B buyers most is customer outcomes (cited by 42.7% of marketing leaders in Vidico's survey via Webtonic); buyers still fact-check claims and want demos (TrustRadius via Webtonic). Live workflow visuals (cursor, fields filling, charts updating) lift trial starts versus static screenshots (SaaS Hero). Proof must match the size of the claim: a single staged sequence can prove a state exists, not a company-wide outcome (Open Design).

Visual proof library for Mail Infra (all number-free):
- **Placement before/after**: the same message shown in Spam, then in the main inbox, with the folder label doing the talking.
- **Authentication checklist going green**: SPF, DKIM, DMARC rows ticking from grey to green check, each with a soft click. Labels, no scores.
- **Domain health indicator**: a status pill moving from "At risk" to "Healthy", or a gauge whose needle moves without any scale numbers.
- **Warm-up curve shape**: a line chart with no axis values, rising gently versus a spiky "day one blast" line in red.
- **Separation diagram as UI**: the company's real domain in a protected card, sending domains orbiting in their own lane. Hover state shows "never used for cold email".
- **Reply arriving**: a notification slides in with a believable reply ("Sure, Thursday works") and a calendar invite.
- **Testimonial-style lines as UI**: quotes delivered as a reply email, a chat message or a review card ("Finally landing in Primary again."), always attributed to a role ("Agency owner"), never fabricated as a named real person.
- **Recognisable situations**: a delivery failure notice, a "this message looks suspicious" banner, a team member asking "why are my normal emails going to spam?". Use generic mail UI, not a branded clone of a real client.
- **Specificity as proof**: real-looking DNS records, real-looking sending domain variants of a fictional brand (acme.co, tryacme.com, getacme.io), timestamps without dates. Specific beats glossy.

Placement: put a first proof flash inside the first 6 s (the split-screen or the green checks), then the main proof chain in the middle half. Embed proof throughout rather than saving it for the end.

### 1.5 The last 3 seconds (replacing the static end card)

What the sources say:
- Teams test the first 3 s obsessively and ignore the last 3 s; treat the ending as its own testable variable (Sovran).
- Say what happens after the tap. "Learn more" and "Get started" are weak; specific action plus benefit wins. Keep VO CTA and on-screen CTA identical. On TikTok, write the close as someone would say it out loud; a glossy end slate breaks the native feel. On Meta, multi-line text over product footage beats a static brand slab (Sovran).
- Match the CTA to funnel stage: cold = soft ("see how it works"), warm = "start free" / "book a setup call" (Motion the Agency, SaaS Hero).
- Closing lines need the longest hold in the reel (ADVIDS).

Recommended end pattern (3.0 to 4.0 s):
1. 0.0 s: the product reaches its end state (warm-up switch flips on, or the email lands in the main inbox with a soft chime). This is the payoff frame.
2. 0.3 s: CTA line enters in the upper-middle safe zone, 2 lines max: benefit on line 1, action on line 2 ("Protect your main domain. / Set up sending domains today.").
3. 0.6 s: a small wordmark lockup sits in a fixed corner position that it has occupied since the first appearance of the product (brand early and often, ABCD), not a full-screen logo.
4. 1.0 to 3.0 s: hold. Only micro-motion: cursor hovering the button, a subtle pulse on the button, grain moving.
5. Final frames: the composition resolves into the hook's first frame (same object, same position) so autoplay loops seamlessly. This is a practitioner technique, not a sourced stat.
- Keep the bottom 35% clean: the platform's own CTA button and caption live there.
- Build 3 to 5 ending families (benefit-led, objection-led, proof-led, offer-led, founder-led) and rotate them; never reuse one identical end card across the series.

### 1.6 Captions and on-screen text rules

- Two text layers with different jobs: a **statement layer** (key words, 110 to 160 px, 1 to 4 words) and a **caption layer** (VO-synced, 44 to 56 px, 1 line, sentence case). Rocketship's minimums are hook 60 to 72 px bold, supporting 40 to 48 px semibold, subtitles 32 to 36 px; premium reels go above these.
- Under 10 words per card, never more than 2 lines (Rocketship). One idea per line, most important word largest (ADVIDS).
- Reading speed is about 4 words per second for silent reading; Apple's "Don't Blink" flashes one- and two-syllable words at 5 to 7 frames each, which only works because the words are tiny and the rhythm is the point (Motionographer). Default hold: 0.3 s per word plus 0.5 s, minimum 1.2 s for any line that must be read.
- Plain entrances (cut, fade, quick rise) read faster than letter-by-letter animation (Rocketship). Elaborate kinetic effects slow comprehension in conversion ads.
- Contrast at least 4.5:1, or 3:1 for very large text (WCAG via Rocketship, SaaS Hero). On busy UI backgrounds use a solid panel, not a drop shadow.
- Do not rely on platform auto-captions: they lag, sit low in the unsafe band and only transcribe a VO that should not be carrying the story alone (ADVIDS).
- Either sync text exactly to narration or give text and narration separate moments; never show a different sentence than the one being spoken (Open Design).

### 1.7 Sound-on vs sound-off design

- Mute test the animatic first: a new viewer must be able to say who it is for, what problem it solves and what to do next (ADVIDS).
- Then design the sound layer as its own craft: VO, a music bed on a clear tempo (cut points on the beat grid), and UI foley for every on-screen event (click, key taps, send whoosh, inbox chime, a low thud for a bounce). Raycast's kinetic product film paired a distinct audio cue with each shortcut action (Contra case study). Synchronised UI sound makes an interface feel faster and more tactile; keep the sound family consistent with the visual style (Noble Desktop, Microsoft Design).
- Duck music under VO, and use one moment of silence before the reveal. Apple's "Don't Blink" lands its product shot on a sudden stop and a single chime (Motionographer).
- Voice: listeners cannot reliably tell synthetic from human (near chance in Studio Resonate and WPP tests), yet trust drops when they suspect synthetic, and the "TTS plateau" cadence is the giveaway. Use a human or founder read, or direct every line: emphasise one word per sentence, shorten sentences, add breaths, slow down for the mechanism line, speed up in the agitation.

---

## 2. What makes motion graphics look premium vs cheap or machine-made

### 2.1 The tells of "AI slop" and template motion (audit checklist)

From Opus Clip's slop tells, Kosta Canatselis's UI defaults, Brainy's "why every SaaS looks the same", Rectangle's "Linear effect", the raxxo dark-mode piece, and motion-craft sources:

1. **Uniform easing**: every element uses the same curve or spring, so nothing has weight or intent.
2. **Everything moves at once**, or every element uses the same 20 px fade-up stagger. No lead action, no secondary action.
3. **Perfectly smooth, linear camera drift** on every shot (Opus tell: motion too stable and linear).
4. **The inherited SaaS look**: dark slate surface, blurred coral-violet-cyan gradient blob, glowing card borders, glassmorphism on everything, purple-to-blue gradients, monospace accent word in a sans headline.
5. **Symmetric centred layouts in every scene**, same padding, same radius, same card height everywhere.
6. **Generic icons**: icon-in-rounded-square tiles, emoji-like glyphs, sparkle icons for "AI".
7. **Fake or empty UI**: placeholder names, identical rows, "example.com", demo always has perfect data, no states.
8. **Flat uncanny lighting**: every shot lit the same, no shadow direction, over-saturated synthetic colour.
9. **Typography with no opinion**: one generic sans, medium weights, small sizes, default tracking.
10. **Generic copy**: "Scale without limits", "Your all-in-one platform", "Supercharge your outreach". Test: could a real founder say it out loud?
11. **Same transition on every cut** (crossfade or whip), and every scene the same length.
12. **TTS plateau voice** plus a music bed that ignores the edit, with no foley.
13. **Banding** in gradients from 8-bit output.
14. **Identical static end card** on every reel.
15. **Hook slop**: a scroll-stopping visual unrelated to the pitch.

### 2.2 Typography rules

- **Two faces maximum**: one display face with character for statements, one clean UI face inside product screens. Make the font decision before the colour decision (critiques of the Linear look).
- **Sizes at 1080x1920**: statement 110 to 160 px (1 to 4 words), secondary statement 64 to 80 px, caption 44 to 56 px, UI labels inside zoomed product shots must be at least 36 px after the zoom is applied. Check every frame at 360 px wide.
- **Weights**: two per frame. On dark backgrounds do not rely on weights under 600 for hierarchy; use size and accent colour instead (raxxo).
- **Tracking**: display type tighter, about -0.02 em to -0.05 em (Tailwind's tighter preset is -0.05 em; brand guides cite 90% tracking for large headlines). Captions at 0. Do not combine negative tracking with line-height above 1.2.
- **Line-height**: display 0.95 to 1.05, captions 1.2 to 1.3.
- **Words per screen**: 3 to 6 for statements, under 10 for any card, 2 lines max.
- **Layout**: left-aligned or deliberately off-centre statements on a grid; reserve centred type for the single climactic word.
- **One emphasis colour word per line**, never gradient-filled text (animated gradients inside letters cut contrast, Open Design).
- **Motion of type**: let the meaning drive the animation ("re-engineered" assembles itself in "Don't Blink"); one type event at a time; inspect the settled frame as carefully as the entrance; no one-frame flashes at the start or end.

### 2.3 Colour, texture, light and depth

- **Palette**: one base, one ink, one brand accent, one semantic pair (spam red, inbox green). Accent covers under 10% of any frame. One high-contrast accent per frame (raxxo).
- **Pick a base that is not the default**: warm paper off-white or cream with near-black ink, or off-black (#1f1f21 range, raised #2a2a2d, inset #161618) with off-white #F5F5F7 text. Avoid pure #000 and #FFF (halation). Light looks are now the majority in SaaS UI videos (55% of ADVIDS's mid-2026 sample), so a confident light base is not a risk.
- **Grain**: a fine animated grain layer over the whole frame, overlay blend, roughly 15 to 20% opacity, also acts as dithering against gradient banding in 8-bit H.264 output (Adobe, PremiumBeat, ProVideo Coalition).
- **Light**: one consistent key-light direction per reel; UI cards get a soft, directional shadow (offset down and slightly away from the light), not a uniform glow. A gentle vignette focuses the eye.
- **Depth**: 2 to 3 layers max (background plane, UI plane, foreground type or cursor). Defocus the background plane when a foreground element is the subject (rack-focus by blur). Glass blur only where it means "overlay", and at small radii (about 5 px, not 20 to 40 px).
- **Texture with meaning**: Mercury's Scholar film used risograph and oil-paint textures to feel "human-touched"; Clay employs a claymation artist. A tactile signature (paper, print grain, envelope stock) suits an email product and breaks the default-SaaS look.

### 2.4 Camera language

- Treat UI as a physical plane in a virtual camera: slow push-in of about 1.00 to 1.08 scale over 2 to 3 s for emphasis, a 10 to 20 degree tilt only for establishing shots, then flatten for reading. The 2026 trend is flat, screen-scale product shots for legibility (ADVIDS: 3D use fell from 23% to 13%), so tilt is a seasoning, not the meal.
- Zoom to the evidence cluster (button plus resulting state), not the cursor; zoom during the action, not a beat late; give the result its own stable hold; avoid fast flights across the UI, use an intermediate context frame (Open Design, Tight Studio, Trainn).
- One camera move at a time, then a hold. Camera moves get ease-in-out with long tails; they never start and stop abruptly.
- Motion blur at a 180 degree shutter equivalent on fast transforms (After Effects default; the quality "often lacking in computer-generated animation"). In Remotion, approximate with a few sub-frame samples or a directional blur scaled by velocity on fast moves only.
- One break of the plane per reel: a single move into depth interrupts flatness and re-engages (Motionographer on "Don't Blink").

### 2.5 Pacing

- First 6 s: a new piece of visual information every 1 to 2.5 s (practitioner guidance of 1 to 3 s per cut; TikTok's 2 s recall threshold).
- Middle: proof holds of 2 to 4 s; result states hold at least 1.2 s after they become legible.
- Vary the rhythm: short, short, long. Never equal scene lengths. Use one "breath" (silence or stillness) before the reveal and a longer settle at the end.
- Long-form SaaS explainers run about 8.4 to 8.6 scene changes per minute (ADVIDS); short-form ads need several times that in the opening, which is why explainer pacing reads as slow and corporate on Reels.

### 2.6 Easing and timing system (implementable in Remotion)

- Entrances and exits: strong ease-out, e.g. cubic-bezier(0.23, 1, 0.32, 1). On-screen moves: ease-in-out. Never ease-in for entrances. Linear only for constant loops (grain, ticker).
- Durations at 30 fps: UI micro-feedback (button press) 3 to 5 frames (100 to 160 ms); small elements entering 8 to 12 frames; cards and panels 12 to 18 frames; camera moves 45 to 90 frames; full-frame transitions 8 to 14 frames.
- Springs: Remotion's default damping 10 is bouncy; damping around 200 gives smooth no-overshoot motion. Use at most two presets: "settle" (no overshoot) for type and panels, "snap" (slight overshoot) for the cursor click and toggles.
- Stagger: offsets of 2 to 4 frames between siblings; a small offset relative to duration reads as one unified gesture, a larger one as a deliberate sequence (Figma). Lead action first, secondary actions follow and never overshadow it.
- Follow-through: when a card lands, the shadow settles 2 frames later; when a toggle flips, the label colour follows 2 to 3 frames later.

### 2.7 Transitions

- Default to hard cuts on the beat. They are the most premium transition there is.
- Match cuts that preserve the same object (the email card becomes the inbox row, the domain name becomes the DNS record field). Do not use morphs that imply automation the product does not have (Open Design).
- One signature transition per reel, used once, at the mechanism reveal. Apple's keynote films hide cuts inside motivated moves (passing through the camera module), which is the standard to aim at.

### 2.8 How to show UI

- Rebuild the real product UI in React at true density (Lago builds launch films in Remotion only from real Figma screens and design tokens, so the pipeline cannot invent UI). Real colours, type and icons from the design system.
- Populate with believable data: plausible first names, real-looking subject lines ("quick question about onboarding"), plausible domains for a fictional brand, relative timestamps. Show empty, loading and error states where they tell the story.
- Cursor: macOS-style pointer, eased acceleration and deceleration, slight lean in direction of travel, subtle trail, purposeful arrival, no jitter. Click = 3 to 5 frame press plus sound (Tight Studio).
- Typing: human cadence with variable gaps and occasional pauses, with key sounds.
- Crop aggressively: annotated or zoomed UI should fill at least 60% of the frame (SaaS Hero); 3 to 5 callouts max.
- Raycast's teaser shows cropped, lit fragments of the real interface instead of the full UI (Moonb); Superhuman's video ads move from a still frame into screen footage and zoom on a single sample email (Motion library). Both are worth copying.

### 2.9 Use of 3D

- Use 3D for a single object with meaning (an envelope, a domain "shield", a stack of mailboxes) or for a tilted establishing shot of the UI. Skip glossy 3D icons and floating abstract shapes.
- Exploded or layered views (Meta Quest 3) explain structure well: our "separate domains" idea is a natural exploded view: main domain at the core, sending domains separated into their own layer.

### 2.10 What the reference brands and competitors actually do

- **Apple**: restraint, rhythm and timing over novel technique; type paced at the speed of perception; motion that mirrors meaning; a single depth break; silence and a chime for the punchline.
- **Linear**: one job per video; the interface fills the frame; a presenter bubble in the corner for demos; Asks launch follows one request object across tools.
- **Raycast**: dark, cropped, lit UI fragments; sound per action; speed as the message.
- **Figma**: flat bright motion, shows the easing curve itself; Config cuts with no VO and brisk sequencing.
- **The Browser Company / Arc**: human, team-led, playful voice; launch posts from the founder; storytelling over tutorials.
- **Mercury**: warm, tactile, art-directed (risograph, oil paint, still life), refined type, structured grids; founder narration for big moments.
- **Ramp**: high creative volume (job posts ask for new ad creatives weekly); formats include Headline, Offer-First Banner, Screen Recording, Skit, Text Message, Notes App; offer-first incentives; humour; slow readable pacing on video.
- **Clay**: over-invests in brand; claymation artist on staff; a creative metaphor ("Every artist has their medium, go-to-market has Clay").
- **Superhuman**: about a third of its Meta ads are Headline format, then Screen Recording and UI Mockup; benefit hooks ("Get to Inbox Zero without moving your mouse"); text synced to audio; phrase builds word by word; zooms on a single email.
- **Apollo**: heavy LinkedIn and Meta volume, in-house motion team; leans on stat-heavy hooks ("4M+ teams") which we cannot use; its strongest line is an old-way-vs-new-way contrast.
- **lemlist**: founder-led LinkedIn content that is generous rather than promotional, team amplification, a video docuseries, short-form video cited as working.
- **Instantly, Smartlead**: their ad-library creatives could not be retrieved through automated fetches during this research. Do a manual pass in the Meta Ad Library and TikTok Creative Center before scripting the next batch, and note which formats they repeat so ours look different.

---

## 3. Reference list (36 examples, one thing to steal from each)

Where a direct video URL was not verifiable, the URL points to the best page describing it.

1. **Linear, Introducing Linear Initiatives** https://www.youtube.com/watch?v=FlDVDvzCmn0 : let the UI fill the frame; the human is a small bubble.
2. **Linear Asks** https://linear.app/features/asks (analysis: https://open-design.ai/blog/product-launch-video-storytelling/) : follow one object (a request) across every scene.
3. **Raycast, New Raycast. Coming 2026** https://www.youtube.com/watch?v=Mi173xGb0ZA : cropped, lit fragments of real UI instead of full screenshots.
4. **Raycast kinetic product motion (freelance)** https://contra.com/p/llNMeeMX-kinetic-product-motion-for-raycast-making-a-ui-feel-alive : a unique sound for every UI action, plus a deliberate colour grade.
5. **Figma, Introducing Figma Motion** https://www.youtube.com/watch?v=l3HuAYXyOTo : flat, bright, confident motion; show the mechanism next to the result.
6. **Figma Config 2025 launches** (via https://www.superside.com/blog/saas-video-examples) : no VO, brisk screen sequencing, music carries energy.
7. **Warp 2.0** https://www.youtube.com/watch?v=k9BRhSbVSpI : founder-led delivery with clear topic chapters.
8. **Google Pixel 9 Pro teaser** https://www.youtube.com/watch?v=OMVpP-Zam1A : a typed prompt on a dark screen is the hook and the demo; one CTA.
9. **Oura Ring 4** https://www.youtube.com/watch?v=lCE7dmBojyg : feeling-first hero with no specs; technical proof lives in a separate cut.
10. **Dyson WashG1** https://www.youtube.com/watch?v=87w1whnDl7w : colour-coded explanation that reads with sound off.
11. **Meta Quest 3** https://www.youtube.com/watch?v=5AKl_cEB26c : exploded view to explain structure (use for "separate domains").
12. **Duolingo Chess** https://www.youtube.com/watch?v=PqRKKVWWh0o : each scene is a self-contained joke that cuts down cleanly for social.
13. **Samsung Galaxy Z Fold7** https://www.youtube.com/watch?v=2HhrudHXaDs : a long film designed as chapters that become standalone cutdowns.
14. **Apple, "Don't Blink"** https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/ : type at the speed of perception, time as a character, a single break into depth.
15. **Apple keynote film transitions** https://9to5mac.com/2023/06/21/apple-keynote-videos-transitions-and-editing/ : cuts hidden inside motivated moves.
16. **Superhuman Meta ads** https://runneth.com/library/superhuman-mail : text built word by word in sync with audio; still frame into screen recording; zoom on one email.
17. **Ramp Meta ads** https://runneth.com/library/ramp : Notes App and text-message formats, offer-first incentives, "Keep the AirPods either way" risk reversal.
18. **Ramp x Saquon Barkley, "Expenses Should Do Themselves"** https://ramp.com/blog/welcoming-the-nfls-saquon-barkley-to-the-ramp-roster : a 15 s spot built on one dry, funny idea; made in under a week.
19. **Mercury, "Banking Should Do More" (Scholar)** https://helloscholar.com/project/mercury-banking-should-do-more : hand-made textures make a fintech feel human.
20. **Mercury, "More than Banking" (Instrument)** https://www.instrument.com/work/mercury : structured grids plus warm still life plus refined type.
21. **Clay brand** https://startups.hubspot.com/magazine/issue04/clays-creative-rebellion?app=wp : one ownable creative metaphor and a crafted medium nobody else uses.
22. **The Browser Company / Arc** https://www.tella.com/blog/the-browser-company-video : the team's real voice and humour beat polished promos.
23. **Arc Search launch** https://techcrunch.com/2024/01/28/arcs-new-iphone-browser-wants-to-be-your-search-companion : one verb-led feature ("Browse for me") demoed with one concrete query.
24. **monday.com AI assistant ad** https://www.gethookd.ai/learn/5-successful-b2b-video-ads-examples-to-inspire-you-in-2026/ : chat format, request then result, no VO.
25. **HighLevel testimonial** (same Hookd page) : open on a contradiction between outward success and private pain.
26. **Soro comparison** (same Hookd page) : the competitor is the expensive old method, not a brand.
27. **Apple "Get a Mac"** https://www.gethookd.ai/learn/4-best-us-vs-them-ads-examples-to-copy-in-2026/ : us-vs-them through personality; one problem, one contrast, one payoff.
28. **Apollo LinkedIn video ads** https://www.understoryagency.com/b2b-ad-libraries/apollo-io : the old-way contrast line outperformed its own stat-led brand lines on the tracker's scores.
29. **Lago launch films** https://getlago.com/blog/we-killed-our-motion-design-job : Remotion pipeline that only uses real screens and design tokens; storyboard and animatic gates before render.
30. **LangChain LangSmith Engine** https://advids.co/blog/ui-animation-motion-design-trends : flat UI on a pale ground, music only, first screen by 0:07.
31. **Rho Gmail Connector** (same ADVIDS page) : 40 s, music only, dashboard on screen by 0:10.
32. **Plaid mortgage video** (same ADVIDS page) : one line of moving text on a pale ground, burned-in caption.
33. **Notion Mail launch** https://www.notion.com/blog/introducing-notion-mail : premium, calm framing of the email category; "build the inbox you want".
34. **Stripe Sessions 2025 product keynote** https://stripe.com/sessions/2025 : chaptered segments designed to be cut into short clips.
35. **Primer visual hooks** https://goprimer.com/blog/10-visual-hooks/ : typing effect, search bar and chat-thread hooks translate directly to motion graphics.
36. **Research libraries**: Meta Ad Library https://www.facebook.com/ads/library/ (search Instantly, Smartlead, lemlist, Apollo) and TikTok Creative Center Top Ads https://ads.tiktok.com/business/creativecenter/inspiration/topads/ : check what competitors repeat, then do the opposite visually.

---

## 4. Applying this to the Mail Infra series (concrete next steps)

1. Replace the single script formula with the 9 skeletons in section 1.3; assign each of the next reels a skeleton, a hook type from 1.2 and an ending family from 1.5, with no repeats back to back.
2. Write each script as one promise sentence plus one tracked object before writing VO.
3. Re-record VO with a directed human or founder read; if synthetic, direct per line (emphasis word, pace, breath, pause before the reveal).
4. Rebuild the visual system: non-default base colour, one display face at 110 to 160 px, semantic red/green, grain at about 15 to 20% overlay, one light direction, two depth layers.
5. Build a shared Remotion motion kit: two spring presets, three easing curves, a cursor component with eased travel and click press, a typing component with human cadence, a zoom-to-cluster camera, a match-cut helper, a grain layer and a UI foley set.
6. Build a proof component library from 1.4 (placement before/after, auth checklist, health pill, curve without axes, reply notification, testimonial-as-reply).
7. Replace the identical end card with the live end-state pattern in 1.5 and 3 to 5 ending families.
8. QA every reel with the 15-point slop audit in 2.1, a mute test, and a phone-size check at 360 px wide.
9. For each body, cut 3 to 5 hook variants for testing.

---

## Sources

Platform guidance
- Meta for Developers, "Unlock the power of Reel ads": https://developers.facebook.com/blog/post/2024/11/07/unlock-the-power-of-reel-ads/
- Meta Marketing API, Reels ads (safe zone): https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads
- Booyah, creative designed for Reels: https://www.booyah.com/blog/why-you-should-use-creative-designed-specifically-for-reels/
- Adobe, Reels best practices: https://blog.adobe.com/en/publish/2024/11/04/unlock-potential-reels-best-practices-for-creative-success-using-adobe-creative-cloud
- TikTok, Creative best practices for performance ads: https://ads.tiktok.com/help/article/creative-best-practices
- TikTok, Creative Codes: https://ads.tiktok.com/business/en-US/creative-codes and https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf
- TikTok, top-performing ads blog: https://ads.tiktok.com/business/en-US/blog/creative-best-practices-top-performing-ads
- TikTok, CTA buttons: https://ads.tiktok.com/help/article/dynamic-recommended-cta-tiktok-ads-manager
- Google, ABCDs of effective video ads: https://support.google.com/google-ads/answer/14783551
- Google, guide to YouTube Shorts ads: https://support.google.com/google-ads/answer/16041697
- eMarketer, YouTube Shorts ads best practices: https://www.emarketer.com/content/best-practices-youtube-shorts-ads-according-youtube

Performance creative and B2B ad strategy
- Motion the Agency, SaaS video ads that convert: https://www.motiontheagency.com/blog/saas-video-ads-in-what-actually-converts-now
- Webtonic, B2B SaaS ad creative statistics: https://www.webtonic.io/blog/b2b-saas-and-tech-ad-creative-statistics
- Factors.ai, LinkedIn video ads: https://www.factors.ai/blog/linkedin-video-ads-best-practices
- Directive Consulting (via search summary): https://directiveconsulting.com/uk/?p=49734
- SaaS Hero, B2B SaaS ad formats: https://www.saashero.net/content/best-b2b-saas-ad-formats/
- Zeely, B2B video ads 2026: https://zeely.ai/blog/b2b-video-ads-that-actually-teach-us-something-in-2026/
- Hookd, 5 B2B video ads 2026: https://www.gethookd.ai/learn/5-successful-b2b-video-ads-examples-to-inspire-you-in-2026/
- Hookd, us vs them ads: https://www.gethookd.ai/learn/4-best-us-vs-them-ads-examples-to-copy-in-2026/
- AdMakeAI, video ad script examples (14-ad analysis): https://admakeai.com/blog/video-ad-script-examples
- MHI Growth Engine, ad scripts: https://mhigrowthengine.com/blog/how-to-write-dtc-ad-scripts/
- Motion (Runneth) library, 3 jobs of a hook: https://runneth.com/library/talk/creative-strategy-explained-the-3-jobs-of-a-hook-bootcamp-week-1-evan-lee-motion/
- Motion (Runneth) library, visual ad formats: https://runneth.com/library/formats/
- Motion (Runneth) library, Ramp: https://runneth.com/library/ramp
- Motion (Runneth) library, Superhuman Mail: https://runneth.com/library/superhuman-mail
- Primer, visual hooks: https://goprimer.com/blog/10-visual-hooks/
- Sovran, direct response video ad endings: https://sovran.ai/blog/direct-response-video-ad-endings
- Practical Ecommerce, Barry Hott on ugly ads: https://www.practicalecommerce.com/ugly-ads-perform-best-marketer-says
- Understory, Apollo B2B ad library: https://www.understoryagency.com/b2b-ad-libraries/apollo-io
- AdManage, Apollo and Superhuman ad libraries: https://admanage.ai/ad-library/apollo-io and https://admanage.ai/ad-library/superhuman
- ADVIDS, silent-first B2B video ads: https://advids.co/blog/silent-first-video-ads-b2b-feeds
- Digiday, Facebook captions test: https://digiday.com/media/facebook-will-soon-automatically-add-captioning-video-ads

Text, type and readability
- Rocketship HQ, on-screen text in vertical ads: https://www.rocketshiphq.com/?p=7214
- Open Design, kinetic typography readability: https://open-design.ai/blog/kinetic-typography-readability/
- Motionographer, "Don't Blink": https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/
- Fonts.com, spacing display type: https://www.fonts.com/content/learning/fontology/level-2/display-typography/spacing-display-type
- Tailwind, letter spacing: https://tailwindcss.com/docs/letter-spacing

Motion craft, UI and look
- web.dev, choosing the right easing: https://web.dev/articles/choosing-the-right-easing
- Emil Kowalski animation standards: https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md
- Remotion, spring(): https://remotion.dev/docs/spring
- Figma help, offset and overlap: https://help.figma.com/hc/en-us/articles/41239278373271
- School of Motion, secondary animation: https://schoolofmotion.com/blog/secondary-animation
- Adobe, keyframe easing: https://www.adobe.com/learn/after-effects/web/adjusting-keyframes-dynamic-movement
- ProVideo Coalition, cinematic motion blur: https://www.provideocoalition.com/tip_create_cinematic_motion_blur_in_after_effects_and_in_life/amp/
- ProVideo Coalition, remove banding: https://www.provideocoalition.com/remove_banding_in_after_effects/
- PremiumBeat, film grain in digital video: https://www.premiumbeat.com/blog/using-film-grain-digital-video/
- Adobe, noise and grain effects: https://helpx.adobe.com/after-effects/using/noise-grain-effects.html
- ADVIDS, UI animation trends 2026: https://advids.co/blog/ui-animation-motion-design-trends
- Open Design, product demo zoom: https://open-design.ai/blog/product-demo-zoom-effects/
- Open Design, launch video storytelling: https://open-design.ai/blog/product-launch-video-storytelling/
- Tight Studio, zoom and cursor animation: https://tightstudio-landing.pages.dev/blog/zoom-and-cursor-animation/
- Trainn, zoom effects in demos: https://trainn.co/answers/how-to-add-zoom-effects-to-product-demo-videos/
- Lago, launch films as a build step: https://getlago.com/blog/we-killed-our-motion-design-job
- Contra, Raycast kinetic product motion: https://contra.com/p/llNMeeMX-kinetic-product-motion-for-raycast-making-a-ui-feel-alive
- Noble Desktop, sound design in motion design: https://www.nobledesktop.com/blog/role-of-sound-design-in-motion-graphics
- Microsoft Design, sound of innovation: https://microsoft.design/articles/the-sound-of-innovation-how-audio-designers-are-redefining-digital-experiences/

Slop, sameness and the default SaaS look
- Opus Clip, 12 tells of the slop aesthetic: https://www.opus.pro/blog/ai-slop-aesthetic-12-tells
- Kosta Canatselis, spot the slop: https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- Brainy, why every SaaS looks the same: https://brainy.ink/paper/why-every-saas-looks-the-same-2026
- Rectangle, the Linear effect: https://rectangle.substack.com/p/the-linear-effect
- LogRocket, Linear design: https://blog.logrocket.com/ux-design/linear-design
- raxxo, dark mode that doesn't look generated: https://dev.to/raxxostudios/dark-mode-design-that-doesnt-look-ai-2cn3

Voice
- ContentGrip, Studio Resonate voice study: https://www.contentgrip.com/studio-resonate-ai-voice-study/
- WPP Media, synthetic voices in audio ads: https://www.wppmedia.com/news/ai-voices-audio-ads
- Podnews, Azerion voice study: https://podnews.net/press-release/azerion-ai-accents
- Adobe Express, audio and consumer trust: https://www.adobe.com/express/learn/blog/ai-audio-consumer-trust

Brands, studios and examples
- Moonb, 12 product launch videos: https://www.moonb.io/blog/product-launch-video
- Superside, SaaS video examples: https://www.superside.com/blog/saas-video-examples
- 925 Studios, launch design agencies: https://www.925studios.co/blog/best-product-launch-design-agencies-2026
- Tella, The Browser Company's videos: https://www.tella.com/blog/the-browser-company-video
- Scholar, Mercury "Banking Should Do More": https://helloscholar.com/project/mercury-banking-should-do-more
- Instrument, Mercury: https://www.instrument.com/work/mercury
- HubSpot Startups, Clay's creative rebellion: https://startups.hubspot.com/magazine/issue04/clays-creative-rebellion?app=wp
- Ramp, Saquon Barkley Super Bowl ad: https://ramp.com/blog/welcoming-the-nfls-saquon-barkley-to-the-ramp-roster
- Even/Odd, Ramp "Saquon does receipts": https://evenodd.studio/ramp-saquon-does-receipts
- Design Rush, Ramp "Love Finance": https://news.designrush.com/ramp-and-arts-letters-new-ad-series
- 9to5Mac, Apple keynote transitions: https://9to5mac.com/2023/06/21/apple-keynote-videos-transitions-and-editing/
- Manfrotto, Apple-style tech videos: https://www.manfrotto.com/global-en/stories/how-to-shoot-cinematic-tech-videos-like-apple/
- Linear Asks: https://linear.app/features/asks
- Notion Mail announcement: https://www.notion.com/blog/introducing-notion-mail
- Stripe Sessions 2025: https://stripe.com/sessions/2025
- TechCrunch, Arc Search: https://techcrunch.com/2024/01/28/arcs-new-iphone-browser-wants-to-be-your-search-companion
- Starter Story, lemlist growth channels: https://www.starterstory.com/businesses/lemlist/growth-channels
- MagicPost, lemlist employee advocacy: https://magicpost.in/blog/lemlist-employee-advocacy

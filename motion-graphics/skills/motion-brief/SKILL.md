---
name: motion-brief
description: Decide what a Mail Infra motion reel says before any style or code is chosen. Writes the brief, three concepts, a hook bank and a line-by-line script with voice direction, using a library of conversion structures, number-free proof and ending families. Use at the start of every new reel or remake in any motion-* style, when asked for "a new reel about X", "more hooks", "a different angle", or when a script feels formulaic.
---

# motion-brief

Studios start from what the viewer should know, feel and do, never from the device. This skill covers the first three stages of the pipeline in `research/r6-process.md`. Every file it produces goes in `reels/<id>/`, and the next stage starts only when the gate of the last one passes. The research behind each rule is in `research/r6-premium-converting.md` and `research/r6-process.md`.

## Stage 1: brief (`brief.md`)

Fill every line. One line each, no lists of features.

| Field | Rule |
|---|---|
| Viewer | one persona: agency owner, founder doing outbound, sales lead, GTM engineer |
| Awareness | unaware of the cause, problem aware, solution aware, or comparing tools |
| Pain | one situation they had this week, in their words ("a week of sending, no replies") |
| Promise | one sentence with a start state, a change and a result ("your cold email stops touching your real domain") |
| Tracked object | the one thing the viewer follows from first frame to last (one email, one bucket, one chat) |
| Proof | one or two items from the proof library below, shown not said |
| Offer | the next concrete step: "Start free, pay once it works", "No card needed", "We set up your sending domains" |
| Banned | anything the reel must not say or show (numbers, prices, percentages, stats, a competitor's name, real brands) |
| Done | what a viewer can repeat after one watch |

Gate: the promise passes the swap test (it would be false if a generic email tool's name replaced Mail Infra, or it names a mechanism only we lead with).

## Stage 2: concepts (`concepts.md`)

Write three concepts for the same promise. Each gets: the device (from the style skills, or a new one), a one-line pitch, a table mapping every device element to a product mechanism (bucket = domain, water = volume, overflow = spam), the decisive visual event, the payoff, and the ending family. Pick one and write why; keep the other two as variants. Reject a concept if any device element has no meaning, if the decisive event needs the voice to be understood, or if it repeats the device, structure and ending of the last reel made.

## Stage 3: hooks and script (`hooks.md`, `script.json`)

Write at least five hooks of different types, then the script for the chosen one. Keep the rest as swappable openers for variants.

### Hook types

| Type | Frame one | Example line |
|---|---|---|
| Situation | the viewer's own problem on screen (their email in Spam, a silent inbox, a bounce) | "You wrote a great email. Nobody saw it." |
| Split | the same email, two outcomes | "Same email. Different domain." |
| Myth | the belief written big, about to be struck out | "Everyone thinks spam is a copy problem." |
| Message | a text thread or voice note from a peer | "bhai ek bhi reply nahi" |
| Search | a query typing itself | "why are my cold emails going to spam" |
| Objection | the doubt in the viewer's words | "Won't new domains look sketchy?" |
| Call-out | huge type naming the viewer | "Sending cold email from your main domain?" |

Rules: text on screen by frame 9; brand and product out of the first three seconds; the hook leads straight into the story (a scroll stopper that does not connect is not a hook).

### Structures (timings for a 30 s master; scale to the voice)

| Structure | Beats |
|---|---|
| Problem, agitate, solve | hook 0 to 2, agitate 2 to 6, mechanism 6 to 9, proof as one continuous demo 9 to 24, offer 24 to 27, live ending 27 to 30 |
| Before, after, bridge | split screen 0 to 3, the before side plays out 3 to 10, the one change 10 to 20, the after side resolves 20 to 27, ending 27 to 30 |
| Old way and new way | two columns or two characters, three contrast pairs of about 7 s, ending |
| Demo in one take | cursor and sound only for 1.5 s, then one unbroken product sequence with the voice over it |
| Founder note | "A note to anyone who sends cold email:", four honest sentences, product end state |
| Objection flip | the doubt 0 to 3, "fair, here is what happens" 3 to 12, visual answer 12 to 26, ending |
| Myth-bust | the myth 0 to 3, "partly true" or "not really" 3 to 8, the real cause and proof 8 to 25, ending |
| Signs list | "signs your domain is burning:", one vignette per sign of 4 to 5 s, no counting out loud |
| POV story | "POV: you just launched outbound", setup, silence, discovery, fix, reply |

Never use the same structure, hook type and ending family as the previous reel in the batch.

### Proof without numbers

- The same email shown in Spam, then in Primary.
- SPF, DKIM and DMARC rows ticking from grey to green.
- A domain health pill going from "At risk" to "Healthy".
- A warm-up curve with no axis values, rising gently, next to a red spike for "day one blast".
- The company's own domain in a protected card while sending domains run in their own lane.
- A reply arriving ("Sure, Thursday works?"), a calendar invite landing.
- A peer's line, attributed to a role, delivered as a chat message or a reply email, never a fake named testimonial.
- Specific, believable details: real-looking domains of the fictional sender (willowrig.co, trywillowrig.com), real subjects, relative days.
- Fictional company names are checked before use: every domain shown must be unregistered (`dig NS <domain>` answers NXDOMAIN, for the .co, .com, try, get, hq, .io and .email forms), and a web search must find no company of that name. Willowrig (the sender) and Marbletrek (the friend) were checked on 2026-12-22; check again before a new campaign goes out.

### Ending families (instead of an end card)

| Family | The last three seconds |
|---|---|
| Product end state | the healthy inbox keeps receiving replies; the call to action is a statement above it |
| Device payoff | the device completes (the diagram is finished, the game is won) and the call to action is written in the device's own medium |
| Conversation | the chat or thread continues: the link card, a last line from the peer |
| Offer | the offer line big, the product calm behind it |
| Loop | the last frame matches the first, so autoplay restarts cleanly |

The call to action is spoken and shown with the same words, says what happens after the tap ("Start free at mailinfra.co, pay once it works"), and holds at least 2 s. A small `Wordmark` sits in a corner from the moment Mail Infra is named.

### Writing the script (`script.json`)

- One entry per spoken line in `lines`, each with `text`, `gap_after` in seconds and an optional `direction`. Gaps: 0.1 to 0.25 inside a thought, 0.3 to 0.5 before a reveal, up to 3 s where the picture tells part of the story (a chat reply being typed).
- 2.3 to 2.7 spoken words per second overall; 60 to 80 words for a 30 to 35 s reel. Pain in the first three seconds, the first proof before the halfway mark.
- Write for the ear: contractions, fragments, one idea per sentence, a question now and then ("The top one? Your company domain."), an ellipsis for a beat of hesitation. Read every line out loud before voicing.
- Hinglish is written in Latin script the way people text; brand and technical words stay English. Use `shown=said` pairs when the screen and the voice differ (`mailinfra.co=mailinfra_dot_co`).
- Banned copy: "supercharge", "scale without limits", "all-in-one", "game changer", "unlock", "seamless", "the X way", any list of three features in one sentence, any number.
- Gate: read the script aloud with a timer; it lands within a second of the target, and a stranger can say who it is for, what is wrong and what to do.

Next: voice it with `motion-voice`, design it in the chosen style skill, score it with `motion-sound`, review it with `motion-review`.

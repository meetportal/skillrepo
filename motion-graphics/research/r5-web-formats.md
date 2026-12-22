# Round 5 web research: new formats, reel structure, clay, paper and exploded view

Research date: December 2026. Scope: 1080x1920, 30 fps, about 20 s (600 frames), voice-over of at most 50 words, everything drawn in code (Remotion, React, CSS, SVG, three.js). Subject: cold email deliverability for Mail Infra.

How to read this file:

- Section 1 is a short scan of 2025 and 2026 trend reports.
- Section 2 lists 52 candidate formats that are not in our 33 styles, grouped by kind.
- Section 3 ranks the top 30.
- Section 4 covers what holds attention in a 15 to 25 s reel.
- Section 5 covers clay and claymation in code.
- Section 6 covers cut paper, collage and zine looks.
- Section 7 covers exploded-view animation.
- Section 8 lists every source.

A caution on sources. Most trend round-ups are vendor or agency blogs. Platform research (Meta, TikTok, YouTube, Instagram) is better, but it is often reported second hand. Numbers below say where they come from. Treat blog numbers as direction, not fact.

---

## 1. Trend signals for 2025 and 2026

What several independent round-ups agree on:

- Tactile and imperfect craft is back: hand-drawn lines, paper fibres, grain, torn edges and choppy, reduced frame rates. Videobolt lists hand-drawn visuals, analog textures, torn paper and modular layouts as 2026 trends. Designity calls it "intentional imperfection". https://blog.videobolt.net/post/top-motion-graphics-trends-2026
- Cutout craft animation, mixed-media collage and type as the main visual are named in the January 2026 round-up built on Envato data. https://graphicdesignjunction.com/2026/01/video-and-motion-creative-trends-2026/
- Envato search data (Creative Trends 2026, March 2026): film-grain motion graphics searches up 31 %, motion-blur templates up 16 %, "montage" graphics up 67 %, "cinematic promo" up 20 %, all over four weeks. https://www.cepic.org/post/envato-launches-its-creative-trends-2026-series-the-future-of-design-music-filmmaking-and-more
- Hybrid 2D and 3D, glass and dispersion shapes, thin lines, restricted palettes, seamless transitions, isometric shapes and vertical-first design. https://www.linearity.io/blog/motion-design-trends/
- Motionographer's predictions: tactile kinetic type, glitch 2.0, custom physics, retro futurism (1950s control panels). https://motionographer.com/2025/01/02/25-for-2025-the-motionographers-crystal-ball-motion-design-predictions-part-2/
- Adobe's 2026 forecast names four trends: Connectioneering, Surreal Silliness (playful reimagining of familiar things), Local Flavor and All the Feels. "Surreal Silliness" supports object-metaphor formats such as a vending machine or a slot machine. https://blog.adobe.com/en/publish/2025/12/09/four-creative-trends-define-marketing-2026
- Neo-brutalism (raw type, hard borders, clashing colour) appears in 2025 motion lists and is framed in 2026 as a reaction against over-smooth machine-made design. https://pixflow.net/blog/2025-motion-design-trends/ and https://studio2am.co/blogs/news/raw-by-design-how-brutalism-is-reshaping-the-visual-language-of-digital-assets-in-2026
- Dithering, ASCII and 1-bit shaders are a live web trend with good open code. https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/ and https://shaders.paper.design/dithering
- Product formats borrowed from apps are now mainstream brand storytelling. Spotify Wrapped 2026 used digital trading cards and a receipt-style listening summary (Fast Company, 2 December 2026). https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design

The takeaway: the strongest formats have a device a viewer understands in one second (chat, quiz, whiteboard, game). The market is moving the same way: familiar objects and app screens, plus honest craft texture. So most of the new candidates below are devices, not skins.

---

## 2. Candidate formats (52)

Each entry gives: look, the 20 s structure, the storytelling device, references and difficulty in Remotion (easy, medium, hard). None duplicates our 33 styles. Where a candidate is close to an existing style, the entry says what makes it different.

### A. Everyday objects and app screens as the device

#### 1. lock-screen (easy)
- Look: a phone lock screen in a dark wallpaper, notifications sliding up and stacking with springs, a big clock at the top.
- 20 s: 0 to 2 s the clock reads 9:41 and the first alert lands: "Delivery failed". 2 to 9 s alerts pile faster and redder (bounce, "marked as spam", "domain blocked"), the stack compresses. 9 to 11 s a thumb swipe clears everything. 11 to 17 s calm alerts arrive one by one: "Warm-up day 14 complete", "Reply from Sarah". 17 to 20 s the stack settles into a Mail Infra notification as the end card.
- Device: the viewer's own phone. The rhythm of alerts is the story. Different from chat-story because no one talks: the system talks.
- Refs: https://motion.dev/tutorials/react-notifications-stack and https://jitter.video/template/simple-notification-ios/
- Fit: very high. Bounce and spam alerts are what a cold emailer fears.

#### 2. receipt-printer (easy)
- Look: a thermal printer at the top of frame feeding a long white receipt downward, monospace type, dotted rules, a slight curl and paper grain.
- 20 s: 0 to 2 s the printer whirs, header "COLD CAMPAIGN #1". 2 to 10 s line items print: "1 domain x 2,000 sends/day", "spam rate 41 %", "TOTAL: burned domain". 10 to 12 s the receipt is torn off and crumpled. 12 to 18 s a second receipt prints: "5 domains", "warm-up 14 days", "30 sends/inbox/day", "TOTAL: inbox". 18 to 20 s a stamp "PAID" becomes the Mail Infra logo.
- Device: an itemised bill. People read receipts line by line, which paces the reading for us.
- Refs: Co-op receipt ad made by printing every frame, https://itsnicethat.com/articles/co-op-owned-by-you-right-by-you-vccp-blinkink-sam-gainsborough-advertising-animation-230724 ; receipt printer interaction, https://contra.com/p/66r67e6R-lifelike-receipt-printer-with-rive-and-framer ; Wrapped 2026 receipt format, https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design

#### 3. wrapped-stories (medium)
- Look: Instagram-story cards with segmented progress bars at the top, giant numbers, flat colour fields that change per card, bold grotesk type, playful shapes.
- 20 s: five cards of about 3.5 s each plus an end card. "Your domain sent 48,210 emails this year." "31 % landed in spam." "Your top folder: Spam." Then the turn card: "Next year, try this." Then the fix card with 3 stat chips, then the logo card.
- Device: a personal year-in-review. Big-number reveals with tap-through rhythm.
- Refs: https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped and https://newsroom.spotify.com/tag/brand-design/
- Note: build it as a generic story format. Do not copy Spotify branding.

#### 4. search-autocomplete (easy)
- Look: a clean search bar on white, a blinking caret, suggestion rows dropping under it, then a results card.
- 20 s: 0 to 3 s typing "why do my cold emails" and suggestions appear: "go to spam", "get no replies", "bounce". 3 to 8 s the cursor picks "go to spam" and a result card answers in three chips. 8 to 16 s the answer expands into three steps. 16 to 20 s the search bar now reads "mailinfra" and the logo.
- Device: the question the viewer has already typed. A strong first-second hook because it voices the viewer's own worry.
- Refs: UN Women "Autocomplete Truth", the classic use of this device, https://www.unwomen.org/en/news/stories/2013/10/women-should-ads

#### 5. warmup-calendar (easy)
- Look: a month grid in a calm calendar UI, each day filling with a small bar or number, a heat-map tint as volume rises.
- 20 s: 0 to 2 s "Day 1: 2,000 emails" is written and struck out in red. 2 to 12 s days fill one by one: 10, 15, 20, 30 sends, the tint warms gently. 12 to 16 s a reputation meter in the corner climbs as the grid fills. 16 to 20 s day 30 glows green: "Ready to send", logo.
- Device: time made visible. Warm-up is a schedule, and a calendar is the schedule.
- Refs: the contribution-graph pattern people already read as streaks, https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/managing-contribution-settings-on-your-profile/viewing-contributions-on-your-profile

#### 6. spreadsheet-live (easy to medium)
- Look: a spreadsheet grid, a formula bar, cells typing in, conditional formatting flashing red, then a chart building from the selection.
- 20 s: 0 to 3 s a formula "=SPAM_RATE(B2:B9)" returns 38 %. 3 to 10 s rows for one domain go red. 10 to 16 s the sheet splits sends across five domain columns, numbers drop under a limit and turn green. 16 to 20 s the chart shows inbox rate climbing, logo in the sheet tab.
- Device: the sales team's own tool. Numbers feel like evidence.
- Refs: https://en.wikipedia.org/wiki/Spreadsheet

#### 7. nutrition-label (easy)
- Look: a black-and-white nutrition facts panel with heavy rules, bold Helvetica-like type, percentages.
- 20 s: 0 to 2 s the title "Cold Email Facts". 2 to 9 s values print in: "Serving: 1 domain", "Spam 140 % DV", "Replies 0 g". 9 to 11 s a red "warning" sticker slaps on. 11 to 18 s the label rebuilds as the Mail Infra version: "Domains 5", "Warm-up 14 days", "Inbox 95 %". 18 to 20 s logo in the footer slot.
- Device: a label everyone knows how to read, with the joke built in.
- Refs: https://en.wikipedia.org/wiki/Nutrition_facts_label

#### 8. ikea-manual (medium)
- Look: wordless black line art on off-white, a little round-headed figure, numbered steps, a parts list with counts, a "x5" next to domains.
- 20 s: 0 to 3 s the wrong way: the figure jams 2,000 envelopes into one box, which cracks, with a sad face and a red cross. 3 to 6 s parts list: 5 domain blocks, 10 inbox blocks, DNS screws. 6 to 16 s steps 1 to 4: fit the domains, screw in SPF, DKIM and DMARC, wait 14 days (a calendar icon), send a small stack each day. 16 to 20 s the happy figure with a check mark, logo on the box.
- Device: assembly instructions. Our message is literally a setup sequence.
- Refs: https://www.cadasio.com/post/designing-assembly-instructions-without-words ; IKEA-style motion for IKEA Finance Services, https://archcreative.co.uk/project/ikea-finance-services/ ; https://www.fastcompany.com/3052604/how-ikea-designs-its-infamous-instruction-manuals
- Note: generic manual style. No IKEA marks.

#### 9. safety-card (medium)
- Look: an airline safety card: flat colour illustrations, limited palette, numbered panels, arrows, the brace position.
- 20 s: 0 to 3 s "In case of spam" title, the plane of emails tilts. 3 to 10 s panels show the wrong moves with red crosses. 10 to 17 s panels show the right moves with green checks: separate domains, warm-up, limits. 17 to 20 s "Your inbox is located here", logo.
- Device: calm instructions for an emergency. Funny and clear at once.
- Refs: https://arun.is/blog/flight-safety-cards/ and https://nautil.us/how-graphic-design-can-make-flying-just-a-little-bit-safer-235014

#### 10. screen-recording (easy)
- Look: a phone mail app filmed as a screen recording: tap circles, a red recording dot, real scroll physics, the occasional mis-tap.
- 20 s: 0 to 3 s the thumb opens the Spam folder and finds its own outreach email. 3 to 10 s scroll through a list of its own campaigns in spam. 10 to 12 s jump cut to the sender's dashboard. 12 to 18 s the setup flow in three taps. 18 to 20 s the email now sits in Primary, logo.
- Device: point of view. Feels native and unpolished, which platforms reward.
- Refs: phone UI motion template, https://jitter.video/template/simple-notification-ios/ ; TikTok's note that users are alert to over-polished content, https://www.wpromote.com/blog/social-media-marketing/tiktok-creative-best-practices/

#### 11. feed-scroll (easy)
- Look: a vertical social feed flicking past posts, then snapping to stop on one.
- 20 s: 0 to 2 s fast scroll blur. 2 to 4 s stop on a post: "Your cold emails aren't reaching anyone." 4 to 16 s the post is a carousel: swipe through three slides with the fix. 16 to 20 s the like and send buttons pulse, logo as the author avatar.
- Device: the thumb-stop is the hook, and the carousel paces the steps.
- Refs: Instagram's top signals are watch time, likes per reach and sends per reach, https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/

#### 12. app-onboarding (easy)
- Look: three onboarding screens with soft illustrations, page dots, a big "Continue" button, then a "Get started" screen.
- 20 s: 0 to 2 s splash. 2 to 16 s three screens of about 4.5 s each, one idea each: separate domains, warm-up, safe limits, each with a looping micro-illustration. 16 to 20 s "Get started" pressed, logo.
- Device: an app teaching you in three swipes. Natural three-beat structure.
- Refs: https://developer.apple.com/design/human-interface-guidelines/onboarding

#### 13. streak-app (easy to medium)
- Look: a habit app with a flame counter, progress ring, confetti and a mascot-free bold UI.
- 20 s: 0 to 3 s "Day 1" with the flame tiny. 3 to 12 s the counter ticks through warm-up days, the flame grows, one day is skipped and the flame wobbles. 12 to 17 s "Day 14: domain ready" with a celebration. 17 to 20 s logo.
- Device: a streak. Warm-up is a habit that needs consistency, and streaks are how people already think about habits.
- Refs: https://blog.duolingo.com/streak-milestone-design-animation (five motion principles, including "don't bury the payoff")
- Note: generic streak UI. No Duolingo owl or colours.

#### 14. loading-screen (easy)
- Look: a single game-style loading bar with rotating tips underneath and art behind it.
- 20 s: one continuous progress bar from 0 to 100 %. "Warming up domain... 12 %". Tips change every 3 to 4 s: "Tip: never send from your main domain", "Tip: stay under 30 sends per inbox per day". At 100 % the screen "loads" into an inbox with replies. Logo.
- Device: progress you can see. The bar is a built-in timer, so viewers wait for 100 %.
- Refs: https://en.wikipedia.org/wiki/Loading_screen and https://www.gamesradar.com/the-secret-art-of-the-video-game-loading-screen-and-why-they-wont-be-going-away-anytime-soon

#### 15. patch-notes (easy)
- Look: a dark changelog page, version tags, "Fixed", "Added", "Removed" headings, small type in a code font.
- 20 s: 0 to 2 s "Outreach v2.0 patch notes". 2 to 16 s lines type in: "Fixed: emails landing in spam", "Added: 5 sending domains", "Added: 14-day warm-up", "Removed: sending 2,000 a day from one inbox". 16 to 20 s "Update now" button, logo.
- Device: a release note. Plays well with a technical audience.
- Refs: https://en.wikipedia.org/wiki/Patch_(computing)

#### 16. postmark (medium)
- Look: philatelic: an envelope with perforated stamps, wavy cancellation marks, rubber stamps, airmail stripes, kraft paper.
- 20 s: 0 to 3 s an envelope is stamped "SENT". 3 to 9 s it travels and collects stamps: "SUSPICIOUS", "SPAM", "RETURN TO SENDER". 9 to 11 s it lands back on the desk. 11 to 18 s a new envelope from a warmed domain collects "VERIFIED", "DKIM", "DELIVERED". 18 to 20 s a stamp with the Mail Infra logo.
- Device: the stamps on an envelope tell its history. Mail is literally our subject.
- Refs: https://en.wikipedia.org/wiki/Postmark and https://en.wikipedia.org/wiki/Postage_stamp
- Different from sorting-line: no machine, the envelope is the record.

#### 17. museum-label (easy)
- Look: a white gallery wall, a single object in a vitrine under a spotlight, a small wall label in a serif.
- 20 s: 0 to 3 s slow push in on the vitrine holding a cracked envelope. 3 to 10 s the label fills in: "The One-Domain Campaign, 2024. Mixed media: one domain, 2,000 emails a day. Retired after 9 days." 10 to 13 s the camera pans to the next room. 13 to 18 s a modern exhibit: "Five domains, warmed. Still sending." 18 to 20 s logo on the gallery sign.
- Device: a bad habit presented as a relic. Dry humour, premium look.
- Refs: https://en.wikipedia.org/wiki/Museum_label

### B. Game, show and contest devices

#### 18. quiz-timer (easy)
- Look: four coloured answer tiles, a shrinking ring timer, a score counter, a question card on top.
- 20 s: 0 to 2 s question: "How many emails can a new domain send on day 1?" 2 to 7 s four answers, ring timer counts 5 s with ticks. 7 s reveal at exactly zero: "About 10". 7 to 12 s why, in one line. 12 to 18 s a second fast question on separate domains. 18 to 20 s score screen with the logo.
- Device: a timed quiz. Different from myth-or-fact (binary verdict): this asks the viewer to pick a number, which drives comments.
- Refs: timer length and instant reveal at zero, https://typito.com/blog/why-timers-in-trivia-videos-work-and-how-to-use-them-well/ ; https://en.wikipedia.org/wiki/Kahoot!

#### 19. tier-list (easy)
- Look: S, A, B, C, F rows in bright colours, tactic cards dragged and dropped into tiers.
- 20 s: 0 to 2 s empty tier board, title "Cold email tactics, ranked". 2 to 16 s five or six cards, about 2.5 s each: "Send 2,000 from your main domain" to F, "Buy lookalike domains" to A, "Warm up 14 days" to S, "Stay under 30 a day per inbox" to S. 16 to 20 s full board, logo in the S row.
- Device: ranking. Viewers argue with the order in their head, which keeps them watching.
- Refs: https://blog.youtube/culture-and-trends/tier-list/ and https://en.wikipedia.org/wiki/Tier_list

#### 20. countdown-top5 (easy)
- Look: giant numerals 5 to 1 that slam in, each with one icon and one line.
- 20 s: hook card "5 reasons your cold emails hit spam" then five beats of about 3 s, number 1 reserved for the payoff "You send it all from one domain". Logo.
- Device: a countdown. The viewer stays for number 1.
- Refs: countdown format guidance, https://typito.com/blog/trivia-video-ideas-formats/

#### 21. wordle-grid (easy)
- Look: a 5-letter guessing grid, grey, yellow and green tiles flipping, an on-screen keyboard.
- 20 s: 0 to 2 s "Guess where your email lands". 2 to 12 s guesses flip: SPAMS (mostly grey), PROMO (some yellow), then the fix steps appear as hints between rows. 12 to 16 s INBOX flips all green. 16 to 20 s logo.
- Device: a puzzle the viewer plays along with.
- Refs: https://en.wikipedia.org/wiki/Wordle ; brand uses of the tile format, https://izea.com/resources/brands-wordle/
- Note: generic tile game. No New York Times branding.

#### 22. crossword (medium)
- Look: a newspaper crossword grid, clue list on the side, a pencil filling letters.
- 20 s: 0 to 3 s empty grid, clue "1 across: where your email goes (4)". 3 to 14 s words fill and cross: SPAM, then DOMAIN, WARMUP, LIMIT, crossing letters lighting up as links between ideas. 14 to 18 s the last word, INBOX, completes the grid. 18 to 20 s logo.
- Device: crossing words show that the ideas depend on each other.
- Refs: https://en.wikipedia.org/wiki/Crossword

#### 23. slot-machine (medium)
- Look: a chunky slot machine with chrome, bulbs and three reels, a lever. Variant: a game-show wheel.
- 20 s: 0 to 2 s lever pull. 2 to 6 s reels spin and land SPAM SPAM SPAM, bulbs flash "you lose". 6 to 10 s pull again, same result, coins drain. 10 to 12 s "Stop gambling with one domain." 12 to 18 s the machine is replaced by a calm control panel: domains, warm-up, limits. The reels land INBOX INBOX INBOX. 18 to 20 s logo.
- Device: blasting from one domain is gambling. Instantly understood.
- Refs: https://en.wikipedia.org/wiki/Slot_machine and https://en.wikipedia.org/wiki/Wheel_of_Fortune_(American_game_show)

#### 24. vending-machine (medium)
- Look: a glass-front vending machine, spiral coils, a coin slot, product codes.
- 20 s: 0 to 3 s a coin "1 domain" goes in, code "B4: 2,000 emails". 3 to 8 s the spiral turns and the pack gets stuck on the glass, labelled SPAM. 8 to 10 s the viewer's hand thumps the glass. 10 to 18 s a second machine stocked with five domains drops small packs smoothly into the tray marked INBOX. 18 to 20 s logo.
- Device: the stuck snack is a universal frustration.
- Refs: https://en.wikipedia.org/wiki/Vending_machine ; also a claw machine variant, https://en.wikipedia.org/wiki/Claw_crane

#### 25. tamagotchi-pet (medium)
- Look: an egg-shaped handheld with an LCD of chunky pixels, three buttons, status icons.
- 20 s: 0 to 2 s a new domain hatches. 2 to 8 s it is force-fed 2,000 emails and gets sick (skull icon, hearts drop). 8 to 10 s reset. 10 to 17 s it is fed a few emails a day, hearts fill, it grows. 17 to 20 s adult happy pet, logo on the shell.
- Device: a domain is a living thing you raise. Warm-up becomes care. Close to pixel-quest in pixels, different in device (care, not quest).
- Refs: https://en.wikipedia.org/wiki/Tamagotchi

#### 26. trading-cards (medium)
- Look: holographic collectible cards with stat bars, rarity stars, foil sheen, a pack-opening burst. Variant: a fighting-game character select.
- 20 s: 0 to 3 s a pack tears open. 3 to 9 s card 1 "Main Domain": age 3 years, reputation precious, "Do not risk". Card 2 "Fresh Domain": warm-up 0/14. 9 to 15 s cards level up as warm-up completes, foil intensifies. 15 to 20 s the full hand of five domains fans out, logo card.
- Device: stats on a card, collecting a team. Wrapped 2026 used trading cards.
- Refs: https://en.wikipedia.org/wiki/Trading_card ; https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design

#### 27. sports-broadcast (medium)
- Look: live sports graphics: a score bug, a lower-third, a replay wipe, a telestrator drawing circles on a freeze frame.
- 20 s: 0 to 2 s score bug "INBOX 0, SPAM 5". 2 to 8 s "replay" of what went wrong with telestrator arrows. 8 to 10 s stinger wipe. 10 to 17 s the comeback: three plays, the score flips. 17 to 20 s full-time graphic, logo as the sponsor slot.
- Device: a match commentary everyone knows. The score is the whole story.
- Refs: https://www.sportsvideo.org/2026/06/09/designing-the-modern-scorebug-how-broadcast-graphics-teams-are-rethinking-the-most-important-element-on-screen/ (hierarchy first, then motion)

#### 28. courtroom (medium)
- Look: a stylised courtroom: judge bench, gavel, exhibit cards, a big "OBJECTION" speech bubble, wood and green leather.
- 20 s: 0 to 3 s "The People vs. Your Domain". 3 to 9 s exhibits A, B, C slam down: 2,000 sends a day, no warm-up, no DKIM. 9 to 11 s gavel: "Guilty: Spam". 11 to 17 s the appeal: new evidence, five domains, warm-up logs. 17 to 20 s "Case dismissed", logo.
- Device: a trial with a verdict. Different from evidence-board (investigation) because the verdict is the payoff.
- Refs: the visual language of courtroom games, https://en.wikipedia.org/wiki/Ace_Attorney

#### 29. tarot-reading (medium)
- Look: dark velvet table, candle light, three ornate cards dealt and flipped, gold foil line art.
- 20 s: 0 to 3 s three cards dealt face down. 3 to 8 s Past: "The Burned Domain". 8 to 13 s Present: "The Spam Folder". 13 to 18 s Future: "The Inbox", but only if three conditions hold, shown as symbols on the card. 18 to 20 s logo on the card back.
- Device: past, present, future in three cards gives a built-in three-act shape.
- Refs: https://en.wikipedia.org/wiki/Tarot

#### 30. choose-path (medium)
- Look: a fork in a road or two doors, a "choose" prompt with two buttons and a cursor that hovers.
- 20 s: 0 to 3 s "You have 2,000 leads. Choose." Two buttons: "Send today" and "Set up first". 3 to 9 s path A plays fast and ends in spam. 9 to 10 s rewind effect. 10 to 18 s path B: domains, warm-up, limits, inbox. 18 to 20 s logo.
- Device: a branching story played both ways, so the viewer sees the cost of the wrong choice.
- Refs: https://en.wikipedia.org/wiki/Choose_Your_Own_Adventure and https://www.lifeinside.io/insights/how-to-create-a-choose-your-own-adventure-video

### C. Story worlds and camera structures

#### 31. infinite-zoom (medium)
- Look: nested illustrated worlds, each one hidden inside a detail of the previous one, one continuous push in.
- 20 s: 0 to 3 s a laptop showing a sent email. Zoom into the envelope: 3 to 7 s a server room. Zoom into one rack light: 7 to 11 s a reputation meter in the red. Zoom into the needle: 11 to 15 s a garden of five domains being watered (warm-up). Zoom into one flower: 15 to 20 s an inbox with a reply, which is the same laptop as frame 1, so the reel loops.
- Device: each layer explains the next. The Droste loop makes the ending flow back to the start.
- Refs: https://vimeo.com/201150328 ; https://motionographer.com/tag/infinite-zoom/ ; https://en.wikipedia.org/wiki/Droste_effect

#### 32. one-take-world (hard)
- Look: a flat illustrated world and one camera move with no cuts, the email as a character travelling through it.
- 20 s: the camera follows one envelope along a path: past the "blast cannon" that fires 2,000 envelopes into a swamp (spam), past a gym where young domains train (warm-up), through a town of separate houses (domains), across a bridge with a weight limit sign (sending limits), and into a lit doorway (inbox). Logo on the door.
- Device: a journey. No cuts means no reset of attention.
- Refs: CNN Colorscope Pink, one continuous dolly move, https://motionographer.com/2018/02/23/cnn-colorscope-pink/ ; Honda Paper, a planned single-camera paper journey, https://www.dandad.org/work/d-ad-awards-archive/honda-paper ; BritBox single take, https://www.creativebloq.com/creative-inspiration/advertising/britboxs-mesmerising-14-hour-ad-shows-the-history-of-filmmaking-techniques-in-a-single-take

#### 33. chain-reaction (hard)
- Look: a Rube Goldberg machine: dominoes, ramps, marbles and levers in a clean 3D or 2.5D set.
- 20 s: 0 to 8 s one tiny push ("send 2,000 today") sets off a chain: a domino hits a bounce counter, which tips a blacklist bucket, which drops everything in a bin marked SPAM. 8 to 10 s reset. 10 to 18 s a gentler machine: five marbles roll down five tracks (domains), each through a slow gate (warm-up, limits), into a basket marked INBOX. 18 to 20 s logo.
- Device: cause and effect. Viewers watch to see the next link.
- Refs: https://www.maxon.net/en/article/when-a-little-nudge-makes-a-big-impact ; https://www.thisiscolossal.com/2018/08/tink-animation/ ; https://en.wikipedia.org/wiki/Rube_Goldberg_machine

#### 34. physics-bucket (medium)
- Look: soft-body or rigid envelopes falling into containers under real physics, clean studio colours.
- 20 s: 0 to 2 s one bucket labelled with a domain. 2 to 7 s envelopes pour in and overflow into a pit marked SPAM. 7 to 9 s "Every inbox has a limit." 9 to 17 s the same flow splits into five smaller buckets, each filling slowly to a marked line and no further. 17 to 20 s logo.
- Device: capacity. Sending limits become something you can see fill.
- Refs: Remotion lists a pool game example built with Matter.js, https://www.remotion.dev/docs/resources

#### 35. isometric-city (medium to hard)
- Look: a tidy isometric town at 30 degrees, servers as buildings, emails as small vans on roads, soft shadows.
- 20 s: 0 to 3 s one tower (your domain) with a traffic jam of vans. 3 to 8 s the tower catches fire, vans divert to a junkyard (spam). 8 to 16 s new buildings rise in other districts, roads open, a "speed limit" sign, vans flow evenly. 16 to 20 s camera rises to show the whole city, logo on a billboard.
- Device: a system as a city. Good for showing many domains at once.
- Refs: https://dribbble.com/Nadezhda_C (isometric SaaS data animations) ; https://en.wikipedia.org/wiki/Isometric_video_game_graphics

#### 36. gps-navigation (medium)
- Look: turn-by-turn phone navigation: a blue route line, maneuver banner, ETA, "Rerouting" voice prompt.
- 20 s: 0 to 3 s route from "Outbox" to "Inbox", ETA 2 minutes. 3 to 8 s the route runs into a red zone "Spam, heavy traffic", "Rerouting". 8 to 16 s three turns, each a maneuver banner: "Turn onto Separate Domain", "Continue 14 days on Warm-up Road", "Keep under the speed limit". 16 to 20 s "You have arrived", logo.
- Device: directions. Different from metro-map (a static network): this is live guidance.
- Refs: https://en.wikipedia.org/wiki/Turn-by-turn_navigation

#### 37. flight-tracker (medium)
- Look: a dark flight-tracking map with plane icons and trails, plus a boarding pass that tears.
- 20 s: 0 to 3 s a boarding pass "OUT to INB". 3 to 9 s the flight on the tracker hits turbulence and is "Diverted to SPAM". 9 to 16 s the new flight plan: five planes on separate routes, spaced out by air traffic control. 16 to 20 s "Landed", logo on the pass.
- Device: a flight status everyone checks. Different from split-flap (only the board).
- Refs: https://en.wikipedia.org/wiki/Boarding_pass

#### 38. stock-ticker (medium)
- Look: a trading terminal: candlestick chart, scrolling ticker tape, red and green numbers, a portfolio pie.
- 20 s: 0 to 3 s ticker "$YOURDOMAIN -42 %". 3 to 9 s the chart crashes as sends spike. 9 to 11 s "Never put everything in one stock." 11 to 18 s a diversified portfolio of five domains, each line steady and rising. 18 to 20 s logo as the ticker symbol.
- Device: diversification. Separate domains are a portfolio, a metaphor every business person knows.
- Refs: https://en.wikipedia.org/wiki/Stock_ticker and https://en.wikipedia.org/wiki/Ticker_tape

#### 39. data-story (medium)
- Look: a calm editorial chart where one dot is one email, dots flow and regroup between states, short annotations.
- 20 s: 0 to 3 s 1,000 dots in a block, "1,000 cold emails". 3 to 9 s they pour toward three bins and 380 drop into spam. 9 to 16 s the block re-forms, splits into five streams, slows to a trickle, and almost all land in inbox. 16 to 20 s the final number counts up, logo.
- Device: a single morphing chart that the viewer can count.
- Refs: https://pudding.cool/resources and https://data.europa.eu/apps/data-visualisation-guide/scrollytelling-introduction

#### 40. xray-scanner (medium)
- Look: an airport baggage scanner: a conveyor belt, a dark screen with false-colour x-ray rendering of objects.
- 20 s: 0 to 3 s an email envelope enters the scanner. 3 to 10 s the x-ray shows what filters see inside: missing DKIM shows as a red empty slot, a brand-new domain as a flagged tag, a huge send count as a dense mass. Alarm. 10 to 17 s a Mail Infra email goes through: every slot filled and green. 17 to 20 s the belt delivers it to the inbox, logo.
- Device: inspection. Makes the invisible checks visible.
- Refs: https://en.wikipedia.org/wiki/Cutaway_drawing

#### 41. heist-plan (medium)
- Look: a crew planning a job: a dark table, a lamp, photos of "the guard" (spam filter), a hand-drawn route, a countdown.
- 20 s: 0 to 3 s "The job: get past the spam filter." 3 to 8 s the amateur plan: crash through the front door, alarms. 8 to 16 s the real plan, three moves, each a crew card: the domains, the warm-up, the timing. 16 to 20 s the vault door opens on an inbox, logo.
- Device: a heist. Different from blueprint (a technical drawing): this is a plan with stakes.
- Refs: https://en.wikipedia.org/wiki/Heist_film

#### 42. nature-doc (medium)
- Look: a field-guide documentary: naturalist lower thirds, a hand-drawn specimen plate, binocular vignettes, soft camera drift.
- 20 s: 0 to 3 s "Here we observe the wild cold email." 3 to 9 s the creature tries to cross the spam river and is swept away. 9 to 16 s a smarter herd crosses in small groups, at a steady pace, after a season of growth. 16 to 20 s the field-guide plate is stamped with the logo.
- Device: mock documentary. The calm voice makes the advice memorable.
- Refs: https://en.wikipedia.org/wiki/Mockumentary

### D. Visual skins (pair with any device above)

#### 43. risograph (easy to medium)
- Look: two or three spot inks (fluoro pink, blue, yellow) on off-white, overprint by multiply, visible misregistration, grain, halftone.
- 20 s: any device, printed. Transitions are "print passes": one ink layer lands, then the next, slightly off.
- Device: the craft texture, not a story. Pair with ikea-manual, countdown-top5 or receipt-printer.
- Refs: Hiromu Oka, https://www.itsnicethat.com/articles/hiromu-oka-animation-130422 ; DTAN Studio, https://www.itsnicethat.com/articles/dtan-studio-graphic-design-discover-230725 ; CSS recipe (offset colour layers, multiply, feTurbulence grain), https://chrislemke.github.io/website_designs/examples/Risograph.html ; https://en.wikipedia.org/wiki/Risograph

#### 44. y2k-chrome (medium)
- Look: liquid-metal type, holographic gradients, bubble UI, lens flares, sharp specular highlights.
- 20 s: chrome title in the first frame, then the device. One Y2K element per composition.
- Device: none on its own. Strong for wrapped-stories or trading-cards.
- Refs: https://trends.daisyui.com/trend/chrome-liquid-metal/ ; https://eyeondesign.aiga.org/the-futuristic-gleam-of-liquid-metal-is-everywhere-right-now-heres-why/ ; https://en.wikipedia.org/wiki/Y2K_aesthetic

#### 45. neo-brutalist (easy)
- Look: huge raw grotesk, thick black borders, hard offset shadows, clashing flat colours, intentionally crude buttons.
- 20 s: type-led beats with blocks that slam and stack. Good for tier-list and countdown-top5.
- Device: none on its own. It signals honesty and speed.
- Refs: https://pixflow.net/blog/2025-motion-design-trends/ ; https://studio2am.co/blogs/news/raw-by-design-how-brutalism-is-reshaping-the-visual-language-of-digital-assets-in-2026

#### 46. dither-1bit (medium)
- Look: 1-bit ordered dithering over 3D or gradients, a two-colour palette, optional ASCII variant.
- 20 s: any device, rendered through a dither pass. A good "old system" look for the wrong way, switching to full colour for the fix.
- Device: the before/after can be the shader itself.
- Refs: https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/ ; https://shaders.paper.design/dithering ; https://en.wikipedia.org/wiki/Dither

#### 47. variable-type-poster (medium)
- Look: a single typographic poster whose letters change weight and width with variable fonts, rebuilding into a new layout each beat.
- 20 s: four poster states, each about 4 s, the same letters morphing weight and width rather than cutting. Ends on the logo as the final poster.
- Device: one poster that rebuilds itself. Different from swiss-grid because the letterforms morph.
- Refs: variable-font typographic system animated with CSS custom properties, https://tympanus.net/codrops/2026/04/10/the-exat-microsite-pushing-a-typography-showcase-to-new-creative-extremes/

#### 48. sketchbook-boil (easy to medium)
- Look: pen doodles on a lined or dotted notebook page with boiling lines (Squigglevision), a coloured highlighter, sticky notes.
- 20 s: doodles draw on and keep boiling. Each beat is a new doodle on the same page, ending with a circled answer.
- Device: notes to self. Different from marker-board (a presenter at a board): this is private and handmade.
- Refs: https://en.wikipedia.org/wiki/Squigglevision ; https://css-tricks.com/?p=311126 ; https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence

#### 49. shadow-puppet (medium)
- Look: black silhouettes with visible rods against a warm backlit screen, layered planes of different blur.
- 20 s: a short fable in four tableaux: the greedy sender, the angry gatekeeper, the patient sender, the open gate. Logo as the final silhouette.
- Device: a fable. Simple, dramatic and premium.
- Refs: https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations ; https://en.wikipedia.org/wiki/Wayang_kulit

#### 50. cardboard-craft (hard)
- Look: everything cut and layered from corrugated card, matte, no reflections, stacked planes, faux stop motion.
- 20 s: any device built as a cardboard set, for example vending-machine or chain-reaction.
- Device: none on its own. Gives a handmade, honest feel.
- Refs: https://renderman.pixar.com/stories/the-making-of-cardboard

#### 51. origami-fold (hard)
- Look: a single sheet of paper folding into forms: a letter, a paper plane, a crumpled ball, a box.
- 20 s: 0 to 3 s a letter folds into a plane. 3 to 8 s it flies, is crumpled into a ball and lands in a bin (spam). 8 to 17 s a new sheet folds carefully, step by step, into a sturdier plane that glides into an inbox tray. 17 to 20 s logo.
- Device: craft and care. Folding steps map to setup steps.
- Refs: https://en.wikipedia.org/wiki/Origami

#### 52. clay-stopmo (hard)
- Look: true claymation: plasticine characters on a small set, fingerprints, boil, stepped motion, soft studio light.
- 20 s: one character (a little envelope) in one set, three short scenes. See section 5 for the recipe.
- Device: a character you care about. This is the improved replacement for our clay world.
- Refs: see section 5.

---

## 3. Ranked top 30

Ranking weights: a device a viewer understands in one second (the strongest signal so far), fit to the deliverability message, room for premium polish, distance from our 33 styles, and build cost in Remotion.

| Rank | Format | Why it ranks here | Difficulty |
|---|---|---|---|
| 1 | lock-screen | the viewer's own phone; bounce and spam alerts are the exact fear; continuous state change in one frame | easy |
| 2 | receipt-printer | itemised cost reads line by line; tactile; proven by Co-op and Wrapped 2026 | easy |
| 3 | search-autocomplete | first frame voices the viewer's own question; strongest hook in the list | easy |
| 4 | warmup-calendar | teaches warm-up directly; time made visible | easy |
| 5 | quiz-timer | extends the loved myth-or-fact into a timed, comment-driving quiz | easy |
| 6 | ikea-manual | our message is a setup sequence; wordless line art looks premium | medium |
| 7 | tier-list | ranking invites silent argument; fast to build | easy |
| 8 | slot-machine | "one domain is gambling" is understood instantly; fun payoff | medium |
| 9 | wrapped-stories | big-number reveals; premium colour; story-native | medium |
| 10 | tamagotchi-pet | domain as a creature you raise; warm-up becomes care; cousin of loved pixel-quest | medium |
| 11 | infinite-zoom | built-in loop; each layer explains the next | medium |
| 12 | physics-bucket | sending limits become visible capacity | medium |
| 13 | nutrition-label | instantly readable; dry humour; very cheap | easy |
| 14 | stock-ticker | diversification is a business metaphor everyone knows | medium |
| 15 | streak-app | warm-up as a habit streak | easy to medium |
| 16 | trading-cards | stats per domain; foil gives premium polish | medium |
| 17 | loading-screen | a progress bar is a built-in reason to keep watching | easy |
| 18 | courtroom | verdict as payoff; strong characters | medium |
| 19 | sports-broadcast | score flips are a clear arc | medium |
| 20 | safety-card | calm instructions for an emergency; good illustration style | medium |
| 21 | flight-tracker | "diverted to spam" is a clean line | medium |
| 22 | gps-navigation | "rerouting" maps to fixing a setup | medium |
| 23 | chain-reaction | cause and effect is gripping, but costly to build | hard |
| 24 | wordle-grid | play-along puzzle; slightly gimmicky | easy |
| 25 | one-take-world | premium journey; no cuts; costly | hard |
| 26 | data-story | credible, calm, countable | medium |
| 27 | xray-scanner | makes SPF, DKIM and DMARC visible | medium |
| 28 | risograph | best new skin; pairs with ranks 2, 6, 7 | easy to medium |
| 29 | y2k-chrome | premium skin for ranks 9 and 16 | medium |
| 30 | countdown-top5 | proven format; easy | easy |

Honourable mentions: museum-label, postmark, choose-path, heist-plan, sketchbook-boil, shadow-puppet.

Pattern worth noticing: the top of the list keeps one frame and changes its state (alerts arrive, lines print, days fill, tiles flip). That style holds attention without needing many cuts, which suits a 50-word voice-over.

---

## 4. What holds attention in a 15 to 25 s explainer reel

This builds on section 4 of `web-premium-motion.md`. New evidence and new rules only.

### 4.1 The first two seconds

Evidence:

- Meta, with Analytic Partners, over 500 ads: return on ad spend was 2.3x higher when the product appears within the first 2 s, over 5x higher when a brand logo is used, and highest when the logo is within the first 2 s. Ads built for sound-off viewing did 4.8x better. https://www.socialmediatoday.com/news/Meta-Shares-Key-Video-Ad-Tips/638814/
- TikTok, with CreatorIQ: most recall impact lands within the first 6 s. Showing a person in the first couple of seconds raised "hooking power" by 50 %. Saying "you" in the first 5 s lifted purchase intent by 128 %. https://www.marketingbrew.com/stories/2023/12/18/pay-attention-to-me-report-shares-brand-tips-for-catching-users-interest-on-tiktok
- Vidmob, 1,678 TikTok ads and 7.3 billion impressions: ads that hook double engagement and lift purchase intent 43 %. The brand as the story's protagonist gave 1.5x hooking power. A product shot on its own in the opening lifted 6 s view-through by 17 %. A logo placed on screen in the opening cut it by 14 %. https://vidmob.com/resource/tiktok-hook-analysis
- Preprint, 46,605 TikTok hooks: curiosity gaps and urgency beat direct instruction ("how to") in most categories. Emotional hooks are rare (about 3 %) but drive more comments and shares. Hook length norms differ by category, about 9 words in news. https://sciety.org/articles/activity/10.31235/osf.io/rj2mz_v1
- The common claim that "71 % decide in 3 s" has no primary source that we could find. Do not cite it.

Rules for us:

1. Frame 1 shows the device and the problem at once: the alert, the receipt line, the search bar with the worry typed in. No logo sting, no fade from black.
2. Put the product world (an inbox, an envelope) in the first 2 s, but keep the logo small or absent until the end. Meta and Vidmob disagree on logos; the safe middle is brand colour and the mail object early, logo late.
3. We have no people, so use a stand-in: a character (the envelope, the pet, the little manual figure) or direct address. The voice-over should say "you" or "your" within the first 5 s.
4. Open with a curiosity gap or urgency, not "how to": "Your emails are landing here" beats "How to improve deliverability".
5. Keep the hook line to 6 to 9 words.

### 4.2 Pattern interrupts

- Blog claims put high-performing Shorts at one cut every 2 to 4 s, and pattern interrupts every 4 s at 58 % retention versus 41 % for static talking heads. These have no published method. Treat as direction. https://blog.hubspot.com/marketing/short-form-video-psychology quotes about 4 s per shot in modern short-form.
- TikTok's own guidance lists music, dynamic transitions, movement, text overlays and emoji as attention triggers, and a hook, body and close structure. https://www.wpromote.com/blog/social-media-marketing/tiktok-creative-best-practices/

Rules for us:

1. Something must change every 2 to 3 s. In a device format the change does not need a cut: a new notification, a new receipt line, a tile flip and a timer tick all count.
2. Plan one big interrupt near the middle (8 to 11 s): the turn from problem to fix. Make it physical: the receipt is torn off, the slot machine is replaced, the swipe clears the lock screen, the rewind in choose-path.
3. Never more than 4 s without a visual event, and never two big interrupts in a row.

### 4.3 Reveal timing

- In timed quizzes the answer should appear the instant the timer hits zero. Even half a second of dead air weakens the tension. Aim for the "just made it" feeling. Short 3 to 5 s timers suit Reels and Shorts; long timers on hard questions cause drop-off. https://typito.com/blog/why-timers-in-trivia-videos-work-and-how-to-use-them-well/
- Duolingo's motion principles include "don't bury the payoff" and finding a rhythm. https://blog.duolingo.com/streak-milestone-design-animation
- Tier-list guidance: rank the first two or three items in the first 15 s of a longer video, so the format proves itself early (vendor guidance). https://blog.youtube/culture-and-trends/tier-list/ explains why the format engages.

Rules for us:

1. Reveal the problem by 3 s, the turn by 10 s, the payoff by 15 to 16 s.
2. Let the payoff hold for at least 1.5 s before the end card.
3. Land reveals on a sound hit and a single-frame visual change, not a slow fade.

### 4.4 Loopable endings

- YouTube's 2021 Shorts Report advised making the ending flow into the beginning. Match first and last frames, and loop the audio too or cut it. https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts
- Since 31 March 2025, Shorts views count replays with no minimum watch time. Average percentage viewed can exceed 100 % when people rewatch. (Same source.)
- Instagram ranks on watch time, likes per reach and sends per reach; sends correlate most with reach. https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/

Rules for us:

1. Make the last 10 frames match frame 1 in layout and colour: the lock screen returns to the same clock, the zoom lands back on the same laptop, the receipt printer is ready to print again.
2. End the voice-over 0.5 s before the last frame so the loop seam is silent, and choose music that loops on the bar.
3. Plan one "send this to a teammate" moment: a line that names a mistake a colleague makes. Sends drive Instagram reach.

### 4.5 On-screen text density

- Subtitle reading speed: 12 to 17 characters per second is the common comfort range; studio specs cap at about 18; most subtitlers work at 10 to 16. https://blog.amara.org/2024/10/17/crafting-accessible-subtitles-the-critical-role-of-characters-per-second-cps/
- Design for sound off (Meta, 4.8x). Captions are near universal in top-spend ads (AppLovin review, 95 %). https://ecomm.applovin.com/p/eTj7PLZMVe5leX/Video-Best-Practices

Our maths: 50 words in 20 s is 2.5 words per second, about 15 characters per second. That is already at the top of the comfort range. So:

1. On-screen text must be a subset of the voice-over, never a second message.
2. At most 3 to 6 words on screen per beat, one idea per beat, and a 7-word ceiling.
3. Hold time for any text: words divided by 3, plus 0.5 s, and never under 1 s.
4. Numbers beat words: "41 %" reads in a glance.
5. In device formats, the device already carries text (receipt lines, labels). Do not add captions on top. Pick one text layer.

### 4.6 A 20 s beat template (600 frames, 50 words)

| Beat | Time | Frames | Words | Job |
|---|---|---|---|---|
| Hook | 0 to 2 s | 0 to 60 | 6 to 8 | device and problem in frame 1, "you" in the line |
| Problem | 2 to 8 s | 60 to 240 | 12 to 14 | three escalating state changes, about 2 s each |
| Turn | 8 to 10 s | 240 to 300 | 3 to 5 | one physical interrupt |
| Fix | 10 to 16 s | 300 to 480 | 15 to 18 | three mechanisms, about 2 s each, same device |
| Payoff | 16 to 18 s | 480 to 540 | 4 to 5 | the inbox moment, held |
| End | 18 to 20 s | 540 to 600 | 0 to 3 | logo inside the device; last frames match frame 1 |

---

## 5. Claymation and the clay look in code

Why our clay can be improved: CG clay that moves smoothly at 30 fps with clean surfaces reads as plastic. Real stop motion reads as clay because of stepped timing, surface boil, fingerprints, soft light and small errors. Aardman's directors say they do not want perfect models; animators are told to be rougher so the audience is reminded of the craft. https://www.bfi.org.uk/features/stop-motion-imperfection-why-animation-needs-human-touch and https://awn.com/animationworld/aardman-50-inside-clay-felt-and-fingerprints

### 5.1 Timing: step on twos

- Spider-Verse was mostly animated on twos, which the team called an "almost stop-motion" movement, and they switched between ones and twos per shot. https://www.cgspectrum.com/blog/spider-man-into-the-spider-verse-how-they-got-that-mind-blowing-look
- The Lego Movie removed motion blur to sell the stop-motion feel, and only faked blur on very fast moves. https://www.motionpictures.org/2014/02/how-the-lego-movie-got-its-stop-motion-look/
- Henry Selick shot Wendell & Wild on twos and sometimes threes. (BFI link above.)
- School of Motion's claymation tutorial animates at 12 fps and keys nearly every frame by hand. https://www.schoolofmotion.com/tutorials/claymation-cinema-4d

In Remotion at 30 fps:

1. Drive every animated value from a stepped frame: `const f = Math.floor(frame / 2) * 2` for twos (15 poses per second). Use threes (10 per second) for slow, heavy moves.
2. Keep the camera on ones only if it moves very slowly; otherwise step it too. A smooth camera over stepped puppets looks like CG.
3. No motion blur. Use a smear or a stretched pose on the one fast frame instead.
4. Use uneven spacing: a few sharp moves and a slow final settle. Avoid perfect ease curves.

### 5.2 Boil: the surface changes every pose

- A procedural clay tool for Blender uses a "frame step" setting: the noise seed changes only every N frames to create the stop-motion effect, and the bump and displacement steps must match. https://superhivemarket.com/products/kin-klei/docs
- A Unity clay project displaces vertices by noise and uses a fingerprint texture to change normal and smoothness. https://zar67.github.io/Portfolio/assets/ClayRendering/ClayRendering-Report.pdf

In code:

1. Vertex displacement with 3D noise, amplitude about 0.5 to 1.5 % of the object radius, re-seeded once per held pose (every 2 frames), never per frame.
2. Use the same seed for the bump map so surface marks and silhouette boil together.
3. Keep big shapes stable; only the fine surface boils. If the whole silhouette swims, it looks like jelly.

### 5.3 Fingerprints and tool marks

- Do not overuse or repeat fingerprints; break them up so the clay looks handled many times; add noise to roughen. https://www.creativebloq.com/3d/4-steps-digitally-perfecting-look-clay-111413374
- School of Motion stacks noise layers for grooves, grit and dents; copies the displacement into bump with the big shapes removed; and puts the same layer into diffusion at about 50 % so recesses look duller. (Link in 5.1.)
- A ready TSL "rough clay" texture (noise plus Voronoi with bump and curvature) exists for three.js. https://app.unpkg.com/tsl-textures@3.0.4/files/src/rough-clay.js

Procedural fingerprint recipe (normal map or bump):

1. For each print, pick a random UV centre, an elliptical mask about 1.5 cm on screen-scale, and a random angle.
2. Ridges: `sin(distance_from_centre * 40 + noise * 3)` inside the mask, faded at the edge.
3. Scatter 3 to 8 prints per object, with different scale and strength. Overlap some.
4. Add tool marks: 2 or 3 long shallow grooves along the form (a modelling tool drag), plus fine grit noise everywhere.
5. Re-seed the grit with the boil; keep prints fixed, since real prints stay until the animator touches that spot again.

### 5.4 Material and subsurface

- three.js `MeshPhysicalMaterial` now has `diffuseRoughness` (0 to 1), which uses the EON rough-diffuse model and "produces the flatter appearance and enhanced backscattering of rough diffuse surfaces such as clay". https://threejs.org/docs/pages/MeshPhysicalMaterial.html.md
- Clay is matte with a faint waxy sheen: School of Motion uses a wide, very low specular, no reflection, and fakes subsurface by copying the colour into luminance at low strength. (Link in 5.1.)
- Pixar's clay-like ooze work used path-traced subsurface for a "murky" look. https://graphics.pixar.com/library/ElioOozeControl/paper.pdf

Starting values (to tune by eye):

- `diffuseRoughness` 0.7 to 1.0, `roughness` 0.65 to 0.8, `metalness` 0.
- `specularIntensity` 0.2 to 0.35; `sheen` 0.1 to 0.25 with `sheenRoughness` 0.8 and a sheen colour a little lighter than the base.
- Fake subsurface cheaply: `emissive` set to the base colour at 4 to 8 % intensity, which lifts shadow areas like light passing through. Real `transmission` with `thickness` is costly and reads as glass if pushed.
- Always set an environment map, as the docs advise.

### 5.5 Light and shadow

- Clay renders rely on soft shadows, a hemisphere light, an environment and some subsurface. https://forum.babylonjs.com/t/how-to-achieve-a-clay-render-look/19953?page=2
- drei offers `AccumulativeShadows` with `RandomizedLight` for soft baked-looking shadows, `SoftShadows` (PCSS, size about 25, samples about 10) and `ContactShadows`. https://npmjs.com/package/@react-three/drei
- School of Motion: three soft lights with area shadows, global illumination and ambient occlusion, a seamless backdrop with subtle noise, subtle grain and simulated light flicker in post.

In code: one large soft key from above-front, a warm bounce, a cool fill from the hemisphere light, ambient occlusion on, contact shadows under every object. Add light flicker: change exposure by plus or minus 1.5 to 3 % per held pose, seeded, as real stop-motion sets do.

### 5.6 Squash, stretch and wobble

- Squash and stretch keeps volume: when it stretches it gets thinner. https://en.wikipedia.org/wiki/Squash_and_stretch and https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- School of Motion: a long vertical stretch on a fall, flattened on impact, and point-level pushes on single keys.

In code: `scaleY = s`, `scaleX = scaleZ = 1 / Math.sqrt(s)`. Clay should over-squash on contact (s about 0.7) and settle without bouncing back to perfect; leave a slight permanent dent. Add a small random shape wobble between poses (0.5 to 1 % on one axis).

### 5.7 Miniature look (tilt-shift)

- three.js ships a two-pass tilt-shift blur (`HorizontalTiltShiftShader`, `VerticalTiltShiftShader`, 9 samples, sigma 2.7, `r` sets the focus line). https://threejs.org/docs/pages/module-VerticalTiltShiftShader.html
- The pmndrs postprocessing library has a ready `TiltShift` effect. https://react-postprocessing.docs.pmnd.rs/effects/tilt-shift
- Miniature recipe: high camera angle, narrow focus band through the subject, slightly raised saturation and contrast. https://en.wikipedia.org/wiki/Tilt%E2%80%93shift_photography

### 5.8 Palette

There is no official plasticine palette. A working set based on what reads as modelling clay: slightly muted, warm-biased, never neon, never pure white or black.

- Terracotta #C8553D, mustard #E1A93B, teal #2F8F83, sky #7DB7D9, cream #F2E6D0, plum #6B3E5E, moss #7A9A4A, set floor in warm grey felt #8C8376.
- Mixed-colour streaks (two clays kneaded together) on a few props sell the material.

### 5.9 CSS and SVG route (2D clay)

If three.js is too heavy for a shot: shade blobs with radial gradients, add an SVG `feTurbulence` plus `feDisplacementMap` on the outline with the `seed` switched every 2 frames (boil), add `feDiffuseLighting` from a noise bump for surface relief, and a soft offset shadow. Filters are costly on big areas; limit the filtered region. https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/ and https://css-tricks.com/?p=311126

### 5.10 Checklist for the clay skill

1. Stepped on twos, no motion blur.
2. Boil re-seeded per pose, small amplitude.
3. Fingerprints scattered, not repeated; grit; one or two tool drags.
4. Matte material with high diffuse roughness, faint sheen, faked subsurface.
5. Soft key, contact shadows, ambient occlusion, light flicker.
6. Volume-keeping squash; contacts leave dents.
7. Uneven camera keys; optional tilt-shift.
8. Muted warm palette; felt or card floor.

---

## 6. Cut paper, collage and zine

Why these can be improved: digital collage often moves too smoothly, has one uniform drop shadow and perfect edges. Real paper animation is stepped, jittery, layered and textured.

### 6.1 Timing and jitter

- Posterise to 12 fps for the collage feel; freeze frames for dramatic pauses. https://photography.tutsplus.com/articles/collage-animation-in-after-effects--cms-93666
- Torn paper looks are paired with "choppier, reduced-frame-rate motion". https://blog.videobolt.net/post/top-motion-graphics-trends-2026

In Remotion: step on threes (10 poses per second) for zine, on twos for collage. Each held pose gets a seeded jitter: position plus or minus 1 to 2 px, rotation plus or minus 0.3 to 0.6 degrees. The jitter is per piece, not per scene, so pieces never move in perfect sync.

### 6.2 Paper texture

- Put a paper texture under the art at low opacity, and alternate several paper textures over time so the sheet seems to change between frames. https://community.adobe.com/t5/after-effects-discussions/after-effects-tutorial-how-to-make-a-cardboard-cutout-animation/m-p/9286468/highlight/true
- In code: three or four grain variants from `feTurbulence` (`type="fractalNoise"`, high `baseFrequency`, low opacity, `multiply` blend), swapped every held pose. Give each paper type its own colour and grain (newsprint grey and coarse, card smooth, kraft brown and fibrous).

### 6.3 Edges

- Roughen edges rather than leaving clean vector cuts (one tutorial uses a Roughen Edges border of 45 and scale 76). https://medium.com/@MilesOfRoses/create-a-paper-cut-out-animation-with-after-effects-e4891f6aba95
- A white drop shadow suggests a cut paper edge. (Tuts+ link above.)
- In code: an SVG `feTurbulence` plus `feDisplacementMap` with a small `scale` (2 to 6 px) on the mask edge. For torn edges, add a lighter, irregular 2 to 4 px strip along one side to show the white paper core. Displacement can pixelate hard edges; a tiny blur first fixes it. https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/

### 6.4 Shadows and lift

- Duplicate each piece as its own shadow layer below it; when a piece lifts, scale it up and push the shadow further at the same time. (Medium and Tuts+ links above.)
- Stack several subtle shadows to fake occlusion, rather than one hard drop shadow. https://community.adobe.com/questions-529/paper-animation-music-video-39460

In code: two shadows per piece, a tight dark one (1 to 2 px offset, little blur) and a wide soft one (6 to 14 px, 20 to 30 % opacity). Lift equals scale 1.00 to 1.04 plus the soft shadow growing in offset and blur.

### 6.5 Collage grammar

- Tape strips and stickers to cover joins; grayscale photo-like cutouts with one colourful element; flat colour sunbursts behind figures. (Tuts+ link above.)
- Use a single "movement" null so the collage pans as one board, with pieces parented to it. (Same source.)

### 6.6 Print artefacts for zine and riso

- Misregistration: duplicate colour layers offset 2 to 4 px, blended with `mix-blend-mode: multiply`; grain from `feTurbulence`. https://chrislemke.github.io/website_designs/examples/Risograph.html
- Real riso animation is printed, scanned and adjusted frame by frame; the shifting, merging colour is the point. https://www.itsnicethat.com/articles/hiromu-oka-animation-130422 and https://www.itsnicethat.com/articles/dtan-studio-graphic-design-discover-230725
- Photocopy grit, halftone, ink bleed and Xerox noise define the zine look. https://contra.com/p/3ZZeqMbF-fractured-signals-a-zine-project

In code: re-roll the misregistration offset per held pose (small, 1 to 3 px) so the inks "breathe"; halftone with a repeating radial-gradient dot pattern masked by luminance; photocopy by thresholding to two tones and adding toner speckle.

### 6.7 Depth

- Lotte Reiniger shot back-lit cut-outs on layered glass planes for depth. https://en.wikipedia.org/wiki/Lotte_Reiniger
- In code: three to five planes at different depths, with parallax on camera moves and a little blur on the far plane.

### 6.8 Checklist for paper-zine and retro-collage

1. Stepped on twos or threes, per-piece seeded jitter.
2. Swapping paper grain per pose; different paper types.
3. Rough and torn edges with a visible paper core.
4. Two-layer shadows; lift with scale and shadow together.
5. Tape, stickers and one accent colour.
6. Misregistration that breathes; halftone and photocopy texture.
7. Layered planes with parallax.

---

## 7. Exploded-view animation

Why it can be improved: explodes that send parts in many directions, with no fixed reference and labels that appear too fast, look busy and teach nothing.

### 7.1 Story first

- Decide the one point the explode makes. A cinematic separation is not an assembly instruction; it may reorder parts for clarity but must not suggest a wrong mechanism. Show only the detail that supports the point. https://xo3d.co.uk/resources/3d-animation/product-animation/exploded-animations/

For Mail Infra, the object is an email (or a sending setup) split into layers: envelope, From and Return-Path headers, SPF, DKIM and DMARC records, the sending domain, the inbox account, the warm-up history. Pick three layers per reel, not all of them.

### 7.2 Direction and order

- One main direction for most parts, an optional slight arc; one stable reference part; deliberate spacing; no parts flying in unrelated directions or clipping. (xo3d link above.)
- Group parts that move together (screws in one panel move as one). https://www.keyshot.com/blog/creating-an-exploded-view-animation-with-keyshot
- Stagger choices: inside-out ("ring peel", centre to edges) to reveal; outside-in ("pressurize", edges to centre) to assemble; reassemble all at once with no stagger. https://dev.epicgames.com/documentation/twinmotion/the-exploder-tool-in-twinmotion
- Plan from the assembled state backwards. https://maverickframe.com/lead-magnets/roadmap/en/3d-assembly-animation.pdf

For 9:16: a horizontal explode leaves the frame. Explode vertically, so layers stack up the tall frame. This is a natural fit for our format.

### 7.3 Camera

- Move the camera with the separation so key parts are seen at the right moment; angle parts toward the camera; a vertical crop may need its own camera. (xo3d.)
- A slow orbit during the hold adds depth. (KeyShot.)

In code: a three-quarter view from slightly above, a slow 10 to 20 degree orbit during the explode, and a push-in on the part being named.

### 7.4 Labels

- Labels need space and hold time; plan the camera for them before animating; labels should point at specific information. (xo3d.)
- Trails (thin lines from a part to where it came from) show how parts relate. https://help.autodesk.com/cloudhelp/2014/ENU/Inventor/files/GUID-AFE76C83-4208-45D9-80AA-B893A6577843.htm

In code: one label per voice-over beat, never all at once. A dot anchor on the part, a leader line that draws on in 6 to 8 frames, then the text. Hold each label at least 1.5 s (words divided by 3, plus 0.5 s). Dim the other parts to 40 % while a label is up.

### 7.5 Timing

- Typical exploded shots run 4 to 10 s; shorter feels abrupt; labelled versions need longer. Check pacing in a rough pass first. (xo3d.)

For a 20 s reel: assembled object 0 to 2 s, explode 2 to 4 s (staggered 3 to 4 frames per part), three labelled holds of about 3 s each (4 to 13 s), the fix (a missing layer slides into place) 13 to 16 s, reassemble together with no stagger 16 to 18 s, end card 18 to 20 s.

### 7.6 Checklist for exploded-view

1. One point; three layers.
2. Vertical axis; one fixed reference part; even spacing.
3. Inside-out to reveal, all at once to reassemble.
4. Camera moves with the explode; slow orbit on holds.
5. One label at a time, leader line, 1.5 s minimum hold, others dimmed.
6. Every visible part modelled to close-up quality.

---

## 8. Sources

Trend reports

- https://blog.videobolt.net/post/top-motion-graphics-trends-2026
- https://graphicdesignjunction.com/2026/01/video-and-motion-creative-trends-2026/
- https://www.cepic.org/post/envato-launches-its-creative-trends-2026-series-the-future-of-design-music-filmmaking-and-more
- https://www.linearity.io/blog/motion-design-trends/
- https://motionographer.com/2025/01/02/25-for-2025-the-motionographers-crystal-ball-motion-design-predictions-part-2/
- https://blog.adobe.com/en/publish/2025/12/09/four-creative-trends-define-marketing-2026
- https://pixflow.net/blog/2025-motion-design-trends/
- https://studio2am.co/blogs/news/raw-by-design-how-brutalism-is-reshaping-the-visual-language-of-digital-assets-in-2026
- https://motionographer.com/2025/12/08/the-motion-awards-2025-winners/
- https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design

Formats and references

- https://motion.dev/tutorials/react-notifications-stack
- https://jitter.video/template/simple-notification-ios/
- https://itsnicethat.com/articles/co-op-owned-by-you-right-by-you-vccp-blinkink-sam-gainsborough-advertising-animation-230724
- https://contra.com/p/66r67e6R-lifelike-receipt-printer-with-rive-and-framer
- https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped
- https://newsroom.spotify.com/tag/brand-design/
- https://www.unwomen.org/en/news/stories/2013/10/women-should-ads
- https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/managing-contribution-settings-on-your-profile/viewing-contributions-on-your-profile
- https://www.cadasio.com/post/designing-assembly-instructions-without-words
- https://archcreative.co.uk/project/ikea-finance-services/
- https://www.fastcompany.com/3052604/how-ikea-designs-its-infamous-instruction-manuals
- https://arun.is/blog/flight-safety-cards/
- https://nautil.us/how-graphic-design-can-make-flying-just-a-little-bit-safer-235014
- https://www.wpromote.com/blog/social-media-marketing/tiktok-creative-best-practices/
- https://developer.apple.com/design/human-interface-guidelines/onboarding
- https://blog.duolingo.com/streak-milestone-design-animation
- https://www.gamesradar.com/the-secret-art-of-the-video-game-loading-screen-and-why-they-wont-be-going-away-anytime-soon
- https://typito.com/blog/why-timers-in-trivia-videos-work-and-how-to-use-them-well/
- https://typito.com/blog/trivia-video-ideas-formats/
- https://blog.youtube/culture-and-trends/tier-list/
- https://izea.com/resources/brands-wordle/
- https://www.sportsvideo.org/2026/06/09/designing-the-modern-scorebug-how-broadcast-graphics-teams-are-rethinking-the-most-important-element-on-screen/
- https://www.lifeinside.io/insights/how-to-create-a-choose-your-own-adventure-video
- https://vimeo.com/201150328
- https://motionographer.com/tag/infinite-zoom/
- https://motionographer.com/2018/02/23/cnn-colorscope-pink/
- https://www.dandad.org/work/d-ad-awards-archive/honda-paper
- https://www.creativebloq.com/creative-inspiration/advertising/britboxs-mesmerising-14-hour-ad-shows-the-history-of-filmmaking-techniques-in-a-single-take
- https://www.maxon.net/en/article/when-a-little-nudge-makes-a-big-impact
- https://www.thisiscolossal.com/2018/08/tink-animation/
- https://www.remotion.dev/docs/resources
- https://dribbble.com/Nadezhda_C
- https://pudding.cool/resources
- https://data.europa.eu/apps/data-visualisation-guide/scrollytelling-introduction
- https://www.itsnicethat.com/articles/hiromu-oka-animation-130422
- https://www.itsnicethat.com/articles/dtan-studio-graphic-design-discover-230725
- https://chrislemke.github.io/website_designs/examples/Risograph.html
- https://trends.daisyui.com/trend/chrome-liquid-metal/
- https://eyeondesign.aiga.org/the-futuristic-gleam-of-liquid-metal-is-everywhere-right-now-heres-why/
- https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/
- https://shaders.paper.design/dithering
- https://tympanus.net/codrops/2026/04/10/the-exat-microsite-pushing-a-typography-showcase-to-new-creative-extremes/
- https://css-tricks.com/?p=311126
- https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations
- https://renderman.pixar.com/stories/the-making-of-cardboard
- Wikipedia format pages: Spreadsheet, Nutrition facts label, Patch (computing), Postmark, Postage stamp, Museum label, Kahoot!, Tier list, Wordle, Crossword, Slot machine, Wheel of Fortune, Vending machine, Claw crane, Tamagotchi, Trading card, Ace Attorney, Tarot, Choose Your Own Adventure, Droste effect, Rube Goldberg machine, Isometric video game graphics, Turn-by-turn navigation, Boarding pass, Stock ticker, Ticker tape, Cutaway drawing, Heist film, Mockumentary, Risograph, Y2K aesthetic, Dither, Squigglevision, Wayang kulit, Origami, Loading screen (all under https://en.wikipedia.org/wiki/)

Structure and attention

- https://www.socialmediatoday.com/news/Meta-Shares-Key-Video-Ad-Tips/638814/
- https://www.marketingbrew.com/stories/2023/12/18/pay-attention-to-me-report-shares-brand-tips-for-catching-users-interest-on-tiktok
- https://vidmob.com/resource/tiktok-hook-analysis
- https://sciety.org/articles/activity/10.31235/osf.io/rj2mz_v1
- https://blog.hubspot.com/marketing/short-form-video-psychology
- https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts
- https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/
- https://blog.amara.org/2024/10/17/crafting-accessible-subtitles-the-critical-role-of-characters-per-second-cps/

Clay

- https://www.bfi.org.uk/features/stop-motion-imperfection-why-animation-needs-human-touch
- https://awn.com/animationworld/aardman-50-inside-clay-felt-and-fingerprints
- https://www.cgspectrum.com/blog/spider-man-into-the-spider-verse-how-they-got-that-mind-blowing-look
- https://www.motionpictures.org/2014/02/how-the-lego-movie-got-its-stop-motion-look/
- https://www.schoolofmotion.com/tutorials/claymation-cinema-4d
- https://superhivemarket.com/products/kin-klei/docs
- https://zar67.github.io/Portfolio/assets/ClayRendering/ClayRendering-Report.pdf
- https://www.creativebloq.com/3d/4-steps-digitally-perfecting-look-clay-111413374
- https://app.unpkg.com/tsl-textures@3.0.4/files/src/rough-clay.js
- https://www.blendernation.com/2024/01/04/creating-a-procedural-clay-material-in-blender-4-0/
- https://threejs.org/docs/pages/MeshPhysicalMaterial.html.md
- https://graphics.pixar.com/library/ElioOozeControl/paper.pdf
- https://forum.babylonjs.com/t/how-to-achieve-a-clay-render-look/19953?page=2
- https://npmjs.com/package/@react-three/drei
- https://threejs.org/docs/pages/module-VerticalTiltShiftShader.html
- https://react-postprocessing.docs.pmnd.rs/effects/tilt-shift
- https://en.wikipedia.org/wiki/Squash_and_stretch
- https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- https://en.wikipedia.org/wiki/Tilt%E2%80%93shift_photography
- https://en.wikipedia.org/wiki/Plasticine

Paper, collage and zine

- https://photography.tutsplus.com/articles/collage-animation-in-after-effects--cms-93666
- https://medium.com/@MilesOfRoses/create-a-paper-cut-out-animation-with-after-effects-e4891f6aba95
- https://community.adobe.com/t5/after-effects-discussions/after-effects-tutorial-how-to-make-a-cardboard-cutout-animation/m-p/9286468/highlight/true
- https://community.adobe.com/questions-529/paper-animation-music-video-39460
- https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence
- https://contra.com/p/3ZZeqMbF-fractured-signals-a-zine-project
- https://en.wikipedia.org/wiki/Lotte_Reiniger

Exploded view

- https://xo3d.co.uk/resources/3d-animation/product-animation/exploded-animations/
- https://www.keyshot.com/blog/creating-an-exploded-view-animation-with-keyshot
- https://dev.epicgames.com/documentation/twinmotion/the-exploder-tool-in-twinmotion
- https://maverickframe.com/lead-magnets/roadmap/en/3d-assembly-animation.pdf
- https://help.autodesk.com/cloudhelp/2014/ENU/Inventor/files/GUID-AFE76C83-4208-45D9-80AA-B893A6577843.htm

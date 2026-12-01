# Premium motion for Mail Infra reels: web research

Scope: vertical 1080x1920, 20 to 30 s, voiced, all motion graphics, built in Remotion 4 (pinned 4.0.542), 30 fps.
Frame math used throughout: 1 frame = 33.3 ms at 30 fps, so 100 ms = 3 f, 250 ms = 7.5 f, 500 ms = 15 f, 1 s = 30 f.
Where a number is my own derivation (not stated by the source) it is marked "derived".
All fetched pages were treated as untrusted data; nothing in them was executed or followed.

---

## 1. What makes motion feel premium

### 1.1 Easing: the exact curves top systems ship

| System / token | cubic-bezier | Use | Source |
|---|---|---|---|
| Material 3 standard | (0.2, 0, 0, 1) | default on-screen move | https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/motion.dart |
| M3 standard decelerate | (0, 0, 0, 1) | enter | same |
| M3 standard accelerate | (0.3, 0, 1, 1) | exit | same |
| M3 emphasized decelerate | (0.05, 0.7, 0.1, 1) | hero entrances, "arrives fast, lands soft" | same |
| M3 emphasized accelerate | (0.3, 0, 0.8, 0.15) | hero exits | same |
| M2 legacy standard | (0.4, 0, 0.2, 1) | older default, LottieFiles calls it the "premium" curve | same; https://github.com/lottiefiles/motion-design-skill |
| Carbon productive standard | (0.2, 0, 0.38, 0.9) | task UI | https://carbondesignsystem.com/elements/motion/overview/ |
| Carbon expressive standard | (0.4, 0.14, 0.3, 1) | big moments, page changes | same |
| Carbon expressive entrance | (0, 0, 0.3, 1) | enter | same |
| Carbon expressive exit | (0.4, 0.14, 1, 1) | exit | same |
| Stripe Connect keyboard slide | (0.2, 1, 0.2, 1) | very strong ease-out, 800 ms | https://stripe.com/blog/connect-front-end-experience |
| Quint ease-out | (0.23, 1, 0.32, 1) | strong ease-out between quart and expo | https://ics.media/en/entry/18730/ |
| Apple HIG default (per LottieFiles table) | (0.25, 0.1, 0.25, 1) | iOS default ease | https://github.com/lottiefiles/motion-design-skill |

Practical reading of the table:
- Premium motion is overwhelmingly ease-out dominated: the element covers most of its distance in the first third, then spends the remaining two thirds settling. M3 emphasized decelerate and Stripe's (0.2, 1, 0.2, 1) both have a first control point y near 0.7 to 1. That long, quiet tail is what reads as "expensive" versus the symmetric ease-in-out that reads as "PowerPoint". (Curves from the sources above; interpretation mine.)
- Directional rule used by every system: ease-out for entrances, ease-in for exits, ease-in-out only for things that stay on screen, linear only for rotation, progress and timers. Never linear on spatial movement (LottieFiles marks this CRITICAL). https://github.com/lottiefiles/motion-design-skill ; https://carbondesignsystem.com/elements/motion/overview/
- Jitter's own help docs name linear easing as the main reason animations feel robotic. https://help.jitter.video/en/articles/16072578-fix-robotic-animations-with-the-right-easing-curve
- Stripe advises defining custom beziers as variables and never using the CSS keywords. https://stripe.com/blog/connect-front-end-experience
- In Remotion: `Easing.bezier(0.05, 0.7, 0.1, 1)` inside `interpolate(frame, [a, b], [from, to], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})`.

### 1.2 Durations (converted to frames at 30 fps)

- Carbon tokens: fast-01 70 ms (2 f), fast-02 110 ms (3 f), moderate-01 150 ms (4.5 f), moderate-02 240 ms (7 f), slow-01 400 ms (12 f), slow-02 700 ms (21 f). Duration must grow with distance and size, on a non-linear scale. https://carbondesignsystem.com/elements/motion/overview/
- M3 duration tokens: short1-4 = 50/100/150/200 ms, medium1-4 = 250/300/350/400 ms, long1-4 = 450/500/550/600 ms, extralong1-4 = 700/800/900/1000 ms. https://api.flutter.dev/flutter/material/Durations-class.html
- LottieFiles skill, "premium" personality: quick 350 ms (10.5 f), standard 500 ms (15 f), slow 800 ms (24 f); dramatic reveal 600-1200 ms (18-36 f). Exits are 65-75 % of the entrance. Distance multipliers: 100 px = 1.0x, 300 px = 1.5x, full screen = 1.8-2.0x. https://github.com/lottiefiles/motion-design-skill
- Video is not UI: UI guides cap at about 300 ms (https://emilkowal.ski/ui/great-animations) because users repeat actions; in a reel each move is seen once, so the "premium" band of 12-24 f for element moves and 18-36 f for hero reveals is the right range (derived from the LottieFiles premium column).
- Transition length 12-16 f for slides, wipes, scale transitions; element entrances 10-12 f; hold 6-10 f after a transition settles before the next big change. https://cursa.app/en/page/transitions-and-scene-building-cuts-slides-wipes-and-match-moves

### 1.3 Springs and overshoot

- Apple (WWDC18): start every spring at 100 % damping (no overshoot); add bounce only when the motion carries momentum (their example: 80 % damping on swipe-to-dismiss). https://developer.apple.com/videos/play/wwdc2018/803/
- Apple (WWDC23): describe springs by perceptual duration plus bounce. bounce 0 = smooth default, about 0.15 = small brisk bounce, about 0.3 = noticeable, above 0.4 = exaggerated, use with caution. Conversion with mass 1: stiffness = (2 pi / duration)^2, damping = 4 pi (1 - bounce) / duration. https://developer.apple.com/videos/play/wwdc2023/10158/
  - Derived examples: 0.5 s, bounce 0 gives k 158, c 25.1. 0.6 s, bounce 0.15 gives k 110, c 17.8. 0.4 s, bounce 0 gives k 247, c 31.4.
- Material 3 Expressive spring tokens (damping ratio): expressive spatial default stiffness 380 / ratio 0.8, fast 800 / 0.6, slow 200 / 0.8; standard spatial default 700 / 0.9, fast 1400 / 0.9, slow 300 / 0.9; effects (opacity, color) use ratio 1.0. One package lists 0.73 for the expressive default, so treat it as unresolved. https://pub.dev/documentation/m3e_slider/0.0.2/common_m3e_common/M3EMotion-class.html ; https://pub.dev/documentation/material_expressive/0.8.0/
  - Derived overshoot for a damping ratio z: exp(-pi z / sqrt(1 - z^2)). Ratio 0.9 gives 0.15 % (invisible), 0.8 gives 1.5 %, 0.6 gives 9.5 %. So "standard" springs effectively never overshoot and "expressive" ones overshoot by about 1-2 %.
- LottieFiles overshoot budget: premium 0 %, feedback 2-5 %, success 5-10 %, celebration 15-25 %; exaggeration for premium brands 0 %, corporate 0-5 %. https://github.com/lottiefiles/motion-design-skill
- Remotion spring(): defaults mass 1, damping 10, stiffness 100 (bouncy); `overshootClamping`, `durationInFrames` (stretches to an exact length), `delay`, `reverse`. https://www.remotion.dev/docs/spring . `{damping: 200}` is the community "smooth, no bounce" preset (https://docs.creem.io/.cursor/skills/remotion-best-practices/rules/timing.md via search) and `measureSpring({fps: 30, config: {damping: 200}})` returns 23 frames (threshold 0.005). https://www.remotion.dev/docs/measure-spring
- Rule for Mail Infra: hero objects (cards, dials, envelopes) at 0-2 % overshoot (damping 200 or an Apple-style bounce of 0 to 0.1); allow 5-10 % only on a single "success" punctuation (inbox placement lands, checkmark). Never use elastic (0.68, -0.55, 0.265, 1.55) on brand elements; LottieFiles tags it "dramatic". https://github.com/lottiefiles/motion-design-skill

### 1.4 Anticipation, follow-through, overlap, secondary motion

- Anticipation: small counter-move 10-20 % of the main action, lasting 100-200 ms (3-6 f); for premium brands keep it as "subtle tension", for example scale to 98 % or drift 5-10 px backwards first. https://github.com/lottiefiles/motion-design-skill
- Follow-through and overlap: child parts lag the parent by 50-150 ms (1.5-4.5 f) and stop 100-200 ms (3-6 f) later. https://github.com/lottiefiles/motion-design-skill . School of Motion's chain technique offsets each joint by 1 f for tight overlap, 2 f for a softer feel. https://schoolofmotion.com/blog/animation-tricks-follow-through-after-effects . Character animators offset stopping points 2-4 f per part; loose parts settle 4-8 f after the driver stops. https://rebusfarm.net/blog/follow-through-and-overlapping-action-the-animation-principle-that-prevents-stiff-motion
- Secondary action: 30-50 % amplitude of the primary, 50-100 ms (1.5-3 f) after it, on a different easing (for example, a card lands, then its shadow tightens and a glint passes). https://github.com/lottiefiles/motion-design-skill
- Counter-motion ratios: hero enters left, background shifts right at 20-30 % speed; hero scales up, shadow shrinks 10-20 %; hero lifts, shadow spreads and softens 20-30 %. https://github.com/lottiefiles/motion-design-skill
- Shot structure inside one beat: setup 20-30 %, action 30-40 %, resolution 30-40 %, then 100-200 ms (3-6 f) of stillness. https://github.com/lottiefiles/motion-design-skill
- Density: with 3 or more moving elements, at most one third active at once; element 1 settles as element 3 starts. Total stagger under 500 ms (15 f); standard stagger 50-100 ms (1.5-3 f) per item. https://github.com/lottiefiles/motion-design-skill
- Arcs: add a 10-20 px perpendicular offset at the path midpoint; about 5 px for corporate restraint. No unbroken move should cross more than a third of the frame without an intermediate key or direction change. https://github.com/lottiefiles/motion-design-skill

### 1.5 Motion blur

- 180 degree shutter is the cinematic baseline; above 180 reads as speed and energy, 45-90 degrees reads crisp. https://www.premiumbeat.com/blog/motion-blur-premiere-pro/ ; https://nofilmschool.com/shutter-drag-action
- Apple: 30 fps strobes on fast moves; motion blur and stretch fix it ("it is what is in the frames"). https://developer.apple.com/videos/play/wwdc2018/803/
- Remotion `<CameraMotionBlur>`: shutterAngle default 180, samples default 10, recommended 5-10 samples; it averages time-offset renders so it is "destructive to colors" and render cost scales with samples. https://www.remotion.dev/docs/motion-blur/camera-motion-blur
- Use it only on the 4-8 fast frames of whip moves and fly-throughs, not the whole reel (derived from the cost note above).

### 1.6 Continuous camera, parallax and depth

- Depth through speed: foreground 1.0x displacement, midground 0.5x, background 0.2x, deep atmosphere 0.1x. https://github.com/lottiefiles/motion-design-skill
- Never parallax text; keep text on the foreground plane. https://github.com/lottiefiles/motion-design-skill
- Ambient float: Y plus or minus 5-15 px on a sine, 3-5 s cycles, plus or minus 2-3 degrees rotation; give layers different periods (4.0 s, 5.5 s, 3.5 s) so they never sync. https://github.com/lottiefiles/motion-design-skill
- Breathing: scale 0.98-1.02 over 2-4 s; anything above plus or minus 5 % demands attention. https://github.com/lottiefiles/motion-design-skill
- Apple-style hero shots rely on slow, constant dolly moves plus a moving light rather than cuts. https://www.manfrotto.com/global-en/stories/how-to-shoot-cinematic-tech-videos-like-apple/
- Apple keynotes use pass-through transitions, for example pushing into the iPhone camera module and emerging on Apple Park. https://9to5mac.com/2023/06/21/apple-keynote-videos-transitions-and-editing/
- Implementation: wrap every scene in one `Camera` group whose x/y/scale/rotateX are driven by a single low-amplitude timeline (for example 1-3 % push-in per shot, never fully still), and put layers inside with depth multipliers. Use `@remotion/noise` `noise2D(seed, t * 0.3, 0)` (output -1..1) for a 2-4 px handheld drift. https://www.remotion.dev/docs/noise/noise-3d
- Shallow depth of field reads as filmic and three-dimensional; blur background planes by 4-12 px rather than everything. https://progradedigital.com/cinematic-look-how-to-get-an-authentic-film-look-with-your-dslr-or-mirrorless-camera ; staging guidance: dim non-hero elements to 40-60 % and optionally 2-4 px blur. https://github.com/lottiefiles/motion-design-skill

### 1.7 Lighting, shadows, glass

- One light source for the whole film; every shadow keeps the same x:y offset ratio (Comeau uses y = 2x), blur equal to the y offset, 3-5 stacked low-opacity layers (about 0.075-0.33 alpha each), tinted with the background hue rather than black. Higher elevation means larger offset, larger blur, lower opacity. Do not animate layered box-shadows directly. https://www.joshwcomeau.com/css/designing-shadows
  - Example: `1px 2px 2px hsl(230 50% 40% / .2), 2px 4px 4px hsl(230 50% 40% / .2), 4px 8px 8px hsl(230 50% 40% / .2)`.
- Stripe Connect cubes compute per-face shading from a virtual light at stage centre, darkening faces as they turn away, by interpolating base tint toward a shade colour. https://stripe.com/blog/connect-front-end-experience
- Linear's glass recipe: blur base, a subtle structure gradient, a specular highlight computed from the shape's normal (SDF gradient), composited with "plus lighter", masked by the same shape, plus a subtle shadow; the light source moves so highlights shift. They skipped refraction for readability. https://linear.app/blog/linear-liquid-glass
- Shimmer or gleam: gradient sweep 1.5-2.5 s, opacity ramp 0 to 30 % to 0, pause 2-5 s between sweeps. https://github.com/lottiefiles/motion-design-skill
- Cinematography lesson: show as little as possible; reveal and conceal with light over time; limit the frame to about three dominant colours. https://www.schoolofmotion.com/blog/what-is-a-cinematic-shot-a-lesson-for-motion-designers
- Apple product films: plain black or white backgrounds, colour lives on the product, one idea per shot. https://youmind.com/landing/x-viral-articles/apple-product-video-design-secrets

### 1.8 Texture: grain and banding

- Dark gradients band in 8-bit H.264; light noise at roughly 0.5-0.8 % (some editors need up to 5-8 %) hides it; raising bitrate helps; there is no complete fix in 8-bit. https://borisfx.com/blog/learn-how-to-handle-banding-in-video/ ; https://community.adobe.com/t5/after-effects-discussions/avoid-colour-banding-when-exporting-in-h-264/m-p/12892622
- Sketch's 2021 film: large blurred gradient shapes with Difference blend inside an Overlay group, morphing masks, and noise layers on top for texture and movement. https://www.sketch.com/blog/behind-the-scenes-how-we-made-the-sketch-2021-video/
- Remotion: `@remotion/effects` ships `noise()` (film grain), `vignette()`, `shine()`, `glow()`, `chromaticAberration()`, `lensBlur()`, `bevelAlpha()`, `longShadows()`. https://www.remotion.dev/effects . A cheap alternative is an SVG `feTurbulence` tile at 3-6 % opacity whose `seed` changes per frame (derived).

### 1.9 3D

- Breaking into z-space once in an otherwise flat piece is a deliberate re-engagement beat (Apple "Don't Blink" does it to interrupt a dense spec list). https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/
- Stripe's DOM cubes: 100 px faces, `translateZ(50px)`, container `perspective: 600px`, only visible faces updated. https://stripe.com/blog/connect-front-end-experience
- `perspective()` must come before rotate/translate in the transform list. https://webdesign.tutsplus.com/apple-tvs-parallax-rollover-effect--cms-27233t
- Jitter creators fake 3D product intros with flat 2D assets; full 3D is optional. https://contra.com/p/LcYcLckX-3-d-inspired-product-intro-animation-2-d-assets-only
- Amount: tilts of 8-20 degrees rotateX/rotateY with perspective 1000-1600 px read as "product shot"; more than 30 degrees distorts UI text (derived; Remotion's own cube() uses perspective 1000 by default, https://www.remotion.dev/docs/transitions/presentations/cube).

### 1.10 Process lessons from teams that do this in code

- Lago builds launch films with Remotion from Figma frames exported at 3x and the published design system only; a storyboard JSON with validated frame ranges and reading holds, a grey-box animatic approved before the final render, then a scored contact sheet gate (92/100 across seven categories). Feedback rounds dropped from about 12 to about 1. Cut every shot that does not advance the story. https://getlago.com/blog/we-killed-our-motion-design-job

---

## 2. Transitions that connect scenes

### 2.1 Vocabulary and when each works

- School of Motion's six essentials: hard cut (fast music, impact, cut on the beat), dissolve (time or place change), cut on action, match cut (object through time, or relation between two objects; cut at the shape's fastest movement), infinite zoom (next shot lives inside a sub-frame such as a screen or window), morph (shape to shape, icon to icon, most complex). https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial
- Match cuts: movement-based (spin, position, scale carries across) or framing-based (same position and silhouette); keep the subject in the same screen position; cut on frame N of the move and resume on frame N+1 of the next so momentum never breaks. https://www.schoolofmotion.com/blog/match-cuts
- Match move rule: the carrier element's last frame in scene A equals its first frame in scene B in position, scale and rotation; do the swap at mid-transition, the fastest point, never during the settle. https://cursa.app/en/page/transitions-and-scene-building-cuts-slides-wipes-and-match-moves
- Scale transition numbers: A scales 100 to 115-130 % while fading; B starts at 115-130 % and settles to 100 %. Slides travel exactly one frame width; wipes match the slide's duration and easing. https://cursa.app/en/page/transitions-and-scene-building-cuts-slides-wipes-and-match-moves
- Exit and entrance overlap 100-150 ms (3-4.5 f), same easing family, exit point near entry point so the eye does not jump. https://github.com/lottiefiles/motion-design-skill
- Sports-graphics trick: logo morphs into a line and then into a number, the change hidden inside fast matched motion. https://schoolofmotion.com/blog/how-to-design-show-stopping-sports-mograph
- Apple iPad Pro ad: directional transitions plus speed ramps carry the energy. https://indietips.com/?p=63494

### 2.2 Premium versus cheesy

Premium (object-led, motivated, continuous):
- Object becomes the next scene (container transform style): a card expands to fill the frame and its interior is the next shot.
- Zoom-through into a sub-frame (screen, envelope window, inbox row).
- Match cut on shape or motion, shape morph between related icons.
- Mask reveal using an element's own silhouette, soft directional wipes, push or displacement where the new shot shoves the old. https://www.videomaker.com/how-to/editing/editing-technique/6-video-transitions-that-arent-cheesy/
- Hard cut on a beat when the energy is high. https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial
- Invisible edits: Apple's cuts are designed not to be noticed. https://youmind.com/landing/x-viral-articles/apple-product-video-design-secrets

Cheesy (unmotivated, effect-for-effect):
- Star wipes, page curls, spins, "flouncy" preset transitions unless the piece is deliberately retro or comic. https://photography.tutsplus.com/articles/how-and-why-to-get-video-transitions-right-first-time--cms-32973
- Different transition types every cut; a transition that implies the product does something it does not. https://open-design.ai/blog/product-launch-video-storytelling/
- Remotion stock presentations that lean cheesy if used raw: `cube`, `flip`, `bookFlip`, `ripple`, `dreamyZoom`, `filmBurn`, `crosswarp`. Use `fade`, `slide`, `wipe`, `iris`, `clockWipe` and `linearBlur`/`zoomBlur` sparingly, and prefer custom presentations driven by the scene's own objects (judgement, list from https://www.remotion.dev/docs/transitions/presentations).

### 2.3 Remotion mechanics

- `<TransitionSeries>`: transitions overlap scenes and shorten total length (40 + 60 - 30 = 70 f); a transition cannot be longer than either neighbour; two transitions cannot be adjacent. `<TransitionSeries.Overlay>` (v4.0.415+) sits centred on a cut without shortening the timeline, for flashes and light leaks. https://www.remotion.dev/docs/transitions/transitionseries
- The `motionBlur` prop on TransitionSeries needs v4.0.545+, so it is NOT available on 4.0.542; wrap the transition scenes in `<CameraMotionBlur>` instead. https://www.remotion.dev/docs/transitions/transitionseries
- Timings: `springTiming({config: {damping: 200}})` lasts 23 f at 30 fps; `linearTiming({durationInFrames, easing})` accepts any `Easing.bezier`. https://www.remotion.dev/docs/transitions/timings
- Custom presentation receives `presentationProgress` 0..1, `presentationDirection` entering/exiting, `presentationDurationInFrames`, `passedProps`; the docs' example clips the entering scene with a growing SVG shape path. This is the hook for "envelope-shaped iris" or "inbox-row expands into scene". https://www.remotion.dev/docs/transitions/presentations/custom
- Shader-based presentations such as `zoomBlur()` (v4.0.456+) run through HTML-in-canvas, need Chrome 157+ for preview and Chrome only. https://www.remotion.dev/docs/transitions/presentations/zoom-blur
- Most premium transitions in practice are not TransitionSeries at all: they are one continuous composition where the shared element lives above both scenes and the scene layers cross-fade underneath it (derived; same idea as Material's container transform).

---

## 3. Typography in motion

### 3.1 Sizes and safe zones on 1080x1920

- Safe zones. TikTok: 108 px top, 320 px bottom, 60 px left, 120 px right. Instagram Reels boosted-content zone: 220 px top, 420 px bottom, 1010 x 1280 safe box. https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/ . Meta ad spec cited elsewhere: about 269 top, 672 bottom, 65 sides. https://bundle.social/tools/safe-zone-checker . Remotion has a `SocialSafeZones` overlay element for previews (platform 'instagram' or 'tiktok'). https://www.remotion.dev/elements/overlays/social-safe-zones/
  - Working box for Mail Infra (strictest union, derived): x 65-960, y 270-1500 for all text and the CTA. Decorative depth layers can bleed full frame.
- Caption and text size: 48 px is the floor for meaning-bearing text, 60-75 px bold is the sweet spot for captions; weight matters more than size (55 px at 700 beats 70 px at 300). https://blitzcutai.com/blog/best-caption-size-tiktok-2026 ; https://www.rev.com/blog/best-open-caption-font-sizes-for-videos-on-social-media
- Suggested scale for Mail Infra (derived from the floors above, 1.5 ratio): hero word 160-220 px (one to three words), headline 96-128 px, support 64-72 px, labels inside UI 40-48 px only when they are not the message.
- Layout grid (derived): 6 columns across the 895 px working width, 24 px gutters, 8 px baseline; keep the hero type in the upper-middle band (y 500-1100) where both thumbs and platform UI are absent.

### 3.2 How long words must stay up

- Netflix subtitles: max 20 characters per second for adults (17 for children), 42 chars per line, two lines, minimum 5/6 s per event (25 f at 29.97/30 fps), maximum 7 s, minimum 2 f gap. https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide ; https://backlothelp.netflix.com/hc/en-us/articles/215758617
  - Derived rule: on-screen time in frames = max(25, ceil(characters / 20 x 30)) + 6 f settle. "Your emails land in spam" (24 chars) needs at least 36 f + settle.
- Rapid-fire kinetic type works when each word is one or two syllables and holds 5-7 f (about 0.2 s, close to 300 wpm reading speed); Apple's "Don't Blink" does exactly this, one word at a time. https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/
- Text must not arrive too fast or leave before it can be read; whole-word or whole-line animation for clear headlines, per-character only for playful rhythm. https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics

### 3.3 Avoiding "text on a background"

- Animate the signified: the word's motion mirrors its meaning ("re-engineered" rebuilds itself). https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/
- Hierarchy from one clear relationship first (scale, weight, colour, placement or motion, not all at once); squint test; remove competing elements before shrinking type; heavy headline, lighter support, one family. https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics
- Type as an object in the scene: it casts the same shadow as the UI, sits on the same depth plane, gets hit by the same light sweep, and is occluded by or emerges from objects (envelope flap, inbox row). (Synthesis of the lighting sources in 1.7.)
- Never parallax text; never put text on a busy moving texture without contrast. https://github.com/lottiefiles/motion-design-skill ; https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics
- Motion only works when it clarifies hierarchy and resolves quickly, not when it delays meaning. https://open-design.ai/blog/kinetic-typography-readability/
- All caps: open the tracking slightly; tighter tracking for big punchy words. https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics ; https://www.upskillist.com/blog/typography-in-motion-7-design-principles
- Remotion: `fitText({text, withinWidth, fontFamily, fontWeight})` returns `fontSize`; fonts must be loaded first (`@remotion/google-fonts` `waitUntilDone()`), and the element must use the same family/weight/transform as measured. https://www.remotion.dev/docs/layout-utils/fit-text
- Vercel: animate a wrapper rather than the text node; if text shimmers, try `translateZ(0)` or `will-change: transform`. https://vercel.com/design/guidelines

---

## 4. Explainer structure for a 20-30 s B2B reel

### 4.1 Retention evidence

- Facebook/Nielsen: on mobile 47 % of a video's value lands in the first 3 s and 74 % in the first 10 s (secondary reporting; verify before citing externally). https://www.mediapost.com/publications/article/268748/brands-have-split-second-to-connect-with-mobile-us.html?edition= ; https://www.marketingdive.com/news/facebook-offers-tips-for-converting-tv-ads-to-mobile/448510/
- Nielsen for Facebook, 173 studies: viewers who watched 3 s or less still showed 47 % of the ad-recall lift. https://martech.org/even-brief-video-views-drive-brand-lift-facebook-nielsen-study-finds
- Facebook creative guidance: brand inside the first 3 s, brand visible for at least half the runtime, message up front, design for sound off. https://www.socialmediatoday.com/social-business/facebook-releases-new-report-video-performance-across-facebook-and-instagram
- Emplifi (Facebook Reels): speech in the first 3 s lifted 3-second retention about 11.7 %. https://emplifi.io/?p=23678 (via search summary)
- TikTok: over 63 % of the highest-CTR videos show the key message or product in the first 3 s; most recall impact is inside the first 6 s. https://ads.tiktok.com/help/article/creative-best-practices (secondary reporting)
- Drop-off: commonly cited 50-60 % of short-form drop-offs happen in the first 3 s (unsourced vendor data). https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention
- Wistia: short videos hold engagement best; 1-2 min videos lose only 4.9 % in the opening. https://wistia.com/blog/optimal-video-length
- Shot length: by 1991 the average TV commercial shot was under 2 s. https://www.warc.com/Content/421e1376-baa5-472f-aa9d-adc58bea5146

### 4.2 Voice pacing

- 150 wpm is the standard explainer planning figure (band 130-160). https://blog.videoscribe.co/how-to-write-the-perfect-explainer-video-script ; https://breadnbeyond.com/how-many-words-does-a-60-seconds-explainer-video-needs/
- Derived: 25 s reel = 55-65 words of VO (about 2.3-2.6 words/s), leaving room for a 0.5 s breath at the turn and 1.5 s of silent CTA hold.

### 4.3 Story logic

- One promise per film, written as one memorable change; beats form an evidence chain where each beat answers one viewer question; open on a question the film answers, not exaggerated chaos; cut on completed ideas; remove any scene whose removal does not hurt; let the decisive result settle before the end card. https://open-design.ai/blog/product-launch-video-storytelling/
- "One shot = one idea", tempo of music locked to the cut. https://youmind.com/landing/x-viral-articles/apple-product-video-design-secrets

### 4.4 Beat sheet, 25 s = 750 f (derived from 4.1 to 4.3)

| Beat | Time | Frames | Content | Shots |
|---|---|---|---|---|
| Hook | 0-2 s | 0-60 | Visual verb in frame 1 (no fade from black): an email drops into a Spam folder that slams shut; VO starts by f 6; brand mark or colour present | 1 |
| Problem | 2-7 s | 60-210 | Cost in one number ("1 in 6 cold emails never reach the inbox"), reputation dial falling | 2-3 |
| Turn | 7-9 s | 210-270 | Camera dives into the dial or envelope; "Here is why" | 1 (transition shot) |
| Solution | 9-19 s | 270-570 | 3 mechanisms max: domains + inboxes, SPF/DKIM/DMARC, warm-up; each 3-3.5 s, linked by object-led transitions | 3-4 |
| Proof | 19-22.5 s | 570-675 | Placement climbs to inbox, metric counts up, check lands | 1-2 |
| CTA | 22.5-25 s | 675-750 | Logo lockup + URL, 1.5 s silent hold for reading | 1 |

Total 9-12 shots, average about 2-2.5 s, which matches commercial pacing above. Brand colour visible through the whole film per the Facebook guidance.

---

## 5. Sound design

### 5.1 SFX and sync

- Whoosh starts slightly before the move (10-20 ms) so sound leads picture; the impact lands exactly on the contact frame. https://pixflow.net/blog/enhancing-motion-graphics-with-cinematic-transition-sounds/
- A riser predicts a payoff and must end exactly on it; an 80 ms breath before the hit is one example used. https://www.asoundeffect.com/?p=698142 (via search summary)
- If sync feels late, move the visual earlier by a few frames; if rushed, add lead-in frames. Use 3-5 accent SFX per piece, only on state changes; several elements moving together share one accent; one SFX family (same brightness, reverb, material); one acoustic space. https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion
- UI sounds: taps and clicks 30-150 ms; short sounds at most 250 ms, long ones at most 1 s; filtered noise for clicks, pitched oscillators for tonal cues; design one tonal family. https://icons8.com/blog/articles/ui-sounds/ ; https://polaris-react.shopify.com/design/sounds (via search) ; https://violetrecording.com/how-to-design-ui-sounds/
- When in doubt, no sound. https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound
- Apple: SFX sparse, quiet, only on hits that matter. https://youmind.com/landing/x-viral-articles/apple-product-video-design-secrets

### 5.2 Music

- Lock picture to tempo. Derived at 30 fps: 120 BPM = exactly 15 f per beat (60 f per bar), 90 BPM = 20 f, 100 BPM = 18 f; 128 BPM = 14.06 f drifts, so prefer 120 or 90 BPM for frame-exact cuts.
- Bars for big transitions, beats for small accents. https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion
- Music bed sits 18-22 dB below dialogue; a -18 dB duck is a good start; -6 to -12 dB duck is gentle, about -20 dB keeps music audible under speech. https://www.storyblocks.com/resources/tutorials/how-to-balance-audio-premiere-pro ; https://mubert.com/tools/cast/docs/auto-ducking.md
- There is no handbook standard for ducking depth; tune by ear. https://salford-repository.worktribe.com/OutputFile/1489990
- If music masks speech, cut midrange (roughly 1-4 kHz, where consonants live) in the bed. https://rode.com/en/blog/all/audio-processing-and-fx-for-podcasting ; https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion

### 5.3 TTS voice chain (in order)

1. Trim and tighten pauses; generate in short chunks, export WAV. https://artlist.io/blog/elevenlabs-text-to-voice-tips/
2. High-pass 80-100 Hz, 12 dB/oct (80 for deeper voices). https://eshop.macsales.com/blog/66337-plugins-processing-tips-for-mixing-podcasts/
3. Noise reduction: skip for clean TTS (it is generated in silence); only fix artefacts. https://pixflow.net/blog/?p=89911
4. Subtractive EQ: small cut in low-mids (200-400 Hz) if boxy; optional dynamic band near 2.7 kHz capped at 3 dB reduction for harshness. https://eshop.macsales.com/blog/66337-plugins-processing-tips-for-mixing-podcasts/
5. Compressor 3:1 to 4:1, threshold -18 to -24 dB, attack about 10 ms, release about 100 ms, soft knee, aim for 2-3 dB gain reduction (TTS is already even). https://eshop.macsales.com/blog/66337-plugins-processing-tips-for-mixing-podcasts/ ; https://rode.com/en/blog/all/audio-processing-and-fx-for-podcasting ; https://www.sonarworks.com/blog/learn/mastering-ai-vocals-eq-and-compression-tips
6. De-esser 5-8 kHz, 3-6 dB on sibilant peaks, after compression since compression exaggerates sibilance. https://www.antarestech.com/blog/guide-to-the-podcasting-suite
7. Optional room tone or ambience at -50 to -60 dB so the voice does not float in digital silence. https://pixflow.net/blog/?p=89911
8. Mix bus limiter, true-peak ceiling -1 dBTP; final integrated loudness about -14 LUFS (platforms publish no official target; -14 / -1 dBTP is the safe cross-platform default). https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026
- ffmpeg sketch (derived): `highpass=f=90,equalizer=f=300:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=10:release=100,deesser=i=0.4:f=0.5,loudnorm=I=-14:TP=-1:LRA=11`, with music sidechained via `sidechaincompress=threshold=0.05:ratio=8:attack=20:release=300`.

---

## 6. Remotion specifics (pinned 4.0.542)

### 6.1 Packages and what they give

- `@remotion/transitions`: `TransitionSeries` (4.0.53+) with presentations fade, slide, wipe, flip, clockWipe (4.0.74+), iris, cube (4.0.540+, perspective default 1000), pushCut, none, plus shader ones (blurSlide, bookFlip, crosswarp, crossZoom, dissolve, dreamyZoom, filmBurn, linearBlur, ripple, swap, zoomBlur, zoomInOut). https://www.remotion.dev/docs/transitions/presentations ; https://www.remotion.dev/docs/transitions/presentations/cube
- `@remotion/motion-blur`: `<CameraMotionBlur shutterAngle={180} samples={5..10}>` and `<Trail layers lagInFrames trailOpacity>`. Both need absolutely positioned children; cost scales with samples or layers. Pitfall: `useCurrentFrame()` must be called inside a child component rendered within the blur wrapper, or no blur appears. https://www.remotion.dev/docs/motion-blur/camera-motion-blur ; https://www.remotion.dev/docs/motion-blur/trail ; https://www.remotion.dev/docs/motion-blur/common-mistake
- `@remotion/noise`: `noise2D/3D/4D(seed, ...)` returning -1..1, MIT. Use for camera drift, particle fields, organic glow flicker. https://www.remotion.dev/docs/noise/ ; https://www.remotion.dev/docs/noise/noise-3d
- `@remotion/paths`: `interpolatePath(t, a, b)` morphs any two SVG paths (d3-interpolate-path based); `interpolatePaths()` for multiple keys with easing; `evolvePath(t, d)` returns strokeDasharray/offset for draw-on lines. https://www.remotion.dev/docs/paths/interpolate-path ; https://www.remotion.dev/docs/paths/evolve-path
- `@remotion/effects` (4.0.464+): GPU effects on canvas components or anything wrapped in `<HtmlInCanvas>`; library includes noise, glow, shine, vignette, lensBlur, linear/radial progressive blur, zoomBlur, chromaticAberration, dropShadow, longShadows, bevelAlpha, lightTrail, lightLeak (4.0.500+), evolve and radialWipe reveals. https://www.remotion.dev/docs/effects ; https://www.remotion.dev/effects
- Light leaks: the old `@remotion/light-leaks` `<LightLeak seed hueShift>` is deprecated and stops at Remotion 5; use `lightLeak({progress, seed, hueShift})` from `@remotion/effects/light-leak` inside a `TransitionSeries.Overlay`, which peaks mid-cut to hide it. https://www.remotion.dev/docs/light-leaks ; https://www.remotion.dev/docs/light-leaks/light-leak
- `<HtmlInCanvas>` (4.0.455+): paints DOM into a canvas for shader post-processing; needs `--gl=angle` (or `swangle` without GPU); experimental Chrome API; cross-origin images without CORS are dropped; CSS background images need same-origin, data or blob URLs. https://www.remotion.dev/docs/html-in-canvas
- `@remotion/three`: `<ThreeCanvas>` (React Three Fiber) with `useCurrentFrame()` inside; requires `Config.setChromiumOpenGlRenderer('angle')` and `chromiumOptions: {gl: 'angle'}` for SSR; any `<Sequence>` inside the canvas needs `layout="none"`. Template: remotion-dev/template-three (MIT, 127 stars). https://www.remotion.dev/docs/three ; https://github.com/remotion-dev/template-three
- `@remotion/lottie`: `<Lottie animationData loop playbackRate direction renderer>`; memoise animationData or it re-initialises; image assets via `assetsPath`. https://www.remotion.dev/docs/lottie/lottie
- `@remotion/rive`: `<RemotionRiveCanvas src fit alignment artboard animation onLoad>`; state machines are not documented as supported, so plan on timeline animations. https://www.remotion.dev/docs/rive/remotionrivecanvas
- `@remotion/layout-utils`: `fitText`, `measureText`, `fillTextBox`; wait for fonts first. https://www.remotion.dev/docs/layout-utils/fit-text ; https://www.remotion.dev/docs/flickering

### 6.2 Licences

- LottieFiles free animations: Lottie Simple License allows commercial use and modification, attribution not required (encouraged), no extra restrictions or DRM on redistribution, and you may not bulk-compile files to build a competing service. https://lottiefiles.com/page/license . LottieFiles plan terms (Free/Individual plans) restrict commercial use of the platform but exclude public animations. https://help.lottiefiles.com/commercial-use-guide
- Rive Community and Marketplace files are shared under CC BY 4.0: commercial use allowed with attribution (credit the author in the video description or CREDITS file). https://www.rive.app/docs/community/marketplace-overview
- Remotion itself: free for individuals and companies of up to 3 people; otherwise a Company License (Creators seat 25 USD per month, or Automators 0.01 USD per render with a 100 USD monthly minimum). https://www.remotion.dev/docs/license/pricing
- Template licences checked on GitHub (2026-12-01): trycua/launchpad MIT (505 stars, launch-video monorepo with FadeIn/SlideUp/TextReveal); simplexlabs/montage MIT (agentic Remotion launch videos); remotion-dev/template-three MIT; remotion-dev/github-unwrapped (1333 stars, high visual quality, no SPDX licence declared, so treat as reference only); remotion-dev/trailer (Remotion's own promo, no SPDX licence); remotion-dev/template-code-hike (code animations). https://github.com/trycua/launchpad ; https://github.com/simplexlabs/montage ; https://github.com/remotion-dev/github-unwrapped ; https://github.com/remotion-dev/trailer
- Showcase gallery: https://remotion.dev/showcase ; resources list: https://www.remotion.dev/docs/resources

### 6.3 Rendering pitfalls in headless Chrome

- GPU-bound and slow without a GPU: `box-shadow`, `text-shadow`, `linear-gradient()`, `radial-gradient()`, `filter: blur()`, `filter: drop-shadow()`, WebGL, 2D canvas. Replace with pre-rendered PNGs where possible; png frames are slower than jpeg; use `npx remotion benchmark` to set `--concurrency`. https://www.remotion.dev/docs/performance ; https://www.remotion.dev/docs/gpu
- GL: Remotion 4 defaults to Chrome's choice; use `--gl=angle` on a desktop Mac for WebGL, Three and HTML-in-canvas, `angle-egl` on Linux GPU boxes, `swangle` without GPU; angle has known memory leaks on long renders. https://www.remotion.dev/docs/gl-options
- `backdrop-filter` combined with transforms can produce unstable tiles in headless Chromium; the reliable workaround is to disable it during render and fake glass with a pre-blurred copy of the background. https://hyperframes.heygen.com/guides/performance
- `mix-blend-mode` is supported in Remotion's client-side renderer only from 4.0.540, and stacking contexts from opacity, transform or isolation limit what blends; backdrop-filter and background-blend-mode are unsupported there. Server-side Chrome rendering handles them natively, but keep blend layers inside one isolated group. https://www.remotion.dev/docs/client-side-rendering/limitations
- Large blurred elements are the expensive case; blur small elements or pre-render. https://hyperframes.heygen.com/guides/performance
- Flicker sources: anything not driven by `useCurrentFrame()` (CSS animations or transitions), unloaded assets, Math.random (use `random(seed)`), CSS `background-image: url()` and `mask-image` with images (they do not block render). https://www.remotion.dev/docs/flickering
- 3D: put `perspective` on the parent and `transform-style: preserve-3d` on groups; `perspective()` first in a transform list; set transform-origin where motion physically starts; for SVG use `transform-box: fill-box`. https://webdesign.tutsplus.com/apple-tvs-parallax-rollover-effect--cms-27233t ; https://vercel.com/design/guidelines
- Banding: dark gradient backgrounds band in 8-bit output; add 1-3 % grain and render at a lower CRF (higher bitrate). https://borisfx.com/blog/learn-how-to-handle-banding-in-video/
- Motion blur costs: `CameraMotionBlur` with 10 samples renders the subtree 10 times per frame (derived from how it works), so scope it to the moving layer and the frames that move.

---

## 7. Signature moves for a Mail Infra reel

Each uses the numbers from sections 1-6. "f" = frames at 30 fps.

1. **Envelope fold and launch.** A flat email card (subject line visible) folds into an envelope: two `rotateX` flaps (perspective 1200, `preserve-3d`), bottom flap 0 to 180 deg over 10 f with M3 emphasized decelerate, top flap 4 f later (overlap). Anticipation: envelope dips 8 px and scales to 0.98 for 4 f, then launches on an arc (midpoint offset 20 px) into depth with scale 1 to 0.3 over 14 f on (0.3, 0, 0.8, 0.15). `CameraMotionBlur samples={6}` only on the launch frames. Whoosh starts 1 f before launch.
2. **Inbox fly-through (zoom-through transition).** An inbox list of 8 rows sits on a tilted plane (rotateX 18 deg). Camera pushes toward row 3; rows above and below spread apart at 0.5x speed (parallax); row 3 scales until its interior is the next scene (container transform). The swap happens at peak speed, mid-move, as in 2.1. 18-24 f, expressive standard (0.4, 0.14, 0.3, 1).
3. **Spam folder slam (hook).** Frame 1 already in motion: an email card drops (gravity ease-in 8 f) into a "Spam" tray whose lid slams with 2 f squash (scale y 0.94) and a 6 f settle; low thud SFX on the contact frame. Red is the only saturated colour on screen.
4. **Domain reputation glass dial.** A circular gauge built as layered glass: pre-blurred background copy inside a rounded mask (no backdrop-filter), structure gradient, specular arc rendered as a conic gradient that rotates with the needle, plus-lighter highlight, tinted 3-layer shadow (Comeau ratio). Needle uses a spring with about 1.5 % overshoot (damping ratio 0.8 equivalent) and the number counts with `Intl.NumberFormat` and tabular numerals. Light sweep across the glass 1.5-2.5 s after it settles.
5. **SPF / DKIM / DMARC as three keys locking.** Three key glyphs slide into a lock plate staggered 3 f apart; each turns 90 deg with 2 f follow-through on the key ring; DNS record text draws on with `evolvePath` underline. Final "click" tick SFX (40-80 ms) on the third lock only (shared accent rule).
6. **DNS record typed, then becomes a shield.** A TXT record line types at about 20 chars/s (Netflix reading ceiling), then the monospace line's bounding box morphs via `interpolatePath` into a shield outline that fills with brand colour. Morph happens at peak velocity, 14 f.
7. **Warm-up curve as a living line chart.** A volume line draws left to right (`evolvePath`, 30-40 f, ease-in-out), with a glowing head dot (radial gradient plus `glow()` effect) and a `Trail` of 4 layers at lagInFrames 1; daily bars rise behind it at 0.5x depth with 2 f stagger.
8. **Inbox placement meter flip.** Three stacked lanes (Inbox, Promotions, Spam). Envelope tokens migrate lane to lane along arcs, each 2 f apart, landing with 5 % overshoot only on the final "Inbox" state (success punctuation). Counter-motion: lane labels drift 20 % the other way.
9. **Domain grid multiplying.** One domain tile duplicates into a 3 x 4 grid with center-out stagger (2 f per ring, total under 15 f), each tile breathing at 0.99-1.01 on different periods (3.5/4.0/5.5 s) so the grid feels alive without competing.
10. **Mask wipe by the envelope silhouette.** Custom TransitionSeries presentation: the entering scene is clipped by an SVG envelope path scaled from 0 to cover the frame (as in the docs' star-mask example), 16 f, (0.05, 0.7, 0.1, 1). Pair with a 20 f `lightLeak` overlay at low opacity only once in the film.
11. **Continuous camera with depth plates.** One master camera across the whole reel: 1-3 % push-in per shot, 2-4 px noise2D drift, background plate at 0.2x, particles (5-10 soft dust motes, 2-5 px, 20-50 % opacity) at 0.1x, UI at 1.0x, type locked at 1.0x. No shot is ever fully static.
12. **Type that interacts with objects.** Headline words sit on the same plane as the envelope and get occluded by its flap; "spam" literally falls into the spam tray; "inbox" lands on the inbox row with the row's shadow. One word per 5-7 f only in the hook; elsewhere whole lines held to the Netflix rule.
13. **Specular sweep on the logo lockup (CTA).** Logo scales from 0.96 to 1.0 over 18 f (premium start scale 95-98 %), then a 30 % peak shine sweeps once over 24 f; URL fades up 6 f later; 45 f silent hold.
14. **Sending stream to 3D inbox stack.** Many tiny envelopes (instanced in `@remotion/three` or as 20 DOM sprites max) stream along a bezier tube toward a 3D stack of inbox trays; motion blur on the stream only; trays receive them with a 1-2 f tray bob (secondary action).
15. **Dark-to-light lighting arc across the story.** Problem beats lit cold and low key (one rim light, deep vignette); the turn introduces a warm key light that rotates in; solution and proof are evenly lit brand colour; the light position is shared by every shadow in each scene.

Build tip for all of the above: put each move behind a small set of shared helpers (`ease.emphasizedOut`, `ease.expressive`, `springPremium`, `stagger(i, 2)`, `withDepth(layer)`), so the whole film shares one easing family and one light direction (consistency is itself a premium signal: https://github.com/lottiefiles/motion-design-skill).

---

## 8. Frame-by-frame quality checklist

Run on every shot, scrubbing at 1 f steps and at full speed, plus a contact sheet of every 15th frame (Lago's review-frame approach: https://getlago.com/blog/we-killed-our-motion-design-job).

Timing and spacing
- [ ] No linear easing on any spatial move; entrances ease-out, exits ease-in, on-screen ease-in-out. https://github.com/lottiefiles/motion-design-skill
- [ ] Spacing chart: frame-to-frame deltas shrink smoothly into every stop; no "snap" final frame where the value jumps more than the previous delta (check clamp and rounding).
- [ ] Duration matches distance (100 px about 12 f, full screen about 24-36 f); exits 65-75 % of entrances. https://github.com/lottiefiles/motion-design-skill
- [ ] Overshoot within budget: 0-2 % on brand objects, at most one 5-10 % success beat. https://github.com/lottiefiles/motion-design-skill
- [ ] Stagger total under 15 f; never more than a third of the elements moving at once. https://github.com/lottiefiles/motion-design-skill
- [ ] Every move has a 3-6 f settle and a 6-10 f hold before the next big change. https://cursa.app/en/page/transitions-and-scene-building-cuts-slides-wipes-and-match-moves

Arcs, overlap, tangents
- [ ] Paths arc (5-20 px midpoint offset), no straight diagonal across more than a third of frame. https://github.com/lottiefiles/motion-design-skill
- [ ] Child parts lag 2-4 f and settle 3-6 f after the parent; secondary actions 1.5-3 f behind with lower amplitude. https://github.com/lottiefiles/motion-design-skill
- [ ] Tangent continuity at handoffs: a moving element entering a new segment keeps its velocity (no dead stop then restart), as Apple's fluid-interfaces talk demands. https://developer.apple.com/videos/play/wwdc2018/803/
- [ ] Match cuts: carrier's position, scale, rotation identical across the cut frame. https://www.schoolofmotion.com/blog/match-cuts

Pops, jitter, aliasing
- [ ] No element appears or disappears in a single frame without motion or opacity ramp (pops); check every Sequence boundary and premount.
- [ ] No sub-pixel jitter on slow moves of text or thin lines: compare frame N and N+1 at 400 % zoom; if text shimmers, animate a wrapper or add `will-change: transform`. https://vercel.com/design/guidelines
- [ ] Thin 1 px strokes and hairline borders under rotation or scale below 1: check for crawling aliasing; thicken to 1.5-2 px or render at 2x.
- [ ] Deterministic: re-render a random frame twice and diff; no flicker from CSS animations, random, or unloaded images. https://www.remotion.dev/docs/flickering
- [ ] Fonts loaded before measuring; no fallback-font frame at the start. https://www.remotion.dev/docs/layout-utils/fit-text

Legibility and layout
- [ ] Every text block on screen for at least max(25 f, chars / 20 cps) plus settle. https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide
- [ ] Nothing meaningful smaller than 48 px; captions 60-75 px bold. https://blitzcutai.com/blog/best-caption-size-tiktok-2026
- [ ] All text and CTA inside the safe box (TikTok 108/320/60/120 and Reels 220/420); preview with the `SocialSafeZones` overlay. https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/ ; https://www.remotion.dev/elements/overlays/social-safe-zones/
- [ ] Squint test on each held frame: the first read is the intended one. https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics
- [ ] No empty frames: each held frame has a foreground hero, a mid layer, and an ambient background layer in motion. https://github.com/lottiefiles/motion-design-skill

Light, colour, image quality
- [ ] One light direction per scene; all shadows share the same offset ratio and tint. https://www.joshwcomeau.com/css/designing-shadows
- [ ] At most about three dominant colours per frame; brand colour present throughout. https://www.schoolofmotion.com/blog/what-is-a-cinematic-shot-a-lesson-for-motion-designers ; https://www.socialmediatoday.com/social-business/facebook-releases-new-report-video-performance-across-facebook-and-instagram
- [ ] Check the encoded MP4 (not the preview) for banding on dark gradients at 100 % on a phone; add grain if bands show. https://borisfx.com/blog/learn-how-to-handle-banding-in-video/
- [ ] Colour consistency: the same token renders the same RGB across scenes (sample with a picker on exported frames); motion-blurred frames have not shifted colour. https://www.remotion.dev/docs/motion-blur/camera-motion-blur
- [ ] No compression mush on fine grain or particles: compare a still from the MP4 with the PNG frame.

Audio sync
- [ ] Every hit lands on its contact frame; whooshes start 0-1 f before the move; risers end exactly on the payoff. https://pixflow.net/blog/enhancing-motion-graphics-with-cinematic-transition-sounds/
- [ ] VO first word by about f 6; no VO over the final 1.5 s CTA hold.
- [ ] 3-5 accent SFX total, one family. https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion
- [ ] Music ducked about 12-18 dB under VO; integrated -14 LUFS, true peak at most -1 dBTP (measure with `ffmpeg -af loudnorm=print_format=json` or ebur128). https://www.storyblocks.com/resources/tutorials/how-to-balance-audio-premiere-pro ; https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026
- [ ] Watch once muted: the story still reads from type and motion alone (sound-off viewing). https://www.socialmediatoday.com/social-business/facebook-releases-new-report-video-performance-across-facebook-and-instagram
- [ ] Watch once at low volume: message and rhythm still read. https://cursa.app/en/page/audio-and-final-rhythm-using-sound-to-support-motion

Story
- [ ] Frame 1 is already moving and states the problem; brand within 3 s. https://www.socialmediatoday.com/social-business/facebook-releases-new-report-video-performance-across-facebook-and-instagram
- [ ] Remove-a-shot test: if the film still works without it, cut it. https://open-design.ai/blog/product-launch-video-storytelling/
- [ ] Show it to someone without the brief and note the exact wrong inference. https://open-design.ai/blog/product-launch-video-storytelling/

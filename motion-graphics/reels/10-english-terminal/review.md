# Reel 10 terminal: builder QA notes

Final (review round 2 fixes): `deliverables/v4/mailinfra_reel10_terminal_english.mp4`, 28.0 s, -14.2 LUFS, -1.6 dBTP, one full render through light.sh, cover at 12.6 s. QA: no empty frames, no holds, one intended pop at frame 368 (the SPAM flash).

## Passes

1. Half-scale preview: the macro opening showed the window edge and empty ambient above the prompt; check and setup push-ins clipped the left column; the tilted DNS shot showed an empty top half; limit names and the SPF record clipped at the frame edge.
2. Fixes: dimmed scrollback (a previous `./send` with "replies none") above the prompt, prompt moved to row 5; check camera centred at x 478; setup camera 1.25x at x 494; the `setup log` tab carries the setup output as scrollback so the tilted camera always sees text; SPF value shortened to 31 characters; content clipped to each window; split panes enter only after the old output has left.
3. Full build QA: one pop at frame 350 (the intended SPAM flash), no empty frames.

## Review round 1 fixes (blind score 6.5)

Findings in `briefs/findings/reel10.md`; checked on stills of every shot before the rebuild.

1. "ONE command." collided with the rising check window: both overlay words now leave 14 to 16 frames before the cut.
2. Dead space in the check card and the setup scene: the check window is sized to its content (800 px instead of 1180), the main window is shorter (1300 px, y 300 to 1600), and the setup camera holds the window so the log fills the frame from the history down while the status bar stays above y 1550.
3. Edge clipping and safe zones: the terminal is inset 64 px (x 64 to 1016); the opening is framed on the whole window (push 1.05 to 1.0) instead of a 2.5x macro that cut "~/outbound"; the status label sits next to the "mailinfra" tag on the left so "setting up" can no longer clip at the right; all chrome stays within y 220 to 1650. The history command and the setup command are shorter ("./send list.csv", "mailinfra setup").
4. Blank panel before "ALL": the all-green scroll is an 18 frame ease that keeps the limit meters on screen while the re-check types below them.
5. Placeholder SPF: `v=spf1 include:_spf.yourbrand.co ~all`, wrapped over two lines so it fits the frame (no real provider record).
6. Repeated content: the `setup log` tab no longer replays the setup output; it opens on one dimmed prompt line and goes straight to the DNS records. The tilted camera is pulled back to 1.0x so no line crops at the frame top.
7. Muddy backgrounds: the red smudge and the brown floor glow are gone. One motivated top light (blue, red during the check, green at the end) over a navy gradient, plus two parallax dot layers that drift at different speeds and swing with the whip.
8. Audio: sentence pauses raised from 0.25 to 0.45 s (`space_vo.py --gap 0.45`) for air before the payoffs; key clicks 6 dB lower, low-passed at 7 kHz, and the record streaming chatter removed; a shared impact layered under the SPAM slam; music bed -11 dB.
9. "landing in" now types slowly across "That's why you land in" and finishes 6 frames before "spam".
10. End card: the hold is 4 s (END_LEN 120), and every proof chip is one line ("Separate domains").

## Review round 2 fixes (blind score 7)

Findings in `reviews/reel10_r2/review.md`, compared with round 1; structural ones first.

6. Story order: the film opens on the failed send with "REPLIES: NONE" in red at frame 0, the check window diagnoses, and "mailinfra setup" is typed and run just before "Mail Infra" is spoken (the setup cut moved 14 frames earlier and the command types in about 11 frames).
1. Clipped windows: every camera holds at 1.0 to 1.03x, so all windows keep their 64 px side margins (no push-ins past the window width).
2. Empty frame: the main window is sized to its content (760 px with the history, growing to 1,300 px as the setup log prints) and centred; the check window is 850 px; the whole UI type is 15 % bigger.
3. Small low-contrast mono: 46 px lines on 76 px rows; labels lifted to about 70 % white, the history to 82 % opacity, status bar text 40 px.
4. Skewed setup log: the DNS window lands flat 8 frames after the whip, before its first line prints.
5. "green." on the status bar: the ALL green. stack is 120 px higher.
7. Slow "landing in": types in 6 frames on "land in", the SPAM pill follows on "spam".
8. Soft hook: "REPLIES: NONE" punches in red with the dim send history.
9. Residues: the split panes fade out fully before the whip; the DNS log clips exactly at its first content row and scrolls by whole rows; the re-check command is short enough to fit the window.
10. Busy mix: a key click on every third key only, 4 dB quieter; 0.45 s pauses before each payoff.

## Known weaknesses

- After round 1: the check shot still counts about 76 near-still frames while the rows print one by one (spinner, slow push and typing are the motion); the check window text sits at about 46 px on screen.

- QA flags a 1.4 s hold (frames 278 to 320) on the check window between "DMARC" and "That's why": only the spinner and the red tint move there. A slow push or a typed "landing in" earlier would fix it.
- The status bar label clips at the right edge during push-ins (camera crop, not layout).
- In the all-green shot the summary sits in the upper third at about 0.96x, so its text is small; the overlay carries the beat.

## Defect pass (reviews/reel10_r3)

Hard defects fixed, each checked with a half-scale still at the cited time:

- 8.0 to 11.5 s static checklist: each failing row prints on its own voice cue with a red flash; the hold is under 1.5 s.
- 12.0 s SPAM. over "landing in SPAM": the line finishes first, SPAM. punches below the window and clears 4 frames before the window leaves.
- 13.3 s ONE command. over the exiting check window: it lands only after the window is off frame.
- 0.7 s REPLIES: NONE on the window's status bar: moved 100 px below the window.
- 17.6 to 18.0 s empty windows: the old content stays until covered and the setup log is already typing during the swing.
- 22.4 to 23.4 s ALL green. on the prompt: the headline sits on its own dark scrim below the window body.
- 23.97 s blank cream: local end card shows the logo sharp from its first frame.
- Small mono: 50 px lines on 84 px rows, longer lines shortened to fit the window.

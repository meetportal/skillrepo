# Reel 15 exploded view: builder QA notes

Voice: Hinglish take as delivered (no extra pauses needed; first word at 0.2 s). Build: `GL=swangle ENTRY=src/v4/reel15/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=108 MUSIC_DB=-10 tools/build.sh 15-hinglish-exploded-view ExplodedView mailinfra_reel15_exploded-view_hinglish 15.5`. Render 17 min at CONC=2.

| Shot | Frames | Voice | Picture |
|---|---|---|---|
| 1 closed | 0 to 93 | Aapke cold email setup ke andar kya hota hai? | the closed navy unit with the white Mailinfra logo and a pulsing LED spins to rest on a cream studio floor with a light sweep; COLD EMAIL SETUP / ke andar kya hota hai? |
| 2 domains | 93 to 174 | Dekho. Neeche alag alag domains. | the lid clicks up, the stack lifts, the blue domain slab splits into three plates on "alag alag"; label Alag domains |
| 3 inboxes | 174 to 254 | Uske upar warm inboxes. | the inbox tray separates, four cream modules glow warm; label Warm inboxes |
| 4 auth | 254 to 388 | Phir SPF, DKIM, DMARC. | three wobbling rings lock flat and green one per word with a pin dropping in; SPF, DKIM, DMARC chips |
| 5 limit | 388 to 498 | Aur sabse upar har inbox ki safe limit. | the limiter plate separates, the needle swings from red into the green zone; label Har inbox / safe limit |
| 6 brand | 498 to 586 | Mail Infra ye poora stack banata hai. | slow orbit on the full stack; MAIL INFRA / ye poora stack banata hai. |
| 7 close | 586 to 670 | Safe domains. Scalable sending. | the stack slams shut top first with clicks, a lock clunk, a light sweep across the unit; SAFE DOMAINS. / Scalable sending. |
| end | 670 to 766 | mailinfra.co | 12-frame dissolve into the cream end card (Mail Infra builds the whole stack.) |

## Pass 1 (stills at 0.4 scale)

- The exploded stack crowded the right edge and the second brand line overlapped the lid. Fix: camera distance from 11.8 plus 2.15 per unit of stack height, target raised as the stack grows, smaller view offset.
- Labels for neighbouring layers overlapped. Fix: two-pass label layout between y 560 and 1460.
- The reassembled unit came out much larger than the opening one and touched the right edge. Fix: distance held after the stack is complete, view offset eased to centre during the close.

## Pass 2 (full build)

- qa.py: no holds, no empty frames; pops at 120 and 121 (the stack lifting on "Neeche" with an overshoot) and 607 and 608 (the slam shut), both intended.
- The closing headline and the end card text doubled for a few frames in the dissolve. Fix: the headline leaves 10 frames before the card. Only frames 640 to 765 were re-rendered and spliced into the raw render (frame-exact, checked at 636 to 700), then mixed and exported again.

Final 25.4 s, -14.0 LUFS, -1.7 dBTP, LRA 1.8 LU.

Known weaknesses: no environment reflections on the anodized parts (lights only, to keep CPU renders fast); 15 frames after the headline leaves and before the first label lands carry only the moving stack; the end card leaves the lower fifth to the cream glow.

## Fix round 1 (blind review 7/10, reviews/reel15_r1)

Kept: the exploded-view metaphor, the materials and light (navy lid, matte trays, warm inbox glow, contact shadows on a cream sweep), the typography and end card.

1. Background patch at 20.9 s: the 2D screen-blended sweep with a clip rectangle is gone; the light sweep is now a travelling point light in the 3D scene, so no overlay layer can flash a lighter box.
2. Messy close: the unit is now a housing plus a lid. Layers rise out of the housing and sink back into it, the domain plates re-align before they drop, then the lid closes, so the last shot is the same clean box as the first.
3. Camera: an inOut orbit of about 26 degrees from the lid opening to the close, a push-in (distance down 17 %, target on the layer) on each layer as it is named, and a settle at the end.
4. Layout: the stack is centred (no view offset), labels alternate left and right per layer, and a section title is on screen through the whole build (COLD EMAIL SETUP, Neeche ALAG DOMAINS, Uske upar WARM INBOXES, Phir SPF DKIM DMARC, Sabse upar SAFE LIMIT, MAIL INFRA, SAFE DOMAINS).
5. Leaders: 4 px lines that draw on from a 10 px dot on the layer to the label, with an end dot.
6. Dead beat: the end-card dissolve starts on the same frame the last title starts to exit.
7. Lid branding: the logo is about 2x larger (2.06 units wide, texture at 2300 px) with emissive blue edges on the lid.
8. Lid pop: the lid lifts first while the internals stay inside the housing; the ring pins only exist from 6 frames before their lock, so nothing pokes through the closed lid and no geometry swaps on a frame.
9. Label crowding: one short chip per layer (Domains, Inboxes, SPF/DKIM/DMARC, Limit); only the active layer's label is at full strength, the rest at 40 %.
10. Audio: a whoosh, a clack and a low thunk on every layer separation, a deep thunk under the final lock clunk, and 0.35 s of air before "Mail Infra" (`pauses.py`).

Round 1 build: 25.866667 s, -14.1 LUFS, -1.7 dBTP, render 29 min at CONC=1 under the idle scheduler. qa.py: no holds, no empty frames; pops are the layer separations and the slam shut. Final frames checked at 0, 100, 150, 240, 330, 420, 500, 580, 606 to 672 and the end card.

## Fix round 2 (blind review 7/10, reviews/reel15_r2)

1. Dead hold after the close: the close now runs on "Safe domains", the camera pushes in slowly with a light sweep over the lid, and the card arrives about 1.2 s after the clunk.
2. Lid close eases over 8 frames (inOut) with a stronger settle bounce instead of an expo snap.
3. Labels are solid chips, only the active layer's chip is shown.
4. Orbit widened to about 46 degrees and push-ins to 24 % on each named layer.
5. Section titles up to 128 px (fitted to 830 px), product framed slightly lower.
6. End: the scene fades to clean cream and the card starts on cream; no text dissolves over text.
7. Only the current layer's label (see 3).
8. Title swaps chained: exit in 4 frames ending on the next entry, entry a frame early.
9. Lid lifts at 1.2 s (on "setup").
10. 0.5 s of air before "Mail Infra"; clicks, thunks and the lid thunk kept.

Build: 26.4 s, -14.1 LUFS, -1.8 dBTP, render 104 min on an overloaded box. qa.py: no holds, no empty frames.

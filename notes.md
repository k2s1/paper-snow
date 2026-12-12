# Paper Snow · studio notes

**World:** Pine Hollow, a New England town made of folded card. **Time:** pink morning after the first snow. **Direction:** world-taste 11, Snowy village morning. **Dials:** realism 4, density 7, life 7. **Camera:** low follow shot. **Hero:** the kid and the dog beside their finished snowman as the town wakes.

## Before the playable build

- Selected [25 licensed photos](refs/SOURCES.md), viewed the candidate sheets and measured patches of snow, shadow, paper, ice and sky. [Observations and targets](refs/observations.md).
- Used the skill's visual workflow and a native WebGL 2 implementation instead of distributing a 3D engine. Geometry, paper stock, six-armed cuts and sound are generated at runtime.
- The terrain-only browser check flagged a flat lower third at porch height. The first snow sheet was too bright, and the sun was already visible. Added folded firs, tufts, reeds, snowbanks, blue cast shadows and a cooler sky. Checked the town, actors and camera framing in headed Chrome as they were added. These were component checks, not independent playthroughs.

## Independent critic rounds

Each round uses a fresh critic and the local build, not the existing public site. Screenshots and comparison sheets stay in `.world-check/`, outside the playable file.

### Round 1 · 50,150-byte playable

The critic played both quests to sunrise at 1280×720 and 390×844 (touch, DPR 2). They threw snow, watched the dog chase it, rolled three balls, found all the items and finished on both. They inspected `critic-1/sheet-{desktop,phone}-{initial,sunrise}.jpg` side by side with the originals.

- Compared with 09, 19 and 22, the trim looked machined, the dog looked molded, and the repeated latitude bands gave the snowballs away. Grain alone didn't make a fold. 15 showed much stronger golden light on the landscape than our sunrise.
- The phone cut off half the dog. The kid masked the ball during a forward push on both screens. A tree grew out of the snowman's arm, a lamp tangled with the other, and the bottom two snowballs lacked a contact seam.
- The ring prompt came too early, walking near the middle interrupted the scavenger hunt, and phones didn't explain swiping. Neither playthrough hit a blocker.
- Response: cut the balls into uneven folded vertical segments with seam shading, layered the gables and porch snow, gave the dog's face and chest folding planes, and separated the arm silhouettes. Reworked the change in sky, rim lighting, snow and haze as the sun rises. Moved the rolling camera to the side, reframed portrait around the red house and dog, added a swipe hint and a count for the three finds, and kept the target fixed until all three were collected. A touch run reached the card and returned to free play with just one request.

### Round 2 · 52,366-byte playable

The second critic reached “Good morning, Pine Hollow.” at 1366×768 with keys and mouse and at 390×844 with taps and joystick. Both included throws and fetch. `critic-2/d-compare.jpg` and `critic-2/p-compare.jpg` compared those captures to the photographs.

- The richer sunrise, red scarf, windows, clock and trio read well. Still too regular: bulky trim versus 07–08, molded dog versus 22, paved-looking pond edge versus 13–14, hard light bands versus 15. The portrait ending lost the houses.
- The player could walk past the next pickup, the dog got underfoot, and the snowman blocked the carrot in one phone approach. A separate simultaneous-touch test also found that the second finger could miss Roll, and the first AudioContext construction blocked interaction for 181 ms here.
- Response: folded the dog's skull, ears, chest and body from adjoining planes. Changed the teal porch profile, angled the shutters, added ragged drifts to the banks, made imprints less regular and deepened the sunlit haze. Let the dog run off to one side, slow the kid for a moment at a find and move the camera around the snowman. Widened the portrait ending.
- Touch buttons now act on the second finger's press rather than waiting for a browser-generated click. Audio opens the output during page load but plays only on a gesture. The simultaneous joystick + Roll, mute/resume and rotation checks passed. A frame-by-frame replay from the hill also exposed the orbit cutting through a cottage. Replaced the unrestricted orbit with a close-up of the hat and a pullback down the lane. The same full desktop route now shows the snowman in all 14 sampled frames, the card and free play, with no extra requests.

### Round 3 · 53,375-byte playable

The third critic reached the card on desktop (1280×760, WASD and mouse) and phone (390×844, joystick, tap and swipe). They watched the dog fetch, built all three balls and collected all the pieces on both. They examined `critic-3/town.jpg`, `play.jpg`, `mobile.jpg` and `finish.jpg` side by side with the photos.

- The dog's new folded silhouette and the sunrise held up well. 07 and 09 still had more convincing layers and contact shadows at the roof and porch. Trees looked stamped and ice looked flat.
- In the phone shot `pface0.png` the kid hid the carrot and the hat was prominent under the controls. In `pface1.png` the sticks blended into the lamp and reeds. The throw burst was too hard to distinguish from the falling flakes versus 17. No control blockers.
- Response: built up the eaves from exposed layers with a rippled kraft edge and folded the roof snow into overlapping sheets. Changed the fir profiles and snipped individual branches. Replaced the pond's parallel bands with broken reflections of the pink sky and a lighter, uneven shore.
- Moved the finds away from the lamp and berries. Added carrot leaves, a folded paper marker, a side view of the selected piece and larger two-sided cutouts in a burst. A follow-up phone test found that the lens could still intersect scenery when rolling or facing a find. Extended the clearance test to the lens and the chosen piece. Checked the first Roll at normal and quarter speed. The packed game completed the whole touch route offline, showed all three finds clearly and rolled a fresh first ball after Play again.

### Round 4 · 34,529-byte packed page

The fourth critic played the full route on 1366×768 desktop and 390×844 touch, including throws and free camera movement. Both reached the card without a blocker. They compared `critic-4/start.jpg`, `walk.jpg` and `end.jpg` against 01, 07, 09, 15, 17, 22 and 25.

- The village, folded silhouettes, item guidance and sunrise worked. The base looked a little suspended and the regular ribs resembled a molded ornament. The folded dog could use more thickness at the ears, chest and paws. The awning needed a clearer underside.
- In `ptarget4.png` the composition cut off the kid and the dog as the hat came down. On desktop the dog was partly below the frame. The critic preferred the settled framing at sunrise.
- Response: buried more of the lower ball and folded a shallow, uneven lip of packed snow over its edge. Tightened its contact shadow, changed the spacing of the pleats and added overlapping tabs. Gave the dog folded ear rims, a layered bib and creased legs over angular paws. Folded support brackets under the porch. Started the reveal farther back, with an earlier pullback, without changing the last shot. Both revised routes reached the card and free play. Inspected 14 frames of the move on each: the kid now walks out from behind the snowman and both friends stay within the sides and bottom of the frame.

### Round 5 · 35,121-byte release

**Verdict: ship.** The fifth independent critic completed the snowman and watched sunrise at 1280×760 with keyboard and mouse and 390×844 with swipe, tap and joystick. The critic compared `critic-5/town.jpg` and `play.jpg` with the photographs, particularly 01, 08, 09, 15 and 22. No input or progression blockers.

- The long blue shadows, dog, layered roofs and warm reveal sold the diorama. The remaining tells are the repeating fir silhouettes, vertical pleats that are more regular than real hand folds, and flatter distant hills. The dog can briefly run behind the translucent thumbstick.
- Stopped here at five rounds. Kept the open, clean snow to make the tracks and pickups easy to see, the simple folded horizon for depth at small sizes and the large thumb target rather than shortening the dog's run or shrinking the control.

## Visual checks

The headed world-taste check (`run-I8YtUL`) measured all six 1280×720 views and all 25 references. No must-fix findings, clipped whites, failed requests, camera exceptions or console errors. It measured 60 fps (95th percentile 18 ms) on Apple M5. The quarter-speed strip showed continued idle motion.

- Opening vs 01–03: the long shadows stay blue, but the snow is brighter and softer than in the darker studies. The opening brightness was 0.655, between the snowy house (0.605) and street (0.668). The checker flagged brighter views and lower contrast against the whole collection, which also includes dark paper studies and a black backdrop. Kept the luminous snow instead of matching that mixed average.
- Porch and dog vs 07–09 and 22: our card is cleaner, colored and less corrugated. The exposed layers and folded muzzle carry the material without making every joint a dark line. The wide view preserves the layered stage of 04 without closing off the playable street.
- Reverse view vs 10 and sunrise vs 15: the buildings are taller and the windows warmer. The finish leaves more blue in the foreground and less orange fog across the faces, so the small trio stays distinct on a phone.

## Release checks

- Rebuilt from the dependency lock. The output matched the HTML played by the final critic byte for byte. **35,121 bytes on disk**, including the loader, markup, renderer, models, sound and gameplay. Compressing that whole file locally gives 26,541 bytes with gzip -9 or 26,179 with Brotli. These are not measurements of a hosted transfer. Each run fetched only the game document.
- Completed desktop and portrait quests through Stay awhile. With the network disabled, the 844×390 touch run opened the file, finished the quest, tapped Play again and grew a new ball. Also tested simultaneous joystick and Roll, rotation, a 320×568 display, the ice prompt and hiding/restoring the HUD. Checked the walk, fetch, cutout burst and push in a separate 0.25× strip.
- In equal 4.65-second idle samples before and after the three balls, the running audio context started 9, 24, 33 and 51 oscillators respectively. The measured audio peak fell below 0.00001 when muted and rose to 0.028 after unmuting.
- In regular headed Chrome on an Apple M5, fresh 1920×1080 and 390×844 (DPR 2, emulated touch) sessions were ready at 514 and 490 ms respectively. The startup windows including setup averaged 48.4 fps. Movement, rolling and seven throws measured 60 fps in both sessions, as did the lit village with flying birds. The longest observed interval in those gameplay samples was 18.7 ms. An earlier session was limited to 30 fps even on a blank page. No RTX 4060 or physical phone was available for direct measurement.
- `thumbnail.png` is a 1920×1080 capture from the game's sunrise camera with original paper letters drawn as paths. No downloaded type or image was composited into the frame.

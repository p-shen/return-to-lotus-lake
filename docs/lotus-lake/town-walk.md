# A walk through Lotus Lake

Updated December 25, 2026

## Direction and prototype choices

The player kept the [combined design](map-studies.md) with courtyard shortcuts and passenger ferries, chose a mix of cutaways and larger rooms, and asked to remove the Long Table. The east crossing is now Willow promenade. Shared meals moved to Lan’s noodle house. The hours, prices, visit lengths, unlock dates and dialogue below are prototype choices. These are fictional encounters.

![Market Lane, from the brick workshop to the bookbinder’s balcony](screens/market-balconies.png)

The main [town](http://127.0.0.1:4173/?town) now opens in Lotus Porcelain at 49°. The player chose Linen & Tea around town and First Shift for the courtyard. [See the character models and outfit rules](character-studies.md). The earlier camera trial below remains available separately.

## Market Lane and the lotus harvest

The player chose [three ideas from the town ballot](modern-town-ballot.md) for the playable town. Walk east from the camphor tree or open **G** and choose **Two Stools Noodles**. The brick and timber joinery sits low beside Lan’s cream mosaic tiles and blue sliding windows. Copper Drum has a glass shopfront, steel framing and a roof terrace. All three keep green tiles.

Look up for a red peony quilt above the noodle shop, a bamboo sleeping mat at Copper Drum and a blue and white school tracksuit at the bookbinder’s home. On dry days, residents take them in one at a time. The clothesline across the water follows suit.

**North ferry** is west of the square. In summer, click the shallow skiff or walk onto the pier and press **E**. Seeds go straight into the same kitchen stock as a supplier purchase. The seller uses the usual two-coin price and leaves reserved wages alone. Riding the passenger ferry stays free.

| Prototype time | What to look for |
| --- | --- |
| 06:00 | Fresh lotus heads arriving by boat |
| 08:00 | The seller splitting pods beside a bowl of peeled seeds |
| 11:30 | Split pods and shells around the stool |
| 14:00 | The skiff leaves for the day |
| 15:30 before rain or snow, otherwise 18:00 | Neighbors start bringing in the laundry, nine minutes apart. It stays indoors on wet days. |

![Early summer unloading beside the passenger ferry](screens/pod-landing.png)

The [clock rules](../../src/sim/lakeside.ts) use the saved day and tick. The 3D view animates the work. The [flat view](http://127.0.0.1:4173/?town&view=flat) and map switch between matching stills rendered from the same models. No additional save fields or quests are required. The summer harvest draws on the player’s recollection of abundant lotus seeds. The vendor, timings and household details are fictional.

**December 25 verification.** `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm exec vitest run test --maxWorkers=2 --testTimeout=60000` (331 tests) and `pnpm build` passed. Vite still reports large bundles. Playwright against the production preview on port 4173 passed all 88 existing Chrome checks. After moving the roastery plants onto the terrace and adding a map hint, the final build passed 16 checks across the courts, living town, market and streets suites, including two new skiff click tests. Manual checks covered the roof fade, the cleared pier, and empty rails after sleeping through to a rainy day. The seller’s hours and the visibility of the laundry at normal walking speed still need player feedback.

## A first walk

**G** opens the map. Choose **Drying yard** and press **R** or select **Step inside** when you arrive. The roof lifts, leaving the alley in view. Walk with WASD or the arrows. Click the sewing machine to inspect it, then press **E** to visit the tailor. Leave the conversation with Escape. Walk through the front door or press **R** to return outside.

![The tailor’s cutaway beside the linen gate](screens/living-tailor.png)

The carpenter’s workshop also opens in place. **Two Stools Noodles** and the **Brew house** have more room to move. All 20 buildings have furnishings and an entrance. The [flat view](http://127.0.0.1:4173/?town&view=flat) uses a rendered room image for each. You can save while indoors. Walking advances the café clock, including any shift you’ve delegated. A conversation, the map or a hidden tab pauses play.

![Lan behind the counter, with three round tables and a row of stools](screens/living-noodles.png)

Click a moving neighbor to walk up for a greeting, or press **F** within earshot. You can follow them to a destination. Try meeting the bookbinder or boatwright at home after 20:30. If they are out, leave a sketch or read the note by the door. A visit remembers whether they were there when you arrived.

## What changes over time

Open **Character → New around town** for discoveries and clues. Visit the camphor for a seasonal snack or supplies. Go to the bindery to browse, the island for tea, or the hill to make music. These visits are optional. The prototype also gives players who spend most days at the café a chance to see every change.

| Change | Early invitation | Opens by town day |
| --- | --- | --- |
| Camphor snack cart | Buy from the traveling merchant | 2 |
| Book stall near the bookbinder’s home | Browse or spend time with the bookbinder | 7 |
| Island tea garden | Visit the tea host or try the tea | 13 |
| Hillside bandstand | Visit the musician or play a tune | 21 |

Each season lasts eight days. Rain falls on days 3 and 6, turning to snow in winter. On days 7 and 8, visit the stone bridge for a seasonal celebration. Those gatherings are separate from holiday meal planning. Visit the same place in different weather or after dusk to see who has moved indoors, where the birds settle and which shutters have closed.

## 3D camera trial

The player reported that foliage and rooftops still blocked a walk and suggested looking down on a three-dimensional town. [Camphor Square](http://127.0.0.1:4173/?view=3d) tests this idea in a small independent scene. The main game now uses this view on WebGL 2 browsers.

![The 3D camera facing the chess table and tea house from the bridge approach](screens/square-3d.png)

Start on the stone lotus. Walk behind the chess player and under the camphor. Go north between the shops and press **R** to put a roof in front of the camera. Walk south across the bridge to have tea. Use **C** to compare 49°, 67° and 82° above the ground. The first angle keeps faces and storefronts legible. The second shows more of the path. The third helps inspect narrow gaps. The player liked the default 49° view during the playtest. Keep 49° as the starting and recenter angle for future 3D town work. The alternate angles, movement speed and short conversations remain prototype choices.

- [The scene](../../src/square/scene.ts) uses a perspective camera, screen-relative walking, click routes, rotation in quarter turns and a wheel zoom. The camera follows the player. View obstruction is checked between the camera and the character. Selected layers fade when they cross that line.
- [The ground plan](../../src/square/plan.ts) defines the trunk radii, walls, water, bridge and people. [The renderer](../../src/square/art.ts) builds the same dimensions in metres and adds roofs and foliage separately. The chess table stops feet but allows a conversation across it.
- The Three.js trial needs WebGL 2. It opens no game database. Conversations last until reload. It has four hosts and no shop simulation, career, stories, interiors or seasonal changes. The original game retains Phaser and its canvas fallback. Only the trial loads the 3D bundle.
- The painted town also gains more paving under the camphor, the willows and the school and market eaves. The planter and shop walls remain solid. Its collision still depends on hand-authored boundaries.

Validation on December 16 used `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm build`, `pnpm test` (211 passed) and `pnpm exec playwright test --config playwright.dist.config.ts e2e/square.spec.ts e2e/streets.spec.ts e2e/courts.spec.ts e2e/startup.spec.ts --timeout=90000 --workers=2` (11 passed). The first browser pass caught the chess table blocking speech. The [updated tests](../../test/square.test.ts) cover that distinction and the [browser walk](../../e2e/square.spec.ts) checks keyboard and pointer visits, an empty save store and a return to the painted town. Vite still warns about large chunks for the two renderers.

The live game connects the camera to the shared simulation, clock and saves. The trial is still available for comparing design studies.

### Model detail trial

The player clarified that resolution means the amount of modelling and visible detail in the art. [Compare the camphor and tea house](http://127.0.0.1:4173/?view=3d&models). The **Art detail** gallery shows all four styles at a fixed 49° elevation. Each preview uses the actual in-game mesh group, matching lighting and a consistent framing for each subject. A column heading sets both styles. Pick individual images to mix them, then choose **Walk the square**. **L** cycles both together. The camera, paving, collision footprints, residents and render resolution stay the same.

![Model comparison for the camphor and tea house](screens/art-detail.png)

| Style | Camphor triangles | Tea house triangles | Visible differences |
| --- | ---: | ---: | --- |
| Simple | 348 | 186 | Faceted crown, two roof planes, plain windows |
| Original | 8,280 | 19,730 | Existing clustered tree, ridged roof, gridded windows |
| Layered | 20,376 | 27,446 | Forking limbs, paired leaves, overlapping tile courses, patterned doors |
| Ornate | 104,328 | 86,454 | Dense leaf sprays, glazed roof ends, gold ridge trim, latticework and lantern tassels |

Counts include repeated instances in one example model. They describe mesh complexity. The live FPS display helps judge how a full square of each style runs on your device. The ornate crowns and upper branches fade together when they would hide a walker. The player approved **Layered trees and Ornate buildings** as the default for the 3D square. **Art detail → Default** restores this pairing. Explicit style links still take precedence, including `?view=3d&detail=original` for the earlier look.

[Geometry tests](../../test/models.test.ts) check triangle accounting and URL defaults. [Browser checks](../../e2e/models.spec.ts) exercise eight distinct previews, independent selections, reloading, switching while near the chess player and a phone layout. `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm build`, `pnpm test` (215 passed) and `pnpm exec playwright test --config playwright.dist.config.ts e2e/models.spec.ts e2e/resolution.spec.ts e2e/square.spec.ts --workers=1 --timeout=60000` (3 passed) succeeded. The build still reports large chunks.

### Render resolution trial

The separate monitor button controls pixel resolution. The six targets and number keys are trial settings. [Compare the same view](http://127.0.0.1:4173/?view=3d&res=1080&compare) or click the monitor button while playing. The walk pauses for the comparison. Each thumbnail captures the same camera, pose and lighting at a different WebGL drawing buffer size. The menu can take a moment to generate on a slower device.

Keys **1** through **6** select 360p, 540p, 720p, 1080p, 1440p and 2160p in order. Try walking past the shop signs and rotating toward the tiled roofs. Switch with the keys to preserve your position and camera. The FPS estimate counts active render callbacks over roughly a second. The displayed dimensions are the actual buffer size. Width follows window shape and the trial caps the buffer at the hardware limit and about 8.3 million pixels. A smaller screen downsamples higher settings.

**0** restores the original Auto behavior, which uses the display pixel ratio up to 1.5× within the same limits. Controls and text always use the browser's normal resolution. A fixed preset stays in the current URL as `res=1080` or another target height. A new trial without that parameter starts in Auto.

The [resolution tests](../../test/resolution.test.ts) cover sizing, aspect ratio, hardware limits and bad links. The [browser test](../../e2e/resolution.spec.ts) checks distinct previews, physical buffer sizes, camera and position continuity, a phone viewport and a conversation after switching. Type checking, the production build, 213 unit tests and both Chrome checks passed with `pnpm exec playwright test --config playwright.dist.config.ts e2e/resolution.spec.ts e2e/square.spec.ts --workers=1 --timeout=60000`. The build retains the large bundle warning.

## Shortcuts, ferries and meals

- In the **Drying yard**, fold or mend a sheet. The tailor opens the Linen gate. Cross it to the **Open-air cinema** to make rain sounds at rehearsal and see the patch in the evening projection. Films start at 18:00.
- At the **Brew house**, try a rice drink. Your host opens the Pear gate to the allotment. Try guessing the flavor with the lunch crowd later.
- The **North ferry** by the café and **South ferry** by the wharf serve both directions. Sit by the rower to fold a paper boat or listen to the water. Your last choice affects a repeat crossing. Either bridge remains a free walking route.
- Visit **Two Stools Noodles** near the canal. Pick a seat beside the family or the boat crew. Breakfast runs until 11:00, lunch until 18:00, then supper. The company changes, and your previous seat is marked with a bowl. You can wait for lanterns at Home.

![A passenger crossing](screens/passenger.webp)

The new interactions are short illustrated choices. Both shortcuts stay open after the first shared activity. You can keep walking along the outer lanes without taking either invitation. Sharing a seat at Lan’s is separate from family supper, holiday meals and hiring the cook. It uses no inventory and generates no revenue.

## Other walks to try

- From the square, pass the chess players and follow the road west. Pick up supplies, visit the kitchen garden and open the breakfast counter. Hire cover if you want to spend part of service outside.
- Walk up the lane west of the camphor. The hill path leads to the school, music room and wind pavilion. Draw a carp or heron with the child, then take the western fork to the kite maker.
- Start at the potter’s house beside the brewery. Try a cup. Walk along Willow promenade to Tea island and see who uses those cups. Take the stone bridge back to the courtyard.

The original ten doorstep visits offer two responses each. You can walk on without spending time. Choosing a response advances ten game minutes and keeps a memory of the last choice at that address. Reopening the visit the same day shows the result. Return another day for a greeting that remembers you. Neither the visits nor their connections require deliveries or award cash. During service the whole visit needs coverage and no outstanding player ticket.

## Town map

![The route from Camphor Square to the ferry](screens/living-atlas.png)

Press **G** to open the map. Hover or focus a pin for the route, residents, story availability and estimated walking time. Select it to walk to the door and start a visit. Click an open path for a walk with no visit. Manual movement cancels a route. In a close view, choose **Whole town** from the local map.

## Implementation

- [Streets](../../src/sim/streets.ts) defines a 1536 × 1024 outdoor space east of the three close views in saved world coordinates. [Terrain](../../src/sim/terrain.ts) gives grass and roads the same walkable land, with exclusions for water, walls, trunks and solid furniture. Click routing searches an eight-pixel grid, shortens the path along unobstructed segments and checks each crossed pixel boundary. A pin starts a walk. Reading the map pauses time.
- [Maps](../../src/sim/map.ts) binds 32 addresses to doorsteps. [Resident schedules](../../src/sim/townLife.ts) drive walking, greetings, household presence and visits. [Room plans](../../src/square/architecture/plan.ts) define physical furniture and host positions. [Indoor movement](../../src/sim/rooms.ts) uses local coordinates while retaining the outdoor return address.
- [Pastimes](../../src/sim/pastimes.ts) stores the last choice, day and visit count for each activity. The old shared-meal key remains in the save to preserve choices made before the move to the noodle house. New meals use the noodle house entrance.
- [The session](../../src/game/session.ts) stores the preview in `lotus.town-walk.1`. The regular slot retains its original identity. [Legacy saves](../../src/sim/oldStreet.ts) on the first outdoor painting load at the nearest corresponding doorstep and keep existing memories. [Courtyards](../../src/sim/courts.ts) stores visit choices, gate permissions and the active crossing. During a ride, simulation coordinates stay at the departure pier until arrival. The renderer derives the boat and camera positions from elapsed ticks, including on reload. Save data includes position and visits. An unfinished route is transient, so reloading leaves you standing where you saved.
- The close views remain available through **V** at existing addresses. **M** and **B** retain their timed shortcuts. Resting after exploring outdoors starts the next day outside the breakfast counter. [Save recovery](../../src/save.ts) recognizes earlier paths and moves affected visitors to legal ground.

![Willow promenade with the ferry channel and lotus pads](screens/willow-promenade.png)

## Earlier movement and depth tests from December 16

The player reported a slow, laggy walk and characters overlapping trees and doors. The new speeds and the amount of foliage that fades are prototype settings.

[The clock](../../src/runtime.ts) reports active milliseconds alongside the existing simulation ticks. Keyboard and click travel now move on each active frame in steps of at most one map pixel. Day length still governs production, character schedules and the ferry. Pausing, losing focus or a gap over 250 ms discards the elapsed interval for both walking and shop time. The town uses 120 map pixels per second and the close views use 168 to give roughly equal on-screen speed. Map estimates account for day length.

The walk mask excludes the planter, closed gates, tables, house fronts and sections of the seawall. A nearby visit or passing remark needs a clear path. Selecting a shop from afar still walks to its entrance. [Foreground layers](../../src/game/foreground.ts) use silhouettes from the current season’s art to cover the walker and route at selected trees, roofs and the cinema arch. The hero stays visible through the leaves. Saves on newly blocked pixels move onto nearby paving or their previous doorstep. Saves on clear ground retain their exact positions.

Two-second walks in an isolated 1366 × 768 Chrome development session gave the following readings. Counts use successive animation frames with a changed player position. The browser used the project’s SwiftShader launch flag. Measurements on other devices may differ.

| Day | Before | After |
| --- | --- | --- |
| 24 minutes | 41 of 121 frames, 52 pixels/s | 121 of 121 frames, 121 pixels/s |
| 48 minutes | 20 of 121 frames, 25 pixels/s | 121 of 121 frames, 121 pixels/s |

The final build passed `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm test` (207 tests) and `pnpm build` with the existing Phaser size warning. [Motion tests](../../test/motion.test.ts) cover both day lengths, blocked feet, pauses, host placement and loading older positions. An initial browser run exposed a courtyard pacing issue. After matching speeds across zoom levels and retrying a Chrome profile startup timeout, all 15 checks passed with `pnpm exec playwright test --config playwright.dist.config.ts e2e/streets.spec.ts e2e/courts.spec.ts e2e/keyboard.spec.ts e2e/guide.spec.ts e2e/canal.spec.ts e2e/walk.spec.ts e2e/market.spec.ts e2e/travel.spec.ts --workers=2 --timeout=90000`.

The next map should separate ground, solid footprints, foreground shapes and interaction points when the artwork is authored. Hand-tracing these against one painting still leaves small alignment differences. Check the square, either gate and the northern lane at the player’s usual window size before revisiting the engine choice.

## Verification of the combined layout

- `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters` and `pnpm build` passed. Vite still warns about the size of the Phaser bundle. `pnpm test` passed 201 tests. The movement test covers 900 ordered doorstep pairs with both gates closed. [Courtyard tests](../../test/courts.test.ts) compare walking times, exercise keyboard traversal, resume both pier and gate saves, check seating across a meal boundary and migrate an older outdoor visit.
- `pnpm exec playwright test --config playwright.dist.config.ts e2e/courts.spec.ts e2e/streets.spec.ts e2e/canal.spec.ts e2e/guide.spec.ts e2e/market.spec.ts --workers=2` passed all 11 targeted Chrome tests. The [new browser tests](../../e2e/courts.spec.ts) exercise the red fish patch, both invitation routes, mid-crossing reload and returning for supper. A separate isolated Chrome session visited the local release on port 4173 and captured the images above.
- The next playtest should check whether players notice an open gate without using the map, and whether they feel drawn back to a particular group at supper. The agent votes in the map studies reflect design opinions only.

## Verification of the first town layout

- `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm build` and `pnpm test` passed. The production build retains the Vite warning about the Phaser chunk. All 196 tests passed. [Street tests](../../test/streets.test.ts) cover 576 ordered doorstep pairs, water collision, matching close views, cast hit targets, visit eligibility, memory and a real assistant sale.
- `pnpm exec playwright test --config playwright.dist.config.ts e2e/streets.spec.ts e2e/market.spec.ts e2e/guide.spec.ts e2e/canal.spec.ts e2e/notebook.spec.ts --workers=2` passed all 12 tests in Chrome. The [new walks](../../e2e/streets.spec.ts) include an imported supper save, keyboard movement, the Tea island crossing, a reload while visiting, a return to the café and loading all four seasonal paintings.
- Separate WebKit and Firefox profiles on the local production server clicked the chess player, walked to the school and saw the red-booted heron at the kite maker. The server returned all 41 production files byte-for-byte. These are functional checks. The feel of walking speed and repeat visits still needs player feedback.

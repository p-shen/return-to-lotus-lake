# Engineering notes

## Current renderer and character studies

The story and town use Three.js on WebGL 2 by default. `?view=flat` selects Phaser, also used without WebGL 2. The two renderers use the same simulation and saves. The current art build shares world geometry and character models with the offline artwork generator. See [art direction](art-direction.md) for the rebuild commands.

The [modern wardrobe viewer](character-studies.md) has ten proposals and three independent rankings. It does not open the save database. It loads only on `?view=characters`. Changing a heart records a preference under `lotus-lake:modern-wardrobe` in local storage. The player chose First Shift for work and Linen & Tea for town. The avatar switches by district. Grandma and the assistant switch by assignment. Explicit wardrobe overrides use the URL or a separate browser preference. No saved world migration is needed. The original implementation notes below describe the earlier Phaser milestone.

## Living town • December 18, 2026

The [ten-phase plan](../superpowers/plans/2026-12-18-living-town.md) expands the map to 32 addresses with 20 walkable interiors. See the [walkthrough and screenshots](town-walk.md) for controls, prototype schedules and unlock rules.

- The ground mask comes from the same land, trunk, deck and wall measurements as the models. This lets players cut across the grass or pass behind roofs. A camera limit keeps the finished shore in view. The close districts stay still at default zoom so clicking a second landmark while walking remains predictable.
- A saved room retains the outdoor doorway and stores a local floor position. The tailor and joinery open in place in Three.js. Other rooms have their own scene. Phaser displays the offline renders with the same fixture routes, host schedule and actions. Run `pnpm art` to regenerate the paintings, including the interior images and seasonal additions to the map.
- The simulation drives walking schedules, open hours, returns home, ambient motion and weather. Street greetings pause time. Home visits record who was present at the start. Time spent walking inside or taking an outing still counts toward café service. The preview has a separate slot. Earlier saves get empty activity histories and retain the previous shared-meal memory.
- The clock also opens four neighborhood additions for players who prefer spending mornings at the café. Timing, prices, household access and how often two walkers meet are still open to playtesting. Street conversations are short greetings. The bookbinder and boatwright retain the deeper relationship arcs.

### Validation

`pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `pnpm exec vitest run test --maxWorkers=2 --testTimeout=60000` (328 tests) and `pnpm build` passed. Vite warns about large chunks including Phaser. The production Chrome run passed 87 tests. After the flat-view cart change, all 18 affected browser checks passed, including a new test for clicking the striped canopy. The browser checks used local Vite preview, Chrome with SwiftShader enabled and isolated profiles. They cover both story routes, service, room entry and return, saving indoors, street greetings, activities and older saves. Physical-device frame rates and long-term balance remain unmeasured.

## Original implementation

December 14, 2026 · [First playable plan](../superpowers/plans/2026-12-13-first-playable.md) · [Canal plan](the-long-way-home.md) · [Observed routes](playtest.md)

The repository started with a license and a short README. All six paths in the handoff archive were absent and were added verbatim. The approved browser stack supersedes the pre-inspection notes in the archive. The game has no server or network dependency beyond serving its own static files. Cloudflare Pages is a proposed destination if publication is requested separately.

## Connected town update

December 16, 2026 · The [town walk](town-walk.md) extends the three close views with one continuous outdoor map, 30 destinations and four seasonal paintings. It describes the collision mask, clocks, saves and verification for this revision. The initial engineering baseline follows.

## Technical approach

The baseline on `main` was `2d190a3`. It had no package manager, simulation, asset pipeline, tests or deployment setup. The [handoff](conversation-handoff.md) predates the subsequent browser stack approval. The version numbers below describe the project’s installed tools. Reproduce them with `pnpm install --frozen-lockfile`.

The courtyard needs continuous movement, layered illustrations and a clock that can keep a kettle and a customer in sync. The ledger and chalkboard need keyboard focus, legible text and ordinary form controls. Phaser draws the first group and React renders the second. Neither owns inventory or advances a service independently. That separation lets a scripted player, the real counter, a trained assistant and a forecast all use the same transactions.

- **Game rules** use strict TypeScript 7 and serializable values. The map is small, so the game keeps both neighborhoods active on a single main-thread clock. Applying commands to immutable worlds lets the kitchen calculate a service forecast without saving or affecting the live game.
- **World** uses [Phaser 4.3](https://phaser.io/phaser4) with WebGL preferred and Canvas available, two 960 × 540 neighborhoods, a 1920 × 1080 fitted surface and original local WebP illustrations. [Tiled JSON](https://docs.mapeditor.org/en/stable/reference/json-map-format/) supplies destinations, approach points and collision rectangles. Phaser handles camera, pointer translation, layered sprites and effects. Its Web Audio context carries an original synthesized score and positional layers. Graphics and audio may fail independently of a saved breakfast.
- **Interface** uses React 19, Tailwind CSS 4, local fonts and standard DOM buttons, inputs and disclosures. Zustand 5 exposes the current session to React at meaningful changes. A planning page is part of game state. Held movement, hover, focus memory and volume are device details.
- **Persistence** uses [Dexie 4 transactions](https://dexie.org/docs/Dexie/Dexie.transaction%28%29) over IndexedDB, plus Zod 4 for structure and game-specific checks for consistency. Keep one authoritative slot, one rolling backup and a quarantine slot. Exporting is useful before a change of origin.
- **Build and verification** use pnpm 10, [Vite 8](https://vite.dev/guide/build.html), Vitest 5 and [Playwright](https://playwright.dev/docs/browsers). A dynamic import loads the renderer and the build separates Phaser, UI libraries and persistence libraries for caching. The court, cast and walk cycle are required at startup. Seasonal images, canal scenery, diners and story scenes load on demand. An unavailable canal image falls back to an interactive plan. The Phaser bundle still exceeds Vite’s size warning threshold.

### Static output

Serve the contents of `dist/` from the origin root. The game loads its own JavaScript, artwork and fonts. A clean build includes `LICENSE.txt` and `notices.md`. [Vite’s license option](https://vite.dev/config/build-options.html#build-license) collects the bundled JavaScript notices. The [build script](../../scripts/notices.mjs) adds the installed font, Tailwind CSS and EventEmitter3 notices missing from that list. The resulting notice is a separate file. Changing the site, scheme or port changes which local IndexedDB database the player sees. Export and import a save when moving the game.

### Audio and responsiveness

Phaser owns the audio context. After interaction, the game requests only audible loops from a short-lived web worker. It synthesizes mono samples and transfers each buffer once. Only the next active frame can start a loop. Muting, pausing, hiding the tab or leaving the scene while a track renders therefore cannot start an unwanted sound. The worker terminates after the queue drains. Short action cues play directly. If the host blocks workers the same synthesizer can run on the main thread, with a possible pause on the first click. The [timing comparison](playtest.md#first-click-and-music) covers both music and ambience.

## Ownership

| Part | Owns |
|---|---|
| `src/sim/world.ts` | The current serializable world, action routing, active ticks and dawn |
| `src/content.ts`, `src/sim/demand.ts` | Prices, ingredients, timings and finite visits |
| `src/sim/map.ts`, `src/maps/{courtyard,canal}.json` | Ground coordinates, the Tiled object layers, blocking rectangles and click paths |
| `src/sim/production.ts`, `garden.ts` | Input lots, timed jobs, recorded filling methods and tending |
| `src/sim/service.ts`, `tickets.ts`, `helper.ts` | Opening, reservation, shared ticket actions, settlement and closure |
| `src/sim/forecast.ts`, `economy.ts` | Price-sensitive estimates, actual cash, operating cost and the supplied commission |
| `src/sim/story.ts` | Opening, remembered lotus-seed choice, first shift away and supper |
| `src/sim/calendar.ts`, `land.ts`, `cart.ts`, `delivery.ts` | Seasons, productive ground, foraging, seasonal supplies and optional morning purchases |
| `src/sim/menu.ts`, `equipment.ts`, `processing.ts`, `cook.ts` | The active menu, equipment, workshop stations and paid preparation |
| `src/sim/people.ts`, `routines.ts`, `family.ts`, `table.ts` | Visits, explicit relationships, family stages, home and seasonal meals |
| `src/visits.ts`, `src/keepsakes.ts` | Personal projects and scenes that remember earlier choices |
| `src/game/session.ts` | Browser lifecycle, queued checkpoints, walking input and Zustand projections |
| `src/view.ts`, `src/game/` | Phaser scene, depth, effects, hand-authored procedural audio and input preferences |
| `src/game/score.ts`, `score.worker.ts`, `sound.ts` | Procedural music and ambience, background sample generation, active mixing and transaction cues |
| `src/ui/` | React views, accessible controls, disclosures and dialogue |
| `src/save.ts`, `src/sim/model.ts`, `integrity.ts` | Versioned Zod envelope, cross-reference validation and atomic IndexedDB writes |

The browser can submit a command or an elapsed frame. The simulation never reads wall time, the DOM, audio positions or graphics state. Both the proprietor and helper invoke the same ticket transitions. Invalid actions leave the existing world unchanged.

## Timing contract

At normal pace 50 ms gives one tick, 30 ticks give a minute, and 28,800 ticks give 06:00 through 22:00. Relaxed pace halves the input to the accumulator. Planning, conversation, crafting decisions, save screens, lost focus and document visibility are independent reasons to stop. Reset the fractional remainder and frame baseline on pause transitions. Discard gaps over 250 ms. Navigation and staff use one clock. Waiting explicitly steps the same simulation. Ending early settles service, ages stock, advances tended beds and preserves the remaining duration on unfinished jobs.

Each step moves the proprietor, completes due production, lets the assistant finish a due action, pays an ending shift and clears expired visits, promises and seats. Closed periods release outstanding tickets. A new visitor arrives only on a scheduled tick in an open period. A closing tick can pay both the last eligible receipt and wage. Home settles service, returns unbrewed stock, posts food losses, writes the closing books and starts the new day. An optional morning delivery then tops up missing raw ingredients. It skips the whole purchase when it would leave less than a shift’s wage. The first opening anchors each period’s finite schedule. Reopening cannot generate a second list.

## Stock and money

- A new food batch checks station, space, recipe and ingredients. It deducts inputs, reserves a slot and records a completion tick. Completion removes the job and creates one costed lot. Fresh food lasts through the following day. Trial folds are saved before any inputs are spent.
- The board caps each item and filters out untrained drinks on a covered shift. The estimate steps a copy up to opening and rehearses the actual booked service. This accounts for batches in progress, a busy kettle, assistant handling time and the return to solo coverage. It assumes prompt player actions and no further purchases or cooking. The actual ledger records completed exchanges only.
- Ordinary orders progress through offer, acceptance, packing and brewing as needed, then one handover. A waiting order counts against availability. Acceptance assigns one actor, holds food lots and reserves a ready cup or dry ingredients. A preorder already owns its three portions and locked price. A cancellation returns holds, returns unbrewed stock or lets a detached brew finish as one spare cup.
- Payment consumes lots and posts the ticket ID once. Ingredient costs follow portions in hundredths of a coin. Purchases affect cash immediately. A shift reserves ten spendable coins and posts the agreed wage once, including early closure. A departing assistant passes unfinished work to the proprietor. An unaffordable shop without a sellable route can prepare a supplied commission with no reusable inputs. Two homemade jars are a sellable route even with zero cash, since wrapping costs only time.
- Making a batch of pear preserves takes a pear and two coins for jars and sugar. Each of the two homemade jars carries one coin of cost. The packing bench takes both jars for one shelf slot. They compete for the third food line with other specialties. An ordinary afternoon offers one pickup. A gathering afternoon offers two. At the end of the second day, unsold jars return to the pantry at the same cost for another batch or a tart. The cart’s preserves can fill tarts but cannot carry the shop’s label.
- After supper a second worker can learn one of the player’s recorded batches. An assignment spends four coins and occupies the same real station, ingredients, space and completion time as personal preparation. The next eligible sale uses the same quality and cost. Duties cannot overlap or use a reserved assistant wage.
- Paid assistant service while the player is at the bench, garden, courtyard tables, supplier or lane records the first away receipt. The bench conversation supplies the other part of the invitation. The meal stores its own account of the first morning shift. End-of-day resets do not rewrite those memories.

## Saves

The session queues a checkpoint on commands, significant kitchen or service changes and when the page is hidden. During a quiet walk it saves after 100 active ticks, about five seconds at normal speed or ten at relaxed speed. Loading a save or restoring an earlier walk starts that interval from the saved time. An explicit **Save now** confirms the write.

A snapshot contains version, revision and the complete world. Transient key presses, click paths, the previous animation frame and audio are rebuilt. Dexie checks the current revision and rotates a valid previous save inside the same write transaction. An unreadable current slot blocks writes. Explicit recovery keeps the old raw value in quarantine. The database remains `lotus.v1`. Version 2 is the file format. An opening-chapter v1 snapshot is parsed on a copy with `town: null`, including a real brewing ticket or a meal in progress. The original slot changes only on a successful checkpoint. New optional v2 fields default to inactive or zero. A table entry without a `servedAt` tick retains its original seasonal illustration. New entries select the illustration and dialogue at the end of the 35-minute meal and keep that choice when the notebook reopens. Newer versions, incomplete records and inconsistent references require explicit recovery. Preserve representative save files in `test/fixtures/` when evolving the schema.

Snapshots validate positions, panel prerequisites, ID sequence, dates, prices, costed lots, timed stations, ticket links, reserved quantities, menu limits, shifts, visits, seats and story evidence. Closing cash must reconcile with the next day’s changes. Where itemized entries still exist, rebuilding the daily totals must reproduce the saved summaries. Daily records keep the latest 30 days. The detailed ledger keeps today and up to seven previous days. Preferences use separate device storage and are excluded from exported game progress. Storage can be cleared by the browser. Export a portable copy for long-term use.

## Design boundaries

The brief’s four-item introduction is a complete playable path. The planned day count is an observation window. A quick route and a much later meal both work. The [family table](family-table.md) updates the handoff with the player’s confirmed preparations. Family names, tuanzi shape and the precise meat in the filling remain open. A test can verify that the assistant worked while a player left. It cannot verify that a player *wanted* to leave.

## End-to-end implementation sequence

Each stage has an executable route. The [first chapter plan](../superpowers/plans/2026-12-13-first-playable.md) records the initial build steps. The [canal chapter](the-long-way-home.md) records the extension after proving the opening loop.

| Stage | Player action and engineering work | Verification |
|---|---|---|
| 1. Reach the counter | Walk a collision-checked route, stop for dialogue, suspend the tab and load at the same spot. Separate the fixed clock, world and renderer. | Clock, map, travel, tab and recovery tests |
| 2. Sell breakfast | Steam or pan-fry a kit, hold two portions and start tea. Link the job to the ticket and post one payment. | Reload during brewing, cancel, hand over and reject repeated completion |
| 3. Find a method | Tend a new bed, try a filling, follow both guides and use the result on a later day. Cost each portion when sold. | Plant through sale, reload mid-fold, compare folding with Repeat |
| 4. Leave the counter | Train the assistant, forecast finite demand, protect the wage and hear about a paid household order at the lake. | Away receipt, half-shift return, handover at closing, zero-cash commission |
| 5. Sit with Grandma | Set aside a changing household order, share lotus seeds and join supper. Preserve the first receipt after old records rotate out. | Day 8, day 28 and 40 paid mornings |
| 6. Follow the canal | Migrate a live ticket and a supper save. Add a second map and calendar to the same world. | V1 fixtures, path checks, visits while paid work continues, seasonal art and failed art |
| 7. Choose a specialty | Add kitchen and workshop methods, harvesting paths, seasonal ingredients, costed purchases and equipment. Teach a second worker and set an optional supplier order. | Recorded drinks, milling, preserves, bakes, specialty limits, counter retail, two wages, delivery and expiry |
| 8. Stay in town | Give residents schedules, projects and voluntary relationships. Vary celebrations by season and who shares the table. | Friendship, dating, wedding, five child stages, festival attendance, missed years and the 64-morning shop |

Before changing time or balance, reproduce the [observed routes](playtest.md). Price changes can invalidate the stored cost of a batch. Preserve the existing cost on outstanding jobs, lots and receipts or write a migration with both old and new fixtures. Keep the same decision in the chalkboard, worker, counter, ledger and decoder.

## Rulings I made

These were engineering or editorial decisions in implementation order. They are separate from the player's original commitments.

| Decision | Reason | Cost if wrong |
|---|---|---|
| Retain the existing local feature branch and split presentation across `src/ui` and `src/game` | The scene and shared changes were already here. More than one view needed the same controls. | More files to follow than the initial layout sketch suggests. |
| Implement purchase and sale paths before the complete ledger view | A planted bun needed to pass through a real transaction first. | A temporary gap between the transaction and what players could inspect. |
| Check activities for the supper invitation | Players can take time off or work short mornings. | A quick route can reach supper in three days. |
| Keep the first receipt away and the meal in the notebook | Ordinary financial history expires. | A small amount of data survives indefinitely. |
| Prefer WebGL and retain Canvas | A missing WebGL context blocked startup. | Phaser remains the largest code download. |
| Add forecasts, audio controls, a slower day and save cross-checks | Play exposed ambiguous costs, timing and recovery. | More settings, more calculation in planning and stricter compatibility checks. |
| Leave unconfirmed food and family details open | The player subsequently supplied the [preparations](family-table.md). The shape and precise filling meat are still unknown. | More illustration and writing work if later details differ. |
| Reserve subjective judgments for participants | Scripted runs measure routes, time and money. | The actual pacing and appetite for another season may differ. |
| Treat a misleading coverage label as an important defect | A player could walk away from their own accepted order. The HUD now names that ticket. | More prominent reminders while sharing a shift. |

### Deferred minors

The ordinary first-chapter schedule does not fill four seats at once. That chapter uses a boundary fixture to check overflow. The later holiday rush now reaches the same condition in live play, including two takeaway orders. The quiet opening remains intentional.

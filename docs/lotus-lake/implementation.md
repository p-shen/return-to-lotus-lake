# Engineering notes

December 14, 2026 · First playable · [Tests and observed routes](playtest.md) · [Plan](../superpowers/plans/2026-12-13-first-playable.md)

The repository started with a license and a short README. All six paths in the handoff archive were absent and were added verbatim. The approved browser stack supersedes the pre-inspection notes in the archive. The game has no server or network dependency beyond serving its own static files. Cloudflare Pages is a proposed destination if publication is requested separately.

## Ownership

| Part | Owns |
|---|---|
| `src/sim/world.ts` | The current serializable world, action routing, active ticks and dawn |
| `src/content.ts`, `src/sim/demand.ts` | Prices, ingredients, timings and finite visits |
| `src/sim/map.ts`, `src/maps/courtyard.json` | Ground coordinates, the Tiled object layers, blocking rectangles and click paths |
| `src/sim/production.ts`, `garden.ts` | Input lots, timed jobs, recorded filling methods and tending |
| `src/sim/service.ts`, `tickets.ts`, `helper.ts` | Opening, reservation, shared ticket actions, settlement and closure |
| `src/sim/forecast.ts`, `economy.ts` | Price-sensitive estimates, actual cash, operating cost and the supplied commission |
| `src/sim/story.ts` | Scenes available by activity, saved choices and family memory |
| `src/game/session.ts` | Browser lifecycle, queued checkpoints, walking input and Zustand projections |
| `src/view.ts`, `src/game/` | Phaser scene, depth, effects, hand-authored procedural audio and input preferences |
| `src/ui/` | React views, accessible controls, disclosures and dialogue |
| `src/save.ts`, `src/sim/model.ts`, `integrity.ts` | Versioned Zod envelope, cross-reference validation and atomic IndexedDB writes |

The browser can submit a command or an elapsed frame. The simulation never reads wall time, the DOM, audio positions or graphics state. Both the proprietor and helper invoke the same ticket transitions. Invalid actions leave the existing world unchanged.

## Timing contract

At normal pace 50 ms gives one tick, 30 ticks give a minute, and 28,800 ticks give 06:00 through 22:00. Relaxed pace halves the input to the accumulator. Planning, conversation, crafting decisions, save screens, lost focus and document visibility are independent reasons to stop. Reset the fractional remainder and frame baseline on pause transitions. Discard gaps over 250 ms. Navigation and staff use one clock. Waiting explicitly steps the same simulation. Ending early settles service, ages stock, advances tended beds and preserves the remaining duration on unfinished jobs.

Each step moves the proprietor, completes due production, lets the assistant finish a due action, pays an ending shift and clears expired visits, promises and seats. Closed periods release outstanding tickets. A new visitor arrives only on a scheduled tick in an open period. A closing tick can pay both the last eligible receipt and wage. The first opening anchors each period’s finite schedule. Reopening cannot generate a second list.

## Stock and money

- A new food batch checks station, space, recipe and ingredients. It deducts inputs, reserves a slot and records a completion tick. Completion removes the job and creates one costed lot. Fresh food lasts through the following day. Trial folds are saved before any inputs are spent.
- The board caps each item and filters out untrained drinks on a covered shift. The estimate runs the same visitor selection on a copy, leaving proposed tickets outstanding to protect stock. It assumes timely service and ready stock. The actual ledger records completed exchanges only.
- Ordinary orders progress through offer, acceptance, packing and brewing as needed, then one handover. A waiting order counts against availability. Acceptance assigns one actor, holds food lots and reserves a ready cup or dry ingredients. A preorder already owns its three portions and locked price. A cancellation returns holds, returns unbrewed stock or lets a detached brew finish as one spare cup.
- Payment consumes lots and posts the ticket ID once. Ingredient costs follow portions in hundredths of a coin. Purchases affect cash immediately. A shift reserves ten spendable coins and posts the agreed wage once, including early closure. A departing assistant passes unfinished work to the proprietor. An unaffordable shop without a sellable route can prepare a supplied commission with no reusable inputs.
- Paid service while the player is at the bench, garden, supplier or lane records the first away receipt. The bench conversation supplies the other part of the invitation. The meal stores its own account of the first morning shift. End-of-day resets do not rewrite those memories.

## Saves

A snapshot contains version, revision and the complete world. Transient key presses, click paths, the previous animation frame and audio are rebuilt. Dexie checks the current revision and rotates a valid previous save inside the same write transaction. An unreadable current slot blocks writes. Explicit recovery keeps the old raw value in quarantine. Older incomplete development snapshots can require recovery. A future released format needs a tested migration before its schema changes.

Snapshots validate positions, panel prerequisites, ID sequence, dates, prices, costed lots, timed stations, ticket links, reserved quantities, boarded limits, shifts and story evidence. Daily records keep the latest 30 days. The detailed ledger keeps today and up to seven previous days. Preferences use separate device storage and are excluded from exported game progress. Storage can be cleared by the browser. Export a portable copy for long-term use.

## Design boundaries

The brief’s four-item introduction is a complete playable path. The planned day count is an observation window. A quick route and a much later meal both work. The [family table](family-table.md) updates the handoff with the player’s confirmed preparations. Family names, tuanzi shape and the precise meat in the filling remain open. A test can verify that the assistant worked while a player left. It cannot verify that a player *wanted* to leave.

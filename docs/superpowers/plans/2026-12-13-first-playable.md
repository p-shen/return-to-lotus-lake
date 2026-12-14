# Return to Lotus Lake First Playable Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Grow scallions, record and sell a bun, pay a helper to serve real customers while walking away, then share a meal with Grandma.

**Architecture** — One deterministic simulation owns the whole neighborhood. Phaser renders the world and React controls send the same commands as the helper. Save a complete snapshot between commands so that restoring a scene never replays a receipt.

**Approved technical direction, December 13, 2026** — Strict TypeScript, Phaser 4 with WebGL, React and Tailwind, Zustand for UI projections, Vite and pnpm, Vitest and Playwright. Use Tiled for authored layouts, Phaser audio for ambience, Dexie over IndexedDB with Zod validation for saves. Cloudflare Pages is the intended static host when publishing is separately requested.

**Spec** — Read the [decision history](../../lotus-lake/conversation-handoff.md), [v0.1 brief](../../lotus-lake/design-brief.md) §§5–12 and [kickoff](../../lotus-lake/engineering-kickoff.md) together.

## Global constraints

- Confirmed direction includes a returning male proprietor, living and retiring Grandma, hands-on discovery, repeatable methods, compact farm, purchased staples and meaningful paid help.
- A gentle continuous clock pauses everywhere during dialogue, planning and browser inactivity.
- The store supplies recurring income. Exclude shipping, combat and aquariums.
- Preserve the warm hand-drawn lakeside direction. Keep names, kinship language, precise family recipes and food illustrations provisional.
- Preserve youtiao and rice noodles for subsequent menu work. Broader seasons, roasting, romance, marriage and optional children follow the first playable.

## Review focus

- An inactive tab returns during dialogue. Closing only one pause reason leaves time frozen (1).
- A save is truncated or written by a newer build. Preserve the original and offer recovery (2).
- The last portion is requested twice. Only the first reservation succeeds (3).
- Closing coincides with a helper’s final handover. Pay both parties exactly once (6).
- A player runs out of cash and skips several days. Recovery and the meal remain reachable (7–8).

---

## Baseline and working choices

On 2026-12-13, clean main at 2d190a3 tracked only LICENSE and a one-line README.md. The six new archive paths had no collisions. There was no engine, code, art, package manifest, lockfile, build, test suite, server or deployment convention. Local checks found Node v26.7.0, npm 11.19.0 and Python 3.9.6. The instructions and four handoff documents remain unchanged.

The approved stack supersedes the initial Canvas 2D and plain JavaScript proposal. Phaser handles input presentation, sprites, camera and effects. The TypeScript simulation owns all gameplay including off-camera work. Expose only changed UI values through Zustand. Keep React out of the frame loop. Use temporary vector scenery until the layout warrants Tiled object layers. Convert Tiled positions and collision shapes into simulation coordinates at load. Never persist Phaser objects or use audio playback to schedule simulation events.

**Proposed playtest configuration** — Desktop keyboard and mouse, late summer, roughly eight days of story, no stamina. Try a 06:00–22:00 day in 24 active minutes. Use one neighborhood, four principal roles, finite walk-ins, four products, counter pickup, two tables with four seats, one helper and one optional shelf. All quantities, controls, prices, scene triggers and timings below are adjustable experiments. The calendar never locks a player out.

### One service to build toward

A regular usually takes two tuanzi home. After their first pickup, note that routine. On a later visit they mention a guest and request three tomorrow. The player can earmark three portions or decline. Show the difference between total, promised and free stock before opening. A four-portion batch now leaves just one for walk-ins. The helper can explain a sold-out board through the same numbers the player saw when planning.

Try a four-portion batch costing 8 coins, standard price 6 each and a fixed shift of 10. Four sales yield 24 − 8 − 10 = 6 before other expenses. Two sales yield 12 − 4 − 10 = −2 with two portions still in stock. Track a bulk purchase as cash out when bought, carry cost through batches, recognize sold portions at handover and write off expired portions separately. This comparison is arithmetic, not evidence that four customers will arrive. Test actual demand before tuning.

### State and time contract

- In src/sim/world.ts expose newGame() → World and apply(world, command) → World. Use plain serializable data, immutable updates and a tagged command with named fields. Rejected or repeated terminal actions leave state unchanged. Advance one tick with {type:'tick'}. Keep input, DOM, storage and wall time outside simulation rules.
- src/runtime.ts samples animation frames. Accumulate 50 ms per tick, 30 ticks per game minute, 28,800 per day. Drop gaps over 250 ms. Clear held inputs, fractional time and frame baseline on pause changes and load. Combine hidden, blurred, explicit pause, dialogue, planning, staffing and recipe editing independently. Allow panel choices while paused. No business timers in views.
- Each tick moves actors, advances tended crops and completes due jobs, then resolves already scheduled handovers, settles ending shifts and closes expired windows before admitting new requests and assigning work. Resolve ties by stable ID. At 22:00 release unfilled walk-ins, stop growth and production, permit conversation and rest. Early rest closes service by the same rules. Resume unfinished batches with remaining ticks next morning. No simulated overnight work.
- Use authored string keys for content and persisted increasing IDs for lots, method revisions, jobs, tickets, visits and shifts. Never reuse IDs across mornings. Pin method, quality, price and cost on committed work. Ledger keys sale/<ticketId> and wage/<shiftId> prevent double settlement. Persist bounded daily summaries after closing settled work.
- Save {version:1, revision, world} including day/tick, next ID, positions, crop care, lots and holds, money, methods, station work, menu, demand cursor, seats, tickets, staff training and shifts, ledger, relationships, milestones and any dialogue or trial step. Restore the panel, recompute browser pauses and wait for Resume. Never calculate elapsed time from a save timestamp.
- Save after economic and story changes, every five active seconds, on hide and on explicit save. Write one validated JSON value under lotus.v1 with a previous-good backup. Check revision before replacing a save and pause on a conflicting tab. Validate IDs, references, quantities, holds and version before use. Never overwrite unreadable or newer data automatically. Offer a valid backup or explicit new game. Report failed writes and retain the live session.

## Implementation sequence

Paths are relative to the repository root. All eight steps have been implemented. Consult the playtest record for actual results. Test snippets illustrate assertions using Vitest. In test/play.ts provide play(...commands) → World from newGame(), continuing from a supplied World when passed first. Translate fixture strings into player commands with bounded waits. Use explicit fixtures only for isolated boundary tests.

### Task 1: Walk from the courtyard to the garden

- [x] Set up strict TypeScript, pnpm, Phaser WebGL, React, Zustand, Tailwind and Vite.
- [x] Implement createClock in src/runtime.ts and step(world,dx,dy) in src/sim/world.ts. A capped tick currently represents wind-down. Introduce apply and explicit day transitions with the first service.
- [x] Render temporary art from src/art.ts in src/view.ts. Use src/main.tsx for time, inspection and pause. Walk with WASD or arrows, inspect with E or click and resume with Escape.
- [x] Verify clock, collision and movement with test/clock.test.ts and walk to the garden in e2e/walk.spec.ts.
- [x] Revisit character depth sorting. The Tiled map separates walkable ground and obstructions. Actors sort by foot position and the counter and stools mask the lower body.

### Task 2: Resume a walk safely

**Files** — `src/save.ts`, `src/main.tsx`, `src/view.ts` and `test/save.test.ts`.

- [x] Install dexie, zod and a test IndexedDB adapter. Test load(db) and save(db,world,expectedRevision) asynchronously in test/save.test.ts. Round-trip a walk to the garden, reject truncated or version 99 snapshots without changing the record, and reject a stale second writer.
- [x] Run pnpm exec vitest run test/save.test.ts and verify the missing persistence fails.
- [x] Implement async load and save in src/save.ts returning status and revision, plus world on successful load. Validate with Zod and compare revision, rotate backup and write in one Dexie transaction. Add Playwright coverage for browser reload, save export and import.

- [x] Connect save triggers and a resume screen in main.tsx. Add invalid-reference, stale-revision and throwing-write cases to save.test.ts. Extend the validator alongside each subsequent state change.
- [x] Run `pnpm exec vitest run test/save.test.ts` and `pnpm test`. Expect zero failures.
- [x] Refresh mid-walk, restore the same coordinates and time, then try a second tab with stale data. Verify a visible conflict and intact first save.
- [x] Review the task diff and commit only its files with `git commit -m "Resume a walk safely"` after staging them.

### Task 3: Sell breakfast beside Grandma

**Files** — `src/sim/production.ts`, `src/sim/service.ts`, `src/sim/world.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts` and `test/service.test.ts`.

- [x] Add this test to `test/service.test.ts` with the referenced imports and fixtures.

```ts
test('reserve the last portion once', () => {
  const w = lastPortionFixture()
  const a = accept(w,'t1','player')
  assert.deepEqual(accept(a,'t2','player'),a)
  const b = handover(a,'t1','player')
  assert.equal(b.cash,a.cash+6)
  assert.deepEqual(handover(b,'t1','player'),b)
  assert.equal(b.lots.food.remaining,0)
})
```

- [x] Run `pnpm exec vitest run test/service.test.ts`. Expect failure at the missing feature or assertion.
- [x] Define lastPortionFixture() with two competing one-portion requests and one ready lot. In production.ts startBatch(world,methodId,actorId) → World consumes inputs once and reserves one output slot. finishDue(world) → World converts running to complete once. Reject a full station before consumption. Running work survives leaving and cannot be cancelled.
- [x] In service.ts accept and handover take (world,ticketId,actorId) → World. Move offered → reserved → ready → paid. Reserve food and drink inputs together, transfer the latter into the timed drink job, link its cup to the ticket. Cancellation releases holds, retains produced stock and never refunds consumed inputs. Add a provisional handover scene, starter supplies, steamer, tea, visible pickup ticket and one-action payment. Extend save tests across job completion and payment.
- [x] Run `pnpm exec vitest run test/service.test.ts` and `pnpm test`. Expect zero failures.
- [x] Serve tuanzi and tea with Grandma. Reload before and after handover. Confirm one batch, one receipt and one household departure.
- [x] Review the task diff and commit only its files with `git commit -m "Sell breakfast beside Grandma"` after staging them.

### Task 4: Grow and record a scallion bun

**Files** — `src/sim/garden.ts`, `src/sim/production.ts`, `src/sim/world.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts` and `test/craft.test.ts`.

- [x] Add this test to `test/craft.test.ts` with the referenced imports and fixtures.

```ts
test('repeat a discovered method', () => {
  const w = play('plant','tend','rest','harvest new bed','light','spread','fold twice','bake','wait for oven')
  const b = play(w,'repeat bun','wait for oven')
  assert.equal(b.methods.bun.filling,'light')
  assert.equal(b.stock.scallion,w.stock.scallion-1)
  assert.equal(b.completedBatches,w.completedBatches+1)
})
```

- [x] Run `pnpm exec vitest run test/craft.test.ts`. Expect failure at the missing feature or assertion.
- [x] Add tendBed(world,bedId,action) → World in garden.ts for planting, watering and harvesting. Provide a separate mature bed. Try maturity at the next morning after tending. Yield four scallions. Record seed cost on harvest.
- [x] Implement recordBun(world,filling,folds) → World in production.ts. Pause for spread and two guided folds via drag or highlighted clicks. Light uses one scallion, generous two. Save flavor, quantities, yield, station, fold pattern and duration. Confirm to schedule normal baking. Pin the active variation per menu and keep old lots distinct.
- [x] Run `pnpm exec vitest run test/craft.test.ts` and `pnpm test`. Expect zero failures.
- [x] Reload after one fold. Finish without time pressure, repeat without folding, and sell a bun made from the newly planted bed. Check the generous version consumes two.
- [x] Review the task diff and commit only its files with `git commit -m "Grow and record a scallion bun"` after staging them.

### Task 5: Plan finite service and household pickup

**Files** — `src/sim/demand.ts`, `src/sim/service.ts`, `src/sim/world.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts` and `test/demand.test.ts`.

- [x] Add this test to `test/demand.test.ts` with the referenced imports and fixtures.

```ts
test('guest changes available stock', () => {
  const w = play('serve usual','hear about guest','prepare four','reserve guest order')
  assert.equal(freePortions(w,'tuanzi'),1)
  assert.equal(w.household.usual,2)
  assert.equal(w.household.promised,3)
  assert.equal(play(w,'rest','collect guest order').household.promised,0)
})
```

- [x] Run `pnpm exec vitest run test/demand.test.ts`. Expect failure at the missing feature or assertion.
- [x] Implement freePortions(world,itemId) → number and nextVisit(world) → World in demand.ts. Persist a finite daily list with budgets, flavor preferences and morning or afternoon windows. Reopening cannot reset it. Show lower, standard and higher price effects and contribution. Add coffee, sold-out substitutions and polite departures.
- [x] Use service holds for next-morning preorders. Reserve only lots valid through pickup. Offer decline and expire missed pickups at window end. Show the usual order and explanation before commitment. Route diners to four seats with timed release and clearing. Offer takeaway when full.
- [x] Run `pnpm exec vitest run test/demand.test.ts` and `pnpm test`. Expect zero failures.
- [x] Compare the two household requests. Fill all seats, observe a fifth visitor, exhaust demand and reopen. Confirm no additional visits or double allocation.
- [x] Review the task diff and commit only its files with `git commit -m "Plan finite service and household pickup"` after staging them.

### Task 6: Walk away during paid service

**Files** — `src/sim/helper.ts`, `src/sim/service.ts`, `src/sim/world.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts` and `test/helper.test.ts`.

- [x] Add this test to `test/helper.test.ts` with the referenced imports and fixtures.

```ts
test('last tick settles exactly once', () => {
  const w = finalTickFixture()
  const b = apply(w,{type:'tick'})
  assert.equal(b.ledger.filter(e=>e.key==='sale/t1').length,1)
  assert.equal(b.ledger.filter(e=>e.key==='wage/s1').length,1)
  assert.equal(b.cash,w.cash+6-10)
  assert.deepEqual(settleShift(b,'s1'),b)
})
```

- [x] Run `pnpm exec vitest run test/helper.test.ts`. Expect failure at the missing feature or assertion.
- [x] In helper.ts bookShift(world,employeeId,window) → World holds 10 against spendable cash. settleShift(world,shiftId) → World charges the hold once at shift end including early close. Define finalTickFixture() with a reserved wage and due helper handover at closing. Return unfinished active tickets to player control if service continues.
- [x] Implement chooseAction(world,employeeId) → Command|null. Recruit after two completed services with sales. Show training, remaining portions, drink capacity, hours and wage before opening. Use normal accept, production and handover commands with exclusive ticket ownership and identical quality. No bulk prep or purchases. Record actor, location of player, time and lines on each receipt.
- [x] Run `pnpm exec vitest run test/helper.test.ts` and `pnpm test`. Expect zero failures.
- [x] Walk to the bench before a new request. Reload with the helper making tea. Verify a real helper receipt there, equal quality, reduced stock, no excess sales and one wage. Repeat with untrained coffee excluded.
- [x] Review the task diff and commit only its files with `git commit -m "Walk away during paid service"` after staging them.

### Task 7: Keep a small café solvent

**Files** — `src/sim/economy.ts`, `src/sim/world.ts`, `src/sim/production.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts` and `test/economy.test.ts`.

- [x] Add this test to `test/economy.test.ts` with the referenced imports and fixtures.

```ts
test('recover only once per day', () => {
  const w = play(emptyPantryFixture(),'accept commission','prepare commission','collect commission')
  assert.ok(w.cash>=w.prices.basicBatch)
  assert.deepEqual(commission(w),w)
  assert.equal(play(w,'buy shelf if affordable').staff.length,w.staff.length)
})
```

- [x] Run `pnpm exec vitest run test/economy.test.ts`. Expect failure at the missing feature or assertion.
- [x] Add buy(world,itemId,count) → World and closeBooks(world) → Summary in economy.ts. Sell staples and seed at the supplier. Protect reserved wages. Start with two finished food slots, add one optional shelf slot. Show fresh today, stored tomorrow, expire at following dawn. Reconcile cash and operating results separately.
- [x] Implement commission(world) → World for an unaffordable service with no sellable food. Supply restricted inputs for one on-site batch and pay one basic batch cost on pickup. Persist the daily limit. Define emptyPantryFixture() with zero cash and inputs. Add a funded shelf test for capacity 2 → 3 and a normal service test covering replacement stock and wage.
- [x] Run `pnpm exec vitest run test/economy.test.ts` and `pnpm test`. Expect zero failures.
- [x] Run a short profitable service using ordinary demand. Compare receipts with cash and consumed costs. Spend down to recovery, save during the commission and restart regular service without buying furniture.
- [x] Review the task diff and commit only its files with `git commit -m "Keep a small café solvent"` after staging them.

### Task 8: Reach the family table at a relaxed pace

**Files** — `src/sim/story.ts`, `src/sim/world.ts`, `src/content.ts`, `src/view.ts`, `src/main.tsx`, `src/save.ts`, `test/play.ts`, `docs/lotus-lake/playtest.md` and `test/chapter.test.ts`.

- [x] Add this test to `test/chapter.test.ts` with the referenced imports and fixtures.

```ts
test('slow route without expansion', () => {
  const w = play('handover','rest ten days','grow and sell recorded bun','serve usual','serve guest','train helper','delegate from lane','share lotus seeds','share meal')
  assert.ok(w.milestones.meal)
  assert.equal(w.upgrades.shelf,false)
  assert.ok(w.ledger.some(e=>e.actor==='helper' && e.playerZone==='lane' && e.key.startsWith('sale/')))
})
```

- [x] Run `pnpm exec vitest run test/chapter.test.ts`. Expect failure at the missing feature or assertion.
- [x] Implement availableScenes(world,npcId) → string[] in story.ts. Move Grandma from teaching to visiting. Offer the lotus-seed conversation after handover and a shared meal after a delegated sale away and the conversation. Keep friendship separate from spending. Persist scene choices and allow continued play.
- [x] Expand the route in play.ts using the prior tasks’ real interactions. Add snapshot round trips during dialogue, during a shift and after the meal. Compare to uninterrupted play including balances, relationships and milestones.
- [x] Run `pnpm exec vitest run test/chapter.test.ts` and `pnpm test`. Expect zero failures.
- [x] Run both the brief’s reference route and this delayed route. During conversation freeze every subsystem, resume walking and inspect the report. Record results in docs/lotus-lake/playtest.md.
- [x] Review the task diff and commit only its files with `git commit -m "Reach the family table at a relaxed pace"` after staging them.

## Release evidence for the slice

| Brief §12 | Required evidence | Tasks |
|---|---|---|
| 1–2 | Follow new harvest into paid food and repeat a recorded method | 3–4, 8 |
| 3 | Explain why a guest changes the next batch | 5 |
| 4 | Reconcile a real staffed service and recover after failure | 6–7 |
| 5 | Trace one away sale from request through cup, receipt and wage | 6, 8 |
| 6–7 | Compare pause and reload boundaries against uninterrupted play | 1–8 |
| 8 | Reach the table after skipped days without expansion or double shifts | 8 |

During playtests record active minutes, chosen quantities and rationale, first voluntary departure, missed orders, wages, ending funds and whether players can describe the helper’s limits. Ask what brought them to the meal. If they stay at the counter, inspect the coverage display, report and actual behavior before adding more content. If the garden feels incidental, trace which lot supplied the bun.

**Current evidence** — The chapter runs end to end. See the [playtest record](../../lotus-lake/playtest.md) for observed routes, receipts and remaining human playtest questions. The root README lists current commands.

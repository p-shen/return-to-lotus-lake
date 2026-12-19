# Playing Return to Lotus Lake

December 14, 2026 · Local development and production builds · [Opening](first-chapter.md) · [Canal](the-long-way-home.md) · [Acceptance criteria](design-brief.md#12-acceptance-and-evidence)

The first playable uses provisional late summer, four menu items, a single general assistant and no calendar deadline. The original runs used ingredient kits. Later runs include the [family preparations](family-table.md) in the kitchen and at the table. These results describe reproducible routes through the prototype. They do not establish that people enjoy the pacing, choose the intended route or feel comfortable leaving the counter.

## Opening playtest feedback

The player found shop management hard to read. They wanted recognizable icons, visible stock and cooking quantities, a character menu with goals and progress, and a tutorial showing how the garden supports the café. They liked having more freedom later.

The current prototype tries an eight-step checklist, optional walking hints and a one-hour breakfast shortcut. These are design choices for testing. The shortcut uses the existing service rules and leaves custom plans alone. The garden lesson is optional. The initial mature bed lets a player harvest and bake on day one. The planting and watering instructions explain how to repeat that harvest after resting.

The [character screen](screens/character.webp) shows the first goal. The [inventory screen](screens/inventory.webp) shows the kitchen after one sale and a harvest. Two tuanzi are ready. Four scallions and one flour can produce four light buns or four generous buns. The recipes share that one flour.

Automated checks on December 14 passed all 166 unit and simulation tests. The three routes in `e2e/notebook.spec.ts` passed on the production build in Chrome, Firefox and WebKit. They cover the first sale and harvest, the 960 × 600 layout and a returning player crossing the canal. The Chrome service and canal checks also passed on rerun after updating the stock label assertion and retrying a browser startup timeout.

For the next playtest, let a new player take the apron without coaching. Ask how many portions are free after accepting the first household order, what they could make after cutting the north bed, and how they would reach the canal. Watch which controls they find on their own. Automated checks cover the route and stock arithmetic. They cannot establish whether the new controls feel intuitive.

## What the simulation did

Run `pnpm exec vitest run test/chapter.test.ts`. Both routes start with 12 coins, take the apron, play through ordinary orders and use at most one service per day. Neither buys the shelf. A second pass reloads at a fold, a promise, a live brew, a conversation, supper and the following morning. The resulting worlds compare equal to uninterrupted play.

| Day | Choice | Sales | Supplies bought | Ingredients sold | Expired | Wage | Cash at close |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | Steam four, pack two, make tea and meet the household | 15 | 0 | 5 | 0 | 0 | 27 |
| 2 | Serve the remaining two with tea, buy flour and a kit, tend the new bed | 15 | 14 | 5 | 0 | 0 | 28 |
| 3 | Harvest the original row, learn a mild bun for the walker, reserve three fresh tuanzi | 6 | 0 | 1.75 | 0 | 0 | 34 |
| 4 | Serve the guest order and two diners, repeat the bun method | 30 | 0 | 9.75 | 3.50 | 0 | 64 |
| 5 | Hire, teach tea and stay beside the assistant for practice | 30 | 10 | 9.75 | 5.25 | 10 | 74 |
| 6 | Leave before the household arrives, sit with Grandma during the brew | 30 | 10 | 10 | 0 | 10 | 84 |
| 7 | Harvest the planted row, keep the cash, leave the counter closed | 0 | 0 | 0 | 0 | 0 | 84 |
| 8 | Open personally for a short morning, join supper at 18:00 | 15 | 10 | 5 | 0 | 0 | 89 |

Cash changes when paying for supplies, buying furniture, receiving payment and settling a wage. Operating result recognizes the cost carried by each sold or expired portion. For instance, day 5 adds ten coins in cash and five in operating surplus. Day 6 adds ten in both. The kitchen used a four-portion batch because two went home in a single basket, leaving two for the walker and neighbor. Two tea portions served the household and commuter. The extra bread on days 4 and 5 demonstrates the cost of preparing too much.

On day 6 the assistant opened at 07:00. At 07:05 the household requested two tuanzi and tea. The assistant accepted, packed and brewed in that order. The dialogue suspended the kettle and worker for a test interval of 28,800 ticks without changing the world. Back on the bench, the 07:12 receipt showed a 15-coin payment, a five-coin cost, and two remaining portions. The wage settled once at 08:00. Practicing beside the worker the previous day produced no away milestone.

In the slower run, ten mornings pass before the opening. The first covered sale away occurs on the lane on day 16. The proprietor visits Grandma after the transaction, asks about her walk, then takes another ten mornings off. On day 28 the table is still available. The daily receipts have expired from the recent list but the first away receipt survives in the notebook. The café stayed closed that morning, the meal recalls it, and cash is 84. Sleeping after supper keeps the memory and starts a playable day 29.

## Checks against the brief

| §12 | What to reproduce | Test files |
|---|---|---|
| 1–2 | Ignore the mature bed. Plant, water and harvest the other bed. Learn a bun, reload during folding, bake again without folding and sell to a matching walker. | `test/craft.test.ts`, `e2e/craft.spec.ts` |
| 3 | Serve two ordinary baskets. Reserve three for a guest from fresh stock, then change or turn off the board and collect at the agreed price. | `test/demand.test.ts`, `e2e/demand.spec.ts` |
| 4 | Replenish stock after a paid shift. Separately spend down to zero and leave prepared food unsold. Accept a household’s supplied ingredients, reload, finish the work, collect eight and sell another breakfast. | `test/economy.test.ts`, `e2e/economy.spec.ts` |
| 5 | Visit the bench, inspect a helper’s real ticket and reload while the kettle is running. Compare stock, time, receipt and pay. | `test/helper.test.ts`, `e2e/helper.spec.ts` |
| 6–7 | Overlap pauses, hide the page, restore a ticket, inspect an imported file and try two tabs. Verify that an unreadable save stays intact. | `test/clock.test.ts`, `test/save.test.ts`, `test/session.test.ts`, `e2e/walk.spec.ts`, `e2e/save.spec.ts`, `e2e/service.spec.ts` |
| 8 | Reach supper on day 8 or day 28. An accelerated browser route reaches it on day 3 with two short services and a covered shift. Restore at the bench and after pulling up a stool, pass a bowl, linger, rest and read the notebook. | `test/chapter.test.ts`, `e2e/chapter.spec.ts` |

## Human playtest guide

Give a new player the goal of taking over breakfast and finding time to sit with Grandma. Let them choose how. Record active minutes separately from pauses and deliberate waits. Note the first missed ticket, the first voluntary trip away, any reason they turn back and what they expect to find on return. Capture ending money and whether the invitation was visible.

Ask why they chose their quantities, how many portions will be free tomorrow, what the assistant does when tea is untrained and which receipt explains the last change in cash. Ask which ingredient they grew, why they left or stayed and which part of supper connected to a previous day. Avoid suggesting an answer. If people hesitate because the wage, stock or helper behavior is unclear, address that before expanding the menu. No independent participant study has been conducted.

## Developer playthrough and revisions

I inspected the desktop opening in Chrome and played a separate route by choosing commands at the simulation boundary. This manual route used explicit wait and stand actions. It measures game time only. Automated browser runs exercised the controls.

I capped the first batch at two portions so the next household could have the rest. I planted and watered the south bed while the first batch ran and baked a generous bun from that harvest on day 2. The walker passed at 07:20. The neighbor bought one at 07:35. After promising the guest order and teaching coffee, I visited the bench on day 3 and let the assistant serve three reserved portions at 07:08 for 18 coins. I bought flour and repeated the bun during service. The day closed on 52 coins after 34 in sales, six spent on flour and ten in wages. The two expiring buns cost four, reducing operating surplus to eight. Supper remembered the walk and the assistant. I resumed on day 4.

The original “no suitable choice” message left the walker’s preference unclear. The revised planning sheet uses the same order selection as arriving customers and shows preferences, likely tickets, ingredients, wage and net contribution. A test compares a four-ticket forecast to the actual staffed receipts. Preparing another variation during service now preserves the approved board. Browser checks at 1280 × 720 found the Open button partly clipped in a one-column layout. It now fits alongside the menu, and keyboard focus follows the fold guides and returns from the plan.

## Built game checks

The December 14 check of the four-item chapter passed 62 Vitest tests and 20 Chrome scenarios using `pnpm test` and `pnpm verify:dist`. The production scenarios include missing-art retry, Canvas rendering without WebGL, clickable people, keyboard operation, corrupt-save recovery, paused-tab return and actual Web Audio source starts. Source and mix tests check the generated tracks. A listening session is still needed to judge musical taste and fatigue.

A 40-morning test in `test/integrity.test.ts` restocked a kit and two teas after each one-hour shift. Cash increased by 400 coins after forty normal wages and restocks. The first away receipt survived rotation of seven days of detailed entries and 30 daily summaries. The calendar, wages and prices are adjustable game rules. A longer run with different customer routines could behave differently.

The following images come from the production Chrome runs. At this opening the stock includes only **one tea**, explaining the smaller estimate than on the two-tea reference route.

![The chalkboard predicts three tickets and eight coins after costs](screens/coverage.webp)
![At the bench before payment, the assistant has held two portions and started tea](screens/away.webp)

<details>
<summary>See the supper scene after the quiet bench choice</summary>

![The proprietor passes a bowl to Grandma at the crowded table](screens/supper.webp)

</details>

## First-chapter review

A separate code review found three important issues. The final first-chapter run passed 64 Vitest checks and 22 production Chrome scenarios after corrections. A failed recovery write now preserves both the original file and an exportable offline session starting from the chosen backup. A first generous recipe discovered while open becomes available when that service closes. A shuttered shop releases a missed guest pickup at the anchored time. The coverage line also warns about a ticket the proprietor has accepted personally.

The four-item schedule never fills all four seats concurrently. The fifth-diner takeaway rule is verified in a full-courtyard fixture in `test/demand.test.ts`. The subsequent holiday test fills all four seats through ordinary play.

## A morning across the canal

I played a separate, unscripted route in an isolated Chrome profile at 1184 × 710. I chose actions through the visible controls, using the production build, the real clock and the game’s Wait button. I imported the v1 supper save through Pause, lingered, rested and followed the canal. I used the guide to visit the supplier, bought a noodle kit and one more tea, marked the steepest stretch of his route and arranged a household breakfast delivery. That left 79 of the opening 89 coins. The pantry already contained two tuanzi and one measure of tea at dawn.

At 06:24 I laid out three bowls, added flat noodles and stewed beef, and confirmed a twelve-minute batch. The worksheet showed zero ready and three by opening. At the usual prices, two hours of full coverage forecast five tickets, 39 coins in sales, 15 in ingredients, ten in wages and 14 after costs. I opened at 07:00 and immediately left. The assistant knew tea. Coffee stayed off the board.

| Time | What happened | Cash |
|---|---|---:|
| 07:04 | Met the bookbinder and started sorting old ferry slips | 79 |
| 07:12 | Household took the stored tuanzi and a cup of tea | 94 |
| 07:24 | Saved, reloaded and returned to the same bookbinder line | 94 |
| 07:30 | The net mender paid for noodles while I was looking for a seat with Grandma on the bridge | 101 |
| 07:45 | Early shift bought noodles while I was by the landing | 108 |
| 07:56 | The commuter took the last tea | 111 |
| 08:15 | The market porter passed. I had one bowl and no suitable drink | 111 |
| 08:46 | Late breakfast bought that last bowl | 118 |
| 09:00 | Assistant paid in full. Five tickets matched the forecast | 108 |
| Next 06:00 | A kit and two teas were delivered on the standing order | 98 |

The cash gain of 19 exceeded the operating result of 14 because five coins of ingredients were already in the kitchen before this morning’s purchases. The supplier initially quoted eight for the next morning. Both tea portions sold, so Home showed ten before I rested. The order appeared exactly once on the new day. I also took the willow crossing to gather herbs. It earned no cash.

![The ledger at the boat landing after the five-ticket noodle breakfast](screens/noodle-morning.webp)

The order rehearsal helped me choose two hours. The last bowl needed the 08:43 arrival. The ledger location was ambiguous, Home said evening in the morning and the date badge touched the open plan. The revised UI describes each location as the proprietor’s, uses a daytime title and keeps the controls clear of the wide page. Keyboard and click navigation both reach the same places.

## What changed after the opening

| Question | Observed result | Reproduction |
|---|---|---|
| Will earlier saves resume? | A v1 tea job retains its ticket link, then pays 15 once. A v1 supper retains the table choice. Entering town is optional. | `test/canal.test.ts`, `e2e/canal.spec.ts` |
| Can both employees work at once? | From the canal I could commission one pan of tuanzi. With two stored portions and one tea, three counter tickets yielded 27. Nine in inputs and 14 in combined wages left four. | `test/cook.test.ts`, `e2e/cook.spec.ts` |
| What if the full holiday menu is too busy? | A trial estimate counted 14 tickets where the first hour allowed 13. The revised forecast uses real preparation and handling times. It flags the unfinished ticket. Extending service changes the result. | `test/forecast-town.test.ts`, `e2e/handover.spec.ts` |
| Do prior visits affect another breakfast? | On a holiday the earlier guest returns. A household takes three tuanzi with tea for 21, then a walker buys the last portion for six. A cap of two preserves the smaller basket. | `test/holiday.test.ts`, `test/gathering.test.ts` |
| Is overflow visible? | Six holiday afternoon purchasers collected tuanzi. Four seats filled and two took parcels away. Sales of 36 covered 12 in ingredients and ten in wages. | `e2e/holiday.spec.ts` |
| Can a purchase spend an assistant’s wage? | With 89 in the till and ten held, the cart refused ten kits at 80. Five cost 40 and left 39 available. Reloading showed five kits and one purchase. All six staple choices fit the tested 960 × 600 viewport. | `test/helper.test.ts`, `e2e/cart.spec.ts` |
| Can the cart replace daily errands? | On the sample save the first delivery charged nine. Taking a day off with a full pantry cost zero. A shortfall skipped the entire order. An early close returned unbrewed tea before calculating the bill. | `test/delivery.test.ts`, `e2e/delivery.spec.ts` |
| What about farming and new dishes? | A dry row waited for water. A single pond planting allowed seeds or roots. Grain supplied flour, pears went into jars, and bought seasonal fillings carried the cart price into sold and expired food. Youtiao and noodles competed for one menu line. | `test/land.test.ts`, `test/workshop.test.ts`, `test/cart.test.ts`, `e2e/specialties.spec.ts` |
| Can a visitor take home a product the café made? | The packing bench labeled two homemade pear jars. One sold for four in an ordinary afternoon. Reopening brought no second buyer. The leftover jar went back into a tart. A holiday sold both for eight, a four-coin operating loss if they alone funded a helper shift. | `test/retail.test.ts`, `e2e/retail.spec.ts` |
| Does equipment change work? | The awning kept seats usable in rain. A second oven ran concurrent batches. Tea processing, both roast profiles and a grown coffee harvest led to real sales. A trained assistant sold espresso for six at a cost of 0.50. | `test/improvements.test.ts`, `test/drinks.test.ts`, `e2e/drinks.spec.ts` |
| Can time together be optional? | Projects advanced through visits. Both prospective partners kept their jobs. A dating route could return to friendship. A married route chose a child and visited five different destinations while retaining earlier notebook entries. Days alone never advanced a child’s stage. | `test/people.test.ts`, `test/routines.test.ts`, `test/family.test.ts`, `e2e/family.spec.ts` |
| Can I recover with an empty till and two homemade jars? | The kitchen pointed to free wrapping first. A jar sold for four. After spending those four, one remaining jar alone did not prevent the supplied breakfast commission. | `test/retail.test.ts` |
| Can a holiday pass without loss? | Skipped gatherings returned. Choosing a contribution spent the ingredient once upon joining. Before and after saves retained pot, guests and family stage. Each season had a distinct gathering. | `test/gathering.test.ts`, `e2e/table.spec.ts` |

## Two modest years

`pnpm exec vitest run test/years.test.ts` starts a new game. After two personal services, the first paid shift away, a visit with Grandma and supper, it runs a one-hour morning service for 64 days across the canal. It buys a kit and two teas each morning. No upgrade, standing delivery, marriage, second worker or afternoon trade is needed. It restores a snapshot at a different point in each service and periodically pauses on the guide.

The run reached summer of year three with 256 distinct sales, 64 assistant payments and 640 additional coins. Twelve days had rain, four had snow and sixteen offered a holiday gathering. The first meal and away receipt survived. After 64 mornings the world retained thirty daily summaries and seven previous days of detailed entries. This is evidence for one stable menu and one schedule. It does not establish an optimal strategy or long-term player interest.

## First click and music

I compared the production preview before and after moving the long tracks off the browser’s main thread. This was local headless Chrome via Playwright with software WebGL allowed at 1184 × 710. With the test suite stopped, I ran six fresh browser contexts for each build, alternating the default music level of 24 and silence, with ambience at 55. I waited 350 ms after the apron button appeared, clicked it and observed another 1.25 seconds. A frame callback measured the largest gap from the frame before the click. A Web Audio probe recorded when playback started.

| Music | Largest gaps before, ms | Largest gaps after, ms |
|---|---|---|
| Default | 233, 233, 233 | 50, 33, 33 |
| Muted | 50, 50, 50 | 33, 33, 33 |

The 48-second track started in each unmuted run. It began 243–252 ms after the first press before the change and 263–285 ms afterward. The interface could respond while the track was still being prepared. These measurements are local to this setup. Running browser tests concurrently made the gaps larger. The automated checks cover actual sample transfer, pause and volume checks on a late result, release on shutdown and a browser that refuses to start a worker.

## Summer service variations

`pnpm exec vitest run test/rotation.test.ts` exercises 144 services. Each of eight summer menus runs in the morning and afternoon, with one, two or three hours of service and solo, first-hour or full coverage. Each route begins from the same migrated supper save. The kitchen alternates steaming and pan-frying, varies tuanzi prices and quantities, and prepares scallion buns, youtiao or rice noodles. A save and reload can interrupt any of those shifts.

A separate simulation pass over those combinations recorded 910 sales, 96 wage payments and 20 deliberate cancellations during brewing. All 124 services without a cancellation, including the 48 fully delegated services, matched the forecast for sales, wages and ingredient costs. The test checks daily cash, unique receipts, released tickets and the next morning even after a cancellation. These figures describe independent scenarios starting with a funded pantry and an extra shelf. The [two modest years](#two-modest-years) run checks continuity without upgrades.

## Small screens and restored walks

At 960 × 600, opening the expanded kitchen put the entire Plan service button below the visible area. A scripted click scrolled to the button automatically. The revised test in `e2e/laptop.spec.ts` checks its full visibility before clicking. The kitchen now puts planning and waiting directly after the tuanzi station. The first keyboard action still steams a batch, and returning from the chalkboard restores focus to the plan button.

A walk saved at tick 375 and replaced by one from tick 25 used to keep the later autosave schedule. After another 100 ticks of walking, storage still showed the old position. The session now resumes from the selected time. In `test/session.test.ts`, a second connection read the new position at tick 125 without another command or manual save.

An early gathering showed a night sky at 06:38. The bridge now has separate daylight and evening art for each season. A summer visit in daylight and another after dusk had different lines about the lanterns. The family notebook kept the evening line the next morning. A separate test crossed dusk during the meal, checked the saved time and loaded an earlier entry with no clock value. See `test/gathering.test.ts` and `e2e/table.spec.ts`.

## Current build verification

The earlier results above follow individual development stages. These checks cover the two chapters together on December 14, 2026. Node 26.7.0, pnpm 10.11.0, TypeScript 7.0.2 and Playwright 1.66.0 were installed locally.

| Check | Result |
|---|---|
| `pnpm test` | 162 tests passed in 36 files |
| `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters` | Passed |
| `pnpm exec prettier --check src test e2e scripts style.css '*.config.ts' tsconfig.json index.html package.json` | Passed |
| Fresh directory with source and lockfile, `pnpm install --offline --frozen-lockfile --ignore-scripts` using the populated local store, then `pnpm build` | All 32 production files matched byte for byte. The lockfile stayed unchanged. |
| Handoff and references | All six files matched the archive and committed copies byte for byte. The original project license was preserved. All 99 local links resolved, including 18 distinct game screenshots. The build included license texts for all 11 bundled dependencies. |
| `pnpm e2e` | All 54 Chrome scenarios passed against the Vite development server. |
| `pnpm verify:dist` | All 54 Chrome scenarios passed on the compiled game. Vite warned about the 1,549 kB Phaser bundle (413 kB gzipped). |
| `pnpm exec playwright test --config playwright.engines.config.ts` against production files | All 108 passed, with 54 scenarios each in Playwright WebKit and Firefox. The browser binaries were installed in a temporary cache selected by `PLAYWRIGHT_BROWSERS_PATH`. |

In a separate check, Chrome opened the static files on `127.0.0.1:4173` in a fresh profile and reached the first pan-fried household ticket. The browser loaded sixteen local HTTP resources and three same-origin image blobs in that sequence. There were no failed requests or page errors.

The production runs use the compiled application, real controls and a local preview server. Chrome switches to another tab with forced focus disabled. Both other headless engines keep pages in the foreground, so the test dispatches a visibility change with the document hidden, restores the native property and checks the clock again. WebKit here is the Playwright build. Safari on a physical device has not been evaluated.

The game still needs independent player feedback on pacing, musical repetition, trust in the assistant and whether the meal feels earned. No public release, account system or cloud synchronization was attempted.

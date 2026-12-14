# Playing the first chapter

December 14, 2026 · Local development build · [Design](first-chapter.md) · [Acceptance criteria](design-brief.md#12-acceptance-and-evidence)

The first playable uses provisional late summer, four menu items, a single general assistant and no calendar deadline. Household food is kept abstract. These results describe reproducible routes through the prototype. They do not establish that people enjoy the pacing, choose the intended route or feel comfortable leaving the counter.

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
| 6–7 | Overlap pauses, hide the page, restore a ticket, inspect an imported file and try two tabs. Verify that an unreadable save stays intact. | `test/clock.test.ts`, `test/save.test.ts`, `e2e/walk.spec.ts`, `e2e/save.spec.ts`, `e2e/service.spec.ts` |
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

The following images come from the production Chrome run. At this opening the stock includes only **one tea**, explaining the smaller estimate than on the two-tea reference route.

![The chalkboard predicts three tickets and eight coins after costs](screens/coverage.webp)
![At the bench before payment, the assistant has held two portions and started tea](screens/away.webp)

<details>
<summary>See the supper scene after the quiet bench choice</summary>

![The proprietor passes a bowl to Grandma at the crowded table](screens/supper.webp)

</details>

## First-chapter review

A separate code review found three important issues. The final first-chapter run passed 64 Vitest checks and 22 production Chrome scenarios after corrections. A failed recovery write now preserves both the original file and an exportable offline session starting from the chosen backup. A first generous recipe discovered while open becomes available when that service closes. A shuttered shop releases a missed guest pickup at the anchored time. The coverage line also warns about a ticket the proprietor has accepted personally.

The four-item schedule never fills all four seats concurrently. The fifth-diner takeaway rule is verified in a full-courtyard fixture in `test/demand.test.ts`. This is boundary evidence, not an observed crowd in the ordinary first chapter.

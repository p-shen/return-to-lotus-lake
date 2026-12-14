# A seat at the table

First chapter design · December 13, 2026 · Working title

Read with the [brief](design-brief.md) and [decision record](conversation-handoff.md). The user approved the [technical direction](../superpowers/plans/2026-12-13-first-playable.md). The dialogue, prices, interactions, scene order and tuning below are proposals for testing. The [playtest record](playtest.md) distinguishes shipped prototype behavior from the targets below.

## The promise

At the start, the returning grandson stands behind Grandma’s counter and watches her serve the neighborhood. At the end, the two of them can sit down together while someone else takes care of breakfast. Frame both moments from the same place. The empty stool in the first scene should be occupied in the last.

The player chooses how much to grow, how much to prepare and when to leave. The café is the only recurring source of money. Time with someone is valuable in its own right. Leave room for a short opening, an unprofitable experiment and a quiet day.

## Space, sound and touch

Use a high three-quarter view with a continuous walkable lane. Keep important silhouettes distinct at laptop size. The diagram shows the intended layout after the temporary map.

```text
          distant tiled roofs       lake haze       reed beds
  ≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈ lotus shallows ≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈
  ┌ family kitchen ───────────┐       bench      short pier
  │ steamer   oven   tea      │         ╰──────┬──────╯
  │ pantry    shelf  counter  │                │
  └─ home ────────── pickup ──┘            waterside lane
       │              ↑      ╲                 │
   supplier      queue        two tables ──────┤   scallion beds
       ╰────────── street entrance ────────────╯
```

- Place the shelf between steamer and counter. Keep diners out of the pickup queue. No decorative object should block the path to a station. Fade roof edges when the proprietor walks behind them.
- Layer watercolor washes, warm plaster, blue-grey tile, red lanterns and weathered timber. Let steam, a lifting lotus leaf and the regular shifting a basket carry the motion. Reserve concentrated color and contrast for faces, interactable food and the current prompt.
- Change the sound perspective from crockery and kettle to reeds and water as the player leaves. A small bell accompanies a handover. Pair every audible cue with visible feedback. Offer separate music and ambience levels and reduced motion.
- Walk with arrows or WASD. Highlight one reachable target at its feet. E or the labeled button uses it. Escape backs out one level or pauses. Give focus back to the previous control. Support keyboard selection and visible focus throughout planning and discovery.
- Anchor season, day and time above the view. While open, show only the next ticket, coverage and remaining portions. Collapse those to a quiet status line on the lane. Expand the ledger by choice. Avoid a permanent task list or a countdown to the meal.

## The first breakfast

1. Grandma slides a second apron along the counter. “I’d like to be the one who goes for a walk after breakfast.” Let the player ask about her plans or take the apron. Both routes lead to “I’ll open up tomorrow.” Grandma stays for today’s service.
2. The steamer shows four portions, ingredients on hand and an exact ready time. Start the batch. While it steams, Grandma introduces the regular and the path to the garden. Make inspection optional. A lid lifting signals readiness.
3. The regular asks for two tuanzi to bring home and a tea for the walk. Accept, set aside two portions, brew the tea and hand the complete order across. The receipt shows quantities and payment. The notebook records the two-portion household routine separately from the optional tea.
4. Grandma takes her cup around to the customer side. Offer “Keep serving” and “Close after this order.” Either way the next morning belongs to the player. On later mornings find Grandma walking or visiting, available to talk without requiring a purchase.

![The first household ticket includes two tuanzi to take home and a tea for the walk](screens/ticket.webp)

All lines are fictional drafts. The [family table](family-table.md) records the player’s December 14 clarifications. The kitchen uses those preparations. Role labels and the covered steamer leave the names, kinship language and tuanzi shape open.

## A day the player can rearrange

| Surface | What the player sees | Consequence |
|---|---|---|
| Garden | One mature bed, one empty bed, water mark and next harvest | Plant and water once. A tended planting yields four scallions next morning. Untended beds wait safely. |
| Supplier | On-hand quantity, unit cost, spendable cash after wages | Buy staples immediately. The supplier never buys raw harvests. |
| Recipe book | Known methods, trial choice, yield and completion time | Pick light or generous, spread filling and fold twice. Drag, click or use keyboard. No score. Commit schedules the bake. |
| Shelf | Two batch spaces, portions, promises and use-by day | A running batch holds its space. A shelf adds a third space for 18 coins. Drinks go directly to tickets. |
| Chalkboard | Choose food, drink, quantities, price, opening window and worker | Preview contribution and likely buyers. Disable an uncovered item for a solo helper shift or stay to cover it. |
| Pickup | Ticket lines show held, brewing or ready in words and icons | One handover consumes the reserved portions and posts one receipt. Diners collect trays and clear seats automatically. |
| Home | Cash movement, operating result, tomorrow’s promises and invitation | Rest early or stay out. Warn about remaining commitments before closing. No collapse or forced second shift. |

The clock runs during walking, production and pickup. Freeze the entire world in dialogue, planning, trial configuration, pause and browser inactivity. Pause reasons overlap. At 22:00 finish due handovers, release unserved walk-ins, settle the shift and freeze unfinished work until morning. Allow rest and conversation. A late arrival never costs the player the story.

## A small test economy

Start with 12 coins, one tuanzi batch kit, two portions of tea leaves, one flour lot and a seed packet. The kit groups the ingredients in the [family recipe](family-table.md). The steamer and the skillet use the same kit. Costs below are coins and durations are game minutes. Include consumables in the stated unit costs. One seed packet costs four, so each harvested scallion carries one coin.

| Method | Inputs and batch cost | Yield | Duration | Low / usual / high per portion |
|---|---|---:|---:|---|
| Grandma’s tuanzi | One kit, 8 | 4 | 20 steamed or 16 pan-fried | 5 / 6 / 7 |
| Scallion bun | Flour 6 plus 1 or 2 scallions, 7 or 8 | 4 | 25 | 5 / 6 / 7 |
| House tea | Prepared tea, 1 | 1 | 4 | 2 / 3 / 4 |
| Simple coffee | Roasted coffee, 2 | 1 | 6 | 3 / 4 / 5 |

Serving a light bun costs 1.75 in the ledger. Carry costs in hundredths of a coin and settle purchases in whole coins. Never round each portion up. Flavor preference distinguishes the two bun methods. Teach “mild” and “pronounced” through customer replies. Keep both methods in the book with one active on the board.

Try two windows, 07:00–11:00 and 13:00–16:00, with one hour or more of service chosen inside each. Seed finite visits once per day. Anchor the first arrival to opening within that window. Reopening preserves outstanding visits and the original schedule. Skip missed visits after closing. Keep prearranged pickup visible even when walk-in stock is zero.

| Visit after opening | Request and maximum spend | Fallback |
|---|---|---|
| Morning +5 min | Regular, two tuanzi at up to 6 each, optional tea up to 3 | Collect an agreed preorder at the locked price or return another morning |
| Morning +20 | Walker, one mild bun up to 6 | One tuanzi up to 6 |
| Morning +35 | Neighbor, one tuanzi up to 7 | One generous bun up to 7 |
| Morning +50 | Commuter, coffee up to 4 | Tea up to 3 |
| Afternoon +10 | Visitor, generous bun up to 7 and tea up to 4 | Buy just the available line |
| Afternoon +30 | Diner, coffee up to 5 | Leave politely |
| Afternoon +45 | Walker, mild bun up to 5 | Leave politely |

Accept the first available preference within budget. Let a waiting customer see a sold-out board and choose once. No infinite seat turnover. A diner occupies one of four seats for 20 minutes plus two for clearing. When full, offer takeaway before accepting.

On the next encounter after the first pickup, the regular mentions a guest. Offer tomorrow’s three-portion collection at the counter. Show “4 ready · 3 promised · 1 free.” A decline leaves the usual visit intact and the opportunity can recur. The variation replaces that day’s normal household request. Release missed holds after the pickup window and explain the change.

## The first morning away

After two services with a sale each, the assistant offers to learn. Let the player demonstrate one ticket, select trained drinks and review a proposed shift. Trained methods retain their exact quality. A helper can take orders, use prepared food, make drinks and collect payment. Bulk cooking, supply purchases and menu changes remain proprietor decisions.

Example of the paused planning screen for a food-only service with the usual household visit:

```text
Morning       07:00–08:00                 Courtyard pickup
Tuanzi        4 ready     0 held          6 coins each
Tea           Off                         Training available
Assistant     Covers all listed items     10 coins reserved
At 3 tickets  +6 after food and wages     0 portions left
              [Change menu]               [Open with helper]
```

Three tickets can sell four standard portions because the household takes two. They earn 24, use 8 in ingredients and cover 10 in wages, leaving 6. Selling only the two household portions leaves an operating loss of 2 and two portions in stock. Fresh food keeps through tomorrow. Show old stock first and prevent a promise past expiry. Pay the agreed wage even if closing early. An unaffordable shift leaves solo service available.

When a service cannot be funded and no food or affordable drink route remains, offer one supplied breakfast commission per day. Restrict its inputs to the ticket. Collection pays 8, enough to restart with a kit. If both spaces are occupied by unfinished batches, show their ready times and allow them to finish. Prevent a stranded preorder by allowing its collection before considering recovery.

The lane shows “Covered · 2 portions left” after the household pickup. Inspecting the report shows time, actor, ticket contents, payment and remaining stock. Never invent income when leaving the map. Test that the assistant completes a new order while the player walks, stops during dialogue and resumes after the last pause clears.

## From service to supper

![Sharing a bowl of fresh lotus seeds on the bench with Grandma](screens/lotus.webp)

- **Recognition** comes from meeting the household buyer. The notebook remembers the usual breakfast. Spending does not award affection.
- **Sharing** becomes available after the handover. At the bench Grandma opens a bowl of fresh lotus seeds. Choose to sit quietly or talk about her morning. Let the sound of water return after the conversation. Remember the choice in a later line.
- **Independence** follows a paid helper transaction while the player is away. The helper leaves a handwritten receipt. If the player stays nearby, let them try another day without a penalty.
- **Supper** becomes available after sharing and independence. The invitation stays open. At home let the player pull up a stool and pass a bowl around a crowded hotpot table. Grandma asks who opened that morning. Use the actual service record, including a closed day. No recipe minigame or required upgrade. Let the player linger, rest or continue ordinary days.

Treat eight days as an observation window. Test the brief’s route and a slower route with skipped services. The meal never requires completing every optional encounter. Keep a separate test that follows a newly planted ingredient through repeat baking and sale.

## Where the full game grows

The optional [canal chapter](the-long-way-home.md) now implements the later menu, seasonal production, additional paid help, town relationships and family decisions on the same save. The [playtest record](playtest.md) separates observed routes from outstanding questions about pacing and trust.

## Playtest decisions

Record what players actually do. Ask them to predict free portions after a preorder, name the assistant’s limits, explain the last receipt and describe why they left or stayed. If they hover, replay the missed handoff and fix the information or behavior first. If they skip planting, compare the effort and feedback of the first bun with buying staples. If they miss the invitation, make Grandma’s next visit carry it. Verify recovery from zero cash and resume mid-fold, mid-brew, after payment and during the scene. Scripted routes establish feasibility. Player impressions and long-term balance remain open.

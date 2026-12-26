# What makes tomorrow worth playing?

100 proposals for Return to Lotus Lake. The player requested stronger character growth, relationships, farming and shop economics. None of the mechanics below are approved yet. Each entry describes an addition to the browser game.

[First playable change](#one-breakfast-worth-repeating) · [Vote results](#vote-results) · [Character](#character-skills) · [People](#npc-relationships) · [Farm](#farm-progression) · [Shop](#store-money-and-upgrades)

## One breakfast worth repeating

**A regular comes back for your scallion buns. You’ve learned a way to harvest just enough for them. By the end of service, you know what you’d spend the morning’s earnings on.**

The [existing opening](playtest.md) has guidance, inventory counts and a breakfast shortcut. The simulation already has a [forecast](../../src/sim/forecast.ts), [daily accounts](../../src/sim/economy.ts), [fixtures](../../src/sim/equipment.ts) and [two deeper relationship paths](../../src/sim/people.ts). Build the next lesson into those places. Keep a short tuanzi service and bought supplies viable.

### Proposed first playtest

**1 · First sale · 01 + 52.** In the existing character page, show a scallion, a folded bun and a receipt. Stamp each from real play in any order. The first paid sale of a bun made with your harvest teaches a skill called *Leave the roots*. Show its effect right there. No separate experience currency.
**2 · Next harvest · 52.** Try two scallions with automatic regrowth after a watered night, or take all four and replant. Show supported portions with current flour before the cut. Four is the [current full yield](../../src/sim/garden.ts). Two is a trial value. Test whether a larger household breakfast makes the full cut worthwhile.
**3 · Next visit · 26.** A returning walker asks, “Those scallion buns from last time. Have you got any today?” Use their last fulfilled order, even if the assistant served it. A substitute or a friendly refusal costs no friendship. On a later meeting away from work, the walker recognizes you. Keep the usual within ordinary demand.
**4 · At close · 78.** If a full shelf stopped a batch, show the specific incident, current spendable cash and the capacity one extra shelf would add. Pin a visit to the maker. Where a fixture has already solved the problem, show it working. Never describe a blocked batch as guaranteed lost revenue.
**5 · Once the shop can run alone · 11 + 87.** Let a trained assistant repeat one proven batch under a cap while you spend time with a neighbor. Compare the actual receipts and wages on return. This is a follow-up experiment.

**Why include 01?** It led character picks with two votes but ranked sixth overall. Use it to explain the earned technique. The vote favors returning customers and concrete abilities over adding a separate leveling screen. For the next usability pass, 81 narrowly missed the top three. Shared flour must never appear to fund two batches at once.

**Implementation questions.** The existing stock count alone cannot prove which batch used homegrown scallions. Decide how to carry that fact from harvest through mixed inventory, cooking, sale and save reload. Give recurring customers stable identities and record memories only from settled orders. A preview must never create a skill, friendship memory or upgrade prompt. Let returning saves start earning new memories naturally.

**Playtest without coaching.** Can the player demonstrate what they learned, name someone they hope will come back, explain why they chose a cut and say what they can afford after wages? Repeat with a player who prefers short services. Check whether they still feel free to close and walk into town.

## Vote results

Five independent AI reviewers each ranked ten of the same 100 written ideas. This is design judgment. Human playtests are still needed. Following the [town ballot](modern-town-ballot.md), rank by number of reviewers first, then award 10 points for first down to 1 for tenth to break ties. Equal totals share rank. Category picks are separate and add no points. The 50 selections covered 29 ideas and totaled 275 points. All unlisted ideas received zero overall votes.

| Rank | Idea | Reviewers | Points |
| ---: | --- | ---: | ---: |
| 1 | 26 · The usual | 5/5 | 34 |
| 2 | 52 · Cut and come again | 4/5 | 20 |
| 2 | 78 · A real reason to upgrade | 4/5 | 20 |
| 4 | 81 · One basket, one count | 3/5 | 22 |
| 5 | 53 · Plant for a menu | 3/5 | 18 |
| 6 | 01 · My first independent breakfast | 2/5 | 19 |
| 7 | 76 · Where the money went | 2/5 | 15 |
| 8 | 11 · Teach what you know | 2/5 | 14 |
| 9 | 75 · Follow one harvest | 2/5 | 9 |
| 10 | 38 · Grandma’s new mornings | 2/5 | 7 |
| 11 | 77 · Save for something | 2/5 | 6 |
| 12 | 28 · Faces in the notebook | 2/5 | 5 |
| 13 | 80 · The smallest good morning | 1/5 | 10 |
| 14 | 30 · Breakfast for the household | 1/5 | 9 |
| 15 | 04 · Grandma steps back | 1/5 | 8 |
| 15 | 51 · From bed to breakfast | 1/5 | 8 |
| 17 | 86 · Two honest forecasts | 1/5 | 7 |
| 17 | 87 · An hour of your own | 1/5 | 7 |
| 19 | 14 · Taste of the season | 1/5 | 6 |
| 20 | 09 · Shift leader | 1/5 | 5 |
| 20 | 69 · A garden you can read | 1/5 | 5 |
| 22 | 02 · Hands remember | 1/5 | 4 |
| 22 | 10 · Your house method | 1/5 | 4 |
| 22 | 27 · A seat after closing | 1/5 | 4 |
| 25 | 73 · A house crop | 1/5 | 3 |
| 26 | 50 · The staff meal | 1/5 | 2 |
| 26 | 89 · Why they walked away | 1/5 | 2 |
| 28 | 36 · Friendship on its own terms | 1/5 | 1 |
| 28 | 58 · Pond stewardship | 1/5 | 1 |

**Sensitivity.** Ranking by points alone would put 81 second with 22 points. Two reviewers ranked 52 last among their ten picks. Its broad support warrants a small balance test before adding other crop techniques.

### Independent ballots

| Perspective | Ranked first to tenth | Character | NPC | Farm | Shop |
| --- | --- | ---: | ---: | ---: | ---: |
| New player | 80 · 01 · 51 · 81 · 26 · 76 · 02 · 78 · 28 · 52 | 01 | 26 | 51 | 80 |
| Shop economy | 76 · 78 · 81 · 86 · 53 · 11 · 77 · 26 · 89 · 52 | 11 | 26 | 53 | 76 |
| Friendship and family | 26 · 30 · 04 · 87 · 38 · 75 · 27 · 28 · 50 · 36 | 04 | 26 | 75 | 87 |
| Long-term farming | 52 · 53 · 26 · 81 · 14 · 69 · 75 · 73 · 78 · 58 | 14 | 26 | 52 | 81 |
| Character growth | 01 · 11 · 52 · 26 · 78 · 09 · 10 · 53 · 77 · 38 | 01 | 26 | 52 | 78 |

### What the reviewers wanted to protect

- **New player.** Suggest one viable menu and illustrate why it works so players can eventually plan their own.
- **Shop economy.** Separate cash flow from earnings. Deduct the cost of sold ingredients once, even when purchased on another day.
- **Friendship and family.** Recognition gives tomorrow emotional weight. Keep a regular’s preferences flexible.
- **Long-term farming.** Give full harvests a real advantage on busy days so trimming stays a choice.
- **Character growth.** A stamp should mark a new ability the player can use on the next visit to the garden.

## Character skills

**01 · My first independent breakfast** — A character page stitches harvesting, recording a method and completing a sale into one illustrated skill path. Each stamp shows the action it unlocks next.
**02 · Hands remember** — Sell a bun you personally learned to make and earn one-touch repeat prep from the counter, subject to the same inputs, space and cooking time.
**03 · Two hands** — After making a food and drink order, learn to pack while the kettle runs via one combined action.
**04 · Grandma steps back** — Repeat the breakfast she demonstrated with her silently watching. Afterwards she takes a customer seat and asks what you recommend.
**05 · Choose a specialty** — After your first solo service, try either synchronized prep or quicker counter handoffs. Switch freely at home.
**06 · A cook’s eye** — After the first sold-out item, learn to flag the last available batch directly on its station.
**07 · Learn by tasting** — Compare two scallion fillings with Grandma and write a sensory note that predicts which regular prefers each.
**08 · Skillet practice** — Master steamed tuanzi, then learn pan finishing in a side-by-side lesson with a visible crust cue.
**09 · Shift leader** — Complete a handover together to unlock a reusable team plan with a designated point for the assistant to take over.
**10 · Your house method** — Master one dish to name it, choose its serving dish and see the name appear on tickets and in conversation.
**11 · Teach what you know** — Demonstrate one recorded batch to the assistant. They can repeat it once when stock runs low under a limit you set.
**12 · The quiet hour** — Recognize the first paid sale while away as a proprietor milestone. Your character page shows what you did with that time.
**13 · A steady pour** — Learn to brew two matching paid tea orders in one pot when both tickets are present.
**14 · Taste of the season** — Master a base recipe to swap one eligible seasonal filling without starting discovery over.
**15 · Well packed** — Complete a household order to learn a single fold that packs several reserved portions together.
**16 · Learn the room** — After serving both seated and takeaway guests, read their intentions from distinct arrival gestures.
**17 · Shadow a neighbor** — Work beside the noodle cook during a quiet hour to learn how to stage broth ahead of service.
**18 · Kitchen rhythm** — After using two stations together, unlock a shared finish cue that schedules the faster job to end alongside the slower one.
**19 · First apron** — Stitch an earned motif onto the work apron for each craft mastered, visible in town portraits.
**20 · Practice after closing** — Rehearse unfamiliar tickets with empty dishes, paused time and no spending or rewards.
**21 · House blend** — Compare two roasts to unlock a named blend tailored to a familiar guest.
**22 · A personal promise** — Choose a skill to pursue before bed. Tomorrow’s HUD offers one small contextual prompt and lets you change it.
**23 · Know your costs** — After buying and growing the same input, unlock a side-by-side record of cash saved and work spent.
**24 · Kitchen shorthand** — Master a menu to pin its exact station sequence beside the stove, highlighting only the next action.
**25 · Pass it on** — At mastery, invite a younger neighbor to learn a dish. Watch them make it at a later family gathering.

## NPC relationships

**26 · The usual** — Someone you served returns, remembers the actual order and asks for it by name. Recognize them with one tap or offer today’s substitute.
**27 · A seat after closing** — A repeat guest lingers to share a short meal. Your conversation changes the topic they bring up next time.
**28 · Faces in the notebook** — Each portrait shows your last meaningful moment, a preference you actually heard and a likely place to meet again.
**29 · They come looking for you** — After a visit to someone’s workplace they drop by yours, bringing news from their street.
**30 · Breakfast for the household** — A regular buying for others gradually introduces the people behind the bag. One day a different family member collects it.
**31 · Two stools, two cooks** — Trade kitchen shifts with Lan and discover what she serves herself after the rush.
**32 · Rain companions** — Share the awning with a walker during rain. On the next wet day they save you a dry seat.
**33 · Assistant has plans** — Ask what your helper wants to learn and offer a paid shift to try it. Their later dialogue reflects the role.
**34 · Walking home together** — Join a resident’s existing route after closing for a short moving conversation with natural stopping points.
**35 · An introduction** — A friend brings a stranger to a shared table and starts a three-way scene based on your last conversation.
**36 · Friendship on its own terms** — Give the bookbinder and boatwright continuing platonic rituals after the current visit milestones.
**37 · Market advice** — Tell the ferry seller what sold yesterday. They suggest a seasonal use for the next harvest.
**38 · Grandma’s new mornings** — When service runs without her, discover her pursuing a pastime elsewhere and occasionally join her.
**39 · The empty chair** — Notice a regular’s changed route through a neighbor’s comment. Meet again naturally at their new stop.
**40 · Remember a preference** — Let a guest choose quiet company or conversation and honor that preference on future visits.
**41 · First names** — Replace occupational labels with personal introductions and changing greetings as people become familiar.
**42 · Friendly disagreement** — Two regulars differ about a recipe. Try either version and hear both react without losing friendship.
**43 · Weekend invitations** — A friend proposes two meeting windows. Declining leaves the invitation open for another week.
**44 · A shared shelf** — The bookbinder lends a book to the café. Readers leave remarks you can discuss with them.
**45 · A familiar table** — A returning pair gradually adopts a corner. Their belongings mark it when they are present.
**46 · Quiet recognition** — Close friends wave across the street and occasionally stop on their walk without forcing dialogue.
**47 · Neighbors notice improvements** — The craftsperson returns after installation to see how their work changed your day.
**48 · A place at home** — After mutual visits, unlock a recurring invitation to an ordinary household breakfast.
**49 · Letters across seasons** — A friend writes about a specific shared event when the season turns.
**50 · The staff meal** — Sit with the assistant after a paid shift. They recall a real customer and share something about themselves.

## Farm progression

**51 · From bed to breakfast** — At the scallion bed preview how many buns this harvest alone supports, the flour shortfall and which upcoming orders it could cover.
**52 · Cut and come again** — After selling your first homegrown bun, learn to trim a scallion bed for a smaller harvest that regrows without replanting.
**53 · Plant for a menu** — Pin tomorrow’s dish to highlight a suitable plot, required quantity and earliest harvest, with a supplier fallback for late crops.
**54 · A staggered pair** — Learn to offset the two beds. A shared marker shows which mornings each will be ready.
**55 · A better watering can** — Fund a wider spout at the workshop to water adjacent beds in one motion before full irrigation.
**56 · The first saved seeds** — Let one mature plot go to seed to unlock a new variety for future seasons.
**57 · A second use for scraps** — Turn spent tea leaves into mulch that carries one watering forward through a dry day.
**58 · Pond stewardship** — Choose an early lotus seed harvest or leave a patch for a larger later root harvest.
**59 · A farmer’s calendar** — Record actual first harvests and show the last safe planting date for crops you know.
**60 · Share a row** — Invite a neighbor to co-tend one row. Alternate jobs and split its small yield.
**61 · Kitchen garden expansion** — Reinvest proceeds from a crop dish into a second flexible row beside the existing one.
**62 · Morning basket** — Unlock one collection sweep for all ripe courtyard beds after harvesting both by hand.
**63 · Practice pruning** — A gardener demonstrates how to trade the next pear yield for a shorter recovery interval.
**64 · Preserve the glut** — At harvest, reserve enough for the planned service and offer to preserve only excess pears.
**65 · Rain in the barrel** — Install a catchment pot that stores a rainy day for one later watering.
**66 · Crop succession** — Alternate beans and grain to earn an extra handful on the next rotation, shown before planting.
**67 · The first tea flush** — Choose tender leaves for a limited fragrant pot or wait for more ordinary servings.
**68 · Winter greens** — Restore a cold frame for a small winter herb crop used in a hot breakfast.
**69 · A garden you can read** — Distinct soil sheen, tips and seed heads show water, growth and readiness at walking distance. Inspect to learn each sign.
**70 · Give the pond a season** — Mark a stretch of bank with evolving blossoms and pods that forecast your own next gathering.
**71 · Market seedlings** — Buy an established start to catch a missed planting window at a higher cost than seed.
**72 · Save the best root** — Set aside part of a lotus harvest to establish another small pond patch.
**73 · A house crop** — Pick one crop each season for a growing journal with three practical experiments and a permanent new kitchen use.
**74 · Test kitchen basket** — On a first harvest, show one accessible recipe experiment with the missing staples and where to find them.
**75 · Follow one harvest** — Trace your first homegrown batch to the customer who ate it and the coins it brought in, even if staff served them.

## Store, money and upgrades

**76 · Where the money went** — After service, show coins taken, ingredient cost of portions sold, wages and earnings beside cash on hand. Offer one change based on actual results.
**77 · Save for something** — Pin one workshop improvement. Show spendable coins after commitments, the gap and roughly how many comparable mornings could cover it.
**78 · A real reason to upgrade** — When a full shelf, busy oven or rainy courtyard matters, show the exact incident and preview what the relevant fixture would change.
**79 · Tomorrow in one tap** — Repeat the last workable breakfast plan with a single review of shortages, staff availability and changed demand before opening.
**80 · The smallest good morning** — Offer one suggested short menu that fits available stock and finite demand. Put advanced controls behind an optional edit.
**81 · One basket, one count** — Show how many of the entire selected menu you can make together. Allocating flour to one batch updates every other dish immediately.
**82 · A sign out front** — Choose a visible house specialty that steers a few existing guests toward it within their budgets.
**83 · Counter or courtyard** — Invest first in a quick takeaway hatch or a slow tea corner. Both remain available later.
**84 · Try before buying** — Borrow a workshop fixture for a single shift and review what actually changed before ordering it.
**85 · Build it together** — Choose an installation spot with the carpenter and help fit the fixture. Watch the first customer use it.
**86 · Two honest forecasts** — Compare the same morning solo and staffed with expected take-home coins and minutes available to leave.
**87 · An hour of your own** — Tie a staffed service to an optional nearby outing that fits its hours. On return see what sold while you were away.
**88 · Enough for tomorrow** — Set aside a visible working cash reserve for the next chosen breakfast and flag purchases that would dip into it.
**89 · Why they walked away** — At close distinguish sold out, price refusal and queue delay, with one example guest for each observed cause.
**90 · A fair price** — Preview how one price step changes likely buyers and margin for a dish before committing.
**91 · A regular pickup slot** — Offer a familiar household a repeat reservation that uses real stock and replaces a walk-in slot.
**92 · A stall that grows** — Let the player choose a visible signboard, counter finish or courtyard plants from retained earnings.
**93 · Stop at enough** — Set a personal earnings target for the shift. When reached, offer to finish outstanding orders and take the afternoon off.
**94 · Small batch top-up** — Learn a half batch to cover a late rush without producing a full tray of leftovers.
**95 · A smarter handover** — Give the assistant one fallback dish for a sellout, respecting guest preferences, budget and stock.
**96 · A margin by dish** — Compare earnings per portion and per occupied station minute from recent receipts.
**97 · Last tray, first out** — See tomorrow’s expiring portions on the planning board and build a finite special around them.
**98 · The workshop ledger** — Pay toward one upgrade over several visits with refundable deposits and no debt or deadline.
**99 · A second pair of hands** — Recruit a known resident for a paid prep-only shift alongside the existing server, with a clear break-even preview.
**100 · The week in the courtyard** — Compare your first and latest service on money retained, people remembered and time away. Pick one direction for next week.

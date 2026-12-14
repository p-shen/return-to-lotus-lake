# Return to Lotus Lake

## Core design brief · v0.1

**Project:** LotusLake  
**Date:** December 13, 2026 · America/Los_Angeles  
**Status:** Consolidated concept and proposed first playable scope. This document records the user's decisions and identifies new design defaults. No game implementation or playtesting is claimed.

## 1. Intent and player promise

Return to Lotus Lake is a cozy, single-player browser life-sim about taking over Grandma's breakfast courtyard in a fictional Chinese lakeside town inspired by the user's family roots around Dongting Lake. The player tends a compact family farm, develops food and drink recipes, runs a café with townspeople as employees, and builds relationships and a home.

The central promise is: **build a shop that supports a life in the town, including enough independence to leave the counter and enjoy that life.**

The commercial identity combines familiar takeaway breakfasts with the protagonist's growing bakery and café. The emotional identity comes from breakfast carried home for a household, fresh lotus seeds in season, and family gatherings around a crowded table.

The game should make modest success satisfying. A small café with dependable staff and close relationships is a valid lasting outcome. Larger premises and more complex menus are options.

## 2. Decision record

### Confirmed by the user

| Area | Decision |
|---|---|
| Core genre | Cozy farm-to-café life-sim, RPG, and store management in a browser |
| Place | A fictional Chinese canal and lakeside town rooted in Dongting Lake and the user's Hunan/Hubei family context |
| Protagonist | A male protagonist returning home; name remains open |
| Player role | Balanced proprietor: hands-on work with meaningful delegation |
| Time | A gentle continuous clock; dialogue and planning pause time; the game pauses when the browser becomes inactive |
| Family anchor | Grandma replaces the previously proposed aunt |
| Opening motivation | A family handover: Grandma is ready to retire and the protagonist chooses to take over |
| Crafting | Hands-on discovery, followed by recorded methods and repeatable production |
| Farm scale | A compact productive family farm, with town suppliers providing bulk ingredients |
| Economy | Money earned through the store; no raw-produce shipping economy |
| Employees | Recruit and employ townspeople |
| Wider life | Town relationships, dating, marriage, and optional children belong in the full-game vision |
| Combat | None |
| Family food anchors | Tuanzi, youtiao, rice noodles, fresh seasonal lotus seeds, and local hotpot |
| Social anchors | Breakfast bought and brought home for the household; crowded holiday tables |
| Art and sound | Warm hand-drawn 2D isometric/top-down storybook direction; seasonal lake atmosphere and everyday sounds |
| Removed | Fish tanks and aquarium features are removed from the concept |

### Proposed defaults in this brief

These choices make the concept concrete and reviewable; they are not described as prior user decisions.

- Desktop browser first, with a single-player local save and keyboard/mouse controls; equivalent click interactions where practical.
- A normal full day targets approximately 24 minutes of active clock time, plus pauses. The exact duration is a balance value.
- A first playable set in late summer, with about eight days of introductory content and action-based milestones.
- One compact neighborhood, one growable crop, four menu items, four named characters, and one general café assistant in that first playable.
- The prototype's crop is scallion. Its bakery recipe is a protagonist-created scallion bun.
- The first playable uses bought prepared tea and roasted coffee. Processing tea and roasting beans arrive in later development stages.
- Household breakfast orders are a recurring customer pattern.
- Hotpot and crowded holiday meals begin as authored relationship scenes.
- No stamina meter in the first playable. Time, inventory, preparation capacity, and wages provide its resource constraints.

Names suggested earlier, including Lanying for Grandma, remain working names. The exact family tuanzi, rice-noodle, and hotpot recipes remain open. Their ingredients and preparation should be confirmed before final recipe text, food art, or culture-specific cooking animations are committed.

## 3. Approaches considered and selected

| Decision | Alternatives considered | Selected approach and reason |
|---|---|---|
| Player's work | Mostly hands-on hosting; balanced proprietor; mostly management | The user selected balanced proprietor, preserving the pleasure of craft while making time for town life |
| Time | Gentle continuous clock; structured day periods | The user selected a continuous clock, supporting a town and business that operate while the player moves around |
| Opening | Independent fresh start; family handover; temporary visit that becomes permanent | The user selected the family handover, giving Grandma an ongoing role and the shop a living history |
| Crafting | Frequent mandatory manual work; discovery plus recorded production; mostly planning | The user selected discovery plus recorded production, so craft stays expressive as the business develops |
| Farming | Substantial working farm; compact family farm | The user selected a compact farm supplied by local producers, keeping daily workload compatible with the café and relationships |

The design should preserve these choices when later features compete for the player's time. A feature that makes personal attendance mandatory all day conflicts with the selected proprietor role.

## 4. Design principles

### 4.1 The café connects the systems

Planting changes future menus. Preparation changes what can be served today. Customers reveal needs and routines. Staff make it possible to leave. Profits improve reliability, choice, and comfort.

### 4.2 Growth should buy freedom

The first employee is an early milestone. Later training and equipment allow the proprietor to choose where to spend time. Continuing to work a station remains useful and enjoyable, but trained employees reproduce established recipes at the same quality.

### 4.3 Relationships have value beyond spending

Commercial satisfaction influences return visits and useful demand information. Personal relationships develop through conversation, shared time, story choices, and participation in other people's lives. High spending does not make a person socially more valuable.

### 4.4 A small business remains viable

Expansion is not a compulsory escalation. The long-term economy must support a modest menu, a few tables, and a small staff. Optional specialization gives players reasons to invest without making maximum scale the sole successful outcome.

### 4.5 The player's absence is respected

The entire simulation pauses when the browser is inactive. There is no offline wage accrual, crop damage, spoilage, relationship decay, or unattended business income. A day can span several real-world sessions.

## 5. The daily loop

The game uses a continuous clock. The following activities describe useful rhythms, not mandatory day phases.

| Activity | Player decisions | Output |
|---|---|---|
| Check the household and garden | What is ready? What is worth planting? Is there an invitation today? | Ingredients and a personal plan |
| Prepare the service | Choose a small menu, batch quantities, prices, opening period, and staff | A workable service plan |
| Make food | Produce recorded batches or try one new variation | Food ready to sell and any newly recorded method |
| Open | Work a station, greet regulars, watch demand, adjust permitted choices | Store revenue and familiarity with customers |
| Delegate or close | Let a trained helper cover the service, or close when the planned work is finished | Time for town and family |
| Spend personal time | Visit someone, explore a nearby route, share food, or tend the garden | Relationships, knowledge, and enjoyment |
| Review and rest | Read a short ledger and choose any preparations for tomorrow | A clear next-day starting point |

### Example day after hiring

The player harvests scallions, makes a small batch of buns, and prepares Grandma's tuanzi. They open the shop and serve the first household breakfast order. When the helper arrives, the player assigns a practiced menu and goes down the lane to visit Grandma. The helper continues serving and collecting payment while the player walks. A conversation pauses the whole simulation. After the conversation, time resumes; the player returns to a shop that has completed further business and can see exactly what sold.

The day can end with a simple family meal. No mandatory second commercial shift is required.

### Clock behavior

- Proposed ordinary active day: 06:00 to 22:00, approximately 24 real minutes at normal speed, excluding pauses.
- Movement, routine work, production, customer service, and employee activity advance on the same simulation clock.
- Dialogue, menu planning, staffing, recipe configuration, and explicit pause suspend the whole simulation, including wages and production.
- At night, the shop stops accepting new customers. The first playable enters a wind-down state with no new orders or crop growth until the player ends the day. There is no collapse penalty.
- Time cannot advance for the café while remaining paused for a conversation elsewhere.
- Ingredient delivery, production completion, and readiness are shown in game time. Real-world return timers are not used.
- Normal pacing is a starting hypothesis. Slower pacing should be easy to offer without redesigning the economy.

## 6. Store management

### 6.1 Small active menus

The full game should limit the active menu to roughly three food items and two drinks per service. The recipe book can become much larger. The first playable has only four sellable items in total.

Morning service emphasizes collected breakfasts. Afternoon service can emphasize coffee, tea, baking, and sitting in the courtyard. The player can choose one service or both. Employees eventually make two services comfortable; the story does not require that schedule.

Customers order from what is actually available. If an item sells out, it is removed from the active board. A customer may select an acceptable substitute or leave politely. Selling out can be an ordinary successful result.

### 6.2 Household breakfast orders

A customer may buy several portions for people at home. A regular's usual order is automatically noted after discovery. Visiting relatives or household events can visibly change the order.

Accepted preorders are collected at the shop. They reserve ingredients or prepared stock and offer a predictable preparation target. They do not introduce an outgoing shipping system.

The first playable needs one authored household customer with a normal order and one explained variation. Generic walk-in customers can provide additional finite demand without requiring more story characters.

### 6.2.1 First playable service interaction

The first playable uses counter pickup for all orders, with two small courtyard tables providing four seats in total. Customers who dine in collect their food and take it to a seat. Household breakfast orders are takeaway. Manual carrying of orders to tables is outside this slice.

One ordinary order follows this sequence:

1. The customer approaches the counter and chooses available menu items. Their request appears as a short visible ticket.
2. The player accepts the order and sees which items are ready and which simple drinks need preparation.
3. The player selects the ready food portions and starts any recorded drink preparation at the nearby drink station. This uses the normal in-game production clock.
4. When the ticket is complete, the player hands it over with one action. Stock consumption and payment are recorded as one completed sale.
5. A takeaway customer leaves with the order. A diner carries the tray to an available seat and stays for a short visit. If seats are full, a new customer can choose takeaway or leave before ordering.
6. After the visit, a short ambient clearing action makes the seat available again. It does not create a separate dishwashing task for the player.

The assistant reproduces this exact service flow using the planned menu and trained methods. The player can inspect completed transactions after returning. Detailed queue sizes and visit durations are balance values. This counter-service default keeps outdoor dining visible while bounding the first assistant's responsibilities.

### 6.3 Demand and pricing

Demand has a readable basis: price, food preferences, time of day, household routines, and stock availability. A more expensive item is not automatically the best choice for every visitor.

The proposed first playable uses three price choices for each item: lower, standard, and higher. The menu shows a plain estimate of how the choice may affect demand and contribution per sale. Precise numbers are balance data, not commitments in this brief.

No purchase guarantees a new friendship tier. A friend continues to have a relationship with the player when the café is closed.

### 6.4 Money

All recurring cash income comes from customers buying prepared food, drinks, collected orders, and later finite-demand retail products made by the business. Future festival sales belong to the same store economy.

The family handover provides a small opening cash float, ingredients, and usable equipment. This is starting state, not an alternate earning loop.

The ledger shows sales, ingredient costs, wages, and fuel or consumables. Own-grown ingredients also have seed or cultivation costs where relevant. Inventory purchasing and consumption are reported clearly so buying several days of supplies does not look like a sudden unexplained collapse in profitability.

Illustrative balance example only: 240 coins in sales, 65 in ingredients consumed, 60 in wages, and 15 in fuel and supplies leaves 100 coins of operating surplus. Separately show actual cash spent on stock and improvements. No balance result has been tested.

Staff wages are agreed and reserved before a shift. Employees are paid fairly; friendship does not make labor free. A small prepared service must be capable of covering its normal ingredient and wage costs with room to save.

### 6.5 Gentle consequences and recovery

Overproduction ties up ingredients and reduces earnings. Overstaffing reduces the day's surplus. A menu that exceeds preparation capacity limits what can be offered. These consequences should be understandable before commitment.

For the first playable, prepared items remain usable for their stated storage window. Simple fresh/stored states are sufficient; complex decay simulation is unnecessary. Nothing deteriorates while the game is inactive.

If the player cannot afford another service, a limited household breakfast commission supplies its own ingredients and pays a modest preparation fee upon collection. It is store revenue, consumes preparation and service capacity, and is offered at most once per in-game day. This provides a recoverable route without unlimited free income.

## 7. Crafting and compact farming

### 7.1 Discover, record, repeat

The player starts with a few established recipes from Grandma's business. A new recipe begins from a recognizable family: a bun, filled tuanzi, noodle dish, pastry, tea, or coffee.

The learning interaction offers a small number of understandable choices. A trial produces descriptive feedback, such as softer filling, stronger tea, or a crisper finish. The user-selected method is recorded along with ingredients, quantities, yield, required station, and preparation time.

Recorded production uses that method without forcing the player to repeat the discovery interaction. A trained employee can reproduce it at its established quality. Manual work remains available for enjoyment and experimentation.

In the first playable, the scallion bun has one guided discovery interaction and one modest variation. The other recipes are established methods. There is no unrestricted ingredient-combination generator.

The concrete discovery action is **fill and fold**. The player selects a light or generous scallion filling, spreads that portion across a simple dough shape, and folds along two clear guides. Clicking the highlighted areas can substitute for dragging. The choices are unhurried and do not require precision timing.

The filling choice becomes the saved variation: light filling uses less scallion and has a milder flavor attribute; generous filling uses more and has a stronger scallion attribute. Customer preferences determine which suits them. Folding provides the tactile part of learning and is not scored for dexterity. The game then schedules the ordinary baking step. Recording the method saves the filling amount, fold pattern, ingredient requirements, yield, and standard preparation time.

Only one recorded version of this recipe family needs to be on the menu at a time. Its two variations do not expand the prototype's four-item roster. Exact portion counts and flavor weights are left to balancing. These are fictional game recipe rules, not claims about the user's family cooking.

### 7.2 Crafting and time

The trial interface pauses the world while the player makes tactile choices. Confirming the trial schedules its batch using a clearly shown amount of in-game time. Recorded batches use the same time rule. Better mouse speed is not an economy advantage.

Each production station has a small explicit capacity. Starting a batch consumes or reserves its ingredients; finished output enters inventory once. The player can leave a running batch, with predictable completion and a reasonable collection window.

### 7.3 Full-game farm roles

| Area | Contribution to the café |
|---|---|
| Kitchen garden | Everyday greens, herbs, beans, and savory ingredients |
| Small orchard | Anticipated fruit harvests, preserves, and signature seasonal products |
| Tea patch | A house tea and later processing choices |
| Lotus pond | Seeds and roots, with harvest choices appropriate to the selected plants |
| Experimental beds | Small trials and distinctive house ingredients |
| Optional protected coffee space | A later small home harvest, alongside continuing bean purchases |

The first playable implements only the kitchen garden with scallions. Some are harvestable early, and a new planting can mature within the chapter. The crop's short growth duration is a prototype balance value.

The user should experience planting, tending, harvesting, preparation, and sale within the test chapter. An established crop alone would not demonstrate the farming loop.

### 7.4 Suppliers

Town suppliers provide staples and the ingredients the player chooses not to grow. Basic flour, prepared tea, roasted coffee, and relevant filling ingredients are reliably available in the first playable.

Later supplier relationships can provide seasonal lots, standing purchases, knowledge, and new recipes. Basic operational supplies should not depend on winning someone's affection.

## 8. Employees and life beyond the shop

The first playable has one recruitable general café assistant. The assistant can greet customers, take payment, serve prepared food, and make trained simple drinks. Bulk preparation remains the player's job in this slice.

The player trains the assistant on established methods and sees which menu items they can handle. A complete covered service should become available after several ordinary successful services; exact timing depends on balance.

When delegated, the helper follows the chosen menu, quantities, prices, and shift. They do not invent new dishes, change major prices, purchase upgrades, or accept unplanned obligations. When a food item is exhausted, they sell remaining permitted choices. They finish the agreed shift and leave a concise report.

The first playable proves independent operation with one actual sale while the player is elsewhere on the map. Merely assigning a helper or displaying an off-screen earnings message is insufficient.

Later development can separate counter, drinks, baking, garden, and manager responsibilities. Staff have their own schedules and ambitions. Marriage and children remain relationship features; they are not required sources of labor.

## 9. Narrative and personal grounding

### 9.1 Opening

Grandma is ready to retire from her regular breakfast counter. The protagonist has been considering coming home and chooses to take over. They work an opening service together before he begins adding his own ideas.

Her retirement is visible in changed routines. She visits friends, walks, takes a place at the customer table, and gradually trusts the protagonist and employees. She remains a living, active person with interests beyond teaching recipes.

The protagonist's exact name, previous career, and Grandma's exact name and age remain open. These can use working labels for the prototype.

### 9.2 Personal memories to preserve

| User memory | Design use |
|---|---|
| Tuanzi, youtiao, rice noodles | The breakfast identity and later recipe families |
| Someone buying breakfast to bring home | Household orders and recurring purchasing routines |
| Lots of fresh lotus seeds in season | A quiet seasonal sharing scene and later pond connection |
| Crowded holiday tables | Authored gatherings with shifting relationships and visible contributions from guests |
| Local hotpot | A shared family-meal scene, using the family's preparation once confirmed |

A familiar food does not need a separate subsystem to matter. Fresh lotus seeds can initially appear in a bowl supplied by Grandma. The first shared hotpot scene can use a few interactions and dialogue. Their cooking and cultivation depth can expand only when it serves the main loop.

### 9.3 Full-game relationships

Friendship develops through recognition, trust, and shared routines. Dating begins through clear player intent. Partners retain occupations, relationships, and ambitions after marriage. Children are optional, with substantial life stages that the player chooses when to advance.

The first playable includes friendship and family conversations only. Romance, marriage, children, and the complete festival calendar remain full-game goals beyond its scope.

## 10. Progression

| Stage | What the player gains | Why it matters |
|---|---|---|
| Take over | A small functioning kitchen, basic recipes, first regulars | Establishes the café's familiar identity |
| Stabilize | Reliable stock planning, recurring household orders, a practical improvement | Makes the daily work understandable and repeatable |
| Hire | A trained assistant and a complete covered service | Creates real time away from the counter |
| Develop a specialty | Better baking, tea, coffee, or seasonal preparation | Expresses the player's taste and investment choices |
| Build a lasting home | Deeper relationships, family, shared gatherings, and a dependable business | Gives continued play a personal purpose |

Full-game practical improvements include covered seating, pantry capacity, garden irrigation, additional production capacity, and eventually specialized craft equipment. Each should change a real decision or free time. The first playable needs one improvement only.

For the first playable, the proposed improvement is **a preparation shelf that adds one finished-batch storage slot**. Each slot holds one finite batch, with portion counts left to balancing. This allows the player to prepare an additional batch before opening and makes the improvement useful when planning a delegated service. The upgrade does not gate hiring. Weather is deferred from the first slice.

The first playable's main progression reward is successful delegation, followed by a shared meal. It does not need a grand opening ceremony, critic score, or large town-restoration project.

## 11. Proposed first playable

### 11.1 The question it must answer

**Does growing and preparing food make café planning enjoyable, and does hiring help make the player excited to spend time elsewhere?**

### 11.2 Scope

| Element | Proposed included scope |
|---|---|
| Season | Late summer; a prototype choice, not a final opening-season commitment |
| Authored duration | Approximately eight in-game days, using action-based milestones |
| World | One compact continuous neighborhood with café, family courtyard, tiny garden, short lane, supplier point, and nearby meeting spot |
| Characters | Grandma; one hireable assistant; one regular buying for a household; one supplier |
| Additional customers | A limited set of generic walk-ins to support readable commercial demand |
| Farming | Scallions, with an initial harvest and at least one new planting that matures in the chapter |
| Sellable menu | Grandma's tuanzi, a new scallion bun, house tea, and simple coffee |
| Preparation | Steamer, small oven, and basic drink counter; abstract shared preparation space |
| Service | Counter pickup, household takeaway orders, and four self-seated courtyard diners at most |
| Discovery | One unhurried fill-and-fold bun interaction with light/generous filling variations, then recorded repeat production |
| Employees | One general assistant who can run a prepared service |
| Upgrade | One preparation shelf adding a batch-storage slot |
| Social content | Grandma handover, one household-order story, lotus-seed conversation, and a simple shared meal |
| Business information | Stock, clear production readiness, a small active menu, shift wages, finite customer demand, and end-of-day ledger |
| Persistence | Save/resume at any point, including during service |

The full breakfast roster retains youtiao and rice noodles. They are the next recipe families to add after the initial loop works. They are deferred from the four-item prototype to avoid introducing a frying station and a noodle-assembly flow before delegation has been tested.

### 11.3 Suggested chapter beats

These describe a reference run. Progress depends on completing the relevant activity, not on meeting a calendar deadline.

| Reference day | Beat |
|---|---|
| 1 | Work beside Grandma, serve tuanzi and tea, meet the household buyer, and inspect the garden |
| 2 | Run a small service, buy staples, and plant a fresh scallion bed |
| 3 | Harvest the established crop, develop the scallion bun, and record the method |
| 4 | Repeat a batch, notice a changed household order, and review real costs |
| 5 | Meet or recruit the assistant, reserve a shift wage, and practice the established menu together |
| 6 | Leave the counter during an open service and observe that the assistant completes transactions |
| 7 | Harvest the new planting and choose between further stock, savings, or the preparation shelf |
| 8 | Run another planned service and join a small shared meal; the chapter closes on belonging and practical independence |

The player may take longer, repeat a service, or buy an upgrade earlier. Core story beats remain available. Hiring must not be locked behind optional furniture purchases. The chapter can allow continued same-season ordinary play after its authored ending without claiming additional story content.

### 11.4 Explicitly outside this first playable

- Multiple seasons, weather simulation, and changing lake routes.
- A full orchard, tea cultivation, lotus cultivation, or coffee conservatory.
- Coffee roasting, espresso workflow, and full yellow-tea processing.
- A large recipe editor, detailed flavor chemistry, or free-form ingredient combinations.
- Separate staffing specialties, complex employee career arcs, or a multi-location business.
- Romance, marriage, children, and large festival events.
- A detailed hotpot cooking system.
- Multiplayer, accounts, cloud synchronization, payments, live events, or mobile-specific controls.

Fish tanks are removed from the whole concept and are not a deferred feature in this list.

## 12. Acceptance and evidence

The design is a hypothesis. It should be evaluated through a playable slice before expanding content.

### Functional evidence

1. The player plants and harvests an ingredient, turns it into food, and sells that food through the shop.
2. A newly recorded recipe can be produced again without repeating its learning interaction.
3. At least one household's usual order is understandable, and its explained variation affects preparation choices.
4. Ordinary store earnings can cover ingredients and a helper shift with a viable recovery route after mistakes.
5. A trained helper completes a real transaction while the player is elsewhere on the map.
6. Pausing dialogue elsewhere pauses the whole world consistently; leaving the browser inactive also pauses it.
7. Save/resume preserves the clock, location, stock, batches, employee assignment, customer/order state, money, relationships, and chapter milestones without duplicate sales or outputs.
8. The player can reach the shared-meal scene without building optional upgrades or running every possible service period.

### Experience evidence

- A player can explain why they chose their batch quantities and menu.
- They understand what the assistant can handle and trust that information.
- They feel comfortable leaving the shop for a conversation or walk.
- Farming contributes to a recognizable recipe without taking over most of the day.
- The final shared meal feels connected to the work and people encountered earlier.

If players remain at the counter because staff quality is lower, the ledger is unclear, or demands change invisibly, resolve that before adding more crops or NPCs. If the farming-to-food connection feels weak, improve that connection before increasing farm size.

## 13. Risks and decisions for later work

| Risk | Design response |
|---|---|
| Several jobs compete for the entire day | Small active menus, production in batches, early assistant, optional service periods |
| Staff are technically available but feel unsafe to leave | Same recipe quality, explicit capability list, reliable rules, visible transaction evidence |
| A bland prototype loses the personal setting | Keep tuanzi, household orders, Grandma, fresh lotus-seed conversation, and the shared table |
| Every family detail becomes another management system | Use scenes and ambient interactions where a system is unnecessary |
| One high-price recipe dominates | Finite demand, different budgets and preferences, preparation-capacity tradeoffs |
| A stock purchase hides a viable operating business | Show cash movement separately from ingredient cost consumed and operating result |
| Small farms become compulsory chore lists | Start with one meaningful crop, add convenience upgrades, preserve supplier options |
| Final food art depicts the wrong family dish | Confirm the exact tuanzi and noodle preparations before committing detailed assets |

### Open content details

These do not block a design prototype with working labels, but they should be resolved before final narrative and food art:

- The family's tuanzi wrapper, filling, shape, and serving method.
- The family's rice-noodle preparation and hotpot style.
- Protagonist and Grandma names; the particular family relationship terminology used in Chinese localization.
- Whether the final game opens in spring, summer, or autumn.
- The eventual romance roster and how much of town life belongs in the initial commercial release.

### Left to implementation planning

The exact engine, rendering library, data format, storage implementation, and internal simulation architecture are not selected here. Choose them to support a small browser world, coherent off-screen activity within the map, reliable pause/resume, and easy content iteration. No choice of technology should change the selected game experience without revisiting the design.

An initial visual treatment can use coherent temporary art with the intended warm palette and readable silhouettes. A final illustration pipeline is a separate production decision. The art target remains the user's hand-drawn storybook direction.

## 14. Regional grounding and source notes

The game is fictional. The user's own family memories govern the personal material. These sources support environmental and food references; prototype timing and production durations are stylized game rules.

1. **Summer aquatic harvests:** Hunan's official report describes midsummer harvests of lotus seedpods and other aquatic crops in Nanxian. This supports the proposed late-summer lotus-seed scene. [Farmers Busy Harvesting Aquatic Plants](https://enghunan.gov.cn/hneng/News/Localnews/202307/t20230725_29409744.html).
2. **Seasonal water levels:** The East Dongting Ramsar information sheet describes a typical high-water period from May to September and a low-water period from December to February. This supports later seasonal routes, not ordinary ocean tides. [East Dongting Lake Ramsar sheet](https://rsis.ramsar.org/RISapp/files/RISrep/CN551RIS.pdf).
3. **Yellow tea:** The Chinese intangible-cultural-heritage record documents Junshan Yinzhen processing, including yellowing stages. Later tea craft should preserve this identity. [Junshan Yinzhen tea-making craft](https://www.ihchina.cn/project_details/23581.html).
4. **Tuanzi variation:** Hubei's culture and tourism department describes regional differences in tuanzi wrappers and fillings. The precise family version remains to be supplied by the user. [Hubei festival-food discussion](https://wlt.hubei.gov.cn/bmdt/xydt/202102/t20210226_3364223.shtml).
5. **Coffee and local climate:** Kew describes Arabica's frost-free habitat, while the Dongting research station documents a climate with a limited annual frost-free period. The protected coffee-growing idea is a design inference; purchased beans support the early café. [Kew Arabica profile](https://www.kew.org/plants/arabica-coffee); [Dongting research station](https://www.chinaflux.org/engczd/index.aspx?nodeid=636).

## 15. Deliverable boundary

This brief consolidates the agreed concept and supplies a reviewable first playable proposal. The next technical deliverable would be an implementation plan based on an accepted design, followed by the actual prototype. The present document is not a claim that a playable game, economic balance, or production schedule already exists.

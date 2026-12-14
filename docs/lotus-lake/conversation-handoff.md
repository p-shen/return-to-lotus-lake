# Return to Lotus Lake — conversation handoff

## 1. Why this handoff exists

The user is continuing the project in ~/dev/return-to-lotus-lake and requested the design brief, relevant conversation context, and an agent.md file for actual design and engineering work.

The preparation session has access to a cloud workspace, not that local repository. It has not inspected or changed the local codebase. These files are an importable handoff; do not infer that the local repository is empty or that it matches any imagined architecture.

The attached brief is copied unchanged to design-brief.md. This document clarifies the status and intent around that brief so the next session can continue without repeating the conversation.

## 2. Original vision

**Title:** Return to Lotus Lake. **Project name:** LotusLake.

A cozy browser farm-to-café life-sim and management RPG, inspired by Stardew Valley, Fields of Mistria, and Chef RPG. These are experience references, not technical prescriptions or sources of assets.

The setting is a peaceful fictional canal and lakeside town drawing on the user's family roots around Dongting Lake in Hunan/Hubei: misty water, bridges, tile-roofed buildings, reeds, lotus ponds, and everyday waterfront life.

The male protagonist returns to restore family land and run an open-air café, bakery, and eventually a roastery. The larger vision includes seasonal crops and foraging, fruit trees, grains, tea, artisanal processing, local food, coffee, seasonal events, dating, marriage, and children.

The user explicitly excluded combat and produce shipping as a source of income. Running the store is the economic center. Hiring townspeople is an important feature.

The intended look is warm hand-drawn 2D top-down/isometric storybook art. The feel is slow, nostalgic, and grounded in Chinese lakeside daily life, with meaningful management that leaves room to enjoy the town.

## 3. Decisions explicitly selected in conversation

| Decision | User's choice | Consequence |
|---|---|---|
| Proprietor role | Balanced proprietor | The player participates directly and can rely on employees while doing other activities |
| Time | Gentle continuous clock | The world progresses while walking and working; dialogue/planning pause; inactive browser pauses the game |
| Family figure | Grandma, replacing the aunt | Grandma is the continuing family anchor |
| Opening | Family handover | Grandma is ready to retire, and the protagonist chooses to take over the breakfast courtyard |
| Craft | Hands-on discovery with repeatable production | Develop and save methods; routine production can be repeated or delegated |
| Farm | Compact productive family farm | Meaningful crops and seasonal ingredients, with suppliers providing staples |

The full-game goals of store-based income, no combat, town employees, relationships, and family life came from the original user request.

## 4. Personal memories supplied by the user

The user named these details:

- Breakfast/café foods: tuanzi, youtiao, and rice noodles.
- The family ate a lot of lotus seeds when they were in season.
- Holiday meals involved people gathered around a table, often with too few seats.
- Breakfast was usually bought at a store and brought home by someone.
- Other meals often involved local hotpot with ingredients.

These are the personal anchors to preserve. They do not establish a complete recipe, a specific historical era, or a literal biography for the fictional Grandma. In particular, the user did not say that their real grandmother operated the fictional breakfast business.

The resulting design proposals are household breakfast orders, a lotus-seed conversation, and shared meals that change with relationships. The memories are user-supplied; the mechanics and sample scenes are designer interpretations.

## 5. Scope correction and superseded ideas

The user briefly mentioned fish tanks, then explicitly removed them because the conversation was becoming too detailed for the current game. Fish tanks and aquarium mechanics are removed, not silently placed into a later backlog.

Treat that correction as a useful scope signal: focus on the café, farm, staffing, and social loop. Personal memories can guide a scene or a visual detail without automatically requiring another simulation system.

The aunt character was replaced by Grandma. Do not revive the aunt as the family mentor.

Earlier suggestions for the protagonist, Grandma, and a larger NPC ensemble remain unapproved working names and character sketches. The character list in the first playable is a proposed scope, not a finalized cast.

An early prototype suggestion used autumn. The latest brief proposes late summer to include a fresh lotus-seed scene. Neither final opening season was explicitly selected by the user.

## 6. Status of the design brief

The user said "go" after the assistant proposed consolidating the daily loop, progression, and first-playable scope. The resulting brief is a concrete design proposal and continuation baseline.

That request should not be rewritten as explicit approval of every prototype number or interaction. Equally, this distinction is not a reason to pause ordinary planning or reversible implementation for repeated confirmations. Keep assumptions visible and act using the current task and repository evidence.

### Working proposals in v0.1

- Desktop browser first, single-player local saving, keyboard/mouse controls.
- Approximately 24 minutes of active clock time per normal day, with pauses.
- A late-summer introduction of about eight days, using action-based milestones rather than deadlines.
- One compact neighborhood, four principal characters, and a few generic customers.
- Scallions as the prototype crop.
- Four sellable items: Grandma's tuanzi, a protagonist-created scallion bun, house tea, and simple coffee.
- Counter pickup and four courtyard seats.
- One guided fill-and-fold bun interaction with light/generous filling variants.
- One general café assistant capable of running a prepared service.
- One preparation-shelf upgrade.
- Three simple pricing positions and a limited recovery breakfast commission.
- No stamina meter in the first playable.
- Hotpot and holiday meals initially expressed through authored social scenes.

These are bounded defaults for the next design/engineering phase. Record deliberate changes to them and their rationale instead of silently treating a new value as a user mandate.

### Features retained beyond the proposed slice

Youtiao and rice noodles remain part of the food identity. The proposed first playable defers their separate station flows so the central service and delegation can be tested first.

The full-game vision still includes broader farming and foraging, orchard/tea/lotus areas, seasonal processing, roasting, more townspeople, festivals, romance, marriage, and children. A small prototype does not erase those aims; it provides evidence before expanding them.

## 7. Reasoning to preserve

### The business should create time for a life

The strongest test of the balanced proprietor is whether the player willingly leaves during an open service. Staff must be capable, predictable, and visible in the ledger. A trained employee's established recipes should not have an unexplained quality penalty.

### The compact farm supports menus

The player does not need to grow every staple. A distinctive ingredient grown at home can shape a recipe while flour, prepared tea, coffee, and other supplies come from local commerce.

### Household orders connect the shop to homes

A single regular may buy for several people. Changes in family visits and routines can explain order changes. The relationship is with people, not just an anonymous sales target.

### Craft should stay enjoyable after discovery

Recorded methods retain the results of experimentation. Repeated production should not require repeating a timing game every time the business grows.

### Time and persistence are core experience requirements

Everything in the active simulation shares a clock. A dialogue pause stops the shop as well as the conversation surroundings. Background inactivity produces neither unattended profit nor losses. Save/resume must preserve actual service state.

### Modest success remains valid

More tables and more products are optional paths. The game should support a small viable café, reliable staff, and time with friends and family.

## 8. Open questions

### Family and final content

- What exactly were the family's tuanzi like: wrapper, filling, shape, and preparation?
- What were the rice-noodle and local hotpot preparations?
- What are the final protagonist and Grandma names, and the appropriate Chinese kinship term?
- What is the final opening season and the eventual relationship roster?

These need answers before committing detailed family-specific assets and writing. They do not block a prototype using explicit placeholders.

### Technical choices

No engine, rendering library, frontend framework, dependency manager, data schema library, backend, cloud service, or deployment target was chosen in this conversation. Do not import technology decisions or process preferences from unrelated projects.

Inspect the actual repository first. Resolve the simulation, persistence, interaction, and content structure in the local engineering work. See engineering-kickoff.md.

## 9. What exists and what was validated

- A complete design brief was written and reviewed for missing information needed to plan a first playable.
- A review identified two gaps: the customer-service interaction and the concrete first crafting action. The brief now proposes counter pickup and a fill-and-fold bun interaction.
- No game code, runnable prototype, measured performance, economic balance, or playtest outcome was produced in this conversation.
- The local repository may contain additional work; that state was unavailable to the cloud session and must be inspected locally.

The next session should pick up from the brief and these decisions, not restart the initial menu-of-options interview.

## 10. Reference material

Use design-brief.md section 14 for the retrieved regional sources on lotus harvests, seasonal water levels, yellow tea, tuanzi variation, and coffee/climate considerations. They support authenticity checks; they do not override the user's family memories.

Treat the game's original modern café recipes and fictional town customs as creative proposals. Do not present them as documented Dongting traditions.

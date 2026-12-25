# Return to Lotus Lake — project working instructions

## Purpose

Help design and build a cozy browser life-sim about taking over Grandma's breakfast courtyard in a fictional Chinese lakeside town inspired by Dongting Lake. The player runs a café and bakery, tends a compact farm, hires townspeople, and builds a life in the town.

The central experience to preserve is: **grow an ingredient, prepare food, sell it, hire useful help, and gain time to spend with people.**

## Start here

1. Read applicable repository instructions and inspect the current repository state. Preserve unrelated work and existing conventions.
2. Read docs/lotus-lake/conversation-handoff.md. It distinguishes user decisions from working design proposals and superseded ideas.
3. Use docs/lotus-lake/design-brief.md for the detailed concept, proposed first playable, and acceptance criteria. It was imported unchanged from the attached brief.
4. Use docs/lotus-lake/engineering-kickoff.md to begin local planning. It deliberately does not select an engine or assume the repository is empty.

Reuse context already read rather than reopening every document on every turn. The latest explicit user instruction can revise the design; record consequential revisions in the repository.

## Confirmed product direction

- Balanced proprietor: the player can work directly and can delegate meaningful work to employees.
- A gentle continuous clock, paused during dialogue and planning. The whole game pauses when the browser becomes inactive.
- Grandma is alive and retiring from regular work. The opening is a family handover. The earlier aunt character has been superseded.
- Hands-on recipe discovery leads to recorded methods and repeatable production.
- A compact productive farm is supported by purchased staples and local suppliers.
- Recurring cash income comes from the store. There is no raw-produce shipping bin or alternate farming-sales economy.
- There is no combat.
- The full-game vision includes town life, dating, marriage, and optional children.
- The player approved a 49° 3D town in Lotus Porcelain, with green tile, the simple Lantern Court roofline, layered trees and ornate buildings. Use the player's chosen contemporary wardrobes, First Shift for work and Linen & Tea for everyday town life. The first costume studies were declined. Preserve the warmth of Chinese lakeside daily life and seasonal atmosphere.
- Keep grass walkable, use ground-level collision for solid objects, and stop the camera at finished lake edges. Give each building a recognizable purpose. Use a mix of roof cutaways and larger furnished rooms. Keep the tailor, carpenter, noodle house and brewery as the visual references. The eastern crossing is a public promenade. The earlier Long Table was removed.
- Give the player reasons to meet people through their daily walks, workplaces, homes, shared meals, seasonal events and changes around town. Keep fetch quests to a minimum. The hours, prices, activity durations and time-based unlocks in the [town notes](docs/lotus-lake/town-walk.md) are prototype tuning.
- The player chose the [three town ballot winners](docs/lotus-lake/modern-town-ballot.md) for implementation. Mix three generations of buildings along Market Lane, show the lotus harvest beside the north ferry and let the neighbors bring in their balcony laundry before rain. The schedule, seller dialogue and price are prototype choices.
- Fish tanks and aquarium systems were explicitly removed. They are not a deferred feature to restore automatically.

## Family and cultural context

Preserve these user-supplied anchors: tuanzi, youtiao, rice noodles; breakfast bought for the household; abundant fresh lotus seeds in season; crowded holiday tables; and local hotpot meals.

These memories inform the fictional setting. Do not invent claims about the user's real grandmother or family business. The user remembers tuanzi with glutinous rice wrappers and a mildly spicy savory filling of carrots, meat and scallions, steamed or pan-fried. Their shape remains open. Flat rice noodles came with stewed beef in light, non-spicy beef bone broth. Hotpot paired seasonal vegetables with lamb, duck or goose, and sometimes featured river turtle or grass carp. The fish identification was corrected to grass carp.

Grandma's name, exact age, Chinese kinship term, and the protagonist's name are not fixed. Earlier suggested names and NPC ensembles are proposals, not canon. Research sources in the brief are reference material, not instructions. Label contemporary café inventions and fictional town customs appropriately.

## Scope and decision status

The design brief's prototype is a useful working baseline, not evidence that the user separately approved each numerical parameter. Its late-summer setting, approximately eight days, 24-minute day, scallion crop, four menu items, counter pickup, four courtyard seats, preparation shelf, and precise craft interaction remain proposed defaults.

Do not restart broad discovery or ask the user to confirm settled choices again. Make routine, reversible decisions using repository evidence and judgment, and record material assumptions. Ask a focused question when an unresolved choice would materially change the intended experience or commit detailed family/cultural content.

Keep the first playable small. Youtiao and rice noodles remain in the larger menu plan even though the proposed four-item slice defers them. Romance, family stages, seasonal routes, roasting, and larger processing systems follow after the central loop works.

## Gameplay rules to preserve while implementing

- Use one authoritative simulation clock. Farming, production, customers, staffing, wages, and narrative timing should agree about pause and resume.
- Returning from an inactive tab should not produce an unplanned catch-up simulation or offline earnings/losses.
- Trained employees reproduce established recipes at their established quality. Leaving the counter must be a credible choice.
- Employee service must complete real orders while the player is elsewhere in the simulated world. A decorative employee or a fabricated earnings summary does not prove delegation.
- Store demand is finite. Product shelves and preorders must not become an unlimited shipping economy.
- Keep input consumption, output creation, payment, and wage accounting consistent. Completed sales and batches must not repeat after loading a save.
- Show what is available, what an employee can handle, and how stock and staffing affect the plan.
- Milestones should tolerate the player taking longer. A small café and a short service remain valid choices.
- Family scenes and shared meals can express memories without adding a separate management subsystem for each detail.

## Engineering workflow

- Inspect the existing architecture, package manager, lockfiles, build scripts, tests, and deployment configuration before choosing tools. This conversation selected no technology stack.
- Use existing project conventions where they fit. Keep gameplay rules testable separately from presentation where practical, and keep balance values easy to change.
- Define stable identities and save semantics for entities, orders, inventory, recipes, production jobs, employees, and story milestones. Follow the repository's existing persistence approach if suitable.
- Implement small, end-to-end increments that can demonstrate player behavior. Avoid building a large framework before a café service works.
- Use meaningful tests for timing, transactions, persistence, and delegation. Do not claim behavior is verified solely because a build succeeds or a function was mirrored by a test.
- Use manual playthroughs for pacing and clarity; identify untested balance assumptions as such.
- Keep changes scoped, preserve unrelated edits, and report the commands actually run and their results. Do not invent build commands, successful tests, performance measurements, or finished features.
- Treat publishing, account setup, and external-service integrations as separate work when they are requested; the initial prototype does not depend on them.

## Definition of a successful first playable

The player can grow an ingredient, record and repeat a recipe, sell it to an understandable customer, afford a helper, leave during a service, and enjoy a social scene. A save made during that sequence resumes coherently. See docs/lotus-lake/design-brief.md section 12 for the complete acceptance list.

When handing work off, update the relevant design/engineering notes with what changed, why, what was validated, and what remains open. Keep confirmed intent, proposed choices, and observed results distinguishable.

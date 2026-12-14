# Engineering kickoff notes

## Status and objective

These notes prepare the next local session. They are not a stack selection, completed implementation plan, or claim that the repository has been inspected.

The target is a small playable experience demonstrating:

**grow → prepare → sell → hire → leave the shop → spend time with someone.**

Read agent.md and conversation-handoff.md first. Preserve existing repository work and use the design brief's proposed slice as the starting point.

## 1. Inspect the actual repository

Establish:

- Applicable root and nested instructions, current branch, existing changes, and repository layout.
- Existing package manager, lockfiles, source structure, build scripts, tests, assets, and development server.
- Any rendering, simulation, UI, data, or persistence work already present.
- Existing project-specific plans, decisions, or specs that refine this handoff.

Use the actual scripts and conventions. If the repository is empty, document a small technical approach suitable for the first playable before adding broad infrastructure. The conversation selected no engine or framework.

## 2. Make the foundational rules explicit

### World and interaction

Choose a camera and movement approach consistent with the warm 2D target. Define how the player interacts with a station, crop, NPC, and order ticket. The prototype can use coherent temporary art. Choose a simple approach that makes the important activities readable.

### Clock and pause

Define a single source of simulation time and the reasons it pauses. Dialogue, planning, recipe configuration, explicit pause, and an inactive browser must have consistent consequences. Decide how night wind-down, unfinished jobs, and the transition to the next morning behave.

When an inactive browser resumes, discard unintended elapsed real time rather than accidentally processing a backlog. Confirm how this interacts with saving and loading.

### Orders, jobs, and transactions

Document the states for a customer order and a production job. Specify when ingredients are reserved or consumed, when output becomes available, when payment occurs, and how cancellation or interrupted activity resolves.

Avoid duplicate consumption, output, or income when an action repeats or a save is loaded. The assistant should use the same underlying sale and stock rules as the player.

### Employee behavior

Implement the proposed general assistant's actual abilities: take an order, use prepared stock, make trained simple drinks, hand over the ticket, and record payment. The worker should continue when the player walks elsewhere in the active world and stop with the same pause rules.

### Save semantics

Record the state required to resume coherently: clock and day, player location, money, inventory, crops, recipes, jobs, employees and shifts, customer orders, relationship state, and chapter milestones. Decide how the save version is identified and how incomplete or old saves are handled using the repository's conventions.

### Content and balance

Keep recipes, crops, prices, production durations, order patterns, wages, and milestones easy to change. Use stable identifiers so content and saves do not depend on display names. Keep prototype values visibly provisional.

## 3. Suggested implementation increments

This is a proposed sequencing aid; adapt it to the code already present.

| Increment | Demonstrable result |
|---|---|
| A. Walkable world and clock | Move between café and garden, interact, pause consistently, and resume a saved scene |
| B. One real service | Prepare an existing item, accept a ticket, consume stock once, hand it over, and receive payment once |
| C. Farm and recorded craft | Plant/harvest scallions, learn a bun variation, save the method, and repeat a batch |
| D. Independent employee | Train the assistant and observe an actual transaction while the player is elsewhere |
| E. Household and social thread | Add a household order variation, Grandma's handover, the lotus-seed conversation, and the shared-meal milestone |
| F. Complete the small slice | Connect wages, supplies, one upgrade, progression, saving, and a playable introductory arc |

Each increment should work end to end before adding a large quantity of content. Do not use a decorative employee animation or invented summary profit as evidence of independent service.

## 4. Meaningful verification

Target tests at the remaining risks in the implementation. Likely important cases include:

- Pause freezes every relevant subsystem and resumed inactivity does not create an unwanted time jump.
- A sale consumes the intended stock and records its payment exactly once.
- A production job creates its output exactly once, including across save/resume.
- Reservations prevent an already-promised portion from being sold twice.
- The assistant can complete a real order while the player is elsewhere.
- A save during production or service restores a coherent state.
- A household order and its change lead to understandable stock decisions.
- The chapter's required activities remain reachable after a slower or less profitable day.

Use manual playthroughs to assess pacing, clarity, and whether players trust their helper enough to leave. Passing automated tests does not establish that the economy is pleasant or balanced.

Avoid broadening testing without a concrete risk or required project gate. For documentation-only imports, inspect file integrity and references rather than running unrelated application tests.

## 5. Evidence and handoff

For each meaningful increment, record:

- The player behavior now supported.
- Important choices and assumptions.
- Files or systems changed.
- Commands actually run and their results.
- Any manual observations and remaining limitations.

The prototype earns further systems when the grow–prepare–sell–delegate–socialize loop works. Youtiao, rice noodles, richer seasonal farming, tea processing, roasting, and longer relationships are then natural expansion candidates.

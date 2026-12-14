# Return to Lotus Lake

A single-player browser game about taking over Grandma’s breakfast courtyard in a fictional Chinese lakeside town. Sell the morning’s food, teach a neighbor to cover the counter and find time to share fresh lotus seeds with Grandma.

![The first household basket at the breakfast counter](docs/lotus-lake/screens/ticket.webp)

## Play locally

Use Node and pnpm. Development was checked with Node 26.7.0 and pnpm 10.11.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL Vite prints in a desktop browser. The game runs locally and stores progress in the current browser profile and origin. No account, external service or API key is needed.

- **Walk** with WASD or arrows. Press E at a prompt, or click the counter, cart, bench or garden to walk there. Click paving to walk freely.
- **Start** by taking the apron, opening the breakfast counter and steaming four tuanzi. Wait for the batch, return to the counter and choose **Plan service**. Leave the usual prices and open for one hour. Accept, pack, brew and hand over the order. Waiting follows the same clock as walking.
- **Experiment** by planting and watering the empty garden bed. Rest at Home, harvest and try a scallion bun. Click the guides, drag or press Enter. Next time, use Repeat. The cart stocks flour, seeds and breakfast supplies.
- **Delegate** after two services with a sale in each. Meet the assistant at the counter, teach drinks, prepare stock, reserve a shift on the chalkboard and visit the lakeside bench. Conversations pause the entire world. Leave the conversation to let the assistant work. Inspect the Ledger for the receipt.
- **Come home** for supper after a paid order away and a visit with Grandma. You can take days off and continue playing after the meal. The extra shelf is optional.

Use Escape to back out or pause. The pause button is always available during play, including dialogue. Change sound, reduced motion and the length of the day there. A full day lasts 24 or 48 active minutes. Pauses and inactive tabs cost no time. At 22:00 the day waits for you to go home.

### Saving

The game checkpoints after actions, during play and when hidden. Choose **Pause → Save now** before closing for an explicit confirmation. Use **Export save** for a portable copy, especially before changing browser, port or site. A second tab with stale data pauses. If a file is unreadable, download it first, then choose a backup, import a good copy or explicitly start fresh. A storage failure offers unsaved play and export.

## Verify

| Command | Coverage |
|---|---|
| `pnpm test` | Deterministic simulation, state validation, IndexedDB transactions, sound, timing, ordinary and delayed chapter routes |
| `pnpm build` | Strict TypeScript and Vite production output in `dist/` |
| `pnpm e2e` | Playwright against the local Vite development server |
| `pnpm verify:dist` | Build and run Playwright against a local preview of the production files |

Browser tests use installed Google Chrome and start their own server on 127.0.0.1 port 5173. Leave that port free. The production build separates the renderer from the interface. Vite still warns about the Phaser chunk. The recommended target is WebGL, with a Canvas fallback. Publication is a separate decision.

## Design and code

The [handoff](docs/lotus-lake/conversation-handoff.md) records user decisions. The [brief](docs/lotus-lake/design-brief.md) supplies working defaults and acceptance criteria. The [chapter](docs/lotus-lake/first-chapter.md) and [implementation plan](docs/superpowers/plans/2026-12-13-first-playable.md) turn them into playable proposals. Read the [playtest record](docs/lotus-lake/playtest.md) for actual results, and [illustration notes](docs/lotus-lake/art-direction.md) for the original prototype assets and prompts.

Phaser 4 draws a Tiled neighborhood. React and Tailwind render the prompts, dialogue and planning views. A Zustand session bridges them to the TypeScript rules in `src/sim/`. The fixed-step clock lives in `src/runtime.ts`, working prices and timings in `src/content.ts` and the validated Dexie save book in `src/save.ts`. See the [engineering notes](docs/lotus-lake/implementation.md) for timing, persistence and extension points.

The [family table](docs/lotus-lake/family-table.md) records the confirmed tuanzi, flat beef noodles and hotpot details, including grass carp. Names, the tuanzi shape and its precise meat remain open. The illustrations, dialogue, menu tuning and chapter timing are prototype decisions. There is no combat, aquarium or raw-produce shipping economy.

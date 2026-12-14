# Return to Lotus Lake

A single-player browser game about taking over Grandma’s breakfast courtyard in a fictional Chinese lakeside town. Grow scallions, sell the morning’s food and teach a neighbor to take the next shift. A bowl of fresh lotus seeds is waiting by the lake. After supper, follow the canal into four seasons of town life.

![An assistant earns 15 coins for a household breakfast while the proprietor is by the lake with Grandma](docs/lotus-lake/screens/payment.webp)

## Play locally

Use Node and pnpm. Development was checked with Node 26.7.0 and pnpm 10.11.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL Vite prints in a desktop browser. The game runs locally and stores progress in the current browser profile and origin. No account, external service or API key is needed.

- **Walk** with WASD or arrows. Press E at a prompt, or click the counter, cart, bench or garden to walk there. Click paving to walk freely. Press **G** for a map of the places and people nearby. Choose a destination to walk there on the game clock.
- **Start** by taking the apron, opening the breakfast counter and steaming four tuanzi. Wait for the batch, return to the counter and choose **Plan service**. Leave the usual prices and open for one hour. Accept, pack, brew and hand over the order. Waiting follows the same clock as walking.
- **Experiment** by planting and watering the empty garden bed. Rest at Home, harvest and try a scallion bun. Click the guides, drag or press Enter. Next time, use Repeat or fold by hand. Check **Ledger → Recipe book** anywhere. The cart stocks flour, seeds and breakfast supplies.
- **Delegate** after two services with a sale in each. Meet the assistant at the counter, teach drinks, prepare stock, reserve a shift on the chalkboard and visit the lakeside bench. Conversations pause the entire world. Leave the conversation to let the assistant work. Inspect the Ledger for the receipt.
- **Come home** for supper after a paid order away and a visit with Grandma. You can take days off and continue playing after the meal. The extra shelf is optional.

Use Escape to back out or pause. The pause button is always available during play, including dialogue. Change sound, reduced motion and the length of the day there. A full day lasts 24 or 48 active minutes. Pauses and inactive tabs cost no time. At 22:00 the day waits for you to go home.

### Across the canal

Choose **Home → Follow the canal** after supper to start the calendar on the same save. You can also keep playing in late summer. Once you’ve made the trip, **M** crosses between neighborhoods in three game minutes. The last crossing leaves at 21:57.

- The allotment, lotus bank and seasonal shore paths feed the courtyard kitchen. Learn youtiao and flat beef noodles, process tea or roast coffee. Make pear preserves in the workshop, then bake tarts or offer sealed jars to afternoon ferry passengers. Pick one specialty alongside tuanzi, one bun, one tea and one coffee.
- At the bookbindery, meet a cook who can learn a batch. Assign work from the ledger while you’re out. Buy up to ten units of a staple at the cart. Help the supplier draw his route to arrange optional morning deliveries. Check the bill or cancel at Home.
- Look for Grandma on the bridge before 09:00. Visit the bookbinder and the boatwright over several days. Friendship, dating, marriage and raising a child are choices. Each new stage needs your say.
- Season days 7 and 8 bring afternoon customers and a shared meal at the bridge. Join either day. The neighbors gather again next year.

![Grandma on the bridge across the canal](docs/lotus-lake/screens/canal.webp)

### Preview the later chapter

To see the canal quickly, use a fresh browser profile. From the opening screen, choose **Pause → Import save** and open the included [day-eight supper save](test/fixtures/v1-meal.json). Restoring a file replaces the current game, so export any progress you want to keep first. Choose **Restore this save → Continue → Linger over supper → Rest until morning**. From **Home**, choose **Follow the canal**. The map opens with **G**. Find Grandma at the stone bridge or pick pears at the allotment.

### Reopen the compiled preview

If you played at `http://127.0.0.1:4173/`, use that exact address and the same browser profile to return to the local save. To restart the preview when it’s stopped, run these commands in the repository. The second command uses Python 3 to serve only the compiled files on this computer.

```sh
pnpm build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

### Saving

The game checkpoints after actions, during play and when hidden. Choose **Pause → Save now** before closing for an explicit confirmation. Use **Export save** for a portable copy, especially before changing browser, port or site. A second tab with stale data pauses. If a file is unreadable, download it first, then choose a backup, import a good copy or explicitly start fresh. A storage failure offers unsaved play and export.

## Verify

| Command | Coverage |
|---|---|
| `pnpm test` | Deterministic simulation, state validation, IndexedDB transactions, sound, timing, ordinary and delayed chapter routes |
| `pnpm build` | Strict TypeScript and Vite production output in `dist/` |
| `pnpm e2e` | Playwright against the local Vite development server |
| `pnpm verify:dist` | Build and run Playwright against a local preview of the production files |

The default browser tests use installed Google Chrome and start their own server on 127.0.0.1 port 5173. Leave that port free. The production build separates the renderer from the interface. Vite still warns about the Phaser chunk. The recommended target is WebGL, with a Canvas fallback. `pnpm build` includes the project license and dependency notices in `dist/LICENSE.txt` and `dist/notices.md`. Publication is a separate decision.

Optional [Playwright browsers](https://playwright.dev/docs/browsers) can run the same scenarios against the production build. Run one suite at a time.

```sh
pnpm exec playwright install webkit firefox
pnpm build
pnpm exec playwright test --config playwright.engines.config.ts
```

## Design and code

The [handoff](docs/lotus-lake/conversation-handoff.md) records user decisions. The [technical approach and end-to-end plan](docs/lotus-lake/implementation.md) covers both chapters. The [brief](docs/lotus-lake/design-brief.md) supplies working defaults and acceptance criteria. Read the [opening chapter](docs/lotus-lake/first-chapter.md), [first playable checklist](docs/superpowers/plans/2026-12-13-first-playable.md) and [canal chapter](docs/lotus-lake/the-long-way-home.md) for the detailed design. The [playtest record](docs/lotus-lake/playtest.md) reports actual results. The [illustration notes](docs/lotus-lake/art-direction.md) include the original prototype assets and prompts.

Phaser 4 draws a Tiled neighborhood. React and Tailwind render the prompts, dialogue and planning views. A Zustand session bridges them to the TypeScript rules in `src/sim/`. The fixed-step clock lives in `src/runtime.ts`, working prices and timings in `src/content.ts` and the validated Dexie save book in `src/save.ts`.

The [family table](docs/lotus-lake/family-table.md) records the confirmed tuanzi, flat beef noodles and hotpot details, including grass carp. Names, the tuanzi shape and its precise meat remain open. The illustrations, dialogue, menu tuning and chapter timing are prototype decisions. There is no combat, aquarium or raw-produce shipping economy.

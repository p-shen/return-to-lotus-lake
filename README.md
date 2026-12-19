# Return to Lotus Lake

A single-player browser game about taking over Grandma’s breakfast courtyard in a fictional Chinese lakeside town. Grow scallions, sell the morning’s food and teach a neighbor to take the next shift. A bowl of fresh lotus seeds is waiting by the lake. After supper, follow the canal into four seasons of town life.

![The grandson and Grandma in First Shift aprons behind the green-roofed café](docs/lotus-lake/screens/porcelain-courtyard.webp)

## Play locally

Use Node and pnpm. Development was checked with Node 26.7.0 and pnpm 10.11.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL Vite prints in a desktop browser. The game runs locally and stores progress in the current browser profile and origin. No account, external service or API key is needed.

- **Walk** with WASD or arrows. Press E at a prompt, or click the counter, cart, bench or garden to walk there. Click grass or paving to walk freely. Press **G** for a map of the places and people nearby. Choose a destination to walk there on the game clock.
- **Character (C)** shows your next goal, a button to take you there and a checklist from taking the apron to exploring town. You can turn off the walking hint here. **Inventory (I)** shows what’s ready, reserved or cooking and how many portions your ingredients can make. Open either while walking to pause the clock.
- **Start** by taking the apron, opening the breakfast counter and steaming four tuanzi. Wait for the batch, return to the counter and choose **Serve breakfast** for an hour at regular prices. Wait for a ticket, then accept, pack, brew and hand over the order. Choose **Plan service** to change prices, hours, portions or staffing.
- **Experiment** by planting and watering the empty garden bed. Rest at Home, harvest and try a scallion bun. Click the guides, drag or press Enter. Next time, use Repeat or fold by hand. Check **Ledger → Recipe book** anywhere. The cart stocks flour, seeds and breakfast supplies.
- **Delegate** after two services with a sale in each. Meet the assistant at the counter, teach drinks, prepare stock, reserve a shift on the chalkboard and visit the lakeside bench. Conversations pause the entire world. Leave the conversation to let the assistant work. Inspect the Ledger for the receipt.
- **Come home** for supper after a paid order away and a visit with Grandma. You can take days off and continue playing after the meal. The extra shelf is optional.

Use Escape to back out or pause. The pause button is always available during play, including dialogue. Change sound, reduced motion and the length of the day there. A full day lasts 24 or 48 active minutes. Pauses and inactive tabs cost no time. At 22:00 the day waits for you to go home.

### Wardrobe and art direction

The player wears **First Shift** at the breakfast courtyard and **Linen & Tea** in town. Grandma and the assistant wear their aprons at the counter. Leaving a paid shift in the assistant’s hands changes the player’s outfit independently.

[Compare modern wardrobes](http://127.0.0.1:4173/?view=characters) for Grandma, the returning grandson and the assistant. The three finalists open first. Switch between the portrait and town cameras, choose **Inspect in 3D** and drag to rotate. The heart bookmarks a favorite. **Wear everywhere** overrides the two outfits on this browser. Choose **Use automatic outfits** to restore the work and town defaults. **Try in town** and **Play story** preview one look for that URL. Clothing is independent of saved progress. [View all ten](http://127.0.0.1:4173/?view=characters&all) or [read the ballots](docs/lotus-lake/character-studies.md).

[Open the art viewer](http://127.0.0.1:4173/?view=3d&flavors) to compare ten designs. [Lotus Porcelain](docs/lotus-lake/asset-studies.md) opens first, with green tiles and Lantern Court’s simple roofline. Pick a thumbnail and **Walk the square**. Press **F** to reopen the gallery or **[** and **]** to change designs as you walk.

**[Explore town](http://127.0.0.1:4173/?view=game&town)** uses the separate town preview save. **[Play story](http://127.0.0.1:4173/?view=game)** opens the main game and its existing save in 3D. Both links in the viewer carry over your selected art direction. Scroll to zoom. The story at `/` and the town at `/?town` default to 3D. Without WebGL 2 they use matching rendered backgrounds and sprites. Add `view=flat` to try that view directly.

### Compare the elevated 3D camera

[Try the 3D square](http://127.0.0.1:4173/?view=3d) or append `?view=3d` to your Vite address. Walk with WASD, arrows or a tap, press **C** to tilt, **R** to turn and **E** to talk. Scroll to zoom. This [WebGL 2 camera trial](docs/lotus-lake/town-walk.md#3d-camera-trial) runs separately from your save. Use **2D town** to try the fallback with the same cast.

[Compare four levels of 3D art detail](http://127.0.0.1:4173/?view=3d&models) with the **Art detail** button. Choose a column for both trees and buildings or select each separately, then choose **Walk the square**. Press **L** to cycle through the four styles as you walk. The square starts with **Layered trees** and **Ornate buildings** at 49°. Choose **Default** to return to that combination.

[Compare six pixel resolutions](http://127.0.0.1:4173/?view=3d&res=1080&compare) at the same camera angle. The monitor button opens the comparison wherever you stand. While walking, **1–6** switch between 360p, 540p, 720p, 1080p, 1440p and 2160p. **0** restores Auto. The actual render dimensions and current FPS appear beside the camera controls.

### Walk through Lotus Lake

[Start in Camphor Square](http://127.0.0.1:4173/?town) or add `?town` to the address printed by Vite. This preview has a separate save. In your main game choose **Home → Walk into town** after family supper. If you already opened the canal, press **V** or choose **Explore town**.

![Camphor Square with the chess player, snack cart and timber workshop](docs/lotus-lake/screens/living-square.png)

Start with **G** to open the [town map](docs/lotus-lake/town-walk.md). Point to a pin to check the route, hours and company. Choose it to walk there on the game clock. WASD or the arrow keys take over at any time. **V** switches to the close view at familiar destinations.

- Click a passing neighbor or press **F** nearby to talk. Try the chess player under the old camphor, then visit the snack cart.
- Walk east to **Blue Shutter Joinery** or **Two Stools Noodles**. Press **R** at the door or choose **Step inside** on the visit screen. Click furniture to examine it. Press **E** to talk or look around, then **R** to return outside.
- At the **Drying yard**, mend a sheet with the tailor. Look for the patch at the **Open-air cinema** after 18:00. Visit the **Brew house** to open a shortcut through the orchard.
- Fish or feed ducks on **Willow promenade**. Take a ferry or cross on foot. Join a family at **Two Stools Noodles** for breakfast and come back for supper to see who saved you a seat.
- Press **C** and open **New around town** to check neighborhood changes and find clues to three quiet places off the main streets.

### Across the canal

Choose **Home → Follow the canal** after supper to start the calendar on the same save. You can also keep playing in late summer. Once you’ve made the trip, **M** connects the courtyard and Canal lane. Press **B** from either to visit Market lane. From the market, **B** leads to the canal and **M** takes you home. Each crossing takes three game minutes. The last crossing leaves at 21:57.

- The allotment, lotus bank and seasonal shore paths feed the courtyard kitchen. Learn youtiao and flat beef noodles, process tea or roast coffee. Make pear preserves in the workshop, then bake tarts or offer sealed jars to afternoon ferry passengers. Pick one specialty alongside tuanzi, one bun, one tea and one coffee.
- At the bookbindery, meet a cook who can learn a batch. Assign work from the ledger while you’re out. Buy up to ten units of a staple at the cart. Help the supplier draw his route to arrange optional morning deliveries. Check the bill or cancel at Home.
- Look for Grandma on the bridge before 09:00. Visit the bookbinder and the boatwright over several days. Friendship, dating, marriage and raising a child are choices. Each new stage needs your say.
- Season days 7 and 8 bring afternoon customers and a shared meal at the bridge. Join either day. The neighbors gather again next year.

![Grandma on the bridge across the canal](docs/lotus-lake/screens/canal.webp)

### Meet the market neighbors

[Start on Market lane](http://127.0.0.1:4173/?market) or append `?market` to the Vite URL. The preview has its own save. Click a person or press **G** to pick a shop. Share lunch at Two Stools before 14:00 to meet a cook, hang lanterns at the joinery, or taste coffee at Copper Drum and find out what Bo brings downriver. **C** shows today’s mooring.

The counter’s **Improvements** page gives directions and prices. Meet the maker and choose whether to fit something together or leave a key overnight. [Market lane](docs/lotus-lake/market-lane.md) covers the visits, early shelf, hours and save behavior.

### Play the three town stories

[Start the story preview](http://127.0.0.1:4173/?stories) on the compiled server, or append `?stories` to the Vite URL. This uses a separate save. You start on Summer 4 with the three introductions complete and rice noodles on the shelf. Choose **Walk to Breakfast counter → First where?** to meet the youngest. Press **T** between scenes for directions. **Pause → Restart story preview** lets you try another ending after confirmation.

On your regular save, press **T** after following the canal. You can also open Town stories from Character or the map. Spend time with the household regular, assistant and bookbinder on three separate days each. A star on the map marks a scene you can start now. [The story guide](docs/lotus-lake/playing-the-stories.md) covers times, unlocks and the shared finale.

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

## Review town stories

[Stories from the canal · Draft 02](docs/lotus-lake/town-stories-02.html) is the writing draft behind the three playable stories. It remains open for comments on the plots, endings, rewards and shared finale. No game progress is required. Open the HTML directly to annotate it and copy or download notes, or run `node scripts/story-review.mjs` and go to [the local review](http://127.0.0.1:4182/). The [standalone download](http://127.0.0.1:4182/town-stories.html) bundles the artwork.

Comments and choices are local to the current browser and address. On the local review, **Save for chat** also writes a new Markdown snapshot in `.lotus-review/` in this workspace. Tell Codex to read the latest one. Nothing is sent to a remote service. Keep the same address when resuming. The [original draft](docs/lotus-lake/town-stories.html) is preserved at [Draft 01](http://127.0.0.1:4182/draft-01) with its own browser notes.

Draft 02 gives players a part in each discovery. They cue a silent comedy, reconstruct a school journey and try to eat an interrupted breakfast. A kept appointment ties the stories back to Grandma’s retirement. Try each ending or compare both, then vote separately. Previewing a scene leaves the vote unchanged. Chrome checks covered all six branches, inline notes, separate draft storage, Markdown export, local snapshots and the standalone HTML.

## Design and code

The [handoff](docs/lotus-lake/conversation-handoff.md) records user decisions. The [technical approach and end-to-end plan](docs/lotus-lake/implementation.md) covers both chapters. The [brief](docs/lotus-lake/design-brief.md) supplies working defaults and acceptance criteria. Read the [opening chapter](docs/lotus-lake/first-chapter.md), [first playable checklist](docs/superpowers/plans/2026-12-13-first-playable.md) and [canal chapter](docs/lotus-lake/the-long-way-home.md) for the detailed design. The [playtest record](docs/lotus-lake/playtest.md) reports actual results. The [illustration notes](docs/lotus-lake/art-direction.md) include the original prototype assets and prompts.

Phaser 4 draws a Tiled neighborhood. React and Tailwind render the prompts, dialogue and planning views. A Zustand session bridges them to the TypeScript rules in `src/sim/`. The fixed-step clock lives in `src/runtime.ts`, working prices and timings in `src/content.ts` and the validated Dexie save book in `src/save.ts`.

The [family table](docs/lotus-lake/family-table.md) records the confirmed tuanzi, flat beef noodles and hotpot details, including grass carp. Names, the tuanzi shape and its precise meat remain open. The illustrations, dialogue, menu tuning and chapter timing are prototype decisions. There is no combat, aquarium or raw-produce shipping economy.

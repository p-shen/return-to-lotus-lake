# A morning on Market lane

December 16, 2026 · [Try the market](http://127.0.0.1:4173/?market) · [Canal chapter](the-long-way-home.md)

**Player direction.** Give people a reason to go into town and spend time with neighbors. Let local relationships lead to better equipment, ingredients and staff. Keep errands to a minimum. Every first conversation here can be finished on the spot, even with empty pockets and an empty shelf.

**Prototype choices.** The names, businesses, hours, prices, one-key limit and fictional celebrations are open to playtesting. This first street has a joiner, a noodle restaurant, a coffee roaster and a traveling merchant. The cook is the existing employee. The [family dishes](family-table.md) inform the food. The shop histories are fictional.

![Three shopkeepers on the street and Bo beside the water](screens/market-lane.webp)

## Where to go

On a regular save, follow the canal after supper. Press **B** to visit the shops, **G** to open the local map and **C** for direct walks to the four neighbors. Walking and three-minute crossings advance the game clock. Reading pauses it. From the market, **M** takes you to the courtyard and **B** to Canal lane.

The [market preview](http://127.0.0.1:4173/?market) starts on Summer 4 with 71 coins, Bo at the steps and a trained counter assistant. Use **Pause → Restart market preview** for a fresh visit in that slot.

| Neighbor | Try together | What changes |
| --- | --- | --- |
| Uncle He at Blue Shutter Joinery | Hang seasonal or river blue lanterns for 10 minutes. | The color follows you across all three maps. Ask him about the shelf, pantry, awning, irrigation or glasshouse. |
| Lan at Two Stools Noodles | Share a 15-minute staff meal and show her how you like tuanzi. | The morning cook offers to work with you and knows the preparation you showed Lan. Reply before 14:00 between services. Lan also fits a second oven. |
| Qiao at Copper Drum | Spend 10 minutes tasting tea or coffee. | Bo sets aside that drink in place of the noodle kit. Ask Qiao about roasting equipment and espresso. |
| Bo on the water | Choose a greeting. Listen for his answer when you meet again. | He remembers the sound even if you never buy anything. He also offers one purchase per day, a seasonal ingredient or a staple. |

![Lan offers a staff meal](screens/market-meal.webp)

Bo ties up at the boat landing on odd season days and the market steps on even ones. He leaves at 17:00. The harvest changes from lotus seeds in summer to preserves in autumn, roots in winter and beans in spring. A choice of drink changes what he carries. The regular supplier still sells every staple.

## A working café

A visit during service needs an assistant for its full length and no player ticket. Normal orders, stock, wages and jobs continue through that time. A host can share an activity once a day. One visit is enough to talk about fittings on any later day. There is no gift quota, ingredient delivery or friendship threshold.

**Improvements** at the counter lists prices, directions and installed items. A maker quotes the cost and remaining cash before work begins. Between services, fit an item together in 15 minutes or leave the key for one job overnight. Pay once in either case. Morning installation follows the previous night's crop growth. Before the canal opens the supplier can help fit the extra shelf in ten minutes. Existing fittings and employees carry over.

## Engineering and playtest

[Market rules](../../src/sim/marketLane.ts) use the existing service clock, cart, stock and ledger. Version 2 towns without market history start with empty visits. The preview applies an ordinary crossing to the story sample and saves in `lotus.market-preview.1`. The regular game and story preview keep their own slots. Sound and input preferences are shared.

For the next playtest, try visiting without a purchase in mind. Watch whether the player notices Bo's reply, understands how the cook heard about the job and chooses a fitting time around breakfast. Repeated visits currently vary with the previous choice. Longer friendships and further venues are open design questions.

### Verification on December 16

- `pnpm build` completed with the existing Phaser size warning. `pnpm test` passed 190 checks in 39 files. Strict unused-symbol checks, Prettier and `git diff --check` passed.
- `pnpm exec playwright test --config playwright.dist.config.ts` ran against selected production specs. The first group passed all 11 checks across market, improvements, map, notebook, cook and story routes. The final group reran the market and improvements alongside canal and seasons, passing all six, including the merchant's departure and dusk lighting.
- Firefox and WebKit played the live preview on port 4173 in isolated profiles. Both saved and reloaded overnight work, found the installation in the morning, restarted the preview and reached the independent story and regular saves. All 36 files on the server matched the production build.

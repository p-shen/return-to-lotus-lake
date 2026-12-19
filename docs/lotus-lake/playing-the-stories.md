# Playing the stories from the canal

December 16, 2026 · [Design draft](town-stories-02.html) · [Canal chapter](the-long-way-home.md) · [Play locally](../../README.md#play-locally)

All three stories start after the first supper and the walk down the canal. Friendship is enough. The stories can overlap, and the calendar can roll into another season while you’re playing. The story situations, outings and local customs are fictional. The [family food notes](family-table.md) guide the preparation of the dishes.

## Start here

**Regular game.** Open Town stories with **T** while walking, through **C** for Character or through **G** for the map. Each row tracks an introduction and then the next visit. Choose the destination to walk there. A trip across the canal takes three extra game minutes. On the map, ✦ marks a story you can play now.

**Story preview.** Add `?stories` to the game URL or open [the local preview](http://127.0.0.1:4173/?stories) while serving the compiled game. The three prerequisite projects are complete. You have a trained assistant, 71 coins, three portions of rice noodles and a spare noodle kit. Your shop is closed. Each story choice belongs to this playthrough. **Pause → Restart story preview** lets you confirm a fresh start in that slot. Remove the query to return to the ordinary game.

In both modes, choosing an encounter spends the listed minutes on the regular game clock. Reading, picking a response and looking at an illustration pause the clock. A shift must cover the entire outing if the café is open. Use Escape to pause within a scene. Pausing allows saving and exporting mid-conversation. Continue the scene to return to the street.

## The First Bowl

Meet the household regular at the boat landing after 17:00 on three days. The mended basket turns up at the breakfast counter one morning **before opening**. Its handle or its lining reflects your earlier choice.

![A green-roofed boat carries an old painted name past the family breakfast](screens/story-breakfast.webp)

Visit the cook at the bookbindery between batches before 14:00. Lift the lid three times. Ask the regular what she likes at the landing after 17:00. On a later morning, share one free portion of rice noodles at the counter. A kit makes three portions in twelve minutes. Learn the method under Town breakfasts or assign a known batch to the trained cook. If the first batch has expired, a new kit costs nine coins at the supplier.

Choose how to help when the spoon drops. Later, **First bowl mornings** lets you share another prepared dish with a neighbor. One ending inspires a collection of spares. The other brings a guest with food from home. Only the offered portion leaves your shelf. Existing reservations remain intact. Gifts generate no sale.

## Ferry to a Field

Finish the bookbinder’s three visits for The book of crossings. Check the map for his current location. The new story starts in the bookbindery on a later morning, before noon.

![A cart, a biscuit tin and six little brass shoes](screens/story-cart.webp)

Take the tracing to the boatwright at the landing in the morning. Collect rubbings at the lotus bank and allotment in either order. Drag sideways across the paper, or use the buttons. Return to the landing before noon. Compare the marks and take them to the supplier in the courtyard. Count the shoes one by one or in groups. Leave the bookbinder a night before finishing his copy back at the bindery.

**Upper Landing** opens a fifteen-minute outing from the bank to the allotment, with a different stop each season. Your last decision also opens an evening window walk at the bridge or a paper ferry at the landing. The ferry remembers four different passengers across visits.

## One Laugh Too Soon

Find the assistant at the bookbindery from 17:00 on three days for The night show. Return there another evening to see the film. The next three evenings alternate between the landing, the bindery and the landing. You can let days pass. Use **Wait for 17:00** in Town stories when closed with no pickup due today.

![The duck emerges from the steamer on the outdoor cinema screen](screens/story-duck.webp)

Cue the sound or let the film run. There is no timing penalty. Choose where the answering call comes from at the premiere. **Night shows** then offer a twenty-minute outing with a guest. Try the different calls or the basket surprise. On-screen cues accompany the synthesized sounds.

## The walk to your gate

Finish any two stories and join a gathering at the stone bridge on day 7 or 8 of a season. The scene uses the same 35 minutes and hotpot choice as the meal. If you’ve already eaten there this season, the invitation can wait for the next gathering. Finishing a third story adds its detail at a later table.

Choose **Home** in the courtyard before 09:00 the next morning. Send word to move the appointment if needed. A late arrival can try another morning. Stay closed or employ the assistant for the whole walk. The short way takes ten minutes, the lake route thirty. Check the return time and any pickup before choosing. The walking club can meet again on other mornings.

## Save and implementation notes

The regular slot remains `lotus.v1`. The preview uses `lotus.town-preview.1` on the same origin. They share sound and control preferences. The existing save envelope remains version 2. Earlier towns receive empty story progress during decoding. The preview is a snapshot of a route played through the simulation from the existing supper fixture. A test reproduces it and compares the entire world.

The story rules and save checks live in `src/sim/tales.ts`. The illustrated scenes in `src/tales/` use the existing React interface over the Phaser town. Visit lengths, companion lists, the morning appointment and the preview starting point are playtest defaults. The new walks are illustrated outings between existing locations. Each uses the shared clock. No additional district or relationship currency is required.

Run `pnpm exec vitest run test/tales.test.ts` for simulation routes and `pnpm verify:dist e2e/tales.spec.ts` for both Chrome playthroughs. The latter uses a clean browser profile for each set of choices.


### Playtest record · December 16, 2026

`pnpm build` succeeded and `pnpm test` passed 183 tests. In `pnpm verify:dist`, 58 of 59 checks passed, including both routes through all three stories and Grandma’s walk. The new shortcut made the courtyard map scroll by 24 pixels at 960 × 600. After moving it beside the title and rebuilding, both checks in `e2e/guide.spec.ts` passed. Firefox and WebKit also passed live checks for preview startup, map markers, the Character link, resuming a scene, restarting the preview and keeping the regular save separate.

The preview skips the introductions so players can try the choices immediately. A fresh-save playtest should still check whether players find those introductions on their own and whether the waits between evening visits feel right alongside a working café.

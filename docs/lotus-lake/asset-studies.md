# Ten looks for Lotus Lake

[Compare the designs](http://127.0.0.1:4173/?view=3d&flavors) · [Explore the town preview](http://127.0.0.1:4173/?view=game&town) · [Play the story](http://127.0.0.1:4173/?view=game)

![Lotus Porcelain with green tiled roofs and a coral market awning](../../public/studies/lotus.webp)

## Current direction

The player chose **Lotus Porcelain** and requested simpler roofs like Lantern Court with the green tile retained. The revision uses Lantern Court’s pitch and corner rise without the sculpted flowers. The 3D viewer and game now default to this treatment, with the approved 49° camera, Layered trees and Ornate buildings. Explicit design links still select any of the ten studies.

## Original review

Indigo Lane was the reviewers’ pick. The scores below cover the original designs, including the earlier Lotus Porcelain roof.

Three independent agents ranked the same numbered renders of the square, with the name and other judges’ preferences withheld. Each ranked all ten. First place earned ten points, last place one. Ties appear in order of the clarity vote. These are design judgments, with no player testing of the ten alternatives yet.

| Study | Art rank | Clarity rank | Story rank | Points / 30 | What stood out |
| --- | ---: | ---: | ---: | ---: | --- |
| [Indigo Lane](../../public/studies/indigo.webp) | 2 | 1 | 3 | 27 | Cloth and paving help separate shop, path and lake. |
| [Original Lotus Porcelain](screens/lotus-original.webp) | 1 | 2 | 5 | 25 | The flower ridge echoed the lake and plaza. |
| [Crane & Ink](../../public/studies/crane.webp) | 4 | 3 | 1 | 25 | Quiet roofs draw attention to people. The dark doors are harder to spot. |
| [Tea Terraces](../../public/studies/tea.webp) | 6 | 5 | 4 | 18 | The upper windows suggest working kitchens. The green stall merges into the planting. |
| [Wisteria Walk](../../public/studies/wisteria.webp) | 5 | 4 | 8 | 16 | A memorable floral courtyard loses some distinction when repeated. |
| [Lantern Court](../../public/studies/lantern.webp) | 3 | 7 | 7 | 16 | Inviting entrances, with enough activity for a festival night. |
| [Willow Landing](../../public/studies/willow.webp) | 10 | 9 | 2 | 12 | Bamboo blinds suggest an opening ritual. Leaves partly hide the chess player. |
| [Carp Stream](../../public/studies/carp.webp) | 8 | 6 | 9 | 10 | The fish make a strong restaurant landmark when used sparingly. |
| [Plum Moon](../../public/studies/plum.webp) | 7 | 8 | 10 | 8 | A spring moment. Pink on every tree makes the corner harder to recognize. |
| [Persimmon Yard](../../public/studies/orchard.webp) | 9 | 10 | 6 | 8 | Drying fruit tells a harvest story. Amber roofs, fruit and paving run together. |

After voting, the fruit seller changed to an orange coat to distinguish her from the player. Shop signs gained trade emblems and the indigo storefronts gained planted pots. The gallery shows these refinements. The game also varies the roofline and curtains by trade.

## Current cast

The [modern wardrobe viewer](character-studies.md) compares clothing separately from the buildings. The game uses First Shift at work and Linen & Tea around town. All ten environment thumbnails have been recaptured with the new models.

## How to review

- **Walk the square** opens the camera trial without a save. **F** returns to the ten designs. **[** and **]** change the models and materials at the current position. The existing detail and pixel controls are independent. Thumbnails use the approved detail mix and a wide view.
- **Explore town** uses the existing town preview slot. Walk west to the chess table, or click the player at the board. Try the market lane to the east. **G** opens the map.
- **Play story** uses the main game’s local save. Open the breakfast counter, then visit the scallion beds. **C** opens the character page in the game. In the square trial it changes the camera tilt.
- Both playable links carry the selected `flavor` in the address. The art choice stays out of saved data. WebGL 2 is required for the models. The playable routes fall back to matching renders when WebGL 2 is unavailable.

## Implementation

The [model workshop](../../src/square/art.ts) builds both the trial and game assets. [Study definitions](../../src/square/flavors.ts) vary ridge height, curvature, eave ornaments, canopies and material colors. The images in `public/studies` are WebP captures of the actual square at 1152 × 768, 49°, default heading and a wheel delta of 305. They are gallery previews only.

The [game renderer](../../src/square/play.ts) uses the existing session, save slots, clock, audio and controls. The [town](../../src/square/district.ts) draws paving from the simulation's walk mask. The [closer scenes](../../src/square/close.ts) place props in local coordinates. Hosts and buildings lead to their existing approach points. The camera fades obstructing houses and crowns, and stationary residents share batches. Maps, narrative illustrations and management panels retain their existing artwork. The original painted routes remain the default while this review is open.

Check moving through narrow lanes, clicking a character beside a roof, and recognizing the same shop at both scales. The 3D renderer uses a fixed heading in the game. Freely rotating the camera remains specific to the square. The different hardware costs of the ten designs and the readability of all thirty destinations still need playtesting.

## Verification

- `pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters`, `git diff --check` and `pnpm build` passed. Vite retains its large chunk warning.
- `pnpm test` passed all 215 tests.
- `pnpm exec playwright test --config playwright.dist.config.ts e2e/flavors.spec.ts e2e/models.spec.ts e2e/resolution.spec.ts e2e/square.spec.ts e2e/startup.spec.ts e2e/keyboard.spec.ts --timeout=60000 --workers=1` passed all 12 checks after correcting a startup race in which the first tilt key could arrive before the camera controls were bound. The new tests exercise all ten live square variants, the NPC interaction at the chess table, the four game regions and a garden save and reload.
- Chrome checks covered the desktop and phone gallery, both launch buttons and a new game at the kitchen counter. A final courtyard capture confirmed the worker's face clears the countertop.

### Lotus Porcelain revision

The new roof test checks the retained tile color, shared profile and absence of extra ridge ornaments. `pnpm build`, `git diff --check` and `pnpm test` passed with 216 unit tests. Vite reported the existing chunk size warning. The running preview held the project's Vite preview lock, so the four Chrome tests in `flavors.spec.ts`, `models.spec.ts` and `square.spec.ts` ran against port 4173 with a temporary Playwright configuration. All four passed.

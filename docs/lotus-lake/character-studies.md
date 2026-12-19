# Lotus Lake wardrobe studies

[Compare the finalists](http://127.0.0.1:4173/?view=characters) · [See all ten](http://127.0.0.1:4173/?view=characters&all)

![The three modern outfits in the character viewer](screens/modern-wardrobes.png)

The player declined the first set of ten character studies and asked for modern clothing. The approved environment is Lotus Porcelain with the simpler green roof. The player chose **First Shift at work** and **Linen & Tea around town**.

Grandma, her grandson and the café assistant appear in the same order, lighting and proportions throughout. Each look has a front view and a 49° courtyard view. Drag in the viewer to check the back, then try **Walk**. The heart bookmarks a favorite. **Wear everywhere** sets an optional browser override, and **Use automatic outfits** restores the selected pair. The preview links select a look for that URL. Outfits never change the saved world.

| [Breakfast courtyard](http://127.0.0.1:4173/) | [Camphor Square](http://127.0.0.1:4173/?town) |
| --- | --- |
| ![First Shift at work](screens/porcelain-courtyard.webp) | ![Linen and Tea in town](screens/porcelain-plaza.webp) |

### Outfit rules

The courtyard boundary is the implementation choice for starting and ending work. The same apron covers tending the garden and working the counter. The canal, market, town, family scenes and seasonal gatherings use everyday clothes. The assistant can be working while the player is in town. Grandma switches to everyday clothes when she leaves the counter. Other residents keep individual contemporary outfits across locations.

## Independent vote

Three reviewers assessed the same two stills per outfit. Art considered contemporary clothes and fit with the town. Play considered readability at the game angle. Story considered the three roles and everyday life. Each column gives the reviewer’s rank. First place earns ten points through to one for tenth. Play breaks ties.

| Wardrobe | Art | Play | Story | Points |
| --- | ---: | ---: | ---: | ---: |
| [First Shift](http://127.0.0.1:4173/?view=characters&cast=counter) | 1 | 1 | 2 | 29 |
| [East Pier Denim](http://127.0.0.1:4173/?view=characters&cast=denim) | 4 | 2 | 3 | 24 |
| [After Hours](http://127.0.0.1:4173/?view=characters&cast=street) | 3 | 3 | 4 | 23 |
| [Linen & Tea](http://127.0.0.1:4173/?view=characters&cast=linen) | 2 | 7 | 1 | 23 |
| [Small Batch](http://127.0.0.1:4173/?view=characters&cast=roast) | 5 | 4 | 5 | 19 |
| [Cold Snap](http://127.0.0.1:4173/?view=characters&cast=winter) | 7 | 5 | 6 | 15 |
| [Passing Shower](http://127.0.0.1:4173/?view=characters&cast=rain) | 6 | 8 | 7 | 12 |
| [Last Bell](http://127.0.0.1:4173/?view=characters&cast=campus) | 8 | 6 | 8 | 11 |
| [Lake Weekend](http://127.0.0.1:4173/?view=characters&cast=island) | 9 | 10 | 9 | 5 |
| [Morning Run](http://127.0.0.1:4173/?view=characters&cast=track) | 10 | 9 | 10 | 4 |

**First Shift** places the trio on the same team. The cap, rolled cuffs and stripes remain distinct at the high camera angle. **East Pier Denim** gives Grandma a cardigan and the assistant overalls. The grandson’s cap hides some of his face from above. **After Hours** uses a hoodie and crossbody bags for time away from work. **Linen & Tea** tied for third and was the story reviewer’s first choice for a handover between generations.

## Implementation

The viewer is isolated from the simulation and save database. Its [wardrobes](../../src/square/characters/actor.ts) use articulated meshes, shared facial textures and separate layers for garments and accessories. The same lineup produces both WebP views per wardrobe through `pnpm art`. The viewer also exposes these stills on browsers without WebGL 2. The game uses the same models with fewer polygons and batches standing or seated groups by geometry and face texture. The atlas generator uses the denser models. Three sheets are shared across the ten options. Twelve pictures per collection change with the leads, including the pose of the player carrying the baby. For the automatic pairing the default scenes use Linen & Tea and the café uses the First Shift sheets. All ten options remain available without WebGL 2.

## Checks

The production build, unused symbol checks and `git diff --check` passed. Vite reported large chunks for Phaser and the 3D character code. After timeouts on the initial parallel run, all 218 tests passed with `pnpm exec vitest run test --maxWorkers=2 --testTimeout=60000`.

All 79 browser tests passed in local Chrome. After the final pose and shopkeeper changes, 21 targeted checks passed again. They cover the opening, family, market, courts, streets, viewer and both renderers. The wardrobe tests decode all 123 sheets and scenes at their expected dimensions. They also exercise automatic changes between the courtyard, canal, market and town, including the portrait, and check that a manual override survives a reload independently of the saved world.

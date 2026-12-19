# Lotus Lake town implementation plan

> **For agentic workers:** Use subagent-driven development to implement the independent parts. Keep the existing worktree and the current branch.

**Goal** Make the whole town walkable and inhabited, with twenty furnished interiors, family life and social reasons to come back across seasons.

**Architecture** Keep one world, one active clock and existing stable addresses. Share geometry and collision between the Three.js game, drawn maps and Phaser fallback. Model walking indoors as local coordinates attached to an outdoor address. Keep the existing transaction and dialogue actions authoritative.

**Tech stack** TypeScript, Three.js, React, Zustand, Phaser, Dexie, Zod, Vitest and Playwright through pnpm.

**Spec** The player approved the ten phases and the hybrid approach in the December 18 conversation. [Town history](../../lotus-lake/town-walk.md) describes the starting point. The four approved studies are Two Stools Noodles, the tailor, the brewery and the carpenter. The promenade replaces the Long Table. The exact activities, destinations, hours, prices, room sizes and unlock rules are implementation choices.

## Global constraints

- Keep Lotus Porcelain green tile, the 49° view, First Shift and Linen & Tea. Keep old saves and working family, story, commerce and staffing interactions.
- Use the existing 30 ticks per game minute. Pause on dialogue, tab changes and planning. A player may leave a delegated service running.
- Use optional activities and relationships. No fetch chains or sale of raw produce.
- Support keyboard and click movement, guided travel, reduced motion and browsers without WebGL.
- Keep all changes on lotus-lake-foundation. Push coherent checkpoints only.

## Review focus

- Diagonal movement at deck edges must not permit stepping into water or clipping objects.
- The camera must frame the player at both zoom limits without showing a raw map seam.
- A pause or save inside a building must preserve real orders, furniture and the return address.
- A moving resident must be able to finish a conversation without being duplicated across scenes.
- Service ending, weather, seasons and midnight must not double-charge, reset or repeat an award.

## Work packages

1. **Terrain and camera.** In src/sim/streets.ts and terrain helpers test grass, docks and routes from every doorstep. Match the surface in src/square/district.ts to the same land. In src/square/play.ts clamp the projected ground rectangle, including seasonal scenery. Verify corners at both zoom limits.
2. **Town layout.** Make room for two residences, the tea house and a diagonal promenade. Remove the permanent table, retire its guidance and move shared breakfast, lunch and supper to the noodle house. Retain the gallery memory key and test old saves in test/courts.test.ts.
3. **Models.** Implement storefront and furnish in src/square/architecture. Check that distinct models and fixture plans exist for every enterable address. Integrate with landscape and rerender fallback images with pnpm art.
4. **Interiors.** Use roomPlan and local XZ walking for furniture clearance, host conversations, room entry and exit. Check every room, movement, pointer interaction, interior reload, service, return and invalid positions in unit and browser tests.
5. **Residents.** In src/sim/townLife.ts and the two renderers, apply clock-based schedules, routes, weather, working hours, encounters and greetings. Check continuous movement, arrival, paused time and unreachable locations.
6. **Ambient life.** Place animals, animated greenery, cloth, steam, water and sound at real locations. Check paused and reduced-motion frames as well as ordinary daytime and evening play.
7. **Businesses and leisure.** Connect purchases, staff and relationships to the people at work. Provide optional angling, feeding ducks, music, tea, books and seasonal food. Validate available cash, stock, cover, purchase limits and lasting outcomes through simulation and reload tests.
8. **Neighborhood and discovery.** Give the bookbinder and boatwright decorated homes with visits that reflect relationships. Make hidden outdoor places visible in the player's notes on discovery. Verify navigation on both renderers.
9. **Weather and festivals.** Use calendar for rain, snow, market rotation, light, seasonal vegetation, festivities and gatherings. Compare clear, wet, snowy and celebration states.
10. **Evolution.** Make visits and existing milestones visibly change the neighborhood, residents and businesses over time. Test replay safety, old saves, later years and no progression penalty for going slowly.

## Acceptance

Run pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters, pnpm exec vitest run test --maxWorkers=2 --testTimeout=60000, pnpm build, and the production Chrome suite. Inspect screenshots of the square, waterfront, shopfronts and interiors. Review the integrated branch, verify git diff --check and compare the remote branch with the local commit.

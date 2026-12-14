# return-to-lotus-lake

A browser life-sim about taking over Grandma’s breakfast courtyard in a fictional Chinese lakeside town.

Start with the [design handoff](docs/lotus-lake/conversation-handoff.md) for confirmed decisions and the [first playable implementation plan](docs/superpowers/plans/2026-12-13-first-playable.md) for the proposed build sequence and verification checklist.

## First scene

Read [A seat at the table](docs/lotus-lake/first-chapter.md) for the proposed chapter design, customer routines and service economics.

Use Node and pnpm (tested with Node 26.7.0 and pnpm 10.11.0).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local Vite URL in a WebGL-capable desktop browser. Walk with WASD or arrow keys. Press E or click the nearby prompt to inspect. Escape pauses or resumes. The current scene uses temporary art and stops the clock at 22:00. Reloading starts over. Saves, café service and chapter progression are planned.

## Verification

- `pnpm test` runs Vitest checks for clock pauses, day length and garden collision.
- `pnpm build` checks strict TypeScript and builds with Vite.
- `pnpm e2e` starts Vite on port 5173 and runs Playwright using installed Google Chrome. Leave the port free. It checks walking, inspection, HUD visibility, tab inactivity and resume.

On December 13, 2026 all three commands passed locally (three unit tests and one browser test). Vite reported a large game bundle. Test download time before adding production art.

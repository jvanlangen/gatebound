# Gatebound — Progress

## Current phase
Phase 1 (first playable environment) — nearly complete; Phase 2 next.

## Last completed milestone
Phase 0 foundation + Phase 1 core: Vite/TS/Babylon client builds clean,
6/6 unit tests pass, gateway chamber + first-person controller + gateway
structure implemented, GitHub Pages deploy workflow added.

## Build / test status
- `npx tsc --noEmit` — clean
- `npx vitest run` — 6/6 passing (gateway state machine)
- `npx vite build` — succeeds (~1.46 MB main chunk, 356 kB gzip)

## Known limitations
- No .NET SDK on this host; server phases (6+) blocked until installed.
- Browser verification of rendering not yet done in this session (no GPU here).
- Ground collision is a flat y=0 plane; stairs/slopes come with Phase 2 terrain.
- Gateway activation is a state-cycle placeholder (E key), not full animation.

## Next actionable task
P1.9: Playwright browser smoke test of the built app (canvas renders, no
console errors, pointer lock + movement). Then Phase 2 (Khepra).

## Technical observations
- Babylon 7 deep imports (`@babylonjs/core/Engines/webgpuEngine`, lowercase
  filename on disk) work with Vite tree-shaking.
- Camera collision movement routed via `cameraDirection` accumulation.
- Vite base is `/gatebound/` — required for Pages subpath deployment.
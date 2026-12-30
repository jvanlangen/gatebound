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
Phase 2 start: P2.1 planet content schema + validation, then Khepra world.
Also: deploy workflow build job passes but deploy job is REJECTED by repo
environment protection rules (branch hermes/develop not allowed to deploy to
github-pages) — needs owner action in repo Settings → Environments.

## Verified in headless Chromium (this session)
- Bundle loads, Babylon falls back WebGPU→WebGL2 cleanly, scene renders,
  no console errors. Screenshot analysis: lit chamber geometry visible.
- Chromium needed local lib extraction (no sudo): libs in
  ~/.hermes/cache/scratch/chromelibs (LD_LIBRARY_PATH).

## Technical observations
- Babylon 7 deep imports (`@babylonjs/core/Engines/webgpuEngine`, lowercase
  filename on disk) work with Vite tree-shaking.
- Camera collision movement routed via `cameraDirection` accumulation.
- Vite base is `/gatebound/` — required for Pages subpath deployment.
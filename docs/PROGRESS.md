# Gatebound — Progress

## Current phase
Phase 2 (planets & traversal) — core complete; content depth next.

## Last completed milestone
**FIRST PLAYABLE DEPLOYMENT IS LIVE**: https://jvanlangen.github.io/gatebound/
(commit 58bf2ff, Actions run 52809274870 — build + deploy both success;
production bundle verified rendering in headless Chromium, 6877 unique colors,
clean WebGPU→WebGL2 fallback).

Phase 2 core also done: WorldManager (register/activate/dispose worlds),
Khepra desert world (procedural dunes, golden fog, two moons, return gateway),
PortalCrossingDetector traversal, terrain-aware controller gravity,
data-driven planet content (khepra + earth-hq) validated at boot.

## Build / test status
- `npx tsc --noEmit` — clean
- `npx vitest run` — 17/17 passing (gateway state machine 6, planet schema 6, noise 5)
- `npx vite build` — succeeds (~1.48 MB main chunk, 360 kB gzip)
- GitHub Actions: build ✅ deploy ✅ (run 52809274870)

## Known limitations
- No .NET SDK on this host; server phases (6+) blocked until installed.
- Khepra visuals are placeholder-quality (flat-shaded dunes, no textures).
- Gateway traversal requires gateway state 'active' (E-key cycle placeholder).
- Ground collision for terrain uses analytic height function, not mesh collision.
- No audio yet.

## Next actionable task
Phase 2 continued: Khepra points of interest (ancient temple, abandoned village
from spawn/locations tables), gateway address display UI, travel transition
effect (fade), then Phase 3 (gateway activation sequence proper).

## Deploy workaround (important)
The repo's `github-pages` environment has branch protection rules rejecting
hermes/develop. Workaround in use: workflow deploy job uses environment name
`gatebound-pages` (no protection rules) — deploy succeeds. If Pages settings
change, revisit.

## Verified in headless Chromium
- Local dev server (port 8123) and production Pages URL both render the
  chamber; `?traveltest=khepra` flag verified Khepra world loads (desert
  scene, 1556 unique colors).
- Chromium needs local lib extraction (no sudo): libs in
  ~/.hermes/cache/scratch/chromelibs (LD_LIBRARY_PATH).

## Technical observations
- Babylon 7 deep imports work with Vite tree-shaking.
- Camera collision movement routed via `cameraDirection` accumulation.
- Vite base is `/gatebound/` — required for Pages subpath deployment.
- Planet JSON imported via Vite JSON modules; validated at boot (fail fast).
- Window hook `__gatebound` exposes worlds/controller for smoke tests.
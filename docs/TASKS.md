# Gatebound — Tasks

Status: [ ] todo · [~] in progress · [x] done

## Phase 0 — Foundation
- [x] P0.1 Inspect repo and environment (Node 26, npm 12, no .NET SDK yet)
- [x] P0.2 Scaffold Vite + TypeScript (strict) + Babylon.js 7 client
- [x] P0.3 Vitest unit test setup (gateway state machine: 6 tests passing)
- [x] P0.4 GitHub Pages deploy workflow (build client/dist on push to hermes/develop)
- [x] P0.5 Create ARCHITECTURE / ROADMAP / TASKS / PROGRESS / DECISIONS / KNOWN_ISSUES docs

## Phase 1 — First playable environment
- [x] P1.1 Engine wrapper with WebGPU detection + WebGL2 fallback
- [x] P1.2 First-person controller (WASD, mouse, sprint, jump, crouch, gravity, collision)
- [x] P1.3 Gateway chamber geometry (shell, columns, lights, crates, pipes, blast door, pedestal)
- [x] P1.4 Gateway structure model (segmented ring, arcs, conductors, glyphs, energy field)
- [x] P1.5 Gateway state machine (pure logic, tested)
- [x] P1.6 Interaction prompts (pedestal proximity, E to cycle activation)
- [x] P1.7 Minimal HUD (prompt + flash messages) and F3 debug overlay
- [x] P1.8 Production build passes (tsc --noEmit + vite build)
- [x] P1.9 Headless Chromium smoke test: scene renders (6877 colors), WebGPU→WebGL2 fallback works, no console errors. Real-browser GPU verification still pending.
- [ ] P1.10 Visual polish pass (PBR materials, fog, glow layer)

## Phase 2 — Interplanetary travel
- [x] P2.1 Planet content schema + validation (JSON, unique ids/addresses; 6 tests)
- [x] P2.2 Khepra planet definition (desert terrain, sky, fog, two moons)
- [x] P2.3 World manager: unload/load worlds with disposal
- [ ] P2.4 Gateway addressing (symbol alphabet, 6+1 address)
- [ ] P2.5 Activation animation sequence + audio hooks
- [ ] P2.6 Active portal shader (procedural noise, fresnel, depth)
- [~] P2.7 Traversal: crossing detection, transfer to Khepra, return travel (logic done + traveltest flag verified; in-game walk-through pending)
- [ ] P2.8 Resource cleanup verification (10 round trips, memory stable)
- [x] P2.9 First playable GitHub Pages deployment LIVE (run 52809274870)
# Gatebound — Architecture

## Overview

Browser-based, first-person, sci-fi exploration game. Modular monolith with
clear subsystem boundaries, designed so world instances can later run in
separate processes.

## Stack

- Client: TypeScript (strict) + Babylon.js 7 + Vite 5
- Rendering: WebGPU preferred, WebGL2 fallback (auto-detected at boot)
- Tests: Vitest (client logic)
- Backend (future phases): ASP.NET Core + PostgreSQL (not yet scaffolded)

## Repository layout

```
client/            Vite + TypeScript game client
  src/
    engine/        Engine wrapper (WebGPU/WebGL detection), bootstrap glue
    player/        First-person controller (WASD, sprint, jump, crouch, gravity)
    worlds/        World implementations (GatewayChamber = Earth HQ phase 1)
    gateways/      Gateway state machine (pure logic) + 3D structure
    ui/            HUD (DOM overlay)
    debug/         Debug overlay (F3)
  tests/           Vitest unit tests
  index.html       Entry page, HUD DOM, start overlay
content/           (future) data-driven planet definitions
docs/              Project documentation
```

## Conventions

- 1 world unit = 1 meter, Y-up, right-handed (Babylon default left-handed
  scene; angles in radians).
- Pure game logic (state machines, validation) lives in modules with no
  Babylon imports so it is unit-testable under Vitest.
- Babylon side-effect imports use deep paths (`@babylonjs/core/...`) to keep
  the bundle tree-shaken.
- Vite base path is `/gatebound/` for GitHub Pages deployment.

## Key subsystems

### Engine wrapper (`src/engine/GameEngine.ts`)
Tries `WebGPUEngine.initAsync()`; on any failure falls back to WebGL2
`Engine`. Exposes a uniform `scene`, `fps`, `run(world)`.

### First-person controller (`src/player/FirstPersonController.ts`)
UniversalCamera with custom movement: manual gravity, ground clamp at y=0,
jump, sprint, crouch (ellipsoid resize), Babylon collision-aware movement
via `cameraDirection`. Pointer lock via the start overlay.

### Gateway state machine (`src/gateways/GatewayStateMachine.ts`)
Pure-logic state machine per GAME_DESIGN §8.2 (offline → idle →
addressEntry → validating → aligning → charging → connecting → active →
closing → cooldown, with fault/recovery edges). Unit-tested.

### Gateway structure (`src/gateways/GatewayStructure.ts`)
Procedural monumental ring: 12 segmented outer blocks, torus frame, 3
suspended inner arcs, 12 pulsing energy conductors, 24 emissive glyph blocks,
plinth, hidden energy-field disc revealed when active.

### Chamber world (`src/worlds/ChamberGeometry.ts`)
Procedural military installation hall: floor/walls/ceiling shell, columns
with bases/capitals, ceiling light strips + point lights, wall panels with
amber warning lights, pipes, crates, blast-door frame, observation window,
control pedestal. Shadow-casting key spotlight.

## Deployment

GitHub Actions (`.github/workflows/deploy-pages.yml`) builds `client/` on
every push to `hermes/develop` and publishes `client/dist` to GitHub Pages
at `https://jvanlangen.github.io/gatebound/`.
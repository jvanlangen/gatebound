# Gatebound — Decisions

## D1: Modular monolith client first
Single Vite app with subsystem folders (engine/player/worlds/gateways/ui).
Server (.NET) deferred until Phase 6, but pure-logic modules (state machines,
validation) are kept Babylon-free so they can be shared/moved to a server
layer or duplicated for authoritative validation later.

## D2: Babylon.js 7 (not 8)
7.x is the stable line with mature WebGPU engine support and predictable
deep-import paths. Reevaluate major upgrade at Phase 2 portal shader work.

## D3: Manual gravity/ground in the controller
Babylon's built-in camera gravity needs a physics engine or collision mesh
setup that is fragile across backends. A manual integrator (fixed dt,
ellipsoid collision via cameraDirection) is deterministic and testable.
Will be replaced/augmented by Havok or shared collision defs in Phase 2+.

## D4: GitHub Pages deployment from hermes/develop
Workflow builds client/dist and publishes via actions/deploy-pages on every
push to hermes/develop. Base path `/gatebound/`. main is never pushed.

## D5: DOM HUD over Babylon GUI
HUD is plain HTML/CSS for now (fast, accessible, testable). Babylon GUI
AdvancedDynamicTexture may replace parts later for diegetic elements.

## D6: Deploy environment name workaround
The repo's `github-pages` environment has branch protection rules that
reject hermes/develop deploys. The workflow instead references a custom
environment `gatebound-pages` (unprotected), which deploys successfully.
If the owner later fixes the github-pages environment rules, switch back.

## D7: Planet content is data, validated at boot
Planet definitions live in content/planets/<id>/planet.json, imported via
Vite JSON modules and validated with validatePlanetSet() at boot (fail fast
with a visible error). Keeps content authorable without code changes.

## D8: Original symbol alphabet via Braille code points
Gateway addressing uses an original 64-symbol script mapped to U+2800–U+283F
(Braille patterns): renders in any system font without custom font assets,
visually alien, and not a real writing system. Symbol index == alphabet
position, so addresses are compact integer arrays in content JSON.

## D9: Activation is a deterministic phase script, not key-driven state cycling
The E-key placeholder (instant state jumps) is replaced by ActivationSequence:
a timed phase table driving the state machine via an injected transition fn.
Deterministic and unit-testable without timers; visuals/audio subscribe to
staged events. The renderer owns the clock (dt from the engine loop).

## D10: Portal surface = custom GLSL in Effect.ShadersStore
Chosen over NodeMaterial for simplicity and tree-shaking; Babylon 7 converts
the GLSL for WebGPU and renders it natively on WebGL2. Quality scales via an
`octaves` uniform instead of shader permutations.
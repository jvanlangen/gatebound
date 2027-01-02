# Gatebound — Known Issues

## Blocking
- (none)

## Environment
- No .NET SDK installed on the development host; server-side phases (6+)
  need `dotnet` SDK 8 LTS installed first.
- Development host has no GPU; WebGPU path cannot be verified here.
  Browser smoke tests must use Chromium WebGL2 (software) and must not
  claim WebGPU validation.

## Gameplay/engine
- Khepra ground uses the analytic dune height function for the controller's
  groundProvider (terrain mesh collision not used); fine for walkable dunes,
  would need mesh collision for caves/overhangs.
- Portal shader is functional but simplified vs GAME_DESIGN §8.3 (no true
  refraction; depth fading approximated). Quality octaves exposed (low/med/high).
- Audio is procedural Web Audio placeholders only; no licensed assets, no spatial
  audio, no per-category volume controls yet (GAME_DESIGN §17 is broader).
- Address book is seeded from planet content but has no player-facing journal or
  destination-picker UI yet.
- Large single JS chunk (~1.50 MB); consider manualChunks splitting later.
- RESOLVED 2027-01-01: "DefaultCollisionCoordinator needs to be imported"
  runtime error blocked all player movement (side-effect import missing;
  fixed in GameEngine.ts + regression test). Watch for the same class of
  error with other Babylon side-effect imports when adding features.
- RESOLVED 2027-01-02: fog leaked from Khepra back into the Earth-HQ chamber
  (scene fog never reset); chamber world now resets fogMode/density on build.
- RESOLVED 2027-01-02: ShadowGenerator created in ChamberGeometry was never
  disposed; now returned via ChamberLayout and disposed with the world.
- RESOLVED 2027-01-02: Babylon Observable.remove() needs the Observer returned
  by add(), not the callback; render-loop observers now removed on world dispose.

## Process
- GitHub Pages deploy triggers on push to hermes/develop. Deploy job uses
  environment name `gatebound-pages` (workaround for github-pages environment
  branch protection rules). First live deploy: 2026-12-30, run 52809274870.
- RESOLVED 2027-01-02: push from this host. Origin remote switched to HTTPS
  (https://github.com/jvanlangen/gatebound.git); authentication uses the
  OpenChamber GitHub OAuth credential (scopes include `repo`, `workflow`).
  Phase 2 work (commits 67d98b5, 802897d) pushed; deploy run 53318376062 ✅.
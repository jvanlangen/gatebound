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
- Ground is a flat plane (y=0); no stairs/slopes until terrain exists (Phase 2).
- Gateway activation via E-key state cycle is a placeholder for the full
  mechanical animation sequence (Phase 2).
- No audio yet (Phase 1 polish / Phase 2).
- Large single JS chunk (~1.49 MB); consider manualChunks splitting later.
- RESOLVED 2027-01-01: "DefaultCollisionCoordinator needs to be imported"
  runtime error blocked all player movement (side-effect import missing;
  fixed in GameEngine.ts + regression test). Watch for the same class of
  error with other Babylon side-effect imports when adding features.

## Process
- GitHub Pages deploy triggers on push to hermes/develop. Deploy job uses
  environment name `gatebound-pages` (workaround for github-pages environment
  branch protection rules). First live deploy: 2026-12-30, run 52809274870.
- BLOCKED 2027-01-01: cannot push from this host — origin remote uses SSH host
  alias `github-gatebound` (unresolvable, no ~/.ssh/config) and the local
  ed25519 key is not authorized on GitHub ("Permission denied (publickey)").
  No PAT/credential helper present. Commit 8f1bebf (collision side-effect fix)
  is local-only until credentials are provided.
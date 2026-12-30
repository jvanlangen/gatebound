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
- Large single JS chunk (~1.46 MB); consider manualChunks splitting later.

## Process
- GitHub Pages deploy triggers on push to hermes/develop; first deploy
  requires the repository's Pages source to be set to GitHub Actions
  (reported enabled by the project owner).
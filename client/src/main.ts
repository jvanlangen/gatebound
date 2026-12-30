/**
 * Gatebound client bootstrap.
 * Detects WebGPU and falls back to WebGL2, then starts the game.
 */
import { Engine } from './engine/GameEngine';
import { GatewayChamberWorld } from './worlds/GatewayChamberWorld';
import { Hud } from './ui/Hud';
import { DebugOverlay } from './debug/DebugOverlay';

function showError(msg: string) {
  const el = document.getElementById('error');
  if (el) {
    el.style.display = 'block';
    el.textContent = msg;
  }
  console.error(msg);
}

window.addEventListener('error', (e) => showError(`Runtime error: ${e.message}`));
window.addEventListener('unhandledrejection', (e) => showError(`Unhandled rejection: ${String(e.reason)}`));

async function boot() {
  const overlay = document.getElementById('overlay')!;
  const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement;

  let engine: Engine;
  try {
    engine = await Engine.create(canvas);
  } catch (err) {
    showError(`Engine creation failed: ${String(err)}`);
    return;
  }

  const hud = new Hud();
  const debug = new DebugOverlay(engine);

  const world = new GatewayChamberWorld(engine, hud);
  world.build();

  // Keep the debug overlay in sync with the render loop.
  engine.scene.onAfterRenderObservable.add(() => debug.update());

  overlay.addEventListener('click', () => {
    overlay.style.display = 'none';
    engine.enterPointerLock(canvas);
  });

  // Dev/test flag: ?autostart=1 hides the overlay (headless smoke tests).
  if (new URLSearchParams(location.search).has('autostart')) {
    overlay.style.display = 'none';
  }

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas && overlay.style.display === 'none') {
      // Esc released the pointer: show the resume overlay.
      overlay.style.display = 'flex';
      overlay.querySelector('.start')!.textContent = 'CLICK TO RESUME';
    }
  });

  // Debug overlay toggled with F3.
  window.addEventListener('keydown', (e) => {
    if (e.code === 'F3') {
      e.preventDefault();
      debug.toggle();
    }
  });

  engine.run(world);
}

boot().catch((err) => showError(`Boot failed: ${String(err)}`));
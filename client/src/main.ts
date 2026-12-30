/**
 * Gatebound client bootstrap.
 * Detects WebGPU and falls back to WebGL2, then starts the game.
 */
import { Engine } from './engine/GameEngine';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { FirstPersonController } from './player/FirstPersonController';
import { WorldManager } from './worlds/WorldManager';
import { GatewayChamberWorld } from './worlds/GatewayChamberWorld';
import { KhepraWorld } from './worlds/KhepraWorld';
import { Hud } from './ui/Hud';
import { DebugOverlay } from './debug/DebugOverlay';
import { validatePlanetSet } from './content/planetSchema';
import type { PlanetDefinition } from './content/planetSchema';
import earthHq from '../../content/planets/earth-hq/planet.json';
import khepra from '../../content/planets/khepra/planet.json';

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

  // Validate planet content packages at boot (fail fast on bad data).
  const hq = earthHq as unknown as PlanetDefinition;
  const kp = khepra as unknown as PlanetDefinition;
  const validation = validatePlanetSet([hq, kp]);
  if (!validation.ok) {
    showError(`Planet content invalid: ${validation.errors.join('; ')}`);
    return;
  }

  const hud = new Hud();
  const debug = new DebugOverlay(engine);
  const controller = new FirstPersonController(engine.scene, new Vector3(0, 1.75, 10));
  controller.attachInput();

  const worlds = new WorldManager(() => engine.scene, (msg) => hud.flashMessage(msg));
  worlds.attachController(controller);
  worlds.registerPlanet(hq, (ctx) => new GatewayChamberWorld(ctx));
  worlds.registerPlanet(kp, (ctx) => new KhepraWorld(ctx));
  worlds.activate('earth-hq');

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

  // Dev/test flag: ?traveltest=khepra jumps to another planet after boot.
  const travelTest = new URLSearchParams(location.search).get('traveltest');
  if (travelTest) {
    setTimeout(() => worlds.activate(travelTest), 1500);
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

  engine.run((dt) => {
    controller.update();
    worlds.update(dt);
    worlds.processPendingTravel();
  });

  // Debug/test hook (used by headless smoke tests; harmless in production).
  (window as unknown as Record<string, unknown>).__gatebound = { worlds, controller, hud, engine };
}

boot().catch((err) => showError(`Boot failed: ${String(err)}`));
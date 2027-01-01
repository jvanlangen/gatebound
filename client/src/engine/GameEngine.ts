/**
 * Engine wrapper: tries WebGPU first, falls back to WebGL2.
 * Uses Babylon.js from @babylonjs/core.
 */
import { Engine as BabylonEngine } from '@babylonjs/core/Engines/engine';
import { WebGPUEngine } from '@babylonjs/core/Engines/webgpuEngine';
import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import '@babylonjs/core/Culling/ray';
// Side-effect import: registers Scene.CollisionCoordinatorFactory (DefaultCollisionCoordinator).
// Required because the first-person camera uses checkCollisions; without this the
// factory throws "DefaultCollisionCoordinator needs to be imported...".
import '@babylonjs/core/Collisions/collisionCoordinator';
import type { World } from '../worlds/World';

export class Engine {
  readonly babylon: BabylonEngine | WebGPUEngine;
  readonly scene: Scene;
  readonly backend: 'webgpu' | 'webgl2';
  private world: World | null = null;

  worldRef(): World | null {
    return this.world;
  }

  private constructor(babylon: BabylonEngine | WebGPUEngine, backend: 'webgpu' | 'webgl2') {
    this.babylon = babylon;
    this.backend = backend;
    this.scene = new Scene(babylon);
    this.scene.clearColor.set(0.01, 0.02, 0.04, 1);
  }

  static async create(canvas: HTMLCanvasElement): Promise<Engine> {
    // WebGPU attempt (guarded: unsupported browsers throw).
    if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
      try {
        const webgpu = new WebGPUEngine(canvas, {
          antialias: true,
          adaptToDeviceRatio: false,
        });
        await webgpu.initAsync();
        return new Engine(webgpu, 'webgpu');
      } catch (err) {
        console.warn('WebGPU unavailable, falling back to WebGL2:', err);
      }
    }
    const webgl = new BabylonEngine(canvas, true);
    return new Engine(webgl, 'webgl2');
  }

  get fps(): number {
    return this.babylon.getFps();
  }

  run(update: (dt: number) => void) {
    this.babylon.runRenderLoop(() => {
      const dt = this.babylon.getDeltaTime() / 1000;
      update(Math.min(dt, 0.1));
      this.scene.render();
    });
    window.addEventListener('resize', () => this.babylon.resize());
  }

  enterPointerLock(canvas: HTMLCanvasElement) {
    canvas.requestPointerLock?.();
  }
}

export { Vector3 };
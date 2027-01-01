import { describe, it, expect } from 'vitest';
import { Scene } from '@babylonjs/core/scene';

/**
 * Regression test for the "DefaultCollisionCoordinator needs to be imported"
 * runtime error: Babylon.js only registers Scene.CollisionCoordinatorFactory
 * as a side effect of importing @babylonjs/core/Collisions/collisionCoordinator.
 * The app enables camera collision (FirstPersonController), so the side effect
 * must be part of the app module graph (see src/engine/GameEngine.ts).
 */
describe('Babylon side-effect wiring', () => {
  it('registers the collision coordinator when the engine module loads', async () => {
    await import('../src/engine/GameEngine');
    const factory = (Scene as unknown as { CollisionCoordinatorFactory: () => unknown })
      .CollisionCoordinatorFactory;
    expect(typeof factory).toBe('function');
    const coordinator = factory();
    expect(coordinator).toBeTruthy();
    expect(typeof (coordinator as { createCollider: () => unknown }).createCollider).toBe('function');
  });
});
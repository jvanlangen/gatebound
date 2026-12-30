import type { Scene } from '@babylonjs/core/scene';

/** A world (planet/level) the player can inhabit. */
export interface World {
  /** Build meshes and populate the scene. Called once. */
  build(): void;
  /** Attach input/interaction to the scene. */
  attach(scene: Scene): void;
  /** Per-frame update. dt in seconds (clamped). */
  update(dt: number): void;
}
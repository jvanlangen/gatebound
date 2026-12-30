import type { Scene } from '@babylonjs/core/scene';
import type { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { PlanetDefinition } from '../content/planetSchema';
import type { FirstPersonController } from '../player/FirstPersonController';

/** A world (planet/level) the player can inhabit. */
export interface World {
  readonly planetId: string;
  /** Build meshes and populate the scene. Called once per activation. */
  build(): void;
  /** Per-frame update. dt in seconds (clamped). */
  update(dt: number): void;
  /** Dispose all meshes/lights this world created. */
  dispose(): void;
}

/** Context handed to worlds so they can request travel, spawn and read planet data. */
export interface WorldContext {
  scene: Scene;
  planet: PlanetDefinition;
  controller: FirstPersonController;
  requestTravel(targetPlanetId: string): void;
  notify(message: string): void;
  /** Move the player camera to a spawn position. */
  spawnPlayer(pos: Vector3): void;
  /** Current player camera position (for traversal detection). */
  playerPosition(): Vector3;
}
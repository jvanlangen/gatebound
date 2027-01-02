import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { Scene } from '@babylonjs/core/scene';
import type { World, WorldContext } from './World';
import type { FirstPersonController } from '../player/FirstPersonController';
import type { PlanetDefinition } from '../content/planetSchema';
import type { AudioHooks } from '../audio/audioHooks';
import type { Hud } from '../ui/Hud';

/**
 * World manager: builds the active world, disposes the previous one,
 * routes travel requests, and owns the first-person controller reference.
 */
export class WorldManager {
  private planets = new Map<string, PlanetDefinition>();
  private factories = new Map<string, (ctx: WorldContext) => World>();
  private current: World | null = null;
  private pendingTravel: string | null = null;
  private controller: FirstPersonController | null = null;

  constructor(
    private getScene: () => Scene,
    private notify: (msg: string) => void,
    private audio: AudioHooks,
    private hud: Hud,
  ) {}

  attachController(controller: FirstPersonController) {
    this.controller = controller;
  }

  registerPlanet(planet: PlanetDefinition, factory: (ctx: WorldContext) => World) {
    this.planets.set(planet.id, planet);
    this.factories.set(planet.id, factory);
  }

  activate(planetId: string) {
    if (!this.planets.has(planetId)) throw new Error(`Unknown planet: ${planetId}`);
    this.disposeCurrent();
    const factory = this.factories.get(planetId)!;
    const planet = this.planets.get(planetId)!;
    const ctx: WorldContext = {
      scene: this.getScene(),
      planet,
      controller: this.controller!,
      audio: this.audio,
      hud: this.hud,
      requestTravel: (target) => {
        this.pendingTravel = target;
      },
      notify: this.notify,
      spawnPlayer: (pos) => this.controller?.teleportTo(pos),
      playerPosition: () => this.controller?.camera.position.clone() ?? Vector3.Zero(),
    };
    this.current = factory(ctx);
    this.current.build();
    this.notify(`Entered ${planet.displayName}`);

    // Honor a travel requested synchronously during build.
    if (this.pendingTravel && this.pendingTravel !== planetId) {
      const target = this.pendingTravel;
      this.pendingTravel = null;
      this.activate(target);
    }
  }

  private disposeCurrent() {
    if (this.current) {
      this.current.dispose();
      this.current = null;
    }
  }

  get activePlanetId(): string | null {
    return this.current?.planetId ?? null;
  }

  /** Debug/test access to the active world instance (see __gatebound hook). */
  get activeWorldRef(): World | null {
    return this.current;
  }

  /** Process a travel request raised during the current frame. Call before update(). */
  processPendingTravel() {
    if (this.pendingTravel && this.pendingTravel !== this.activePlanetId) {
      const target = this.pendingTravel;
      this.pendingTravel = null;
      this.activate(target);
    }
  }

  update(dt: number) {
    this.current?.update(dt);
  }
}
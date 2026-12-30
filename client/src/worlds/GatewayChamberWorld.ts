import type { Hud } from '../ui/Hud';
import type { Scene } from '@babylonjs/core/scene';
import type { Engine as GameEngine } from '../engine/GameEngine';
import type { World } from './World';
import { FirstPersonController } from '../player/FirstPersonController';
import { buildChamberGeometry } from './ChamberGeometry';
import { GatewayStructure } from '../gateways/GatewayStructure';

/**
 * Phase 1 world: the underground gateway chamber at Earth HQ.
 * Military installation interior with a monumental alien gateway.
 */
export class GatewayChamberWorld implements World {
  private controller: FirstPersonController | null = null;
  private gateway: GatewayStructure | null = null;
  private scene!: Scene;

  constructor(
    private engine: GameEngine,
    private hud: Hud,
  ) {}

  build() {
    const scene = this.engine.scene;
    this.scene = scene;

    const geometry = buildChamberGeometry(scene);

    // The gateway: monumental alien ring structure in the main hall.
    this.gateway = new GatewayStructure(scene);
    this.gateway.place(geometry.gatewayPosition);
    this.gateway.build();

    // First-person controller with collision.
    this.controller = new FirstPersonController(scene, geometry.spawn);
    this.controller.attachInput();

    // Interaction: approaching the gateway pedestal shows a prompt; E activates.
    this.hud.setPrompt('');
    this.wireInteraction();
  }

  private wireInteraction() {
    const scene = this.scene;
    const controller = this.controller!;
    const gateway = this.gateway!;

    scene.onBeforeRenderObservable.add(() => {
      const pos = controller!.camera.position;
      const nearPedestal = pos.subtract(gateway.pedestalPosition).length() < 3.0;
      const nearRing = Vector3DistanceXZ(pos, gateway.center) < 6.5;

      if (nearPedestal) {
        this.hud.setPrompt(gateway.state === 'offline' ? '[E] Activate gateway' : `[E] Gateway state: ${gateway.state}`);
      } else if (nearRing) {
        this.hud.setPrompt('Ancient gateway — approach the control pedestal');
      } else {
        this.hud.setPrompt('');
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE') {
        const pos = controller!.camera.position;
        if (Vector3DistanceXZ(pos, gateway.center) < 8) {
          gateway.cycleState();
          this.hud.flashMessage(`Gateway state: ${gateway.state}`);
        }
      }
    });
  }

  attach(_scene: Scene) {
    // Already attached during build(); kept for interface symmetry.
  }

  update(_dt: number) {
    this.controller?.update();
    this.gateway?.update();
  }
}

function Vector3DistanceXZ(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}
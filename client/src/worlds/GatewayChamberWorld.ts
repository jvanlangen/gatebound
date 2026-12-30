import type { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { World, WorldContext } from './World';
import { buildChamberGeometry } from './ChamberGeometry';
import { GatewayStructure } from '../gateways/GatewayStructure';
import { PortalCrossingDetector } from '../gateways/PortalCrossingDetector';

/**
 * Earth Expedition Headquarters: underground gateway chamber (Phase 1 world).
 * The gateway here connects to Khepra (address 04-17-08-29-11-06-02).
 */
export class GatewayChamberWorld implements World {
  readonly planetId = 'earth-hq';
  private gateway: GatewayStructure | null = null;
  private crossing: PortalCrossingDetector | null = null;
  private tracked: unknown[] = [];

  constructor(private ctx: WorldContext) {}

  build() {
    const scene = this.ctx.scene;
    const geometry = buildChamberGeometry(scene);
    this.tracked.push(geometry);

    // The gateway structure at the hall's north end.
    this.gateway = new GatewayStructure(scene);
    this.gateway.place(geometry.gatewayPosition);
    this.gateway.build();

    // Traversal: crossing the active portal plane travels to Khepra.
    const center = this.gateway.center;
    this.crossing = new PortalCrossingDetector(center, 3.8, () => {
      if (this.gateway?.state === 'active') {
        this.ctx.requestTravel('khepra');
      }
    });

    this.wireInteraction();
    // Spawn the player at the hall entrance facing the gateway.
    this.ctx.spawnPlayer(new Vector3(0, 1.75, 10));
  }

  private wireInteraction() {
    const scene = this.ctx.scene;
    const controller = this.ctx.controller;
    const gateway = this.gateway!;
    const hud = this.ctx;

    scene.onBeforeRenderObservable.add(() => {
      const pos = controller.camera.position;
      const dxz = Math.hypot(pos.x - gateway.center.x, pos.z - gateway.center.z);
      const nearPedestal = Vector3.Distance(pos, gateway.pedestalPosition) < 3.0;

      if (nearPedestal) {
        hud.notify(`Gateway state: ${gateway.state}`);
      } else if (dxz < 6.5) {
        // quiet zone: no prompt spam
      }
    });

    window.addEventListener('keydown', this.onKey);
    this.tracked.push({ remove: () => window.removeEventListener('keydown', this.onKey) });
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.code === 'KeyE' && this.gateway) {
      const pos = this.ctx.controller.camera.position;
      if (Math.hypot(pos.x - this.gateway.center.x, pos.z - this.gateway.center.z) < 8) {
        this.gateway.cycleState();
        this.ctx.notify(`Gateway state: ${this.gateway.state}`);
      }
    }
  };

  update(_dt: number) {
    this.gateway?.update();
    if (this.crossing) {
      this.crossing.update(this.ctx.playerPosition());
    }
  }

  dispose() {
    // Remove listeners first.
    for (const t of this.tracked) {
      const r = t as { remove?: () => void };
      r.remove?.();
    }
    this.tracked = [];
    this.gateway = null;
    this.crossing = null;
  }
}
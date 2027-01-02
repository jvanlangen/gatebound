import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { World, WorldContext } from './World';
import { buildChamberGeometry, type ChamberLayout } from './ChamberGeometry';
import { GatewayStructure } from '../gateways/GatewayStructure';
import { PortalCrossingDetector } from '../gateways/PortalCrossingDetector';
import type { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';

/**
 * Earth Expedition Headquarters: underground gateway chamber (Phase 1 world).
 * The gateway here connects to Khepra (address 04-17-08-29-11-06-02).
 */
export class GatewayChamberWorld implements World {
  readonly planetId = 'earth-hq';
  private gateway: GatewayStructure | null = null;
  private crossing: PortalCrossingDetector | null = null;
  private tracked: { remove?: () => void; dispose?: () => void }[] = [];
  /** Meshes/lights/materials that existed before this world built (kept on dispose). */
  private preExistingMeshes: unknown[] = [];
  private preExistingLights: unknown[] = [];
  private preExistingMaterials: unknown[] = [];
  private shadowGenerator: ShadowGenerator | null = null;
  private layout: ChamberLayout | null = null;

  constructor(private ctx: WorldContext) {}

  build() {
    const scene = this.ctx.scene;
    this.preExistingMeshes = scene.meshes.slice();
    this.preExistingLights = scene.lights.slice();
    this.preExistingMaterials = scene.materials.slice();

    // Atmosphere: interior — no fog. Reset explicitly so travel from
    // Khepra (golden fog) back here does not leak fog into the chamber.
    scene.clearColor.set(0.01, 0.02, 0.04, 1);
    scene.fogMode = 0; // FOGMODE_NONE
    scene.fogDensity = 0;

    // Planet gravity + flat ground for this world.
    this.ctx.controller.gravity = this.ctx.planet.gravity;
    this.ctx.controller.groundProvider = () => 0;

    this.layout = buildChamberGeometry(scene);
    this.shadowGenerator = this.layout.shadowGenerator;

    // The gateway structure at the hall's north end.
    this.gateway = new GatewayStructure(scene, {
      audio: this.ctx.audio,
      addressSymbols: this.ctx.planet.gateways[0]?.address ?? [],
    });
    this.gateway.place(this.layout.gatewayPosition);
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
    const ctx = this.ctx;
    let lastPrompt = '';

    const onFrame = () => {
      const pos = controller.camera.position;
      const nearPedestal = Vector3.Distance(pos, gateway.pedestalPosition) < 3.0;
      const prompt = nearPedestal ? `Gateway ${gateway.state} — press E to activate` : '';
      if (prompt !== lastPrompt) {
        lastPrompt = prompt;
        ctx.hud?.setPrompt(prompt);
      }
    };
    const observer = scene.onBeforeRenderObservable.add(onFrame);
    this.tracked.push({ remove: () => scene.onBeforeRenderObservable.remove(observer) });

    window.addEventListener('keydown', this.onKey);
    this.tracked.push({ remove: () => window.removeEventListener('keydown', this.onKey) });
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.code === 'KeyE' && this.gateway) {
      const pos = this.ctx.controller.camera.position;
      if (Math.hypot(pos.x - this.gateway.center.x, pos.z - this.gateway.center.z) < 8) {
        if (this.gateway.startActivation()) {
          this.ctx.notify(`Gateway activation started — destination ${this.gateway.addressText}`);
        }
      }
    }
  };

  update(dt: number) {
    this.gateway?.update(dt);
    if (this.crossing) {
      this.crossing.update(this.ctx.playerPosition());
    }
  }

  dispose() {
    // Remove listeners/observables first.
    for (const t of this.tracked) {
      t.remove?.();
    }
    this.tracked = [];
    this.gateway?.dispose();
    this.gateway = null;
    this.crossing = null;
    // ShadowGenerator holds render targets; dispose it explicitly (leak fix).
    this.shadowGenerator?.dispose();
    this.shadowGenerator = null;
    this.layout = null;
    // Dispose everything this world added (meshes, lights, materials).
    const scene = this.ctx.scene;
    for (const m of scene.meshes.slice()) {
      if (!this.preExistingMeshes.includes(m)) (m as { dispose(): void }).dispose();
    }
    for (const l of scene.lights.slice()) {
      if (!this.preExistingLights.includes(l)) (l as { dispose(): void }).dispose();
    }
    for (const mat of scene.materials.slice()) {
      if (!this.preExistingMaterials.includes(mat)) (mat as { dispose(): void }).dispose();
    }
    this.preExistingMeshes = [];
    this.preExistingLights = [];
    this.preExistingMaterials = [];
  }
}
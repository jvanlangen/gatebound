import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import type { Scene } from '@babylonjs/core/scene';
import type { World, WorldContext } from './World';
import type { PlanetDefinition } from '../content/planetSchema';
import { duneHeight } from './noise';
import { GatewayStructure } from '../gateways/GatewayStructure';
import { PortalCrossingDetector } from '../gateways/PortalCrossingDetector';

/**
 * Khepra: desert planet. Procedural dune terrain from the seeded noise,
 * golden sky, two moons, and the arrival gateway back to Earth HQ.
 */
export class KhepraWorld implements World {
  readonly planetId = 'khepra';
  private gateway: GatewayStructure | null = null;
  private crossing: PortalCrossingDetector | null = null;
  private tracked: { remove?: () => void; dispose?: () => void }[] = [];
  private terrain: Mesh | null = null;

  constructor(private ctx: WorldContext) {}

  build() {
    const scene = this.ctx.scene;
    const planet = this.ctx.planet;

    // Atmosphere: warm fog + sky color.
    scene.clearColor.set(0.85, 0.62, 0.35, 1);
    scene.fogMode = 1; // FOGMODE_EXP
    scene.fogDensity = planet.atmosphere.fogDensity;
    scene.fogColor = new Color3(0.85, 0.62, 0.35);

    // Planet gravity + dune-aware ground for the controller.
    this.ctx.controller.gravity = planet.gravity;
    this.ctx.controller.groundProvider = (x, z) => this.groundAt(x, z, planet);

    // Lighting: bright desert sun.
    const sun = new DirectionalLight('sun', new Vector3(-0.4, -1, -0.3), scene);
    sun.intensity = 1.4;
    sun.diffuse = new Color3(1, 0.95, 0.85);
    this.tracked.push({ dispose: () => sun.dispose() });

    const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), scene);
    hemi.intensity = 0.5;
    hemi.diffuse = new Color3(1, 0.9, 0.75);
    hemi.groundColor = new Color3(0.5, 0.35, 0.2);
    this.tracked.push({ dispose: () => hemi.dispose() });

    // Terrain: displaced ground grid.
    this.terrain = this.buildTerrain(scene, planet.terrain.heightScale, planet.seed, planet.worldSize);
    this.terrain.checkCollisions = true;
    this.tracked.push({ dispose: () => this.terrain?.dispose() });

    // Two moons in the sky.
    this.buildMoons(scene);

    // Gateway at the spawn point, connected back to Earth HQ.
    this.gateway = new GatewayStructure(scene, {
      audio: this.ctx.audio,
      addressSymbols: planet.gateways[0]?.address ?? [],
    });
    const gwPos = new Vector3(
      planet.gateways[0]?.position[0] ?? 0,
      this.groundAt(planet.gateways[0]?.position[0] ?? 0, planet.gateways[0]?.position[2] ?? 0, planet),
      planet.gateways[0]?.position[2] ?? 0,
    );
    this.gateway.place(gwPos);
    this.gateway.build();
    this.tracked.push({ dispose: () => this.gateway?.dispose() });

    // Traversal: crossing the portal travels back to Earth HQ.
    this.crossing = new PortalCrossingDetector(this.gateway.center, 3.8, () => {
      if (this.gateway?.state === 'active') {
        this.ctx.requestTravel('earth-hq');
      }
    });

    this.wireInteraction();

    // Spawn the player a few meters from the gateway, facing it.
    const spawn = new Vector3(gwPos.x, this.groundAt(gwPos.x, gwPos.z + 8, planet) + 1.75, gwPos.z + 8);
    this.ctx.spawnPlayer(spawn);
    this.ctx.controller.camera.setTarget(new Vector3(gwPos.x, spawn.y, gwPos.z));
  }

  private wireInteraction() {
    const gateway = this.gateway!;
    const ctx = this.ctx;
    let lastPrompt = '';

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') {
        const pos = ctx.controller.camera.position;
        if (Math.hypot(pos.x - gateway.center.x, pos.z - gateway.center.z) < 8) {
          if (gateway.startActivation()) {
            ctx.notify(`Gateway activation started — destination ${gateway.addressText}`);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    this.tracked.push({ remove: () => window.removeEventListener('keydown', onKey) });

    // Proximity prompt (throttled: only when the text changes).
    const scene = ctx.scene;
    const onFrame = () => {
      const pos = ctx.controller.camera.position;
      const near = Math.hypot(pos.x - gateway.center.x, pos.z - gateway.center.z) < 8;
      const prompt = near ? `Gateway ${gateway.state} — press E to activate` : '';
      if (prompt !== lastPrompt) {
        lastPrompt = prompt;
        ctx.hud?.setPrompt(prompt);
      }
    };
    const observer = scene.onBeforeRenderObservable.add(onFrame);
    this.tracked.push({ remove: () => scene.onBeforeRenderObservable.remove(observer) });
  }

  private groundAt(x: number, z: number, planet: PlanetDefinition): number {
    return duneHeight(x, z, planet.seed, planet.terrain.heightScale);
  }

  private buildTerrain(scene: Scene, heightScale: number, seed: number, size: number): Mesh {
    const subdivisions = 128;
    const ground = MeshBuilder.CreateGround('khepra-terrain', {
      width: size,
      height: size,
      subdivisions,
      updatable: true,
    }, scene);

    const positions = ground.getVerticesData('position')!;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 2];
      positions[i + 1] = duneHeight(x, z, seed, heightScale);
    }
    ground.updateVerticesData('position', positions);

    const mat = new StandardMaterial('sand', scene);
    mat.diffuseColor = new Color3(0.76, 0.6, 0.42);
    mat.specularColor = new Color3(0.05, 0.04, 0.03);
    ground.material = mat;
    this.tracked.push({ dispose: () => mat.dispose() });
    return ground;
  }

  private buildMoons(scene: Scene) {
    const mk = (name: string, pos: Vector3, diameter: number, color: Color3) => {
      const moon = MeshBuilder.CreateSphere(name, { diameter }, scene);
      moon.position = pos;
      const mat = new StandardMaterial(`${name}-mat`, scene);
      mat.emissiveColor = color;
      mat.disableLighting = true;
      moon.material = mat;
      moon.isPickable = false;
      this.tracked.push({ dispose: () => { moon.dispose(); mat.dispose(); } });
    };
    mk('moon-large', new Vector3(-300, 180, 500), 60, new Color3(0.9, 0.85, 0.8));
    mk('moon-small', new Vector3(250, 260, 600), 25, new Color3(0.7, 0.75, 0.9));
  }

  update(dt: number) {
    this.gateway?.update(dt);
    if (this.crossing) {
      this.crossing.update(this.ctx.playerPosition());
    }
  }

  dispose() {
    for (const t of this.tracked) {
      t.remove?.();
      t.dispose?.();
    }
    this.tracked = [];
    this.gateway = null;
    this.crossing = null;
    this.terrain = null;
  }
}
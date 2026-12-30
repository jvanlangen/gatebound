import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { GatewayStateMachine } from './GatewayStateMachine';

/**
 * The monumental alien gateway (GAME_DESIGN §8):
 * ~9 m diameter segmented outer ring, suspended inner arcs,
 * twelve energy conductors, engraved symbols, energy field.
 * Phase 1: static impressive structure with state-driven emissive feedback.
 */
export class GatewayStructure {
  private sm = new GatewayStateMachine();
  private root!: Vector3;
  private energyField: ReturnType<typeof MeshBuilder.CreateDisc> | null = null;
  private energyMat!: StandardMaterial;
  private conductors: ReturnType<typeof MeshBuilder.CreateBox>[] = [];
  private light!: PointLight;
  private time = 0;

  constructor(private scene: Scene) {}

  get state() {
    return this.sm.state;
  }

  get center(): Vector3 {
    return this.root ?? new Vector3();
  }

  get pedestalPosition(): Vector3 {
    // Pedestal sits 3.5 m in front of the gateway (toward +Z / hall center).
    return this.root.add(new Vector3(0, 0, 3.5));
  }

  place(position: Vector3) {
    this.root = position.clone();
  }

  build() {
    const scene = this.scene;
    const R = 4.5; // ring radius -> 9 m diameter
    const center = this.root.add(new Vector3(0, R + 0.3, 0));

    const matDark = new StandardMaterial('gwDark', scene);
    matDark.diffuseColor = new Color3(0.13, 0.13, 0.15);
    matDark.specularColor = new Color3(0.5, 0.5, 0.55);
    matDark.specularPower = 64;

    this.energyMat = new StandardMaterial('gwEnergy', scene);
    this.energyMat.diffuseColor = Color3.Black();
    this.energyMat.emissiveColor = new Color3(0.1, 0.5, 0.7);
    this.energyMat.disableLighting = true;
    this.energyMat.alpha = 0.85;

    const matSymbol = new StandardMaterial('gwSymbol', scene);
    matSymbol.diffuseColor = Color3.Black();
    matSymbol.emissiveColor = new Color3(0.9, 0.7, 0.2);
    matSymbol.disableLighting = true;

    // --- Segmented outer ring: 12 arc segments with gaps (asymmetry via varied depth) ---
    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 0.82) / segments) * Math.PI * 2;
      const depth = 0.7 + (i % 3) * 0.12; // varied segment depth
      const seg = MeshBuilder.CreateBox(`gwSeg_${i}`, { width: 0.9, height: depth, depth: 1.4 }, scene);
      const r = R + 0.6;
      seg.position.set(center.x + Math.cos((a0 + a1) / 2) * r, center.y + Math.sin((a0 + a1) / 2) * r, center.z);
      seg.rotation.z = (a0 + a1) / 2 + Math.PI / 2;
      seg.material = matDark;
      seg.checkCollisions = true;
    }

    // --- Main ring torus (the monumental frame) ---
    const torus = MeshBuilder.CreateTorus('gwTorus', { diameter: R * 2, thickness: 0.8, tessellation: 48 }, scene);
    torus.position = center;
    torus.rotation.x = Math.PI / 2;
    torus.material = matDark;

    // --- Suspended inner metallic arcs (3 partial arcs) ---
    for (let k = 0; k < 3; k++) {
      const arc = MeshBuilder.CreateTorus(`gwArc_${k}`, { diameter: R * 1.55, thickness: 0.16, tessellation: 32 }, scene);
      arc.position = center;
      arc.rotation.x = Math.PI / 2;
      arc.rotation.y = (k * Math.PI * 2) / 3;
      arc.material = matDark;
    }

    // --- Twelve energy conductors around the inner rim ---
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cond = MeshBuilder.CreateBox(`gwCond_${i}`, { width: 0.22, height: 0.5, depth: 0.22 }, scene);
      cond.position.set(center.x + Math.cos(a) * (R - 0.55), center.y + Math.sin(a) * (R - 0.55), center.z);
      cond.rotation.z = a;
      cond.material = this.energyMat;
      this.conductors.push(cond);
    }

    // --- Engraved symbol band (emissive glyph blocks on the ring face) ---
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const glyph = MeshBuilder.CreateBox(`gwGlyph_${i}`, { width: 0.18, height: 0.3, depth: 0.06 }, scene);
      glyph.position.set(center.x + Math.cos(a) * (R + 0.62), center.y + Math.sin(a) * (R + 0.62), center.z - 0.75);
      glyph.rotation.z = a;
      glyph.material = matSymbol;
    }

    // --- Base plinth ---
    const plinth = MeshBuilder.CreateBox('gwPlinth', { width: 11, height: 0.6, depth: 3.4 }, scene);
    plinth.position.set(center.x, 0.3, center.z);
    plinth.material = matDark;
    plinth.checkCollisions = true;

    // --- Energy field disc (hidden until active) ---
    const disc = MeshBuilder.CreateDisc('gwField', { radius: R - 0.7, tessellation: 48 }, scene);
    disc.position = center;
    disc.material = this.energyMat;
    disc.isVisible = false;
    this.energyField = disc;

    // --- State light ---
    this.light = new PointLight('gwLight', center.add(new Vector3(0, 0, 1.5)), scene);
    this.light.intensity = 0;
    this.light.diffuse = new Color3(0.3, 0.8, 1.0);
    this.light.range = 20;
  }

  /** Phase 1 placeholder activation: cycles the state machine through the activation chain. */
  cycleState() {
    const order = ['idle', 'addressEntry', 'validating', 'aligning', 'charging', 'connecting', 'active'] as const;
    const cur = this.sm.state;
    const idx = order.indexOf(cur as (typeof order)[number]);
    if (idx === -1) {
      this.sm.transition('idle');
    } else if (idx < order.length - 1) {
      this.sm.transition(order[idx + 1]);
    }
    // Visual response to state.
    const active = this.sm.state === 'active';
    if (this.energyField) this.energyField.isVisible = active;
    this.light.intensity = active ? 40 : this.sm.state === 'charging' ? 15 : 0;
    const col = active ? new Color3(0.2, 0.9, 1.0) : new Color3(0.6, 0.3, 0.9);
    this.energyMat.emissiveColor = col;
  }

  update() {
    this.time += 1 / 60;
    // Pulse conductors when charging/active.
    if (this.sm.state === 'charging' || this.sm.state === 'active') {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
      this.energyMat.emissiveColor.scaleInPlace(1); // base set in cycleState
      for (let i = 0; i < this.conductors.length; i++) {
        const c = this.conductors[i];
        const s = 1 + 0.3 * Math.sin(this.time * 6 + i * 0.52);
        c.scaling.setAll(s);
      }
      void pulse;
    }
  }

  /** Dispose all meshes, materials and lights this structure created. */
  dispose() {
    for (const m of this.scene.meshes.slice()) {
      if (m.name.startsWith('gw')) m.dispose();
    }
    for (const mat of this.scene.materials.slice()) {
      if (mat.name.startsWith('gw')) mat.dispose();
    }
    for (const l of this.scene.lights.slice()) {
      if (l.name.startsWith('gw')) l.dispose();
    }
    this.conductors = [];
    this.energyField = null;
  }
}
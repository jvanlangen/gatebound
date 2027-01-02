import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { GatewayStateMachine } from './GatewayStateMachine';
import { ActivationSequence, type ActivationEvent } from './activationSequence';
import { SYMBOL_GLYPHS, formatAddress } from './symbolAlphabet';
import { createPortalMaterial, PortalShaderController, type PortalQuality } from './portalShader';
import type { AudioHooks } from '../audio/audioHooks';

export interface GatewayStructureOptions {
  audio?: AudioHooks | null;
  quality?: PortalQuality;
  /** Number of address symbols shown/lit during activation (0 = no address phase visuals). */
  addressSymbols?: number[];
}

/**
 * The monumental alien gateway (GAME_DESIGN §8):
 * ~9 m diameter segmented outer ring, suspended inner arcs,
 * twelve energy conductors, engraved symbols, energy field.
 *
 * Activation is driven by ActivationSequence (timed, deterministic):
 * states advance automatically and emit staged visual/audio events.
 * The opening uses the custom portal shader while charging/active.
 */
export class GatewayStructure {
  private sm = new GatewayStateMachine();
  private seq: ActivationSequence;
  private root!: Vector3;
  private fieldDisc: ReturnType<typeof MeshBuilder.CreateDisc> | null = null;
  private energyMat!: StandardMaterial;
  private portalMat: ReturnType<typeof createPortalMaterial> | null = null;
  private portalCtrl: PortalShaderController | null = null;
  private conductors: ReturnType<typeof MeshBuilder.CreateBox>[] = [];
  private glyphs: ReturnType<typeof MeshBuilder.CreateBox>[] = [];
  private light!: PointLight;
  private time = 0;
  private audio: AudioHooks | null;

  private quality: PortalQuality;
  private options: GatewayStructureOptions;

  constructor(private scene: Scene, options: GatewayStructureOptions = {}) {
    this.options = options;
    this.audio = options.audio ?? null;
    this.quality = options.quality ?? 'medium';
    this.seq = new ActivationSequence((to) => this.sm.transition(to), {
      symbolCount: options.addressSymbols?.length ?? 0,
    });
    this.seq.onEvent = (e) => this.onActivationEvent(e);
  }

  get state() {
    return this.sm.state;
  }

  get center(): Vector3 {
    // Ground-level gateway position. The traversal detector uses this as the
    // portal-plane centre: a walking player (eye ~0.9-1.7 m) stays inside the
    // detector disc (radius 3.8) while the ring centre at y≈4.8 would not.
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

    // --- Engraved symbol band: real alphabet glyphs as emissive plates ---
    const symbolCount = Math.min(SYMBOL_GLYPHS.length, 24);
    for (let i = 0; i < symbolCount; i++) {
      const a = (i / symbolCount) * Math.PI * 2;
      const glyph = MeshBuilder.CreateBox(`gwGlyph_${i}`, { width: 0.18, height: 0.3, depth: 0.06 }, scene);
      glyph.position.set(center.x + Math.cos(a) * (R + 0.62), center.y + Math.sin(a) * (R + 0.62), center.z - 0.75);
      glyph.rotation.z = a;
      glyph.material = matSymbol;
      this.glyphs.push(glyph);
    }

    // --- Base plinth ---
    const plinth = MeshBuilder.CreateBox('gwPlinth', { width: 11, height: 0.6, depth: 3.4 }, scene);
    plinth.position.set(center.x, 0.3, center.z);
    plinth.material = matDark;
    plinth.checkCollisions = true;

    // --- Portal surface: custom shader disc, hidden until charging ---
    this.portalMat = createPortalMaterial(scene, this.quality);
    this.portalCtrl = new PortalShaderController(this.portalMat);
    const disc = MeshBuilder.CreateDisc('gwField', { radius: R - 0.7, tessellation: 48 }, scene);
    disc.position = center;
    disc.material = this.portalMat;
    disc.isVisible = false;
    this.fieldDisc = disc;

    // --- State light ---
    this.light = new PointLight('gwLight', center.add(new Vector3(0, 0, 1.5)), scene);
    this.light.intensity = 0;
    this.light.diffuse = new Color3(0.3, 0.8, 1.0);
    this.light.range = 20;
  }

  /** Begin the timed activation sequence (E-key / pedestal interaction). */
  startActivation(): boolean {
    if (this.sm.state !== 'idle' && this.sm.state !== 'offline') return false;
    if (this.sm.state === 'offline') this.sm.transition('idle');
    this.seq.start();
    this.audio?.play('ui_blip');
    return true;
  }

  /** Abort activation (fault state + audio). */
  abortActivation(): void {
    this.seq.abort();
    this.audio?.play('gateway_fault');
  }

  /** The address currently being activated, glyph-formatted (for HUD). */
  get addressText(): string {
    return formatAddress(this.options.addressSymbols ?? []);
  }

  private onActivationEvent(e: ActivationEvent): void {
    switch (e.kind) {
      case 'state':
        this.onState(e.state);
        break;
      case 'symbol': {
        // Light glyph plates as address symbols are entered.
        const lit = e.index + 1;
        for (let i = 0; i < this.glyphs.length; i++) {
          const g = this.glyphs[i];
          const on = i < lit;
          g.scaling.z = on ? 1.6 : 1.0;
        }
        this.audio?.play('ui_blip');
        break;
      }
      case 'energy': {
        // Charge level drives conductor pulse and light.
        this.light.intensity = 5 + e.level * 35;
        break;
      }
      case 'field': {
        if (this.fieldDisc) this.fieldDisc.isVisible = e.progress > 0.05;
        break;
      }
      case 'done':
        this.audio?.play(e.success ? 'gateway_activate' : 'gateway_fault');
        if (!e.success) this.onState('fault');
        break;
    }
  }

  private onState(state: string): void {
    const active = state === 'active';
    const charging = state === 'charging' || state === 'connecting';
    if (this.fieldDisc) this.fieldDisc.isVisible = charging || active;
    this.light.intensity = active ? 40 : charging ? 15 : state === 'fault' ? 2 : 0;
    this.energyMat.emissiveColor = active
      ? new Color3(0.2, 0.9, 1.0)
      : state === 'fault'
        ? new Color3(0.9, 0.2, 0.2)
        : new Color3(0.6, 0.3, 0.9);
    if (active) this.audio?.play('gateway_hum');
  }

  update(dt: number): void {
    this.time += dt;
    this.seq.update(dt);
    this.portalCtrl?.update(dt);

    // Camera position for the portal fresnel term.
    if (this.portalMat) {
      const cam = this.scene.activeCamera;
      if (cam) this.portalMat.setVector3('cameraPosition', cam.position);
    }

    // Pulse conductors while energized.
    const s = this.sm.state;
    if (s === 'charging' || s === 'connecting' || s === 'active') {
      for (let i = 0; i < this.conductors.length; i++) {
        const c = this.conductors[i];
        const scale = 1 + 0.3 * Math.sin(this.time * 6 + i * 0.52);
        c.scaling.setAll(scale);
      }
    }
  }

  /** Dispose all meshes, materials and lights this structure created. */
  dispose() {
    this.seq.onEvent = null;
    for (const m of this.scene.meshes.slice()) {
      if (m.name.startsWith('gw')) m.dispose();
    }
    for (const mat of this.scene.materials.slice()) {
      if (mat.name.startsWith('gw') || mat.name === 'gateboundPortal') mat.dispose();
    }
    for (const l of this.scene.lights.slice()) {
      if (l.name.startsWith('gw')) l.dispose();
    }
    this.portalCtrl = null;
    this.portalMat = null;
    this.conductors = [];
    this.glyphs = [];
    this.fieldDisc = null;
  }
}
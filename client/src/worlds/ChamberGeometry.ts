import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { SpotLight } from '@babylonjs/core/Lights/spotLight';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';

export interface ChamberLayout {
  spawn: Vector3;
  gatewayPosition: Vector3;
  /** Shadows for the key light. Caller must dispose() with the world. */
  shadowGenerator: ShadowGenerator;
}

/**
 * Phase 1: underground gateway chamber — military installation interior.
 * Procedural geometry: floor, walls, ceiling, columns, light fixtures,
 * crates, pipes, blast door frame, observation window, control pedestal.
 * Units: meters. Y-up. Gateway hall centered at origin, facing +Z.
 */
export function buildChamberGeometry(scene: Scene): ChamberLayout {
  // --- Lighting ---
  const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), scene);
  hemi.intensity = 0.6;
  hemi.diffuse = new Color3(0.7, 0.8, 0.95);
  hemi.groundColor = new Color3(0.1, 0.1, 0.13);

  // Key light over the gateway.
  const keyLight = new SpotLight(
    'gatewayKey',
    new Vector3(0, 7.5, -6),
    new Vector3(0, -0.6, 0.8),
    Math.PI / 2.2,
    8,
    scene,
  );
  keyLight.intensity = 6;
  keyLight.diffuse = new Color3(0.85, 0.92, 1.0);

  const shadowGenerator = new ShadowGenerator(1024, keyLight);
  shadowGenerator.useBlurExponentialShadowMap = true;
  shadowGenerator.blurKernel = 16;

  // --- Materials ---
  const matFloor = makeMaterial(scene, 'floor', new Color3(0.16, 0.17, 0.19), 0.15, 0.85);
  const matWall = makeMaterial(scene, 'wall', new Color3(0.22, 0.23, 0.26), 0.1, 0.9);
  const matWallDark = makeMaterial(scene, 'wallDark', new Color3(0.12, 0.13, 0.16), 0.1, 0.9);
  const matMetal = makeMaterial(scene, 'metal', new Color3(0.35, 0.37, 0.4), 0.85, 0.35);
  const matCrate = makeMaterial(scene, 'crate', new Color3(0.3, 0.28, 0.2), 0.2, 0.8);
  const matEmissiveCyan = makeEmissive(scene, 'emCyan', new Color3(0.2, 0.8, 1.0));
  const matEmissiveAmber = makeEmissive(scene, 'emAmber', new Color3(1.0, 0.65, 0.15));
  const matPipe = makeMaterial(scene, 'pipe', new Color3(0.28, 0.3, 0.32), 0.7, 0.5);

  // --- Room shell ---
  // Main hall: 24m wide (X), 30m deep (Z), 9m high. Floor at y=0.
  const floor = MeshBuilder.CreateGround('floor', { width: 24, height: 30 }, scene);
  floor.material = matFloor;
  floor.checkCollisions = true;
  floor.receiveShadows = true;
  floor.position.z = 0;

  const ceiling = MeshBuilder.CreateGround('ceiling', { width: 24, height: 30 }, scene);
  ceiling.position.y = 9;
  ceiling.material = matWallDark;

  makeWall(scene, 'wallBack', 24, 9, new Vector3(0, 4.5, -15), 0, matWall);
  makeWall(scene, 'wallFront', 24, 9, new Vector3(0, 4.5, 15), Math.PI, matWall);
  makeWall(scene, 'wallLeft', 30, 9, new Vector3(-12, 4.5, 0), Math.PI / 2, matWall);
  makeWall(scene, 'wallRight', 30, 9, new Vector3(12, 4.5, 0), -Math.PI / 2, matWall);

  // --- Columns along the hall (with variation) ---
  for (let i = 0; i < 4; i++) {
    const z = -10 + i * 6.5;
    for (const x of [-9.5, 9.5]) {
      const col = MeshBuilder.CreateCylinder(`col_${x}_${i}`, { diameter: 1.1, height: 9, tessellation: 12 }, scene);
      col.position.set(x, 4.5, z);
      col.material = matMetal;
      col.checkCollisions = true;
      shadowGenerator.addShadowCaster(col);
      // Base and capital rings for architectural detail.
      const base = MeshBuilder.CreateCylinder(`colBase_${x}_${i}`, { diameter: 1.5, height: 0.4, tessellation: 12 }, scene);
      base.position.set(x, 0.2, z);
      base.material = matWallDark;
      const cap = MeshBuilder.CreateCylinder(`colCap_${x}_${i}`, { diameter: 1.4, height: 0.3, tessellation: 12 }, scene);
      cap.position.set(x, 8.8, z);
      cap.material = matWallDark;
    }
  }

  // --- Ceiling light fixtures (emissive strips + point lights) ---
  for (let i = 0; i < 5; i++) {
    const z = -12 + i * 6;
    const strip = MeshBuilder.CreateBox(`lightStrip_${i}`, { width: 6, height: 0.08, depth: 0.4 }, scene);
    strip.position.set(0, 8.9, z);
    strip.material = matEmissiveCyan;
    const pl = new PointLight(`ceilLight_${i}`, new Vector3(0, 8.4, z), scene);
    pl.intensity = 0.9;
    pl.diffuse = new Color3(0.75, 0.85, 1.0);
    pl.range = 14;
  }

  // --- Wall paneling detail: recessed dark panels + amber warning lights ---
  for (let i = 0; i < 6; i++) {
    const z = -12.5 + i * 5;
    for (const side of [-1, 1]) {
      const panel = MeshBuilder.CreateBox(`panel_${side}_${i}`, { width: 0.1, height: 3.2, depth: 3.4 }, scene);
      panel.position.set(side * 11.9, 3.2, z);
      panel.material = matWallDark;
      const warn = MeshBuilder.CreateBox(`warn_${side}_${i}`, { width: 0.06, height: 0.12, depth: 0.5 }, scene);
      warn.position.set(side * 11.82, 5.4, z);
      warn.material = matEmissiveAmber;
    }
  }

  // --- Equipment crates (stacked, varied scale/rotation) ---
  const crateSpots: Array<[number, number, number, number]> = [
    [-10.5, 0.6, -13, 1.2], [-10.4, 1.7, -13.2, 0.9], [-9.2, 0.5, -13.4, 1.0],
    [10.6, 0.6, 12.8, 1.2], [10.5, 1.6, 13.0, 0.8], [9.4, 0.45, 13.3, 0.9],
    [-10.8, 0.5, 8, 1.0], [10.9, 0.55, -4, 1.1],
  ];
  crateSpots.forEach(([x, y, z, s], i) => {
    const crate = MeshBuilder.CreateBox(`crate_${i}`, { size: s * 1.2 }, scene);
    crate.position.set(x, y, z);
    crate.rotation.y = (i * 0.37) % 0.5;
    crate.material = matCrate;
    crate.checkCollisions = true;
    shadowGenerator.addShadowCaster(crate);
  });

  // --- Pipes running along the upper walls ---
  for (const side of [-1, 1]) {
    for (let p = 0; p < 3; p++) {
      const pipe = MeshBuilder.CreateCylinder(`pipe_${side}_${p}`, { diameter: 0.18 + p * 0.06, height: 29, tessellation: 8 }, scene);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(side * 11.6, 7.2 + p * 0.45, 0);
      pipe.material = matPipe;
    }
  }

  // --- Blast door frame at the front wall (gateway beyond it, phase 2) ---
  const doorFrame = MeshBuilder.CreateBox('doorFrame', { width: 6, height: 5.5, depth: 0.6 }, scene);
  doorFrame.position.set(0, 2.75, 14.6);
  doorFrame.material = matMetal;
  doorFrame.checkCollisions = true;
  const doorGlow = MeshBuilder.CreateBox('doorGlow', { width: 5.2, height: 4.8, depth: 0.1 }, scene);
  doorGlow.position.set(0, 2.6, 14.25);
  doorGlow.material = matEmissiveCyan;

  // --- Observation window (right wall) ---
  const windowGlass = MeshBuilder.CreateBox('obsWindow', { width: 0.05, height: 2.2, depth: 6 }, scene);
  windowGlass.position.set(11.85, 3.0, 4);
  const matGlass = makeMaterial(scene, 'glass', new Color3(0.05, 0.1, 0.15), 0.9, 0.1);
  matGlass.alpha = 0.55;
  windowGlass.material = matGlass;

  // --- Control pedestal near the gateway (interactive, phase 2) ---
  const pedestal = MeshBuilder.CreateCylinder('pedestal', { diameterTop: 0.5, diameterBottom: 0.7, height: 1.1, tessellation: 8 }, scene);
  pedestal.position.set(0, 0.55, -6.5);
  pedestal.material = matMetal;
  pedestal.checkCollisions = true;
  const pedestalScreen = MeshBuilder.CreateBox('pedestalScreen', { width: 0.55, height: 0.35, depth: 0.05 }, scene);
  pedestalScreen.position.set(0, 1.15, -6.5);
  pedestalScreen.rotation.x = -0.5;
  pedestalScreen.material = matEmissiveCyan;

  // Gateway position: center of the hall's north end.
  const gatewayPosition = new Vector3(0, 0, -10);
  const spawn = new Vector3(0, 1.75, 10);

  return { spawn, gatewayPosition, shadowGenerator };
}

function makeMaterial(scene: Scene, name: string, color: Color3, metallic: number, roughness: number): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = color;
  mat.specularColor = new Color3(metallic, metallic, metallic);
  mat.specularPower = 16 + (1 - roughness) * 96;
  return mat;
}

function makeEmissive(scene: Scene, name: string, color: Color3): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = Color3.Black();
  mat.emissiveColor = color;
  mat.disableLighting = true;
  return mat;
}

function makeWall(scene: Scene, name: string, width: number, height: number, pos: Vector3, rotY: number, mat: StandardMaterial) {
  const wall = MeshBuilder.CreateBox(name, { width, height, depth: 0.3 }, scene);
  wall.position = pos;
  wall.rotation.y = rotY;
  wall.material = mat;
  wall.checkCollisions = true;
  return wall;
}
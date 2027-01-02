/**
 * Active gateway portal shader (GAME_DESIGN §8.3): custom animated surface
 * with layered procedural noise, flowing energy, fresnel edge glow, depth
 * fading and expanding ripples. Cyan/violet/white palette.
 *
 * Implemented as a Babylon ShaderMaterial fed through Effect.ShadersStore,
 * which Babylon 7 renders on WebGL2 natively and converts for WebGPU.
 * Quality levels scale the noise octaves (scalable shader quality setting).
 */
import { Effect } from '@babylonjs/core/Materials/effect';
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import type { Scene } from '@babylonjs/core/scene';
import '@babylonjs/core/Engines/engine';

export type PortalQuality = 'low' | 'medium' | 'high';

const QUALITY_OCTAVES: Record<PortalQuality, number> = { low: 2, medium: 4, high: 6 };

export const PORTAL_SHADER_NAME = 'gateboundPortal';

const VERTEX = /* glsl */ `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat4 worldViewProjection;
uniform mat4 world;
varying vec3 vPositionW;
varying vec3 vNormalW;
varying vec2 vUV;
void main(void) {
  vec4 posW = world * vec4(position, 1.0);
  vPositionW = posW.xyz;
  vNormalW = normalize(mat3(world) * normal);
  vUV = uv;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec3 vPositionW;
varying vec3 vNormalW;
varying vec2 vUV;
uniform float time;
uniform vec3 cameraPosition;
uniform float octaves;
uniform vec3 energyColorA;
uniform vec3 energyColorB;
uniform vec3 energyColorC;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= octaves) break;
    sum += amp * noise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

void main(void) {
  // Disc-local coordinates: uv is [0,1] across the disc; centre at 0.5.
  vec2 c = vUV - 0.5;
  float r = length(c) * 2.0;          // 0 centre → 1 rim
  float ang = atan(c.y, c.x);

  // Flowing energy: fbm scrolling around and through the disc.
  vec2 flow = vec2(ang * 1.5 + time * 0.35, r * 3.0 - time * 0.9);
  float n = fbm(flow);
  float n2 = fbm(flow * 1.7 + vec2(n * 1.3, -time * 0.2));

  // Expanding interaction ripples from the centre.
  float ripple = sin(r * 14.0 - time * 4.0) * 0.5 + 0.5;
  ripple *= smoothstep(1.0, 0.15, r);

  // Fresnel: glancing angles glow (edge distortion feel on a flat disc).
  vec3 viewDir = normalize(cameraPosition - vPositionW);
  float fres = pow(1.0 - abs(dot(viewDir, normalize(vNormalW))), 2.0);

  // Depth-based fading: centre reads as a deep well, rim as bright energy.
  float depth = smoothstep(1.0, 0.0, r);
  vec3 col = mix(energyColorA, energyColorB, n2);
  col = mix(col, energyColorC, ripple * 0.6 + fres * 0.8);
  col *= 0.55 + 0.45 * n;
  col += energyColorC * pow(fres, 3.0) * 1.5;

  // Alpha: transparent well in the middle, denser near the rim, soft edge.
  float alpha = mix(0.25, 0.9, depth) * (0.6 + 0.4 * n) + fres * 0.3;
  alpha *= smoothstep(1.05, 0.92, r); // soften the hard disc edge

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`;

let registered = false;

/** Register the GLSL in the Babylon shader store (idempotent). */
export function registerPortalShader(): void {
  if (registered) return;
  Effect.ShadersStore[`${PORTAL_SHADER_NAME}VertexShader`] = VERTEX;
  Effect.ShadersStore[`${PORTAL_SHADER_NAME}FragmentShader`] = FRAGMENT;
  registered = true;
}

/** Create the portal material for a scene. Call registerPortalShader() first. */
export function createPortalMaterial(scene: Scene, quality: PortalQuality = 'medium'): ShaderMaterial {
  registerPortalShader();
  const mat = new ShaderMaterial(
    PORTAL_SHADER_NAME,
    scene,
    { vertex: PORTAL_SHADER_NAME, fragment: PORTAL_SHADER_NAME },
    {
      attributes: ['position', 'normal', 'uv'],
      uniforms: ['world', 'worldViewProjection', 'time', 'cameraPosition', 'octaves', 'energyColorA', 'energyColorB', 'energyColorC'],
    },
  );
  mat.setFloat('time', 0);
  mat.setFloat('octaves', QUALITY_OCTAVES[quality]);
  mat.setColor3('energyColorA', new Color3(0.05, 0.35, 0.55)); // deep cyan
  mat.setColor3('energyColorB', new Color3(0.45, 0.15, 0.75)); // violet
  mat.setColor3('energyColorC', new Color3(0.75, 0.95, 1.0)); // white-cyan
  mat.alpha = 0.999; // enable blending; fragment controls per-pixel alpha
  mat.backFaceCulling = false;
  return mat;
}

/** Drives the portal material's time uniform once per frame. */
export class PortalShaderController {
  private time = 0;
  constructor(private mat: ShaderMaterial) {}

  update(dt: number): void {
    this.time += dt;
    this.mat.setFloat('time', this.time);
  }

  setQuality(quality: PortalQuality): void {
    this.mat.setFloat('octaves', QUALITY_OCTAVES[quality]);
  }

  dispose(): void {
    this.mat.dispose();
  }
}
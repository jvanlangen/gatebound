/**
 * Deterministic seeded noise for terrain generation.
 * Pure logic — unit-testable. Same seed always yields the same heights.
 */

/** Mulberry32-style integer hash → [0,1). */
function hash2(x: number, y: number, seed: number): number {
  let h = seed ^ (Math.imul(x, 374761393) + Math.imul(y, 668265263));
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value noise in [0,1]. */
export function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const tx = smooth(x - xi);
  const ty = smooth(y - yi);
  const v00 = hash2(xi, yi, seed);
  const v10 = hash2(xi + 1, yi, seed);
  const v01 = hash2(xi, yi + 1, seed);
  const v11 = hash2(xi + 1, yi + 1, seed);
  const a = v00 + (v10 - v00) * tx;
  const b = v01 + (v11 - v01) * tx;
  return a + (b - a) * ty;
}

/** Fractal Brownian motion in [0,1], `octaves` layers. */
export function fbm(x: number, y: number, seed: number, octaves = 4, lacunarity = 2, gain = 0.5): number {
  let amp = 1;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, seed + i * 1013);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

/**
 * Desert dune heightfield height at world (x,z), in meters above base.
 * Dunes: ridged sine-ish fbm; deterministic for a given seed.
 */
export function duneHeight(x: number, z: number, seed: number, heightScale: number): number {
  const s = 0.012; // dune frequency
  const base = fbm(x * s, z * s, seed, 4);
  const ridged = 1 - Math.abs(2 * fbm(x * s * 0.5 + 100, z * s * 0.5 - 50, seed + 77, 3) - 1);
  return (base * 0.6 + ridged * 0.4) * heightScale;
}
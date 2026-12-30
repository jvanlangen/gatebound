import { describe, it, expect } from 'vitest';
import { valueNoise, fbm, duneHeight } from '../src/worlds/noise';

describe('seeded noise', () => {
  it('value noise is deterministic for a seed', () => {
    expect(valueNoise(1.5, 2.5, 42)).toBe(valueNoise(1.5, 2.5, 42));
  });

  it('value noise stays in [0,1]', () => {
    for (let i = 0; i < 200; i++) {
      const v = valueNoise(i * 0.37, i * 0.91, 7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('different seeds give different fields', () => {
    expect(valueNoise(3, 4, 1)).not.toBe(valueNoise(3, 4, 2));
  });

  it('fbm stays in [0,1]', () => {
    for (let i = 0; i < 100; i++) {
      const v = fbm(i * 0.11, i * 0.23, 99, 4);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('dune height scales with heightScale and is deterministic', () => {
    const h1 = duneHeight(10, 20, 482938, 65);
    const h2 = duneHeight(10, 20, 482938, 65);
    expect(h1).toBe(h2);
    expect(duneHeight(10, 20, 482938, 130)).toBeCloseTo(h1 * 2, 5);
  });
});
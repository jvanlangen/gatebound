import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validatePlanet, validatePlanetSet, formatAddress } from '../src/content/planetSchema';

function loadPlanet(id: string) {
  return JSON.parse(readFileSync(resolve(__dirname, `../../content/planets/${id}/planet.json`), 'utf-8'));
}

describe('planet content validation', () => {
  it('accepts the shipped khepra definition', () => {
    const r = validatePlanet(loadPlanet('khepra'));
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it('accepts the shipped earth-hq definition', () => {
    const r = validatePlanet(loadPlanet('earth-hq'));
    expect(r.ok).toBe(true);
  });

  it('rejects a planet with a bad address length', () => {
    const p = loadPlanet('khepra');
    p.gateways[0].address = [1, 2, 3];
    const r = validatePlanet(p);
    expect(r.ok).toBe(false);
    expect(r.errors.some((e) => e.includes('address'))).toBe(true);
  });

  it('rejects duplicate addresses across the planet set', () => {
    const a = loadPlanet('khepra');
    const b = loadPlanet('earth-hq');
    b.id = 'khepra-clone';
    // Force the same gateway address as khepra to trigger the duplicate check.
    b.gateways[0].address = a.gateways[0].address;
    const r = validatePlanetSet([a, b]);
    expect(r.ok).toBe(false);
    expect(r.errors.some((e) => e.includes('duplicate gateway address'))).toBe(true);
  });

  it('rejects out-of-range address symbols', () => {
    const p = loadPlanet('khepra');
    p.gateways[0].address = [4, 17, 8, 29, 11, 999, 2];
    const r = validatePlanet(p);
    expect(r.ok).toBe(false);
  });

  it('formats addresses for display', () => {
    expect(formatAddress([4, 17, 8, 29, 11, 6, 2])).toBe('04-17-08-29-11-06-02');
  });
});
/**
 * Planet content schema + validation (GAME_DESIGN §9).
 * Pure logic: no Babylon dependency, unit-tested under Vitest.
 * A planet is a self-contained content package: content/planets/<id>/planet.json
 */

export interface PlanetAtmosphere {
  breathable: boolean;
  temperature: number;
  fogDensity: number;
  skyPreset: string;
}

export interface PlanetTerrain {
  generator: string;
  heightScale: number;
  material: string;
}

export interface PlanetGatewayDef {
  id: string;
  address: number[];
  position: [number, number, number];
  rotation?: [number, number, number];
}

export interface PlanetDefinition {
  schemaVersion: number;
  id: string;
  displayName: string;
  classification: string;
  seed: number;
  worldSize: number;
  gravity: number;
  atmosphere: PlanetAtmosphere;
  terrain: PlanetTerrain;
  weather: { presets: string[] };
  gateways: PlanetGatewayDef[];
  spawnTables: string[];
  locations: string[];
  maxPlayersPerInstance: number;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

const ADDRESS_LENGTH = 7; // 6 location symbols + 1 routing symbol (GAME_DESIGN §8.1)
const ADDRESS_SYMBOL_MAX = 63;

/** Validate a single planet definition. Returns all errors found. */
export function validatePlanet(p: unknown, allIds: Set<string> = new Set(), allAddresses: Set<string> = new Set()): ValidationResult {
  const errors: string[] = [];
  if (typeof p !== 'object' || p === null) {
    return { ok: false, errors: ['planet definition is not an object'] };
  }
  const d = p as Record<string, unknown>;

  if (d.schemaVersion !== 1) errors.push(`schemaVersion must be 1, got ${String(d.schemaVersion)}`);
  if (typeof d.id !== 'string' || !/^[a-z][a-z0-9_-]*$/.test(d.id)) errors.push(`invalid id: ${String(d.id)}`);
  if (typeof d.displayName !== 'string' || !d.displayName) errors.push('displayName required');
  if (typeof d.classification !== 'string') errors.push('classification required');
  if (typeof d.seed !== 'number' || !Number.isInteger(d.seed)) errors.push('seed must be an integer');
  if (typeof d.worldSize !== 'number' || d.worldSize <= 0) errors.push('worldSize must be positive');
  if (typeof d.gravity !== 'number' || d.gravity <= 0) errors.push('gravity must be positive');

  const atm = d.atmosphere as PlanetAtmosphere | undefined;
  if (!atm || typeof atm.breathable !== 'boolean') errors.push('atmosphere.breathable required');
  if (atm && typeof atm.fogDensity !== 'number') errors.push('atmosphere.fogDensity required');

  const terr = d.terrain as PlanetTerrain | undefined;
  if (!terr || typeof terr.heightScale !== 'number') errors.push('terrain.heightScale required');

  const gws = d.gateways as PlanetGatewayDef[] | undefined;
  if (!Array.isArray(gws)) {
    errors.push('gateways must be an array');
  } else {
    const localIds = new Set<string>();
    gws.forEach((gw, i) => {
      if (typeof gw.id !== 'string' || !gw.id) errors.push(`gateways[${i}].id required`);
      if (localIds.has(gw.id)) errors.push(`duplicate gateway id ${gw.id}`);
      localIds.add(gw.id);
      if (!Array.isArray(gw.address) || gw.address.length !== ADDRESS_LENGTH) {
        errors.push(`gateways[${i}].address must have ${ADDRESS_LENGTH} symbols`);
      } else {
        if (gw.address.some((s) => !Number.isInteger(s) || s < 0 || s > ADDRESS_SYMBOL_MAX)) {
          errors.push(`gateways[${i}].address symbols must be integers 0..${ADDRESS_SYMBOL_MAX}`);
        }
        const key = gw.address.join(':');
        if (allAddresses.has(key)) errors.push(`duplicate gateway address ${key} (gateway ${gw.id})`);
        allAddresses.add(key);
      }
      if (!Array.isArray(gw.position) || gw.position.length !== 3 || gw.position.some((v) => typeof v !== 'number')) {
        errors.push(`gateways[${i}].position must be [x,y,z]`);
      }
    });
  }

  if (!Array.isArray(d.locations)) errors.push('locations must be an array');
  if (typeof d.maxPlayersPerInstance !== 'number' || d.maxPlayersPerInstance <= 0) {
    errors.push('maxPlayersPerInstance must be positive');
  }

  return { ok: errors.length === 0, errors };
}

/** Validate a set of planets for cross-package uniqueness (ids and addresses). */
export function validatePlanetSet(planets: unknown[]): ValidationResult {
  const errors: string[] = [];
  const ids = new Set<string>();
  const addresses = new Set<string>();
  planets.forEach((p, i) => {
    const r = validatePlanet(p, ids, addresses);
    if (!r.ok) errors.push(...r.errors.map((e) => `planet[${i}]: ${e}`));
  });
  return { ok: errors.length === 0, errors };
}

/** Format an address as symbol glyphs for display (original alphabet placeholder: index-based). */
export function formatAddress(address: number[]): string {
  return address.map((s) => s.toString().padStart(2, '0')).join('-');
}
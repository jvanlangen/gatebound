/**
 * Gateway address book (GAME_DESIGN §8.1): tracks known/discovered gateway
 * addresses so players can select destinations from a list instead of typing
 * raw symbols. Pure logic — no Babylon dependency, unit-tested.
 *
 * An address is a sequence of symbol indices (see symbolAlphabet.ts).
 * Uniqueness is global across all planets: the same address may only resolve
 * to one destination gateway.
 */

export interface AddressEntry {
  /** Human label shown in the destination list (e.g. "Khepra — primary gate"). */
  label: string;
  /** Planet the destination gateway belongs to. */
  planetId: string;
  /** Gateway id within that planet. */
  gatewayId: string;
  /** Symbol indices of the address. */
  address: number[];
  /** How the player learned this address. */
  source: 'seed' | 'discovered' | 'manual';
}

export class AddressBook {
  private entries: AddressEntry[] = [];
  private byKey = new Map<string, AddressEntry>();

  private static key(address: readonly number[]): string {
    return address.join(':');
  }

  /** Number of known entries. */
  get size(): number {
    return this.entries.length;
  }

  /**
   * Register an address. Rejects duplicates (same symbol sequence) unless the
   * existing entry is replaced. Returns true when the entry was added.
   */
  add(entry: AddressEntry): boolean {
    const key = AddressBook.key(entry.address);
    if (this.byKey.has(key)) return false;
    this.byKey.set(key, entry);
    this.entries.push(entry);
    return true;
  }

  /** Look up an entry by address (order-insensitive compare of the sequence). */
  find(address: readonly number[]): AddressEntry | null {
    return this.byKey.get(AddressBook.key(address)) ?? null;
  }

  /** All entries known to the book, in registration order. */
  list(): readonly AddressEntry[] {
    return this.entries;
  }

  /** Entries for one planet. */
  listForPlanet(planetId: string): AddressEntry[] {
    return this.entries.filter((e) => e.planetId === planetId);
  }

  /** Mark an existing entry as discovered by the player (source upgrade only). */
  markDiscovered(address: readonly number[]): boolean {
    const entry = this.find(address);
    if (!entry) return false;
    if (entry.source === 'seed') entry.source = 'discovered';
    return true;
  }

  /** Remove an entry (e.g. journal reset). Returns true when removed. */
  remove(address: readonly number[]): boolean {
    const key = AddressBook.key(address);
    const entry = this.byKey.get(key);
    if (!entry) return false;
    this.byKey.delete(key);
    const i = this.entries.indexOf(entry);
    if (i >= 0) this.entries.splice(i, 1);
    return true;
  }

  clear(): void {
    this.entries = [];
    this.byKey.clear();
  }
}
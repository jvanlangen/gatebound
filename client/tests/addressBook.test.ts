import { describe, it, expect } from 'vitest';
import { AddressBook, type AddressEntry } from '../src/gateways/addressBook';

const entry = (over: Partial<AddressEntry> = {}): AddressEntry => ({
  label: 'Khepra — primary',
  planetId: 'khepra',
  gatewayId: 'khepra-primary',
  address: [4, 17, 8, 29, 11, 6, 2],
  source: 'seed',
  ...over,
});

describe('AddressBook', () => {
  it('adds entries and rejects duplicate addresses', () => {
    const book = new AddressBook();
    expect(book.add(entry())).toBe(true);
    expect(book.add(entry())).toBe(false); // same address sequence
    expect(book.size).toBe(1);
  });

  it('finds entries by address', () => {
    const book = new AddressBook();
    book.add(entry());
    expect(book.find([4, 17, 8, 29, 11, 6, 2])?.planetId).toBe('khepra');
    expect(book.find([1, 2, 3])).toBeNull();
  });

  it('lists per planet', () => {
    const book = new AddressBook();
    book.add(entry());
    book.add(entry({ planetId: 'earth-hq', gatewayId: 'hq-primary', address: [4, 17, 8, 29, 11, 6, 7] }));
    book.add(entry({ planetId: 'earth-hq', gatewayId: 'hq-secondary', address: [9, 9, 9, 9, 9, 9, 9] }));
    expect(book.listForPlanet('earth-hq').length).toBe(2);
    expect(book.listForPlanet('khepra').length).toBe(1);
    expect(book.list().length).toBe(3);
  });

  it('markDiscovered upgrades seed entries only', () => {
    const book = new AddressBook();
    book.add(entry());
    expect(book.markDiscovered([4, 17, 8, 29, 11, 6, 2])).toBe(true);
    expect(book.find([4, 17, 8, 29, 11, 6, 2])?.source).toBe('discovered');
    expect(book.markDiscovered([0, 0, 0, 0, 0, 0, 0])).toBe(false);
  });

  it('removes and clears', () => {
    const book = new AddressBook();
    book.add(entry());
    book.add(entry({ address: [1, 1, 1, 1, 1, 1, 1] }));
    expect(book.remove([4, 17, 8, 29, 11, 6, 2])).toBe(true);
    expect(book.remove([4, 17, 8, 29, 11, 6, 2])).toBe(false);
    expect(book.size).toBe(1);
    book.clear();
    expect(book.size).toBe(0);
    // After clear, the same address can be added again.
    expect(book.add(entry())).toBe(true);
  });
});
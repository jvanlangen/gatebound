import { describe, it, expect } from 'vitest';
import {
  ALPHABET_SIZE,
  MAX_SYMBOL,
  ADDRESS_LENGTH,
  SYMBOL_GLYPHS,
  glyphFor,
  indexForGlyph,
  isValidSymbol,
  isValidAddress,
  formatAddress,
  parseAddress,
} from '../src/gateways/symbolAlphabet';

describe('symbolAlphabet', () => {
  it('has 64 unique glyphs, one per symbol index', () => {
    expect(SYMBOL_GLYPHS.length).toBe(ALPHABET_SIZE);
    expect(new Set(SYMBOL_GLYPHS).size).toBe(ALPHABET_SIZE);
    SYMBOL_GLYPHS.forEach((g, i) => expect(indexForGlyph(g)).toBe(i));
  });

  it('validates symbol range', () => {
    expect(isValidSymbol(0)).toBe(true);
    expect(isValidSymbol(MAX_SYMBOL)).toBe(true);
    expect(isValidSymbol(-1)).toBe(false);
    expect(isValidSymbol(MAX_SYMBOL + 1)).toBe(false);
    expect(isValidSymbol(1.5)).toBe(false);
    expect(isValidSymbol(NaN)).toBe(false);
  });

  it('throws glyphFor on out-of-range', () => {
    expect(() => glyphFor(MAX_SYMBOL + 1)).toThrow(RangeError);
  });

  it('format/parse round-trips a 7-symbol address', () => {
    const address = [4, 17, 8, 29, 11, 6, 2];
    const text = formatAddress(address);
    expect(parseAddress(text)).toEqual(address);
  });

  it('parse accepts concatenated glyphs and rejects bad input', () => {
    const address = [0, 1, 2, 3, 4, 5, 63];
    const concatenated = address.map((s) => glyphFor(s)).join('');
    expect(parseAddress(concatenated)).toEqual(address);
    expect(parseAddress('')).toBeNull();
    expect(parseAddress('not glyphs at all')).toBeNull();
    expect(parseAddress(glyphFor(0))).toBeNull(); // wrong length
  });

  it('isValidAddress checks whole sequences', () => {
    expect(isValidAddress([0, 63, 0])).toBe(true);
    expect(isValidAddress([0, 64])).toBe(false);
    expect(isValidAddress([])).toBe(true); // vacuously true; length checked separately
  });

  it('default address length is 7 (6 location + 1 routing)', () => {
    expect(ADDRESS_LENGTH).toBe(7);
  });
});
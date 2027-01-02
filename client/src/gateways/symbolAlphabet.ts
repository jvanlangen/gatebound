/**
 * Original gateway symbol alphabet (GAME_DESIGN §8.1).
 *
 * Gateway addresses are sequences of symbols (default: 6 location symbols +
 * 1 routing symbol). Every symbol is an integer in [0, 63]; each integer maps
 * to exactly one glyph. The glyph set is an original dot-matrix script built
 * from Braille-pattern code points (U+2800..U+283F): visually alien, freely
 * renderable in any system font, and not tied to any real writing system.
 *
 * Pure logic — no Babylon dependency, unit-tested under Vitest.
 */

export const ALPHABET_SIZE = 64;
export const MAX_SYMBOL = ALPHABET_SIZE - 1;
/** Default address length per GAME_DESIGN §8.1 (6 location + 1 routing). */
export const ADDRESS_LENGTH = 7;

/** Glyph for symbol index i. Built once; order is significant (index == position). */
export const SYMBOL_GLYPHS: readonly string[] = Object.freeze(
  Array.from({ length: ALPHABET_SIZE }, (_, i) => String.fromCharCode(0x2800 + i)),
);

const glyphToIndex = new Map<string, number>(SYMBOL_GLYPHS.map((g, i) => [g, i]));

export function isValidSymbol(index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index <= MAX_SYMBOL;
}

/** Glyph char for a symbol index. Throws on out-of-range input. */
export function glyphFor(index: number): string {
  if (!isValidSymbol(index)) throw new RangeError(`symbol index out of range: ${index}`);
  return SYMBOL_GLYPHS[index];
}

/** Symbol index for a glyph char, or -1 when unknown. */
export function indexForGlyph(glyph: string): number {
  return glyphToIndex.get(glyph) ?? -1;
}

/** Validate a whole address (all symbols in range). */
export function isValidAddress(address: readonly number[]): boolean {
  return address.every(isValidSymbol);
}

/** Render an address as its glyph string (space-separated), e.g. for HUD/journal. */
export function formatAddress(address: readonly number[]): string {
  return address.map((s) => glyphFor(s)).join(' ');
}

/**
 * Parse a glyph string back to symbol indices.
 * Accepts glyphs separated by whitespace or concatenated without spaces.
 * Returns null when any character is not part of the alphabet, or when the
 * address has the wrong length (default ADDRESS_LENGTH).
 */
export function parseAddress(text: string, length: number = ADDRESS_LENGTH): number[] | null {
  const glyphs = [...text.replace(/\s+/g, '')];
  if (glyphs.length !== length) return null;
  const address: number[] = [];
  for (const glyph of glyphs) {
    const idx = indexForGlyph(glyph);
    if (idx < 0) return null;
    address.push(idx);
  }
  return address;
}
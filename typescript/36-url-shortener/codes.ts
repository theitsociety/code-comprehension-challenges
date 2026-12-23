/** Short codes: a counter written in base 36, so codes are short and never repeat. */

const RESERVED = new Set(['admin', 'api', 'login', 'stats']);

/** Digits 0-9, then a-z: 35 is "z", 36 is "10". */
export function encode(number: number): string {
  return number.toString(36);
}

/** 3-30 letters, digits or dashes, and not one of the site's own paths. */
export function isValidAlias(alias: string): boolean {
  return /^[a-z0-9-]{3,30}$/i.test(alias) && !RESERVED.has(alias.toLowerCase());
}

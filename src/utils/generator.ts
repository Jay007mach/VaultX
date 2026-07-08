export interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  excludeAmbiguous: boolean;
  pronounceable: boolean;
}

export const DEFAULT_GENERATOR_OPTIONS: GeneratorOptions = {
  length: 16,
  upper: true,
  lower: true,
  numbers: true,
  symbols: true,
  excludeSimilar: false,
  excludeAmbiguous: false,
  pronounceable: false,
};

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?/|~";
const SIMILAR = new Set("il1Lo0O");
const AMBIGUOUS = new Set("{}[]()/\\'\"`~,;:.<>|");
const CONSONANTS = "bcdfghjkmnpqrstvwxz";
const VOWELS = "aeiouy";

function randomInt(max: number): number {
  if (max <= 0) return 0;
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let v: number;
  do {
    crypto.getRandomValues(buf);
    v = buf[0];
  } while (v >= limit);
  return v % max;
}

const pick = (s: string): string => s[randomInt(s.length)];

function shuffle(chars: string[]): string[] {
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars;
}

function filterSet(set: string, o: GeneratorOptions): string {
  return [...set]
    .filter(c => !(o.excludeSimilar && SIMILAR.has(c)) && !(o.excludeAmbiguous && AMBIGUOUS.has(c)))
    .join("");
}

export function buildPool(o: GeneratorOptions): string {
  let pool = "";
  if (o.lower) pool += filterSet(LOWER, o);
  if (o.upper) pool += filterSet(UPPER, o);
  if (o.numbers) pool += filterSet(NUMBERS, o);
  if (o.symbols) pool += filterSet(SYMBOLS, o);
  return pool;
}

function pronounceablePassword(o: GeneratorOptions): string {
  let out = "";
  while (out.length < o.length) {
    let syllable = pick(CONSONANTS) + pick(VOWELS);
    if (randomInt(2) === 1) syllable += pick(CONSONANTS);
    if (o.upper && randomInt(3) === 0) syllable = syllable[0].toUpperCase() + syllable.slice(1);
    out += syllable;
    if (o.numbers && randomInt(3) === 0 && out.length < o.length) out += pick(NUMBERS);
    if (o.symbols && randomInt(4) === 0 && out.length < o.length) out += pick("!@#$%&*-_+?");
  }
  return out.slice(0, o.length);
}

export function generatePassword(o: GeneratorOptions): string {
  if (o.pronounceable) return pronounceablePassword(o);
  const pool = buildPool(o);
  if (!pool) return "";
  const required: string[] = [];
  const sets: Array<[boolean, string]> = [
    [o.lower, LOWER],
    [o.upper, UPPER],
    [o.numbers, NUMBERS],
    [o.symbols, SYMBOLS],
  ];
  for (const [enabled, set] of sets) {
    if (!enabled) continue;
    const filtered = filterSet(set, o);
    if (filtered) required.push(pick(filtered));
  }
  const chars = required.slice(0, o.length);
  while (chars.length < o.length) chars.push(pick(pool));
  return shuffle(chars).join("");
}

export function estimateEntropy(password: string, o: GeneratorOptions): number {
  if (!password) return 0;
  if (o.pronounceable) return Math.round(password.length * 3.2);
  const pool = buildPool(o);
  return Math.round(password.length * Math.log2(Math.max(2, pool.length)));
}

export function entropyOf(password: string): number {
  if (!password) return 0;
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 30;
  return Math.round(password.length * Math.log2(Math.max(2, pool)));
}

export function estimateCrackSeconds(entropyBits: number): number {
  return Math.pow(2, entropyBits) / 1e10;
}

import CryptoJS from "crypto-js";

export const PBKDF2_ITERATIONS = 10000;

export function randomHex(bytes: number): string {
  return CryptoJS.lib.WordArray.random(bytes).toString(CryptoJS.enc.Hex);
}

export function deriveKey(password: string, saltHex: string): string {
  const salt = CryptoJS.enc.Hex.parse(saltHex);
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: PBKDF2_ITERATIONS,
    hasher: CryptoJS.algo.SHA256,
  }).toString(CryptoJS.enc.Hex);
}

export function encrypt(plain: string, keyHex: string): string {
  return CryptoJS.AES.encrypt(plain, keyHex).toString();
}

export function decrypt(cipher: string, keyHex: string): string | null {
  try {
    const bytes = CryptoJS.AES.decrypt(cipher, keyHex);
    const text = bytes.toString(CryptoJS.enc.Utf8);
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

/**
 * Exact TypeScript port of LibDeflate:EncodeForPrint / LibDeflate:DecodeForPrint
 * (EllesmereUI/Libs/LibDeflate/LibDeflate.lua lines 3165-3417)
 */

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789()";

const CHAR_TO_6BIT = new Int8Array(128).fill(-1);
for (let i = 0; i < 64; i++) {
  CHAR_TO_6BIT[ALPHABET.charCodeAt(i)] = i;
}

export function encodeForPrint(bytes: Uint8Array): string {
  const len = bytes.length;
  const lenMinus2 = len - 2;
  const parts: string[] = [];
  let i = 0;

  while (i < lenMinus2) {
    const x1 = bytes[i];
    const x2 = bytes[i + 1];
    const x3 = bytes[i + 2];
    i += 3;
    let cache = x1 + x2 * 256 + x3 * 65536;
    const b1 = cache & 63;
    cache >>>= 6;
    const b2 = cache & 63;
    cache >>>= 6;
    const b3 = cache & 63;
    const b4 = cache >>> 6;
    parts.push(ALPHABET[b1] + ALPHABET[b2] + ALPHABET[b3] + ALPHABET[b4]);
  }

  let cache = 0;
  let cacheBitlen = 0;
  while (i < len) {
    cache += bytes[i] * (1 << cacheBitlen);
    cacheBitlen += 8;
    i++;
  }
  while (cacheBitlen > 0) {
    const bit6 = cache & 63;
    parts.push(ALPHABET[bit6]);
    cache >>>= 6;
    cacheBitlen -= 6;
  }

  return parts.join("");
}

export function decodeForPrint(input: string): Uint8Array | null {
  // Trim leading/trailing control characters and spaces, matching LibDeflate
  const str = input.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
  const len = str.length;
  if (len === 1) return null;
  if (len === 0) return new Uint8Array(0);

  const out: number[] = [];
  const lenMinus3 = len - 3;
  let i = 0;

  while (i < lenMinus3) {
    const c1 = str.charCodeAt(i);
    const c2 = str.charCodeAt(i + 1);
    const c3 = str.charCodeAt(i + 2);
    const c4 = str.charCodeAt(i + 3);
    if (c1 >= 128 || c2 >= 128 || c3 >= 128 || c4 >= 128) return null;
    const x1 = CHAR_TO_6BIT[c1];
    const x2 = CHAR_TO_6BIT[c2];
    const x3 = CHAR_TO_6BIT[c3];
    const x4 = CHAR_TO_6BIT[c4];
    if (x1 < 0 || x2 < 0 || x3 < 0 || x4 < 0) return null;
    i += 4;
    const cache = x1 + x2 * 64 + x3 * 4096 + x4 * 262144;
    out.push(cache & 255, (cache >>> 8) & 255, (cache >>> 16) & 255);
  }

  let cache = 0;
  let cacheBitlen = 0;
  while (i < len) {
    const c = str.charCodeAt(i);
    if (c >= 128) return null;
    const x = CHAR_TO_6BIT[c];
    if (x < 0) return null;
    cache += x * (1 << cacheBitlen);
    cacheBitlen += 6;
    i++;
  }

  while (cacheBitlen >= 8) {
    out.push(cache & 255);
    cache >>>= 8;
    cacheBitlen -= 8;
  }

  return new Uint8Array(out);
}

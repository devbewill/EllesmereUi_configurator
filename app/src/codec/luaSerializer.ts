/**
 * Exact lossless TypeScript port of EllesmereUI's custom Lua table serializer
 * (EllesmereUI/EllesmereUI_Profiles.lua lines 248-387).
 *
 * Uses a dedicated LuaTable class to preserve:
 *  - array part (1..n integer keys) vs hash part
 *  - key types (number vs string vs boolean) — critical for WoW spell IDs, spec IDs, etc.
 *  - exact UTF-8 byte lengths for string tokens (s<byteLen>:<bytes>)
 */

export type LuaPrimitive = string | number | boolean | null;
export type LuaKey = string | number | boolean;
export type LuaValue = LuaPrimitive | LuaTable;

export class LuaTable {
  array: LuaValue[] = [];
  hash: Map<LuaKey, LuaValue> = new Map();

  get(key: LuaKey): LuaValue | undefined {
    if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.array.length) {
      return this.array[key - 1];
    }
    return this.hash.get(key);
  }

  set(key: LuaKey, val: LuaValue | undefined): void {
    if (val === undefined || val === null) {
      this.delete(key);
      return;
    }
    if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.array.length) {
      this.array[key - 1] = val;
      return;
    }
    if (typeof key === "number" && Number.isInteger(key) && key === this.array.length + 1) {
      this.array.push(val);
      return;
    }
    this.hash.set(key, val);
  }

  delete(key: LuaKey): void {
    if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.array.length) {
      if (key === this.array.length) {
        this.array.pop();
      } else {
        // Demote trailing array elements into hash to preserve exact Lua semantics
        for (let i = key; i < this.array.length; i++) {
          this.hash.set(i + 1, this.array[i]);
        }
        this.array.length = key - 1;
      }
      return;
    }
    this.hash.delete(key);
  }

  has(key: LuaKey): boolean {
    if (typeof key === "number" && Number.isInteger(key) && key >= 1 && key <= this.array.length) {
      return true;
    }
    return this.hash.has(key);
  }

  clone(): LuaTable {
    const copy = new LuaTable();
    copy.array = this.array.map(cloneLuaValue);
    for (const [k, v] of this.hash.entries()) {
      copy.hash.set(k, cloneLuaValue(v));
    }
    return copy;
  }

  static fromEntries(obj: Record<string, LuaValue>): LuaTable {
    const t = new LuaTable();
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined && v !== null) t.hash.set(k, v);
    }
    return t;
  }
}

export function cloneLuaValue(v: LuaValue): LuaValue {
  if (v instanceof LuaTable) return v.clone();
  return v;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: false });

const BYTE_s = 115; // 's'
const BYTE_n = 110; // 'n'
const BYTE_T = 84;  // 'T'
const BYTE_F = 70;  // 'F'
const BYTE_N = 78;  // 'N'
const BYTE_LBRACE = 123; // '{'
const BYTE_RBRACE = 125; // '}'
const BYTE_K = 75;  // 'K'
const BYTE_COLON = 58; // ':'
const BYTE_SEMI = 59; // ';'

/**
 * Deserialize raw UTF-8 byte buffer produced by EllesmereUI Serializer.Serialize.
 */
export function deserializeLua(bytes: Uint8Array): LuaValue | null {
  if (!bytes || bytes.length === 0) return null;
  let pos = 0;
  let malformed = false;
  const len = bytes.length;

  function parse(): LuaValue {
    if (pos >= len) {
      malformed = true;
      return null;
    }
    const tag = bytes[pos];
    if (tag === BYTE_s) {
      let colon = pos + 1;
      while (colon < len && bytes[colon] !== BYTE_COLON) colon++;
      if (colon >= len) {
        malformed = true;
        pos = len;
        return null;
      }
      let strLen = 0;
      for (let i = pos + 1; i < colon; i++) {
        const d = bytes[i] - 48;
        if (d < 0 || d > 9) {
          malformed = true;
          pos = len;
          return null;
        }
        strLen = strLen * 10 + d;
      }
      const start = colon + 1;
      const end = start + strLen;
      if (end > len) {
        malformed = true;
        pos = len;
        return null;
      }
      const val = decoder.decode(bytes.subarray(start, end));
      pos = end;
      return val;
    } else if (tag === BYTE_n) {
      let semi = pos + 1;
      while (semi < len && bytes[semi] !== BYTE_SEMI) semi++;
      if (semi >= len) {
        malformed = true;
        pos = len;
        return null;
      }
      let numStr = "";
      for (let i = pos + 1; i < semi; i++) {
        numStr += String.fromCharCode(bytes[i]);
      }
      pos = semi + 1;
      const num = Number(numStr);
      return Number.isNaN(num) ? 0 : num;
    } else if (tag === BYTE_T) {
      pos++;
      return true;
    } else if (tag === BYTE_F) {
      pos++;
      return false;
    } else if (tag === BYTE_N) {
      pos++;
      return null;
    } else if (tag === BYTE_LBRACE) {
      pos++;
      const tbl = new LuaTable();
      while (pos < len) {
        const c = bytes[pos];
        if (c === BYTE_RBRACE) {
          pos++;
          return tbl;
        } else if (c === BYTE_K) {
          pos++;
          const key = parse();
          const val = parse();
          if (key !== null && !(key instanceof LuaTable)) {
            tbl.hash.set(key, val);
          }
        } else {
          const val = parse();
          tbl.array.push(val);
        }
      }
      return tbl;
    }
    pos++;
    return null;
  }

  const result = parse();
  if (malformed) return null;
  return result;
}

/**
 * Serialize LuaValue to raw UTF-8 byte buffer matching EllesmereUI Serializer.Serialize.
 */
export function serializeLua(root: LuaValue): Uint8Array {
  const chunks: Uint8Array[] = [];
  let totalLen = 0;

  function pushBytes(b: Uint8Array): void {
    chunks.push(b);
    totalLen += b.length;
  }

  function pushAscii(str: string): void {
    const b = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) b[i] = str.charCodeAt(i);
    pushBytes(b);
  }

  function writeValue(v: LuaValue): void {
    if (typeof v === "string") {
      const utf8 = encoder.encode(v);
      pushAscii(`s${utf8.length}:`);
      if (utf8.length > 0) pushBytes(utf8);
    } else if (typeof v === "number") {
      const clean = Object.is(v, -0) || !Number.isFinite(v) ? 0 : v;
      pushAscii(`n${String(clean)};`);
    } else if (typeof v === "boolean") {
      pushAscii(v ? "T" : "F");
    } else if (v === null || v === undefined) {
      pushAscii("N");
    } else if (v instanceof LuaTable) {
      pushAscii("{");
      // Array part first (contiguous 1..n without nils)
      const n = v.array.length;
      for (let i = 0; i < n; i++) {
        writeValue(v.array[i]);
      }
      // Hash part
      for (const [k, val] of v.hash.entries()) {
        if (val === null || val === undefined) continue;
        if (typeof k === "number" && Number.isInteger(k) && k >= 1 && k <= n) {
          continue;
        }
        pushAscii("K");
        writeValue(k);
        writeValue(val);
      }
      pushAscii("}");
    }
  }

  writeValue(root);

  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/**
 * Convert a LuaValue to a plain JS object/array/primitive for easy UI reading.
 */
export function luaToPlain(v: LuaValue | undefined): unknown {
  if (v === undefined || v === null) return undefined;
  if (!(v instanceof LuaTable)) return v;
  if (v.hash.size === 0 && v.array.length > 0) {
    return v.array.map((el) => luaToPlain(el));
  }
  const obj: Record<string, unknown> = {};
  for (let i = 0; i < v.array.length; i++) {
    obj[String(i + 1)] = luaToPlain(v.array[i]);
  }
  for (const [k, val] of v.hash.entries()) {
    obj[String(k)] = luaToPlain(val);
  }
  return obj;
}

/**
 * Convert a plain JS value into a LuaValue.
 * Note: For updating existing LuaTables, prefer `patchLuaTable` so numeric keys
 * in untouched subtrees are preserved.
 */
export function plainToLua(v: unknown): LuaValue {
  if (v === null || v === undefined) return null;
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
    return v;
  }
  if (Array.isArray(v)) {
    const t = new LuaTable();
    for (const el of v) {
      t.array.push(plainToLua(el));
    }
    return t;
  }
  if (typeof v === "object") {
    const t = new LuaTable();
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (val !== undefined && val !== null) {
        t.hash.set(k, plainToLua(val));
      }
    }
    return t;
  }
  return null;
}

/**
 * Deep-merge a plain JS object into an existing LuaTable in place (preserving
 * untouched keys, array/hash split, and numeric key types on the existing table).
 */
export function patchLuaTable(target: LuaTable, patch: Record<string, unknown>): void {
  for (const [rawKey, val] of Object.entries(patch)) {
    if (val === undefined) continue;
    // Preserve numeric Lua key if the target table already holds this key as a number
    let luaKey: LuaKey = rawKey;
    const asNum = Number(rawKey);
    if (rawKey !== "" && Number.isFinite(asNum) && String(asNum) === rawKey && target.has(asNum)) {
      luaKey = asNum;
    }

    if (val === null) {
      target.delete(luaKey);
      continue;
    }
    const existing = target.get(luaKey);
    if (Array.isArray(val) && existing instanceof LuaTable) {
      // Patch array elements in-place so nested LuaTables preserve numeric keys
      for (let i = 0; i < val.length; i++) {
        const el = val[i];
        const exEl = existing.get(i + 1);
        if (el && typeof el === "object" && !Array.isArray(el) && exEl instanceof LuaTable) {
          patchLuaTable(exEl, el as Record<string, unknown>);
        } else {
          existing.set(i + 1, plainToLua(el));
        }
      }
      // Trim trailing elements if array shrank
      while (existing.array.length > val.length) {
        existing.array.pop();
      }
    } else if (
      typeof val === "object" &&
      !Array.isArray(val) &&
      existing instanceof LuaTable
    ) {
      patchLuaTable(existing, val as Record<string, unknown>);
    } else {
      target.set(luaKey, plainToLua(val));
    }
  }
}

/**
 * Deep equality check between two LuaValues (ignoring hash iteration order).
 */
export function luaDeepEqual(a: LuaValue | undefined, b: LuaValue | undefined): boolean {
  if (a === b) return true;
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) < 1e-9;
  }
  if (!(a instanceof LuaTable) || !(b instanceof LuaTable)) return false;
  if (a.array.length !== b.array.length) return false;
  for (let i = 0; i < a.array.length; i++) {
    if (!luaDeepEqual(a.array[i], b.array[i])) return false;
  }
  if (a.hash.size !== b.hash.size) return false;
  for (const [k, v] of a.hash.entries()) {
    if (!b.hash.has(k)) return false;
    if (!luaDeepEqual(v, b.hash.get(k))) return false;
  }
  return true;
}

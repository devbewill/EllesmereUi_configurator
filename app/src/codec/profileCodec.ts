/**
 * High-level EllesmereUI Import / Export codec.
 * Supports:
 *  - Full Account strings (type = "fullaccount", fullExport = true)
 *  - Standard Profile strings (type = "full", version 3 or 4)
 *  - Partial Unit Frames-only export for WoW Forever / Retail
 *
 * Guarantees lossless preservation of all non-edited addons & keys in the
 * original LuaTable tree.
 */

import pako from "pako";
import { decodeForPrint, encodeForPrint } from "./libDeflatePrint.ts";
import {
  LuaTable,
  deserializeLua,
  luaToPlain,
  patchLuaTable,
  plainToLua,
  serializeLua,
} from "./luaSerializer.ts";

export const EXPORT_PREFIX = "!EUI_";

export type PayloadKind = "fullaccount" | "profile";
export type ClientKind = "forever" | "retail";

export interface ProfileGlobals {
  darkMode?: {
    fillR?: number;
    fillG?: number;
    fillB?: number;
    fillA?: number;
    bgR?: number;
    bgG?: number;
    bgB?: number;
    bgA?: number;
    powerDarken?: number;
    powerBgDarken?: number;
    classDarken?: number;
  };
  customColors?: {
    class?: Record<string, { r: number; g: number; b: number }>;
    power?: Record<string, { r: number; g: number; b: number }>;
    classResource?: Record<string, { r: number; g: number; b: number }>;
  };
  fonts?: {
    global?: string;
    outlineMode?: string;
    unitNameFont?: string;
  };
  euiAccent?: {
    useClass?: boolean;
    custom?: { r: number; g: number; b: number };
  };
}

export interface DecodedEllesmerePayload {
  rawRoot: LuaTable;
  kind: PayloadKind;
  version: number;
  client: ClientKind;
  profileName: string;
  addonNames: string[];
  meta?: {
    screenW?: number;
    screenH?: number;
    euiScale?: number;
    class?: string;
    look?: string;
    addon?: string;
  };
  /** Profile-level appearance globals (darkMode, customColors, fonts, euiAccent) */
  profileGlobals: ProfileGlobals;
  /** Plain JS snapshot of EllesmereUIUnitFrames (if present in payload) */
  unitFramesRaw: Record<string, unknown> | null;
  /** Raw byte metrics for diagnostics */
  stats: {
    encodedChars: number;
    compressedBytes: number;
    serializedBytes: number;
  };
}

export interface DecodeResult {
  ok: true;
  payload: DecodedEllesmerePayload;
}

export interface DecodeError {
  ok: false;
  error: string;
}

export function decodeEllesmereString(importStr: string): DecodeResult | DecodeError {
  const trimmed = importStr.trim();
  if (!trimmed || trimmed.length < 5) {
    return { ok: false, error: "Stringa vuota o troppo corta." };
  }
  if (trimmed.startsWith("!EUICDM_")) {
    return {
      ok: false,
      error: "Questa è una vecchia stringa CDM Bar Layout non più supportata. Usa un export profilo standard.",
    };
  }
  if (!trimmed.startsWith(EXPORT_PREFIX)) {
    return {
      ok: false,
      error: "Stringa EllesmereUI non valida: deve iniziare con !EUI_.",
    };
  }

  const encoded = trimmed.slice(EXPORT_PREFIX.length);
  const compressed = decodeForPrint(encoded);
  if (!compressed) {
    return { ok: false, error: "Impossibile decodificare i caratteri (LibDeflate DecodeForPrint fallito)." };
  }

  let decompressed: Uint8Array;
  try {
    decompressed = pako.inflateRaw(compressed);
  } catch (e) {
    return {
      ok: false,
      error: `Decompressione Deflate fallita: ${e instanceof Error ? e.message : String(e)}`,
    };
  }

  const parsed = deserializeLua(decompressed);
  if (!(parsed instanceof LuaTable)) {
    return { ok: false, error: "Deserializzazione Lua fallita: radice non valida." };
  }

  const version = parsed.get("version");
  if (typeof version !== "number" || version < 3) {
    return { ok: false, error: `Versione profilo non supportata (${String(version)}).` };
  }
  if (version > 4) {
    return { ok: false, error: `Profilo creato con una versione più recente di EllesmereUI (v${version}).` };
  }

  const typeVal = parsed.get("type");
  const fullExportVal = parsed.get("fullExport");
  const isFullAccount = typeVal === "fullaccount" || fullExportVal === true;
  const kind: PayloadKind = isFullAccount ? "fullaccount" : "profile";
  const client: ClientKind = parsed.get("client") === "forever" ? "forever" : "retail";

  const dataTbl = parsed.get("data");
  if (!(dataTbl instanceof LuaTable)) {
    return { ok: false, error: "Campo data mancante nel profilo decodificato." };
  }

  let profileName = "Default";
  let addonsTbl: LuaTable | undefined;
  let profileRootTbl: LuaTable | undefined;

  if (isFullAccount) {
    const pn = parsed.get("profileName") ?? dataTbl.get("activeProfile");
    if (typeof pn === "string" && pn.length > 0) profileName = pn;
    const profilesTbl = dataTbl.get("profiles");
    if (profilesTbl instanceof LuaTable) {
      let activeProf = profilesTbl.get(profileName);
      if (!(activeProf instanceof LuaTable)) {
        // Fallback to first profile in table
        for (const [k, v] of profilesTbl.hash.entries()) {
          if (typeof k === "string" && v instanceof LuaTable) {
            profileName = k;
            activeProf = v;
            break;
          }
        }
      }
      if (activeProf instanceof LuaTable) {
        profileRootTbl = activeProf;
        const a = activeProf.get("addons");
        if (a instanceof LuaTable) addonsTbl = a;
      }
    }
  } else {
    profileRootTbl = dataTbl;
    const pn = parsed.get("profileName");
    if (typeof pn === "string" && pn.length > 0) profileName = pn;
    const a = dataTbl.get("addons");
    if (a instanceof LuaTable) addonsTbl = a;
  }

  const profileGlobals: ProfileGlobals = {};
  if (profileRootTbl instanceof LuaTable) {
    const dm = profileRootTbl.get("darkMode");
    if (dm instanceof LuaTable) profileGlobals.darkMode = luaToPlain(dm) as ProfileGlobals["darkMode"];
    const cc = profileRootTbl.get("customColors");
    if (cc instanceof LuaTable) profileGlobals.customColors = luaToPlain(cc) as ProfileGlobals["customColors"];
    const f = profileRootTbl.get("fonts");
    if (f instanceof LuaTable) profileGlobals.fonts = luaToPlain(f) as ProfileGlobals["fonts"];
    const acc = profileRootTbl.get("euiAccent");
    if (acc instanceof LuaTable) profileGlobals.euiAccent = luaToPlain(acc) as ProfileGlobals["euiAccent"];
  }

  const addonNames: string[] = [];
  let unitFramesRaw: Record<string, unknown> | null = null;
  if (addonsTbl instanceof LuaTable) {
    for (const k of addonsTbl.hash.keys()) {
      if (typeof k === "string") addonNames.push(k);
    }
    addonNames.sort();
    const ufTbl = addonsTbl.get("EllesmereUIUnitFrames");
    if (ufTbl instanceof LuaTable) {
      unitFramesRaw = luaToPlain(ufTbl) as Record<string, unknown>;
    }
  }

  const metaTbl = parsed.get("meta");
  const meta = metaTbl instanceof LuaTable ? (luaToPlain(metaTbl) as DecodedEllesmerePayload["meta"]) : undefined;

  return {
    ok: true,
    payload: {
      rawRoot: parsed,
      kind,
      version,
      client,
      profileName,
      addonNames,
      meta,
      profileGlobals,
      unitFramesRaw,
      stats: {
        encodedChars: trimmed.length,
        compressedBytes: compressed.length,
        serializedBytes: decompressed.length,
      },
    },
  };
}

export interface ExportOptions {
  /** Base decoded payload if modifying an imported string; null creates a fresh profile string */
  basePayload: DecodedEllesmerePayload | null;
  /** The edited UnitFrames profile object */
  unitFramesData: Record<string, unknown>;
  /** Optional updated global font settings (written to profile.fonts when present) */
  profileFonts?: ProfileGlobals["fonts"];
  /**
   * "preserve": Keep the exact original payload (fullaccount or full profile) and patch EllesmereUIUnitFrames in place.
   * "unitframes_only": Export a clean partial profile string containing ONLY EllesmereUIUnitFrames.
   */
  mode: "preserve" | "unitframes_only";
  /** Client target tag ("forever" stamps client = "forever", "retail" omits client) */
  client: ClientKind;
  /** Profile name for fresh exports */
  profileName?: string;
}

/**
 * Re-encodes a LuaTable payload back into a WoW-ready !EUI_... string.
 */
export function encodeLuaPayload(root: LuaTable): string {
  const serialized = serializeLua(root);
  const compressed = pako.deflateRaw(serialized, { level: 6 });
  const encoded = encodeForPrint(compressed);
  return EXPORT_PREFIX + encoded;
}

/**
 * Builds and encodes an EllesmereUI import string with the given UnitFrames edits.
 */
export function exportEllesmereString(opts: ExportOptions): string {
  if (opts.mode === "preserve" && opts.basePayload) {
    const cloned = opts.basePayload.rawRoot.clone();
    const dataTbl = cloned.get("data");
    if (dataTbl instanceof LuaTable) {
      let addonsTbl: LuaTable;
      if (opts.basePayload.kind === "fullaccount") {
        let profilesTbl = dataTbl.get("profiles");
        if (!(profilesTbl instanceof LuaTable)) {
          profilesTbl = new LuaTable();
          dataTbl.set("profiles", profilesTbl);
        }
        let profTbl = profilesTbl.get(opts.basePayload.profileName);
        if (!(profTbl instanceof LuaTable)) {
          profTbl = new LuaTable();
          profilesTbl.set(opts.basePayload.profileName, profTbl);
        }
        const existingAddons = profTbl.get("addons");
        if (existingAddons instanceof LuaTable) {
          addonsTbl = existingAddons;
        } else {
          addonsTbl = new LuaTable();
          profTbl.set("addons", addonsTbl);
        }
      } else {
        const existingAddons = dataTbl.get("addons");
        if (existingAddons instanceof LuaTable) {
          addonsTbl = existingAddons;
        } else {
          addonsTbl = new LuaTable();
          dataTbl.set("addons", addonsTbl);
        }
      }

      const existingUF = addonsTbl.get("EllesmereUIUnitFrames");
      if (existingUF instanceof LuaTable) {
        patchLuaTable(existingUF, opts.unitFramesData);
      } else {
        addonsTbl.set("EllesmereUIUnitFrames", plainToLua(opts.unitFramesData));
      }

      // Patch profile.fonts if modified
      if (opts.profileFonts) {
        const targetProf =
          opts.basePayload.kind === "fullaccount"
            ? (dataTbl.get("profiles") instanceof LuaTable
                ? (dataTbl.get("profiles") as LuaTable).get(opts.basePayload.profileName)
                : undefined)
            : dataTbl;
        if (targetProf instanceof LuaTable) {
          let fontsTbl = targetProf.get("fonts");
          if (!(fontsTbl instanceof LuaTable)) {
            fontsTbl = new LuaTable();
            targetProf.set("fonts", fontsTbl);
          }
          patchLuaTable(fontsTbl, opts.profileFonts as Record<string, unknown>);
        }
      }
    }

    if (opts.client === "forever") {
      cloned.set("client", "forever");
    } else if (opts.basePayload.client === "retail" && !cloned.has("client")) {
      // keep omitted as retail
    } else if (opts.client === "retail") {
      cloned.delete("client");
    }

    return encodeLuaPayload(cloned);
  }

  // Build a clean Unit Frames-only partial profile payload (type = "full", partialImport = true)
  const addonsTbl = new LuaTable();
  let ufTable: LuaTable | null = null;
  if (opts.basePayload) {
    const data = opts.basePayload.rawRoot.get("data");
    if (data instanceof LuaTable) {
      let srcAddons: LuaTable | undefined;
      if (opts.basePayload.kind === "fullaccount") {
        const profs = data.get("profiles");
        const prof = profs instanceof LuaTable ? profs.get(opts.basePayload.profileName) : undefined;
        const a = prof instanceof LuaTable ? prof.get("addons") : undefined;
        if (a instanceof LuaTable) srcAddons = a;
      } else {
        const a = data.get("addons");
        if (a instanceof LuaTable) srcAddons = a;
      }
      const origUF = srcAddons?.get("EllesmereUIUnitFrames");
      if (origUF instanceof LuaTable) {
        ufTable = origUF.clone();
        patchLuaTable(ufTable, opts.unitFramesData);
      }
    }
  }
  addonsTbl.set("EllesmereUIUnitFrames", ufTable ?? plainToLua(opts.unitFramesData));

  const dataTbl = new LuaTable();
  dataTbl.set("addons", addonsTbl);
  dataTbl.set("partialImport", true);
  dataTbl.set("overridesExcluded", true);
  dataTbl.set("layoutExcluded", true);

  const metaTbl = new LuaTable();
  metaTbl.set("screenW", 1920);
  metaTbl.set("screenH", 1080);
  metaTbl.set("euiScale", 0.71111111111111);
  metaTbl.set("addon", "10.2.1");

  const root = new LuaTable();
  root.set("version", 3);
  root.set("type", "full");
  root.set("data", dataTbl);
  root.set("meta", metaTbl);
  if (opts.client === "forever") {
    root.set("client", "forever");
  }

  return encodeLuaPayload(root);
}

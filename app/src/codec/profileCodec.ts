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
  /** Plain JS snapshot of EllesmereUINameplates (if present in payload) */
  nameplatesRaw: Record<string, unknown> | null;
  /** Plain JS snapshots of all other EllesmereUI addons present in payload */
  extraAddonsRaw: Record<string, Record<string, unknown>>;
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
  let nameplatesRaw: Record<string, unknown> | null = null;
  const extraAddonsRaw: Record<string, Record<string, unknown>> = {};
  if (addonsTbl instanceof LuaTable) {
    for (const k of addonsTbl.hash.keys()) {
      if (typeof k === "string") addonNames.push(k);
    }
    addonNames.sort();
    for (const addonName of addonNames) {
      const tbl = addonsTbl.get(addonName);
      if (!(tbl instanceof LuaTable)) continue;
      if (addonName === "EllesmereUIUnitFrames") {
        unitFramesRaw = luaToPlain(tbl) as Record<string, unknown>;
      } else if (addonName === "EllesmereUINameplates") {
        nameplatesRaw = luaToPlain(tbl) as Record<string, unknown>;
      } else {
        extraAddonsRaw[addonName] = luaToPlain(tbl) as Record<string, unknown>;
      }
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
      nameplatesRaw,
      extraAddonsRaw,
      stats: {
        encodedChars: trimmed.length,
        compressedBytes: compressed.length,
        serializedBytes: decompressed.length,
      },
    },
  };
}

export type ExportMode = "preserve" | "all_partial" | "unitframes_only" | "nameplates_only" | "both_partial";

export interface ExportOptions {
  /** Base decoded payload if modifying an imported string; null creates a fresh profile string */
  basePayload: DecodedEllesmerePayload | null;
  /** The edited UnitFrames profile object */
  unitFramesData?: Record<string, unknown>;
  /** The edited Nameplates profile object */
  nameplatesData?: Record<string, unknown>;
  /** Edited extra addons keyed by exact WoW addon name (e.g. EllesmereUIActionBars, EllesmereUIChat...) */
  extraAddonsData?: Record<string, Record<string, unknown>>;
  /** Optional updated global font settings (written to profile.fonts when present) */
  profileFonts?: ProfileGlobals["fonts"];
  /** Optional updated global darkMode & euiAccent settings */
  profileGlobals?: ProfileGlobals;
  /**
   * "preserve": Keep the exact original payload (fullaccount or full profile) and patch edited addons in place.
   * "all_partial": Export a profile string containing all configured modules (UF + NP + Extra modules).
   * "unitframes_only": Export a clean partial profile string containing ONLY EllesmereUIUnitFrames.
   * "nameplates_only": Export a clean partial profile string containing ONLY EllesmereUINameplates.
   * "both_partial": Export a partial profile string containing EllesmereUIUnitFrames + EllesmereUINameplates.
   */
  mode: ExportMode;
  /** Optional target display resolution & UI Scale stamped on export */
  displaySettings?: {
    screenW: number;
    screenH: number;
    uiScale: number;
  };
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

      if (opts.unitFramesData) {
        const existingUF = addonsTbl.get("EllesmereUIUnitFrames");
        if (existingUF instanceof LuaTable) {
          patchLuaTable(existingUF, opts.unitFramesData);
        } else {
          addonsTbl.set("EllesmereUIUnitFrames", plainToLua(opts.unitFramesData));
        }
      }

      if (opts.nameplatesData) {
        const existingNP = addonsTbl.get("EllesmereUINameplates");
        if (existingNP instanceof LuaTable) {
          patchLuaTable(existingNP, opts.nameplatesData);
        } else {
          addonsTbl.set("EllesmereUINameplates", plainToLua(opts.nameplatesData));
        }
      }

      if (opts.extraAddonsData) {
        for (const [addonName, addonObj] of Object.entries(opts.extraAddonsData)) {
          if (!addonObj) continue;
          const existing = addonsTbl.get(addonName);
          if (existing instanceof LuaTable) {
            patchLuaTable(existing, addonObj);
          } else {
            addonsTbl.set(addonName, plainToLua(addonObj));
          }
        }
      }

      // Patch profile.fonts / darkMode / euiAccent if modified
      if (opts.profileFonts || opts.profileGlobals) {
        const targetProf =
          opts.basePayload.kind === "fullaccount"
            ? (dataTbl.get("profiles") instanceof LuaTable
                ? (dataTbl.get("profiles") as LuaTable).get(opts.basePayload.profileName)
                : undefined)
            : dataTbl;
        if (targetProf instanceof LuaTable) {
          const fontsObj = opts.profileFonts ?? opts.profileGlobals?.fonts;
          if (fontsObj) {
            let fontsTbl = targetProf.get("fonts");
            if (!(fontsTbl instanceof LuaTable)) {
              fontsTbl = new LuaTable();
              targetProf.set("fonts", fontsTbl);
            }
            patchLuaTable(fontsTbl, fontsObj as Record<string, unknown>);
          }
          if (opts.profileGlobals?.darkMode) {
            let dmTbl = targetProf.get("darkMode");
            if (!(dmTbl instanceof LuaTable)) {
              dmTbl = new LuaTable();
              targetProf.set("darkMode", dmTbl);
            }
            patchLuaTable(dmTbl, opts.profileGlobals.darkMode as Record<string, unknown>);
          }
          if (opts.profileGlobals?.euiAccent) {
            let accTbl = targetProf.get("euiAccent");
            if (!(accTbl instanceof LuaTable)) {
              accTbl = new LuaTable();
              targetProf.set("euiAccent", accTbl);
            }
            patchLuaTable(accTbl, opts.profileGlobals.euiAccent as Record<string, unknown>);
          }
        }
      }
      // Patch meta & uiScale when displaySettings are explicitly provided
      if (opts.displaySettings) {
        let metaTbl = cloned.get("meta");
        if (!(metaTbl instanceof LuaTable)) {
          metaTbl = new LuaTable();
          cloned.set("meta", metaTbl);
        }
        metaTbl.set("screenW", opts.displaySettings.screenW);
        metaTbl.set("screenH", opts.displaySettings.screenH);
        metaTbl.set("euiScale", opts.displaySettings.uiScale);
        if (opts.basePayload.kind === "profile") {
          dataTbl.set("uiScale", opts.displaySettings.uiScale);
        } else {
          const profs = dataTbl.get("profiles");
          const targetProf =
            profs instanceof LuaTable ? profs.get(opts.basePayload.profileName) : undefined;
          if (targetProf instanceof LuaTable) {
            targetProf.set("uiScale", opts.displaySettings.uiScale);
          }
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

  // Build a clean partial profile payload (type = "full", partialImport = true)
  const addonsTbl = new LuaTable();
  let srcAddons: LuaTable | undefined;
  if (opts.basePayload) {
    const data = opts.basePayload.rawRoot.get("data");
    if (data instanceof LuaTable) {
      if (opts.basePayload.kind === "fullaccount") {
        const profs = data.get("profiles");
        const prof = profs instanceof LuaTable ? profs.get(opts.basePayload.profileName) : undefined;
        const a = prof instanceof LuaTable ? prof.get("addons") : undefined;
        if (a instanceof LuaTable) srcAddons = a;
      } else {
        const a = data.get("addons");
        if (a instanceof LuaTable) srcAddons = a;
      }
    }
  }

  const includeUF =
    (opts.mode === "unitframes_only" || opts.mode === "both_partial" || opts.mode === "all_partial") &&
    !!opts.unitFramesData;
  const includeNP =
    (opts.mode === "nameplates_only" || opts.mode === "both_partial" || opts.mode === "all_partial") &&
    !!opts.nameplatesData;
  const includeExtras = opts.mode === "all_partial" && !!opts.extraAddonsData;

  if (includeUF && opts.unitFramesData) {
    let ufTable: LuaTable | null = null;
    const origUF = srcAddons?.get("EllesmereUIUnitFrames");
    if (origUF instanceof LuaTable) {
      ufTable = origUF.clone();
      patchLuaTable(ufTable, opts.unitFramesData);
    }
    addonsTbl.set("EllesmereUIUnitFrames", ufTable ?? plainToLua(opts.unitFramesData));
  }

  if (includeNP && opts.nameplatesData) {
    let npTable: LuaTable | null = null;
    const origNP = srcAddons?.get("EllesmereUINameplates");
    if (origNP instanceof LuaTable) {
      npTable = origNP.clone();
      patchLuaTable(npTable, opts.nameplatesData);
    }
    addonsTbl.set("EllesmereUINameplates", npTable ?? plainToLua(opts.nameplatesData));
  }

  if (includeExtras && opts.extraAddonsData) {
    for (const [addonName, addonObj] of Object.entries(opts.extraAddonsData)) {
      if (!addonObj) continue;
      let tbl: LuaTable | null = null;
      const orig = srcAddons?.get(addonName);
      if (orig instanceof LuaTable) {
        tbl = orig.clone();
        patchLuaTable(tbl, addonObj);
      }
      addonsTbl.set(addonName, tbl ?? plainToLua(addonObj));
    }
  }

  const dataTbl = new LuaTable();
  dataTbl.set("addons", addonsTbl);
  if (opts.profileFonts ?? opts.profileGlobals?.fonts) {
    dataTbl.set("fonts", plainToLua(opts.profileFonts ?? opts.profileGlobals?.fonts));
  }
  if (opts.profileGlobals?.darkMode) {
    dataTbl.set("darkMode", plainToLua(opts.profileGlobals.darkMode));
  }
  if (opts.profileGlobals?.euiAccent) {
    dataTbl.set("euiAccent", plainToLua(opts.profileGlobals.euiAccent));
  }
  dataTbl.set("partialImport", true);
  dataTbl.set("overridesExcluded", true);
  dataTbl.set("layoutExcluded", true);

  if (opts.displaySettings) {
    dataTbl.set("uiScale", opts.displaySettings.uiScale);
  }

  const metaTbl = new LuaTable();
  metaTbl.set("screenW", opts.displaySettings?.screenW ?? 3840);
  metaTbl.set("screenH", opts.displaySettings?.screenH ?? 2160);
  metaTbl.set("euiScale", opts.displaySettings?.uiScale ?? 0.5333);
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

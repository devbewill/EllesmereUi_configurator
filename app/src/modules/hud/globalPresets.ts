import type { ClientKind, ProfileGlobals } from "../../codec/profileCodec.ts";
import { createExtraModulesDefaults } from "../extras/defaults.ts";
import type { ExtraModulesState } from "../extras/types.ts";
import { getBuiltInNameplatePresets } from "../nameplates/presets.ts";
import type { NameplatesProfile } from "../nameplates/types.ts";
import { BUILTIN_PRESETS } from "../unitFrames/presets.ts";
import type { UnitFramesProfile } from "../unitFrames/types.ts";

export interface GlobalUiPreset {
  id: string;
  name: string;
  author: string;
  description: string;
  tags: string[];
  accentHex: string;
  builtIn: boolean;
  createdAt?: number;
  fonts: NonNullable<ProfileGlobals["fonts"]>;
  darkMode?: ProfileGlobals["darkMode"];
  customColors?: ProfileGlobals["customColors"];
  jiberishIconPack?: string;
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
}

const STORAGE_KEY = "ellesmere_web_custom_global_presets_v1";

function patchExtras(mutator: (ex: ExtraModulesState) => void): ExtraModulesState {
  const ex = createExtraModulesDefaults();
  mutator(ex);
  return ex;
}

export function getBuiltInGlobalPresets(client: ClientKind = "forever"): GlobalUiPreset[] {
  const npPresets = getBuiltInNameplatePresets(client);
  const pickUF = (idx: number) => BUILTIN_PRESETS[idx] ?? BUILTIN_PRESETS[0];
  const pickNP = (idx: number) => npPresets[idx] ?? npPresets[0];

  const defs: Array<{
    id: string;
    name: string;
    author: string;
    description: string;
    tags: string[];
    accentHex: string;
    ufIdx: number;
    npIdx: number;
    mutateExtras: (ex: ExtraModulesState) => void;
  }> = [
    {
      id: "global-bright-fable",
      name: "Bright Fable (Full UI)",
      author: "Originale • Import",
      description:
        "L'intera interfaccia Bright Fable: Unit Frames originali, Nameplates con icona cast full-height, Action Bars compatte, Minimap quadrata, Chat trasparente e Damage Meter Melli.",
      tags: ["Bright Fable", "Full UI", "Originale"],
      accentHex: "#9558FB",
      ufIdx: 0,
      npIdx: 0,
      mutateExtras: (ex) => {
        ex.EllesmereUIChat.chat.bgAlpha = 0.25;
        ex.EllesmereUIChat.chat.activeUnderlineColor = { r: 0.58, g: 0.35, b: 0.98 };
        ex.EllesmereUIDamageMeters.dm.barTexture = "melli";
        ex.EllesmereUIRaidFrames.healthBarTexture = "melli";
        ex.EllesmereUIMinimap.minimap.shape = "square";
      },
    },
    {
      id: "global-frostbite-clean",
      name: "Frostbite Clean",
      author: "Curated • Rog Ness",
      description:
        "UI nordica ultra-pulita in toni ghiaccio/azzurro: barre snelle Melli su Unit Frames, Nameplates, Raid Frames e Meter, Minimap compatta e bordi netti.",
      tags: ["Clean", "Ghiaccio", "Minimal"],
      accentHex: "#38BDF8",
      ufIdx: 1,
      npIdx: 1,
      mutateExtras: (ex) => {
        ex.EllesmereUIChat.chat.bgAlpha = 0.45;
        ex.EllesmereUIChat.chat.activeUnderlineColor = { r: 0.22, g: 0.74, b: 0.97 };
        ex.EllesmereUIRaidFrames.partyHorizontal = true;
        ex.EllesmereUIRaidFrames.frameWidth = 96;
        ex.EllesmereUIRaidFrames.partyFrameHeight = 36;
        ex.EllesmereUIActionBars.bars.MainBar.buttonWidth = 34;
        ex.EllesmereUIActionBars.bars.MainBar.buttonHeight = 34;
        ex.EllesmereUIMythicTimer.timerBarColor = { r: 0.22, g: 0.74, b: 0.97 };
      },
    },
    {
      id: "global-crimson-tactical",
      name: "Crimson Tactical",
      author: "Curated • Rog Ness",
      description:
        "Assetto Mythic+ e Raid ad alta leggibilità: texture Atrocity, Action Bars ampie, Cooldown Manager prominente al centro, Party verticale e Damage Meter scuro ad alto contrasto.",
      tags: ["Mythic+", "Raid", "Atrocity"],
      accentHex: "#EF4444",
      ufIdx: 2,
      npIdx: 2,
      mutateExtras: (ex) => {
        ex.EllesmereUIResourceBars.general.barTexture = "atrocity";
        ex.EllesmereUIRaidFrames.healthBarTexture = "atrocity";
        ex.EllesmereUIDamageMeters.dm.barTexture = "atrocity";
        ex.EllesmereUIDamageMeters.dm.bgAlpha = 0.78;
        ex.EllesmereUIChat.chat.bgAlpha = 0.68;
        ex.EllesmereUIChat.chat.activeUnderlineColor = { r: 0.94, g: 0.27, b: 0.27 };
        ex.EllesmereUICooldownManager.cdmBars.bars["0"].iconSize = 42;
        ex.EllesmereUIMythicTimer.timerBarColor = { r: 0.94, g: 0.27, b: 0.27 };
      },
    },
    {
      id: "global-emerald-pulse",
      name: "Emerald Pulse",
      author: "Curated • Rog Ness",
      description:
        "Stile EllesmereUI moderno con finitura Matte smeraldo: Resource Bars integrate, Minimap rotonda, Chat con bordi sottili e Threat % attivo per WoW Forever.",
      tags: ["Ellesmere", "Matte", "Forever"],
      accentHex: "#10B981",
      ufIdx: 3,
      npIdx: 3,
      mutateExtras: (ex) => {
        ex.EllesmereUIResourceBars.general.barTexture = "matte";
        ex.EllesmereUIRaidFrames.healthBarTexture = "matte";
        ex.EllesmereUIDamageMeters.dm.barTexture = "matte";
        ex.EllesmereUIMinimap.minimap.shape = "circle";
        ex.EllesmereUIChat.chat.activeUnderlineColor = { r: 0.06, g: 0.73, b: 0.51 };
        ex.EllesmereUIActionBars.procGlowColor = { r: 0.06, g: 0.85, b: 0.62 };
      },
    },
    {
      id: "global-obsidian-minimal",
      name: "Obsidian Minimal",
      author: "Curated • Rog Ness",
      description:
        "Massimo spazio visivo al centro schermo: Chat senza bordi semi-trasparente, barre compatte Sheer, bottoni piccoli 30px e finestra Damage Meter minimalista.",
      tags: ["Minimal", "Stealth", "Compatto"],
      accentHex: "#A1A1AA",
      ufIdx: 4,
      npIdx: 4,
      mutateExtras: (ex) => {
        ex.EllesmereUIResourceBars.general.barTexture = "sheer";
        ex.EllesmereUIRaidFrames.healthBarTexture = "sheer";
        ex.EllesmereUIRaidFrames.powerHeight = 3;
        ex.EllesmereUIDamageMeters.dm.barTexture = "sheer";
        ex.EllesmereUIDamageMeters.dm.barHeight = 18;
        ex.EllesmereUIDamageMeters.dm.bgAlpha = 0.35;
        ex.EllesmereUIChat.chat.hideBorders = true;
        ex.EllesmereUIChat.chat.bgAlpha = 0.28;
        ex.EllesmereUIActionBars.bars.MainBar.buttonWidth = 30;
        ex.EllesmereUIActionBars.bars.MainBar.buttonHeight = 30;
        ex.EllesmereUIActionBars.bars.Bar2.buttonWidth = 30;
        ex.EllesmereUIActionBars.bars.Bar2.buttonHeight = 30;
        ex.EllesmereUIMinimap.minimap.mapSize = 156;
      },
    },
    {
      id: "global-solar-vanguard",
      name: "Solar Vanguard",
      author: "Curated • Rog Ness",
      description:
        "Look eroico dorato/ambra con finitura Plating su tutte le barre, Class Resource pips visibili, Action Bars robuste con Proc Glow oro e Info Bar prominente.",
      tags: ["Heroic", "Dorato", "Plating"],
      accentHex: "#F59E0B",
      ufIdx: 5,
      npIdx: 5,
      mutateExtras: (ex) => {
        ex.EllesmereUIResourceBars.general.barTexture = "plating";
        ex.EllesmereUIRaidFrames.healthBarTexture = "plating";
        ex.EllesmereUIDamageMeters.dm.barTexture = "plating";
        ex.EllesmereUIChat.chat.activeUnderlineColor = { r: 0.96, g: 0.62, b: 0.04 };
        ex.EllesmereUIActionBars.procGlowColor = { r: 1, g: 0.82, b: 0.22 };
        ex.EllesmereUIActionBars.bars.MainBar.buttonWidth = 38;
        ex.EllesmereUIActionBars.bars.MainBar.buttonHeight = 38;
        ex.EllesmereUIMythicTimer.timerBarColor = { r: 0.96, g: 0.62, b: 0.04 };
      },
    },
  ];

  return defs.map((d) => {
    const uf = pickUF(d.ufIdx);
    const np = pickNP(d.npIdx);
    return {
      id: d.id,
      name: d.name,
      author: d.author,
      description: d.description,
      tags: d.tags,
      accentHex: d.accentHex,
      builtIn: true,
      fonts: { global: "Gotham Narrow Ultra", outlineMode: "outline" },
      darkMode: uf.darkMode ? structuredClone(uf.darkMode) : undefined,
      customColors: uf.customColors ? structuredClone(uf.customColors) : undefined,
      jiberishIconPack: uf.jiberishIconPack,
      ufProfile: structuredClone(uf.profile),
      npProfile: structuredClone(np.profile),
      extras: patchExtras(d.mutateExtras),
    };
  });
}

export function loadCustomGlobalPresets(): GlobalUiPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.id === "string" && x.ufProfile && x.npProfile && x.extras);
  } catch {
    return [];
  }
}

export function saveCustomGlobalPresets(list: GlobalUiPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

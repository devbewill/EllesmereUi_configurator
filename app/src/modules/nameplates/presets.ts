import type { ClientKind } from "../../codec/profileCodec.ts";
import { createNameplatesDefaults } from "./defaults.ts";
import type { NameplatesProfile } from "./types.ts";

export interface NameplatePreset {
  id: string;
  name: string;
  author: string;
  description: string;
  tags: string[];
  accentHex: string;
  font: string;
  builtIn: boolean;
  createdAt?: number;
  profile: NameplatesProfile;
}

const STORAGE_KEY = "ellesmere_web_custom_np_presets_v1";

function buildPresetProfile(
  patch: Partial<NameplatesProfile>,
  client: ClientKind = "forever"
): NameplatesProfile {
  return {
    ...createNameplatesDefaults(client),
    ...patch,
  };
}

export function getBuiltInNameplatePresets(client: ClientKind = "forever"): NameplatePreset[] {
  return [
    {
      id: "np-bright-fable",
      name: "Bright Fable",
      author: "Originale • Import",
      description:
        "Lo stile autentico delle nameplate di Bright Fable: barra pulita 160×18px, icona cast a tutta altezza, target arrows semplici, Pandemic Glow e decimali salute.",
      tags: ["Bright Fable", "Originale", "M+ / Raid"],
      accentHex: "#9558FB",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: 10, // 160px
          healthBarHeight: 18,
          healthBarTexture: "none",
          castBarTexture: "none",
          castBarHeight: 17,
          castIconFullSize: true,
          showTargetArrows: true,
          targetArrowStyle: "simple",
          targetArrowScale: 1.3,
          targetArrowDouble: false,
          targetArrowColor: { r: 1, g: 1, b: 1 },
          targetGlowStyle: "ellesmereui",
          targetGlowEllesmereUI: true,
          targetGlowBorderColor: true,
          targetGlowHighlight: true,
          targetHighlightAlpha: 0.2,
          targetScale: 100,
          nonTargetAlpha: 100,
          bgAlpha: 0.9,
          bgColor: { r: 0.12, g: 0.12, b: 0.12 },
          borderSize: 1,
          borderColor: { r: 0.067, g: 0.067, b: 0.067 },
          textSlotTop: "enemyName",
          textSlotTopSize: 11,
          textSlotTopYOffset: 0,
          textSlotRight: "healthPercent",
          textSlotRightSize: 10,
          textSlotRightXOffset: -2,
          textSlotRightPctDecimal: true,
          textSlotLeft: "none",
          tankHasAggroEnabled: true,
          tankHasAggro: { r: 0.05, g: 0.82, b: 0.62 },
          miniboss: { r: 0.585, g: 0.348, b: 0.987 },
          boss: { r: 0.387, g: 0.126, b: 0.828 },
          caster: { r: 0.231, g: 0.51, b: 0.965 },
          enemyInCombat: { r: 0.8, g: 0.137, b: 0.137 },
          pandemicGlow: true,
          maxDebuffs: 6,
          debuffIconSize: 26,
          leftSlotYOffset: 22,
          focusColorEnabled: true,
          focusOverlayTexture: "striped-v2",
          focusOverlayAlpha: 0.5,
          friendlyNameOnly: true,
          friendlyNameSize: 15,
          classColorFriendly: true,
          showClassPower: false,
          classPowerShape: "holypower",
          classPowerScale: 2.5,
        },
        client
      ),
    },
    {
      id: "np-frostbite-clean",
      name: "Frostbite Clean",
      author: "Curated • Rog Ness",
      description:
        "Design nordico affilato e leggibilissimo: barra snella 152×13px con texture Melli, bordo ghiaccio sul target, parentesi [ ] laterali e debuff ritagliati.",
      tags: ["Clean", "Slim", "Ghiaccio"],
      accentHex: "#38BDF8",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: 2, // 152px
          healthBarHeight: 13,
          healthBarTexture: "melli",
          castBarTexture: "melli",
          castBarHeight: 13,
          castIconFullSize: false,
          showTargetArrows: true,
          targetArrowStyle: "brackets",
          targetArrowScale: 1.1,
          targetArrowColor: { r: 0.48, g: 0.88, b: 1 },
          targetGlowEllesmereUI: false,
          targetGlowBorderColor: true,
          targetBorderColor: { r: 0.56, g: 0.91, b: 1 },
          targetGlowHighlight: true,
          targetHighlightAlpha: 0.16,
          targetScale: 108,
          nonTargetAlpha: 72,
          bgColor: { r: 0.08, g: 0.1, b: 0.14 },
          bgAlpha: 0.92,
          borderSize: 1,
          borderColor: { r: 0.04, g: 0.06, b: 0.09 },
          textSlotTop: "enemyName",
          textSlotTopSize: 11,
          textSlotTopYOffset: 2,
          textSlotRight: "healthPercent",
          textSlotRightSize: 10,
          textSlotLeft: "level",
          textSlotLeftSize: 9,
          enemyInCombat: { r: 0.86, g: 0.25, b: 0.3 },
          caster: { r: 0.22, g: 0.74, b: 0.97 },
          miniboss: { r: 0.38, g: 0.65, b: 0.98 },
          boss: { r: 0.51, g: 0.55, b: 0.97 },
          tankHasAggroEnabled: true,
          tankHasAggro: { r: 0.18, g: 0.83, b: 0.75 },
          interruptReady: { r: 0.22, g: 0.74, b: 0.97 },
          debuffCropIcons: true,
          debuffIconSize: 24,
          maxDebuffs: 5,
          pandemicGlow: true,
          hashLineEnabled: true,
          hashLinePercent: 20,
          hashLineColor: { r: 0.75, g: 0.95, b: 1 },
          friendlyNameOnly: true,
          friendlyNameSize: 14,
          friendlyBelowName: "guild",
        },
        client
      ),
    },
    {
      id: "np-crimson-tactical",
      name: "Crimson Tactical",
      author: "Curated • Rog Ness",
      description:
        "Pensato per push Mythic+ e Raid impegnativi: barra larga 176×19px, bordo unico avvolgente sulla cast bar, doppie frecce target, Class Resource attive e Low HP Glow.",
      tags: ["Mythic+", "Tactical", "Cast Focus"],
      accentHex: "#EF4444",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: 26, // 176px
          healthBarHeight: 19,
          healthBarTexture: "atrocity",
          castBarTexture: "atrocity",
          castBarHeight: 18,
          wrapBorderCastbar: true,
          wrapBorderSeam: true,
          castIconFullSize: true,
          showTargetArrows: true,
          targetArrowStyle: "sharp",
          targetArrowDouble: true,
          targetArrowScale: 1.3,
          targetArrowColor: { r: 0.97, g: 0.32, b: 0.32 },
          targetGlowEllesmereUI: true,
          targetGlowColor: { r: 0.95, g: 0.26, b: 0.26 },
          targetGlowBorderColor: true,
          targetBorderColor: { r: 1, g: 0.92, b: 0.92 },
          targetGlowHighlight: true,
          targetScale: 112,
          nonTargetAlpha: 68,
          nonTargetCastFull: true,
          bgColor: { r: 0.09, g: 0.07, b: 0.08 },
          borderSize: 1,
          textSlotTop: "enemyName",
          textSlotTopSize: 12,
          textSlotTopYOffset: 2,
          textSlotRight: "healthPctNum",
          textSlotRightSize: 10,
          textSlotLeft: "none",
          enemyInCombat: { r: 0.85, g: 0.16, b: 0.18 },
          miniboss: { r: 0.78, g: 0.19, b: 0.45 },
          boss: { r: 0.65, g: 0.11, b: 0.32 },
          caster: { r: 0.96, g: 0.45, b: 0.13 },
          interruptReady: { r: 0.98, g: 0.45, b: 0.09 },
          importantCastColorEnabled: true,
          importantCastGlow: true,
          showClassPower: true,
          classPowerPos: "bottom",
          classPowerShape: "rectangle",
          classPowerScale: 1.6,
          lowHpGlow: true,
          hashLineEnabled: true,
          hashLinePercent: 30,
          pandemicGlow: true,
          dispelGlow: true,
          debuffIconSize: 26,
          maxDebuffs: 6,
        },
        client
      ),
    },
    {
      id: "np-emerald-pulse",
      name: "Emerald Pulse",
      author: "Curated • Rog Ness",
      description:
        "Finitura Matte elegante con firma verde smeraldo EllesmereUI, overlay striato sul target, Threat % centrale per WoW Forever e barre alleate visibili.",
      tags: ["Ellesmere", "Tank / Forever", "Matte"],
      accentHex: "#10B981",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: 14, // 164px
          healthBarHeight: 16,
          healthBarTexture: "matte",
          castBarTexture: "matte",
          castBarHeight: 15,
          castIconFullSize: false,
          showTargetArrows: true,
          targetArrowStyle: "simple",
          targetArrowScale: 1.2,
          targetArrowColor: { r: 0.05, g: 0.83, b: 0.62 },
          targetGlowEllesmereUI: true,
          targetGlowColor: { r: 0.05, g: 0.83, b: 0.62 },
          targetGlowBorderColor: true,
          targetBorderColor: { r: 0.2, g: 0.92, b: 0.72 },
          targetOverlayTexture: "striped-v2",
          targetOverlayAlpha: 0.28,
          targetScale: 106,
          nonTargetAlpha: 80,
          textSlotTop: "enemyName",
          textSlotTopSize: 11,
          textSlotTopYOffset: 2,
          textSlotRight: "healthPercent",
          textSlotRightSize: 10,
          textSlotLeft: "level",
          textSlotLeftSize: 9,
          tankHasAggroEnabled: true,
          tankHasAggro: { r: 0.05, g: 0.82, b: 0.62 },
          threatPctEnabled: true,
          threatPctPosition: "CENTER",
          threatPctSize: 10,
          miniboss: { r: 0.14, g: 0.68, b: 0.6 },
          boss: { r: 0.06, g: 0.56, b: 0.48 },
          caster: { r: 0.18, g: 0.58, b: 0.95 },
          friendlyNameOnly: false,
          friendlyHealthBarWidth: 140,
          friendlyHealthBarHeight: 12,
          friendlyBelowName: "guild",
          debuffCropIcons: true,
          debuffIconSize: 24,
          pandemicGlow: true,
        },
        client
      ),
    },
    {
      id: "np-obsidian-minimal",
      name: "Obsidian Minimal",
      author: "Curated • Rog Ness",
      description:
        "Zero distrazioni in AoE densi: barra ultra-sottile 142×11px con texture Sheer, non-target attenuati al 58%, badge Focus 'F' e debuff compatti senza bordo.",
      tags: ["Minimal", "AoE", "Compatto"],
      accentHex: "#A1A1AA",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: -8, // 142px
          healthBarHeight: 11,
          healthBarTexture: "sheer",
          castBarTexture: "sheer",
          castBarHeight: 12,
          castIconFullSize: false,
          showTargetArrows: false,
          targetGlowEllesmereUI: false,
          targetGlowBorderColor: true,
          targetBorderColor: { r: 1, g: 1, b: 1 },
          targetGlowHighlight: true,
          targetHighlightAlpha: 0.22,
          targetScale: 105,
          nonTargetAlpha: 58,
          bgColor: { r: 0.06, g: 0.06, b: 0.07 },
          bgAlpha: 0.95,
          borderSize: 1,
          borderColor: { r: 0, g: 0, b: 0 },
          textSlotTop: "enemyName",
          textSlotTopSize: 10,
          textSlotTopYOffset: 1,
          textSlotRight: "healthPercentNoSign",
          textSlotRightSize: 9,
          textSlotLeft: "none",
          enemyInCombat: { r: 0.72, g: 0.22, b: 0.24 },
          miniboss: { r: 0.56, g: 0.43, b: 0.85 },
          boss: { r: 0.45, g: 0.34, b: 0.78 },
          caster: { r: 0.32, g: 0.55, b: 0.85 },
          focusLetterEnabled: true,
          focusLetterSize: 13,
          focusOverlayTexture: "striped-tiny",
          focusOverlayAlpha: 0.45,
          debuffCropIcons: true,
          hideDebuffIconBorder: true,
          debuffIconSize: 21,
          maxDebuffs: 4,
          pandemicGlow: true,
          friendlyNameOnly: true,
          friendlyNameSize: 13,
        },
        client
      ),
    },
    {
      id: "np-solar-vanguard",
      name: "Solar Vanguard",
      author: "Curated • Rog Ness",
      description:
        "Ispirato ai Paladin & Warrior di WoW Forever: barra robusta 170×20px con Plating dorato, frecce classiche, pips risorsa sopra la barra e linea di Execute al 35%.",
      tags: ["Forever", "Heroic", "Dorato"],
      accentHex: "#F59E0B",
      font: "Gotham Narrow Ultra",
      builtIn: true,
      profile: buildPresetProfile(
        {
          healthBarWidth: 20, // 170px
          healthBarHeight: 20,
          healthBarTexture: "plating",
          castBarTexture: "plating",
          castBarHeight: 16,
          castIconFullSize: true,
          showTargetArrows: true,
          targetArrowStyle: "classic",
          targetArrowScale: 1.2,
          targetArrowColor: { r: 0.98, g: 0.78, b: 0.24 },
          targetGlowEllesmereUI: true,
          targetGlowColor: { r: 0.96, g: 0.68, b: 0.16 },
          targetGlowBorderColor: true,
          targetBorderColor: { r: 1, g: 0.86, b: 0.42 },
          targetScale: 110,
          nonTargetAlpha: 78,
          bgColor: { r: 0.12, g: 0.1, b: 0.08 },
          borderSize: 1,
          borderColor: { r: 0.05, g: 0.04, b: 0.03 },
          textSlotTop: "levelName",
          textSlotTopSize: 12,
          textSlotTopYOffset: 3,
          textSlotRight: "healthPercent",
          textSlotRightSize: 11,
          textSlotLeft: "none",
          enemyInCombat: { r: 0.82, g: 0.26, b: 0.14 },
          miniboss: { r: 0.86, g: 0.56, b: 0.14 },
          boss: { r: 0.78, g: 0.24, b: 0.18 },
          caster: { r: 0.28, g: 0.58, b: 0.92 },
          interruptReady: { r: 0.96, g: 0.62, b: 0.04 },
          showClassPower: true,
          classPowerPos: "top",
          classPowerShape: "holypower",
          classPowerScale: 1.8,
          hashLineEnabled: true,
          hashLinePercent: 35,
          hashLineColor: { r: 1, g: 0.88, b: 0.45 },
          pandemicGlow: true,
          dispelGlow: true,
          rangeTextEnabled: true,
          friendlyNameOnly: true,
          friendlyNameSize: 15,
          friendlyBelowName: "guild",
          friendlyShowLevel: true,
        },
        client
      ),
    },
  ];
}

export function loadCustomNameplatePresets(): NameplatePreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.id === "string" && x.profile);
  } catch {
    return [];
  }
}

export function saveCustomNameplatePresets(list: NameplatePreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

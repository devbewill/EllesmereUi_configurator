import { BAR_TEXTURES, BORDER_STYLES, FONT_OPTIONS, FONT_OUTLINE_OPTIONS, WOW_CLASSES } from "../unitFrames/catalog.ts";

export { BAR_TEXTURES, BORDER_STYLES, FONT_OPTIONS, FONT_OUTLINE_OPTIONS, WOW_CLASSES };

export const NP_TEXT_ELEMENT_OPTIONS = [
  { value: "none", label: "Nessuno" },
  { value: "enemyName", label: "Nome Nemico" },
  { value: "levelName", label: "Livello + Nome" },
  { value: "nameLevel", label: "Nome + Livello" },
  { value: "level", label: "Livello" },
  { value: "healthPercent", label: "Salute %" },
  { value: "healthPercentNoSign", label: "Salute % (senza %)" },
  { value: "healthNumber", label: "Salute #" },
  { value: "healthPctNum", label: "Salute % (#)" },
  { value: "healthNumPct", label: "Salute # (%)" },
  { value: "healthPctNumDash", label: "Salute % - #" },
  { value: "healthNumPctDash", label: "Salute # - %" },
  { value: "healthNumMax", label: "Salute # / Max" },
  { value: "targetOfTarget", label: "Target del Target" },
];

export const NP_SLOT_POSITIONS = [
  { value: "top", label: "Sopra (Top)" },
  { value: "left", label: "Sinistra (Left)" },
  { value: "right", label: "Destra (Right)" },
  { value: "topleft", label: "In Alto a Sinistra" },
  { value: "topright", label: "In Alto a Destra" },
  { value: "bottom", label: "Sotto (Bottom)" },
  { value: "none", label: "Disabilitato" },
];

export const NP_CAST_SIDE_OPTIONS = [
  { value: "left", label: "Sinistra" },
  { value: "center", label: "Centro" },
  { value: "right", label: "Destra" },
  { value: "none", label: "Nascosto" },
];

export const NP_OVERLAY_STRIPE_TEXTURES: Record<string, { label: string; url: string }> = {
  "striped-v2": { label: "Stripes", url: "/media/nameplates/striped-v2.png" },
  "striped-wide-v2": { label: "Wide Stripes", url: "/media/nameplates/striped-wide-v2.png" },
  "stripes-medium": { label: "Medium Stripes", url: "/media/nameplates/stripes-medium.png" },
  "stripes-small-close": { label: "Small Dense Stripes", url: "/media/nameplates/stripes-small-close.png" },
  "stripes-small-spread": { label: "Small Spread Stripes", url: "/media/nameplates/stripes-small-spread.png" },
  "striped-tiny": { label: "Tiny Stripes", url: "/media/nameplates/striped-tiny.png" },
};

export const NP_OVERLAY_TEXTURE_OPTIONS = [
  { value: "none", label: "Nessuno" },
  ...Object.entries(NP_OVERLAY_STRIPE_TEXTURES).map(([value, v]) => ({ value, label: v.label })),
  ...BAR_TEXTURES.filter((t) => t.value !== "none").map((t) => ({ value: t.value, label: t.label })),
];

export const NP_ABSORB_STYLES = [
  { value: "blizzard", label: "Blizzard Shield" },
  { value: "striped-v2", label: "Stripes" },
  { value: "clean", label: "Clean Tint" },
  { value: "pixelsShield", label: "Pixels Shield" },
];

export const NP_TARGET_ARROW_STYLES = [
  { value: "simple", label: "Semplice (Chevron)" },
  { value: "classic", label: "Classica (Freccia)" },
  { value: "sharp", label: "Sharp (Punta)" },
  { value: "brackets", label: "Parentesi [ ]" },
];

export const NP_CLASS_POWER_SHAPES = [
  { value: "rectangle", label: "Rettangolo" },
  { value: "square", label: "Quadrato" },
  { value: "circle", label: "Cerchio" },
  { value: "diamond", label: "Diamante" },
  { value: "hexagon", label: "Esagono" },
  { value: "shield", label: "Scudo" },
  { value: "holypower", label: "Holy Power" },
  { value: "combo", label: "Combo Points" },
  { value: "rune", label: "Rune" },
  { value: "shard", label: "Soul Shards" },
];

export const NP_THREAT_MODES = [
  { value: "always", label: "Sempre (Default Forever)" },
  { value: "instances", label: "Solo Istanze / Dungeon" },
  { value: "never", label: "Disabilitato" },
];

export const NP_OOR_MODES = [
  { value: "disabled", label: "Disabilitato" },
  { value: "auto", label: "Auto (Classe/Spec)" },
  { value: "custom", label: "Distanza Custom" },
];

export const NP_FRIENDLY_BELOW_OPTIONS = [
  { value: "none", label: "Nessuno" },
  { value: "guild", label: "Gilda <...>" },
  { value: "title", label: "Titolo" },
  { value: "both", label: "Gilda + Titolo" },
];

export const NP_AURA_TIMER_POSITIONS = [
  { value: "topleft", label: "In Alto a Sinistra" },
  { value: "topright", label: "In Alto a Destra" },
  { value: "bottomleft", label: "In Basso a Sinistra" },
  { value: "bottomright", label: "In Basso a Destra" },
  { value: "center", label: "Centro" },
  { value: "none", label: "Nascosto" },
];

export const NP_THREAT_PCT_POSITIONS = [
  { value: "CENTER", label: "Centro" },
  { value: "LEFT", label: "Sinistra" },
  { value: "RIGHT", label: "Destra" },
  { value: "TOPLEFT", label: "Alto Sinistra" },
  { value: "TOPRIGHT", label: "Alto Destra" },
];

export function resolveBarTextureUrl(key?: string): string | null {
  if (!key || key === "none") return null;
  const found = BAR_TEXTURES.find((t) => t.value === key);
  return found?.textureUrl ?? null;
}

export function resolveOverlayTextureUrl(key?: string): string | null {
  if (!key || key === "none") return null;
  if (NP_OVERLAY_STRIPE_TEXTURES[key]) {
    return NP_OVERLAY_STRIPE_TEXTURES[key].url;
  }
  const found = BAR_TEXTURES.find((t) => t.value === key);
  return found?.textureUrl ?? null;
}

/**
 * Mirrors EllesmereUINameplates.lua live-conversion of legacy targetGlowStyle
 * when individual targetGlowEllesmereUI / targetGlowBorderColor / targetGlowHighlight
 * booleans are not explicitly set.
 */
export function resolveTargetGlowFlags(p: {
  targetGlowStyle?: string;
  targetGlowEllesmereUI?: boolean;
  targetGlowBorderColor?: boolean;
  targetGlowHighlight?: boolean;
  targetGlowBorderSize?: boolean;
}) {
  const style = p.targetGlowStyle ?? "ellesmereui";
  return {
    ellesmereGlow:
      p.targetGlowEllesmereUI !== undefined ? p.targetGlowEllesmereUI : style === "ellesmereui",
    borderColor:
      p.targetGlowBorderColor !== undefined ? p.targetGlowBorderColor : style === "border",
    highlight:
      p.targetGlowHighlight !== undefined ? p.targetGlowHighlight : style === "highlight",
    borderSize: p.targetGlowBorderSize === true,
  };
}

/**
 * Exact option catalogues extracted directly from EllesmereUI 10.2.1 Lua source
 * (EllesmereUI.lua, EllesmereUI_PixelPerfect.lua, EUI_UnitFrames_Options.lua).
 */

import type { EUIThemeKey } from "./types.ts";

export interface SelectOption {
  value: string;
  label: string;
  separator?: boolean;
  textureUrl?: string;
}

export const EUI_THEMES: Record<
  EUIThemeKey,
  { label: string; accent: string; accentRgb: string; lightAccent: string; lightAccentRgb: string }
> = {
  "EllesmereUI Forever": { label: "EllesmereUI Forever", accent: "#DCA77F", accentRgb: "220, 167, 127", lightAccent: "#A66335", lightAccentRgb: "166, 99, 53" },
  "EllesmereUI":         { label: "EllesmereUI Teal",    accent: "#0CD29D", accentRgb: "12, 210, 157",  lightAccent: "#098F6B", lightAccentRgb: "9, 143, 107" },
  "Horde":               { label: "Horde",               accent: "#FF5A1F", accentRgb: "255, 90, 31",   lightAccent: "#D9430F", lightAccentRgb: "217, 67, 15" },
  "Alliance":            { label: "Alliance",            accent: "#3FA7FF", accentRgb: "63, 167, 255",  lightAccent: "#1D75D8", lightAccentRgb: "29, 117, 216" },
  "Midnight":            { label: "Midnight",            accent: "#7841C8", accentRgb: "120, 65, 200",  lightAccent: "#6634B3", lightAccentRgb: "102, 52, 179" },
  "Dark":                { label: "Neutral",             accent: "#E5E5E5", accentRgb: "229, 229, 229", lightAccent: "#3B3530", lightAccentRgb: "59, 53, 48" },
};

export const WOW_CLASSES: Record<
  string,
  { name: string; color: string; powerType: string; powerColor: string; spell: string; castTime: number }
> = {
  WARRIOR:     { name: "Warrior",      color: "#C69B6D", powerType: "Rage",    powerColor: "#FF0000", spell: "Slam",           castTime: 1.5 },
  PALADIN:     { name: "Paladin",      color: "#F48CBA", powerType: "Mana",    powerColor: "#0070DD", spell: "Holy Light",     castTime: 2.5 },
  HUNTER:      { name: "Hunter",       color: "#AAD372", powerType: "Mana",    powerColor: "#0070DD", spell: "Aimed Shot",     castTime: 2.5 },
  ROGUE:       { name: "Rogue",        color: "#FFF468", powerType: "Energy",  powerColor: "#FFF569", spell: "Pick Lock",      castTime: 2.0 },
  PRIEST:      { name: "Priest",       color: "#FFFFFF", powerType: "Mana",    powerColor: "#0070DD", spell: "Greater Heal",   castTime: 2.5 },
  SHAMAN:      { name: "Shaman",       color: "#0070DD", powerType: "Mana",    powerColor: "#0070DD", spell: "Chain Lightning", castTime: 2.0 },
  MAGE:        { name: "Mage",         color: "#3FC7EB", powerType: "Mana",    powerColor: "#0070DD", spell: "Frostbolt",      castTime: 2.0 },
  WARLOCK:     { name: "Warlock",      color: "#8788EE", powerType: "Mana",    powerColor: "#0070DD", spell: "Shadow Bolt",    castTime: 2.5 },
  DRUID:       { name: "Druid",        color: "#FF7C0A", powerType: "Mana",    powerColor: "#0070DD", spell: "Starfire",       castTime: 2.5 },
  DEATHKNIGHT: { name: "Death Knight", color: "#C41E3A", powerType: "Runic",   powerColor: "#00D1FF", spell: "Army of the Dead", castTime: 2.0 },
  MONK:        { name: "Monk",         color: "#00FF98", powerType: "Energy",  powerColor: "#FFF569", spell: "Vivify",         castTime: 1.5 },
  DEMONHUNTER: { name: "Demon Hunter", color: "#A330C9", powerType: "Fury",    powerColor: "#C842F5", spell: "Eye Beam",       castTime: 2.0 },
  EVOKER:      { name: "Evoker",       color: "#33937F", powerType: "Mana",    powerColor: "#0070DD", spell: "Living Flame",   castTime: 1.5 },
};

export const BAR_TEXTURES: SelectOption[] = [
  { value: "none",             label: "None (Solid)" },
  { value: "melli",            label: "Melli (ElvUI)",     textureUrl: "/media/textures/melli.png" },
  { value: "atrocity",         label: "Atrocity",          textureUrl: "/media/textures/atrocity.png" },
  { value: "fade",             label: "Fade",              textureUrl: "/media/textures/fade.png" },
  { value: "fade-right",       label: "Fade Right",        textureUrl: "/media/textures/fade-right.png" },
  { value: "thin-line-top",    label: "Thin Line Top",     textureUrl: "/media/textures/thin-line-top.png" },
  { value: "thin-line-bottom", label: "Thin Line Bottom",  textureUrl: "/media/textures/thin-line-bottom.png" },
  { value: "beautiful",        label: "Beautiful",         textureUrl: "/media/textures/beautiful.png" },
  { value: "plating",          label: "Plating",           textureUrl: "/media/textures/plating.png" },
  { value: "divide",           label: "Divide",            textureUrl: "/media/textures/divide.png" },
  { value: "glass",            label: "Glass",             textureUrl: "/media/textures/glass.png" },
  { value: "gradient-lr",      label: "Gradient Right",    textureUrl: "/media/textures/gradient-lr.png" },
  { value: "gradient-rl",      label: "Gradient Left",     textureUrl: "/media/textures/gradient-rl.png" },
  { value: "gradient-bt",      label: "Gradient Up",       textureUrl: "/media/textures/gradient-bt.png" },
  { value: "gradient-tb",      label: "Gradient Down",     textureUrl: "/media/textures/gradient-tb.png" },
  { value: "matte",            label: "Matte",             textureUrl: "/media/textures/matte.png" },
  { value: "sheer",            label: "Sheer",             textureUrl: "/media/textures/sheer.png" },
  { value: "pixels-fill",      label: "Pixels Fill",       textureUrl: "/media/textures/pixels-fill.png" },
  { value: "pixels-dark",      label: "Pixels Dark",       textureUrl: "/media/textures/pixels-dark.png" },
  { value: "pixels-bg",        label: "Pixels Background", textureUrl: "/media/textures/pixels-bg.png" },
  { value: "blinkii-diamonds", label: "Blinkii Diamonds",  textureUrl: "/media/textures/blinkii-diamonds.png" },
  { value: "kringel-window",   label: "Kringel Window",    textureUrl: "/media/textures/kringel-window.png" },
  // JiberishMedia SharedMedia statusbar textures (sm:<Name>)
  { value: "sm:Jiberwatch",       label: "Jiberwatch (Jiberish)",       textureUrl: "/media/jiberish-textures/Jiberwatch.png" },
  { value: "sm:JiberwatchFlip",   label: "JiberwatchFlip (Jiberish)",   textureUrl: "/media/jiberish-textures/JiberwatchFlip.png" },
  { value: "sm:20Bushido",        label: "20Bushido (Jiberish)",        textureUrl: "/media/jiberish-textures/20Bushido.png" },
  { value: "sm:NewBushidoHealth", label: "NewBushidoHealth (Jiberish)", textureUrl: "/media/jiberish-textures/NewBushidoHealth.png" },
  { value: "sm:Spacebar-Classic", label: "Spacebar-Classic (Jiberish)", textureUrl: "/media/jiberish-textures/Spacebar-Classic.png" },
  { value: "sm:Spacebar-Sharp",   label: "Spacebar-Sharp (Jiberish)",   textureUrl: "/media/jiberish-textures/Spacebar-Sharp.png" },
  { value: "sm:Spacebar-Soft",    label: "Spacebar-Soft (Jiberish)",    textureUrl: "/media/jiberish-textures/Spacebar-Soft.png" },
];

export const FONT_OPTIONS: SelectOption[] = [
  // EllesmereUI built-in fonts
  { value: "Gotham Narrow Ultra", label: "Gotham Narrow Ultra (EUI Narrow Heavy)" },
  { value: "Gotham Narrow",       label: "Gotham Narrow (EUI Narrow Sans)" },
  { value: "Expressway",          label: "Expressway (EUI Highway)" },
  { value: "Expressway Bold",     label: "Expressway Bold" },
  { value: "Expressway CAPS",     label: "Expressway CAPS" },
  { value: "Avant Garde",         label: "Avant Garde" },
  { value: "Arial Bold",          label: "Arial Bold" },
  { value: "Poppins",             label: "Poppins" },
  { value: "Fira Sans Medium",    label: "Fira Sans Medium" },
  { value: "Fira Sans Bold",      label: "Fira Sans Bold" },
  { value: "Fira Sans Light",     label: "Fira Sans Light" },
  { value: "Arial Narrow",        label: "Arial Narrow" },
  { value: "Barlow Condensed",    label: "Barlow Condensed" },
  { value: "Changa",              label: "Changa" },
  { value: "Cinzel Decorative",   label: "Cinzel Decorative" },
  { value: "Exo",                 label: "Exo" },
  { value: "Future X Black",      label: "Future X Black" },
  { value: "Russo One",           label: "Russo One" },
  { value: "Ubuntu",              label: "Ubuntu" },
  { value: "Homespun",            label: "Homespun" },
  { value: "HWT Artz",            label: "HWT Artz" },
  { value: "KMT Kimberley",       label: "KMT Kimberley" },
  { value: "KMT Ninja Naruto",    label: "KMT Ninja Naruto" },
  // JiberishMedia SharedMedia fonts
  { value: "Poppins-Black",       label: "Poppins-Black (Jiberish)" },
  { value: "Rubik-Black",         label: "Rubik-Black (Jiberish)" },
  { value: "Rubik-BlackItalic",   label: "Rubik-BlackItalic (Jiberish)" },
  { value: "Rubik-Bold",          label: "Rubik-Bold (Jiberish)" },
  { value: "Rubik-Regular",       label: "Rubik-Regular (Jiberish)" },
  { value: "Urbanist-Black",      label: "Urbanist-Black (Jiberish)" },
  { value: "SpaceGrotesk-Bold",   label: "SpaceGrotesk-Bold (Jiberish)" },
  { value: "Changa-ExtraBold",    label: "Changa-ExtraBold (Jiberish)" },
  { value: "Catamaran-Black",     label: "Catamaran-Black (Jiberish)" },
  { value: "Raleway-Black",       label: "Raleway-Black (Jiberish)" },
  { value: "ProtestStrike",       label: "ProtestStrike (Jiberish)" },
  { value: "Fredoka",             label: "Fredoka (Jiberish)" },
  { value: "LuckiestGuy",         label: "LuckiestGuy (Jiberish)" },
  { value: "SigmarOne",           label: "SigmarOne (Jiberish)" },
  { value: "BowlbyOne",           label: "BowlbyOne (Jiberish)" },
  { value: "RussoOne",            label: "RussoOne (Jiberish)" },
  { value: "TacOne",              label: "TacOne (Jiberish)" },
  { value: "GasoekOne",           label: "GasoekOne (Jiberish)" },
];

export const FONT_OUTLINE_OPTIONS: SelectOption[] = [
  { value: "outline",      label: "Outline (1px)" },
  { value: "thickoutline", label: "Thick Outline (2px)" },
  { value: "none",         label: "None (Drop Shadow)" },
];

export const CASTBAR_TEXTURES: SelectOption[] = [
  { value: "inherit", label: "Inherit Health Bar" },
  ...BAR_TEXTURES,
];

export const BORDER_STYLES: SelectOption[] = [
  { value: "solid",           label: "Solid" },
  { value: "shadow",          label: "Shadow" },
  { value: "glow",            label: "Glow" },
  { value: "blizz",           label: "Blizzard" },
  { value: "lightspark",      label: "Lightspark Border" },
  { value: "dialog",          label: "Blizzard Dialog" },
  { value: "pixels",          label: "Pixels" },
  { value: "pixels-textured", label: "Pixels Textured" },
];

export const FRAME_SOURCE_OPTIONS: SelectOption[] = [
  { value: "eui",      label: "EllesmereUI" },
  { value: "blizzard", label: "Blizzard Default" },
  { value: "hidden",   label: "Hidden" },
];

export const BAR_VISIBILITY_OPTIONS: SelectOption[] = [
  { value: "always",    label: "Always Show" },
  { value: "combat",    label: "In Combat Only" },
  { value: "target",    label: "In Combat or Target" },
  { value: "mouseover", label: "Mouseover Only" },
  { value: "never",     label: "Hidden" },
];

export const HEALTH_TEXT_CONTENT_OPTIONS: SelectOption[] = [
  { value: "none",            label: "None" },
  { value: "custom",          label: "Custom Format" },
  { value: "name",            label: "Name" },
  { value: "nametotarget",    label: "Name > Target" },
  { value: "targetname",      label: "Target" },
  { value: "levelname",       label: "Level | Name" },
  { value: "namelevel",       label: "Name | Level" },
  { value: "level",           label: "Level" },
  { value: "perhp",           label: "Health %" },
  { value: "perhpnosign",     label: "Health % (No Sign)" },
  { value: "curhpshort",      label: "Health #" },
  { value: "healthshort",     label: "Health # Short (230.5K)" },
  { value: "curmaxhp",        label: "Health # / Max #" },
  { value: "missinghp",       label: "Health Missing #" },
  { value: "perhpnum",        label: "Health % | #" },
  { value: "both",            label: "Health # | %" },
  { value: "bothdash",        label: "Health # - %" },
  { value: "perhpnumdash",    label: "Health % - #" },
  { value: "absorb",          label: "Absorb Amount" },
  { value: "absorbshort",     label: "Absorb Short (230k)" },
  { value: "healabsorb",      label: "Heal Absorb Amount" },
  { value: "healabsorbshort", label: "Heal Absorb Short (80k)" },
  { value: "group",           label: "Group Number" },
];

export const BTB_TEXT_CONTENT_OPTIONS: SelectOption[] = [
  { value: "none",        label: "None" },
  { value: "custom",      label: "Custom Format" },
  { value: "name",        label: "Name" },
  { value: "perhp",       label: "Health %" },
  { value: "perhpnosign", label: "Health % (No Sign)" },
  { value: "curhpshort",  label: "Health #" },
  { value: "healthshort", label: "Health # Short" },
  { value: "curmaxhp",    label: "Health # / Max #" },
  { value: "missinghp",   label: "Health Missing #" },
  { value: "perhpnum",    label: "Health % | #" },
  { value: "both",        label: "Health # | %" },
  { value: "perpp",       label: "Power %" },
  { value: "curpp",       label: "Power Value" },
  { value: "curmaxpp",    label: "Power Value / Max" },
  { value: "curhp_curpp", label: "Health | Power Value" },
  { value: "perhp_perpp", label: "Health | Power %" },
];

export const POWER_POSITION_OPTIONS: SelectOption[] = [
  { value: "below",           label: "Below Health Bar" },
  { value: "above",           label: "Above Health Bar" },
  { value: "detached_bottom", label: "Detached Bottom" },
  { value: "detached_top",    label: "Detached Top" },
  { value: "none",            label: "None" },
];

export const POWER_TEXT_POS_OPTIONS: SelectOption[] = [
  { value: "none",   label: "None" },
  { value: "left",   label: "Left" },
  { value: "center", label: "Center" },
  { value: "right",  label: "Right" },
];

export const POWER_TEXT_FORMAT_OPTIONS: SelectOption[] = [
  { value: "none",   label: "None" },
  { value: "custom", label: "Custom Format" },
  { value: "smart",  label: "Smart Text" },
  { value: "curpp",  label: "Power Value" },
  { value: "perpp",  label: "Power %" },
  { value: "both",   label: "Value | %" },
];

export const CLASS_POWER_STYLE_OPTIONS: SelectOption[] = [
  { value: "none",     label: "None" },
  { value: "modern",   label: "Modern" },
  { value: "blizzard", label: "Blizzard" },
];

export const CLASS_POWER_POS_OPTIONS: SelectOption[] = [
  { value: "above",  label: "Above Health Bar" },
  { value: "top",    label: "Top" },
  { value: "bottom", label: "Bottom" },
];

export const FOREVER_COMBO_LOC_OPTIONS: SelectOption[] = [
  { value: "target", label: "On Target Frame" },
  { value: "player", label: "On Player Frame" },
  { value: "never",  label: "Never" },
];

export const ABSORB_STYLE_OPTIONS: SelectOption[] = [
  { value: "none",                  label: "None" },
  { value: "striped",               label: "Striped" },
  { value: "stripedReversed",       label: "Striped Reversed" },
  { value: "stripedThick",          label: "Striped Thick" },
  { value: "stripedThickR",         label: "Striped Thick Reversed" },
  { value: "clean",                 label: "Clean (Solid)" },
  { value: "blizzard",              label: "Blizzard" },
  { value: "largeStripes",          label: "Large Stripes" },
  { value: "largeStripesR",         label: "Large Stripes Reversed" },
  { value: "largeOutlinedStripes",  label: "Large Outlined Stripes" },
  { value: "pixelsShield",          label: "Pixels Shield" },
];

export const ABSORB_BAR_POS_OPTIONS: SelectOption[] = [
  { value: "none",   label: "None" },
  { value: "top",    label: "Top Edge" },
  { value: "bottom", label: "Bottom Edge" },
];

export const ABSORB_GLOW_TEX_OPTIONS: SelectOption[] = [
  { value: "blizzard",         label: "Blizzard" },
  { value: "pixelsGlow",       label: "Pixels Glow" },
  { value: "pixelsOvershield", label: "Pixels Overshield" },
];

export const AURA_ANCHOR_OPTIONS: SelectOption[] = [
  { value: "none",        label: "None" },
  { value: "topleft",     label: "Top Left" },
  { value: "topright",    label: "Top Right" },
  { value: "bottomleft",  label: "Bottom Left" },
  { value: "bottomright", label: "Bottom Right" },
  { value: "left",        label: "Left" },
  { value: "right",       label: "Right" },
];

export const AURA_GROWTH_OPTIONS: SelectOption[] = [
  { value: "auto",  label: "Auto" },
  { value: "up",    label: "Up" },
  { value: "down",  label: "Down" },
  { value: "left",  label: "Left" },
  { value: "right", label: "Right" },
];

export const PORTRAIT_STYLE_OPTIONS: SelectOption[] = [
  { value: "none",       label: "None" },
  { value: "attached",   label: "Attached" },
  { value: "detached",   label: "Detached" },
  { value: "barOverlay", label: "Health Bar Overlay" },
];

export const PORTRAIT_ART_OPTIONS: SelectOption[] = [
  { value: "3d",    label: "3D Portrait" },
  { value: "2d",    label: "2D Portrait" },
  { value: "class", label: "Class Icon" },
];

export const PORTRAIT_NONPLAYER_OPTIONS: SelectOption[] = [
  { value: "2d",   label: "2D Portrait" },
  { value: "3d",   label: "3D Portrait" },
  { value: "none", label: "Nothing" },
];

export const CLASS_SPRITE_GRID: Record<string, [number, number]> = {
  WARRIOR:     [0, 0],
  MAGE:        [1, 0],
  ROGUE:       [2, 0],
  DRUID:       [3, 0],
  EVOKER:      [4, 0],
  HUNTER:      [0, 1],
  SHAMAN:      [1, 1],
  PRIEST:      [2, 1],
  WARLOCK:     [3, 1],
  PALADIN:     [0, 2],
  DEATHKNIGHT: [1, 2],
  MONK:        [2, 2],
  DEMONHUNTER: [3, 2],
};

export const JIBERISH_ICON_PACKS: SelectOption[] = [
  { value: "ji:fabledclass",     label: "Fabled Class (Jiberish)" },
  { value: "ji:fabled",          label: "Fabled (Jiberish)" },
  { value: "ji:fabledcore",      label: "Fabled Core (Jiberish)" },
  { value: "ji:fableddimension", label: "Fabled Dimension (Jiberish)" },
  { value: "ji:fabledmyth",      label: "Fabled Myth (Jiberish)" },
  { value: "ji:fabledpixels",    label: "Fabled Pixels (Jiberish)" },
  { value: "ji:fabledpixelsv2",  label: "Fabled Pixels v2 (Jiberish)" },
  { value: "ji:fabledrealm",     label: "Fabled Realm (Jiberish)" },
  { value: "ji:fabledrealmv2",   label: "Fabled Realm v2 (Jiberish)" },
  { value: "ji:fabledregalia",   label: "Fabled Regalia (Jiberish)" },
  { value: "ji:intothevoid",     label: "Into The VOID (Jiberish)" },
];

export function getIconPackSheetUrl(pack: string): string {
  if (pack.startsWith("ji:")) {
    return `/media/icons/jiberish/${pack.slice(3)}.png`;
  }
  const validEui = ["modern", "arcade", "glyph", "legend", "midnight", "pixel", "pixelsComic", "runic"];
  const key = validEui.includes(pack) ? pack : "glyph";
  return `/media/icons/eui-class/${key}.png`;
}

export const CLASS_THEME_SUB_OPTIONS: SelectOption[] = [
  { value: "glyph",       label: "Glyph (EUI)" },
  { value: "modern",      label: "Modern (EUI)" },
  { value: "arcade",      label: "Arcade (EUI)" },
  { value: "legend",      label: "Legend (EUI)" },
  { value: "midnight",    label: "Midnight (EUI)" },
  { value: "pixel",       label: "Pixel (EUI)" },
  { value: "pixelsComic", label: "Comic (EUI)" },
  { value: "runic",       label: "Runic (EUI)" },
  ...JIBERISH_ICON_PACKS,
];

export const DETACHED_PORTRAIT_SHAPES: SelectOption[] = [
  { value: "none",         label: "None" },
  { value: "portrait",     label: "Portrait" },
  { value: "circle",       label: "Circle" },
  { value: "pixelsCircle", label: "Pixels Circle" },
  { value: "square",       label: "Square" },
  { value: "csquare",      label: "Rounded Square" },
  { value: "diamond",      label: "Diamond" },
  { value: "hexagon",      label: "Hexagon" },
  { value: "shield",       label: "Shield" },
];

export const BTB_POSITION_OPTIONS: SelectOption[] = [
  { value: "top",             label: "Top" },
  { value: "bottom",          label: "Bottom" },
  { value: "detached_top",    label: "Detached Top" },
  { value: "detached_bottom", label: "Detached Bottom" },
];

export const CLASS_ICON_STYLE_OPTIONS: SelectOption[] = [
  { value: "none",        label: "None" },
  { value: "glyph",       label: "Glyph (EUI)" },
  { value: "modern",      label: "Modern (EUI)" },
  { value: "arcade",      label: "Arcade (EUI)" },
  { value: "legend",      label: "Legend (EUI)" },
  { value: "midnight",    label: "Midnight (EUI)" },
  { value: "pixel",       label: "Pixel (EUI)" },
  { value: "pixelsComic", label: "Comic (EUI)" },
  { value: "runic",       label: "Runic (EUI)" },
  ...JIBERISH_ICON_PACKS,
];

export const COMBAT_INDICATOR_STYLE_OPTIONS: SelectOption[] = [
  { value: "none",     label: "None" },
  { value: "class",    label: "Class Icon" },
  { value: "swords",   label: "Crossed Swords" },
  { value: "blizzard", label: "Blizzard" },
  { value: "pixels",   label: "Pixels" },
];

export const COMBAT_INDICATOR_POS_OPTIONS: SelectOption[] = [
  { value: "healthbar", label: "Health Bar" },
  { value: "topleft",   label: "Top Left" },
  { value: "topright",  label: "Top Right" },
  { value: "bottomleft", label: "Bottom Left" },
  { value: "bottomright", label: "Bottom Right" },
  { value: "center",    label: "Center" },
];

export const CORNER_POS_OPTIONS: SelectOption[] = [
  { value: "topleft",     label: "Top Left" },
  { value: "topright",    label: "Top Right" },
  { value: "bottomleft",  label: "Bottom Left" },
  { value: "bottomright", label: "Bottom Right" },
  { value: "left",        label: "Left" },
  { value: "right",       label: "Right" },
  { value: "center",      label: "Center" },
];

export const THREAT_PCT_POS_OPTIONS: SelectOption[] = [
  { value: "RIGHT",    label: "Inside Right" },
  { value: "LEFT",     label: "Inside Left" },
  { value: "CENTER",   label: "Inside Center" },
  { value: "OUTRIGHT", label: "Outside Right" },
  { value: "OUTLEFT",  label: "Outside Left" },
];

export const FACTION_MODE_OPTIONS: SelectOption[] = [
  { value: "off",    label: "Off" },
  { value: "always", label: "Always" },
  { value: "pvp",    label: "PvP Flagged Only" },
];

export const SIMPLE_AURA_SIDE_OPTIONS: SelectOption[] = [
  { value: "none",  label: "None" },
  { value: "left",  label: "Left" },
  { value: "right", label: "Right" },
];

export const AURA_TEXT_POS_OPTIONS: SelectOption[] = [
  { value: "CENTER",      label: "Center" },
  { value: "TOP",         label: "Top" },
  { value: "BOTTOM",      label: "Bottom" },
  { value: "TOPLEFT",     label: "Top Left" },
  { value: "TOPRIGHT",    label: "Top Right" },
  { value: "BOTTOMLEFT",  label: "Bottom Left" },
  { value: "BOTTOMRIGHT", label: "Bottom Right" },
];

export const DISPEL_OVERLAY_OPTIONS: SelectOption[] = [
  { value: "none",   label: "None" },
  { value: "border", label: "Border" },
  { value: "fill",   label: "Fill Overlay" },
  { value: "both",   label: "Border + Fill" },
];

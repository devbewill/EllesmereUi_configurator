import React from "react";
import { Shield, Swords, Crown, Skull, Flame, Smile } from "lucide-react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { BAR_TEXTURES, WOW_CLASSES } from "./catalog.ts";
import type { AllUnitKey, PreviewSimulationState, UnitFramesProfile, UnitSettings } from "./types.ts";
import { rgbToCss } from "../../components/eui/Widgets.tsx";
import { ClassIconSprite } from "../../components/eui/ClassIconSprite.tsx";

export type PreviewComponentSection =
  | "health"
  | "power"
  | "portrait"
  | "text-left"
  | "text-right"
  | "text-center"
  | "text-extra"
  | "castbar"
  | "classres"
  | "textbar"
  | "auras"
  | "extras"
  | "absorbs";

export interface PreviewComponentSelection {
  section: PreviewComponentSection;
  label: string;
  unitKey: AllUnitKey;
}

interface UnitFrameRendererProps {
  unitKey: AllUnitKey;
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  sim: PreviewSimulationState;
  scale?: number;
  compact?: boolean;
  onSelectComponent?: (sel: PreviewComponentSelection) => void;
  onHoverComponent?: (label: string | null) => void;
}

const REACTION_COLORS = {
  hostile:  "#cc3333",
  neutral:  "#e5c83b",
  friendly: "#2ecc71",
};

const UNIT_SAMPLE_NAMES: Record<AllUnitKey, string> = {
  player: "Rog Ness",
  target: "Uxkid",
  focus: "Doomguard",
  boss: "Kel'Thuzad",
  targettarget: "Arthas",
  focustarget: "Thrall",
  pet: "Shadowclaw",
};

// Exact EllesmereUI.SHAPE_INSETS from EllesmereUI_PixelPerfect.lua:1345
const SHAPE_INSETS: Record<string, number> = {
  circle: 17,
  csquare: 17,
  diamond: 14,
  hexagon: 17,
  pixelsCircle: 17,
  portrait: 17,
  shield: 13,
  square: 17,
};

const WOW_OUTLINE_SHADOW =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 1px 2px rgba(0,0,0,0.9)";

const WOW_THICK_OUTLINE_SHADOW =
  "-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 -1.5px 0 #000, 0 1.5px 0 #000, -1.5px 0 0 #000, 1.5px 0 0 #000";

function getTextShadowForOutline(mode?: string): string {
  if (mode === "thickoutline") return WOW_THICK_OUTLINE_SHADOW;
  if (mode === "none") return "1px 1px 2px rgba(0,0,0,0.95)";
  return WOW_OUTLINE_SHADOW;
}

function formatNumber(n: number, useDecimal: boolean, isBoss: boolean, boss2: boolean, percentOnly: boolean): string {
  if (n >= 1_000_000) {
    const decimals = useDecimal && !percentOnly ? (isBoss && boss2 ? 2 : 1) : 1;
    return `${(n / 1_000_000).toFixed(decimals)}M`;
  }
  if (n >= 10_000) {
    const decimals = useDecimal && !percentOnly ? (isBoss && boss2 ? 2 : 1) : 0;
    return `${(n / 1_000).toFixed(decimals)}K`;
  }
  return n.toLocaleString("en-US");
}

function formatPercent(pct: number, profile: UnitFramesProfile, isBoss: boolean, withSign = true): string {
  const dec = !!profile.showDecimalOnText;
  let str: string;
  if (dec) {
    const places = isBoss && profile.showDecimalBoss2 !== false ? 2 : 1;
    str = pct.toFixed(places);
    if (profile.showDecimalTrimZeros) {
      str = str.replace(/\.0+$/, "");
    }
  } else {
    str = String(Math.round(pct));
  }
  return withSign ? `${str}%` : str;
}

function resolveTextContent(
  content: string | undefined,
  customFmt: string | undefined,
  unitKey: AllUnitKey,
  profile: UnitFramesProfile,
  sim: PreviewSimulationState,
  showPowerPctSign = true
): string {
  if (!content || content === "none") return "";
  const isBoss = unitKey === "boss";
  const maxHp = isBoss ? 1420000 : unitKey === "target" ? 284500 : unitKey === "player" ? 18420 : 12400;
  const curHp = Math.round((maxHp * sim.hpPercent) / 100);
  const missHp = maxHp - curHp;
  const absorb = Math.round((maxHp * sim.absorbPercent) / 100);
  const healAbsorb = Math.round((maxHp * sim.healAbsorbPercent) / 100);
  const maxPp = 10000;
  const curPp = Math.round((maxPp * sim.powerPercent) / 100);
  const name = UNIT_SAMPLE_NAMES[unitKey];
  const level = isBoss ? "??" : "60";
  const clsSuffix =
    unitKey === "target" && sim.targetClassification === "elite"
      ? "+"
      : sim.targetClassification === "rare"
        ? "R"
        : sim.targetClassification === "rareelite"
          ? "R+"
          : "";

  const dec = !!profile.showDecimalOnText;
  const boss2 = profile.showDecimalBoss2 !== false;
  const pctOnly = !!profile.showDecimalPercentOnly;

  const hpStr = formatNumber(curHp, dec, isBoss, boss2, pctOnly);
  const maxHpStr = formatNumber(maxHp, dec, isBoss, boss2, pctOnly);
  const pctStr = formatPercent(sim.hpPercent, profile, isBoss, true);
  const pctNoSign = formatPercent(sim.hpPercent, profile, isBoss, false);
  const ppSuffix = showPowerPctSign ? "%" : "";

  switch (content) {
    case "name": return name;
    case "nametotarget": return `${name} > Rog Ness`;
    case "targetname": return "Rog Ness";
    case "levelname": return `${level}${clsSuffix} ${name}`;
    case "namelevel": return `${name} ${level}${clsSuffix}`;
    case "level": return `${level}${clsSuffix}`;
    case "perhp": return pctStr;
    case "perhpnosign": return pctNoSign;
    case "curhpshort":
    case "healthshort": return hpStr;
    case "curmaxhp": return `${hpStr} / ${maxHpStr}`;
    case "missinghp": return missHp > 0 ? `-${formatNumber(missHp, dec, isBoss, boss2, pctOnly)}` : "";
    case "perhpnum": return `${pctStr} | ${hpStr}`;
    case "both": return `${hpStr} | ${pctStr}`;
    case "bothdash": return `${hpStr} - ${pctStr}`;
    case "perhpnumdash": return `${pctStr} - ${hpStr}`;
    case "absorb":
    case "absorbshort": return absorb > 0 ? `+${formatNumber(absorb, dec, isBoss, boss2, pctOnly)}` : "";
    case "healabsorb":
    case "healabsorbshort": return healAbsorb > 0 ? `-${formatNumber(healAbsorb, dec, isBoss, boss2, pctOnly)}` : "";
    case "group": return "G1";
    case "smart":
    case "perpp": return `${Math.round(sim.powerPercent)}${ppSuffix}`;
    case "curpp": return curPp.toLocaleString("en-US");
    case "curmaxpp": return `${curPp.toLocaleString("en-US")} / ${maxPp.toLocaleString("en-US")}`;
    case "curhp_curpp": return `${hpStr} | ${curPp}`;
    case "perhp_perpp": return `${pctStr} | ${Math.round(sim.powerPercent)}%`;
    case "custom": {
      const fmt = customFmt || "[name] [perhp]";
      return fmt
        .replace(/\[name[^\]]*\]/g, name)
        .replace(/\[level\]/g, level)
        .replace(/\[perhp\]/g, pctStr)
        .replace(/\[hp[^\]]*\]/g, hpStr)
        .replace(/\[perpp\]/g, `${Math.round(sim.powerPercent)}%`)
        .replace(/\[pp[^\]]*\]/g, String(curPp));
    }
    default: return "";
  }
}

function getBorderShadow(style: string, size: number, colorCss: string): React.CSSProperties {
  if (!size || size <= 0) return {};
  if (style === "shadow") {
    return {
      boxShadow: `0 0 ${size * 5 + 4}px ${Math.max(1, size)}px ${colorCss}, 0 0 0 1px rgba(0,0,0,0.92)`,
    };
  }
  if (style === "glow") {
    return {
      boxShadow: `0 0 ${size * 4 + 4}px ${Math.max(1, size)}px ${colorCss}, inset 0 0 0 1px ${colorCss}`,
    };
  }
  if (style === "blizz" || style === "dialog") {
    return {
      border: `${Math.max(1, size + 1)}px ridge ${colorCss}`,
      boxShadow: "0 2px 6px rgba(0,0,0,0.7)",
    };
  }
  if (style === "pixels" || style === "pixels-textured") {
    return {
      outline: `${Math.max(1, size)}px solid ${colorCss}`,
      boxShadow: `0 0 0 ${Math.max(1, size) + 1}px #000`,
    };
  }
  return { boxShadow: `0 0 0 ${size}px ${colorCss}` };
}

function getDetachedShapeClip(shape: string): React.CSSProperties {
  switch (shape) {
    case "circle":
    case "pixelsCircle":
      return { borderRadius: "50%" };
    case "csquare":
      return { borderRadius: 10 };
    case "diamond":
      return { clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" };
    case "hexagon":
      return { clipPath: "polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)" };
    case "shield":
      return { clipPath: "polygon(8% 6%, 92% 6%, 92% 55%, 50% 98%, 8% 55%)" };
    case "portrait":
      return { borderRadius: "50% 50% 42% 42%" };
    default:
      return { borderRadius: 2 };
  }
}

/** Stylized WoW character portrait silhouette SVG for authentic 2D/3D portrait preview */
const PortraitArtSvg: React.FC<{ isEnemy: boolean; accent: string }> = ({ isEnemy, accent }) => (
  <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", display: "block" }}>
    <defs>
      <radialGradient id={isEnemy ? "pBgEnemy" : "pBgHero"} cx="50%" cy="38%" r="65%">
        <stop offset="0%" stopColor={isEnemy ? "#5c2018" : "#2c3d52"} />
        <stop offset="65%" stopColor={isEnemy ? "#260d0b" : "#151a22"} />
        <stop offset="100%" stopColor="#09090b" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill={`url(#${isEnemy ? "pBgEnemy" : "pBgHero"})`} />
    {/* Ambient rim glow */}
    <circle cx="50" cy="40" r="32" fill={accent} opacity="0.16" />
    {/* Shoulders / Armor */}
    <path
      d="M14 96 C16 70, 32 63, 50 63 C68 63, 84 70, 86 96 Z"
      fill={isEnemy ? "#3d1814" : "#262c38"}
      stroke={accent}
      strokeWidth="2"
      strokeOpacity="0.55"
    />
    {/* Pauldrons */}
    <path d="M12 84 Q24 64 36 74 L28 94 Z" fill={accent} opacity="0.35" />
    <path d="M88 84 Q76 64 64 74 L72 94 Z" fill={accent} opacity="0.35" />
    {/* Head / Helm */}
    <ellipse cx="50" cy="41" rx="18" ry="21" fill={isEnemy ? "#69342a" : "#c9a88e"} />
    {/* Hood / Crown / Helm */}
    <path
      d={
        isEnemy
          ? "M28 38 C28 16, 72 16, 72 38 L66 32 L50 22 L34 32 Z"
          : "M30 37 C30 16, 70 16, 70 37 C63 29, 37 29, 30 37 Z"
      }
      fill={isEnemy ? "#2b0d0d" : "#252b36"}
      stroke={accent}
      strokeWidth="1.8"
      strokeOpacity="0.65"
    />
    {/* Horns for enemy / glowing eyes */}
    {isEnemy && (
      <>
        <path d="M32 28 Q20 14 26 8 Q32 16 37 22 Z" fill="#d4b07a" />
        <path d="M68 28 Q80 14 74 8 Q68 16 63 22 Z" fill="#d4b07a" />
      </>
    )}
    <ellipse cx="43" cy="41" rx="3" ry="1.8" fill={isEnemy ? "#ffae34" : "#7dd3fc"} />
    <ellipse cx="57" cy="41" rx="3" ry="1.8" fill={isEnemy ? "#ffae34" : "#7dd3fc"} />
  </svg>
);

export const UnitFrameRenderer: React.FC<UnitFrameRendererProps> = ({
  unitKey,
  profile,
  profileGlobals,
  sim,
  scale = 1,
  compact = false,
  onSelectComponent,
  onHoverComponent,
}) => {
  const interactive = !!onSelectComponent;
  const hitProps = (section: PreviewComponentSection, label: string) =>
    interactive
      ? {
          className: "eui-pv-hit",
          title: `Clicca per modificare: ${label}`,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectComponent({ section, label, unitKey });
          },
          onMouseEnter: (e: React.MouseEvent) => {
            e.stopPropagation();
            onHoverComponent?.(`${unitKey.toUpperCase()} → ${label}`);
          },
          onMouseLeave: () => onHoverComponent?.(null),
        }
      : {};
  const s: UnitSettings = profile[unitKey] ?? {};
  const clsInfo = WOW_CLASSES[sim.playerClass] ?? WOW_CLASSES.MAGE;

  const isPlayer = unitKey === "player";
  const isTarget = unitKey === "target";
  const isFocus = unitKey === "focus";
  const isBoss = unitKey === "boss";
  const isPet = unitKey === "pet";
  const isMain = isPlayer || isTarget || isFocus;

  // Resolve exact WoW / EllesmereUI font family & outline mode
  const ufFontName = profileGlobals?.fonts?.global || "Expressway";
  const ufFontFamily = `"${ufFontName}", "Expressway", sans-serif`;
  const textShadowCss = getTextShadowForOutline(profileGlobals?.fonts?.outlineMode);

  const fw = Math.max(60, Number(s.frameWidth ?? 181));
  const hh = Math.max(12, Number(s.healthHeight ?? 46));
  const powerPos: string = s.powerPosition ?? (isMain || isBoss ? "below" : "none");
  const showPower = powerPos !== "none";
  const ph = showPower ? Math.max(0, Number(s.powerHeight ?? 6)) : 0;
  const powerDetached = powerPos === "detached_top" || powerPos === "detached_bottom";
  const powerAttached = showPower && !powerDetached;
  const pw = powerDetached && Number(s.powerWidth) > 0 ? Number(s.powerWidth) : fw;

  // Bar texture (per-unit overrides global, fallback to global)
  const texKey = s.healthBarTexture || profile.healthBarTexture || "none";
  const texObj = BAR_TEXTURES.find((t) => t.value === texKey) ?? BAR_TEXTURES.find((t) => t.value === profile.healthBarTexture);
  const texUrl = texObj?.textureUrl;

  // Class color (respecting profile customColors.class if imported!)
  const customCls = profileGlobals?.customColors?.class?.[sim.playerClass];
  const resolvedPlayerClassColor = customCls ? rgbToCss(customCls) : clsInfo.color;

  // Power color (respecting profile customColors.power if imported!)
  const powerToken = clsInfo.powerType.toUpperCase();
  const customPwr = profileGlobals?.customColors?.power?.[powerToken];
  const resolvedPowerColor = customPwr ? rgbToCss(customPwr) : clsInfo.powerColor;

  // Base unit reaction/class color
  let baseUnitColor = resolvedPlayerClassColor;
  if (isTarget || isFocus || isBoss) {
    baseUnitColor = REACTION_COLORS[sim.targetReaction];
  } else if (isPet) {
    baseUnitColor = "#2ecc71";
  } else if (unitKey === "targettarget" || unitKey === "focustarget") {
    baseUnitColor = "#3FC7EB";
  }

  // Exact Dark Theme colors from profile.darkMode (EllesmereUI UnitPreview_Options.lua:396-400)
  const isDarkTheme = !!profile.darkTheme;
  const dm = profileGlobals?.darkMode;
  const darkFillCss = dm
    ? rgbToCss({ r: dm.fillR ?? 0.145, g: dm.fillG ?? 0.143, b: dm.fillB ?? 0.143 }, dm.fillA ?? 1)
    : "rgba(37, 36, 36, 1)";
  const darkBgCss = dm
    ? rgbToCss({ r: dm.bgR ?? 0.31, g: dm.bgG ?? 0.31, b: dm.bgB ?? 0.31 }, dm.bgA ?? 1)
    : "rgba(79, 79, 79, 1)";

  const healthFillColor = isDarkTheme
    ? darkFillCss
    : s.healthClassColored !== false
      ? baseUnitColor
      : "#2aa85b";
  const healthOpacity = isDarkTheme ? 1 : Math.max(0.05, Math.min(1, Number(s.healthBarOpacity ?? 90) / 100));

  const missingBgCss = isDarkTheme
    ? darkBgCss
    : s.bgClassColored
      ? baseUnitColor
      : rgbToCss(s.customBgColor ?? { r: 0.067, g: 0.067, b: 0.067 });

  // Health frame border
  const borderStyle = s.borderTexture ?? "solid";
  const borderSize = Number(s.borderSize ?? 1);
  let borderColorCss = rgbToCss(s.borderColor ?? { r: 0, g: 0, b: 0 }, s.borderAlpha ?? 1);
  if (s.borderClassColored) borderColorCss = baseUnitColor;
  if ((isTarget || isFocus) && s.borderEliteColored && (sim.targetClassification === "elite" || sim.targetClassification === "rareelite")) {
    borderColorCss = rgbToCss(s.borderEliteColor ?? { r: 0.95, g: 0.78, b: 0.22 });
  }
  if ((isTarget || isFocus) && s.borderRareColored && sim.targetClassification === "rare") {
    borderColorCss = rgbToCss(s.borderRareColor ?? { r: 0.72, g: 0.76, b: 0.82 });
  }
  if (isPlayer && profile.playerThreatBorderEnabled && sim.inCombat) {
    borderColorCss = rgbToCss(profile.playerThreatHasAggroColor ?? { r: 1, g: 0.5, b: 0 });
  }
  const frameBorderCss = getBorderShadow(borderStyle, borderSize, borderColorCss);

  // Portrait exact math (UnitPreview_Options.lua:2472-2553)
  const pStyle = s.portraitStyle ?? profile.portraitStyle ?? "attached";
  const showPortrait = s.showPortrait !== false && pStyle !== "none";
  const pSide = s.portraitSide ?? (isPlayer ? "left" : "right");
  const pAttached = showPortrait && pStyle === "attached";
  const pDetached = showPortrait && pStyle === "detached";
  const pOverlay = showPortrait && pStyle === "barOverlay";

  const bh2 = hh + (powerAttached ? ph : 0);
  const pSizeAdj = (Number(s.portraitSize ?? 0)) + (pDetached ? 10 : 0);
  const pXOff = Number(s.portraitX ?? 0);
  const pYOff = Number(s.portraitY ?? 0) + (pDetached ? 5 : 0);
  const portraitDim = Math.max(8, bh2 + pSizeAdj);

  // Text bar (BTB)
  const showBtb = isMain && !!s.bottomTextBar;
  const btbH = showBtb ? Math.max(10, Number(s.bottomTextBarHeight ?? 16)) : 0;
  const btbPos = s.btbPosition ?? "bottom";

  // Class Resource (Player)
  const showClassRes =
    isPlayer &&
    (s.showClassPowerBar || (s.classPowerStyle && s.classPowerStyle !== "none")) &&
    s.classPowerStyle !== "none";
  const cpCount = 5;
  const cpSize = Math.max(4, Number(s.classPowerSize ?? 12));
  const cpSpacing = Math.max(0, Number(s.classPowerSpacing ?? 2));
  const cpPos = s.classPowerPosition ?? "above";

  // Castbar
  const showCast =
    !compact &&
    sim.casting &&
    ((isPlayer && !!s.showPlayerCastbar) || (!isPlayer && !!s.showCastbar));
  const castW = isPlayer
    ? Math.max(80, Number(s.playerCastbarWidth ?? fw))
    : Number(s.castbarWidth) > 0
      ? Number(s.castbarWidth)
      : fw;
  const castH = isPlayer ? Math.max(10, Number(s.playerCastbarHeight ?? 14)) : Math.max(10, Number(s.castbarHeight ?? 14));
  const showCastIcon = isPlayer ? s.showPlayerCastIcon !== false : s.showCastIcon !== false;
  const castFillColor = sim.uninterruptible && !isPlayer
    ? rgbToCss(s.castbarUninterruptibleColor ?? { r: 0.5, g: 0.5, b: 0.5 })
    : s.castbarClassColored
      ? baseUnitColor
      : rgbToCss(s.castbarFillColor ?? { r: 0.863, g: 0.82, b: 0.639 });

  // Buffs & Debuffs
  const showBuffs = !compact && !!s.showBuffs && (s.buffAnchor ?? "topleft") !== "none";
  const showDebuffs = !compact && (s.debuffAnchor ?? "none") !== "none";
  const buffCount = Math.min(5, Math.max(1, Number(s.maxBuffs ?? 4)));
  const debuffCount = Math.min(5, Math.max(1, Number(s.maxDebuffs ?? 6)));

  const fadeAlpha =
    isMain && s.oocFadeEnabled && !sim.inCombat ? Math.max(0.1, Math.min(1, Number(s.oocAlpha ?? 0.5))) : 1;

  // Compute extra margins needed around `health` so the bounding box naturally includes detached portrait/power/text
  const detachedLeftPad = pDetached && pSide === "left" ? Math.max(0, portraitDim + 15 - pXOff) : pAttached && pSide === "left" ? portraitDim : 0;
  const detachedRightPad = pDetached && pSide === "right" ? Math.max(0, portraitDim + 15 + pXOff) : pAttached && pSide === "right" ? portraitDim : 0;
  const detachedTopPad = Math.max(
    pDetached ? Math.max(0, pYOff) : 0,
    powerPos === "detached_top" ? Math.max(0, 15 + Number(s.powerY ?? 0) + ph) : powerPos === "above" ? ph : 0,
    Math.max(0, Number(s.leftTextY ?? 0) - hh / 2 + 12, Number(s.rightTextY ?? 0) - hh / 2 + 12)
  );
  const detachedBottomPad = Math.max(
    pDetached ? Math.max(0, portraitDim - pYOff - hh) : 0,
    powerPos === "detached_bottom" ? Math.max(0, 15 - Number(s.powerY ?? 0) + ph) : powerPos === "below" ? ph : 0
  );

  // Core text slot renderer (non-clipped overlay relative to health bar!)
  const renderAnchoredText = (prefix: "leftText" | "centerText" | "rightText" | "extraText") => {
    const content = s[`${prefix}Content`];
    const text = resolveTextContent(content, s[`${prefix}CustomFormat`], unitKey, profile, sim);
    if (!text) return null;
    const size = Math.max(7, Number(s[`${prefix}Size`] ?? s.textSize ?? 12));
    const useCls = !!s[`${prefix}ClassColor`];
    const color = useCls
      ? baseUnitColor
      : rgbToCss({
          r: s[`${prefix}ColorR`] ?? 1,
          g: s[`${prefix}ColorG`] ?? 1,
          b: s[`${prefix}ColorB`] ?? 1,
        });
    const ox = Number(s[`${prefix}X`] ?? 0);
    const oy = Number(s[`${prefix}Y`] ?? 0);

    const pos: React.CSSProperties = {
      position: "absolute",
      fontFamily: ufFontFamily,
      fontSize: size,
      color,
      textShadow: textShadowCss,
      whiteSpace: "nowrap",
      fontWeight: 700,
      lineHeight: 1,
      letterSpacing: "0.01em",
      pointerEvents: interactive ? "auto" : "none",
      cursor: interactive ? "pointer" : undefined,
      padding: interactive ? "2px 3px" : undefined,
      borderRadius: 3,
      zIndex: 25,
    };

    if (prefix === "leftText") {
      pos.left = 4 + ox;
      pos.top = hh / 2 - oy;
      pos.transform = "translateY(-50%)";
    } else if (prefix === "rightText") {
      pos.right = 4 - ox;
      pos.top = hh / 2 - oy;
      pos.transform = "translateY(-50%)";
    } else if (prefix === "centerText") {
      pos.left = fw / 2 + ox;
      pos.top = hh / 2 - oy;
      pos.transform = "translate(-50%, -50%)";
    } else {
      pos.bottom = 2 + oy;
      if (s.extraTextAlign === "center") {
        pos.left = fw / 2 + ox;
        pos.transform = "translateX(-50%)";
      } else if (s.extraTextAlign === "right") {
        pos.right = 4 - ox;
      } else {
        pos.left = 4 + ox;
      }
    }

    const sectionMap: Record<typeof prefix, PreviewComponentSection> = {
      leftText: "text-left",
      rightText: "text-right",
      centerText: "text-center",
      extraText: "text-extra",
    };
    const labelMap: Record<typeof prefix, string> = {
      leftText: "Left Text",
      rightText: "Right Text",
      centerText: "Center Text",
      extraText: "Extra Text",
    };

    return (
      <span style={pos} {...hitProps(sectionMap[prefix], labelMap[prefix])}>
        {text}
      </span>
    );
  };

  // Power bar anchored directly in `health` coordinate space (UnitPreview_Options.lua:2850-2999)
  const renderPowerBar = () => {
    if (!showPower) return null;
    const pColor = s.powerClassColored ? baseUnitColor : resolvedPowerColor;
    const pOpacity = Math.max(0.05, Math.min(1, Number(s.powerBarOpacity ?? 100) / 100));
    const pTextPos = s.powerPercentText ?? "none";
    const pText =
      pTextPos !== "none"
        ? resolveTextContent(
            s.powerTextFormat ?? "perpp",
            s.powerTextCustomFormat,
            unitKey,
            profile,
            sim,
            s.powerShowPercent !== false
          )
        : "";

    const powerX = Number(s.powerX ?? 0);
    const powerY = Number(s.powerY ?? 0);

    const posStyle: React.CSSProperties = {
      position: "absolute",
      width: pw,
      height: ph,
      zIndex: powerDetached ? 12 : 4,
    };

    if (powerPos === "below") {
      posStyle.left = 0;
      posStyle.top = hh;
    } else if (powerPos === "above") {
      posStyle.left = 0;
      posStyle.bottom = hh;
    } else if (powerPos === "detached_bottom") {
      // WoW: SetPoint("TOP", health, "BOTTOM", powerX, -15 + powerY)
      posStyle.left = (fw - pw) / 2 + powerX;
      posStyle.top = hh + 15 - powerY;
    } else if (powerPos === "detached_top") {
      // WoW: SetPoint("BOTTOM", health, "TOP", powerX, 15 + powerY)
      posStyle.left = (fw - pw) / 2 + powerX;
      posStyle.bottom = hh + 15 + powerY;
    }

    const pBorderCss = powerDetached
      ? getBorderShadow(
          s.powerBorderStyle ?? "solid",
          Number(s.powerBorderSize ?? 1),
          rgbToCss(s.powerBorderColor ?? { r: 0, g: 0, b: 0 }, s.powerBorderAlpha ?? 1)
        )
      : { borderTop: powerPos === "below" ? "1px solid #000" : undefined, borderBottom: powerPos === "above" ? "1px solid #000" : undefined };

    const pTextColor = s.powerPercentTextPowerColor
      ? pColor
      : s.powerTextColor
        ? rgbToCss(s.powerTextColor)
        : "#ffffff";

    const ppOx = Number(s.powerPercentX ?? 0);
    const ppOy = Number(s.powerPercentY ?? 0);

    const ppPosStyle: React.CSSProperties = {
      position: "absolute",
      fontFamily: ufFontFamily,
      fontSize: Math.max(7, Number(s.powerPercentSize ?? 9)),
      color: pTextColor,
      textShadow: textShadowCss,
      fontWeight: 700,
      whiteSpace: "nowrap",
      lineHeight: 1,
      zIndex: 24,
      pointerEvents: interactive ? "auto" : "none",
      cursor: interactive ? "pointer" : undefined,
      padding: interactive ? "1px 3px" : undefined,
      borderRadius: 3,
      top: ph / 2 - ppOy,
      transform: "translateY(-50%)",
    };
    if (pTextPos === "left") {
      ppPosStyle.left = 2 + ppOx;
    } else if (pTextPos === "right") {
      ppPosStyle.right = 2 - ppOx;
    } else {
      ppPosStyle.left = pw / 2 + ppOx;
      ppPosStyle.transform = "translate(-50%, -50%)";
    }

    const pGradEnd = rgbToCss(s.powerGradientColor ?? { r: 0.2, g: 0.2, b: 0.8 });
    const pGradAngle = s.powerGradientDir === "VERTICAL" ? "180deg" : "90deg";

    return (
      <div style={posStyle}>
        {/* Power bar clipped box */}
        {ph > 0 && (
          <div
            {...hitProps("power", "Power Bar")}
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: s.powerBgPowerColored ? `${pColor}44` : "#111113",
              overflow: "hidden",
              cursor: interactive ? "pointer" : undefined,
              ...pBorderCss,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                [s.powerReverseFill ? "right" : "left"]: 0,
                width: `${sim.powerPercent}%`,
                background: s.powerGradientEnabled
                  ? `linear-gradient(${pGradAngle}, ${pColor}, ${pGradEnd})`
                  : pColor,
                opacity: pOpacity,
              }}
            >
              {texUrl && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `url(${texUrl})`,
                    backgroundSize: "100% 100%",
                    mixBlendMode: "multiply",
                    pointerEvents: "none",
                  }}
                />
              )}
            </div>
          </div>
        )}
        {/* Power text non-clipped overlay (allows powerPercentX = 50 to float outside!) */}
        {pText && (
          <span style={ppPosStyle} {...hitProps("power", "Power Text")}>
            {pText}
          </span>
        )}
      </div>
    );
  };

  // Portrait anchored directly in `health` coordinate space (UnitPreview_Options.lua:2500-2553)
  const renderPortrait = () => {
    if (!showPortrait || pOverlay) return null;

    const portraitClassToken = isPlayer ? sim.playerClass : isTarget ? "HUNTER" : "WARLOCK";
    const useIconPortrait = s.portraitMode === "class" || sim.jiberishIconPack !== "none";
    const activeIconPack =
      s.portraitMode === "class"
        ? (s.classThemeStyle ?? (sim.jiberishIconPack !== "none" ? sim.jiberishIconPack : "glyph"))
        : sim.jiberishIconPack !== "none"
          ? sim.jiberishIconPack
          : (s.classThemeStyle ?? "glyph");

    if (pAttached) {
      const attStyle: React.CSSProperties = {
        position: "absolute",
        top: powerPos === "above" ? -ph : 0,
        width: portraitDim,
        height: portraitDim,
        [pSide === "left" ? "right" : "left"]: fw,
        border: "1px solid #000",
        overflow: "hidden",
        zIndex: 6,
      };
      return (
        <div style={{ ...attStyle, cursor: interactive ? "pointer" : undefined }} {...hitProps("portrait", "Portrait")}>
          {useIconPortrait ? (
            <div style={{ width: "100%", height: "100%", background: "#141210", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ClassIconSprite
                pack={activeIconPack}
                classToken={portraitClassToken}
                size={Math.round(portraitDim * 0.88)}
                mirror={!!s.portraitMirror}
              />
            </div>
          ) : (
            <div style={{ width: "100%", height: "100%", transform: s.portraitMirror ? "scaleX(-1)" : undefined }}>
              <PortraitArtSvg isEnemy={isTarget || isFocus || isBoss} accent={baseUnitColor} />
            </div>
          )}
        </div>
      );
    }

    // Detached portrait with exact SHAPE_INSETS visual ratio!
    const shape = s.detachedPortraitShape ?? "portrait";
    const insetPx = SHAPE_INSETS[shape] ?? 17;
    const visRatio = shape === "none" ? 1 : (128 - 2 * insetPx) / 128;
    const visDim = Math.round(portraitDim * visRatio);
    const padInset = Math.round((portraitDim - visDim) / 2);

    const outerPos: React.CSSProperties = {
      position: "absolute",
      width: portraitDim,
      height: portraitDim,
      zIndex: 16,
      pointerEvents: "none",
    };

    if (pSide === "top") {
      // WoW: BOTTOM -> health TOP, (pXOff, 15 + pYOff)
      outerPos.left = (fw - portraitDim) / 2 + pXOff;
      outerPos.bottom = hh + 15 + pYOff;
    } else if (pSide === "left") {
      // WoW: TOPRIGHT -> health TOPLEFT, (-15 + pXOff, pYOff)
      outerPos.left = -portraitDim - 15 + pXOff;
      outerPos.top = -pYOff;
    } else {
      // WoW: TOPLEFT -> health TOPRIGHT, (15 + pXOff, pYOff)
      outerPos.left = fw + 15 + pXOff;
      outerPos.top = -pYOff;
    }

    const shapeClip = getDetachedShapeClip(shape);
    const detBorderCol = s.detachedPortraitClassColor
      ? baseUnitColor
      : rgbToCss(
          s.detachedPortraitBorderColor ?? { r: 0, g: 0, b: 0 },
          (s.detachedPortraitBorderOpacity ?? 100) / 100
        );
    const detBorderW = Math.max(1, Math.round((Number(s.detachedPortraitBorderSize ?? 7) / 7) * 2.5));

    return (
      <div style={outerPos}>
        <div
          {...hitProps("portrait", "Portrait")}
          style={{
            position: "absolute",
            left: padInset,
            top: padInset,
            width: visDim,
            height: visDim,
            overflow: "hidden",
            pointerEvents: interactive ? "auto" : "none",
            cursor: interactive ? "pointer" : undefined,
            border: s.detachedPortraitBorder !== false ? `${detBorderW}px solid ${detBorderCol}` : undefined,
            boxShadow: `0 2px 10px rgba(0,0,0,0.8)${s.detachedPortraitInnerShadow ? ", inset 0 0 12px rgba(0,0,0,0.9)" : ""}`,
            ...shapeClip,
          }}
        >
          {useIconPortrait ? (
            <div style={{ width: "100%", height: "100%", background: "#141210", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ClassIconSprite
                pack={activeIconPack}
                classToken={portraitClassToken}
                size={Math.round(visDim * 0.86)}
                mirror={!!s.portraitMirror}
              />
            </div>
          ) : (
            <div style={{ width: "100%", height: "100%", transform: s.portraitMirror ? "scaleX(-1)" : undefined }}>
              <PortraitArtSvg isEnemy={isTarget || isFocus || isBoss} accent={baseUnitColor} />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderClassPower = () => {
    if (!showClassRes) return null;
    const pipColor = s.classPowerClassColor
      ? baseUnitColor
      : rgbToCss(s.classPowerCustomColor ?? { r: 1, g: 0.82, b: 0 });
    return (
      <div
        {...hitProps("classres", "Class Resource")}
        style={{
          display: "flex",
          gap: cpSpacing,
          width: fw,
          padding: 1,
          background: rgbToCss(s.classPowerBgColor ?? { r: 0.082, g: 0.082, b: 0.082 }),
          border: "1px solid #000",
          cursor: interactive ? "pointer" : undefined,
          transform: `translate(${Number(s.classPowerBarX ?? 0)}px, ${-Number(s.classPowerBarY ?? 0)}px)`,
          marginBottom: cpPos === "above" || cpPos === "top" ? 4 : 0,
          marginTop: cpPos === "bottom" ? 4 : 0,
        }}
      >
        {Array.from({ length: cpCount }).map((_, idx) => {
          const active = idx < sim.comboPoints;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                height: Math.min(18, Math.max(5, Math.round(cpSize * 0.55))),
                backgroundColor: active
                  ? pipColor
                  : rgbToCss(s.classPowerEmptyColor ?? { r: 0.2, g: 0.2, b: 0.2 }),
                borderRadius: s.classPowerStyle === "blizzard" ? 999 : 1,
                boxShadow: active ? `0 0 6px ${pipColor}88` : undefined,
              }}
            />
          );
        })}
      </div>
    );
  };

  const renderBtb = () => {
    if (!showBtb) return null;
    const btbW = Number(s.btbWidth) > 0 ? Number(s.btbWidth) : fw;
    const leftTxt = resolveTextContent(s.btbLeftContent, s.btbLeftCustomFormat, unitKey, profile, sim);
    const centerTxt = resolveTextContent(s.btbCenterContent, s.btbCenterCustomFormat, unitKey, profile, sim);
    const rightTxt = resolveTextContent(s.btbRightContent, s.btbRightCustomFormat, unitKey, profile, sim);
    return (
      <div
        {...hitProps("textbar", "Text Bar")}
        style={{
          width: btbW,
          height: btbH,
          backgroundColor: rgbToCss(s.btbBgColor ?? { r: 0.2, g: 0.2, b: 0.2 }, s.btbBgOpacity ?? 1),
          border: "1px solid #000",
          cursor: interactive ? "pointer" : undefined,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 6px",
          fontSize: Number(s.btbLeftSize ?? 11),
          transform: `translate(${Number(s.btbX ?? 0)}px, ${-Number(s.btbY ?? 0)}px)`,
          marginTop: btbPos === "detached_bottom" ? 4 : 0,
          marginBottom: btbPos === "detached_top" ? 4 : 0,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: ufFontFamily, color: s.btbLeftClassColor ? baseUnitColor : s.btbLeftPowerColor ? resolvedPowerColor : "#fff" }}>
          {s.btbClassIcon && s.btbClassIcon !== "none" && (
            <ClassIconSprite
              pack={s.btbClassIcon}
              classToken={isPlayer ? sim.playerClass : "HUNTER"}
              size={Math.max(10, Number(s.btbClassIconSize ?? 14))}
            />
          )}
          {leftTxt}
        </span>
        <span style={{ color: s.btbCenterClassColor ? baseUnitColor : "#fff" }}>{centerTxt}</span>
        <span style={{ color: s.btbRightClassColor ? baseUnitColor : s.btbRightPowerColor ? resolvedPowerColor : "#fff" }}>
          {rightTxt}
        </span>
      </div>
    );
  };

  const renderAuraRow = (kind: "buff" | "debuff", anchor: string) => {
    const count = kind === "buff" ? buffCount : debuffCount;
    const sz = Math.max(12, Math.min(36, Number(s[`${kind}Size`] ?? 22)));
    const ox = Number(s[`${kind}OffsetX`] ?? 0);
    const oy = Number(s[`${kind}OffsetY`] ?? 0);
    const showCd = !!s[`${kind}ShowCooldownText`];
    const cdSz = Number(s[`${kind}CooldownTextSize`] ?? 10);
    const borderCol = rgbToCss(
      { r: s.auraBorderR ?? 0, g: s.auraBorderG ?? 0, b: s.auraBorderB ?? 0 },
      s.auraBorderA ?? 1
    );
    const dispelColors = ["#5979ff", "#a200a3", "#ab6219", "#00b449"];

    const posStyle: React.CSSProperties = {
      position: "absolute",
      display: "flex",
      gap: Number(s[`${kind}Spacing`] ?? 2),
      transform: `translate(${ox}px, ${-oy}px)`,
      zIndex: 8,
    };

    if (anchor === "topleft") {
      posStyle.bottom = hh + 14;
      posStyle.left = 0;
    } else if (anchor === "topright") {
      posStyle.bottom = hh + 14;
      posStyle.right = 0;
    } else if (anchor === "bottomleft") {
      posStyle.top = hh + Math.max(6, detachedBottomPad + 4);
      posStyle.left = 0;
    } else if (anchor === "bottomright") {
      posStyle.top = hh + Math.max(6, detachedBottomPad + 4);
      posStyle.right = 0;
    } else if (anchor === "left") {
      posStyle.right = fw + detachedLeftPad + 6;
      posStyle.top = 0;
    } else if (anchor === "right") {
      posStyle.left = fw + detachedRightPad + 6;
      posStyle.top = 0;
    }

    return (
      <div style={{ ...posStyle, cursor: interactive ? "pointer" : undefined }} {...hitProps("auras", kind === "buff" ? "Buffs" : "Debuffs")}>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            style={{
              width: sz,
              height: sz,
              border: `${Math.max(1, Number(s.auraBorderSize ?? 1))}px solid ${
                kind === "debuff" && s.debuffDispelUsePalette ? dispelColors[i % dispelColors.length] : borderCol
              }`,
              background:
                kind === "buff"
                  ? "linear-gradient(135deg, #2d5c9a, #172a47)"
                  : "linear-gradient(135deg, #8a2424, #3b0d0d)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: cdSz,
              fontWeight: 700,
              color: "#fff",
              textShadow: WOW_OUTLINE_SHADOW,
              borderRadius: 1,
            }}
          >
            {showCd ? `${(i + 1) * 4}s` : kind === "buff" ? "B" : "D"}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: "center center",
        opacity: fadeAlpha,
        position: "relative",
        paddingLeft: detachedLeftPad,
        paddingRight: detachedRightPad,
        paddingTop: detachedTopPad,
        paddingBottom: detachedBottomPad,
      }}
    >
      {/* Class resource above */}
      {(cpPos === "above" || cpPos === "top") && renderClassPower()}

      {/* Text Bar Top */}
      {(btbPos === "top" || btbPos === "detached_top") && renderBtb()}

      {/* Health Bar Coordinate Origin (width = fw, height = hh, overflow = visible!) */}
      <div style={{ position: "relative", width: fw, height: hh, overflow: "visible" }}>
        {/* Buffs & Debuffs */}
        {showBuffs && renderAuraRow("buff", s.buffAnchor ?? "topleft")}
        {showDebuffs && renderAuraRow("debuff", s.debuffAnchor ?? "bottomleft")}

        {/* Portrait (Attached or Detached) */}
        {renderPortrait()}

        {/* Health Bar Clipped Surface + Border */}
        <div
          {...hitProps("health", "Health Bar")}
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: missingBgCss,
            overflow: "hidden",
            cursor: interactive ? "pointer" : undefined,
            zIndex: 2,
            ...frameBorderCss,
          }}
        >
          {/* Health Fill */}
          <div
            style={{
              position: "absolute",
              ...(s.healthVerticalFill
                ? {
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${sim.hpPercent}%`,
                  }
                : {
                    top: 0,
                    bottom: 0,
                    [s.healthReverseFill ? "right" : "left"]: 0,
                    width: `${sim.hpPercent}%`,
                  }),
              background:
                !isDarkTheme && s.gradientEnabled
                  ? `linear-gradient(${s.gradientDir === "VERTICAL" ? "180deg" : "90deg"}, ${healthFillColor}, ${rgbToCss(s.gradientColor ?? { r: 0.2, g: 0.2, b: 0.8 })})`
                  : healthFillColor,
              opacity: healthOpacity,
            }}
          >
            {texUrl && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url(${texUrl})`,
                  backgroundSize: "100% 100%",
                  mixBlendMode: "multiply",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>

          {/* Subtle top sheen on dark/textured bars */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 45%, rgba(0,0,0,0.18) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Portrait Bar Overlay */}
          {pOverlay && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at ${pSide === "left" ? "18%" : "82%"} 50%, rgba(255,255,255,0.28), transparent 55%)`,
                opacity: Number(s.portraitOverlayOpacity ?? 25) / 100,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Absorb Overlay */}
          {s.showPlayerAbsorb && s.showPlayerAbsorb !== "none" && sim.absorbPercent > 0 && (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${Math.min(100 - sim.absorbPercent, sim.hpPercent)}%`,
                width: `${sim.absorbPercent}%`,
                background:
                  s.showPlayerAbsorb === "clean"
                    ? `rgba(255,255,255,${Number(s.absorbCleanAlpha ?? 30) / 100})`
                    : "repeating-linear-gradient(135deg, rgba(255,255,255,0.45) 0 4px, rgba(255,255,255,0.08) 4px 8px)",
                borderLeft: s.absorbGlowLine ? "2px solid #ffffff" : undefined,
                boxShadow: s.absorbGlowLine ? "0 0 8px #fff" : undefined,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Absorb Strip Bar */}
          {s.absorbBarPosition && s.absorbBarPosition !== "none" && sim.absorbPercent > 0 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                [s.absorbBarPosition === "top" ? "top" : "bottom"]: 0,
                width: `${sim.absorbPercent * 2}%`,
                maxWidth: "100%",
                height: Number(s.absorbBarHeight ?? 4),
                backgroundColor: rgbToCss(s.absorbBarColor ?? { r: 1, g: 1, b: 1 }),
                zIndex: 4,
              }}
            />
          )}

          {/* Heal Absorb Strip Bar */}
          {s.healAbsorbBarPosition && s.healAbsorbBarPosition !== "none" && sim.healAbsorbPercent > 0 && (
            <div
              style={{
                position: "absolute",
                right: 0,
                [s.healAbsorbBarPosition === "top" ? "top" : "bottom"]: 0,
                width: `${sim.healAbsorbPercent * 2}%`,
                maxWidth: "100%",
                height: Number(s.healAbsorbBarHeight ?? 4),
                backgroundColor: rgbToCss(s.healAbsorbBarColor ?? { r: 0.78, g: 0.11, b: 0.11 }),
                zIndex: 4,
              }}
            />
          )}
        </div>

        {/* Power Bar (Attached or Detached — exact WoW coordinates relative to health!) */}
        {renderPowerBar()}

        {/* NON-CLIPPED Core Text Slots Overlay (allows leftTextY = 17 to float above health bar!) */}
        {renderAnchoredText("leftText")}
        {renderAnchoredText("centerText")}
        {renderAnchoredText("rightText")}
        {renderAnchoredText("extraText")}

        {/* Indicators (non-clipped overlay) */}
        {sim.inCombat && s.combatIndicatorStyle && s.combatIndicatorStyle !== "none" && (
          <div
            {...hitProps("extras", "Combat Indicator")}
            style={{
              position: "absolute",
              left: 6,
              bottom: 4,
              transform: `translate(${Number(s.combatIndicatorX ?? 0)}px, ${-Number(s.combatIndicatorY ?? 0)}px)`,
              cursor: interactive ? "pointer" : undefined,
              zIndex: 22,
              color: rgbToCss(s.combatIndicatorCustomColor ?? { r: 1, g: 1, b: 1 }),
              filter: "drop-shadow(0 1px 2px #000)",
            }}
          >
            {s.combatIndicatorStyle === "class" ? (
              <ClassIconSprite
                pack={sim.jiberishIconPack !== "none" ? sim.jiberishIconPack : (s.classThemeStyle ?? "glyph")}
                classToken={isPlayer ? sim.playerClass : "HUNTER"}
                size={Math.min(22, Math.max(12, Number(s.combatIndicatorSize ?? 16) * 0.85))}
              />
            ) : (
              <Swords size={Math.min(20, Math.max(11, Number(s.combatIndicatorSize ?? 16) * 0.7))} />
            )}
          </div>
        )}

        {s.leaderIndicatorEnabled && (isPlayer || isTarget) && (
          <div
            style={{
              position: "absolute",
              top: -8,
              left: 4,
              zIndex: 22,
              color: "#ffd100",
              filter: "drop-shadow(0 1px 2px #000)",
            }}
          >
            <Crown size={Math.min(18, Math.max(11, Number(s.leaderIndicatorSize ?? 14)))} />
          </div>
        )}

        {s.raidMarkerEnabled && (
          <div
            style={{
              position: "absolute",
              top: -10,
              right: s.raidMarkerAlign === "right" ? 4 : undefined,
              left: s.raidMarkerAlign === "left" ? 4 : undefined,
              zIndex: 22,
              color: "#ffffff",
              filter: "drop-shadow(0 1px 3px #000)",
            }}
          >
            <Skull size={Math.min(22, Math.max(12, Number(s.raidMarkerSize ?? 20) * 0.75))} />
          </div>
        )}

        {isTarget && s.eliteIndicatorEnabled && sim.targetClassification !== "normal" && (
          <div
            style={{
              position: "absolute",
              top: 3,
              right: 4,
              zIndex: 22,
              color: sim.targetClassification === "rare" ? "#b8c7d9" : "#f2c738",
              filter: "drop-shadow(0 1px 2px #000)",
            }}
          >
            <Flame size={14} />
          </div>
        )}

        {isPet && s.happinessEnabled !== false && (
          <div
            style={{
              position: "absolute",
              right: 4,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#4ade80",
              zIndex: 22,
            }}
          >
            <Smile size={14} />
          </div>
        )}

        {/* Forever Threat % */}
        {(isTarget || (isFocus && profile.threatPctFocus)) && profile.threatPctEnabled && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left:
                profile.threatPctPosition === "LEFT"
                  ? 6
                  : profile.threatPctPosition === "OUTLEFT"
                    ? -42
                    : profile.threatPctPosition === "CENTER"
                      ? "50%"
                      : undefined,
              right:
                profile.threatPctPosition === "RIGHT"
                  ? 6
                  : profile.threatPctPosition === "OUTRIGHT"
                    ? -42
                    : undefined,
              transform:
                profile.threatPctPosition === "CENTER" ? "translate(-50%, -50%)" : "translateY(-50%)",
              fontSize: Number(profile.threatPctSize ?? 12),
              fontWeight: 700,
              color:
                profile.threatPctColorByThreat !== false
                  ? sim.threatPercent >= 100
                    ? "#ff4d4d"
                    : sim.threatPercent >= 80
                      ? "#ffae42"
                      : "#4ade80"
                  : "#ffffff",
              textShadow: WOW_OUTLINE_SHADOW,
              zIndex: 22,
            }}
          >
            {sim.threatPercent}%
          </div>
        )}
      </div>

      {/* Text Bar Bottom */}
      {(btbPos === "bottom" || btbPos === "detached_bottom") && renderBtb()}

      {/* Class resource bottom */}
      {cpPos === "bottom" && renderClassPower()}

      {/* Cast Bar */}
      {showCast && (
        <div
          {...hitProps("castbar", "Cast Bar")}
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            width: castW,
            height: castH,
            cursor: interactive ? "pointer" : undefined,
            backgroundColor: "#100e0d",
            ...(s.castBorderCustom
              ? getBorderShadow(
                  s.castBorderStyle ?? "solid",
                  Number(s.castBorderSize ?? 1),
                  rgbToCss(s.castBorderColor ?? { r: 0, g: 0, b: 0 }, s.castBorderAlpha ?? 1)
                )
              : { boxShadow: "0 0 8px rgba(0,0,0,0.8), 0 0 0 1px #000" }),
            position: "relative",
          }}
        >
          {showCastIcon && (
            <div
              style={{
                width: castH,
                height: castH,
                flexShrink: 0,
                background: "linear-gradient(135deg, #3b82f6, #1e3a8a)",
                borderRight: "1px solid #000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {sim.uninterruptible && !isPlayer ? (
                <Shield size={Math.max(9, castH - 4)} color="#e5e7eb" />
              ) : (
                <Flame size={Math.max(9, castH - 4)} color="#fde68a" />
              )}
            </div>
          )}
          <div style={{ flex: 1, height: "100%", position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                [s.castReverseFill ? "right" : "left"]: 0,
                width: "66%",
                backgroundColor: castFillColor,
                opacity: Number(s.castFillOpacity ?? 100) / 100,
              }}
            >
              {texUrl && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `url(${texUrl})`,
                    backgroundSize: "100% 100%",
                    mixBlendMode: "multiply",
                    pointerEvents: "none",
                  }}
                />
              )}
            </div>
            {!isPlayer && s.castbarKickTickEnabled !== false && !sim.uninterruptible && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: "76%",
                  width: 2,
                  background: "#ffffff",
                  boxShadow: "0 0 4px #000",
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 6px",
                zIndex: 2,
              }}
            >
              <span
                style={{
                  fontFamily: ufFontFamily,
                  fontSize: Number(s.castSpellNameSize ?? 11),
                  color: rgbToCss(s.castSpellNameColor ?? { r: 1, g: 1, b: 1 }),
                  textShadow: textShadowCss,
                  fontWeight: 600,
                }}
              >
                {clsInfo.spell}
                {s.showCastTarget ? " → Target" : ""}
              </span>
              {s.showCastDuration !== false && (
                <span
                  style={{
                    fontFamily: ufFontFamily,
                    fontSize: Number(s.castDurationSize ?? 10),
                    color: rgbToCss(s.castDurationColor ?? { r: 1, g: 1, b: 1 }),
                    textShadow: textShadowCss,
                  }}
                >
                  {(clsInfo.castTime * 0.34).toFixed(1)}s
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface StageProps {
  unitKey: AllUnitKey;
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  sim: PreviewSimulationState;
  onSimChange: (patch: Partial<PreviewSimulationState>) => void;
  title?: string;
  allowDuo?: boolean;
  onSelectComponent?: (sel: PreviewComponentSelection) => void;
}

export const UnitPreviewStage: React.FC<StageProps> = ({
  unitKey,
  profile,
  profileGlobals,
  sim,
  onSimChange,
  title,
  allowDuo = false,
  onSelectComponent,
}) => {
  const [duoMode, setDuoMode] = React.useState(false);
  const [darkCanvas, setDarkCanvas] = React.useState(false);
  const [hoveredPart, setHoveredPart] = React.useState<string | null>(null);

  return (
    <div className={`eui-preview-stage ${darkCanvas ? "dark-canvas" : ""}`}>
      <div className="eui-preview-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--eui-accent)",
              fontWeight: 700,
            }}
          >
            {duoMode && allowDuo ? "Live Preview — Player & Target" : title ?? `Live Preview — ${unitKey.toUpperCase()}`}
          </span>
          <span
            style={{
              fontSize: 10,
              padding: "1px 6px",
              borderRadius: 3,
              background: "var(--eui-bg-button)",
              color: "var(--eui-text-dim)",
              border: "1px solid var(--eui-border-strong)",
            }}
          >
            Font: {profileGlobals?.fonts?.global || "Expressway"}
          </span>
        </div>

        <div className="eui-preview-controls">
          {allowDuo && (
            <button
              type="button"
              className={`eui-mini-chip ${duoMode ? "active" : ""}`}
              onClick={() => setDuoMode((d) => !d)}
            >
              Player + Target
            </button>
          )}

          <button
            type="button"
            className={`eui-mini-chip ${darkCanvas ? "active" : ""}`}
            onClick={() => setDarkCanvas((d) => !d)}
            title="Simula lo sfondo scuro in-game dietro lo unit frame"
          >
            {darkCanvas ? "Sfondo Scuro" : "Sfondo Chiaro"}
          </button>

          <label style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span>Classe</span>
            <select
              className="eui-inline-select"
              value={sim.playerClass}
              onChange={(e) => onSimChange({ playerClass: e.target.value })}
            >
              {Object.entries(WOW_CLASSES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span>HP {sim.hpPercent}%</span>
            <input
              type="range"
              min={5}
              max={100}
              value={sim.hpPercent}
              onChange={(e) => onSimChange({ hpPercent: Number(e.target.value) })}
              style={{ width: 64, accentColor: "var(--eui-accent)" }}
            />
          </label>

          <button
            type="button"
            className={`eui-mini-chip ${sim.inCombat ? "active" : ""}`}
            onClick={() => onSimChange({ inCombat: !sim.inCombat })}
          >
            Combat
          </button>
          <button
            type="button"
            className={`eui-mini-chip ${sim.casting ? "active" : ""}`}
            onClick={() => onSimChange({ casting: !sim.casting })}
          >
            Castbar
          </button>
          <button
            type="button"
            className={`eui-mini-chip ${sim.absorbPercent > 0 ? "active" : ""}`}
            onClick={() => onSimChange({ absorbPercent: sim.absorbPercent > 0 ? 0 : 22 })}
          >
            Absorb
          </button>
          {(duoMode || unitKey === "target" || unitKey === "focus" || unitKey === "boss") && (
            <button
              type="button"
              className="eui-mini-chip"
              onClick={() => {
                const next =
                  sim.targetReaction === "hostile"
                    ? "neutral"
                    : sim.targetReaction === "neutral"
                      ? "friendly"
                      : "hostile";
                onSimChange({ targetReaction: next });
              }}
            >
              {sim.targetReaction === "hostile"
                ? "Hostile"
                : sim.targetReaction === "neutral"
                  ? "Neutral"
                  : "Friendly"}
            </button>
          )}
        </div>
      </div>

      <div className="eui-preview-canvas">
        {duoMode && allowDuo ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 44, flexWrap: "wrap" }}>
            <UnitFrameRenderer
              unitKey="player"
              profile={profile}
              profileGlobals={profileGlobals}
              sim={sim}
              scale={1.0}
              onSelectComponent={onSelectComponent}
              onHoverComponent={setHoveredPart}
            />
            <UnitFrameRenderer
              unitKey="target"
              profile={profile}
              profileGlobals={profileGlobals}
              sim={sim}
              scale={1.0}
              onSelectComponent={onSelectComponent}
              onHoverComponent={setHoveredPart}
            />
          </div>
        ) : (
          <UnitFrameRenderer
            unitKey={unitKey}
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            scale={1.12}
            onSelectComponent={onSelectComponent}
            onHoverComponent={setHoveredPart}
          />
        )}

        {onSelectComponent && (
          <div className={`eui-pv-hint-pill ${hoveredPart ? "active" : ""}`}>
            {hoveredPart ? `Clicca per modificare: ${hoveredPart}` : "Click-to-Edit: clicca su Health, Power, Portrait o Testi"}
          </div>
        )}
      </div>
    </div>
  );
};

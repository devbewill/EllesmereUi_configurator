import React from "react";
import { Crown, Flame, Shield, Skull, Sparkles, Swords, Zap } from "lucide-react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { rgbToCss } from "../../components/eui/Widgets.tsx";
import type { RGBColor as RGBA } from "../unitFrames/types.ts";
import {
  WOW_CLASSES,
  resolveBarTextureUrl,
  resolveOverlayTextureUrl,
  resolveTargetGlowFlags,
} from "./catalog.ts";
import type { NameplateComponentId, NameplatesProfile, NameplateSimState } from "./types.ts";

export interface NameplateComponentSelection {
  component: NameplateComponentId;
  label: string;
}

export function defaultNameplateSimState(): NameplateSimState {
  return {
    role: "tank",
    threatState: "hasAggro",
    mobType: "miniboss",
    hpPct: 68,
    absorbPct: 14,
    castKind: "interruptible",
    castPct: 58,
    kickReady: true,
    showAuras: true,
    playerClass: "PALADIN",
    viewMode: "combat",
    hovered: false,
    oocNonTarget: false,
  };
}

const WOW_OUTLINE_SHADOW =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 1px 2px rgba(0,0,0,0.9)";
const WOW_THICK_OUTLINE_SHADOW =
  "-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 -1.5px 0 #000, 0 1.5px 0 #000, -1.5px 0 0 #000, 1.5px 0 0 #000";

function getTextShadow(outlineMode?: string): string {
  if (outlineMode === "thickoutline") return WOW_THICK_OUTLINE_SHADOW;
  if (outlineMode === "none") return "1px 1px 2px rgba(0,0,0,0.95)";
  return WOW_OUTLINE_SHADOW;
}

function getFontFamily(profileGlobals?: ProfileGlobals): string {
  const f = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";
  return `'${f}', 'Expressway', system-ui, sans-serif`;
}

function rgbaCss(c: RGBA | undefined, alphaOverride?: number): string {
  if (!c) return "rgba(255,255,255,1)";
  const r = Math.round((c.r ?? 0) * 255);
  const g = Math.round((c.g ?? 0) * 255);
  const b = Math.round((c.b ?? 0) * 255);
  const a = alphaOverride !== undefined ? alphaOverride : c.a ?? 1;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function darkenHex(c: RGBA, factor: number): string {
  const r = Math.round((c.r ?? 0) * 255 * factor);
  const g = Math.round((c.g ?? 0) * 255 * factor);
  const b = Math.round((c.b ?? 0) * 255 * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

function resolveThreatColor(p: NameplatesProfile, sim: NameplateSimState): RGBA | null {
  if (p.threatColorMode === "never" || sim.threatState === "none") return null;
  if (sim.role === "tank") {
    if (sim.threatState === "noAggro") return p.tankNoAggro;
    if (sim.threatState === "losing") return p.tankLosingAggro;
    if (sim.threatState === "offTank" && p.offTankAggroEnabled) return p.offTankAggro;
    if (sim.threatState === "hasAggro" && p.tankHasAggroEnabled) return p.tankHasAggro;
    return null;
  } else {
    if (sim.threatState === "hasAggro") return p.dpsHasAggro;
    if (sim.threatState === "losing") return p.dpsNearAggro;
    if (sim.threatState === "noAggro" && p.dpsNoAggroEnabled) return p.dpsNoAggro;
    return null;
  }
}

function resolveEnemyHealthColor(
  p: NameplatesProfile,
  sim: NameplateSimState,
  opts: { isTarget: boolean; isFocus: boolean; isOoc?: boolean; mobOverride?: NameplateSimState["mobType"] }
): string {
  const mob = opts.mobOverride ?? sim.mobType;

  // Target override
  if (opts.isTarget && p.targetColorEnabled) return rgbToCss(p.target);
  // Focus override
  if (opts.isFocus && p.focusColorEnabled) return rgbToCss(p.focus);

  // Threat health channel
  if (!opts.isOoc && p.threatColorHealth) {
    const tc = resolveThreatColor(p, sim);
    if (tc) return rgbToCss(tc);
  }

  // Casting enemy color
  if (opts.isTarget && p.castingEnemyColors && sim.castKind !== "none") {
    return rgbToCss(sim.castKind === "uninterruptible" ? p.castingUnintColor : p.castingIntColor);
  }

  // Mob type / reaction color
  let base: RGBA = p.enemyInCombat;
  if (mob === "neutral") base = p.neutral;
  else if (p.owBasicColoring) base = p.owBasicColor;
  else if (mob === "caster") base = p.caster;
  else if (mob === "miniboss") base = p.miniboss;
  else if (mob === "boss") base = p.boss;
  else base = p.enemyInCombat;

  if (opts.isOoc) {
    if (p.darkenOOCRecolor) return rgbToCss(p.darkenOOCColor);
    if (p.darkenEnemiesOOC) return darkenHex(base, 0.52);
  }
  return rgbToCss(base);
}

function formatSlotText(
  el: string,
  unitName: string,
  level: string,
  hpPct: number,
  hpMax: number,
  decimal?: boolean
): string {
  const cur = Math.round((hpMax * hpPct) / 100);
  const curStr = cur >= 1000 ? `${(cur / 1000).toFixed(1)}K` : String(cur);
  const maxStr = hpMax >= 1000 ? `${(hpMax / 1000).toFixed(0)}K` : String(hpMax);
  const pctStr = decimal ? hpPct.toFixed(1) : String(Math.round(hpPct));
  switch (el) {
    case "enemyName":
      return unitName;
    case "levelName":
      return `${level} ${unitName}`;
    case "nameLevel":
      return `${unitName} (${level})`;
    case "level":
      return level;
    case "healthPercent":
      return `${pctStr}%`;
    case "healthPercentNoSign":
      return pctStr;
    case "healthNumber":
      return curStr;
    case "healthPctNum":
      return `${pctStr}% (${curStr})`;
    case "healthNumPct":
      return `${curStr} (${pctStr}%)`;
    case "healthPctNumDash":
      return `${pctStr}% - ${curStr}`;
    case "healthNumPctDash":
      return `${curStr} - ${pctStr}%`;
    case "healthNumMax":
      return `${curStr} / ${maxStr}`;
    case "targetOfTarget":
      return "Rog Ness";
    default:
      return "";
  }
}

const SAMPLE_DEBUFFS = [
  { id: "d1", name: "Judgment", time: "14", stacks: "", bg: "#b45309", accent: "#fbbf24", pandemic: false },
  { id: "d2", name: "Consecration", time: "4.2", stacks: "", bg: "#92400e", accent: "#fde047", pandemic: true },
  { id: "d3", name: "Vampiric Touch", time: "11", stacks: "3", bg: "#581c87", accent: "#c084fc", pandemic: false },
  { id: "d4", name: "Rupture", time: "3.1", stacks: "", bg: "#7f1d1d", accent: "#f87171", pandemic: true },
  { id: "d5", name: "Weakened Armor", time: "22", stacks: "3", bg: "#374151", accent: "#93c5fd", pandemic: false },
  { id: "d6", name: "Curse of Elements", time: "48", stacks: "", bg: "#1e3a8a", accent: "#60a5fa", pandemic: false },
];

const SAMPLE_BUFFS = [
  { id: "b1", name: "Arcane Shield", time: "12", bg: "#0c4a6e", accent: "#38bdf8", magic: true },
  { id: "b2", name: "Enrage", time: "6.4", bg: "#7f1d1d", accent: "#ef4444", magic: false },
];

const SAMPLE_CC = [{ id: "c1", name: "Hammer of Justice", time: "3.8", bg: "#713f12", accent: "#facc15" }];

interface EnemyPlateProps {
  profile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  sim: NameplateSimState;
  isTarget: boolean;
  isFocus?: boolean;
  isOoc?: boolean;
  unitName: string;
  level: string;
  hpPct: number;
  hpMax?: number;
  mobOverride?: NameplateSimState["mobType"];
  showCast?: boolean;
  compact?: boolean;
  onSelectComponent?: (sel: NameplateComponentSelection) => void;
}

export const EnemyNameplateView: React.FC<EnemyPlateProps> = ({
  profile: p,
  profileGlobals,
  sim,
  isTarget,
  isFocus = false,
  isOoc = false,
  unitName,
  level,
  hpPct,
  hpMax = 485000,
  mobOverride,
  showCast = false,
  compact = false,
  onSelectComponent,
}) => {
  const fontFamily = getFontFamily(profileGlobals);
  const textShadow = getTextShadow(profileGlobals?.fonts?.outlineMode);
  const clickHit = (component: NameplateComponentId, label: string) =>
    onSelectComponent
      ? {
          className: "eui-pv-hit",
          title: `Clicca per modificare: ${label}`,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectComponent({ component, label });
          },
        }
      : {};

  const totalW = Math.max(84, 150 + (p.healthBarWidth ?? 6));
  const barH = Math.max(6, p.healthBarHeight ?? 17);
  const scaleFactor = isTarget ? (p.targetScale ?? 100) / 100 : 1;
  const plateOpacity = isTarget
    ? 1
    : isFocus && p.nonTargetKeepFocus
      ? 1
      : showCast && p.nonTargetCastFull
        ? 1
        : Math.max(0.15, (p.nonTargetAlpha ?? 100) / 100);

  const glowFlags = resolveTargetGlowFlags(p);
  const threatColor = !isOoc ? resolveThreatColor(p, sim) : null;
  const fillCss = resolveEnemyHealthColor(p, sim, { isTarget, isFocus, isOoc, mobOverride });
  const barTexUrl = resolveBarTextureUrl(p.healthBarTexture);
  const castTexUrl = resolveBarTextureUrl(p.castBarTexture === "none" ? p.healthBarTexture : p.castBarTexture);

  // Border calculation
  const baseBorderSize = p.showBorder
    ? p.customBorderEnabled
      ? Math.max(1, p.customBorderSize ?? 1)
      : Math.max(1, p.borderSize ?? 1)
    : 0;
  const effectiveBorderSize =
    isTarget && glowFlags.borderSize ? Math.max(baseBorderSize, p.targetBorderSizeValue ?? 2) : baseBorderSize;

  let borderCss = p.customBorderEnabled
    ? rgbaCss(p.customBorderColor, p.customBorderAlpha)
    : rgbToCss(p.borderColor);
  if (p.threatColorBorder && threatColor) {
    borderCss = rgbToCss(threatColor);
  }
  if (isTarget && glowFlags.borderColor) {
    borderCss = rgbToCss(p.targetBorderColor);
  }

  // Target Glow + Low HP Glow box-shadow
  const shadows: string[] = [];
  if (isTarget && glowFlags.ellesmereGlow) {
    const gc = rgbaCss(p.targetGlowColor, (p.targetGlowAlpha ?? 1) * 0.85);
    const gcSoft = rgbaCss(p.targetGlowColor, (p.targetGlowAlpha ?? 1) * 0.45);
    shadows.push(`0 0 8px 1px ${gc}`, `0 0 18px 3px ${gcSoft}`);
  }
  if (p.lowHpGlow && hpPct <= 30) {
    shadows.push("0 0 10px 2px rgba(239, 68, 68, 0.85)");
  }
  if (p.threatNearAggroGlow && sim.role === "dps" && sim.threatState === "losing") {
    shadows.push("0 0 9px 2px rgba(245, 158, 11, 0.85)");
  }

  // Overlay texture (target / focus / hover)
  const targetOverlayUrl = isTarget ? resolveOverlayTextureUrl(p.targetOverlayTexture) : null;
  const focusOverlayUrl = isFocus ? resolveOverlayTextureUrl(p.focusOverlayTexture) : null;
  const hoverOverlayUrl = sim.hovered && isTarget ? resolveOverlayTextureUrl(p.hoverOverlayTexture) : null;

  // Cast bar state
  const casting = showCast && sim.castKind !== "none";
  const castH = Math.max(6, p.castBarHeight ?? 17);
  const castScaleFactor = isTarget ? (p.castScale ?? 100) / 100 : 1;
  const castBarW = Math.round(totalW * castScaleFactor);
  const castFillColor =
    sim.castKind === "uninterruptible"
      ? rgbToCss(p.castBarUninterruptible)
      : sim.castKind === "important" && p.importantCastColorEnabled
        ? rgbToCss(p.castBarImportant)
        : sim.kickReady && p.interruptReadyColorEnabled
          ? rgbToCss(p.interruptReady)
          : rgbToCss(p.castBar);

  const castSpellName =
    sim.castKind === "important"
      ? "Shadow Bolt Volley"
      : sim.castKind === "uninterruptible"
        ? "Seismic Slam"
        : "Arcane Bolt";
  const castIconSize = p.castIconFullSize
    ? barH + castH + Math.max(0, p.castBarOffsetY ?? 0)
    : Math.round(castH * (p.castIconScale ?? 1));

  // Class Power
  const clsInfo = WOW_CLASSES[sim.playerClass] ?? WOW_CLASSES.PALADIN;
  const showCP = isTarget && p.showClassPower && !compact;
  const pipCount = sim.playerClass === "DEATHKNIGHT" ? 6 : 5;
  const activePips = 4;
  const pipScale = Math.max(0.6, Math.min(3, p.classPowerScale ?? 1.5));
  const pipW = Math.round(
    (p.classPowerShape === "rectangle" ? 10 : 8) * Math.min(2.2, pipScale * 0.75)
  );
  const pipH = Math.round(
    (p.classPowerShape === "rectangle" ? 4.5 : 8) * Math.min(2.2, pipScale * 0.75)
  );
  const pipColor = p.classPowerClassColors ? clsInfo.color : rgbToCss(p.classPowerCustomColor);

  // Target arrows color
  const arrowColor = p.targetArrowClassColor ? clsInfo.color : rgbToCss(p.targetArrowColor);
  const arrowSize = Math.round(13 * (p.targetArrowScale ?? 1));
  const arrowCharL =
    p.targetArrowStyle === "brackets"
      ? "["
      : p.targetArrowStyle === "classic"
        ? "▶"
        : p.targetArrowStyle === "sharp"
          ? "▸"
          : "›";
  const arrowCharR =
    p.targetArrowStyle === "brackets"
      ? "]"
      : p.targetArrowStyle === "classic"
        ? "◀"
        : p.targetArrowStyle === "sharp"
          ? "◂"
          : "‹";

  // Helper to render a text slot
  const renderSlot = (
    slotKey:
      | "textSlotTop"
      | "textSlotRight"
      | "textSlotLeft"
      | "textSlotCenter"
      | "textSlotTopLeft"
      | "textSlotTopRight"
      | "textSlotBottomLeft"
      | "textSlotBottomRight",
    compId: NameplateComponentId,
    compLabel: string,
    posStyle: React.CSSProperties
  ) => {
    const el = p[slotKey] as string;
    if (!el || el === "none") return null;
    if (el === "enemyName" && casting && p.hideEnemyNameWhileCasting) return null;
    const text = formatSlotText(
      el,
      unitName,
      level,
      hpPct,
      hpMax,
      slotKey === "textSlotRight" ? p.textSlotRightPctDecimal : false
    );
    if (!text) return null;
    const size = (p[`${slotKey}Size`] as number) ?? 10;
    const ox = (p[`${slotKey}XOffset`] as number) ?? 0;
    const oy = (p[`${slotKey}YOffset`] as number) ?? 0;
    const col = p[`${slotKey}Color`] as RGBA | undefined;
    const isNameSlot = el === "enemyName" || el === "levelName" || el === "nameLevel";
    let colorCss = col ? rgbToCss(col) : "#ffffff";
    if (isNameSlot && p.threatColorName && threatColor) {
      colorCss = rgbToCss(threatColor);
    } else if (isNameSlot && p.enemyNameTextReactionColor) {
      colorCss = fillCss;
    }

    return (
      <div
        key={slotKey}
        {...clickHit(compId, compLabel)}
        style={{
          position: "absolute",
          fontFamily,
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.05,
          color: colorCss,
          textShadow,
          whiteSpace: "nowrap",
          pointerEvents: onSelectComponent ? "auto" : "none",
          transform: `translate(${ox}px, ${-oy}px)`,
          zIndex: 14,
          ...posStyle,
        }}
      >
        {text}
      </div>
    );
  };

  // Auras helper
  const renderAuraRow = (
    kind: "debuff" | "buff" | "cc",
    slot: string,
    items: Array<{ id: string; time: string; stacks?: string; bg: string; accent: string; pandemic?: boolean; magic?: boolean }>,
    iconSize: number,
    spacing: number,
    cropped: boolean,
    hideBorder: boolean
  ) => {
    if (!sim.showAuras || slot === "none" || items.length === 0) return null;
    const compId: NameplateComponentId = kind === "debuff" ? "debuffs" : kind === "buff" ? "buffs" : "cc";
    const compLabel = kind === "debuff" ? "Debuff Nemico" : kind === "buff" ? "Buff Nemico" : "Crowd Control (CC)";
    const h = cropped ? Math.round(iconSize * 0.78) : iconSize;

    let posStyle: React.CSSProperties = {};
    if (slot === "top") {
      const topSlotY = (p.topSlotYOffset ?? 0) + (p.debuffYOffset ?? 2) + (p.textSlotTop !== "none" ? 15 : 2);
      posStyle = {
        bottom: barH + topSlotY + (showCP && p.classPowerPos === "top" ? pipH + 6 : 0),
        left: "50%",
        transform: `translateX(calc(-50% + ${p.topSlotXOffset ?? 0}px))`,
      };
    } else if (slot === "left") {
      posStyle = {
        right: totalW + 5 + (p.sideAuraXOffset ?? 2) - (p.leftSlotXOffset ?? 0),
        top: Math.round((barH - h) / 2) - (p.leftSlotYOffset ?? 0) * 0.4,
      };
    } else if (slot === "right") {
      posStyle = {
        left: totalW + 5 + (p.sideAuraXOffset ?? 2) + (p.rightSlotXOffset ?? 0),
        top: Math.round((barH - h) / 2) - (p.rightSlotYOffset ?? 0) * 0.4,
      };
    } else if (slot === "topleft") {
      posStyle = {
        bottom: barH + 4 + (p.topleftSlotYOffset ?? 0),
        left: p.topleftSlotXOffset ?? 0,
      };
    } else if (slot === "topright") {
      posStyle = {
        bottom: barH + 4 + (p.toprightSlotYOffset ?? 0),
        right: -(p.toprightSlotXOffset ?? 0),
      };
    } else if (slot === "bottom") {
      posStyle = {
        top: barH + (casting ? castH + 6 : 4) + (p.bottomSlotYOffset ?? 0),
        left: "50%",
        transform: `translateX(calc(-50% + ${p.bottomSlotXOffset ?? 0}px))`,
      };
    }

    return (
      <div
        {...clickHit(compId, compLabel)}
        style={{
          position: "absolute",
          display: "flex",
          gap: Math.max(1, spacing),
          alignItems: "center",
          zIndex: 15,
          ...posStyle,
        }}
      >
        {items.map((it) => {
          const hasPandemic = kind === "debuff" && p.pandemicGlow && it.pandemic;
          const hasDispel = kind === "buff" && p.dispelGlow && it.magic;
          const glowCol = hasPandemic
            ? rgbToCss(p.pandemicGlowColor)
            : hasDispel
              ? p.dispelGlowUseTypeColor
                ? "#38bdf8"
                : rgbToCss(p.dispelGlowColor)
              : null;
          return (
            <div
              key={it.id}
              style={{
                width: iconSize,
                height: h,
                borderRadius: p.useClassicStyle ? 0 : 2,
                background: `radial-gradient(circle at 35% 30%, ${it.accent}55, ${it.bg})`,
                border: hideBorder
                  ? "none"
                  : `1px solid ${glowCol ?? (kind === "cc" ? "#facc15" : "rgba(0,0,0,0.92)")}`,
                boxShadow: glowCol ? `0 0 6px 1px ${glowCol}` : "0 1px 2px rgba(0,0,0,0.6)",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {kind === "debuff" && <Flame size={Math.round(iconSize * 0.48)} color={it.accent} />}
              {kind === "buff" && <Sparkles size={Math.round(iconSize * 0.48)} color={it.accent} />}
              {kind === "cc" && <Zap size={Math.round(iconSize * 0.48)} color={it.accent} />}
              {p.debuffTimerPosition !== "none" && (
                <span
                  style={{
                    position: "absolute",
                    top: p.debuffTimerPosition.includes("top") ? 1 : undefined,
                    bottom: p.debuffTimerPosition.includes("bottom") ? 1 : undefined,
                    left: p.debuffTimerPosition.includes("left") ? 2 : undefined,
                    right: p.debuffTimerPosition.includes("right") ? 2 : undefined,
                    fontFamily,
                    fontSize: Math.max(8, Math.min(13, p.auraDurationTextSize ?? 10)),
                    fontWeight: 700,
                    color: rgbToCss(p.auraDurationTextColor),
                    textShadow,
                    lineHeight: 1,
                  }}
                >
                  {it.time}
                </span>
              )}
              {it.stacks && (
                <span
                  style={{
                    position: "absolute",
                    bottom: 1,
                    right: 2,
                    fontFamily,
                    fontSize: Math.max(8, Math.min(12, p.auraStackTextSize ?? 10)),
                    fontWeight: 700,
                    color: rgbToCss(p.auraStackTextColor),
                    textShadow,
                    lineHeight: 1,
                  }}
                >
                  {it.stacks}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Classification badge & raid marker helper
  const getCornerPos = (slot: string): React.CSSProperties | null => {
    if (slot === "topleft") return { bottom: barH + 2, left: -2 };
    if (slot === "topright") return { bottom: barH + 2, right: -2 };
    if (slot === "left") return { top: Math.round((barH - 16) / 2), right: totalW + 5 };
    if (slot === "right") return { top: Math.round((barH - 16) / 2), left: totalW + 5 };
    if (slot === "top") return { bottom: barH + 15, left: "50%", transform: "translateX(-50%)" };
    if (slot === "bottom") return { top: barH + (casting ? castH + 6 : 4), left: "50%", transform: "translateX(-50%)" };
    return null;
  };

  const showClassification = !compact && p.classificationSlot !== "none" && !p.classificationHideRare && (mobOverride ?? sim.mobType) !== "normal";
  const classifPos = showClassification ? getCornerPos(p.classificationSlot) : null;
  const showRaidMarker = !compact && isTarget && p.raidMarkerPos !== "none";
  const raidPos = showRaidMarker ? getCornerPos(p.raidMarkerPos) : null;

  const debuffsToShow = isTarget
    ? SAMPLE_DEBUFFS.slice(0, Math.min(compact ? 3 : 6, p.maxDebuffs ?? 5))
    : [];

  return (
    <div
      style={{
        position: "relative",
        width: totalW,
        transform: `scale(${scaleFactor})`,
        transformOrigin: "center center",
        opacity: plateOpacity,
        transition: "transform 0.14s ease, opacity 0.14s ease",
        userSelect: "none",
      }}
    >
      {/* Auras */}
      {isTarget &&
        renderAuraRow(
          "debuff",
          p.debuffSlot,
          debuffsToShow,
          compact ? Math.min(18, p.debuffIconSize ?? 26) : p.debuffIconSize ?? 26,
          p.debuffSpacing ?? p.auraSpacing ?? 2,
          p.debuffCropIcons,
          p.hideDebuffIconBorder
        )}
      {isTarget &&
        !compact &&
        renderAuraRow(
          "buff",
          p.buffSlot,
          SAMPLE_BUFFS.slice(0, 1),
          p.buffIconSize ?? 24,
          p.buffSpacing ?? p.auraSpacing ?? 2,
          p.buffCropIcons,
          p.hideBuffIconBorder
        )}
      {isTarget &&
        !compact &&
        renderAuraRow(
          "cc",
          p.ccSlot,
          SAMPLE_CC,
          p.ccIconSize ?? 24,
          p.ccSpacing ?? p.auraSpacing ?? 2,
          p.ccCropIcons,
          p.hideCCIconBorder
        )}

      {/* Classification badge */}
      {classifPos && (
        <div
          {...clickHit("classification", "Icona Elite / Rare / Quest")}
          style={{
            position: "absolute",
            ...classifPos,
            zIndex: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {(mobOverride ?? sim.mobType) === "boss" ? (
            <Skull size={Math.round((p.rareEliteIconSize ?? 20) * 0.72)} color="#fbbf24" style={{ filter: "drop-shadow(0 1px 2px #000)" }} />
          ) : (
            <Crown size={Math.round((p.rareEliteIconSize ?? 20) * 0.72)} color="#fbbf24" style={{ filter: "drop-shadow(0 1px 2px #000)" }} />
          )}
        </div>
      )}

      {/* Raid Marker */}
      {raidPos && (
        <div
          {...clickHit("raidMarker", "Raid Marker")}
          style={{
            position: "absolute",
            ...raidPos,
            zIndex: 16,
            width: Math.round((p.raidMarkerSize ?? 24) * 0.72),
            height: Math.round((p.raidMarkerSize ?? 24) * 0.72),
            borderRadius: "50%",
            background: "radial-gradient(circle, #fef08a 25%, #ca8a04 100%)",
            border: "1px solid #000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#111",
            fontSize: 10,
            fontWeight: 900,
            boxShadow: "0 1px 3px rgba(0,0,0,0.7)",
          }}
        >
          ★
        </div>
      )}

      {/* Class Power (Top) */}
      {showCP && p.classPowerPos === "top" && (
        <div
          {...clickHit("classPower", "Class Resource / Combo Points")}
          style={{
            position: "absolute",
            bottom: barH + 3 + (p.classPowerYOffset ?? 1),
            left: "50%",
            transform: `translateX(calc(-50% + ${p.classPowerXOffset ?? 0}px))`,
            display: "flex",
            gap: p.classPowerGap ?? 2,
            zIndex: 16,
          }}
        >
          {Array.from({ length: pipCount }).map((_, idx) => (
            <div
              key={idx}
              style={{
                width: pipW,
                height: pipH,
                background: idx < activePips ? pipColor : rgbaCss(p.classPowerEmptyColor),
                borderRadius:
                  p.classPowerShape === "circle"
                    ? "50%"
                    : p.classPowerShape === "diamond"
                      ? 1
                      : 2,
                transform: p.classPowerShape === "diamond" ? "rotate(45deg)" : undefined,
                border: p.classPowerBorder
                  ? `${p.classPowerBorderSize ?? 1}px solid ${rgbaCss(p.classPowerBorderColor)}`
                  : "1px solid rgba(0,0,0,0.85)",
                boxShadow: idx < activePips ? `0 0 4px ${pipColor}88` : undefined,
              }}
            />
          ))}
        </div>
      )}

      {/* Target Arrows */}
      {isTarget && p.showTargetArrows && (
        <>
          <div
            {...clickHit("targetArrows", "Target Arrows")}
            style={{
              position: "absolute",
              right: totalW + 4,
              top: "50%",
              transform: "translateY(-50%)",
              color: arrowColor,
              fontSize: arrowSize,
              fontWeight: 900,
              lineHeight: 1,
              textShadow,
              letterSpacing: -3,
              zIndex: 17,
              height: barH,
              display: "flex",
              alignItems: "center",
            }}
          >
            {p.targetArrowDouble ? `${arrowCharL}${arrowCharL}` : arrowCharL}
          </div>
          <div
            {...clickHit("targetArrows", "Target Arrows")}
            style={{
              position: "absolute",
              left: totalW + 4,
              top: "50%",
              transform: "translateY(-50%)",
              color: arrowColor,
              fontSize: arrowSize,
              fontWeight: 900,
              lineHeight: 1,
              textShadow,
              letterSpacing: -3,
              zIndex: 17,
              height: barH,
              display: "flex",
              alignItems: "center",
            }}
          >
            {p.targetArrowDouble ? `${arrowCharR}${arrowCharR}` : arrowCharR}
          </div>
        </>
      )}

      {/* HEALTH BAR CONTAINER */}
      <div
        {...clickHit(isFocus ? "focusEffects" : "healthBar", isFocus ? "Focus Effects" : "Health Bar")}
        style={{
          position: "relative",
          width: totalW,
          height: barH,
          backgroundColor: rgbaCss(p.bgColor, p.bgAlpha),
          border: effectiveBorderSize > 0 ? `${effectiveBorderSize}px solid ${borderCss}` : "none",
          borderRadius: p.useBlizzardStyle ? 3 : 0,
          boxShadow: shadows.length > 0 ? shadows.join(", ") : undefined,
          boxSizing: "border-box",
        }}
      >
        {/* Health fill */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: p.useBlizzardStyle ? 2 : 0,
          }}
        >
          {/* Textured background if enabled */}
          {p.healthTextureBg && barTexUrl && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url(${barTexUrl})`,
                backgroundSize: "100% 100%",
                opacity: 0.35,
                mixBlendMode: "multiply",
              }}
            />
          )}

          {/* Solid / Gradient Health Fill */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: `${Math.max(0, Math.min(100, hpPct))}%`,
              background: p.useBlizzardStyle
                ? `linear-gradient(180deg, ${fillCss} 0%, ${fillCss}cc 60%, #00000044 100%)`
                : fillCss,
              transition: "width 0.14s ease",
            }}
          >
            {barTexUrl && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url(${barTexUrl})`,
                  backgroundSize: "100% 100%",
                  mixBlendMode: "multiply",
                  opacity: 0.88,
                }}
              />
            )}
          </div>

          {/* Absorb Shield Overlay */}
          {isTarget && sim.absorbPct > 0 && (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${Math.min(100, hpPct)}%`,
                width: `${Math.min(100 - hpPct, sim.absorbPct)}%`,
                backgroundColor:
                  p.absorbStyle === "clean"
                    ? rgbaCss(p.absorbColor, (p.absorbCleanAlpha ?? 30) / 100)
                    : rgbaCss(p.absorbColor, 0.38),
                backgroundImage:
                  p.absorbStyle === "clean"
                    ? undefined
                    : p.absorbStyle === "blizzard"
                      ? "url(/media/nameplates/absorb-default.png)"
                      : "url(/media/nameplates/striped-v2.png)",
                backgroundSize: "auto 100%",
                borderLeft: "1px solid rgba(255,255,255,0.7)",
              }}
            />
          )}

          {/* Target Highlight Wash */}
          {isTarget && glowFlags.highlight && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: rgbaCss(p.targetHighlightColor, p.targetHighlightAlpha ?? 0.2),
                pointerEvents: "none",
              }}
            />
          )}

          {/* Target Overlay Texture */}
          {targetOverlayUrl && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url(${targetOverlayUrl})`,
                backgroundSize: "auto 100%",
                backgroundRepeat: "repeat-x",
                opacity: p.targetOverlayAlpha ?? 0.5,
                mixBlendMode: p.targetOverlayNoTint ? "multiply" : "screen",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Focus Overlay Texture */}
          {focusOverlayUrl && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url(${focusOverlayUrl})`,
                backgroundSize: "auto 100%",
                backgroundRepeat: "repeat-x",
                opacity: p.focusOverlayAlpha ?? 0.65,
                mixBlendMode: p.focusOverlayNoTint ? "multiply" : "screen",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Hover Highlight */}
          {sim.hovered && isTarget && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: rgbaCss(p.hoverColor, p.hoverAlpha ?? 0.3),
                backgroundImage: hoverOverlayUrl ? `url(${hoverOverlayUrl})` : undefined,
                backgroundSize: "auto 100%",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Execute Hash Line */}
          {p.hashLineEnabled && (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${p.hashLinePercent ?? 30}%`,
                width: 1.5,
                background: rgbToCss(p.hashLineColor),
                boxShadow: "0 0 2px #000",
                pointerEvents: "none",
              }}
            />
          )}
        </div>

        {/* Focus Letter ("F") */}
        {isFocus && p.focusLetterEnabled && (
          <div
            {...clickHit("focusEffects", "Focus Letter")}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent:
                p.focusLetterAnchor === "LEFT"
                  ? "flex-start"
                  : p.focusLetterAnchor === "RIGHT"
                    ? "flex-end"
                    : "center",
              padding: "0 4px",
              fontFamily,
              fontSize: Math.min(22, p.focusLetterSize ?? 16),
              fontWeight: 900,
              color: "#ffffff",
              textShadow,
              zIndex: 15,
            }}
          >
            F
          </div>
        )}

        {/* Forever Threat % Text */}
        {isTarget && p.threatPctEnabled && !compact && (
          <div
            {...clickHit("threatColors", "Threat % (WoW Forever)")}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent:
                p.threatPctPosition === "LEFT"
                  ? "flex-start"
                  : p.threatPctPosition === "RIGHT"
                    ? "flex-end"
                    : "center",
              padding: "0 4px",
              fontFamily,
              fontSize: p.threatPctSize ?? 10,
              fontWeight: 700,
              color:
                p.threatPctColorByThreat && threatColor ? rgbToCss(threatColor) : "#ffffff",
              textShadow,
              zIndex: 14,
            }}
          >
            {p.threatPctMode === "gap" ? "+4.2k" : sim.threatState === "hasAggro" ? "112%" : "86%"}
          </div>
        )}

        {/* 8 Core Text Slots */}
        {renderSlot("textSlotTop", "textTop", "Testo Top (Nome Nemico)", {
          bottom: barH + 2,
          left: "50%",
          marginLeft: 0,
          transform: `translate(calc(-50% + ${p.textSlotTopXOffset ?? 0}px), ${-(p.textSlotTopYOffset ?? 0)}px)`,
        })}
        {renderSlot("textSlotLeft", "textLeft", "Testo Sinistra", {
          top: "50%",
          left: 4,
          transform: `translate(${p.textSlotLeftXOffset ?? 0}px, calc(-50% - ${p.textSlotLeftYOffset ?? 0}px))`,
        })}
        {renderSlot("textSlotCenter", "textCenter", "Testo Centro", {
          top: "50%",
          left: "50%",
          transform: `translate(calc(-50% + ${p.textSlotCenterXOffset ?? 0}px), calc(-50% - ${p.textSlotCenterYOffset ?? 0}px))`,
        })}
        {renderSlot("textSlotRight", "textRight", "Testo Destra (Salute %)", {
          top: "50%",
          right: 3,
          transform: `translate(${p.textSlotRightXOffset ?? 0}px, calc(-50% - ${p.textSlotRightYOffset ?? 0}px))`,
        })}
        {renderSlot("textSlotTopLeft", "textCorners", "Testo Angoli (Top Left)", {
          bottom: barH + 1,
          left: 1,
        })}
        {renderSlot("textSlotTopRight", "textCorners", "Testo Angoli (Top Right)", {
          bottom: barH + 1,
          right: 1,
        })}
        {renderSlot("textSlotBottomLeft", "textCorners", "Testo Angoli (Bottom Left)", {
          top: barH + 1,
          left: 1,
        })}
        {renderSlot("textSlotBottomRight", "textCorners", "Testo Angoli (Bottom Right)", {
          top: barH + 1,
          right: 1,
        })}

        {/* Range Text */}
        {isTarget && p.rangeTextEnabled && !compact && (
          <div
            style={{
              position: "absolute",
              left: totalW + (p.showTargetArrows ? 18 : 6),
              top: "50%",
              transform: "translateY(-50%)",
              fontFamily,
              fontSize: p.rangeTextSize ?? 11,
              fontWeight: 700,
              color: rgbToCss(p.rangeTextColor),
              textShadow,
              whiteSpace: "nowrap",
              zIndex: 14,
            }}
          >
            18y
          </div>
        )}
      </div>

      {/* Class Power (Bottom) */}
      {showCP && p.classPowerPos === "bottom" && (
        <div
          {...clickHit("classPower", "Class Resource / Combo Points")}
          style={{
            marginTop: Math.max(1, p.classPowerYOffset ?? 1),
            marginLeft: p.classPowerXOffset ?? 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <div style={{ display: "flex", gap: p.classPowerGap ?? 2, justifyContent: "center" }}>
            {Array.from({ length: pipCount }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: pipW,
                  height: pipH,
                  background: idx < activePips ? pipColor : rgbaCss(p.classPowerEmptyColor),
                  borderRadius:
                    p.classPowerShape === "circle"
                      ? "50%"
                      : p.classPowerShape === "diamond"
                        ? 1
                        : 2,
                  transform: p.classPowerShape === "diamond" ? "rotate(45deg)" : undefined,
                  border: p.classPowerBorder
                    ? `${p.classPowerBorderSize ?? 1}px solid ${rgbaCss(p.classPowerBorderColor)}`
                    : "1px solid rgba(0,0,0,0.85)",
                  boxShadow: idx < activePips ? `0 0 4px ${pipColor}88` : undefined,
                }}
              />
            ))}
          </div>
          {p.classPowerEnergyBar && (
            <div
              style={{
                width: Math.round((pipCount * (pipW + (p.classPowerGap ?? 2))) * (p.classPowerEnergyWidth ?? 1)),
                height: p.classPowerEnergyHeight ?? 4,
                background: "#18181b",
                border: "1px solid #000",
                overflow: "hidden",
              }}
            >
              <div style={{ width: "74%", height: "100%", background: "#facc15" }} />
            </div>
          )}
        </div>
      )}

      {/* CAST BAR */}
      {casting && (
        <div
          style={{
            position: "relative",
            width: castBarW,
            marginLeft: Math.round((totalW - castBarW) / 2) + (p.castBarOffsetX ?? 0),
            marginTop: p.wrapBorderCastbar ? 0 : Math.max(1, 2 + (p.castBarOffsetY ?? 0)),
          }}
        >
          {/* Cast Spell Icon */}
          {p.showCastIcon && (
            <div
              {...clickHit("castIcon", "Icona Spell Cast Bar")}
              style={{
                position: "absolute",
                width: castIconSize,
                height: castIconSize,
                bottom: 0,
                right: p.castIconOnRight ? undefined : castBarW + 2 - (p.castIconOffsetX ?? 0),
                left: p.castIconOnRight ? castBarW + 2 + (p.castIconOffsetX ?? 0) : undefined,
                transform: `translateY(${-(p.castIconOffsetY ?? 0)}px)`,
                background:
                  sim.castKind === "uninterruptible"
                    ? "linear-gradient(135deg, #4b5563, #1f2937)"
                    : sim.castKind === "important"
                      ? "linear-gradient(135deg, #b91c1c, #450a0a)"
                      : "linear-gradient(135deg, #7c3aed, #1e1b4b)",
                border: p.hideCastIconBorder
                  ? "none"
                  : `1px solid ${
                      p.castIconTargetBorder && isTarget ? rgbToCss(p.targetBorderColor) : "#000"
                    }`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 1px 3px rgba(0,0,0,0.7)",
                zIndex: 13,
              }}
            >
              {sim.castKind === "uninterruptible" && p.castBarShieldEnabled ? (
                <Shield size={Math.round(castIconSize * 0.56)} color="#e5e7eb" />
              ) : (
                <Zap size={Math.round(castIconSize * 0.56)} color="#fde68a" />
              )}
            </div>
          )}

          {/* Cast Bar Body */}
          <div
            {...clickHit("castBar", "Cast Bar")}
            style={{
              position: "relative",
              width: castBarW,
              height: castH,
              backgroundColor: rgbaCss(p.castBgColor, p.castBgAlpha),
              border:
                p.wrapBorderCastbar
                  ? `${effectiveBorderSize}px solid ${borderCss}`
                  : (p.castBorderSize ?? 0) > 0
                    ? `${p.castBorderSize}px solid ${rgbToCss(p.castBorderColor)}`
                    : "1px solid rgba(0,0,0,0.92)",
              borderTop: p.wrapBorderCastbar && !p.wrapBorderSeam ? "none" : undefined,
              boxShadow:
                sim.castKind === "important" && p.importantCastGlow
                  ? `0 0 8px 1px ${rgbToCss(p.importantCastGlowColor)}`
                  : p.castTargetGlow
                    ? `0 0 7px 1px ${rgbToCss(p.castTargetGlowColor)}`
                    : undefined,
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            {/* Cast progress fill */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: `${sim.castPct}%`,
                background: castFillColor,
                transition: "width 0.14s ease",
              }}
            >
              {castTexUrl && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `url(${castTexUrl})`,
                    backgroundSize: "100% 100%",
                    mixBlendMode: "multiply",
                    opacity: 0.85,
                  }}
                />
              )}
            </div>

            {/* Cast Spark */}
            {p.castBarSparkEnabled && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${sim.castPct}%`,
                  width: 2,
                  background: "#ffffff",
                  boxShadow: "0 0 5px #ffffff",
                }}
              />
            )}

            {/* Interrupt Kick Tick */}
            {p.kickTickEnabled && sim.castKind !== "uninterruptible" && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: "76%",
                  width: 1.5,
                  background: rgbToCss(p.kickTickColor),
                  boxShadow: "0 0 2px #000",
                }}
              />
            )}

            {/* Cast Texts */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 4px",
                gap: 4,
              }}
            >
              {p.castNameSide !== "none" && (
                <span
                  style={{
                    fontFamily,
                    fontSize: p.castNameSize ?? 10,
                    fontWeight: 700,
                    color: rgbToCss(p.castNameColor),
                    textShadow,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    transform: `translate(${p.castNameOffsetX ?? 0}px, ${-(p.castNameOffsetY ?? 0)}px)`,
                  }}
                >
                  {p.castCombineNameTarget ? `${castSpellName} - Rog Ness` : castSpellName}
                </span>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginLeft: "auto" }}>
                {!p.castCombineNameTarget && p.castTargetSide !== "none" && !compact && (
                  <span
                    style={{
                      fontFamily,
                      fontSize: p.castTargetSize ?? 10,
                      fontWeight: 700,
                      color: p.castTargetClassColor ? clsInfo.color : rgbToCss(p.castTargetColor),
                      textShadow,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Rog Ness
                  </span>
                )}
                {p.showCastTimer && (
                  <span
                    style={{
                      fontFamily,
                      fontSize: p.castTimerSize ?? 10,
                      fontWeight: 700,
                      color: rgbToCss(p.castTimerColor),
                      textShadow,
                      whiteSpace: "nowrap",
                    }}
                  >
                    1.2
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface FriendlyPlateProps {
  profile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  sim: NameplateSimState;
  onSelectComponent?: (sel: NameplateComponentSelection) => void;
}

export const FriendlyNameplateView: React.FC<FriendlyPlateProps> = ({
  profile: p,
  profileGlobals,
  sim,
  onSelectComponent,
}) => {
  const fontFamily = getFontFamily(profileGlobals);
  const textShadow = getTextShadow(profileGlobals?.fonts?.outlineMode);
  const clsInfo = WOW_CLASSES[sim.playerClass] ?? WOW_CLASSES.PALADIN;
  const barTexUrl = resolveBarTextureUrl(p.healthBarTexture);

  const nameColor = p.classColorFriendly || p.friendlyNameClassColor ? clsInfo.color : rgbToCss(p.friendlyNameColor);
  const barColor = p.classColorFriendly ? clsInfo.color : rgbToCss(p.friendlyBarColor);

  const playerLabel = [
    p.friendlyShowLevel ? "80 " : "",
    "Rog Ness",
    p.friendlyStatusTagAFK ? " <AFK>" : p.friendlyStatusTagDND ? " <DND>" : "",
  ].join("");

  const subText =
    p.friendlyBelowName === "guild"
      ? p.friendlyBelowNameGuildBrackets
        ? "<Ellesmere>"
        : "Ellesmere"
      : p.friendlyBelowName === "title"
        ? "the Immortal"
        : p.friendlyBelowName === "both"
          ? `${p.friendlyBelowNameGuildBrackets ? "<Ellesmere>" : "Ellesmere"} • the Immortal`
          : null;

  const subColor = p.friendlyBelowNameMatchNameColor
    ? nameColor
    : p.friendlyBelowNameClassColor
      ? clsInfo.color
      : rgbToCss(p.friendlyBelowNameColor);

  const hit = onSelectComponent
    ? {
        className: "eui-pv-hit",
        title: "Clicca per modificare: Friendly Plates",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onSelectComponent({ component: "friendlyPlate", label: "Friendly Plates" });
        },
      }
    : {};

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 48, flexWrap: "wrap", justifyContent: "center" }}>
      {/* Friendly Player Plate */}
      <div {...hit} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
        {!p.showFriendlyPlayers ? (
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontStyle: "italic" }}>
            Friendly Players disattivati
          </span>
        ) : p.friendlyNameOnly ? (
          <>
            <span
              style={{
                fontFamily,
                fontSize: p.friendlyNameSize ?? 15,
                fontWeight: 700,
                color: nameColor,
                textShadow,
                lineHeight: 1.1,
              }}
            >
              {playerLabel}
            </span>
            {subText && (
              <span
                style={{
                  fontFamily,
                  fontSize: p.friendlyBelowNameSize ?? 12,
                  fontWeight: 600,
                  color: subColor,
                  textShadow,
                  lineHeight: 1.05,
                }}
              >
                {subText}
              </span>
            )}
          </>
        ) : (
          <>
            <span
              style={{
                fontFamily,
                fontSize: p.friendlyNameTextSize ?? 12,
                fontWeight: 700,
                color: nameColor,
                textShadow,
                lineHeight: 1.05,
              }}
            >
              {playerLabel}
            </span>
            <div
              style={{
                position: "relative",
                width: Math.max(80, p.friendlyHealthBarWidth ?? 150),
                height: Math.max(6, p.friendlyHealthBarHeight ?? 17),
                backgroundColor: rgbaCss(p.bgColor, p.bgAlpha),
                border: p.showBorder ? `${p.borderSize ?? 1}px solid ${rgbToCss(p.borderColor)}` : "none",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: "84%",
                  background: barColor,
                }}
              >
                {barTexUrl && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: `url(${barTexUrl})`,
                      backgroundSize: "100% 100%",
                      mixBlendMode: "multiply",
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
              <span
                style={{
                  position: "absolute",
                  right: 4,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily,
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#fff",
                  textShadow,
                }}
              >
                84%
              </span>
            </div>
            {subText && (
              <span
                style={{
                  fontFamily,
                  fontSize: p.friendlyBelowNameSize ?? 12,
                  fontWeight: 600,
                  color: subColor,
                  textShadow,
                }}
              >
                {subText}
              </span>
            )}
          </>
        )}
        <span style={{ fontSize: 10, opacity: 0.65, color: "#cbd5e1", marginTop: 4 }}>
          Giocatore Alleato ({p.friendlyNameOnly ? "Name Only" : "Health Bar"})
        </span>
      </div>

      {/* Friendly NPC Plate */}
      <div
        {...hit}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          opacity: p.showFriendlyNPCs ? 1 : 0.35,
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: p.friendlyNPCNameSize ?? 13,
            fontWeight: 700,
            color: rgbToCss(p.friendlyNPCNameColor),
            textShadow,
          }}
        >
          Innkeeper Allison
        </span>
        {p.showNPCTitles && (
          <span
            style={{
              fontFamily,
              fontSize: p.friendlyNPCTitleSize ?? 10,
              fontWeight: 600,
              color: rgbaCss(p.friendlyNPCTitleColor),
              textShadow,
            }}
          >
            &lt;Innkeeper&gt;
          </span>
        )}
        <span style={{ fontSize: 10, opacity: 0.65, color: "#cbd5e1", marginTop: 4 }}>
          NPC Alleato ({p.showFriendlyNPCs ? "Visibile" : "Nascosto"})
        </span>
      </div>
    </div>
  );
};

interface StageProps {
  profile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  sim: NameplateSimState;
  onSimChange: (next: NameplateSimState) => void;
  forceFriendly?: boolean;
  onSelectComponent?: (sel: NameplateComponentSelection) => void;
  lastSelectedLabel?: string | null;
}

export const NameplatePreviewStage: React.FC<StageProps> = ({
  profile,
  profileGlobals,
  sim,
  onSimChange,
  forceFriendly = false,
  onSelectComponent,
  lastSelectedLabel,
}) => {
  const [darkStage, setDarkStage] = React.useState(true);
  const activeView = forceFriendly ? "friendly" : sim.viewMode;
  const activeFont = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";

  return (
    <div className="eui-preview-card">
      <div className="eui-preview-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className="eui-preview-badge">
            <Swords size={11} />
            Live Nameplates
          </span>
          <span className="eui-chip">{activeFont}</span>
          {onSelectComponent && (
            <span className="eui-chip accent" title="Clicca un elemento nella preview per saltare alle sue impostazioni">
              Click-to-Edit attivo{lastSelectedLabel ? ` • ${lastSelectedLabel}` : ""}
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {!forceFriendly && (
            <div className="eui-segmented">
              <button
                type="button"
                className={`eui-segmented-btn ${activeView === "combat" ? "active" : ""}`}
                onClick={() => onSimChange({ ...sim, viewMode: "combat" })}
              >
                Nemici
              </button>
              <button
                type="button"
                className={`eui-segmented-btn ${activeView === "friendly" ? "active" : ""}`}
                onClick={() => onSimChange({ ...sim, viewMode: "friendly" })}
              >
                Alleati
              </button>
            </div>
          )}

          {activeView === "combat" && (
            <>
              <select
                className="eui-select sm"
                value={sim.mobType}
                onChange={(e) => onSimChange({ ...sim, mobType: e.target.value as NameplateSimState["mobType"] })}
                title="Tipo di Nemico"
              >
                <option value="normal">Mob Normale</option>
                <option value="caster">Caster</option>
                <option value="miniboss">Mini-Boss</option>
                <option value="boss">Boss</option>
                <option value="neutral">Neutrale</option>
              </select>

              <select
                className="eui-select sm"
                value={`${sim.role}:${sim.threatState}`}
                onChange={(e) => {
                  const [role, threatState] = e.target.value.split(":") as [
                    NameplateSimState["role"],
                    NameplateSimState["threatState"],
                  ];
                  onSimChange({ ...sim, role, threatState });
                }}
                title="Stato Threat / Aggro"
              >
                <option value="tank:hasAggro">Tank: Ho Aggro</option>
                <option value="tank:losing">Tank: Perdo Aggro</option>
                <option value="tank:noAggro">Tank: No Aggro</option>
                <option value="tank:offTank">Tank: Off-Tank</option>
                <option value="dps:none">DPS: Mob Color</option>
                <option value="dps:noAggro">DPS: No Aggro</option>
                <option value="dps:losing">DPS: Near Aggro</option>
                <option value="dps:hasAggro">DPS: Ho Aggro!</option>
              </select>

              <select
                className="eui-select sm"
                value={sim.castKind}
                onChange={(e) => onSimChange({ ...sim, castKind: e.target.value as NameplateSimState["castKind"] })}
                title="Tipo di Cast"
              >
                <option value="interruptible">Cast Interrompibile</option>
                <option value="important">Cast Importante</option>
                <option value="uninterruptible">Cast Non Interrompibile</option>
                <option value="none">Nessun Cast</option>
              </select>

              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 11,
                  color: "var(--eui-text-dim)",
                  padding: "0 4px",
                }}
              >
                HP {sim.hpPct}%
                <input
                  type="range"
                  min={8}
                  max={100}
                  value={sim.hpPct}
                  onChange={(e) => onSimChange({ ...sim, hpPct: Number(e.target.value) })}
                  style={{ width: 64, accentColor: "var(--eui-accent)" }}
                />
              </label>
            </>
          )}

          <button
            type="button"
            className="eui-btn sm"
            onClick={() => setDarkStage((v) => !v)}
            title="Cambia sfondo della preview"
          >
            {darkStage ? "Sfondo Chiaro" : "Sfondo Scuro"}
          </button>
        </div>
      </div>

      <div
        className="eui-preview-stage"
        style={{
          minHeight: activeView === "friendly" ? 136 : 168,
          padding: "36px 24px 28px",
          background: darkStage
            ? "radial-gradient(circle at 50% 35%, #232834 0%, #14171f 68%, #0e1016 100%)"
            : "radial-gradient(circle at 50% 35%, #f5f2ec 0%, #e7e2d9 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 58,
          flexWrap: "wrap",
          position: "relative",
        }}
      >
        {activeView === "friendly" ? (
          <FriendlyNameplateView
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            onSelectComponent={onSelectComponent}
          />
        ) : (
          <>
            {/* Primary Active Target Plate */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <EnemyNameplateView
                profile={profile}
                profileGlobals={profileGlobals}
                sim={sim}
                isTarget={true}
                unitName={
                  sim.mobType === "boss"
                    ? "Kel'Thuzad"
                    : sim.mobType === "caster"
                      ? "Cultist Fanatic"
                      : sim.mobType === "neutral"
                        ? "Wandering Stag"
                        : "Risen Deathknight"
                }
                level={sim.mobType === "boss" ? "??" : "80+"}
                hpPct={sim.hpPct}
                showCast={true}
                onSelectComponent={onSelectComponent}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: darkStage ? "rgba(255,255,255,0.45)" : "rgba(30,25,20,0.55)",
                }}
              >
                Target Attivo ({150 + (profile.healthBarWidth ?? 6)}×{profile.healthBarHeight}px)
              </span>
            </div>

            {/* Secondary Focus / Non-Target Plate */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <EnemyNameplateView
                profile={profile}
                profileGlobals={profileGlobals}
                sim={sim}
                isTarget={false}
                isFocus={true}
                isOoc={sim.oocNonTarget}
                mobOverride="caster"
                unitName="Nerubian Webspinner"
                level="80"
                hpPct={92}
                showCast={false}
                onSelectComponent={onSelectComponent}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: darkStage ? "rgba(255,255,255,0.45)" : "rgba(30,25,20,0.55)",
                }}
              >
                Focus / Non-Target
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** Compact thumbnail renderer used inside the Preset Stili gallery cards */
export const NameplatePresetMiniPreview: React.FC<{
  profile: NameplatesProfile;
  font?: string;
}> = ({ profile, font = "Gotham Narrow Ultra" }) => {
  const sim: NameplateSimState = {
    role: "tank",
    threatState: "none",
    mobType: "miniboss",
    hpPct: 72,
    absorbPct: 0,
    castKind: "interruptible",
    castPct: 62,
    kickReady: true,
    showAuras: true,
    playerClass: "PALADIN",
    viewMode: "combat",
    hovered: false,
    oocNonTarget: false,
  };
  return (
    <div
      style={{
        width: "100%",
        height: 112,
        borderRadius: 5,
        background: "radial-gradient(circle at 50% 45%, #232938 0%, #12151e 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        paddingTop: 18,
      }}
    >
      <div style={{ transform: "scale(0.88)", transformOrigin: "center center" }}>
        <EnemyNameplateView
          profile={profile}
          profileGlobals={{ fonts: { global: font, outlineMode: "outline" } }}
          sim={sim}
          isTarget={true}
          unitName="Risen Deathknight"
          level="80+"
          hpPct={72}
          showCast={true}
          compact={true}
        />
      </div>
    </div>
  );
};

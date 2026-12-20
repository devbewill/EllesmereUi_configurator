import React, { useEffect, useRef, useState } from "react";
import {
  Compass,
  Crosshair,
  Flame,
  Heart,
  Mail,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { rgbToCss } from "../../components/eui/Widgets.tsx";
import type { ExtraModuleId, ExtraModulesState } from "../extras/types.ts";
import { resolveBarTextureUrl } from "../nameplates/catalog.ts";
import { EnemyNameplateView } from "../nameplates/NameplatePreview.tsx";
import type { NameplatesProfile, NameplateSimState } from "../nameplates/types.ts";
import { WOW_CLASSES } from "../unitFrames/catalog.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "../unitFrames/types.ts";
import { UnitFrameRenderer } from "../unitFrames/UnitFramePreview.tsx";
import {
  GAME_RESOLUTIONS,
  computeHudWidgetScale,
  computeVirtualViewport,
  type GameResolutionKey,
} from "./displayPresets.ts";

export type HudTargetModule = "unitframes" | "nameplates" | ExtraModuleId;
export type HudBackdropKind = "world" | "raid" | "dark";

interface GlobalHudPreviewProps {
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
  profileGlobals?: ProfileGlobals;
  ufSim: PreviewSimulationState;
  npSim: NameplateSimState;
  resolution?: GameResolutionKey;
  uiScale?: number;
  backdrop?: HudBackdropKind;
  onChangeBackdrop?: (b: HudBackdropKind) => void;
  interactive?: boolean;
  compact?: boolean;
  highlightModule?: HudTargetModule | null;
  onSelectModule?: (mod: HudTargetModule) => void;
}

const DESIGN_W = 1280;
const DESIGN_H = 720;

const WOW_OUTLINE =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 1px 2px rgba(0,0,0,0.9)";

const PARTY_SAMPLE = [
  { name: "Rog Ness", cls: "PALADIN", role: "TANK", hp: 94, pp: 76, debuff: false },
  { name: "Thalorien", cls: "MAGE", role: "DPS", hp: 82, pp: 68, debuff: true },
  { name: "Vaelora", cls: "PRIEST", role: "HEAL", hp: 98, pp: 84, debuff: false },
  { name: "Korgath", cls: "WARRIOR", role: "DPS", hp: 61, pp: 55, debuff: true },
  { name: "Lyra", cls: "DRUID", role: "DPS", hp: 89, pp: 90, debuff: false },
];

const METER_SAMPLE = [
  { name: "Rog Ness", cls: "PALADIN", dps: "48.6K", pct: 100 },
  { name: "Thalorien", cls: "MAGE", dps: "44.2K", pct: 91 },
  { name: "Vaelora", cls: "WARLOCK", dps: "41.9K", pct: 86 },
  { name: "Korgath", cls: "WARRIOR", dps: "36.1K", pct: 74 },
  { name: "Lyra", cls: "HUNTER", dps: "31.4K", pct: 65 },
];

const AB_SPELLS = [
  { key: "1", bg: "linear-gradient(135deg,#d97706,#78350f)", fg: "#fef08a", cd: "" },
  { key: "2", bg: "linear-gradient(135deg,#2563eb,#1e3a8a)", fg: "#bfdbfe", cd: "" },
  { key: "3", bg: "linear-gradient(135deg,#dc2626,#7f1d1d)", fg: "#fecaca", cd: "4" },
  { key: "4", bg: "linear-gradient(135deg,#7c3aed,#3b0764)", fg: "#e9d5ff", cd: "" },
  { key: "5", bg: "linear-gradient(135deg,#059669,#064e3b)", fg: "#a7f3d0", cd: "" },
  { key: "Q", bg: "linear-gradient(135deg,#ea580c,#7c2d12)", fg: "#fed7aa", cd: "12" },
  { key: "E", bg: "linear-gradient(135deg,#0891b2,#164e63)", fg: "#a5f3fc", cd: "" },
  { key: "R", bg: "linear-gradient(135deg,#ca8a04,#713f12)", fg: "#fef9c3", cd: "" },
  { key: "F", bg: "linear-gradient(135deg,#be123c,#4c0519)", fg: "#fecdd3", cd: "" },
  { key: "C", bg: "linear-gradient(135deg,#4f46e5,#1e1b4b)", fg: "#c7d2fe", cd: "24" },
  { key: "V", bg: "linear-gradient(135deg,#0d9488,#134e4a)", fg: "#99f6e4", cd: "" },
  { key: "G", bg: "linear-gradient(135deg,#9333ea,#3b0764)", fg: "#f3e8ff", cd: "" },
];

export const GlobalHudPreview: React.FC<GlobalHudPreviewProps> = ({
  ufProfile,
  npProfile,
  extras,
  profileGlobals,
  ufSim,
  npSim,
  resolution = "4k",
  uiScale = 0.4,
  backdrop = "world",
  interactive = true,
  compact = false,
  highlightModule = null,
  onSelectModule,
}) => {
  const widgetScale = computeHudWidgetScale(resolution, uiScale);
  const resSpec = GAME_RESOLUTIONS[resolution] ?? GAME_RESOLUTIONS["4k"];
  const vp = computeVirtualViewport(resolution, uiScale);
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);
  const [hoveredMod, setHoveredMod] = useState<HudTargetModule | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / DESIGN_W);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fontName = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";
  const fontFamily = `'${fontName}', 'Expressway', system-ui, sans-serif`;
  const clsInfo = WOW_CLASSES[ufSim.playerClass] ?? WOW_CLASSES.PALADIN;

  const wrapProps = (mod: HudTargetModule, label: string, style: React.CSSProperties, origin = "center center") => {
    const isHot = (interactive && hoveredMod === mod) || highlightModule === mod;
    const baseTransform = style.transform ? `${style.transform} ` : "";
    const scaledTransform =
      widgetScale !== 1 && mod !== "databars" ? `${baseTransform}scale(${widgetScale})` : style.transform;
    return {
      style: {
        position: "absolute" as const,
        ...style,
        transform: scaledTransform,
        transformOrigin: origin,
        cursor: interactive ? "pointer" : "default",
        outline: isHot ? "2px solid var(--eui-accent)" : "2px solid transparent",
        outlineOffset: 4,
        borderRadius: 4,
        transition: "outline-color 0.14s ease, box-shadow 0.14s ease, transform 0.16s ease",
        boxShadow: isHot ? "0 0 0 4px rgba(var(--eui-accent-rgb), 0.25)" : undefined,
        zIndex: isHot ? 60 : style.zIndex ?? 10,
      },
      onMouseEnter: interactive ? () => setHoveredMod(mod) : undefined,
      onMouseLeave: interactive ? () => setHoveredMod((prev) => (prev === mod ? null : prev)) : undefined,
      onClick: interactive
        ? (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectModule?.(mod);
          }
        : undefined,
      "data-hud-label": label,
    };
  };

  const renderBadge = (mod: HudTargetModule, label: string) => {
    if (!interactive || hoveredMod !== mod) return null;
    return (
      <div
        style={{
          position: "absolute",
          top: -24,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(14, 16, 22, 0.94)",
          color: "#fff",
          border: "1px solid var(--eui-accent)",
          borderRadius: 4,
          padding: "2px 8px",
          fontSize: 11,
          fontWeight: 700,
          whiteSpace: "nowrap",
          pointerEvents: "none",
          zIndex: 80,
          boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
        }}
      >
        ✎ {label}
      </div>
    );
  };

  // Extract module configs
  const ab = extras.EllesmereUIActionBars;
  const rf = extras.EllesmereUIRaidFrames;
  const cdm = extras.EllesmereUICooldownManager;
  const rb = extras.EllesmereUIResourceBars;
  const ar = extras.EllesmereUIAuraBuffReminders;
  const ch = extras.EllesmereUIChat.chat;
  const mm = extras.EllesmereUIMinimap.minimap;
  const qt = extras.EllesmereUIQuestTracker.questTracker;
  const dm = extras.EllesmereUIDamageMeters.dm;
  const db = extras.EllesmereUIDataBars;
  const mt = extras.EllesmereUIMythicTimer;

  const mainBar = ab.bars?.MainBar ?? Object.values(ab.bars ?? {})[0];
  const bar2 = ab.bars?.Bar2;
  const cdmEss = cdm.cdmBars?.bars?.["0"] ?? Object.values(cdm.cdmBars?.bars ?? {})[0];
  const cdmUtil = cdm.cdmBars?.bars?.["1"];
  const rfTex = resolveBarTextureUrl(rf.healthBarTexture);
  const dmTex = resolveBarTextureUrl(dm.barTexture);
  const rbTex = resolveBarTextureUrl(rb.general?.barTexture);
  const infoBar = db.bars?.[0];

  const backdropStyle: React.CSSProperties =
    backdrop === "world"
      ? {
          backgroundImage: `linear-gradient(180deg, rgba(10,12,18,0.18) 0%, rgba(10,12,18,0.06) 45%, rgba(8,10,15,0.45) 100%), url(/media/wow-bg-world.jpg)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : backdrop === "raid"
        ? {
            backgroundImage: `linear-gradient(180deg, rgba(8,10,16,0.22) 0%, rgba(8,10,16,0.08) 45%, rgba(6,8,12,0.5) 100%), url(/media/wow-bg-raid.jpg)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : {
            background:
              "radial-gradient(circle at 50% 42%, #242a38 0%, #141720 65%, #0c0e14 100%)",
          };

  const renderActionRow = (barCfg: typeof mainBar, offsetIdx: number) => {
    if (!barCfg || !barCfg.enabled) return null;
    const count = Math.min(12, Math.max(4, Math.round(barCfg.numIcons ?? 12)));
    const bw = Math.min(44, Math.max(22, Math.round(barCfg.buttonWidth ?? 34)));
    const bh = Math.min(44, Math.max(22, Math.round(barCfg.buttonHeight ?? 34)));
    const pad = Math.max(1, Math.min(8, Math.round(barCfg.buttonPadding ?? 2)));
    const bCol = barCfg.borderClassColor ? clsInfo.color : rgbToCss(barCfg.borderColor ?? { r: 0, g: 0, b: 0 });
    return (
      <div style={{ display: "flex", gap: pad, justifyContent: "center" }}>
        {Array.from({ length: count }).map((_, i) => {
          const sp = AB_SPELLS[(i + offsetIdx) % AB_SPELLS.length];
          const isProc = ab.procGlowEnabled && offsetIdx === 0 && i === 3;
          return (
            <div
              key={i}
              style={{
                width: bw,
                height: bh,
                borderRadius: ab.squareIcons ? 1 : 6,
                background: sp.bg,
                border: barCfg.borderEnabled
                  ? `${Math.max(1, barCfg.borderSize ?? 1)}px solid ${isProc ? rgbToCss(ab.procGlowColor) : bCol}`
                  : "none",
                boxShadow: isProc
                  ? `0 0 8px 1px ${rgbToCss(ab.procGlowColor)}`
                  : "0 1px 3px rgba(0,0,0,0.75)",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                filter: sp.cd && ab.desaturateOnCooldown ? "saturate(0.35) brightness(0.75)" : undefined,
              }}
            >
              {i % 3 === 0 ? (
                <Flame size={Math.round(bw * 0.44)} color={sp.fg} />
              ) : i % 3 === 1 ? (
                <Zap size={Math.round(bw * 0.44)} color={sp.fg} />
              ) : (
                <Swords size={Math.round(bw * 0.44)} color={sp.fg} />
              )}
              {!barCfg.hideKeybind && (
                <span
                  style={{
                    position: "absolute",
                    top: 1,
                    right: 2,
                    fontFamily,
                    fontSize: Math.max(8, Math.min(13, barCfg.keybindFontSize ?? 10)),
                    fontWeight: 700,
                    color: "#fff",
                    textShadow: WOW_OUTLINE,
                    lineHeight: 1,
                  }}
                >
                  {offsetIdx === 0 ? sp.key : `S${i + 1}`}
                </span>
              )}
              {sp.cd && (
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `rgba(0,0,0,${(ab.cdSwipeAlpha ?? 80) / 160})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily,
                    fontSize: Math.max(9, barCfg.cooldownFontSize ?? 11),
                    fontWeight: 800,
                    color: "#fde047",
                    textShadow: WOW_OUTLINE,
                  }}
                >
                  {sp.cd}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const mmSize = Math.max(120, Math.min(210, Math.round(mm.mapSize ?? 176)));
  const mmBorderCss = `rgba(${Math.round((mm.borderR ?? 0.06) * 255)}, ${Math.round((mm.borderG ?? 0.06) * 255)}, ${Math.round((mm.borderB ?? 0.08) * 255)}, ${mm.borderA ?? 1})`;

  return (
    <div
      ref={hostRef}
      style={{
        width: "100%",
        aspectRatio: "16 / 9",
        position: "relative",
        overflow: "hidden",
        borderRadius: compact ? 6 : 8,
        border: "1px solid var(--eui-border-strong)",
        background: "#0d1017",
        userSelect: "none",
      }}
    >
      <div
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "relative",
          fontFamily,
          ...backdropStyle,
        }}
      >
        {/* Live Resolution & Virtual Viewport Telemetry Pill */}
        {!compact && (
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 16,
              padding: "3px 9px",
              borderRadius: 4,
              background: "rgba(10, 12, 18, 0.72)",
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#e2e8f0",
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.02em",
              pointerEvents: "none",
              zIndex: 30,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ color: "var(--eui-accent)" }}>{resSpec.shortLabel}</span>
            <span>
              {resSpec.width}×{resSpec.height}
            </span>
            <span style={{ opacity: 0.7 }}>•</span>
            <span>Scale {uiScale.toFixed(2)}</span>
            <span style={{ opacity: 0.7 }}>•</span>
            <span style={{ opacity: 0.85 }}>
              UI Virtuale {vp.virtualW}×{vp.virtualH} (PP {vp.ppMult.toFixed(2)}×)
            </span>
          </div>
        )}

        {/* 1. AURA & BUFF REMINDERS (Top-Center) */}
        {(ar.raidBuffs?.enabled || ar.consumables?.enabled) && (
          <div
            {...wrapProps("aurareminders", "Aura & Buff Reminders", {
              top: 18,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 8,
              zIndex: 18,
            })}
          >
            {renderBadge("aurareminders", "Aura & Buff Reminders")}
            {[
              { label: "Intellect", bg: "#1d4ed8", glow: "#60a5fa" },
              { label: "Flask", bg: "#047857", glow: "#34d399" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 3,
                    background: `radial-gradient(circle, ${item.glow}55, ${item.bg})`,
                    border: `1.5px solid ${item.glow}`,
                    boxShadow: ar.display?.glowType !== "none" ? `0 0 10px ${item.glow}aa` : undefined,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Sparkles size={16} color="#fff" />
                </div>
                {ar.display?.showUnder && (
                  <span
                    style={{
                      fontSize: Math.max(9, ar.display?.textSize ?? 10),
                      fontWeight: 700,
                      color: "#fff",
                      textShadow: WOW_OUTLINE,
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 2. MINIMAP (Top-Right) */}
        <div
          {...wrapProps("minimap", "Minimap", {
            top: 14,
            right: 16,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            zIndex: 20,
          }, "top right")}
        >
          {renderBadge("minimap", "Minimap")}
          <div
            style={{
              width: mmSize,
              height: mmSize,
              borderRadius: mm.shape === "circle" ? "50%" : 2,
              border: `2px solid ${mmBorderCss}`,
              background:
                "radial-gradient(circle at 42% 38%, #3b536b 0%, #243447 45%, #17222f 80%, #101720 100%)",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 4px 16px rgba(0,0,0,0.65)",
            }}
          >
            {/* Stylized terrain roads / citadel rings */}
            <div
              style={{
                position: "absolute",
                inset: 14,
                borderRadius: "50%",
                border: "1px dashed rgba(148, 197, 255, 0.25)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: 2,
                background: "rgba(220, 167, 127, 0.22)",
                transform: "rotate(-22deg)",
              }}
            />
            {/* Player arrow */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                color: "#fbbf24",
                filter: "drop-shadow(0 1px 3px #000)",
              }}
            >
              <Compass size={18} />
            </div>

            {/* Zone Name */}
            {mm.locationMode !== "hidden" && (
              <div
                style={{
                  position: "absolute",
                  top: 4,
                  left: 6,
                  right: 6,
                  textAlign: "center",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#fff",
                  textShadow: WOW_OUTLINE,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Icecrown Citadel
              </div>
            )}

            {/* Difficulty badge */}
            {mm.diffTextEnabled && (
              <div
                style={{
                  position: "absolute",
                  top: 20,
                  right: 6,
                  fontSize: 9,
                  fontWeight: 800,
                  color: "#f59e0b",
                  textShadow: WOW_OUTLINE,
                }}
              >
                25H
              </div>
            )}

            {/* Mail icon */}
            {!mm.hideMail && (
              <div
                style={{
                  position: "absolute",
                  bottom: 6,
                  left: 7,
                  color: "#fde047",
                  filter: "drop-shadow(0 1px 2px #000)",
                }}
              >
                <Mail size={13} />
              </div>
            )}

            {/* Clock inside */}
            {mm.showClock && (
              <div
                style={{
                  position: "absolute",
                  bottom: 4,
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: "#fff",
                  textShadow: WOW_OUTLINE,
                }}
              >
                {mm.clockFormat === "12h" ? "9:42 PM" : "21:42"}
              </div>
            )}
          </div>
          {mm.coordsBelow && (
            <span style={{ fontSize: 10, fontWeight: 700, color: "#e2e8f0", textShadow: WOW_OUTLINE }}>
              48.2, 64.7 • 118 FPS
            </span>
          )}
        </div>

        {/* 3. QUEST TRACKER & MYTHIC+ TIMER (Right Side) */}
        {qt.enabled !== false && (() => {
          const qtFont =
            qt.font && qt.font !== "__global"
              ? `'${qt.font}', 'Expressway', sans-serif`
              : fontFamily;
          const qtBgStart = `rgba(${Math.round((qt.bgR ?? 0.035) * 255)}, ${Math.round((qt.bgG ?? 0.035) * 255)}, ${Math.round((qt.bgB ?? 0.035) * 255)}, ${qt.bgAlpha ?? 0.45})`;
          const qtBgEnd = qt.bgGradientColor
            ? `rgba(${Math.round(qt.bgGradientColor.r * 255)}, ${Math.round(qt.bgGradientColor.g * 255)}, ${Math.round(qt.bgGradientColor.b * 255)}, ${qt.bgAlpha ?? 0.45})`
            : qtBgStart;
          const qtBgCss = qt.bgGradientEnabled
            ? `linear-gradient(180deg, ${qtBgStart}, ${qtBgEnd})`
            : qtBgStart;
          const qtBorderSize = qt.bgBorderSize ?? 1;
          const qtBorderColor =
            qt.bgBorderColorMode === "accent"
              ? "var(--eui-accent)"
              : qt.bgBorderColorMode === "class"
                ? clsInfo.color
                : qt.bgBorderColor
                  ? `rgba(${Math.round(qt.bgBorderColor.r * 255)}, ${Math.round(qt.bgBorderColor.g * 255)}, ${Math.round(qt.bgBorderColor.b * 255)}, ${qt.bgBorderColor.a ?? 0.35})`
                  : "rgba(255,255,255,0.16)";
          const qtHeaderCol = qt.headerShowClassColor
            ? clsInfo.color
            : qt.headerUseAccent !== false
              ? "var(--eui-accent)"
              : rgbToCss({ r: qt.headerR ?? 1, g: qt.headerG ?? 1, b: qt.headerB ?? 1 });
          const qtLineCol = qt.lineShowClassColor
            ? clsInfo.color
            : qt.lineUseAccent !== false
              ? "var(--eui-accent)"
              : rgbToCss({ r: qt.lineR ?? 1, g: qt.lineG ?? 1, b: qt.lineB ?? 1 });
          const qtZoneCol =
            qt.customZoneUseAccent !== false
              ? "var(--eui-accent)"
              : rgbToCss({ r: qt.customZoneR ?? 1, g: qt.customZoneG ?? 1, b: qt.customZoneB ?? 1 });
          const titleCol = rgbToCss({ r: qt.titleR ?? 1, g: qt.titleG ?? 0.91, b: qt.titleB ?? 0.471 });
          const doneCol = qt.hideCompletedColor
            ? titleCol
            : rgbToCss({ r: qt.completedR ?? 0.251, g: qt.completedG ?? 1, b: qt.completedB ?? 0.349 });
          const focusCol = qt.hideFocusColor
            ? titleCol
            : rgbToCss({ r: qt.focusR ?? 0.871, g: qt.focusG ?? 0.251, b: qt.focusB ?? 1 });
          const objMidCol = qt.objProgressColor
            ? rgbToCss({ r: qt.objMidR ?? 1, g: qt.objMidG ?? 0.82, b: qt.objMidB ?? 0.25 })
            : "#cbd5e1";
          const objStartCol = qt.objProgressColor
            ? rgbToCss({ r: qt.objStartR ?? 0.95, g: qt.objStartG ?? 0.35, b: qt.objStartB ?? 0.35 })
            : "#cbd5e1";
          const doneObjAlpha = qt.objDimCompleted ? (qt.objDimAlpha ?? 45) / 100 : 1;
          const topLineEl = qt.showTopLine !== false && (
            <div
              style={{
                height: 2,
                background: qtLineCol,
                opacity: (qt.lineAlpha ?? 85) / 100,
                borderRadius: 1,
              }}
            />
          );
          const renderQuestIcon = (pct: number, focused?: boolean) => {
            if (qt.customQuestIcons === "none") return null;
            if (qt.customQuestIcons === "dynamic") {
              return (
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: "50%",
                    border: `2px solid ${focused ? focusCol : pct >= 100 ? doneCol : titleCol}`,
                    background: pct >= 100 ? doneCol : `conic-gradient(${titleCol} ${pct}%, transparent ${pct}%)`,
                    display: "inline-block",
                    flexShrink: 0,
                  }}
                />
              );
            }
            return (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 900,
                  color: pct >= 100 ? doneCol : focused ? focusCol : titleCol,
                  flexShrink: 0,
                }}
              >
                {pct >= 100 ? "✓" : "!"}
              </span>
            );
          };

          return (
            <div
              {...wrapProps("questtracker", "Quest Tracker & M+ Timer", {
                top: mmSize + 44,
                right: 16,
                width: Math.max(185, Math.min(310, Math.round((qt.customWidth ?? 248) * 0.94))),
                padding: "8px 10px",
                background: qtBgCss,
                borderRadius: qt.bgCornerRadius ?? 4,
                border: qtBorderSize > 0 ? `${qtBorderSize}px solid ${qtBorderColor}` : "none",
                display: "flex",
                flexDirection: "column",
                gap: 7,
                fontFamily: qtFont,
                zIndex: 18,
              }, "top right")}
            >
              {renderBadge("questtracker", "Quest Tracker & M+ Timer")}
              {mt.enabled && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 800,
                        color: mt.titleUseAccent ? "var(--eui-accent)" : "#fff",
                        textShadow: WOW_OUTLINE,
                      }}
                    >
                      {mt.showKeyLevelOnTimer ? "+14 " : ""}
                      {mt.showDungeonName ? "Icecrown Spire" : "Mythic+"}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#4ade80", textShadow: WOW_OUTLINE }}>
                      18:42 / 32:00
                    </span>
                  </div>
                  <div style={{ height: 7, background: "rgba(0,0,0,0.65)", border: "1px solid #000", overflow: "hidden" }}>
                    <div style={{ width: "58%", height: "100%", background: rgbToCss(mt.timerBarColor) }} />
                  </div>
                  {mt.showEnemyBar && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ flex: 1, height: 6, background: "rgba(0,0,0,0.65)", border: "1px solid #000" }}>
                        <div style={{ width: "78%", height: "100%", background: rgbToCss(mt.enemyBarColor) }} />
                      </div>
                      <span style={{ fontSize: 9.5, fontWeight: 700, color: "#fff", textShadow: WOW_OUTLINE }}>78.4%</span>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: Math.max(2, Math.min(12, qt.customQuestSpacing ?? 5)) }}>
                {qt.topLinePos !== "below" && topLineEl}
                <div
                  style={{
                    fontSize: qt.headerFontSize ?? 13,
                    fontWeight: 800,
                    color: qtHeaderCol,
                    textShadow: WOW_OUTLINE,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Quests</span>
                  {qt.filterHeaderToggle && (
                    <span style={{ fontSize: 9, opacity: 0.75, color: "#cbd5e1" }}>[Filter]</span>
                  )}
                </div>
                {qt.topLinePos === "below" && topLineEl}

                {qt.customGroupByZone !== false && (
                  <div
                    style={{
                      fontSize: qt.customZoneFontSize ?? 11.5,
                      fontWeight: 700,
                      color: qtZoneCol,
                      textShadow: WOW_OUTLINE,
                      opacity: 0.92,
                    }}
                  >
                    Icecrown Citadel
                  </div>
                )}

                {/* Focused Quest */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: qt.customObjSpacing ?? 2, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: qt.titleFontSize ?? 12, fontWeight: 700, color: focusCol, textShadow: WOW_OUTLINE }}>
                      {renderQuestIcon(65, true)}
                      <span>La Caduta del Re dei Lich</span>
                    </div>
                    <div style={{ paddingLeft: 14, fontSize: qt.objectiveFontSize ?? 10, color: objMidCol, textShadow: WOW_OUTLINE }}>
                      • Frammenti del Gelo (4/6)
                    </div>
                    <div style={{ paddingLeft: 14, fontSize: qt.objectiveFontSize ?? 10, color: objStartCol, textShadow: WOW_OUTLINE }}>
                      • Sconfiggi Kel&apos;Thuzad (0/1)
                    </div>
                  </div>
                  {qt.customItemButtons !== false && (
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 2,
                        background: "linear-gradient(135deg,#2563eb,#1e1b4b)",
                        border: "1px solid #93c5fd",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                      title="Quest Item Button"
                    >
                      <Sparkles size={12} color="#e0f2fe" />
                    </div>
                  )}
                </div>

                {/* Completed Quest */}
                <div style={{ display: "flex", flexDirection: "column", gap: qt.customObjSpacing ?? 2 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: qt.titleFontSize ?? 12, fontWeight: 700, color: doneCol, textShadow: WOW_OUTLINE }}>
                    {renderQuestIcon(100)}
                    <span>Assalto alla Cittadella</span>
                  </div>
                  {!qt.customCollapseCompleted && (
                    <div style={{ paddingLeft: 14, fontSize: qt.objectiveFontSize ?? 10, color: doneCol, opacity: doneObjAlpha, textShadow: WOW_OUTLINE }}>
                      • Lord Marrowgar sconfitto (1/1)
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* 4. ENEMY NAMEPLATES (Upper-Center 3D Combat Area) */}
        <div
          {...wrapProps("nameplates", "Nameplates", {
            top: 122,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "flex-start",
            gap: 54,
            zIndex: 22,
          })}
        >
          {renderBadge("nameplates", "Nameplates")}
          <EnemyNameplateView
            profile={npProfile}
            profileGlobals={profileGlobals}
            sim={npSim}
            isTarget={true}
            unitName="Kel'Thuzad"
            level="??"
            hpPct={npSim.hpPct}
            showCast={true}
            compact={compact}
          />
          <div style={{ marginTop: 18 }}>
            <EnemyNameplateView
              profile={npProfile}
              profileGlobals={profileGlobals}
              sim={npSim}
              isTarget={false}
              isFocus={true}
              mobOverride="caster"
              unitName="Cultist Fanatic"
              level="80"
              hpPct={88}
              showCast={false}
              compact={compact}
            />
          </div>
        </div>

        {/* 5. PARTY / RAID FRAMES (Left-Center) */}
        <div
          {...wrapProps("raidframes", "Raid & Party Frames", {
            top: 170,
            left: 20,
            display: "flex",
            flexDirection: rf.partyHorizontal ? "row" : "column",
            gap: 4,
            zIndex: 18,
          }, "top left")}
        >
          {renderBadge("raidframes", "Raid & Party Frames")}
          {PARTY_SAMPLE.filter((m) => !(rf.partyHideSelf && m.name === "Rog Ness")).map((m) => {
            const c = WOW_CLASSES[m.cls]?.color ?? "#fff";
            const fw = Math.max(76, Math.min(148, rf.frameWidth ?? 116));
            const fh = Math.max(26, Math.min(58, rf.partyFrameHeight ?? 40));
            return (
              <div
                key={m.name}
                style={{
                  width: fw,
                  height: fh,
                  background: "#12141a",
                  border: `${Math.max(1, rf.borderSize ?? 1)}px solid rgba(0,0,0,${rf.borderAlpha ?? 1})`,
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.6)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: rf.powerHeight ?? 5,
                    width: `${m.hp}%`,
                    background: rf.healthClassColored ? c : rgbToCss(rf.customFillColor),
                    opacity: rf.healthBarOpacity ?? 1,
                  }}
                >
                  {rfTex && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url(${rfTex})`,
                        backgroundSize: "100% 100%",
                        mixBlendMode: "multiply",
                        opacity: 0.85,
                      }}
                    />
                  )}
                </div>
                {(rf.powerHeight ?? 5) > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: rf.powerHeight ?? 5,
                      background: "#111827",
                    }}
                  >
                    <div
                      style={{
                        width: `${m.pp}%`,
                        height: "100%",
                        background: WOW_CLASSES[m.cls]?.powerColor ?? "#3b82f6",
                      }}
                    />
                  </div>
                )}
                <span
                  style={{
                    position: "absolute",
                    top: 3,
                    left: 5,
                    fontSize: rf.nameFontSize ?? 11,
                    fontWeight: 700,
                    color: "#fff",
                    textShadow: WOW_OUTLINE,
                  }}
                >
                  {m.name}
                </span>
                <span
                  style={{
                    position: "absolute",
                    bottom: (rf.powerHeight ?? 5) + 2,
                    right: 4,
                    fontSize: 9.5,
                    fontWeight: 700,
                    color: "#f8fafc",
                    textShadow: WOW_OUTLINE,
                  }}
                >
                  {m.hp}%
                </span>
                <span
                  style={{
                    position: "absolute",
                    top: 3,
                    right: 4,
                    color: m.role === "TANK" ? "#60a5fa" : m.role === "HEAL" ? "#4ade80" : "#f87171",
                  }}
                >
                  {m.role === "TANK" ? <Shield size={10} /> : m.role === "HEAL" ? <Heart size={10} /> : <Swords size={10} />}
                </span>
              </div>
            );
          })}
        </div>

        {/* 6. UNIT FRAMES (Player Left-Center + Target Right-Center) */}
        <div
          {...wrapProps("unitframes", "Unit Frames", {
            top: 416,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: 270,
            zIndex: 25,
          })}
        >
          {renderBadge("unitframes", "Unit Frames")}
          <UnitFrameRenderer
            unitKey="player"
            profile={ufProfile}
            profileGlobals={profileGlobals}
            sim={{ ...ufSim, casting: false }}
            scale={0.86}
            compact={compact}
          />
          <UnitFrameRenderer
            unitKey="target"
            profile={ufProfile}
            profileGlobals={profileGlobals}
            sim={{ ...ufSim, casting: false }}
            scale={0.86}
            compact={compact}
          />
        </div>

        {/* 7. RESOURCE BARS (Center between Player & Target) */}
        {(rb.primary?.enabled || rb.secondary?.enabled) && (
          <div
            {...wrapProps("resources", "Resource Bars", {
              top: 414,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              zIndex: 24,
            })}
          >
            {renderBadge("resources", "Resource Bars")}
            {rb.secondary?.enabled && (
              <div style={{ display: "flex", gap: rb.secondary.pipSpacing ?? 3 }}>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    style={{
                      width: Math.max(20, Math.min(54, Math.round((rb.secondary.pipWidth ?? 44) * 0.85))),
                      height: Math.max(6, Math.min(18, rb.secondary.pipHeight ?? 10)),
                      background:
                        idx < 4
                          ? rb.secondary.classColored
                            ? clsInfo.color
                            : "#fbbf24"
                          : "rgba(20,22,28,0.85)",
                      border: `${rb.secondary.borderSize ?? 1}px solid #000`,
                      boxShadow: idx < 4 ? "0 0 5px rgba(251,191,36,0.45)" : undefined,
                    }}
                  />
                ))}
              </div>
            )}
            {rb.primary?.enabled && (
              <div
                style={{
                  width: Math.max(140, Math.min(260, Math.round((rb.primary.width ?? 230) * 0.92))),
                  height: Math.max(8, Math.min(24, rb.primary.height ?? 15)),
                  background: `rgba(${Math.round((rb.primary.bgR ?? 0.08) * 255)}, ${Math.round((rb.primary.bgG ?? 0.08) * 255)}, ${Math.round((rb.primary.bgB ?? 0.1) * 255)}, ${rb.primary.bgA ?? 0.85})`,
                  border: `${rb.primary.borderSize ?? 1}px solid #000`,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${ufSim.powerPercent}%`,
                    height: "100%",
                    background: rb.primary.classColored
                      ? clsInfo.color
                      : rb.primary.customColored
                        ? `rgb(${Math.round(rb.primary.fillR * 255)},${Math.round(rb.primary.fillG * 255)},${Math.round(rb.primary.fillB * 255)})`
                        : clsInfo.powerColor,
                    position: "relative",
                  }}
                >
                  {rbTex && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url(${rbTex})`,
                        backgroundSize: "100% 100%",
                        mixBlendMode: "multiply",
                      }}
                    />
                  )}
                </div>
                {rb.primary.textFormat !== "none" && (
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: rb.primary.textSize ?? 10.5,
                      fontWeight: 800,
                      color: "#fff",
                      textShadow: WOW_OUTLINE,
                    }}
                  >
                    {rb.primary.textFormat === "value" ? "86,400" : `${ufSim.powerPercent}%`}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. COOLDOWN MANAGER (Below Resource Bar) */}
        {cdm.cdmBars?.enabled && cdmEss?.enabled && (
          <div
            {...wrapProps("cdm", "Cooldown Manager", {
              top: 454,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              zIndex: 23,
            })}
          >
            {renderBadge("cdm", "Cooldown Manager")}
            <div style={{ display: "flex", gap: Math.max(2, Math.round(cdmEss.spacing ?? 4)) }}>
              {[
                { cd: "6", bg: "#b45309", col: "#fde047" },
                { cd: "", bg: "#1d4ed8", col: "#93c5fd" },
                { cd: "18", bg: "#7e22ce", col: "#e9d5ff" },
                { cd: "", bg: "#b91c1c", col: "#fca5a5" },
                { cd: "3", bg: "#047857", col: "#6ee7b7" },
                { cd: "", bg: "#0e7490", col: "#67e8f9" },
              ].map((ic, idx) => {
                const sz = Math.max(22, Math.min(44, Math.round((cdmEss.iconSize ?? 36) * 0.88)));
                const h = cdmEss.iconShape === "cropped" ? Math.round(sz * 0.78) : sz;
                return (
                  <div
                    key={idx}
                    style={{
                      width: sz,
                      height: h,
                      borderRadius: cdmEss.iconShape === "circle" ? "50%" : 2,
                      background: `radial-gradient(circle, ${ic.col}55, ${ic.bg})`,
                      border: `${Math.max(1, cdmEss.borderSize ?? 1)}px solid ${cdmEss.borderClassColor ? clsInfo.color : "#000"}`,
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 2px 5px rgba(0,0,0,0.7)",
                    }}
                  >
                    <Crosshair size={Math.round(sz * 0.42)} color={ic.col} />
                    {ic.cd && cdmEss.showCooldownText && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: "rgba(0,0,0,0.45)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 800,
                          color: "#fff",
                          textShadow: WOW_OUTLINE,
                        }}
                      >
                        {ic.cd}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {cdmUtil?.enabled && (
              <div style={{ display: "flex", gap: Math.max(2, Math.round(cdmUtil.spacing ?? 3)) }}>
                {[0, 1, 2, 3].map((idx) => {
                  const sz = Math.max(18, Math.min(34, Math.round((cdmUtil.iconSize ?? 28) * 0.85)));
                  return (
                    <div
                      key={idx}
                      style={{
                        width: sz,
                        height: cdmUtil.iconShape === "cropped" ? Math.round(sz * 0.78) : sz,
                        background: "linear-gradient(135deg,#334155,#0f172a)",
                        border: "1px solid #000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Shield size={12} color="#94a3b8" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 9. ACTION BARS (Bottom-Center) */}
        <div
          {...wrapProps("actionbars", "Action Bars", {
            bottom: infoBar?.enabled ? 36 : 12,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            zIndex: 22,
          }, "bottom center")}
        >
          {renderBadge("actionbars", "Action Bars")}
          {renderActionRow(bar2, 6)}
          {renderActionRow(mainBar, 0)}
        </div>

        {/* 10. CHAT FRAME (Bottom-Left) */}
        {ch.enabled !== false && (
          <div
            {...wrapProps("chat", "Chat", {
              bottom: infoBar?.enabled ? 36 : 14,
              left: 16,
              width: Math.max(260, Math.min(410, Math.round((ch.width ?? 365) * 0.92))),
              height: Math.max(115, Math.min(185, Math.round((ch.height ?? 160) * 0.9))),
              background: `rgba(${Math.round((ch.bgR ?? 0.06) * 255)}, ${Math.round((ch.bgG ?? 0.07) * 255)}, ${Math.round((ch.bgB ?? 0.09) * 255)}, ${ch.bgAlpha ?? 0.52})`,
              border: ch.hideBorders
                ? "none"
                : `${Math.max(1, ch.panelBorderThickness ?? 1)}px solid ${rgbToCss(ch.panelBorderColor ?? { r: 0.14, g: 0.16, b: 0.2 })}`,
              display: "flex",
              flexDirection: "column",
              padding: "5px 8px",
              gap: 4,
              zIndex: 20,
            }, "bottom left")}
          >
            {renderBadge("chat", "Chat")}
            {/* Chat Tabs */}
            <div style={{ display: "flex", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 3 }}>
              {["General", "Combat", "Guild", "Whisper"].map((t, i) => (
                <span
                  key={t}
                  style={{
                    fontSize: ch.tabFontSize ?? 10,
                    fontWeight: 700,
                    color: i === 0 ? "#fff" : "rgba(255,255,255,0.5)",
                    borderBottom:
                      i === 0 && ch.activeUnderline
                        ? `2px solid ${rgbToCss(ch.activeUnderlineColor ?? { r: 0.86, g: 0.65, b: 0.5 })}`
                        : undefined,
                    paddingBottom: 1,
                    textShadow: WOW_OUTLINE,
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            {/* Messages */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                gap: 2,
                fontSize: Math.max(9.5, Math.min(14, ch.fontSize ?? 11.5)),
                lineHeight: 1.25,
                textShadow: WOW_OUTLINE,
              }}
            >
              <div>
                {ch.timestampAll && <span style={{ color: "#94a3b8" }}>[21:40] </span>}
                <span style={{ color: "#4ade80" }}>{ch.abbreviateChannels ? "[G]" : "[Guild]"}</span>{" "}
                <span style={{ color: ch.classColorNames ? "#F48CBA" : "#fff", fontWeight: 700 }}>Rog Ness</span>
                <span style={{ color: "#e2e8f0" }}>: Pronti per il pull su Kel&apos;Thuzad!</span>
              </div>
              <div>
                {ch.timestampAll && <span style={{ color: "#94a3b8" }}>[21:41] </span>}
                <span style={{ color: "#60a5fa" }}>{ch.abbreviateChannels ? "[P]" : "[Party]"}</span>{" "}
                <span style={{ color: ch.classColorNames ? "#3FC7EB" : "#fff", fontWeight: 700 }}>Thalorien</span>
                <span style={{ color: "#e2e8f0" }}>: Lust al 30%, tengo il kick sul caster.</span>
              </div>
              <div>
                {ch.timestampAll && <span style={{ color: "#94a3b8" }}>[21:42] </span>}
                <span style={{ color: "#f472b6" }}>[W From]</span>{" "}
                <span style={{ color: ch.classColorNames ? "#FFFFFF" : "#fff", fontWeight: 700 }}>Vaelora</span>
                <span style={{ color: "#fbcfe8" }}>: Power Infusion pronta su di te!</span>
              </div>
            </div>
          </div>
        )}

        {/* 11. DAMAGE METERS (Bottom-Right) */}
        <div
          {...wrapProps("damagemeters", "Damage Meters", {
            bottom: infoBar?.enabled ? 36 : 14,
            right: 16,
            width: 248,
            background: `rgba(${Math.round((dm.bgR ?? 0.06) * 255)}, ${Math.round((dm.bgG ?? 0.07) * 255)}, ${Math.round((dm.bgB ?? 0.09) * 255)}, ${dm.bgAlpha ?? 0.55})`,
            border: `${Math.max(1, dm.windowBorderSize ?? 1)}px solid rgba(0,0,0,0.85)`,
            overflow: "hidden",
            zIndex: 20,
          }, "bottom right")}
        >
          {renderBadge("damagemeters", "Damage Meters")}
          <div
            style={{
              height: Math.max(18, dm.hdrHeight ?? 22),
              background: `rgba(12, 14, 20, ${dm.hdrBgAlpha ?? 0.78})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 7px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              fontSize: dm.hdrFontSize ?? 11,
              fontWeight: 700,
              color: "#fff",
              textShadow: WOW_OUTLINE,
            }}
          >
            <span>Damage Done</span>
            <span style={{ color: "var(--eui-accent)", fontSize: 10 }}>02:14</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: dm.barSpacing ?? 2, padding: 3 }}>
            {METER_SAMPLE.map((row, idx) => {
              const barCol = dm.showClassColor ? (WOW_CLASSES[row.cls]?.color ?? "#60a5fa") : "var(--eui-accent)";
              return (
                <div
                  key={row.name}
                  style={{
                    height: Math.max(14, Math.min(28, dm.barHeight ?? 20)),
                    background: "rgba(0,0,0,0.4)",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 6px",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      bottom: 0,
                      width: `${row.pct}%`,
                      background: barCol,
                      opacity: dm.barFillAlpha ?? 0.9,
                    }}
                  >
                    {dmTex && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          backgroundImage: `url(${dmTex})`,
                          backgroundSize: "100% 100%",
                          mixBlendMode: "multiply",
                        }}
                      />
                    )}
                  </div>
                  <span
                    style={{
                      position: "relative",
                      zIndex: 1,
                      fontSize: dm.leftFontSize ?? 11,
                      fontWeight: 700,
                      color: "#fff",
                      textShadow: WOW_OUTLINE,
                    }}
                  >
                    {idx + 1}. {row.name}
                  </span>
                  <span
                    style={{
                      position: "relative",
                      zIndex: 1,
                      fontSize: dm.rightFontSize ?? 11,
                      fontWeight: 700,
                      color: "#fff",
                      textShadow: WOW_OUTLINE,
                    }}
                  >
                    {row.dps}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 12. DATA INFO BAR (Bottom Edge) */}
        {infoBar?.enabled && (
          <div
            {...wrapProps("databars", "Data Bars & Info Bar", {
              bottom: 0,
              left: 0,
              right: 0,
              height: Math.max(18, Math.min(34, infoBar.thickness ?? 24)),
              background: `rgba(10, 12, 16, ${infoBar.theme?.euiAlpha ?? 0.7})`,
              borderTop: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 18px",
              fontSize: Math.round(11 * ((infoBar.fontScale ?? 92) / 100)),
              fontWeight: 700,
              color: "#e2e8f0",
              textShadow: WOW_OUTLINE,
              zIndex: 19,
            })}
          >
            {renderBadge("databars", "Data Bars & Info Bar")}
            <span>118 FPS • 22 ms</span>
            <span style={{ color: "var(--eui-accent)" }}>Rog Ness • {clsInfo.name}</span>
            <span>Durability 96% • 142,850g • XP 74%</span>
          </div>
        )}
      </div>
    </div>
  );
};

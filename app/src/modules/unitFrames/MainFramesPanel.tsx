import React, { useState } from "react";
import { Copy } from "lucide-react";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSegmented,
  EuiSlider,
  EuiTextInput,
  EuiToggle,
  RowsGroup,
  SectionHeader,
} from "../../components/eui/Widgets.tsx";
import {
  ABSORB_BAR_POS_OPTIONS,
  ABSORB_GLOW_TEX_OPTIONS,
  ABSORB_STYLE_OPTIONS,
  AURA_ANCHOR_OPTIONS,
  AURA_GROWTH_OPTIONS,
  BAR_TEXTURES,
  BAR_VISIBILITY_OPTIONS,
  BORDER_STYLES,
  BTB_POSITION_OPTIONS,
  BTB_TEXT_CONTENT_OPTIONS,
  CASTBAR_TEXTURES,
  CLASS_ICON_STYLE_OPTIONS,
  CLASS_POWER_POS_OPTIONS,
  CLASS_POWER_STYLE_OPTIONS,
  CLASS_THEME_SUB_OPTIONS,
  COMBAT_INDICATOR_POS_OPTIONS,
  COMBAT_INDICATOR_STYLE_OPTIONS,
  CORNER_POS_OPTIONS,
  DETACHED_PORTRAIT_SHAPES,
  DISPEL_OVERLAY_OPTIONS,
  FACTION_MODE_OPTIONS,
  FONT_OPTIONS,
  FONT_OUTLINE_OPTIONS,
  FOREVER_COMBO_LOC_OPTIONS,
  FRAME_SOURCE_OPTIONS,
  HEALTH_TEXT_CONTENT_OPTIONS,
  PORTRAIT_ART_OPTIONS,
  PORTRAIT_NONPLAYER_OPTIONS,
  PORTRAIT_STYLE_OPTIONS,
  POWER_POSITION_OPTIONS,
  POWER_TEXT_FORMAT_OPTIONS,
  POWER_TEXT_POS_OPTIONS,
  THREAT_PCT_POS_OPTIONS,
} from "./catalog.ts";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { UnitPreviewStage, type PreviewComponentSelection } from "./UnitFramePreview.tsx";
import type { MainUnitKey, PreviewSimulationState, UnitFramesProfile } from "./types.ts";

interface Props {
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  onUpdateFonts?: (patch: { global?: string; outlineMode?: string }) => void;
  sim: PreviewSimulationState;
  onSimChange: (patch: Partial<PreviewSimulationState>) => void;
  onUpdateRoot: (patch: Record<string, any>) => void;
  onUpdateUnit: (unit: MainUnitKey, patch: Record<string, any>) => void;
  onCopyUnitToOthers: (src: MainUnitKey, targets: MainUnitKey[]) => void;
}

const SECTIONS = [
  { id: "sec-display", label: "Display" },
  { id: "sec-health", label: "Health Bar" },
  { id: "sec-text", label: "Text Slots" },
  { id: "sec-power", label: "Power Bar" },
  { id: "sec-classres", label: "Class Resource" },
  { id: "sec-absorbs", label: "Absorbs" },
  { id: "sec-castbar", label: "Cast Bar" },
  { id: "sec-auras", label: "Buffs & Debuffs" },
  { id: "sec-portrait", label: "Portrait" },
  { id: "sec-textbar", label: "Text Bar" },
  { id: "sec-extras", label: "Extras" },
];

export const MainFramesPanel: React.FC<Props> = ({
  profile,
  profileGlobals,
  onUpdateFonts,
  sim,
  onSimChange,
  onUpdateRoot,
  onUpdateUnit,
  onCopyUnitToOthers,
}) => {
  const [unit, setUnit] = useState<MainUnitKey>("player");
  const [copiedBanner, setCopiedBanner] = useState(false);

  const s = profile[unit] ?? {};
  const set = (key: string, val: any) => onUpdateUnit(unit, { [key]: val });

  const isPlayer = unit === "player";
  const isTarget = unit === "target";
  const isFocus = unit === "focus";

  const frameSource =
    profile.frameSource?.[unit] ?? (profile.enabledFrames?.[unit] === false ? "hidden" : "eui");

  const setFrameSource = (val: string) => {
    onUpdateRoot({
      frameSource: { ...(profile.frameSource ?? {}), [unit]: val },
      enabledFrames: { ...(profile.enabledFrames ?? {}), [unit]: val !== "hidden" },
    });
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("eui-section-flash");
    void el.offsetWidth;
    el.classList.add("eui-section-flash");
  };

  const handleSelectComponent = (sel: PreviewComponentSelection) => {
    // In Player + Target duo mode, auto-switch unit tab to whichever frame was clicked!
    if (sel.unitKey === "player" || sel.unitKey === "target" || sel.unitKey === "focus") {
      if (sel.unitKey !== unit) setUnit(sel.unitKey);
    }
    const idMap: Record<PreviewComponentSelection["section"], string> = {
      health: "sec-health",
      power: "sec-power",
      portrait: "sec-portrait",
      "text-left": "sec-text-left",
      "text-right": "sec-text-right",
      "text-center": "sec-text-center",
      "text-extra": "sec-text-center",
      castbar: "sec-castbar",
      classres: "sec-classres",
      textbar: "sec-textbar",
      auras: "sec-auras",
      extras: "sec-extras",
      absorbs: "sec-absorbs",
    };
    const targetId = idMap[sel.section] ?? "sec-display";
    // Allow unit tab state update to commit before scrolling
    requestAnimationFrame(() => scrollTo(targetId));
  };

  const handleCopyAll = () => {
    const others = (["player", "target", "focus"] as MainUnitKey[]).filter((u) => u !== unit);
    onCopyUnitToOthers(unit, others);
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 1800);
  };

  const pStyle = s.portraitStyle ?? profile.portraitStyle ?? "attached";
  const powerPos = s.powerPosition ?? "below";
  const powerDetached = powerPos === "detached_top" || powerPos === "detached_bottom";

  return (
    <div className="eui-panel-split">
      {/* PINNED TOP DOCK — always visible while scrolling options below! */}
      <div className="eui-pinned-dock">
        <div className="eui-pinned-dock-inner">
          <div className="eui-unit-bar" style={{ marginBottom: 8 }}>
            <EuiSegmented
              value={unit}
              onChange={(v) => setUnit(v as MainUnitKey)}
              options={[
                { value: "player", label: "Player" },
                { value: "target", label: "Target" },
                { value: "focus", label: "Focus" },
              ]}
            />

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button type="button" className="eui-btn sm" onClick={handleCopyAll}>
                <Copy size={12} />
                {copiedBanner
                  ? "Copiato su Target & Focus!"
                  : `Applica stile ${unit.toUpperCase()} agli altri Main`}
              </button>
            </div>
          </div>

          <UnitPreviewStage
            unitKey={unit}
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            onSimChange={onSimChange}
            allowDuo
            onSelectComponent={handleSelectComponent}
            title={`Live Preview — ${unit === "player" ? "Player Frame" : unit === "target" ? "Target Frame" : "Focus Frame"}`}
          />

          <div className="eui-section-pills" style={{ marginBottom: 0 }}>
            {SECTIONS.filter((sec) => isPlayer || sec.id !== "sec-classres").map((sec) => (
              <button
                key={sec.id}
                type="button"
                className="eui-section-pill"
                onClick={() => scrollTo(sec.id)}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SCROLLABLE OPTIONS LIST */}
      <div className="eui-scroll-content">
        <div className="eui-content-inner">

      {/* ===================== DISPLAY ===================== */}
      <SectionHeader id="sec-display" title="DISPLAY" subtitle={`${unit.toUpperCase()} Frame`} />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Frame Source"
              hint="EllesmereUI, Blizzard o nascosto"
              value={frameSource}
              options={FRAME_SOURCE_OPTIONS}
              onChange={setFrameSource}
            />
          }
          right={
            <EuiDropdown
              label="Visibility"
              value={s.barVisibility ?? "always"}
              options={BAR_VISIBILITY_OPTIONS}
              onChange={(v) => set("barVisibility", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Frame Width"
              value={s.frameWidth ?? 181}
              min={80}
              max={420}
              onChange={(v) => set("frameWidth", v)}
            />
          }
          right={
            <EuiSlider
              label="Health Height"
              value={s.healthHeight ?? 46}
              min={14}
              max={120}
              onChange={(v) => set("healthHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Border Style"
              value={s.borderTexture ?? "solid"}
              options={BORDER_STYLES}
              onChange={(v) => set("borderTexture", v)}
            />
          }
          right={
            <EuiSlider
              label="Border Size"
              value={s.borderSize ?? 1}
              min={0}
              max={6}
              onChange={(v) => set("borderSize", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Border Color"
              value={s.borderColor ?? { r: 0, g: 0, b: 0 }}
              disabled={!!s.borderClassColored}
              onChange={(c) => set("borderColor", c)}
            />
          }
          right={
            <EuiToggle
              label="Class Colored Border"
              value={!!s.borderClassColored}
              onChange={(v) => set("borderClassColored", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Border Gradient"
              value={!!s.borderGradientEnabled}
              onChange={(v) => set("borderGradientEnabled", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Border Gradient End Color"
              value={s.borderGradientColor ?? { r: 0.2, g: 0.2, b: 0.8 }}
              disabled={!s.borderGradientEnabled}
              onChange={(c) => set("borderGradientColor", c)}
            />
          }
        />
        {(isTarget || isFocus) && (
          <DualRow
            left={
              <EuiToggle
                label="Elite Border Color"
                value={!!s.borderEliteColored}
                onChange={(v) => set("borderEliteColored", v)}
              />
            }
            right={
              <EuiColorPicker
                label="Elite Color"
                value={s.borderEliteColor ?? { r: 0.95, g: 0.78, b: 0.22 }}
                disabled={!s.borderEliteColored}
                onChange={(c) => set("borderEliteColor", c)}
              />
            }
          />
        )}
        <DualRow
          left={
            <EuiToggle
              label="Fade Out of Combat"
              value={!!s.oocFadeEnabled}
              onChange={(v) => set("oocFadeEnabled", v)}
            />
          }
          right={
            <EuiSlider
              label="Out of Combat Alpha"
              value={s.oocAlpha ?? 0.5}
              min={0.05}
              max={1}
              step={0.05}
              disabled={!s.oocFadeEnabled}
              onChange={(v) => set("oocAlpha", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Global Dark Theme"
              hint="Applica barre scure a tutti gli Unit Frames"
              value={!!profile.darkTheme}
              onChange={(v) => onUpdateRoot({ darkTheme: v })}
            />
          }
          right={
            <EuiToggle
              label="Hide When Mounted"
              value={!!s.visHideMounted}
              onChange={(v) => set("visHideMounted", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== HEALTH BAR ===================== */}
      <SectionHeader id="sec-health" title="HEALTH BAR" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Health Bar Texture (Global)"
              value={profile.healthBarTexture ?? "none"}
              options={BAR_TEXTURES}
              onChange={(v) => {
                onUpdateRoot({ healthBarTexture: v });
                if (s.healthBarTexture) set("healthBarTexture", v);
              }}
            />
          }
          right={
            <EuiSlider
              label="Health Bar Opacity (%)"
              value={s.healthBarOpacity ?? 90}
              min={10}
              max={100}
              onChange={(v) => set("healthBarOpacity", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Class / Reaction Colored Health"
              value={s.healthClassColored !== false}
              onChange={(v) => set("healthClassColored", v)}
            />
          }
          right={
            <EuiToggle
              label="Class Colored Background"
              value={!!s.bgClassColored}
              onChange={(v) => set("bgClassColored", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Background Color"
              value={s.customBgColor ?? { r: 0.067, g: 0.067, b: 0.067 }}
              disabled={!!s.bgClassColored}
              onChange={(c) => set("customBgColor", c)}
            />
          }
          right={
            <EuiToggle
              label="Smooth Health Bars"
              value={!!s.smoothBars}
              onChange={(v) => set("smoothBars", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Health Bar Gradient"
              value={!!s.gradientEnabled}
              onChange={(v) => set("gradientEnabled", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Gradient Color"
              value={s.gradientColor ?? { r: 0.15, g: 0.15, b: 0.15 }}
              disabled={!s.gradientEnabled}
              onChange={(c) => set("gradientColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Reverse Fill"
              value={!!s.healthReverseFill}
              onChange={(v) => set("healthReverseFill", v)}
            />
          }
          right={
            <EuiToggle
              label="Vertical Fill"
              value={!!s.healthVerticalFill}
              onChange={(v) => set("healthVerticalFill", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Decimal on Health Text (Global)"
              value={!!profile.showDecimalOnText}
              onChange={(v) => onUpdateRoot({ showDecimalOnText: v })}
            />
          }
          right={
            <EuiToggle
              label="Decimal Only on % Health"
              disabled={!profile.showDecimalOnText}
              value={!!profile.showDecimalPercentOnly}
              onChange={(v) => onUpdateRoot({ showDecimalPercentOnly: v })}
            />
          }
        />
      </RowsGroup>

      {/* ===================== CORE TEXT POSITIONS ===================== */}
      <SectionHeader id="sec-text" title="CORE TEXT POSITIONS & FONT" subtitle="EllesmereUI + JiberishMedia Fonts" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Global Font (EUI + Jiberish)"
              hint="Salvato in profile.fonts.global"
              value={profileGlobals?.fonts?.global ?? "Expressway"}
              options={FONT_OPTIONS}
              onChange={(v) => onUpdateFonts?.({ global: v })}
            />
          }
          right={
            <EuiDropdown
              label="Font Outline Mode"
              value={profileGlobals?.fonts?.outlineMode ?? "outline"}
              options={FONT_OUTLINE_OPTIONS}
              onChange={(v) => onUpdateFonts?.({ outlineMode: v })}
            />
          }
        />
        {/* Left Text */}
        <div id="sec-text-left" style={{ scrollMarginTop: 14 }}>
        <DualRow
          left={
            <EuiDropdown
              label="Left Text Content"
              value={s.leftTextContent ?? "name"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("leftTextContent", v)}
            />
          }
          right={
            <EuiSlider
              label="Left Text Size"
              value={s.leftTextSize ?? 12}
              min={6}
              max={28}
              onChange={(v) => set("leftTextSize", v)}
            />
          }
        />
        </div>
        {s.leftTextContent === "custom" && (
          <DualRow
            left={
              <EuiTextInput
                label="Left Custom Tag Format"
                placeholder="[level] [name]"
                value={s.leftTextCustomFormat ?? ""}
                onChange={(v) => set("leftTextCustomFormat", v)}
              />
            }
            right={<div />}
          />
        )}
        <DualRow
          left={
            <EuiSlider
              label="Left Text X Offset"
              value={s.leftTextX ?? 0}
              min={-60}
              max={60}
              onChange={(v) => set("leftTextX", v)}
            />
          }
          right={
            <EuiSlider
              label="Left Text Y Offset"
              value={s.leftTextY ?? 0}
              min={-40}
              max={40}
              onChange={(v) => set("leftTextY", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Left Text Class Colored"
              value={!!s.leftTextClassColor}
              onChange={(v) => set("leftTextClassColor", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Left Text Color"
              disabled={!!s.leftTextClassColor}
              value={{ r: s.leftTextColorR ?? 1, g: s.leftTextColorG ?? 1, b: s.leftTextColorB ?? 1 }}
              onChange={(c) => onUpdateUnit(unit, { leftTextColorR: c.r, leftTextColorG: c.g, leftTextColorB: c.b })}
            />
          }
        />

        {/* Right Text */}
        <div id="sec-text-right" style={{ scrollMarginTop: 14 }}>
        <DualRow
          left={
            <EuiDropdown
              label="Right Text Content"
              value={s.rightTextContent ?? "perhp"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("rightTextContent", v)}
            />
          }
          right={
            <EuiSlider
              label="Right Text Size"
              value={s.rightTextSize ?? 12}
              min={6}
              max={28}
              onChange={(v) => set("rightTextSize", v)}
            />
          }
        />
        </div>
        {s.rightTextContent === "custom" && (
          <DualRow
            left={
              <EuiTextInput
                label="Right Custom Tag Format"
                placeholder="[hp] | [perhp]"
                value={s.rightTextCustomFormat ?? ""}
                onChange={(v) => set("rightTextCustomFormat", v)}
              />
            }
            right={<div />}
          />
        )}
        <DualRow
          left={
            <EuiSlider
              label="Right Text X Offset"
              value={s.rightTextX ?? 0}
              min={-60}
              max={60}
              onChange={(v) => set("rightTextX", v)}
            />
          }
          right={
            <EuiSlider
              label="Right Text Y Offset"
              value={s.rightTextY ?? 0}
              min={-40}
              max={40}
              onChange={(v) => set("rightTextY", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Right Text Class Colored"
              value={!!s.rightTextClassColor}
              onChange={(v) => set("rightTextClassColor", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Right Text Color"
              disabled={!!s.rightTextClassColor}
              value={{ r: s.rightTextColorR ?? 1, g: s.rightTextColorG ?? 1, b: s.rightTextColorB ?? 1 }}
              onChange={(c) => onUpdateUnit(unit, { rightTextColorR: c.r, rightTextColorG: c.g, rightTextColorB: c.b })}
            />
          }
        />

        {/* Center Text */}
        <div id="sec-text-center" style={{ scrollMarginTop: 14 }}>
        <DualRow
          left={
            <EuiDropdown
              label="Center Text Content"
              value={s.centerTextContent ?? "none"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("centerTextContent", v)}
            />
          }
          right={
            <EuiSlider
              label="Center Text Size"
              value={s.centerTextSize ?? 12}
              min={6}
              max={28}
              onChange={(v) => set("centerTextSize", v)}
            />
          }
        />
        </div>
        <DualRow
          left={
            <EuiDropdown
              label="Extra Text Content"
              value={s.extraTextContent ?? "none"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("extraTextContent", v)}
            />
          }
          right={
            <EuiSlider
              label="Extra Text Size"
              value={s.extraTextSize ?? 12}
              min={6}
              max={28}
              onChange={(v) => set("extraTextSize", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== POWER BAR ===================== */}
      <SectionHeader id="sec-power" title="POWER BAR" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Power Bar Position"
              value={powerPos}
              options={POWER_POSITION_OPTIONS}
              onChange={(v) => set("powerPosition", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Height"
              disabled={powerPos === "none"}
              value={s.powerHeight ?? 6}
              min={2}
              max={36}
              onChange={(v) => set("powerHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Detached Width (0 = Match Frame)"
              disabled={!powerDetached}
              value={s.powerWidth ?? 0}
              min={0}
              max={420}
              onChange={(v) => set("powerWidth", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Bar Opacity (%)"
              disabled={powerPos === "none"}
              value={s.powerBarOpacity ?? 100}
              min={10}
              max={100}
              onChange={(v) => set("powerBarOpacity", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Detached X Offset"
              disabled={!powerDetached}
              value={s.powerX ?? 0}
              min={-150}
              max={150}
              onChange={(v) => set("powerX", v)}
            />
          }
          right={
            <EuiSlider
              label="Detached Y Offset"
              disabled={!powerDetached}
              value={s.powerY ?? -4}
              min={-100}
              max={100}
              onChange={(v) => set("powerY", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Power Text Position"
              disabled={powerPos === "none"}
              value={s.powerPercentText ?? "none"}
              options={POWER_TEXT_POS_OPTIONS}
              onChange={(v) => set("powerPercentText", v)}
            />
          }
          right={
            <EuiDropdown
              label="Power Text Format"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none"}
              value={s.powerTextFormat ?? "perpp"}
              options={POWER_TEXT_FORMAT_OPTIONS}
              onChange={(v) => set("powerTextFormat", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Power Text Size"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none"}
              value={s.powerPercentSize ?? 9}
              min={6}
              max={24}
              onChange={(v) => set("powerPercentSize", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Power Text Color"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none" || !!s.powerPercentTextPowerColor}
              value={s.powerTextColor ?? { r: 1, g: 1, b: 1 }}
              onChange={(c) => set("powerTextColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Power Text X Offset"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none"}
              value={s.powerPercentX ?? 0}
              min={-120}
              max={120}
              onChange={(v) => set("powerPercentX", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Text Y Offset"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none"}
              value={s.powerPercentY ?? 0}
              min={-60}
              max={60}
              onChange={(v) => set("powerPercentY", v)}
            />
          }
        />
        {powerDetached && (
          <DualRow
            left={
              <EuiDropdown
                label="Power Border Style"
                value={s.powerBorderStyle ?? "solid"}
                options={BORDER_STYLES}
                onChange={(v) => set("powerBorderStyle", v)}
              />
            }
            right={
              <EuiSlider
                label="Power Border Size"
                value={s.powerBorderSize ?? 1}
                min={0}
                max={6}
                onChange={(v) => set("powerBorderSize", v)}
              />
            }
          />
        )}
        <DualRow
          left={
            <EuiToggle
              label="Power Colored Text"
              disabled={powerPos === "none" || (s.powerPercentText ?? "none") === "none"}
              value={!!s.powerPercentTextPowerColor}
              onChange={(v) => set("powerPercentTextPowerColor", v)}
            />
          }
          right={
            <EuiToggle
              label="Power Bar Gradient"
              disabled={powerPos === "none"}
              value={!!s.powerGradientEnabled}
              onChange={(v) => set("powerGradientEnabled", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Class Colored Power Bar"
              disabled={powerPos === "none"}
              value={!!s.powerClassColored}
              onChange={(v) => set("powerClassColored", v)}
            />
          }
          right={
            <EuiToggle
              label="Reverse Power Fill"
              disabled={powerPos === "none"}
              value={!!s.powerReverseFill}
              onChange={(v) => set("powerReverseFill", v)}
            />
          }
        />
        <DualRow
          left={
            isPlayer ? (
              <EuiToggle
                label="Mana Regen Spark (5SR / Ticks)"
                forever
                disabled={powerPos === "none"}
                value={!!s.manaRegenSpark}
                onChange={(v) => set("manaRegenSpark", v)}
              />
            ) : (
              <EuiToggle
                label="Hide Empty Power Bar"
                forever
                disabled={powerPos === "none"}
                value={!!s.hideEmptyPower}
                onChange={(v) => set("hideEmptyPower", v)}
              />
            )
          }
          right={
            <EuiToggle
              label="Smooth Power Bars"
              disabled={powerPos === "none"}
              value={!!s.smoothPowerBars}
              onChange={(v) => set("smoothPowerBars", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== CLASS RESOURCE (PLAYER) ===================== */}
      {isPlayer && (
        <>
          <SectionHeader id="sec-classres" title="CLASS RESOURCE" subtitle="Combo Points / Runes / Soul Shards" />
          <RowsGroup>
            <DualRow
              left={
                <EuiDropdown
                  label="Class Resource Style"
                  value={s.classPowerStyle ?? "modern"}
                  options={CLASS_POWER_STYLE_OPTIONS}
                  onChange={(v) => onUpdateUnit("player", { classPowerStyle: v, showClassPowerBar: v !== "none" })}
                />
              }
              right={
                <EuiDropdown
                  label="Position"
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.classPowerPosition ?? "above"}
                  options={CLASS_POWER_POS_OPTIONS}
                  onChange={(v) => set("classPowerPosition", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiDropdown
                  label="Combo Points Location"
                  forever
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.foreverComboLocation ?? "target"}
                  options={FOREVER_COMBO_LOC_OPTIONS}
                  onChange={(v) => set("foreverComboLocation", v)}
                />
              }
              right={
                <EuiToggle
                  label="Lock to Player Frame"
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.lockClassPowerToFrame !== false}
                  onChange={(v) => set("lockClassPowerToFrame", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiSlider
                  label="Pip Size"
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.classPowerSize ?? 16}
                  min={4}
                  max={36}
                  onChange={(v) => set("classPowerSize", v)}
                />
              }
              right={
                <EuiSlider
                  label="Pip Spacing"
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.classPowerSpacing ?? 2}
                  min={0}
                  max={14}
                  onChange={(v) => set("classPowerSpacing", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiToggle
                  label="Class Colored Pips"
                  disabled={(s.classPowerStyle ?? "none") === "none"}
                  value={s.classPowerClassColor !== false}
                  onChange={(v) => set("classPowerClassColor", v)}
                />
              }
              right={
                <EuiColorPicker
                  label="Custom Pip Color"
                  disabled={(s.classPowerStyle ?? "none") === "none" || s.classPowerClassColor !== false}
                  value={s.classPowerCustomColor ?? { r: 1, g: 0.82, b: 0 }}
                  onChange={(c) => set("classPowerCustomColor", c)}
                />
              }
            />
          </RowsGroup>
        </>
      )}

      {/* ===================== ABSORBS AND HEALS ===================== */}
      <SectionHeader id="sec-absorbs" title="ABSORBS AND HEALS" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Absorb Overlay Style"
              value={s.showPlayerAbsorb ?? "none"}
              options={ABSORB_STYLE_OPTIONS}
              onChange={(v) => set("showPlayerAbsorb", v)}
            />
          }
          right={
            <EuiSlider
              label="Clean Overlay Alpha (%)"
              disabled={s.showPlayerAbsorb !== "clean"}
              value={s.absorbCleanAlpha ?? 30}
              min={5}
              max={100}
              onChange={(v) => set("absorbCleanAlpha", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Absorb Strip Bar Position"
              value={s.absorbBarPosition ?? "none"}
              options={ABSORB_BAR_POS_OPTIONS}
              onChange={(v) => set("absorbBarPosition", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Absorb Strip Color"
              disabled={(s.absorbBarPosition ?? "none") === "none"}
              value={s.absorbBarColor ?? { r: 1, g: 1, b: 1 }}
              onChange={(c) => set("absorbBarColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Heal Absorb Strip Position"
              value={s.healAbsorbBarPosition ?? "none"}
              options={ABSORB_BAR_POS_OPTIONS}
              onChange={(v) => set("healAbsorbBarPosition", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Heal Absorb Strip Color"
              disabled={(s.healAbsorbBarPosition ?? "none") === "none"}
              value={s.healAbsorbBarColor ?? { r: 0.78, g: 0.11, b: 0.11 }}
              onChange={(c) => set("healAbsorbBarColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Overshield Glow Line"
              value={!!s.absorbGlowLine}
              onChange={(v) => set("absorbGlowLine", v)}
            />
          }
          right={
            <EuiDropdown
              label="Glow Line Texture"
              disabled={!s.absorbGlowLine}
              value={s.absorbGlowLineTexture ?? "blizzard"}
              options={ABSORB_GLOW_TEX_OPTIONS}
              onChange={(v) => set("absorbGlowLineTexture", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== CAST BAR ===================== */}
      <SectionHeader id="sec-castbar" title="CAST BAR" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Cast Bar"
              value={isPlayer ? !!s.showPlayerCastbar : !!s.showCastbar}
              onChange={(v) => set(isPlayer ? "showPlayerCastbar" : "showCastbar", v)}
            />
          }
          right={
            <EuiDropdown
              label="Cast Bar Texture (Global)"
              value={profile.castBarTexture ?? "inherit"}
              options={CASTBAR_TEXTURES}
              onChange={(v) => onUpdateRoot({ castBarTexture: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Castbar Width"
              value={isPlayer ? (s.playerCastbarWidth ?? 181) : (s.castbarWidth ?? 181)}
              min={80}
              max={450}
              onChange={(v) => set(isPlayer ? "playerCastbarWidth" : "castbarWidth", v)}
            />
          }
          right={
            <EuiSlider
              label="Castbar Height"
              value={isPlayer ? (s.playerCastbarHeight ?? 14) : (s.castbarHeight ?? 14)}
              min={8}
              max={48}
              onChange={(v) => set(isPlayer ? "playerCastbarHeight" : "castbarHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Castbar Fill Color"
              disabled={!!s.castbarClassColored}
              value={s.castbarFillColor ?? { r: 0.863, g: 0.82, b: 0.639 }}
              onChange={(c) => set("castbarFillColor", c)}
            />
          }
          right={
            <EuiToggle
              label="Class Colored Castbar"
              value={!!s.castbarClassColored}
              onChange={(v) => set("castbarClassColored", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Spell Icon"
              value={isPlayer ? s.showPlayerCastIcon !== false : s.showCastIcon !== false}
              onChange={(v) => set(isPlayer ? "showPlayerCastIcon" : "showCastIcon", v)}
            />
          }
          right={
            <EuiSlider
              label="Fill Opacity (%)"
              value={s.castFillOpacity ?? 100}
              min={10}
              max={100}
              onChange={(v) => set("castFillOpacity", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Spell Name Size"
              value={s.castSpellNameSize ?? 11}
              min={7}
              max={24}
              onChange={(v) => set("castSpellNameSize", v)}
            />
          }
          right={
            <EuiSlider
              label="Duration Text Size"
              value={s.castDurationSize ?? 10}
              min={7}
              max={24}
              onChange={(v) => set("castDurationSize", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Cast Duration"
              value={s.showCastDuration !== false}
              onChange={(v) => set("showCastDuration", v)}
            />
          }
          right={
            <EuiToggle
              label="Show Spell Target"
              value={!!s.showCastTarget}
              onChange={(v) => set("showCastTarget", v)}
            />
          }
        />
        {!isPlayer && (
          <>
            <DualRow
              left={
                <EuiToggle
                  label="Show Interrupt Kick Tick"
                  value={s.castbarKickTickEnabled !== false}
                  onChange={(v) => set("castbarKickTickEnabled", v)}
                />
              }
              right={
                <EuiColorPicker
                  label="Uninterruptible Color"
                  value={s.castbarUninterruptibleColor ?? { r: 0.5, g: 0.5, b: 0.5 }}
                  onChange={(c) => set("castbarUninterruptibleColor", c)}
                />
              }
            />
            <DualRow
              left={
                <EuiColorPicker
                  label="Interrupt Ready Color"
                  value={s.castbarInterruptReadyColor ?? { r: 0.92, g: 0.35, b: 0.2 }}
                  onChange={(c) => set("castbarInterruptReadyColor", c)}
                />
              }
              right={
                <EuiToggle
                  label="Important Spell Glow"
                  value={!!s.castbarImportantGlow}
                  onChange={(v) => set("castbarImportantGlow", v)}
                />
              }
            />
          </>
        )}
        <DualRow
          left={
            <EuiToggle
              label="Custom Castbar Border"
              value={!!s.castBorderCustom}
              onChange={(v) => set("castBorderCustom", v)}
            />
          }
          right={
            <EuiDropdown
              label="Castbar Border Style"
              disabled={!s.castBorderCustom}
              value={s.castBorderStyle ?? "solid"}
              options={BORDER_STYLES}
              onChange={(v) => set("castBorderStyle", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== BUFFS AND DEBUFFS ===================== */}
      <SectionHeader id="sec-auras" title="BUFFS AND DEBUFFS" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Buffs"
              value={!!s.showBuffs}
              onChange={(v) => set("showBuffs", v)}
            />
          }
          right={
            <EuiDropdown
              label="Buff Anchor"
              disabled={!s.showBuffs}
              value={s.buffAnchor ?? "topleft"}
              options={AURA_ANCHOR_OPTIONS}
              onChange={(v) => set("buffAnchor", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Buff Size"
              disabled={!s.showBuffs}
              value={s.buffSize ?? 22}
              min={12}
              max={48}
              onChange={(v) => set("buffSize", v)}
            />
          }
          right={
            <EuiSlider
              label="Max Buffs"
              disabled={!s.showBuffs}
              value={s.maxBuffs ?? 4}
              min={1}
              max={32}
              onChange={(v) => set("maxBuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Buff Growth Direction"
              disabled={!s.showBuffs}
              value={s.buffGrowth ?? "auto"}
              options={AURA_GROWTH_OPTIONS}
              onChange={(v) => set("buffGrowth", v)}
            />
          }
          right={
            <EuiToggle
              label="Buff Cooldown Text"
              disabled={!s.showBuffs}
              value={!!s.buffShowCooldownText}
              onChange={(v) => set("buffShowCooldownText", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Debuff Anchor"
              value={s.debuffAnchor ?? "none"}
              options={AURA_ANCHOR_OPTIONS}
              onChange={(v) => set("debuffAnchor", v)}
            />
          }
          right={
            <EuiSlider
              label="Debuff Size"
              disabled={(s.debuffAnchor ?? "none") === "none"}
              value={s.debuffSize ?? 22}
              min={12}
              max={48}
              onChange={(v) => set("debuffSize", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Max Debuffs"
              disabled={(s.debuffAnchor ?? "none") === "none"}
              value={s.maxDebuffs ?? 10}
              min={1}
              max={40}
              onChange={(v) => set("maxDebuffs", v)}
            />
          }
          right={
            <EuiToggle
              label="Only My Debuffs"
              disabled={(s.debuffAnchor ?? "none") === "none"}
              value={!!s.onlyPlayerDebuffs}
              onChange={(v) => set("onlyPlayerDebuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Debuff Cooldown Text"
              disabled={(s.debuffAnchor ?? "none") === "none"}
              value={!!s.debuffShowCooldownText}
              onChange={(v) => set("debuffShowCooldownText", v)}
            />
          }
          right={
            <EuiDropdown
              label="Aura Border Style"
              value={s.auraBorderTexture ?? "solid"}
              options={BORDER_STYLES}
              onChange={(v) => set("auraBorderTexture", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== PORTRAIT ===================== */}
      <SectionHeader id="sec-portrait" title="PORTRAIT" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Portrait Mode"
              value={pStyle}
              options={PORTRAIT_STYLE_OPTIONS}
              onChange={(v) => onUpdateUnit(unit, { portraitStyle: v, showPortrait: v !== "none" })}
            />
          }
          right={
            <EuiDropdown
              label="Portrait Art"
              disabled={pStyle === "none"}
              value={s.portraitMode ?? "2d"}
              options={PORTRAIT_ART_OPTIONS}
              onChange={(v) => {
                set("portraitMode", v);
                if (v !== "class" && sim.jiberishIconPack !== "none") {
                  onSimChange({ jiberishIconPack: "none" });
                }
              }}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Portrait Side"
              disabled={pStyle === "none"}
              value={s.portraitSide ?? (isPlayer ? "left" : "right")}
              options={[
                { value: "left", label: "Left" },
                { value: "right", label: "Right" },
              ]}
              onChange={(v) => set("portraitSide", v)}
            />
          }
          right={
            <EuiSlider
              label="Portrait Size (0 = Auto)"
              disabled={pStyle === "none"}
              value={s.portraitSize ?? 0}
              min={0}
              max={120}
              onChange={(v) => set("portraitSize", v)}
            />
          }
        />
        {pStyle === "detached" && (
          <>
            <DualRow
              left={
                <EuiSlider
                  label="Portrait X Offset"
                  value={s.portraitX ?? 0}
                  min={-120}
                  max={120}
                  onChange={(v) => set("portraitX", v)}
                />
              }
              right={
                <EuiSlider
                  label="Portrait Y Offset"
                  value={s.portraitY ?? 0}
                  min={-120}
                  max={120}
                  onChange={(v) => set("portraitY", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiDropdown
                  label="Detached Shape"
                  value={s.detachedPortraitShape ?? "portrait"}
                  options={DETACHED_PORTRAIT_SHAPES}
                  onChange={(v) => set("detachedPortraitShape", v)}
                />
              }
              right={
                <EuiSlider
                  label="Detached Border Size"
                  value={s.detachedPortraitBorderSize ?? 7}
                  min={1}
                  max={14}
                  onChange={(v) => set("detachedPortraitBorderSize", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiToggle
                  label="Class Colored Portrait Border"
                  value={s.detachedPortraitClassColor !== false}
                  onChange={(v) => set("detachedPortraitClassColor", v)}
                />
              }
              right={
                <EuiColorPicker
                  label="Detached Border Color"
                  disabled={s.detachedPortraitClassColor !== false}
                  value={s.detachedPortraitBorderColor ?? { r: 0, g: 0, b: 0 }}
                  onChange={(c) => set("detachedPortraitBorderColor", c)}
                />
              }
            />
          </>
        )}
        <DualRow
          left={
            <EuiDropdown
              label="Stile Icone Portrait"
              hint="EllesmereUI + JiberishIcons — mostrato direttamente nel portrait"
              disabled={pStyle === "none"}
              value={
                s.portraitMode === "class"
                  ? (s.classThemeStyle ?? "glyph")
                  : sim.jiberishIconPack !== "none"
                    ? sim.jiberishIconPack
                    : "none"
              }
              options={[
                { value: "none", label: "Nessuna (Usa Portrait 2D / 3D)" },
                ...CLASS_THEME_SUB_OPTIONS,
              ]}
              onChange={(v) => {
                if (v === "none") {
                  onUpdateUnit(unit, { portraitMode: "2d" });
                  onSimChange({ jiberishIconPack: "none" });
                } else {
                  onUpdateUnit(unit, { portraitMode: "class", classThemeStyle: v });
                  onSimChange({ jiberishIconPack: "none" });
                }
              }}
            />
          }
          right={
            <EuiToggle
              label="Mirror Portrait"
              disabled={pStyle === "none"}
              value={!!s.portraitMirror}
              onChange={(v) => set("portraitMirror", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Non-Player Fallback"
              disabled={pStyle === "none"}
              value={s.portraitNonPlayer ?? "2d"}
              options={PORTRAIT_NONPLAYER_OPTIONS}
              onChange={(v) => set("portraitNonPlayer", v)}
            />
          }
          right={<div />}
        />
      </RowsGroup>

      {/* ===================== TEXT BAR ===================== */}
      <SectionHeader id="sec-textbar" title="TEXT BAR" subtitle="Barra testo extra sopra/sotto" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Text Bar"
              value={!!s.bottomTextBar}
              onChange={(v) => set("bottomTextBar", v)}
            />
          }
          right={
            <EuiDropdown
              label="Text Bar Position"
              disabled={!s.bottomTextBar}
              value={s.btbPosition ?? "bottom"}
              options={BTB_POSITION_OPTIONS}
              onChange={(v) => set("btbPosition", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Text Bar Height"
              disabled={!s.bottomTextBar}
              value={s.bottomTextBarHeight ?? 16}
              min={10}
              max={40}
              onChange={(v) => set("bottomTextBarHeight", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Background Color"
              disabled={!s.bottomTextBar}
              value={s.btbBgColor ?? { r: 0.2, g: 0.2, b: 0.2 }}
              onChange={(c) => set("btbBgColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Left Slot Content"
              disabled={!s.bottomTextBar}
              value={s.btbLeftContent ?? "none"}
              options={BTB_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("btbLeftContent", v)}
            />
          }
          right={
            <EuiDropdown
              label="Right Slot Content"
              disabled={!s.bottomTextBar}
              value={s.btbRightContent ?? "none"}
              options={BTB_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("btbRightContent", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Center Slot Content"
              disabled={!s.bottomTextBar}
              value={s.btbCenterContent ?? "none"}
              options={BTB_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("btbCenterContent", v)}
            />
          }
          right={
            <EuiDropdown
              label="Class Icon Style"
              disabled={!s.bottomTextBar}
              value={s.btbClassIcon ?? "none"}
              options={CLASS_ICON_STYLE_OPTIONS}
              onChange={(v) => set("btbClassIcon", v)}
            />
          }
        />
      </RowsGroup>

      {/* ===================== EXTRAS & INDICATORS ===================== */}
      <SectionHeader id="sec-extras" title="EXTRAS & INDICATORS" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Combat Indicator"
              value={s.combatIndicatorStyle ?? (isPlayer ? "class" : "none")}
              options={COMBAT_INDICATOR_STYLE_OPTIONS}
              onChange={(v) => set("combatIndicatorStyle", v)}
            />
          }
          right={
            <EuiDropdown
              label="Combat Position"
              disabled={(s.combatIndicatorStyle ?? "none") === "none"}
              value={s.combatIndicatorPosition ?? "healthbar"}
              options={COMBAT_INDICATOR_POS_OPTIONS}
              onChange={(v) => set("combatIndicatorPosition", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Leader / Assist Icon"
              value={s.leaderIndicatorEnabled !== false}
              onChange={(v) => set("leaderIndicatorEnabled", v)}
            />
          }
          right={
            <EuiToggle
              label="Raid Target Marker"
              value={!!s.raidMarkerEnabled}
              onChange={(v) => set("raidMarkerEnabled", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Faction / PvP Indicator"
              value={s.factionIndicatorMode ?? "off"}
              options={FACTION_MODE_OPTIONS}
              onChange={(v) => set("factionIndicatorMode", v)}
            />
          }
          right={
            <EuiDropdown
              label="Dispel Overlay (Global)"
              value={profile.dispelOverlay ?? "none"}
              options={DISPEL_OVERLAY_OPTIONS}
              onChange={(v) => onUpdateRoot({ dispelOverlay: v })}
            />
          }
        />
        {isPlayer && (
          <DualRow
            left={
              <EuiToggle
                label="Player Threat Border (Non-Tank)"
                value={!!profile.playerThreatBorderEnabled}
                onChange={(v) => onUpdateRoot({ playerThreatBorderEnabled: v })}
              />
            }
            right={
              <EuiColorPicker
                label="Has Aggro Color"
                disabled={!profile.playerThreatBorderEnabled}
                value={profile.playerThreatHasAggroColor ?? { r: 1, g: 0.5, b: 0 }}
                onChange={(c) => onUpdateRoot({ playerThreatHasAggroColor: c })}
              />
            }
          />
        )}
        {(isTarget || isFocus) && (
          <>
            <DualRow
              left={
                <EuiToggle
                  label="Show Threat % Text"
                  forever
                  value={!!profile.threatPctEnabled}
                  onChange={(v) => onUpdateRoot({ threatPctEnabled: v })}
                />
              }
              right={
                <EuiDropdown
                  label="Threat % Position"
                  forever
                  disabled={!profile.threatPctEnabled}
                  value={profile.threatPctPosition ?? "CENTER"}
                  options={THREAT_PCT_POS_OPTIONS}
                  onChange={(v) => onUpdateRoot({ threatPctPosition: v })}
                />
              }
            />
            <DualRow
              left={
                <EuiToggle
                  label="Elite / Rare Indicator"
                  value={!!s.eliteIndicatorEnabled}
                  onChange={(v) => set("eliteIndicatorEnabled", v)}
                />
              }
              right={
                <EuiToggle
                  label="Targeting Sound Effects"
                  forever
                  value={profile.targetSounds !== false}
                  onChange={(v) => onUpdateRoot({ targetSounds: v })}
                />
              }
            />
          </>
        )}
        <DualRow
          left={
            <EuiDropdown
              label="Raid Marker Align"
              disabled={!s.raidMarkerEnabled}
              value={s.raidMarkerAlign ?? "right"}
              options={CORNER_POS_OPTIONS}
              onChange={(v) => set("raidMarkerAlign", v)}
            />
          }
          right={
            <EuiSlider
              label="Raid Marker Size"
              disabled={!s.raidMarkerEnabled}
              value={s.raidMarkerSize ?? 28}
              min={12}
              max={48}
              onChange={(v) => set("raidMarkerSize", v)}
            />
          }
        />
      </RowsGroup>
        </div>
      </div>
    </div>
  );
};

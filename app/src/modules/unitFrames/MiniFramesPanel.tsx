import React, { useState } from "react";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSegmented,
  EuiSlider,
  EuiToggle,
  RowsGroup,
  SectionHeader,
} from "../../components/eui/Widgets.tsx";
import {
  AURA_ANCHOR_OPTIONS,
  BORDER_STYLES,
  CORNER_POS_OPTIONS,
  HEALTH_TEXT_CONTENT_OPTIONS,
  PORTRAIT_ART_OPTIONS,
  POWER_POSITION_OPTIONS,
  POWER_TEXT_POS_OPTIONS,
} from "./catalog.ts";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { UnitPreviewStage, type PreviewComponentSelection } from "./UnitFramePreview.tsx";
import type { MiniUnitKey, PreviewSimulationState, UnitFramesProfile } from "./types.ts";

interface Props {
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  sim: PreviewSimulationState;
  onSimChange: (patch: Partial<PreviewSimulationState>) => void;
  onUpdateRoot: (patch: Record<string, any>) => void;
  onUpdateMini: (unit: MiniUnitKey, patch: Record<string, any>) => void;
}

export const MiniFramesPanel: React.FC<Props> = ({
  profile,
  profileGlobals,
  sim,
  onSimChange,
  onUpdateRoot,
  onUpdateMini,
}) => {
  const [unit, setUnit] = useState<MiniUnitKey>("targettarget");
  const s = profile[unit] ?? {};
  const set = (k: string, v: any) => onUpdateMini(unit, { [k]: v });
  const isPet = unit === "pet";
  const enabled = profile.enabledFrames?.[unit] !== false;

  const handleSelectComponent = (sel: PreviewComponentSelection) => {
    const map: Partial<Record<PreviewComponentSelection["section"], string>> = {
      health: "mini-health",
      "text-left": "mini-health",
      "text-right": "mini-health",
      "text-center": "mini-health",
      power: "mini-power",
      portrait: "mini-display",
      castbar: isPet ? "mini-pet" : "mini-display",
      auras: isPet ? "mini-pet" : "mini-display",
      extras: isPet ? "mini-pet" : "mini-display",
    };
    const el = document.getElementById(map[sel.section] ?? "mini-display");
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("eui-section-flash");
    void el.offsetWidth;
    el.classList.add("eui-section-flash");
  };

  return (
    <div className="eui-panel-split">
      <div className="eui-pinned-dock">
        <div className="eui-pinned-dock-inner">
          <div className="eui-unit-bar" style={{ marginBottom: 8 }}>
            <EuiSegmented
              value={unit}
              onChange={(v) => setUnit(v as MiniUnitKey)}
              options={[
                { value: "targettarget", label: "Target of Target" },
                { value: "focustarget", label: "Focus Target" },
                { value: "pet", label: "Pet" },
              ]}
            />
          </div>

          <UnitPreviewStage
            unitKey={unit}
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            onSimChange={onSimChange}
            onSelectComponent={handleSelectComponent}
            title={`Live Preview — ${unit === "targettarget" ? "Target of Target" : unit === "focustarget" ? "Focus Target" : "Pet Frame"}`}
          />
        </div>
      </div>

      <div className="eui-scroll-content">
        <div className="eui-content-inner">

      <SectionHeader id="mini-display" title="DISPLAY" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Frame"
              value={enabled}
              onChange={(v) =>
                onUpdateRoot({
                  enabledFrames: { ...(profile.enabledFrames ?? {}), [unit]: v },
                })
              }
            />
          }
          right={
            <EuiDropdown
              label="Border Style"
              value={s.borderTexture ?? "solid"}
              options={BORDER_STYLES}
              onChange={(v) => set("borderTexture", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Frame Width"
              value={s.frameWidth ?? 101}
              min={50}
              max={260}
              onChange={(v) => set("frameWidth", v)}
            />
          }
          right={
            <EuiSlider
              label="Health Height"
              value={s.healthHeight ?? 25}
              min={12}
              max={70}
              onChange={(v) => set("healthHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Border Size"
              value={s.borderSize ?? 1}
              min={0}
              max={5}
              onChange={(v) => set("borderSize", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Border Color"
              value={s.borderColor ?? { r: 0, g: 0, b: 0 }}
              onChange={(c) => set("borderColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Portrait"
              value={!!s.showPortrait}
              onChange={(v) => set("showPortrait", v)}
            />
          }
          right={
            <EuiDropdown
              label="Portrait Art"
              disabled={!s.showPortrait}
              value={s.portraitMode ?? "2d"}
              options={PORTRAIT_ART_OPTIONS}
              onChange={(v) => set("portraitMode", v)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="mini-health" title="HEALTH BAR & TEXT" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Class / Reaction Colored"
              value={!!s.healthClassColored}
              onChange={(v) => set("healthClassColored", v)}
            />
          }
          right={
            <EuiSlider
              label="Health Opacity (%)"
              value={s.healthBarOpacity ?? 90}
              min={10}
              max={100}
              onChange={(v) => set("healthBarOpacity", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Left Text"
              value={s.leftTextContent ?? "name"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("leftTextContent", v)}
            />
          }
          right={
            <EuiDropdown
              label="Right Text"
              value={s.rightTextContent ?? "none"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("rightTextContent", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Center Text"
              value={s.centerTextContent ?? "none"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("centerTextContent", v)}
            />
          }
          right={
            <EuiSlider
              label="Text Size"
              value={s.textSize ?? 12}
              min={7}
              max={22}
              onChange={(v) => onUpdateMini(unit, { textSize: v, leftTextSize: v, rightTextSize: v, centerTextSize: v })}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="mini-power" title="POWER BAR" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Power Bar Position"
              value={s.powerPosition ?? (isPet ? "below" : "none")}
              options={POWER_POSITION_OPTIONS}
              onChange={(v) => set("powerPosition", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Height"
              disabled={(s.powerPosition ?? "none") === "none"}
              value={s.powerHeight ?? 6}
              min={2}
              max={24}
              onChange={(v) => set("powerHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Power Text Position"
              disabled={(s.powerPosition ?? "none") === "none"}
              value={s.powerPercentText ?? "none"}
              options={POWER_TEXT_POS_OPTIONS}
              onChange={(v) => set("powerPercentText", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Opacity (%)"
              disabled={(s.powerPosition ?? "none") === "none"}
              value={s.powerBarOpacity ?? 100}
              min={10}
              max={100}
              onChange={(v) => set("powerBarOpacity", v)}
            />
          }
        />
      </RowsGroup>

      {isPet && (
        <>
          <SectionHeader id="mini-pet" title="PET HAPPINESS & EXTRAS" subtitle="WoW Forever Hunter Pet" />
          <RowsGroup>
            <DualRow
              left={
                <EuiToggle
                  label="Show Pet Happiness Icon"
                  forever
                  value={s.happinessEnabled !== false}
                  onChange={(v) => set("happinessEnabled", v)}
                />
              }
              right={
                <EuiDropdown
                  label="Happiness Position"
                  forever
                  disabled={s.happinessEnabled === false}
                  value={s.happinessAlign ?? "right"}
                  options={CORNER_POS_OPTIONS}
                  onChange={(v) => set("happinessAlign", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiToggle
                  label="Enable Pet Castbar"
                  value={!!s.showCastbar}
                  onChange={(v) => set("showCastbar", v)}
                />
              }
              right={
                <EuiSlider
                  label="Pet Castbar Width"
                  disabled={!s.showCastbar}
                  value={s.castbarWidth ?? 120}
                  min={60}
                  max={260}
                  onChange={(v) => set("castbarWidth", v)}
                />
              }
            />
            <DualRow
              left={
                <EuiToggle
                  label="Show Pet Buffs"
                  value={!!s.showBuffs}
                  onChange={(v) => set("showBuffs", v)}
                />
              }
              right={
                <EuiDropdown
                  label="Pet Debuff Anchor"
                  value={s.debuffAnchor ?? "none"}
                  options={AURA_ANCHOR_OPTIONS}
                  onChange={(v) => set("debuffAnchor", v)}
                />
              }
            />
          </RowsGroup>
        </>
      )}
        </div>
      </div>
    </div>
  );
};

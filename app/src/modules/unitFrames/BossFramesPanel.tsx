import React from "react";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSlider,
  EuiToggle,
  RowsGroup,
  SectionHeader,
} from "../../components/eui/Widgets.tsx";
import {
  AURA_ANCHOR_OPTIONS,
  BORDER_STYLES,
  CLASS_THEME_SUB_OPTIONS,
  CORNER_POS_OPTIONS,
  HEALTH_TEXT_CONTENT_OPTIONS,
  PORTRAIT_STYLE_OPTIONS,
  POWER_POSITION_OPTIONS,
  POWER_TEXT_FORMAT_OPTIONS,
  POWER_TEXT_POS_OPTIONS,
  SIMPLE_AURA_SIDE_OPTIONS,
} from "./catalog.ts";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { UnitPreviewStage, type PreviewComponentSelection } from "./UnitFramePreview.tsx";
import type { PreviewSimulationState, UnitFramesProfile } from "./types.ts";

interface Props {
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  sim: PreviewSimulationState;
  onSimChange: (patch: Partial<PreviewSimulationState>) => void;
  onUpdateRoot: (patch: Record<string, any>) => void;
  onUpdateBoss: (patch: Record<string, any>) => void;
}

export const BossFramesPanel: React.FC<Props> = ({
  profile,
  profileGlobals,
  sim,
  onSimChange,
  onUpdateRoot,
  onUpdateBoss,
}) => {
  const s = profile.boss ?? {};
  const set = (k: string, v: any) => onUpdateBoss({ [k]: v });
  const enabled = profile.enabledFrames?.boss !== false;

  const handleSelectComponent = (sel: PreviewComponentSelection) => {
    const map: Partial<Record<PreviewComponentSelection["section"], string>> = {
      health: "boss-health",
      "text-left": "boss-health",
      "text-right": "boss-health",
      "text-center": "boss-health",
      power: "boss-power",
      auras: "boss-auras",
      castbar: "boss-cast",
      portrait: "boss-cast",
      extras: "boss-cast",
    };
    const el = document.getElementById(map[sel.section] ?? "boss-display");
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
          <UnitPreviewStage
            unitKey="boss"
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            onSimChange={onSimChange}
            onSelectComponent={handleSelectComponent}
            title="Live Preview — Boss Frame (Boss 1–5)"
          />
        </div>
      </div>

      <div className="eui-scroll-content">
        <div className="eui-content-inner">

      <SectionHeader id="boss-display" title="DISPLAY" subtitle="Boss 1–5" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Boss Frames"
              value={enabled}
              onChange={(v) =>
                onUpdateRoot({
                  enabledFrames: { ...(profile.enabledFrames ?? {}), boss: v },
                })
              }
            />
          }
          right={
            <EuiDropdown
              label="Stack Direction"
              value={s.bossStackDirection ?? "down"}
              options={[
                { value: "down", label: "Grow Down" },
                { value: "up", label: "Grow Up" },
              ]}
              onChange={(v) => set("bossStackDirection", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Frame Width"
              value={s.frameWidth ?? 160}
              min={80}
              max={380}
              onChange={(v) => set("frameWidth", v)}
            />
          }
          right={
            <EuiSlider
              label="Health Height"
              value={s.healthHeight ?? 34}
              min={14}
              max={90}
              onChange={(v) => set("healthHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Spacing Between Bosses"
              value={profile.bossSpacing ?? 80}
              min={10}
              max={160}
              onChange={(v) => onUpdateRoot({ bossSpacing: v })}
            />
          }
          right={
            <EuiSlider
              label="Out of Range Alpha"
              value={s.oorAlpha ?? 0.4}
              min={0.1}
              max={1}
              step={0.05}
              onChange={(v) => set("oorAlpha", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Custom Boss Border"
              value={!!s.borderCustom}
              onChange={(v) => set("borderCustom", v)}
            />
          }
          right={
            <EuiDropdown
              label="Border Style"
              disabled={!s.borderCustom}
              value={s.borderTexture ?? "solid"}
              options={BORDER_STYLES}
              onChange={(v) => set("borderTexture", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Target Highlight Border"
              value={!!s.bossTargetBorderEnabled}
              onChange={(v) => set("bossTargetBorderEnabled", v)}
            />
          }
          right={
            <EuiColorPicker
              label="Target Border Color"
              disabled={!s.bossTargetBorderEnabled}
              value={s.bossTargetBorderColor ?? { r: 1, g: 1, b: 1 }}
              onChange={(c) => set("bossTargetBorderColor", c)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="boss-health" title="HEALTH BAR & TEXT" />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="Health Opacity (%)"
              value={s.healthBarOpacity ?? 90}
              min={10}
              max={100}
              onChange={(v) => set("healthBarOpacity", v)}
            />
          }
          right={
            <EuiToggle
              label="2 Decimals on Boss HP"
              value={profile.showDecimalBoss2 !== false}
              onChange={(v) => onUpdateRoot({ showDecimalBoss2: v })}
            />
          }
        />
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
            <EuiDropdown
              label="Right Text Content"
              value={s.rightTextContent ?? "perhp"}
              options={HEALTH_TEXT_CONTENT_OPTIONS}
              onChange={(v) => set("rightTextContent", v)}
            />
          }
        />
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
              label="Text Font Size"
              value={s.textSize ?? 12}
              min={7}
              max={24}
              onChange={(v) => onUpdateBoss({ textSize: v, leftTextSize: v, rightTextSize: v })}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="boss-power" title="POWER BAR" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Power Position"
              value={s.powerPosition ?? "below"}
              options={POWER_POSITION_OPTIONS}
              onChange={(v) => set("powerPosition", v)}
            />
          }
          right={
            <EuiSlider
              label="Power Height"
              disabled={(s.powerPosition ?? "below") === "none"}
              value={s.powerHeight ?? 6}
              min={2}
              max={28}
              onChange={(v) => set("powerHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Power Text Position"
              value={s.powerPercentText ?? "none"}
              options={POWER_TEXT_POS_OPTIONS}
              onChange={(v) => set("powerPercentText", v)}
            />
          }
          right={
            <EuiDropdown
              label="Power Text Format"
              disabled={(s.powerPercentText ?? "none") === "none"}
              value={s.powerTextFormat ?? "perpp"}
              options={POWER_TEXT_FORMAT_OPTIONS}
              onChange={(v) => set("powerTextFormat", v)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="boss-auras" title="BUFFS AND DEBUFFS" />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Simple Debuffs Side"
              hint="Allinea debuff a lato del frame"
              value={typeof s.simpleDebuffs === "string" ? s.simpleDebuffs : s.simpleDebuffs ? "left" : "none"}
              options={SIMPLE_AURA_SIDE_OPTIONS}
              onChange={(v) => set("simpleDebuffs", v)}
            />
          }
          right={
            <EuiDropdown
              label="Simple Buffs Side"
              value={typeof s.simpleBuffs === "string" ? s.simpleBuffs : s.simpleBuffs ? "left" : "none"}
              options={SIMPLE_AURA_SIDE_OPTIONS}
              onChange={(v) => set("simpleBuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Debuff Anchor"
              value={s.debuffAnchor ?? "bottomleft"}
              options={AURA_ANCHOR_OPTIONS}
              onChange={(v) => set("debuffAnchor", v)}
            />
          }
          right={
            <EuiToggle
              label="Only My Debuffs"
              value={s.onlyPlayerDebuffs !== false}
              onChange={(v) => set("onlyPlayerDebuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Debuff Icon Size"
              value={s.debuffSize ?? 22}
              min={12}
              max={44}
              onChange={(v) => set("debuffSize", v)}
            />
          }
          right={
            <EuiSlider
              label="Max Debuffs"
              value={s.maxDebuffs ?? 10}
              min={1}
              max={24}
              onChange={(v) => set("maxDebuffs", v)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader id="boss-cast" title="CAST BAR & INDICATORS" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Boss Cast Bar"
              value={s.showCastbar !== false}
              onChange={(v) => set("showCastbar", v)}
            />
          }
          right={
            <EuiSlider
              label="Castbar Height"
              disabled={s.showCastbar === false}
              value={s.castbarHeight ?? 14}
              min={8}
              max={36}
              onChange={(v) => set("castbarHeight", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Castbar Fill Color"
              value={s.castbarFillColor ?? { r: 0.863, g: 0.82, b: 0.639 }}
              onChange={(c) => set("castbarFillColor", c)}
            />
          }
          right={
            <EuiColorPicker
              label="Interrupt Ready Color"
              value={s.castbarInterruptReadyColor ?? { r: 0.92, g: 0.35, b: 0.2 }}
              onChange={(c) => set("castbarInterruptReadyColor", c)}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Raid Target Marker"
              value={s.raidMarkerEnabled !== false}
              onChange={(v) => set("raidMarkerEnabled", v)}
            />
          }
          right={
            <EuiDropdown
              label="Raid Marker Align"
              disabled={s.raidMarkerEnabled === false}
              value={s.raidMarkerAlign ?? "left"}
              options={CORNER_POS_OPTIONS}
              onChange={(v) => set("raidMarkerAlign", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Boss Portrait Mode"
              value={s.showPortrait ? (s.portraitStyle ?? "attached") : "none"}
              options={PORTRAIT_STYLE_OPTIONS}
              onChange={(v) => onUpdateBoss({ showPortrait: v !== "none", portraitStyle: v })}
            />
          }
          right={
            <EuiDropdown
              label="Stile Icone Portrait"
              disabled={!s.showPortrait || s.portraitStyle === "none"}
              value={s.portraitMode === "class" ? (s.classThemeStyle ?? "glyph") : "none"}
              options={[
                { value: "none", label: "Portrait 2D / 3D" },
                ...CLASS_THEME_SUB_OPTIONS,
              ]}
              onChange={(v) => {
                if (v === "none") {
                  onUpdateBoss({ portraitMode: "2d" });
                } else {
                  onUpdateBoss({ portraitMode: "class", classThemeStyle: v });
                }
              }}
            />
          }
        />
      </RowsGroup>
        </div>
      </div>
    </div>
  );
};

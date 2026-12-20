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
import { NP_AURA_TIMER_POSITIONS, NP_OOR_MODES } from "./catalog.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  profile: NameplatesProfile;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
}

export const GeneralAurasPanel: React.FC<Props> = ({ profile: p, onUpdate }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* AURAS & CC */}
      <SectionHeader
        id="np-auras"
        title="Auras, Debuffs & Crowd Control"
        subtitle="Dimensione icone, ritaglio, timer, Pandemic Glow e Dispel Glow"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="Max Debuffs Shown"
              value={p.maxDebuffs}
              min={1}
              max={10}
              step={1}
              onChange={(v) => onUpdate({ maxDebuffs: v })}
            />
          }
          right={
            <EuiSlider
              label="Debuff Icon Size"
              value={p.debuffIconSize}
              min={14}
              max={42}
              step={1}
              onChange={(v) => onUpdate({ debuffIconSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Enemy Buff Icon Size"
              value={p.buffIconSize}
              min={14}
              max={40}
              step={1}
              onChange={(v) => onUpdate({ buffIconSize: v })}
            />
          }
          right={
            <EuiSlider
              label="CC Icon Size"
              value={p.ccIconSize}
              min={14}
              max={42}
              step={1}
              onChange={(v) => onUpdate({ ccIconSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Crop Debuff Icons (Rectangular)"
              hint="Taglia alto/basso per un look compatto stile ElvUI/Bright Fable"
              value={p.debuffCropIcons}
              onChange={(v) => onUpdate({ debuffCropIcons: v })}
            />
          }
          right={
            <EuiSlider
              label="Aura Spacing"
              value={p.debuffSpacing}
              min={0}
              max={10}
              step={1}
              onChange={(v) => onUpdate({ debuffSpacing: v, auraSpacing: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Duration Timer Position"
              value={p.debuffTimerPosition}
              options={NP_AURA_TIMER_POSITIONS}
              onChange={(v) => onUpdate({ debuffTimerPosition: v })}
            />
          }
          right={
            <EuiSlider
              label="Duration Text Size"
              value={p.auraDurationTextSize}
              min={8}
              max={18}
              step={1}
              onChange={(v) => onUpdate({ auraDurationTextSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Pandemic Glow (Refresh Window)"
              hint="Illumina i DoT pronti per il refresh senza perdita di tick"
              value={p.pandemicGlow}
              onChange={(v) => onUpdate({ pandemicGlow: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Pandemic Glow Color"
              value={p.pandemicGlowColor}
              disabled={!p.pandemicGlow}
              onChange={(c) => onUpdate({ pandemicGlowColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Dispel / Purge Glow"
              hint="Evidenzia i buff nemici purificabili o rubabili"
              value={p.dispelGlow}
              onChange={(v) => onUpdate({ dispelGlow: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Dispel Glow Color"
              value={p.dispelGlowColor}
              disabled={!p.dispelGlow}
              onChange={(c) => onUpdate({ dispelGlowColor: c })}
            />
          }
        />
      </RowsGroup>

      {/* ENEMY NAMEPLATES BEHAVIOR */}
      <SectionHeader
        id="np-behavior"
        title="Stacking, Hitbox & Range"
        subtitle="Comportamento spaziale delle nameplate in combattimento"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Stacking Nameplates"
              hint="Impedisce alle barre di sovrapporsi"
              value={p.stackingEnabled}
              onChange={(v) => onUpdate({ stackingEnabled: v })}
            />
          }
          right={
            <EuiSlider
              label="Stacking Spacing (%)"
              value={p.stackSpacingScale}
              min={50}
              max={200}
              step={5}
              disabled={!p.stackingEnabled}
              onChange={(v) => onUpdate({ stackSpacingScale: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Click Hitbox Width (%)"
              value={p.hitboxScaleX}
              min={60}
              max={160}
              step={5}
              onChange={(v) => onUpdate({ hitboxScaleX: v })}
            />
          }
          right={
            <EuiSlider
              label="Click Hitbox Height (%)"
              value={p.hitboxScaleY}
              min={60}
              max={180}
              step={5}
              onChange={(v) => onUpdate({ hitboxScaleY: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Out of Range Check"
              value={p.outOfRangeMode}
              options={NP_OOR_MODES}
              onChange={(v) => onUpdate({ outOfRangeMode: v as NameplatesProfile["outOfRangeMode"] })}
            />
          }
          right={
            <EuiSlider
              label="Out of Range Opacity (%)"
              value={p.outOfRangeAlpha}
              min={10}
              max={100}
              step={5}
              disabled={p.outOfRangeMode === "disabled"}
              onChange={(v) => onUpdate({ outOfRangeAlpha: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Clickable Cast Bar"
              value={p.clickableCastBar}
              onChange={(v) => onUpdate({ clickableCastBar: v })}
            />
          }
          right={
            <EuiSlider
              label="Minor / Trivial Mob Scale (%)"
              value={p.minorEnemyScale}
              min={60}
              max={120}
              step={5}
              onChange={(v) => onUpdate({ minorEnemyScale: v })}
            />
          }
        />
      </RowsGroup>

      {/* EXTRAS & EXECUTE */}
      <SectionHeader
        id="np-extras"
        title="Execute & Combat Extras"
        subtitle="Linea di Execute, Low HP Pulse Glow, Distanza e utility WoW Forever"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Execute Hash Line"
              hint="Linea verticale sulla health bar alla soglia di Execute"
              value={p.hashLineEnabled}
              onChange={(v) => onUpdate({ hashLineEnabled: v })}
            />
          }
          right={
            <EuiSlider
              label="Execute Threshold (%)"
              value={p.hashLinePercent}
              min={10}
              max={50}
              step={5}
              disabled={!p.hashLineEnabled}
              onChange={(v) => onUpdate({ hashLinePercent: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Execute Low HP Glow (<30%)"
              hint="Alone rosso pulsante quando il nemico scende sotto il 30%"
              value={p.lowHpGlow}
              onChange={(v) => onUpdate({ lowHpGlow: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Execute Line Color"
              value={p.hashLineColor}
              disabled={!p.hashLineEnabled}
              onChange={(c) => onUpdate({ hashLineColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Distance to Target Text"
              hint="Mostra i metri di distanza accanto alla nameplate del target"
              value={p.rangeTextEnabled}
              onChange={(v) => onUpdate({ rangeTextEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Distance Text Color"
              value={p.rangeTextColor}
              disabled={!p.rangeTextEnabled}
              onChange={(c) => onUpdate({ rangeTextColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Any Warrior's Sunder Armor"
              forever
              value={p.showSunderArmor}
              onChange={(v) => onUpdate({ showSunderArmor: v })}
            />
          }
          right={
            <EuiToggle
              label="Show Aura Tooltips on Hover"
              value={p.showAuraTooltips}
              onChange={(v) => onUpdate({ showAuraTooltips: v })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};

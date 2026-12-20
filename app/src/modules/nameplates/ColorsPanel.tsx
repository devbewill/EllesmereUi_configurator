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
import { NP_THREAT_MODES, NP_THREAT_PCT_POSITIONS } from "./catalog.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  profile: NameplatesProfile;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
}

export const ColorsPanel: React.FC<Props> = ({ profile: p, onUpdate }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* ENEMY COLORS */}
      <SectionHeader
        id="np-enemy-colors"
        title="Enemy & Mob Type Colors"
        subtitle="Colori per tipo di nemico (Mob, Caster, Mini-Boss, Boss, Neutrale)"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiColorPicker
              label="Enemies In Combat"
              value={p.enemyInCombat}
              onChange={(c) => onUpdate({ enemyInCombat: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Casters"
              value={p.caster}
              onChange={(c) => onUpdate({ caster: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Mini-Bosses"
              value={p.miniboss}
              onChange={(c) => onUpdate({ miniboss: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Bosses"
              value={p.boss}
              onChange={(c) => onUpdate({ boss: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Neutral"
              value={p.neutral}
              onChange={(c) => onUpdate({ neutral: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Tapped / Grey"
              value={p.tapped}
              onChange={(c) => onUpdate({ tapped: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Darken Out-of-Combat Enemies"
              value={p.darkenEnemiesOOC}
              onChange={(v) => onUpdate({ darkenEnemiesOOC: v })}
            />
          }
          right={
            <EuiToggle
              label="Quest Mob Custom Color"
              value={p.questMobColorEnabled}
              onChange={(v) => onUpdate({ questMobColorEnabled: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Color Casting Enemies"
              hint="Cambia il colore della health bar mentre il nemico sta castando"
              value={p.castingEnemyColors}
              onChange={(v) => onUpdate({ castingEnemyColors: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Quest Mob Color"
              value={p.questMobColor}
              disabled={!p.questMobColorEnabled}
              onChange={(c) => onUpdate({ questMobColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Casting (Interruptible)"
              value={p.castingIntColor}
              disabled={!p.castingEnemyColors}
              onChange={(c) => onUpdate({ castingIntColor: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Casting (Uninterruptible)"
              value={p.castingUnintColor}
              disabled={!p.castingEnemyColors}
              onChange={(c) => onUpdate({ castingUnintColor: c })}
            />
          }
        />
      </RowsGroup>

      {/* THREAT COLORS */}
      <SectionHeader
        id="np-threat"
        title="Threat & Aggro Colors"
        subtitle="Colorazione dinamica per Tank, Off-Tank e DPS + Threat % WoW Forever"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Show Threat Colors"
              value={p.threatColorMode}
              options={NP_THREAT_MODES}
              onChange={(v) => onUpdate({ threatColorMode: v as NameplatesProfile["threatColorMode"] })}
            />
          }
          right={
            <EuiToggle
              label="Threat Colors Health Bar"
              value={p.threatColorHealth}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ threatColorHealth: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Threat Colors Border"
              hint="Doppio segnale: barra per tipo mob, bordo per aggro"
              value={p.threatColorBorder}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ threatColorBorder: v })}
            />
          }
          right={
            <EuiToggle
              label="Threat Colors Enemy Name"
              value={p.threatColorName}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ threatColorName: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Tank: Color When Holding Aggro"
              value={p.tankHasAggroEnabled}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ tankHasAggroEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Tank: Has Aggro"
              value={p.tankHasAggro}
              disabled={p.threatColorMode === "never" || !p.tankHasAggroEnabled}
              onChange={(c) => onUpdate({ tankHasAggro: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Tank: Losing Aggro"
              value={p.tankLosingAggro}
              disabled={p.threatColorMode === "never"}
              onChange={(c) => onUpdate({ tankLosingAggro: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Tank: No Aggro"
              value={p.tankNoAggro}
              disabled={p.threatColorMode === "never"}
              onChange={(c) => onUpdate({ tankNoAggro: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Off-Tank Aggro Color"
              value={p.offTankAggroEnabled}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ offTankAggroEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Off-Tank Color"
              value={p.offTankAggro}
              disabled={p.threatColorMode === "never" || !p.offTankAggroEnabled}
              onChange={(c) => onUpdate({ offTankAggro: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="DPS: Near Aggro"
              value={p.dpsNearAggro}
              disabled={p.threatColorMode === "never"}
              onChange={(c) => onUpdate({ dpsNearAggro: c })}
            />
          }
          right={
            <EuiColorPicker
              label="DPS: Has Aggro (Warning)"
              value={p.dpsHasAggro}
              disabled={p.threatColorMode === "never"}
              onChange={(c) => onUpdate({ dpsHasAggro: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="DPS: Color When Safe (No Aggro)"
              value={p.dpsNoAggroEnabled}
              disabled={p.threatColorMode === "never"}
              onChange={(v) => onUpdate({ dpsNoAggroEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="DPS: Safe Color"
              value={p.dpsNoAggro}
              disabled={p.threatColorMode === "never" || !p.dpsNoAggroEnabled}
              onChange={(c) => onUpdate({ dpsNoAggro: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Threat % Text on Nameplate"
              forever
              hint="Mostra percentuale o gap di threat direttamente sulla barra"
              value={p.threatPctEnabled}
              onChange={(v) => onUpdate({ threatPctEnabled: v })}
            />
          }
          right={
            <EuiDropdown
              label="Threat % Position"
              forever
              value={p.threatPctPosition}
              options={NP_THREAT_PCT_POSITIONS}
              disabled={!p.threatPctEnabled}
              onChange={(v) => onUpdate({ threatPctPosition: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Threat % Size"
              forever
              value={p.threatPctSize}
              min={7}
              max={16}
              step={1}
              disabled={!p.threatPctEnabled}
              onChange={(v) => onUpdate({ threatPctSize: v })}
            />
          }
          right={
            <EuiToggle
              label="Near Aggro Pulse Glow"
              value={p.threatNearAggroGlow}
              onChange={(v) => onUpdate({ threatNearAggroGlow: v })}
            />
          }
        />
      </RowsGroup>

      {/* CAST BAR COLORS */}
      <SectionHeader
        id="np-cast-colors"
        title="Cast Bar Colors"
        subtitle="Colori per interrupt pronto, cast standard, non interrompibili e importanti"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Highlight When Interrupt Ready"
              value={p.interruptReadyColorEnabled}
              onChange={(v) => onUpdate({ interruptReadyColorEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Interrupt Ready Color"
              value={p.interruptReady}
              disabled={!p.interruptReadyColorEnabled}
              onChange={(c) => onUpdate({ interruptReady: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Standard Cast Color"
              value={p.castBar}
              onChange={(c) => onUpdate({ castBar: c })}
            />
          }
          right={
            <EuiColorPicker
              label="Uninterruptible Cast Color"
              value={p.castBarUninterruptible}
              onChange={(c) => onUpdate({ castBarUninterruptible: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Important Cast Custom Color"
              value={p.importantCastColorEnabled}
              onChange={(v) => onUpdate({ importantCastColorEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Important Cast Color"
              value={p.castBarImportant}
              disabled={!p.importantCastColorEnabled}
              onChange={(c) => onUpdate({ castBarImportant: c })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};

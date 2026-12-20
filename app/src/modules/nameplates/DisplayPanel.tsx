import React from "react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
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
  BAR_TEXTURES,
  BORDER_STYLES,
  FONT_OPTIONS,
  FONT_OUTLINE_OPTIONS,
  NP_ABSORB_STYLES,
  NP_CAST_SIDE_OPTIONS,
  NP_CLASS_POWER_SHAPES,
  NP_SLOT_POSITIONS,
  NP_TEXT_ELEMENT_OPTIONS,
} from "./catalog.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  profile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
  onUpdateFonts?: (patch: { global?: string; outlineMode?: string }) => void;
}

export const DisplayPanel: React.FC<Props> = ({
  profile: p,
  profileGlobals,
  onUpdate,
  onUpdateFonts,
}) => {
  const totalWidth = 150 + (p.healthBarWidth ?? 6);
  const currentFont = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";
  const currentOutline = profileGlobals?.fonts?.outlineMode || "outline";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* STYLE & BORDERS */}
      <SectionHeader id="np-style" title="Style & Borders" subtitle="Aspetto base, texture e bordi" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Blizzard Style"
              hint="Usa la barra e i bordi originali Blizzard mantenendo le feature EUI"
              value={p.useBlizzardStyle}
              onChange={(v) => onUpdate({ useBlizzardStyle: v })}
            />
          }
          right={
            <EuiToggle
              label="Classic WoW Style"
              hint="Stile piatto Vanilla con bordo 1px nero e icone quadrate"
              value={p.useClassicStyle}
              onChange={(v) => onUpdate({ useClassicStyle: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Health Bar Texture"
              value={p.healthBarTexture}
              options={BAR_TEXTURES}
              onChange={(v) => onUpdate({ healthBarTexture: v })}
            />
          }
          right={
            <EuiDropdown
              label="Cast Bar Texture"
              value={p.castBarTexture}
              options={BAR_TEXTURES}
              onChange={(v) => onUpdate({ castBarTexture: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Textured Health Background"
              value={p.healthTextureBg}
              onChange={(v) => onUpdate({ healthTextureBg: v })}
            />
          }
          right={
            <EuiToggle
              label="Show Border"
              value={p.showBorder}
              onChange={(v) => onUpdate({ showBorder: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Border Size"
              value={p.borderSize}
              min={1}
              max={4}
              step={1}
              disabled={!p.showBorder}
              onChange={(v) => onUpdate({ borderSize: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Border Color"
              value={p.borderColor}
              disabled={!p.showBorder}
              onChange={(c) => onUpdate({ borderColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Custom Border Engine"
              hint="Abilita stili bordo avanzati (Pixels, Glow, Shadow...)"
              value={p.customBorderEnabled}
              onChange={(v) => onUpdate({ customBorderEnabled: v })}
            />
          }
          right={
            <EuiDropdown
              label="Custom Border Style"
              value={p.customBorderTexture}
              options={BORDER_STYLES}
              disabled={!p.customBorderEnabled}
              onChange={(v) => onUpdate({ customBorderTexture: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Wrap Border Around Castbar"
              hint="Estende il bordo della health bar intorno alla cast bar"
              value={p.wrapBorderCastbar}
              onChange={(v) => onUpdate({ wrapBorderCastbar: v })}
            />
          }
          right={
            <EuiToggle
              label="Show Seam Line"
              hint="Linea divisoria tra health bar e cast bar"
              value={p.wrapBorderSeam}
              disabled={!p.wrapBorderCastbar}
              onChange={(v) => onUpdate({ wrapBorderSeam: v })}
            />
          }
        />
      </RowsGroup>

      {/* HEALTH BAR */}
      <SectionHeader id="np-health" title="Health Bar" subtitle="Dimensioni, sfondo e shield/absorb" />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="Health Bar Width (px)"
              hint={`Salvato in Lua come offset ${p.healthBarWidth >= 0 ? "+" : ""}${p.healthBarWidth} (150 + offset)`}
              value={totalWidth}
              min={90}
              max={260}
              step={1}
              onChange={(v) => onUpdate({ healthBarWidth: v - 150 })}
            />
          }
          right={
            <EuiSlider
              label="Health Bar Height (px)"
              value={p.healthBarHeight}
              min={6}
              max={36}
              step={1}
              onChange={(v) => onUpdate({ healthBarHeight: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Background Color"
              value={p.bgColor}
              onChange={(c) => onUpdate({ bgColor: c })}
            />
          }
          right={
            <EuiSlider
              label="Background Opacity"
              value={Math.round((p.bgAlpha ?? 1) * 100)}
              min={0}
              max={100}
              step={1}
              onChange={(v) => onUpdate({ bgAlpha: Number((v / 100).toFixed(2)) })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Absorb Shield Style"
              value={p.absorbStyle}
              options={NP_ABSORB_STYLES}
              onChange={(v) => onUpdate({ absorbStyle: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Absorb Shield Color"
              value={p.absorbColor}
              onChange={(c) => onUpdate({ absorbColor: c })}
            />
          }
        />
      </RowsGroup>

      {/* CAST BAR */}
      <SectionHeader id="np-cast" title="Cast Bar" subtitle="Barra di lancio, icona spell, kick tick e testi" />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="Cast Bar Height"
              value={p.castBarHeight}
              min={6}
              max={32}
              step={1}
              onChange={(v) => onUpdate({ castBarHeight: v })}
            />
          }
          right={
            <EuiSlider
              label="Cast Bar Scale (%)"
              value={p.castScale}
              min={70}
              max={150}
              step={1}
              onChange={(v) => onUpdate({ castScale: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Cast Bar X Offset"
              value={p.castBarOffsetX}
              min={-30}
              max={30}
              step={1}
              onChange={(v) => onUpdate({ castBarOffsetX: v })}
            />
          }
          right={
            <EuiSlider
              label="Cast Bar Y Offset"
              value={p.castBarOffsetY}
              min={-20}
              max={20}
              step={1}
              onChange={(v) => onUpdate({ castBarOffsetY: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Spell Icon"
              value={p.showCastIcon}
              onChange={(v) => onUpdate({ showCastIcon: v })}
            />
          }
          right={
            <EuiToggle
              label="Full Height Icon (Health + Cast)"
              hint="L'icona della spell copre l'altezza combinata di Health + Cast"
              value={p.castIconFullSize}
              disabled={!p.showCastIcon}
              onChange={(v) => onUpdate({ castIconFullSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Spell Icon On Right"
              value={p.castIconOnRight}
              disabled={!p.showCastIcon}
              onChange={(v) => onUpdate({ castIconOnRight: v })}
            />
          }
          right={
            <EuiSlider
              label="Spell Icon Scale"
              value={p.castIconScale}
              min={0.6}
              max={2}
              step={0.1}
              disabled={!p.showCastIcon || p.castIconFullSize}
              onChange={(v) => onUpdate({ castIconScale: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Spark"
              value={p.castBarSparkEnabled}
              onChange={(v) => onUpdate({ castBarSparkEnabled: v })}
            />
          }
          right={
            <EuiToggle
              label="Interrupt Kick Tick"
              hint="Indicatore del cooldown del tuo interrupt sulla cast bar"
              value={p.kickTickEnabled}
              onChange={(v) => onUpdate({ kickTickEnabled: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Cast Timer"
              value={p.showCastTimer}
              onChange={(v) => onUpdate({ showCastTimer: v })}
            />
          }
          right={
            <EuiToggle
              label="Combine Spell + Target"
              hint="Mostra 'Spell - Rog Ness' in un unico testo"
              value={p.castCombineNameTarget}
              onChange={(v) => onUpdate({ castCombineNameTarget: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Spell Name Position"
              value={p.castNameSide}
              options={NP_CAST_SIDE_OPTIONS}
              onChange={(v) => onUpdate({ castNameSide: v })}
            />
          }
          right={
            <EuiSlider
              label="Spell Name Size"
              value={p.castNameSize}
              min={7}
              max={18}
              step={1}
              onChange={(v) => onUpdate({ castNameSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Spell Target Position"
              value={p.castTargetSide}
              options={NP_CAST_SIDE_OPTIONS}
              disabled={p.castCombineNameTarget}
              onChange={(v) => onUpdate({ castTargetSide: v })}
            />
          }
          right={
            <EuiToggle
              label="Class Color Cast Target"
              value={p.castTargetClassColor}
              onChange={(v) => onUpdate({ castTargetClassColor: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Important Cast Glow"
              value={p.importantCastGlow}
              onChange={(v) => onUpdate({ importantCastGlow: v })}
            />
          }
          right={
            <EuiToggle
              label="Shield On Uninterruptible"
              value={p.castBarShieldEnabled}
              onChange={(v) => onUpdate({ castBarShieldEnabled: v })}
            />
          }
        />
      </RowsGroup>

      {/* CLASS RESOURCE */}
      <SectionHeader
        id="np-classres"
        title="Class Resource"
        subtitle="Combo Points, Holy Power, Rune o Soul Shards sul Target"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Class Resource on Target"
              value={p.showClassPower}
              onChange={(v) => onUpdate({ showClassPower: v })}
            />
          }
          right={
            <EuiDropdown
              label="Position"
              value={p.classPowerPos}
              options={[
                { value: "bottom", label: "Sotto Health Bar" },
                { value: "top", label: "Sopra Health Bar" },
              ]}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerPos: v as "top" | "bottom" })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Pip Shape"
              value={p.classPowerShape}
              options={NP_CLASS_POWER_SHAPES}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerShape: v })}
            />
          }
          right={
            <EuiSlider
              label="Pip Scale"
              value={p.classPowerScale}
              min={0.5}
              max={3.5}
              step={0.1}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerScale: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Pip Gap"
              value={p.classPowerGap}
              min={0}
              max={8}
              step={1}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerGap: v })}
            />
          }
          right={
            <EuiToggle
              label="Use Class Color"
              value={p.classPowerClassColors}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerClassColors: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Energy Bar (Rogue / Druid)"
              forever
              value={p.classPowerEnergyBar}
              disabled={!p.showClassPower}
              onChange={(v) => onUpdate({ classPowerEnergyBar: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Custom Pip Color"
              value={p.classPowerCustomColor}
              disabled={!p.showClassPower || p.classPowerClassColors}
              onChange={(c) => onUpdate({ classPowerCustomColor: c })}
            />
          }
        />
      </RowsGroup>

      {/* CORE ELEMENT POSITIONS */}
      <SectionHeader
        id="np-slots"
        title="Core Positions (Auras & Icons)"
        subtitle="Posizione di Debuff, Buff, CC, Raid Marker e Icona Elite"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Debuffs Slot"
              value={p.debuffSlot}
              options={NP_SLOT_POSITIONS}
              onChange={(v) => onUpdate({ debuffSlot: v })}
            />
          }
          right={
            <EuiDropdown
              label="Enemy Buffs Slot"
              value={p.buffSlot}
              options={NP_SLOT_POSITIONS}
              onChange={(v) => onUpdate({ buffSlot: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Crowd Control (CC) Slot"
              value={p.ccSlot}
              options={NP_SLOT_POSITIONS}
              onChange={(v) => onUpdate({ ccSlot: v })}
            />
          }
          right={
            <EuiDropdown
              label="Raid Marker Position"
              value={p.raidMarkerPos}
              options={NP_SLOT_POSITIONS}
              onChange={(v) => onUpdate({ raidMarkerPos: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Elite / Rare / Quest Slot"
              value={p.classificationSlot}
              options={NP_SLOT_POSITIONS}
              onChange={(v) => onUpdate({ classificationSlot: v })}
            />
          }
          right={
            <EuiSlider
              label="Raid Marker Size"
              value={p.raidMarkerSize}
              min={12}
              max={36}
              step={1}
              onChange={(v) => onUpdate({ raidMarkerSize: v })}
            />
          }
        />
      </RowsGroup>

      {/* CORE TEXT POSITIONS & FONT */}
      <SectionHeader
        id="np-text"
        title="Core Text Positions & Typography"
        subtitle="Font globale e contenuto degli 8 slot testuali sulla nameplate"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiDropdown
              label="Font Profilo"
              hint="Applicato globalmente a Unit Frames e Nameplates"
              value={currentFont}
              options={FONT_OPTIONS}
              onChange={(v) => onUpdateFonts?.({ global: v })}
            />
          }
          right={
            <EuiDropdown
              label="Font Outline"
              value={currentOutline}
              options={FONT_OUTLINE_OPTIONS}
              onChange={(v) => onUpdateFonts?.({ outlineMode: v })}
            />
          }
        />

        {/* Top Slot */}
        <DualRow
          left={
            <EuiDropdown
              label="Top Text Slot"
              value={p.textSlotTop}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotTop: v })}
            />
          }
          right={
            <EuiSlider
              label="Top Text Size"
              value={p.textSlotTopSize}
              min={7}
              max={22}
              step={1}
              disabled={p.textSlotTop === "none"}
              onChange={(v) => onUpdate({ textSlotTopSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Top Text Y Offset"
              value={p.textSlotTopYOffset}
              min={-15}
              max={20}
              step={1}
              disabled={p.textSlotTop === "none"}
              onChange={(v) => onUpdate({ textSlotTopYOffset: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Top Text Color"
              value={p.textSlotTopColor}
              disabled={p.textSlotTop === "none"}
              onChange={(c) => onUpdate({ textSlotTopColor: c })}
            />
          }
        />

        {/* Right Slot */}
        <DualRow
          left={
            <EuiDropdown
              label="Right Text Slot"
              value={p.textSlotRight}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotRight: v })}
            />
          }
          right={
            <EuiSlider
              label="Right Text Size"
              value={p.textSlotRightSize}
              min={7}
              max={20}
              step={1}
              disabled={p.textSlotRight === "none"}
              onChange={(v) => onUpdate({ textSlotRightSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Right % Decimal (es. 68.4%)"
              value={Boolean(p.textSlotRightPctDecimal)}
              disabled={p.textSlotRight === "none"}
              onChange={(v) => onUpdate({ textSlotRightPctDecimal: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Right Text Color"
              value={p.textSlotRightColor}
              disabled={p.textSlotRight === "none"}
              onChange={(c) => onUpdate({ textSlotRightColor: c })}
            />
          }
        />

        {/* Left Slot */}
        <DualRow
          left={
            <EuiDropdown
              label="Left Text Slot"
              forever
              value={p.textSlotLeft}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotLeft: v })}
            />
          }
          right={
            <EuiSlider
              label="Left Text Size"
              value={p.textSlotLeftSize}
              min={7}
              max={20}
              step={1}
              disabled={p.textSlotLeft === "none"}
              onChange={(v) => onUpdate({ textSlotLeftSize: v })}
            />
          }
        />

        {/* Center Slot */}
        <DualRow
          left={
            <EuiDropdown
              label="Center Text Slot"
              value={p.textSlotCenter}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotCenter: v })}
            />
          }
          right={
            <EuiSlider
              label="Center Text Size"
              value={p.textSlotCenterSize}
              min={7}
              max={20}
              step={1}
              disabled={p.textSlotCenter === "none"}
              onChange={(v) => onUpdate({ textSlotCenterSize: v })}
            />
          }
        />

        {/* Corner Slots */}
        <DualRow
          left={
            <EuiDropdown
              label="Top-Left Corner Text"
              value={p.textSlotTopLeft}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotTopLeft: v })}
            />
          }
          right={
            <EuiDropdown
              label="Top-Right Corner Text"
              value={p.textSlotTopRight}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotTopRight: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Bottom-Left Corner Text"
              value={p.textSlotBottomLeft}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotBottomLeft: v })}
            />
          }
          right={
            <EuiDropdown
              label="Bottom-Right Corner Text"
              value={p.textSlotBottomRight}
              options={NP_TEXT_ELEMENT_OPTIONS}
              onChange={(v) => onUpdate({ textSlotBottomRight: v })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};

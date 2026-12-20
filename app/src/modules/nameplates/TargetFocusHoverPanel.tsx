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
  NP_OVERLAY_TEXTURE_OPTIONS,
  NP_TARGET_ARROW_STYLES,
  resolveTargetGlowFlags,
} from "./catalog.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  profile: NameplatesProfile;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
}

export const TargetFocusHoverPanel: React.FC<Props> = ({ profile: p, onUpdate }) => {
  const glowFlags = resolveTargetGlowFlags(p);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* TARGET */}
      <SectionHeader
        id="np-target"
        title="Target Effects"
        subtitle="Scala, opacità non-target, frecce, glow, bordo e texture del bersaglio attivo"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="Target Scale (%)"
              value={p.targetScale}
              min={80}
              max={150}
              step={1}
              onChange={(v) => onUpdate({ targetScale: v })}
            />
          }
          right={
            <EuiSlider
              label="Non-Target Opacity (%)"
              value={p.nonTargetAlpha}
              min={15}
              max={100}
              step={1}
              onChange={(v) => onUpdate({ nonTargetAlpha: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Keep Focus at 100% Opacity"
              value={p.nonTargetKeepFocus}
              onChange={(v) => onUpdate({ nonTargetKeepFocus: v })}
            />
          }
          right={
            <EuiToggle
              label="Keep Casting Mobs at 100%"
              value={p.nonTargetCastFull}
              onChange={(v) => onUpdate({ nonTargetCastFull: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="EllesmereUI Target Glow"
              hint="Alone luminoso attorno alla nameplate selezionata"
              value={glowFlags.ellesmereGlow}
              onChange={(v) => onUpdate({ targetGlowEllesmereUI: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Target Glow Color"
              value={p.targetGlowColor}
              disabled={!glowFlags.ellesmereGlow}
              onChange={(c) => onUpdate({ targetGlowColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Target Border Color Effect"
              value={glowFlags.borderColor}
              onChange={(v) => onUpdate({ targetGlowBorderColor: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Target Border Color"
              value={p.targetBorderColor}
              disabled={!glowFlags.borderColor}
              onChange={(c) => onUpdate({ targetBorderColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Target Highlight Wash"
              hint="Schiarisce la barra del target attivo"
              value={glowFlags.highlight}
              onChange={(v) => onUpdate({ targetGlowHighlight: v })}
            />
          }
          right={
            <EuiSlider
              label="Highlight Opacity (%)"
              value={Math.round((p.targetHighlightAlpha ?? 0.2) * 100)}
              min={5}
              max={60}
              step={1}
              disabled={!glowFlags.highlight}
              onChange={(v) => onUpdate({ targetHighlightAlpha: Number((v / 100).toFixed(2)) })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Target Custom Bar Color"
              value={p.targetColorEnabled}
              onChange={(v) => onUpdate({ targetColorEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Target Bar Color"
              value={p.target}
              disabled={!p.targetColorEnabled}
              onChange={(c) => onUpdate({ target: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Target Overlay Texture"
              value={p.targetOverlayTexture}
              options={NP_OVERLAY_TEXTURE_OPTIONS}
              onChange={(v) => onUpdate({ targetOverlayTexture: v })}
            />
          }
          right={
            <EuiSlider
              label="Target Texture Opacity (%)"
              value={Math.round((p.targetOverlayAlpha ?? 1) * 100)}
              min={10}
              max={100}
              step={1}
              disabled={p.targetOverlayTexture === "none"}
              onChange={(v) => onUpdate({ targetOverlayAlpha: Number((v / 100).toFixed(2)) })}
            />
          }
        />
      </RowsGroup>

      {/* TARGET ARROWS */}
      <SectionHeader id="np-arrows" title="Target Arrows" subtitle="Frecce laterali sul bersaglio attivo" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Target Arrows"
              value={p.showTargetArrows}
              onChange={(v) => onUpdate({ showTargetArrows: v })}
            />
          }
          right={
            <EuiDropdown
              label="Arrow Style"
              value={p.targetArrowStyle || "simple"}
              options={NP_TARGET_ARROW_STYLES}
              disabled={!p.showTargetArrows}
              onChange={(v) => onUpdate({ targetArrowStyle: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Arrow Scale"
              value={p.targetArrowScale}
              min={0.6}
              max={2.2}
              step={0.1}
              disabled={!p.showTargetArrows}
              onChange={(v) => onUpdate({ targetArrowScale: v })}
            />
          }
          right={
            <EuiToggle
              label="Double Arrows (» «)"
              value={p.targetArrowDouble}
              disabled={!p.showTargetArrows}
              onChange={(v) => onUpdate({ targetArrowDouble: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Class Colored Arrows"
              value={p.targetArrowClassColor}
              disabled={!p.showTargetArrows}
              onChange={(v) => onUpdate({ targetArrowClassColor: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Arrow Color"
              value={p.targetArrowColor}
              disabled={!p.showTargetArrows || p.targetArrowClassColor}
              onChange={(c) => onUpdate({ targetArrowColor: c })}
            />
          }
        />
      </RowsGroup>

      {/* FOCUS */}
      <SectionHeader
        id="np-focus"
        title="Focus Target"
        subtitle="Evidenziazione della nameplate in Focus (vedi la piastra destra nella preview)"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Focus Bar Color"
              value={p.focusColorEnabled}
              onChange={(v) => onUpdate({ focusColorEnabled: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Focus Color"
              value={p.focus}
              disabled={!p.focusColorEnabled}
              onChange={(c) => onUpdate({ focus: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Focus Overlay Texture"
              value={p.focusOverlayTexture}
              options={NP_OVERLAY_TEXTURE_OPTIONS}
              onChange={(v) => onUpdate({ focusOverlayTexture: v })}
            />
          }
          right={
            <EuiSlider
              label="Focus Texture Opacity (%)"
              value={Math.round((p.focusOverlayAlpha ?? 1) * 100)}
              min={10}
              max={100}
              step={1}
              disabled={p.focusOverlayTexture === "none"}
              onChange={(v) => onUpdate({ focusOverlayAlpha: Number((v / 100).toFixed(2)) })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label='Show Focus "F" Badge'
              value={p.focusLetterEnabled}
              onChange={(v) => onUpdate({ focusLetterEnabled: v })}
            />
          }
          right={
            <EuiSlider
              label='Focus "F" Size'
              value={p.focusLetterSize}
              min={10}
              max={24}
              step={1}
              disabled={!p.focusLetterEnabled}
              onChange={(v) => onUpdate({ focusLetterSize: v })}
            />
          }
        />
      </RowsGroup>

      {/* HOVER */}
      <SectionHeader id="np-hover" title="Mouseover / Hover" subtitle="Effetto al passaggio del mouse" />
      <RowsGroup>
        <DualRow
          left={
            <EuiColorPicker
              label="Hover Highlight Color"
              value={p.hoverColor}
              onChange={(c) => onUpdate({ hoverColor: c })}
            />
          }
          right={
            <EuiSlider
              label="Hover Opacity (%)"
              value={Math.round((p.hoverAlpha ?? 0.3) * 100)}
              min={0}
              max={80}
              step={1}
              onChange={(v) => onUpdate({ hoverAlpha: Number((v / 100).toFixed(2)) })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};

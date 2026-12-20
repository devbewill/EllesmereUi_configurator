import React from "react";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSlider,
  EuiToggle,
  RowsGroup,
  SectionHeader,
  rgbToCss,
} from "../../components/eui/Widgets.tsx";
import { AURA_TEXT_POS_OPTIONS } from "./catalog.ts";
import type { UnitFramesProfile } from "./types.ts";

interface Props {
  profile: UnitFramesProfile;
  onUpdateAuraBars: (patch: Record<string, any>) => void;
  onUpdateRoot: (patch: Record<string, any>) => void;
}

const SAMPLE_BUFFS = [
  { name: "Arcane Intellect", dur: "42m", stacks: "", bg: "#264e86" },
  { name: "Power Word: Fortitude", dur: "58m", stacks: "", bg: "#6c5b34" },
  { name: "Mark of the Wild", dur: "35m", stacks: "", bg: "#5a3269" },
  { name: "Well Fed", dur: "51m", stacks: "", bg: "#6e4220" },
  { name: "Flask of Supreme Power", dur: "1h", stacks: "2", bg: "#1f6860" },
];

const SAMPLE_DEBUFFS = [
  { type: "Magic", key: "dispelColorMagic", dur: "8s", stacks: "3" },
  { type: "Curse", key: "dispelColorCurse", dur: "14s", stacks: "" },
  { type: "Disease", key: "dispelColorDisease", dur: "11s", stacks: "2" },
  { type: "Poison", key: "dispelColorPoison", dur: "6s", stacks: "5" },
  { type: "Bleed", key: "dispelColorBleed", dur: "9s", stacks: "" },
];

export const AuraBarsPanel: React.FC<Props> = ({ profile, onUpdateAuraBars, onUpdateRoot }) => {
  const pab = profile.playerAuraBars ?? {};
  const set = (k: string, v: any) => onUpdateAuraBars({ [k]: v });

  const iconSize = Number(pab.iconSize ?? 32);
  const buffBorderCol = rgbToCss(
    { r: pab.buffBorderR ?? 0, g: pab.buffBorderG ?? 0, b: pab.buffBorderB ?? 0 },
    pab.buffBorderA ?? 1
  );

  return (
    <div className="eui-panel-split">
      <div className="eui-pinned-dock">
        <div className="eui-pinned-dock-inner">
          {/* Live Preview of Player Aura Bars */}
          <div className="eui-preview-stage" style={{ marginBottom: 0 }}>
        <div className="eui-preview-toolbar">
          <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--eui-accent)", fontWeight: 700 }}>
            Live Preview — Player Buffs &amp; Debuffs Bars
          </span>
          <span style={{ fontSize: 11, color: "var(--eui-text-dim)" }}>
            Icon Size: {iconSize}px • Buff Padding: {pab.paddingBuffs ?? 5}px
          </span>
        </div>
        <div className="eui-preview-canvas" style={{ flexDirection: "column", gap: 18, minHeight: 150, padding: "22px 24px" }}>
          <div style={{ display: "flex", gap: Number(pab.paddingBuffs ?? 5), flexWrap: "wrap", justifyContent: "center" }}>
            {SAMPLE_BUFFS.map((b, i) => (
              <div
                key={i}
                title={b.name}
                style={{
                  width: iconSize,
                  height: iconSize,
                  background: `linear-gradient(135deg, ${b.bg}, #111)`,
                  border: `${Math.max(1, Number(pab.buffBorderSize ?? 1))}px solid ${buffBorderCol}`,
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 2,
                }}
              >
                {pab.showText !== false && (
                  <span style={{ fontSize: Number(pab.durationTextSize ?? 11), fontWeight: 700, color: "#fff", textShadow: "0 1px 2px #000" }}>
                    {b.dur}
                  </span>
                )}
                {b.stacks && (
                  <span
                    style={{
                      position: "absolute",
                      right: 2,
                      bottom: 1,
                      fontSize: Number(pab.stackTextSize ?? 11),
                      fontWeight: 700,
                      color: "#ffe066",
                      textShadow: "0 1px 2px #000",
                    }}
                  >
                    {b.stacks}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: Number(pab.paddingDebuffs ?? 5), flexWrap: "wrap", justifyContent: "center" }}>
            {SAMPLE_DEBUFFS.map((d, i) => {
              const col = rgbToCss(pab[d.key] ?? profile[d.key] ?? { r: 0.8, g: 0.2, b: 0.2 });
              return (
                <div
                  key={i}
                  title={d.type}
                  style={{
                    width: iconSize,
                    height: iconSize,
                    background: "linear-gradient(135deg, #521a1a, #170808)",
                    border: `${Math.max(1, Number(pab.debuffBorderSize ?? 1) + 1)}px solid ${col}`,
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 2,
                  }}
                >
                  {pab.showText !== false && (
                    <span style={{ fontSize: Number(pab.durationTextSize ?? 11), fontWeight: 700, color: "#fff", textShadow: "0 1px 2px #000" }}>
                      {d.dur}
                    </span>
                  )}
                  {d.stacks && (
                    <span
                      style={{
                        position: "absolute",
                        right: 2,
                        bottom: 1,
                        fontSize: Number(pab.stackTextSize ?? 11),
                        fontWeight: 700,
                        color: "#fff",
                        textShadow: "0 1px 2px #000",
                      }}
                    >
                      {d.stacks}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
        </div>
      </div>

      <div className="eui-scroll-content">
        <div className="eui-content-inner">

      <SectionHeader title="GENERAL & SIZING" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Enable Player Aura Bars"
              value={pab.enabled !== false}
              onChange={(v) => set("enabled", v)}
            />
          }
          right={
            <EuiSlider
              label="Icon Size"
              value={pab.iconSize ?? 32}
              min={16}
              max={64}
              onChange={(v) => set("iconSize", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Buff Padding"
              value={pab.paddingBuffs ?? 5}
              min={0}
              max={20}
              onChange={(v) => set("paddingBuffs", v)}
            />
          }
          right={
            <EuiSlider
              label="Debuff Padding"
              value={pab.paddingDebuffs ?? 5}
              min={0}
              max={20}
              onChange={(v) => set("paddingDebuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Buffs Per Row"
              value={pab.iconsPerRowBuffs ?? 11}
              min={2}
              max={24}
              onChange={(v) => set("iconsPerRowBuffs", v)}
            />
          }
          right={
            <EuiSlider
              label="Debuffs Per Row"
              value={pab.iconsPerRowDebuffs ?? 8}
              min={2}
              max={24}
              onChange={(v) => set("iconsPerRowDebuffs", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Max Buffs"
              value={pab.maxBuffs ?? 32}
              min={4}
              max={48}
              onChange={(v) => set("maxBuffs", v)}
            />
          }
          right={
            <EuiSlider
              label="Max Debuffs"
              value={pab.maxDebuffs ?? 16}
              min={4}
              max={32}
              onChange={(v) => set("maxDebuffs", v)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader title="DURATION & STACK TEXT" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Duration Text"
              value={pab.showText !== false}
              onChange={(v) => set("showText", v)}
            />
          }
          right={
            <EuiDropdown
              label="Duration Position"
              disabled={pab.showText === false}
              value={pab.durationPosition ?? "CENTER"}
              options={AURA_TEXT_POS_OPTIONS}
              onChange={(v) => set("durationPosition", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Duration Text Size"
              disabled={pab.showText === false}
              value={pab.durationTextSize ?? 11}
              min={7}
              max={24}
              onChange={(v) => set("durationTextSize", v)}
            />
          }
          right={
            <EuiSlider
              label="Stack Text Size"
              value={pab.stackTextSize ?? 11}
              min={7}
              max={24}
              onChange={(v) => set("stackTextSize", v)}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Stack Position"
              value={pab.stackPosition ?? "BOTTOMRIGHT"}
              options={AURA_TEXT_POS_OPTIONS}
              onChange={(v) => set("stackPosition", v)}
            />
          }
          right={
            <EuiSlider
              label="Buff Border Size"
              value={pab.buffBorderSize ?? 1}
              min={0}
              max={5}
              onChange={(v) => set("buffBorderSize", v)}
            />
          }
        />
      </RowsGroup>

      <SectionHeader title="DISPEL TYPE COLORS" subtitle="Usati su Debuff e Dispel Overlay" />
      <RowsGroup>
        <DualRow
          left={
            <EuiColorPicker
              label="Magic"
              value={pab.dispelColorMagic ?? profile.dispelColorMagic ?? { r: 0.349, g: 0.475, b: 1 }}
              onChange={(c) => {
                set("dispelColorMagic", c);
                onUpdateRoot({ dispelColorMagic: c });
              }}
            />
          }
          right={
            <EuiColorPicker
              label="Curse"
              value={pab.dispelColorCurse ?? profile.dispelColorCurse ?? { r: 0.636, g: 0, b: 0.64 }}
              onChange={(c) => {
                set("dispelColorCurse", c);
                onUpdateRoot({ dispelColorCurse: c });
              }}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Disease"
              value={pab.dispelColorDisease ?? profile.dispelColorDisease ?? { r: 0.671, g: 0.384, b: 0.098 }}
              onChange={(c) => {
                set("dispelColorDisease", c);
                onUpdateRoot({ dispelColorDisease: c });
              }}
            />
          }
          right={
            <EuiColorPicker
              label="Poison"
              value={pab.dispelColorPoison ?? profile.dispelColorPoison ?? { r: 0, g: 0.706, b: 0.286 }}
              onChange={(c) => {
                set("dispelColorPoison", c);
                onUpdateRoot({ dispelColorPoison: c });
              }}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="Bleed"
              value={pab.dispelColorBleed ?? profile.dispelColorBleed ?? { r: 0.75, g: 0.15, b: 0.15 }}
              onChange={(c) => {
                set("dispelColorBleed", c);
                onUpdateRoot({ dispelColorBleed: c });
              }}
            />
          }
          right={<div />}
        />
      </RowsGroup>
        </div>
      </div>
    </div>
  );
};

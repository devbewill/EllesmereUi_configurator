import React, { useState } from "react";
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
  GlobalHudPreview,
  type HudBackdropKind,
  type HudTargetModule,
} from "../hud/GlobalHudPreview.tsx";
import type { NameplatesProfile, NameplateSimState } from "../nameplates/types.ts";
import { BAR_TEXTURES, BORDER_STYLES, FONT_OPTIONS, FONT_OUTLINE_OPTIONS } from "../unitFrames/catalog.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "../unitFrames/types.ts";
import type { ExtraModuleId, ExtraModulesState } from "./types.ts";

interface Props {
  moduleId: ExtraModuleId;
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
  profileGlobals?: ProfileGlobals;
  ufSim: PreviewSimulationState;
  npSim: NameplateSimState;
  resolution: import("../hud/displayPresets.ts").GameResolutionKey;
  uiScale: number;
  backdrop: HudBackdropKind;
  onChangeBackdrop: (b: HudBackdropKind) => void;
  onUpdateExtras: <K extends keyof ExtraModulesState>(
    addonKey: K,
    updater: (prev: ExtraModulesState[K]) => ExtraModulesState[K]
  ) => void;
  onSelectModule: (mod: HudTargetModule) => void;
}

const MODULE_META: Record<ExtraModuleId, { title: string; subtitle: string; addon: string }> = {
  actionbars: {
    title: "Action Bars",
    subtitle: "Barre abilità, dimensioni icone, spacing, keybind e proc glow",
    addon: "EllesmereUIActionBars",
  },
  raidframes: {
    title: "Raid & Party Frames",
    subtitle: "Gruppi Party/Raid, dimensioni, texture, role icon e debuff",
    addon: "EllesmereUIRaidFrames",
  },
  cdm: {
    title: "Cooldown Manager",
    subtitle: "Essential Cooldowns, Utility e Tracked Buffs al centro schermo",
    addon: "EllesmereUICooldownManager",
  },
  resources: {
    title: "Resource Bars",
    subtitle: "Barra risorsa primaria (Mana/Rage/Energy) e pips classe",
    addon: "EllesmereUIResourceBars",
  },
  aurareminders: {
    title: "Aura & Buff Reminders",
    subtitle: "Promemoria Raid Buffs, Consumables e Aura mancanti",
    addon: "EllesmereUIAuraBuffReminders",
  },
  chat: {
    title: "Chat",
    subtitle: "Finestra chat, font, sfondo, timestamp, colori classe e tab",
    addon: "EllesmereUIChat",
  },
  minimap: {
    title: "Minimap",
    subtitle: "Dimensione, forma quadrata/circolare, orologio, zona e coordinate",
    addon: "EllesmereUIMinimap",
  },
  questtracker: {
    title: "Quest Tracker",
    subtitle: "Dimensione font obiettivi, colori header e auto-accept/turn-in",
    addon: "EllesmereUIQuestTracker",
  },
  damagemeters: {
    title: "Damage Meters",
    subtitle: "Altezza barre DPS/HPS, texture, font, colori classe e finestra",
    addon: "EllesmereUIDamageMeters",
  },
  databars: {
    title: "Data Bars, M+ Timer & QoL",
    subtitle: "Barra Info inferiore, Mythic+ Timer e strumenti Quality of Life",
    addon: "EllesmereUIDataBars / MythicTimer / QoL",
  },
};

export const ExtraModuleEditor: React.FC<Props> = ({
  moduleId,
  ufProfile,
  npProfile,
  extras,
  profileGlobals,
  ufSim,
  npSim,
  resolution,
  uiScale,
  backdrop,
  onChangeBackdrop,
  onUpdateExtras,
  onSelectModule,
}) => {
  const [selectedBarKey, setSelectedBarKey] = useState("MainBar");
  const meta = MODULE_META[moduleId];

  const renderControls = () => {
    switch (moduleId) {
      case "actionbars": {
        const ab = extras.EllesmereUIActionBars;
        const setAB = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIActionBars", (p) => ({ ...p, ...patch }));
        const barKeys = Object.keys(ab.bars || {});
        const curKey = ab.bars?.[selectedBarKey] ? selectedBarKey : barKeys[0] || "MainBar";
        const bar = ab.bars?.[curKey];
        const updateBar = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIActionBars", (prev) => ({
            ...prev,
            bars: {
              ...prev.bars,
              [curKey]: { ...(prev.bars[curKey] || {}), ...patch },
            },
          }));
        return (
          <>
            <SectionHeader title="Stile Globale Icone & Cooldown" subtitle="Aspetto comune a tutte le barre abilità" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Square Sharp Icons" value={ab.squareIcons} onChange={(v) => setAB({ squareIcons: v })} />}
                right={<EuiSlider label="Icon Zoom (%)" value={Math.round((ab.iconZoom ?? 0.08) * 100)} min={0} max={25} onChange={(v) => setAB({ iconZoom: Number((v / 100).toFixed(2)) })} />}
              />
              <DualRow
                left={<EuiToggle label="Blizzard Native Style" value={Boolean(ab.useBlizzardStyle)} onChange={(v) => setAB({ useBlizzardStyle: v })} />}
                right={<EuiToggle label="Hide Blizzard Vehicle Bar" value={Boolean(ab.hideBlizzardVehicleBar)} onChange={(v) => setAB({ hideBlizzardVehicleBar: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Slot Background Opacity (%)" value={ab.slotBgOpacity ?? 50} min={0} max={100} onChange={(v) => setAB({ slotBgOpacity: v })} />}
                right={<EuiColorPicker label="Slot Background Color" value={ab.slotBgColor ?? { r: 0.08, g: 0.08, b: 0.08 }} onChange={(c) => setAB({ slotBgColor: c })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Blizzard Slot Background" value={Boolean(ab.showBlizzIconBg)} onChange={(v) => setAB({ showBlizzIconBg: v })} />}
                right={<EuiSlider label="Blizzard Slot BG Alpha (%)" value={ab.blizzIconBgAlpha ?? 50} min={0} max={100} disabled={!ab.showBlizzIconBg} onChange={(v) => setAB({ blizzIconBgAlpha: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Desaturate On Cooldown" value={ab.desaturateOnCooldown} onChange={(v) => setAB({ desaturateOnCooldown: v })} />}
                right={<EuiSlider label="Opacity When On CD (%)" value={ab.alphaWhenOnCD ?? 100} min={20} max={100} onChange={(v) => setAB({ alphaWhenOnCD: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Cooldown Swipe Opacity (%)" value={ab.cdSwipeAlpha ?? 80} min={0} max={100} onChange={(v) => setAB({ cdSwipeAlpha: v })} />}
                right={<EuiColorPicker label="Cooldown Swipe Color" value={ab.cdSwipeColor ?? { r: 0, g: 0, b: 0 }} onChange={(c) => setAB({ cdSwipeColor: c })} />}
              />
              <DualRow
                left={<EuiSlider label="Cooldown Edge Size" value={Number((ab.cooldownEdgeSize ?? 2.1).toFixed(1))} min={0} max={5} step={0.1} onChange={(v) => setAB({ cooldownEdgeSize: v })} />}
                right={<EuiToggle label="Class Colored CD Edge" value={Boolean(ab.cooldownEdgeUseClassColor)} onChange={(v) => setAB({ cooldownEdgeUseClassColor: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Hide Casting Animations" value={Boolean(ab.hideCastingAnimations)} onChange={(v) => setAB({ hideCastingAnimations: v })} />}
                right={<EuiToggle label="Mouseover Reveals All Bars" value={Boolean(ab.mouseoverShowAll)} onChange={(v) => setAB({ mouseoverShowAll: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Proc Glow & Feedback Pressione" subtitle="Bagliori proc, highlight cast e bordo pressione" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Proc Glow Enabled" value={ab.procGlowEnabled} onChange={(v) => setAB({ procGlowEnabled: v })} />}
                right={<EuiToggle label="Proc Glow Class Colored" value={Boolean(ab.procGlowUseClassColor)} disabled={!ab.procGlowEnabled} onChange={(v) => setAB({ procGlowUseClassColor: v })} />}
              />
              <DualRow
                left={<EuiColorPicker label="Proc Glow Color" value={ab.procGlowColor} disabled={!ab.procGlowEnabled || ab.procGlowUseClassColor} onChange={(c) => setAB({ procGlowColor: c })} />}
                right={<EuiSlider label="Proc Glow Scale" value={Number((ab.procGlowScale ?? 1).toFixed(1))} min={0.5} max={2} step={0.1} disabled={!ab.procGlowEnabled} onChange={(v) => setAB({ procGlowScale: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Cast Highlight" value={ab.showCastHighlight !== false} onChange={(v) => setAB({ showCastHighlight: v })} />}
                right={<EuiSlider label="Highlight Border Size" value={ab.highlightBorderSize ?? 2} min={1} max={6} onChange={(v) => setAB({ highlightBorderSize: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Pushed Border Size" value={ab.pushedBorderSize ?? 4} min={1} max={8} onChange={(v) => setAB({ pushedBorderSize: v })} />}
                right={<EuiToggle label="Pushed Class Colored" value={Boolean(ab.pushedUseClassColor)} onChange={(v) => setAB({ pushedUseClassColor: v })} />}
              />
            </RowsGroup>

            {bar && (
              <>
                <SectionHeader
                  title={`Barra Selezionata: ${curKey} — Layout`}
                  subtitle="Seleziona la barra (MainBar, Bar2..Bar8, PetBar, StanceBar, MicroBar, BagBar)"
                  right={
                    <select className="eui-select sm" value={curKey} onChange={(e) => setSelectedBarKey(e.target.value)}>
                      {barKeys.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  }
                />
                <RowsGroup>
                  <DualRow
                    left={<EuiToggle label={`Enable ${curKey}`} value={bar.enabled} onChange={(v) => updateBar({ enabled: v })} />}
                    right={<EuiToggle label="Always Show Empty Slots" value={bar.alwaysShowButtons !== false} onChange={(v) => updateBar({ alwaysShowButtons: v })} />}
                  />
                  <DualRow
                    left={<EuiSlider label="Numero Bottoni" value={Math.round(bar.numIcons ?? 12)} min={1} max={12} onChange={(v) => updateBar({ numIcons: v })} />}
                    right={<EuiSlider label="Numero Righe" value={Math.round(bar.numRows ?? 1)} min={1} max={12} onChange={(v) => updateBar({ numRows: v })} />}
                  />
                  <DualRow
                    left={
                      <EuiDropdown
                        label="Orientamento"
                        value={bar.orientation ?? "horizontal"}
                        options={[
                          { value: "horizontal", label: "Orizzontale" },
                          { value: "vertical", label: "Verticale" },
                        ]}
                        onChange={(v) => updateBar({ orientation: v })}
                      />
                    }
                    right={<EuiToggle label="Reverse Icon Order" value={Boolean(bar.reverseIconOrder)} onChange={(v) => updateBar({ reverseIconOrder: v })} />}
                  />
                  <DualRow
                    left={<EuiSlider label="Button Width (px)" value={Math.round(bar.buttonWidth ?? 36)} min={18} max={64} onChange={(v) => updateBar({ buttonWidth: v })} />}
                    right={<EuiSlider label="Button Height (px)" value={Math.round(bar.buttonHeight ?? 36)} min={18} max={64} onChange={(v) => updateBar({ buttonHeight: v })} />}
                  />
                  <DualRow
                    left={<EuiSlider label="Button Spacing (px)" value={Math.round(bar.buttonPadding ?? 2)} min={0} max={16} onChange={(v) => updateBar({ buttonPadding: v })} />}
                    right={<EuiToggle label="Click-Through (Non cliccabile)" value={Boolean(bar.clickThrough)} onChange={(v) => updateBar({ clickThrough: v })} />}
                  />
                </RowsGroup>

                <SectionHeader title={`${curKey} — Testi, Keybind, Macro & Range`} />
                <RowsGroup>
                  <DualRow
                    left={<EuiToggle label="Hide Keybind Text" value={bar.hideKeybind} onChange={(v) => updateBar({ hideKeybind: v })} />}
                    right={<EuiSlider label="Keybind Font Size" value={Math.round(bar.keybindFontSize ?? 11)} min={7} max={20} disabled={bar.hideKeybind} onChange={(v) => updateBar({ keybindFontSize: v })} />}
                  />
                  <DualRow
                    left={<EuiColorPicker label="Keybind Text Color" value={bar.keybindFontColor ?? { r: 1, g: 1, b: 1 }} disabled={bar.hideKeybind} onChange={(c) => updateBar({ keybindFontColor: c })} />}
                    right={<EuiSlider label="Keybind Offset X" value={bar.keybindOffsetX ?? 0} min={-15} max={15} disabled={bar.hideKeybind} onChange={(v) => updateBar({ keybindOffsetX: v })} />}
                  />
                  <DualRow
                    left={<EuiToggle label="Hide Macro Names" value={bar.hideMacroText !== false} onChange={(v) => updateBar({ hideMacroText: v })} />}
                    right={<EuiSlider label="Macro Font Size" value={Math.round(bar.macroFontSize ?? 10)} min={7} max={18} disabled={bar.hideMacroText !== false} onChange={(v) => updateBar({ macroFontSize: v })} />}
                  />
                  <DualRow
                    left={<EuiSlider label="Charge / Stack Count Size" value={Math.round(bar.countFontSize ?? 11)} min={7} max={20} onChange={(v) => updateBar({ countFontSize: v })} />}
                    right={<EuiSlider label="Cooldown Text Size" value={Math.round(bar.cooldownFontSize ?? 12)} min={8} max={24} onChange={(v) => updateBar({ cooldownFontSize: v })} />}
                  />
                  <DualRow
                    left={<EuiToggle label="Out-Of-Range Coloring" value={Boolean(bar.outOfRangeColoring)} onChange={(v) => updateBar({ outOfRangeColoring: v })} />}
                    right={<EuiColorPicker label="Out-Of-Range Color" value={bar.outOfRangeColor ?? { r: 0.8, g: 0.1, b: 0.1 }} disabled={!bar.outOfRangeColoring} onChange={(c) => updateBar({ outOfRangeColor: c })} />}
                  />
                </RowsGroup>

                <SectionHeader title={`${curKey} — Bordi, Sfondo & Visibilità`} />
                <RowsGroup>
                  <DualRow
                    left={<EuiToggle label="Enable Button Borders" value={bar.borderEnabled !== false} onChange={(v) => updateBar({ borderEnabled: v })} />}
                    right={<EuiDropdown label="Border Texture" value={bar.borderTexture ?? "solid"} options={BORDER_STYLES} disabled={bar.borderEnabled === false} onChange={(v) => updateBar({ borderTexture: v })} />}
                  />
                  <DualRow
                    left={<EuiSlider label="Border Size" value={Math.round(bar.borderSize ?? 1)} min={0} max={5} onChange={(v) => updateBar({ borderSize: v, borderEnabled: v > 0 })} />}
                    right={<EuiToggle label="Class Colored Border" value={bar.borderClassColor} onChange={(v) => updateBar({ borderClassColor: v })} />}
                  />
                  <DualRow
                    left={<EuiColorPicker label="Border Color" value={bar.borderColor ?? { r: 0, g: 0, b: 0 }} disabled={bar.borderClassColor} onChange={(c) => updateBar({ borderColor: c })} />}
                    right={<EuiToggle label="Enable Bar Backdrop" value={Boolean(bar.bgEnabled)} onChange={(v) => updateBar({ bgEnabled: v })} />}
                  />
                  <DualRow
                    left={
                      <EuiDropdown
                        label="Bar Visibility Mode"
                        value={bar.barVisibility ?? "always"}
                        options={[
                          { value: "always", label: "Sempre Visibile" },
                          { value: "combat", label: "Solo In Combattimento" },
                          { value: "mouseover", label: "Solo Mouseover" },
                        ]}
                        onChange={(v) => updateBar({ barVisibility: v, mouseoverEnabled: v === "mouseover" })}
                      />
                    }
                    right={<EuiSlider label="Mouseover Idle Opacity (%)" value={Math.round((bar.mouseoverAlpha ?? 0) * 100)} min={0} max={100} onChange={(v) => updateBar({ mouseoverAlpha: Number((v / 100).toFixed(2)) })} />}
                  />
                  <DualRow
                    left={<EuiToggle label="Only Show In Instances" value={Boolean(bar.visOnlyInstances)} onChange={(v) => updateBar({ visOnlyInstances: v })} />}
                    right={<EuiToggle label="Hide While Mounted" value={Boolean(bar.visHideMounted)} onChange={(v) => updateBar({ visHideMounted: v })} />}
                  />
                  <DualRow
                    left={<EuiToggle label="Hide When No Target" value={Boolean(bar.visHideNoTarget)} onChange={(v) => updateBar({ visHideNoTarget: v })} />}
                    right={<EuiToggle label="Disable Button Tooltips" value={Boolean(bar.disableTooltips)} onChange={(v) => updateBar({ disableTooltips: v })} />}
                  />
                </RowsGroup>
              </>
            )}
          </>
        );
      }

      case "raidframes": {
        const rf = extras.EllesmereUIRaidFrames;
        const setRF = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIRaidFrames", (p) => ({ ...p, ...patch }));
        return (
          <>
            <SectionHeader title="Party & Raid Layout" subtitle="Dimensioni, orientamento e barre salute/risorsa" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiSlider
                    label="Frame Width (px)"
                    value={rf.frameWidth}
                    min={65}
                    max={180}
                    onChange={(v) => setRF({ frameWidth: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Party Frame Height (px)"
                    value={rf.partyFrameHeight}
                    min={24}
                    max={74}
                    onChange={(v) => setRF({ partyFrameHeight: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Horizontal Party Layout"
                    value={rf.partyHorizontal}
                    onChange={(v) => setRF({ partyHorizontal: v })}
                  />
                }
                right={
                  <EuiToggle
                    label="Hide Player In Party"
                    value={rf.partyHideSelf}
                    onChange={(v) => setRF({ partyHideSelf: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiDropdown
                    label="Health Bar Texture"
                    value={rf.healthBarTexture}
                    options={BAR_TEXTURES}
                    onChange={(v) => setRF({ healthBarTexture: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Power Bar Height"
                    value={rf.powerHeight}
                    min={0}
                    max={14}
                    onChange={(v) => setRF({ powerHeight: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Class Colored Health"
                    value={rf.healthClassColored}
                    onChange={(v) => setRF({ healthClassColored: v })}
                  />
                }
                right={
                  <EuiColorPicker
                    label="Custom Health Fill"
                    value={rf.customFillColor}
                    disabled={rf.healthClassColored}
                    onChange={(c) => setRF({ customFillColor: c })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Name Font Size"
                    value={rf.nameFontSize}
                    min={8}
                    max={18}
                    onChange={(v) => setRF({ nameFontSize: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Border Size"
                    value={rf.borderSize}
                    min={0}
                    max={4}
                    onChange={(v) => setRF({ borderSize: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Show Defensive Cooldowns"
                    value={rf.showDefensives}
                    onChange={(v) => setRF({ showDefensives: v })}
                  />
                }
                right={
                  <EuiToggle
                    label="Hide Role Icons In Combat"
                    value={rf.roleIconHideInCombat}
                    onChange={(v) => setRF({ roleIconHideInCombat: v })}
                  />
                }
              />
            </RowsGroup>
          </>
        );
      }

      case "cdm": {
        const cdm = extras.EllesmereUICooldownManager;
        const ess = cdm.cdmBars.bars["0"] ?? Object.values(cdm.cdmBars.bars)[0];
        const util = cdm.cdmBars.bars["1"];
        const updateCdmBar = (barId: string, patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUICooldownManager", (p) => ({
            ...p,
            cdmBars: {
              ...p.cdmBars,
              bars: {
                ...p.cdmBars.bars,
                [barId]: { ...(p.cdmBars.bars[barId] || {}), ...patch },
              },
            },
          }));
        return (
          <>
            <SectionHeader title="Cooldown Manager Global" subtitle="Tracking Cooldown principali, Utility e Buff" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Enable Cooldown Manager"
                    value={cdm.cdmBars.enabled}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUICooldownManager", (p) => ({
                        ...p,
                        cdmBars: { ...p.cdmBars, enabled: v },
                      }))
                    }
                  />
                }
                right={
                  <EuiToggle
                    label="Desaturate Inactive Buffs"
                    value={cdm.cdmBars.desaturateInactiveBuffs}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUICooldownManager", (p) => ({
                        ...p,
                        cdmBars: { ...p.cdmBars, desaturateInactiveBuffs: v },
                      }))
                    }
                  />
                }
              />
            </RowsGroup>

            {ess && (
              <>
                <SectionHeader title="Essential Cooldowns Bar" />
                <RowsGroup>
                  <DualRow
                    left={
                      <EuiSlider
                        label="Icon Size (px)"
                        value={Math.round(ess.iconSize ?? 38)}
                        min={22}
                        max={58}
                        onChange={(v) => updateCdmBar("0", { iconSize: v })}
                      />
                    }
                    right={
                      <EuiSlider
                        label="Icon Spacing (px)"
                        value={Math.round(ess.spacing ?? 4)}
                        min={0}
                        max={12}
                        onChange={(v) => updateCdmBar("0", { spacing: v })}
                      />
                    }
                  />
                  <DualRow
                    left={
                      <EuiDropdown
                        label="Icon Shape"
                        value={ess.iconShape ?? "cropped"}
                        options={[
                          { value: "cropped", label: "Cropped (Rettangolare)" },
                          { value: "square", label: "Square (Quadrata)" },
                          { value: "circle", label: "Circle (Rotonda)" },
                        ]}
                        onChange={(v) => updateCdmBar("0", { iconShape: v })}
                      />
                    }
                    right={
                      <EuiToggle
                        label="Class Colored Border"
                        value={ess.borderClassColor}
                        onChange={(v) => updateCdmBar("0", { borderClassColor: v })}
                      />
                    }
                  />
                  <DualRow
                    left={
                      <EuiToggle
                        label="Show Cooldown Numbers"
                        value={ess.showCooldownText}
                        onChange={(v) => updateCdmBar("0", { showCooldownText: v })}
                      />
                    }
                    right={
                      <EuiToggle
                        label="Enable Utility Row"
                        value={Boolean(util?.enabled)}
                        onChange={(v) => updateCdmBar("1", { enabled: v })}
                      />
                    }
                  />
                </RowsGroup>
              </>
            )}
          </>
        );
      }

      case "resources": {
        const rb = extras.EllesmereUIResourceBars;
        const setPrimary = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIResourceBars", (p) => ({ ...p, primary: { ...p.primary, ...patch } }));
        const setSecondary = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIResourceBars", (p) => ({ ...p, secondary: { ...p.secondary, ...patch } }));
        return (
          <>
            <SectionHeader title="Primary Power Bar" subtitle="Mana, Rage, Energy, Runic Power, Fury" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Enable Primary Bar"
                    value={rb.primary.enabled}
                    onChange={(v) => setPrimary({ enabled: v })}
                  />
                }
                right={
                  <EuiDropdown
                    label="Bar Texture"
                    value={rb.general.barTexture}
                    options={BAR_TEXTURES}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIResourceBars", (p) => ({
                        ...p,
                        general: { ...p.general, barTexture: v },
                      }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Width (px)"
                    value={rb.primary.width}
                    min={120}
                    max={340}
                    onChange={(v) => setPrimary({ width: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Height (px)"
                    value={rb.primary.height}
                    min={6}
                    max={32}
                    onChange={(v) => setPrimary({ height: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Use Class Color"
                    value={rb.primary.classColored}
                    onChange={(v) => setPrimary({ classColored: v })}
                  />
                }
                right={
                  <EuiDropdown
                    label="Power Text Format"
                    value={rb.primary.textFormat}
                    options={[
                      { value: "percent", label: "Percentuale (%)" },
                      { value: "value", label: "Valore Assoluto" },
                      { value: "none", label: "Nascosto" },
                    ]}
                    onChange={(v) => setPrimary({ textFormat: v })}
                  />
                }
              />
            </RowsGroup>

            <SectionHeader title="Secondary Class Resource" subtitle="Combo Points, Holy Power, Soul Shards, Rune" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Enable Secondary Pips"
                    value={rb.secondary.enabled}
                    onChange={(v) => setSecondary({ enabled: v })}
                  />
                }
                right={
                  <EuiToggle
                    label="Class Colored Pips"
                    value={rb.secondary.classColored}
                    onChange={(v) => setSecondary({ classColored: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Pip Width (px)"
                    value={rb.secondary.pipWidth}
                    min={20}
                    max={64}
                    onChange={(v) => setSecondary({ pipWidth: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Pip Height (px)"
                    value={rb.secondary.pipHeight}
                    min={5}
                    max={22}
                    onChange={(v) => setSecondary({ pipHeight: v })}
                  />
                }
              />
            </RowsGroup>
          </>
        );
      }

      case "aurareminders": {
        const ar = extras.EllesmereUIAuraBuffReminders;
        return (
          <>
            <SectionHeader title="Aura & Buff Reminders" subtitle="Avvisi visivi in alto schermo per buff mancanti" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Missing Raid Buffs Reminder"
                    value={ar.raidBuffs.enabled}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIAuraBuffReminders", (p) => ({
                        ...p,
                        raidBuffs: { ...p.raidBuffs, enabled: v },
                      }))
                    }
                  />
                }
                right={
                  <EuiToggle
                    label="Consumables (Flask / Food) Reminder"
                    value={ar.consumables.enabled}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIAuraBuffReminders", (p) => ({
                        ...p,
                        consumables: { ...p.consumables, enabled: v },
                      }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiDropdown
                    label="Reminder Glow Style"
                    value={ar.display.glowType}
                    options={[
                      { value: "pixel", label: "Pixel Glow" },
                      { value: "autocast", label: "Autocast Sparkle" },
                      { value: "none", label: "Nessuno" },
                    ]}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIAuraBuffReminders", (p) => ({
                        ...p,
                        display: { ...p.display, glowType: v },
                      }))
                    }
                  />
                }
                right={
                  <EuiToggle
                    label="Show Label Under Icon"
                    value={ar.display.showUnder}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIAuraBuffReminders", (p) => ({
                        ...p,
                        display: { ...p.display, showUnder: v },
                      }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Label Font Size"
                    value={ar.display.textSize}
                    min={8}
                    max={18}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIAuraBuffReminders", (p) => ({
                        ...p,
                        display: { ...p.display, textSize: v },
                      }))
                    }
                  />
                }
                right={<div />}
              />
            </RowsGroup>
          </>
        );
      }

      case "chat": {
        const ch = extras.EllesmereUIChat.chat;
        const setCh = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIChat", (p) => ({ ...p, chat: { ...p.chat, ...patch } }));
        return (
          <>
            <SectionHeader title="Pannello Chat, Dimensioni & Sfondo" subtitle="Dimensioni finestra, texture, colori sfondo e bordi" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Enable Ellesmere Chat" value={ch.enabled !== false} onChange={(v) => setCh({ enabled: v })} />}
                right={<EuiToggle label="Lock Chat Window Size" value={Boolean(ch.lockChatSize)} onChange={(v) => setCh({ lockChatSize: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Chat Width (px)" value={ch.width ?? 390} min={260} max={560} onChange={(v) => setCh({ width: v })} />}
                right={<EuiSlider label="Chat Height (px)" value={ch.height ?? 175} min={110} max={340} onChange={(v) => setCh({ height: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Background Opacity (%)" value={Math.round((ch.bgAlpha ?? 0.5) * 100)} min={0} max={100} onChange={(v) => setCh({ bgAlpha: Number((v / 100).toFixed(2)) })} />}
                right={
                  <EuiColorPicker
                    label="Background Color"
                    value={{ r: ch.bgR ?? 0.06, g: ch.bgG ?? 0.07, b: ch.bgB ?? 0.09 }}
                    onChange={(c) => setCh({ bgR: c.r, bgG: c.g, bgB: c.b })}
                  />
                }
              />
              <DualRow
                left={<EuiDropdown label="Background Texture" value={ch.bgTexture ?? "none"} options={BAR_TEXTURES} onChange={(v) => setCh({ bgTexture: v })} />}
                right={<EuiToggle label="Extend Background Behind Tabs" value={Boolean(ch.extendBgBehindTabs)} onChange={(v) => setCh({ extendBgBehindTabs: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Hide Panel Borders" value={ch.hideBorders} onChange={(v) => setCh({ hideBorders: v })} />}
                right={<EuiDropdown label="Panel Border Texture" value={ch.panelBorderTexture ?? "solid"} options={BORDER_STYLES} disabled={ch.hideBorders} onChange={(v) => setCh({ panelBorderTexture: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Panel Border Thickness" value={ch.panelBorderThickness ?? 1} min={1} max={5} disabled={ch.hideBorders} onChange={(v) => setCh({ panelBorderThickness: v })} />}
                right={<EuiColorPicker label="Panel Border Color" value={ch.panelBorderColor ?? { r: 0.14, g: 0.16, b: 0.2 }} disabled={ch.hideBorders} onChange={(c) => setCh({ panelBorderColor: c })} />}
              />
              <DualRow
                left={<EuiToggle label="Input Box On Top" value={Boolean(ch.inputOnTop)} onChange={(v) => setCh({ inputOnTop: v })} />}
                right={<EuiToggle label="Force Chat On Screen" value={ch.forceOnScreen !== false} onChange={(v) => setCh({ forceOnScreen: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Font, Messaggi & Cronologia" subtitle="Tipografia, timestamp, dissolvenza idle e persistenza" />
            <RowsGroup>
              <DualRow
                left={<EuiDropdown label="Chat Font" value={ch.font ?? "Gotham Narrow Ultra"} options={FONT_OPTIONS} onChange={(v) => setCh({ font: v })} />}
                right={<EuiDropdown label="Font Outline" value={ch.outlineMode ?? "outline"} options={FONT_OUTLINE_OPTIONS} onChange={(v) => setCh({ outlineMode: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Chat Font Size" value={ch.fontSize ?? 12} min={9} max={20} onChange={(v) => setCh({ fontSize: v })} />}
                right={<EuiToggle label="Class Colored Player Names" value={ch.classColorNames} onChange={(v) => setCh({ classColorNames: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Timestamps [HH:MM]" value={ch.timestampAll} onChange={(v) => setCh({ timestampAll: v })} />}
                right={<EuiToggle label="Abbreviate Channels ([G], [P])" value={ch.abbreviateChannels} onChange={(v) => setCh({ abbreviateChannels: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Persist Chat History Across Reload" value={ch.persistChatHistory !== false} onChange={(v) => setCh({ persistChatHistory: v })} />}
                right={<EuiSlider label="Max Saved Lines" value={ch.persistChatHistoryMaxLines ?? 200} min={50} max={500} step={25} disabled={ch.persistChatHistory === false} onChange={(v) => setCh({ persistChatHistoryMaxLines: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Idle Fade Chat Window" value={Boolean(ch.idleFadeEnabled)} onChange={(v) => setCh({ idleFadeEnabled: v })} />}
                right={<EuiSlider label="Idle Fade Delay (sec)" value={ch.idleFadeDelay ?? 30} min={5} max={120} step={5} disabled={!ch.idleFadeEnabled} onChange={(v) => setCh({ idleFadeDelay: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Idle Fade Strength (%)" value={Math.round((ch.idleFadeStrength ?? 0.5) * 100)} min={10} max={100} disabled={!ch.idleFadeEnabled} onChange={(v) => setCh({ idleFadeStrength: Number((v / 100).toFixed(2)) })} />}
                right={<EuiToggle label="Hide Item Tooltips On Hover" value={Boolean(ch.hideTooltipOnHover)} onChange={(v) => setCh({ hideTooltipOnHover: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Tab della Chat" subtitle="Font, dimensioni, colori e sottolineatura tab attiva" />
            <RowsGroup>
              <DualRow
                left={<EuiDropdown label="Tab Font" value={ch.tabFont ?? "Gotham Narrow Ultra"} options={FONT_OPTIONS} onChange={(v) => setCh({ tabFont: v })} />}
                right={<EuiSlider label="Tab Font Size" value={ch.tabFontSize ?? 10} min={8} max={16} onChange={(v) => setCh({ tabFontSize: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Tab Height (px)" value={ch.tabHeight ?? 22} min={14} max={32} onChange={(v) => setCh({ tabHeight: v })} />}
                right={<EuiSlider label="Tab Spacing (px)" value={ch.tabSpacing ?? 4} min={0} max={16} onChange={(v) => setCh({ tabSpacing: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Active Tab Accent Underline" value={ch.activeUnderline} onChange={(v) => setCh({ activeUnderline: v })} />}
                right={<EuiColorPicker label="Active Underline Color" value={ch.activeUnderlineColor ?? { r: 0.86, g: 0.65, b: 0.5 }} disabled={!ch.activeUnderline} onChange={(c) => setCh({ activeUnderlineColor: c })} />}
              />
              <DualRow
                left={<EuiColorPicker label="Active Tab Font Color" value={ch.tabFontColorActive ?? { r: 1, g: 1, b: 1 }} onChange={(c) => setCh({ tabFontColorActive: c })} />}
                right={<EuiColorPicker label="Inactive Tab Font Color" value={ch.tabFontColor ?? { r: 0.7, g: 0.72, b: 0.78 }} onChange={(c) => setCh({ tabFontColor: c })} />}
              />
              <DualRow
                left={<EuiToggle label="Align Tabs To Panel Edge" value={ch.alignTabsToPanel !== false} onChange={(v) => setCh({ alignTabsToPanel: v })} />}
                right={<EuiToggle label="Active Tab Border" value={Boolean(ch.activeTabBorder)} onChange={(v) => setCh({ activeTabBorder: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Sidebar & Pulsanti Rapidi Chat" subtitle="Icone laterali Copia, Scroll, Guild, Friends, Voice e Portali" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiDropdown
                    label="Sidebar Visibility"
                    value={ch.sidebarVisibility ?? "always"}
                    options={[
                      { value: "always", label: "Sempre Visibile" },
                      { value: "mouseover", label: "Solo Mouseover" },
                      { value: "hidden", label: "Nascosta" },
                    ]}
                    onChange={(v) => setCh({ sidebarVisibility: v })}
                  />
                }
                right={<EuiToggle label="Place Sidebar On Right" value={Boolean(ch.sidebarRight)} onChange={(v) => setCh({ sidebarRight: v })} />}
              />
              <DualRow
                left={<EuiSlider label="Sidebar Icon Scale" value={Number((ch.sidebarIconScale ?? 1).toFixed(1))} min={0.6} max={1.6} step={0.1} onChange={(v) => setCh({ sidebarIconScale: v })} />}
                right={<EuiToggle label="Use Accent Color For Icons" value={ch.iconUseAccent !== false} onChange={(v) => setCh({ iconUseAccent: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Copy Chat Button" value={ch.showCopy !== false} onChange={(v) => setCh({ showCopy: v })} />}
                right={<EuiToggle label="Show Scroll-to-Bottom Button" value={ch.showScroll !== false} onChange={(v) => setCh({ showScroll: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Guild Button" value={ch.showGuild !== false} onChange={(v) => setCh({ showGuild: v })} />}
                right={<EuiToggle label="Show Friends Button" value={ch.showFriends !== false} onChange={(v) => setCh({ showFriends: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Voice Chat Button" value={Boolean(ch.showVoice)} onChange={(v) => setCh({ showVoice: v })} />}
                right={<EuiToggle label="Show Portals / Teleports Button" value={Boolean(ch.showPortals)} onChange={(v) => setCh({ showPortals: v })} />}
              />
            </RowsGroup>
          </>
        );
      }

      case "minimap": {
        const mm = extras.EllesmereUIMinimap.minimap;
        const setMm = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIMinimap", (p) => ({ ...p, minimap: { ...p.minimap, ...patch } }));
        return (
          <>
            <SectionHeader title="Forma, Dimensioni & Bordo Minimap" subtitle="Geometria, rotazione, zoom automatico e colore bordo" />
            <RowsGroup>
              <DualRow
                left={<EuiSlider label="Minimap Size (px)" value={mm.mapSize} min={110} max={260} onChange={(v) => setMm({ mapSize: v })} />}
                right={
                  <EuiDropdown
                    label="Minimap Shape"
                    value={mm.shape}
                    options={[
                      { value: "square", label: "Square (Quadrata EUI)" },
                      { value: "circle", label: "Circle (Rotonda)" },
                    ]}
                    onChange={(v) => setMm({ shape: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiColorPicker
                    label="Border Color"
                    value={{ r: mm.borderR ?? 0.06, g: mm.borderG ?? 0.06, b: mm.borderB ?? 0.08 }}
                    onChange={(c) => setMm({ borderR: c.r, borderG: c.g, borderB: c.b })}
                  />
                }
                right={<EuiSlider label="Border Opacity (%)" value={Math.round((mm.borderA ?? 1) * 100)} min={0} max={100} onChange={(v) => setMm({ borderA: Number((v / 100).toFixed(2)) })} />}
              />
              <DualRow
                left={<EuiToggle label="Mouse Wheel Zoom" value={mm.scrollZoom !== false} onChange={(v) => setMm({ scrollZoom: v })} />}
                right={<EuiSlider label="Auto Zoom-Out Reset (sec, 0=Off)" value={mm.zoomResetSeconds ?? 0} min={0} max={30} onChange={(v) => setMm({ zoomResetSeconds: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Rotate Minimap With Player" value={Boolean(mm.rotateMinimap)} onChange={(v) => setMm({ rotateMinimap: v })} />}
                right={<EuiToggle label="Lock Minimap Position" value={mm.lock !== false} onChange={(v) => setMm({ lock: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Orologio, Zona, Coordinate & FPS" subtitle="Testi informativi sopra, dentro o sotto la minimappa" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Show Clock" value={mm.showClock} onChange={(v) => setMm({ showClock: v })} />}
                right={
                  <EuiDropdown
                    label="Clock Format"
                    value={mm.clockFormat}
                    disabled={!mm.showClock}
                    options={[
                      { value: "24h", label: "24 Ore (21:42)" },
                      { value: "12h", label: "12 Ore (9:42 PM)" },
                    ]}
                    onChange={(v) => setMm({ clockFormat: v })}
                  />
                }
              />
              <DualRow
                left={<EuiToggle label="Clock Inside Minimap" value={mm.clockInside !== false} disabled={!mm.showClock} onChange={(v) => setMm({ clockInside: v })} />}
                right={<EuiSlider label="Clock Scale" value={Number((mm.clockScale ?? 1).toFixed(1))} min={0.7} max={1.5} step={0.1} disabled={!mm.showClock} onChange={(v) => setMm({ clockScale: v })} />}
              />
              <DualRow
                left={
                  <EuiDropdown
                    label="Zone Location Display"
                    value={mm.locationMode}
                    options={[
                      { value: "always", label: "Sempre Visibile" },
                      { value: "mouseover", label: "Solo Mouseover" },
                      { value: "hidden", label: "Nascosta" },
                    ]}
                    onChange={(v) => setMm({ locationMode: v })}
                  />
                }
                right={<EuiToggle label="Show Sub-Zone Name" value={mm.zoneShowSubZone !== false} disabled={mm.locationMode === "hidden"} onChange={(v) => setMm({ zoneShowSubZone: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Coordinates & FPS Below" value={mm.coordsBelow} onChange={(v) => setMm({ coordsBelow: v })} />}
                right={<EuiSlider label="FPS / Coords Text Size" value={mm.fpsTextSize ?? 10} min={8} max={16} onChange={(v) => setMm({ fpsTextSize: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Instance Difficulty (25H / M+)" value={mm.diffTextEnabled} onChange={(v) => setMm({ diffTextEnabled: v })} />}
                right={<EuiSlider label="Difficulty Badge Size" value={mm.diffTextSize ?? 11} min={8} max={18} disabled={!mm.diffTextEnabled} onChange={(v) => setMm({ diffTextSize: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Local Latency (ms)" value={mm.fpsShowLocalMS !== false} onChange={(v) => setMm({ fpsShowLocalMS: v })} />}
                right={<EuiToggle label="Performance Hover Tooltip" value={mm.fpsHoverTooltip !== false} onChange={(v) => setMm({ fpsHoverTooltip: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Pulsanti, Icone & Addon Drawer" subtitle="Mail, Tracking, Crafting Orders, Addon Buttons e Micro Menu" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Hide Mail Icon" value={mm.hideMail} onChange={(v) => setMm({ hideMail: v })} />}
                right={<EuiToggle label="Hide Tracking Button" value={mm.hideTrackingButton} onChange={(v) => setMm({ hideTrackingButton: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Hide Crafting Order Icon" value={Boolean(mm.hideCraftingOrder)} onChange={(v) => setMm({ hideCraftingOrder: v })} />}
                right={<EuiToggle label="Collect / Hide Addon Buttons" value={mm.hideAddonButtons} onChange={(v) => setMm({ hideAddonButtons: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Show Extra Buttons On Mouseover" value={mm.mouseoverExtraBtns !== false} onChange={(v) => setMm({ mouseoverExtraBtns: v })} />}
                right={<EuiToggle label="Show Button Backgrounds" value={mm.btnBackgrounds !== false} onChange={(v) => setMm({ btnBackgrounds: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Custom Button Size" value={Boolean(mm.customBtnSizeEnabled)} onChange={(v) => setMm({ customBtnSizeEnabled: v })} />}
                right={<EuiSlider label="Button Size (px)" value={mm.customBtnSize ?? 22} min={14} max={36} disabled={!mm.customBtnSizeEnabled} onChange={(v) => setMm({ customBtnSize: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Middle-Click Opens Micro Menu" value={mm.openMicroMenuOnMiddleClick !== false} onChange={(v) => setMm({ openMicroMenuOnMiddleClick: v })} />}
                right={<EuiToggle label="Great Vault Extra Tooltip Info" value={mm.greatVaultExtraInfo !== false} onChange={(v) => setMm({ greatVaultExtraInfo: v })} />}
              />
            </RowsGroup>

            <SectionHeader title="Visibilità Condizionale Minimap" subtitle="Nascondi automaticamente in specifiche condizioni di gioco" />
            <RowsGroup>
              <DualRow
                left={<EuiToggle label="Only Show In Instances" value={Boolean(mm.visOnlyInstances)} onChange={(v) => setMm({ visOnlyInstances: v })} />}
                right={<EuiToggle label="Hide While Mounted" value={Boolean(mm.visHideMounted)} onChange={(v) => setMm({ visHideMounted: v })} />}
              />
              <DualRow
                left={<EuiToggle label="Hide When No Target" value={Boolean(mm.visHideNoTarget)} onChange={(v) => setMm({ visHideNoTarget: v })} />}
                right={<EuiToggle label="Hide When No Enemy In Combat" value={Boolean(mm.visHideNoEnemy)} onChange={(v) => setMm({ visHideNoEnemy: v })} />}
              />
            </RowsGroup>
          </>
        );
      }

      case "questtracker": {
        const qt = extras.EllesmereUIQuestTracker.questTracker;
        const setQt = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIQuestTracker", (p) => ({
            ...p,
            questTracker: { ...p.questTracker, ...patch },
          }));
        return (
          <>
            <SectionHeader title="Quest Tracker" subtitle="Stile obiettivi, sfondo e automazioni quest" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiSlider
                    label="Header Font Size"
                    value={qt.headerFontSize}
                    min={9}
                    max={18}
                    onChange={(v) => setQt({ headerFontSize: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Tracker Width (px)"
                    value={qt.width ?? 225}
                    min={180}
                    max={280}
                    onChange={(v) => setQt({ width: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Background Opacity (%)"
                    value={Math.round((qt.bgAlpha ?? 0.35) * 100)}
                    min={0}
                    max={90}
                    onChange={(v) => setQt({ bgAlpha: Number((v / 100).toFixed(2)) })}
                  />
                }
                right={
                  <EuiToggle
                    label="Accent Colored Headers"
                    value={qt.accentHeaders}
                    onChange={(v) => setQt({ accentHeaders: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Auto-Accept Quests"
                    value={qt.autoAccept}
                    onChange={(v) => setQt({ autoAccept: v })}
                  />
                }
                right={
                  <EuiToggle
                    label="Hide In Raid Instances"
                    value={qt.hideInRaidMode}
                    onChange={(v) => setQt({ hideInRaidMode: v })}
                  />
                }
              />
            </RowsGroup>
          </>
        );
      }

      case "damagemeters": {
        const dm = extras.EllesmereUIDamageMeters.dm;
        const setDm = (patch: Record<string, any>) =>
          onUpdateExtras("EllesmereUIDamageMeters", (p) => ({ ...p, dm: { ...p.dm, ...patch } }));
        return (
          <>
            <SectionHeader title="Damage Meters" subtitle="Stile barre DPS/HPS, intestazione e finestra" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiSlider
                    label="Bar Height (px)"
                    value={dm.barHeight}
                    min={14}
                    max={30}
                    onChange={(v) => setDm({ barHeight: v })}
                  />
                }
                right={
                  <EuiSlider
                    label="Bar Spacing (px)"
                    value={dm.barSpacing}
                    min={0}
                    max={6}
                    onChange={(v) => setDm({ barSpacing: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiDropdown
                    label="Bar Texture"
                    value={dm.barTexture}
                    options={BAR_TEXTURES}
                    onChange={(v) => setDm({ barTexture: v })}
                  />
                }
                right={
                  <EuiToggle
                    label="Class Colored Bars"
                    value={dm.showClassColor}
                    onChange={(v) => setDm({ showClassColor: v })}
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Window Background Opacity (%)"
                    value={Math.round((dm.bgAlpha ?? 0.55) * 100)}
                    min={0}
                    max={100}
                    onChange={(v) => setDm({ bgAlpha: Number((v / 100).toFixed(2)) })}
                  />
                }
                right={
                  <EuiSlider
                    label="Font Size"
                    value={dm.leftFontSize}
                    min={8}
                    max={16}
                    onChange={(v) => setDm({ leftFontSize: v, rightFontSize: v })}
                  />
                }
              />
            </RowsGroup>
          </>
        );
      }

      case "databars": {
        const db = extras.EllesmereUIDataBars;
        const bar0 = db.bars[0];
        const mt = extras.EllesmereUIMythicTimer;
        const qol = extras.EllesmereUIQoL;
        return (
          <>
            <SectionHeader title="Bottom Data Info Bar" subtitle="FPS, MS, Gold, Durability, XP e MicroMenu" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Enable Info Bar"
                    value={Boolean(bar0?.enabled)}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIDataBars", (p) => ({
                        ...p,
                        bars: p.bars.map((b, i) => (i === 0 ? { ...b, enabled: v } : b)),
                      }))
                    }
                  />
                }
                right={
                  <EuiSlider
                    label="Bar Thickness (px)"
                    value={bar0?.thickness ?? 26}
                    min={18}
                    max={36}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIDataBars", (p) => ({
                        ...p,
                        bars: p.bars.map((b, i) => (i === 0 ? { ...b, thickness: v } : b)),
                      }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiSlider
                    label="Font Scale (%)"
                    value={bar0?.fontScale ?? 92}
                    min={70}
                    max={130}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIDataBars", (p) => ({
                        ...p,
                        bars: p.bars.map((b, i) => (i === 0 ? { ...b, fontScale: v } : b)),
                      }))
                    }
                  />
                }
                right={
                  <EuiSlider
                    label="Background Opacity (%)"
                    value={Math.round((bar0?.theme?.euiAlpha ?? 0.65) * 100)}
                    min={0}
                    max={100}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIDataBars", (p) => ({
                        ...p,
                        bars: p.bars.map((b, i) =>
                          i === 0
                            ? { ...b, theme: { ...b.theme, euiAlpha: Number((v / 100).toFixed(2)) } }
                            : b
                        ),
                      }))
                    }
                  />
                }
              />
            </RowsGroup>

            <SectionHeader title="Mythic+ Timer" subtitle="Timer chiave, forze nemiche e colori" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Enable Mythic+ Timer"
                    value={mt.enabled}
                    onChange={(v) => onUpdateExtras("EllesmereUIMythicTimer", (p) => ({ ...p, enabled: v }))}
                  />
                }
                right={
                  <EuiToggle
                    label="Show Enemy Forces Bar"
                    value={mt.showEnemyBar}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIMythicTimer", (p) => ({ ...p, showEnemyBar: v }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiColorPicker
                    label="Timer Progress Color"
                    value={mt.timerBarColor}
                    onChange={(c) => onUpdateExtras("EllesmereUIMythicTimer", (p) => ({ ...p, timerBarColor: c }))}
                  />
                }
                right={
                  <EuiColorPicker
                    label="Enemy Forces Color"
                    value={mt.enemyBarColor}
                    onChange={(c) => onUpdateExtras("EllesmereUIMythicTimer", (p) => ({ ...p, enemyBarColor: c }))}
                  />
                }
              />
            </RowsGroup>

            <SectionHeader title="Quality of Life (QoL)" subtitle="Battle Res, Bloodlust e Cursor Cast Circle" />
            <RowsGroup>
              <DualRow
                left={
                  <EuiToggle
                    label="Battle Res Counter"
                    value={qol.battleRes.enabled}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIQoL", (p) => ({ ...p, battleRes: { ...p.battleRes, enabled: v } }))
                    }
                  />
                }
                right={
                  <EuiToggle
                    label="Bloodlust / Heroism Tracker"
                    value={qol.bloodlust.enabled}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIQoL", (p) => ({ ...p, bloodlust: { ...p.bloodlust, enabled: v } }))
                    }
                  />
                }
              />
              <DualRow
                left={
                  <EuiToggle
                    label="Cursor Cast Circle"
                    value={qol.cursor.castCircle}
                    onChange={(v) =>
                      onUpdateExtras("EllesmereUIQoL", (p) => ({ ...p, cursor: { ...p.cursor, castCircle: v } }))
                    }
                  />
                }
                right={<div />}
              />
            </RowsGroup>
          </>
        );
      }
    }
  };

  return (
    <div className="eui-panel-split">
      {/* Pinned Global HUD Preview showing live edits in context */}
      <div className="eui-pinned-dock">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{meta.title}</span>
            <span className="eui-chip">{meta.addon}</span>
            <span className="eui-chip accent">Clicca un altro componente nella schermata per passare subito</span>
          </div>
          <div className="eui-segmented">
            {(
              [
                { id: "world", label: "Azeroth" },
                { id: "raid", label: "Raid" },
                { id: "dark", label: "Scuro" },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                className={`eui-segmented-btn ${backdrop === b.id ? "active" : ""}`}
                onClick={() => onChangeBackdrop(b.id)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ maxWidth: 660, margin: "0 auto" }}>
          <GlobalHudPreview
            ufProfile={ufProfile}
            npProfile={npProfile}
            extras={extras}
            profileGlobals={profileGlobals}
            ufSim={ufSim}
            npSim={npSim}
            resolution={resolution}
            uiScale={uiScale}
            backdrop={backdrop}
            highlightModule={moduleId}
            onSelectModule={onSelectModule}
          />
        </div>
      </div>

      {/* Scrollable Settings */}
      <div className="eui-scroll-body">{renderControls()}</div>
    </div>
  );
};

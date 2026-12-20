import React from "react";
import type { ClientKind, ProfileGlobals } from "../../codec/profileCodec.ts";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSlider,
  EuiToggle,
  RowsGroup,
  SectionHeader,
} from "../../components/eui/Widgets.tsx";
import type { ExtraModulesState } from "../extras/types.ts";
import type { NameplatesProfile, NameplateSimState } from "../nameplates/types.ts";
import { FONT_OPTIONS, FONT_OUTLINE_OPTIONS } from "../unitFrames/catalog.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "../unitFrames/types.ts";
import { GAME_RESOLUTIONS, type GameResolutionKey } from "./displayPresets.ts";
import {
  GlobalHudPreview,
  type HudBackdropKind,
  type HudTargetModule,
} from "./GlobalHudPreview.tsx";

interface Props {
  client: ClientKind;
  onClientChange: (c: ClientKind) => void;
  resolution: GameResolutionKey;
  uiScale: number;
  onChangeResolution: (res: GameResolutionKey) => void;
  onChangeUiScale: (scale: number) => void;
  profileGlobals: ProfileGlobals;
  onUpdateGlobals: (updater: (prev: ProfileGlobals) => ProfileGlobals) => void;
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
  ufSim: PreviewSimulationState;
  npSim: NameplateSimState;
  backdrop: HudBackdropKind;
  onChangeBackdrop: (b: HudBackdropKind) => void;
  onSelectModule: (mod: HudTargetModule) => void;
}

export const GlobalSettingsPanel: React.FC<Props> = ({
  client,
  onClientChange,
  resolution,
  uiScale,
  onChangeResolution,
  onChangeUiScale,
  profileGlobals,
  onUpdateGlobals,
  ufProfile,
  npProfile,
  extras,
  ufSim,
  npSim,
  backdrop,
  onChangeBackdrop,
  onSelectModule,
}) => {
  const resSpec = GAME_RESOLUTIONS[resolution];
  const fonts = profileGlobals.fonts ?? {};
  const dm = profileGlobals.darkMode ?? {};
  const accent = profileGlobals.euiAccent ?? {};

  const setFonts = (patch: Partial<NonNullable<ProfileGlobals["fonts"]>>) =>
    onUpdateGlobals((prev) => ({ ...prev, fonts: { ...(prev.fonts ?? {}), ...patch } }));

  const setDarkMode = (patch: Partial<NonNullable<ProfileGlobals["darkMode"]>>) =>
    onUpdateGlobals((prev) => ({ ...prev, darkMode: { ...(prev.darkMode ?? {}), ...patch } }));

  const setAccent = (patch: Partial<NonNullable<ProfileGlobals["euiAccent"]>>) =>
    onUpdateGlobals((prev) => ({ ...prev, euiAccent: { ...(prev.euiAccent ?? {}), ...patch } }));

  return (
    <div className="eui-panel-split">
      {/* Pinned Global HUD Preview */}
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
            <span style={{ fontSize: 13, fontWeight: 700 }}>Impostazioni Globali EllesmereUI</span>
            <span className="eui-chip">{fonts.global || "Gotham Narrow Ultra"}</span>
            <span className="eui-chip accent">
              {resSpec.shortLabel} • Scale {uiScale.toFixed(2)} • {client === "forever" ? "WoW Forever" : "Retail"}
            </span>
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
            onSelectModule={onSelectModule}
          />
        </div>
      </div>

      {/* Scrollable Global Settings */}
      <div className="eui-scroll-body">
        {/* CLIENT TARGET */}
        <SectionHeader
          title="Client di Gioco (WoW Forever vs Retail)"
          subtitle="Determina il tag client nell'export !EUI_ e i parametri specifici del client"
        />
        <RowsGroup>
          <DualRow
            left={
              <EuiDropdown
                label="Versione WoW Target"
                hint="WoW Forever aggiunge client='forever'; Retail omette il tag"
                value={client}
                options={[
                  { value: "forever", label: "WoW Forever (Classic / TBC / WotLK)" },
                  { value: "retail", label: "WoW Retail (The War Within / Midnight)" },
                ]}
                onChange={(v) => onClientChange(v as ClientKind)}
              />
            }
            right={
              <div className="eui-cell" style={{ fontSize: 11.5, color: "var(--eui-text-dim)", lineHeight: 1.4 }}>
                Gli stili UI sono compatibili tra entrambi i client; solo gli Spell ID del Cooldown Manager vengono
                filtrati automaticamente da EllesmereUI se importati sul client opposto.
              </div>
            }
          />
        </RowsGroup>

        {/* RESOLUTION & UI SCALE */}
        <SectionHeader
          title="Risoluzione Monitor & UI Scale"
          subtitle="Calibrazione pixel-perfect ufficiale EllesmereUI (salvata in meta + data.uiScale)"
        />
        <RowsGroup>
          <DualRow
            left={
              <EuiDropdown
                label="Risoluzione di Gioco"
                hint="Imposta automaticamente lo UI Scale consigliato per quella risoluzione"
                value={resolution}
                options={[
                  { value: "5k", label: "5K Retina (5120×2880)" },
                  { value: "4k", label: "4K UHD (3840×2160) — Default" },
                  { value: "2k", label: "2K QHD (2560×1440)" },
                  { value: "1080p", label: "Full HD (1920×1080)" },
                ]}
                onChange={(v) => onChangeResolution(v as GameResolutionKey)}
              />
            }
            right={
              <EuiSlider
                label="Global UI Scale (ppUIScale)"
                hint={`Consigliato per ${resSpec.shortLabel}: ${resSpec.recommendedScale.toFixed(4)} (${resSpec.recommendedNote})`}
                value={Number(uiScale.toFixed(2))}
                min={0.4}
                max={1.15}
                step={0.01}
                onChange={(v) => onChangeUiScale(v)}
              />
            }
          />
        </RowsGroup>

        {/* GLOBAL FONT & OUTLINE */}
        <SectionHeader
          title="Global Font & Tipografia"
          subtitle="Applicato a tutti i moduli (Unit Frames, Nameplates, Action Bars, Chat, Minimap, Meters...)"
        />
        <RowsGroup>
          <DualRow
            left={
              <EuiDropdown
                label="Global Font"
                hint="Include tutti i 23 font EllesmereUI + 18 font JiberishMedia"
                value={fonts.global || "Gotham Narrow Ultra"}
                options={FONT_OPTIONS}
                onChange={(v) => setFonts({ global: v })}
              />
            }
            right={
              <EuiDropdown
                label="Global Font Outline"
                value={fonts.outlineMode || "outline"}
                options={FONT_OUTLINE_OPTIONS}
                onChange={(v) => setFonts({ outlineMode: v })}
              />
            }
          />
          <DualRow
            left={
              <EuiDropdown
                label="Unit Name Font Override"
                hint="Font specifico opzionale per i nomi delle unità"
                value={fonts.unitNameFont || fonts.global || "Gotham Narrow Ultra"}
                options={FONT_OPTIONS}
                onChange={(v) => setFonts({ unitNameFont: v })}
              />
            }
            right={<div />}
          />
        </RowsGroup>

        {/* GLOBAL DARK MODE & ACCENT */}
        <SectionHeader
          title="Dark Mode & Colore Accent Profilo"
          subtitle="Parametri globali profile.darkMode e profile.euiAccent usati da Bright Fable e temi scuri"
        />
        <RowsGroup>
          <DualRow
            left={
              <EuiColorPicker
                label="Dark Mode Fill Color"
                value={{ r: dm.fillR ?? 0.14, g: dm.fillG ?? 0.14, b: dm.fillB ?? 0.16, a: dm.fillA ?? 1 }}
                onChange={(c) => setDarkMode({ fillR: c.r, fillG: c.g, fillB: c.b })}
              />
            }
            right={
              <EuiColorPicker
                label="Dark Mode Background Color"
                value={{ r: dm.bgR ?? 0.05, g: dm.bgG ?? 0.05, b: dm.bgB ?? 0.06, a: dm.bgA ?? 0.9 }}
                onChange={(c) => setDarkMode({ bgR: c.r, bgG: c.g, bgB: c.b })}
              />
            }
          />
          <DualRow
            left={
              <EuiSlider
                label="Dark Mode Class Darken (%)"
                value={Math.round((dm.classDarken ?? 0.35) * 100)}
                min={0}
                max={100}
                onChange={(v) => setDarkMode({ classDarken: Number((v / 100).toFixed(2)) })}
              />
            }
            right={
              <EuiSlider
                label="Dark Mode Power Darken (%)"
                value={Math.round((dm.powerDarken ?? 0.25) * 100)}
                min={0}
                max={100}
                onChange={(v) => setDarkMode({ powerDarken: Number((v / 100).toFixed(2)) })}
              />
            }
          />
          <DualRow
            left={
              <EuiToggle
                label="Use Class Color as Profile Accent"
                value={Boolean(accent.useClass)}
                onChange={(v) => setAccent({ useClass: v })}
              />
            }
            right={
              <EuiColorPicker
                label="Custom Profile Accent Color"
                disabled={Boolean(accent.useClass)}
                value={accent.custom ?? { r: 0.86, g: 0.65, b: 0.5 }}
                onChange={(c) => setAccent({ custom: c })}
              />
            }
          />
        </RowsGroup>
      </div>
    </div>
  );
};

import React from "react";
import { Monitor, MousePointerClick } from "lucide-react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import type { ExtraModulesState } from "../extras/types.ts";
import type { NameplatesProfile, NameplateSimState } from "../nameplates/types.ts";
import { WOW_CLASSES } from "../unitFrames/catalog.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "../unitFrames/types.ts";
import {
  GlobalHudPreview,
  type HudBackdropKind,
  type HudTargetModule,
} from "./GlobalHudPreview.tsx";
import { GAME_RESOLUTIONS, type GameResolutionKey } from "./displayPresets.ts";

interface Props {
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
  profileGlobals?: ProfileGlobals;
  ufSim: PreviewSimulationState;
  npSim: NameplateSimState;
  resolution: GameResolutionKey;
  uiScale: number;
  onChangeResolution: (res: GameResolutionKey) => void;
  onChangeUiScale: (scale: number) => void;
  backdrop: HudBackdropKind;
  onChangeBackdrop: (b: HudBackdropKind) => void;
  onUfSimChange: (patch: Partial<PreviewSimulationState>) => void;
  onSelectModule: (mod: HudTargetModule) => void;
}

const MODULE_SHORTCUTS: Array<{ id: HudTargetModule; label: string }> = [
  { id: "unitframes", label: "Unit Frames" },
  { id: "nameplates", label: "Nameplates" },
  { id: "actionbars", label: "Action Bars" },
  { id: "raidframes", label: "Raid & Party" },
  { id: "cdm", label: "Cooldowns" },
  { id: "resources", label: "Resource Bars" },
  { id: "aurareminders", label: "Aura Reminders" },
  { id: "chat", label: "Chat" },
  { id: "minimap", label: "Minimap" },
  { id: "questtracker", label: "Quest Tracker" },
  { id: "damagemeters", label: "Damage Meters" },
  { id: "databars", label: "Data Bars & M+" },
];

export const InGameOverviewPanel: React.FC<Props> = ({
  ufProfile,
  npProfile,
  extras,
  profileGlobals,
  ufSim,
  npSim,
  resolution,
  uiScale,
  onChangeResolution,
  onChangeUiScale,
  backdrop,
  onChangeBackdrop,
  onUfSimChange,
  onSelectModule,
}) => {
  const resSpec = GAME_RESOLUTIONS[resolution];

  return (
    <div className="eui-scroll-content">
      <div className="eui-content-inner" style={{ maxWidth: 1180, display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
            padding: "12px 14px",
            borderRadius: 8,
            background: "var(--eui-bg-elevated)",
            border: "1px solid var(--eui-border-strong)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="eui-preview-badge">
              <Monitor size={14} />
              Vista In-Game — Tutti i Componenti
            </span>
            <span className="eui-chip accent">
              <MousePointerClick size={11} />
              Clicca su qualsiasi elemento della UI per aprirne la configurazione
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <select
              className="eui-select sm"
              value={ufSim.playerClass}
              onChange={(e) => onUfSimChange({ playerClass: e.target.value })}
              title="Classe Giocatore"
            >
              {Object.entries(WOW_CLASSES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name}
                </option>
              ))}
            </select>

            <div className="eui-segmented">
              {(
                [
                  { id: "world", label: "Azeroth 3D" },
                  { id: "raid", label: "Raid Boss 3D" },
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
        </div>

        {/* Resolution & UI Scale Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            padding: "10px 14px",
            borderRadius: 8,
            background: "var(--eui-bg-elevated)",
            border: "1px solid var(--eui-border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--eui-text)" }}>
              Risoluzione Schermo:
            </span>
            <div className="eui-segmented">
              {(["5k", "4k", "2k", "1080p"] as GameResolutionKey[]).map((key) => {
                const r = GAME_RESOLUTIONS[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`eui-segmented-btn ${resolution === key ? "active" : ""}`}
                    onClick={() => onChangeResolution(key)}
                    title={`${r.label} — Scale consigliato: ${r.recommendedScale.toFixed(4)}`}
                  >
                    {r.shortLabel}
                  </button>
                );
              })}
            </div>
            <span className="eui-chip">
              {resSpec.width}×{resSpec.height} • {resSpec.recommendedNote}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--eui-text)" }}>
              UI Scale:
            </span>
            <input
              type="range"
              min={0.4}
              max={1.0}
              step={0.01}
              value={uiScale}
              onChange={(e) => onChangeUiScale(Number(e.target.value))}
              style={{ width: 110, accentColor: "var(--eui-accent)" }}
            />
            <span
              style={{
                fontFamily: "monospace",
                fontSize: 12,
                fontWeight: 700,
                color: "var(--eui-accent)",
                minWidth: 42,
              }}
            >
              {uiScale.toFixed(2)}
            </span>
            {resSpec.quickScales.map((qs) => {
              const active = Math.abs(uiScale - qs.value) < 0.008;
              return (
                <button
                  key={qs.label}
                  type="button"
                  className={`eui-quick-pill ${active ? "active" : ""}`}
                  style={
                    active
                      ? {
                          borderColor: "var(--eui-accent)",
                          color: "var(--eui-accent)",
                          background: "rgba(var(--eui-accent-rgb), 0.14)",
                        }
                      : undefined
                  }
                  onClick={() => onChangeUiScale(qs.value)}
                >
                  {qs.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Interactive 16:9 In-Game Screen */}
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
          interactive={true}
          onSelectModule={onSelectModule}
        />

        {/* Quick Module Jump Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
            padding: "10px 12px",
            borderRadius: 7,
            background: "var(--eui-bg-elevated)",
            border: "1px solid var(--eui-border)",
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--eui-text-dim)", marginRight: 4 }}>
            Configura rapido:
          </span>
          {MODULE_SHORTCUTS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="eui-quick-pill"
              onClick={() => onSelectModule(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

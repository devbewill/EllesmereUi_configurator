import React, { useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { WOW_CLASSES } from "./catalog.ts";
import { UnitFrameRenderer } from "./UnitFramePreview.tsx";
import type { UnitFramePreset } from "./presets.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "./types.ts";

interface Props {
  builtInPresets: UnitFramePreset[];
  customPresets: UnitFramePreset[];
  activePresetId: string | null;
  currentUF: UnitFramesProfile;
  currentGlobals: ProfileGlobals;
  sim: PreviewSimulationState;
  onSimChange: (patch: Partial<PreviewSimulationState>) => void;
  onApplyPreset: (preset: UnitFramePreset) => void;
  onCreatePreset: (meta: { name: string; description: string; tag: string }) => void;
  onDuplicatePreset: (preset: UnitFramePreset) => void;
  onUpdatePresetMeta: (id: string, meta: { name: string; description: string; tag: string }) => void;
  onOverwritePresetWithCurrent: (id: string) => void;
  onDeletePreset: (id: string) => void;
}

export const PresetGalleryPanel: React.FC<Props> = ({
  builtInPresets,
  customPresets,
  activePresetId,
  sim,
  onSimChange,
  onApplyPreset,
  onCreatePreset,
  onDuplicatePreset,
  onUpdatePresetMeta,
  onOverwritePresetWithCurrent,
  onDeletePreset,
}) => {
  const [darkStage, setDarkStage] = useState(false);
  const [showTarget, setShowTarget] = useState(false);

  // Create / Edit dialog state
  const [editorMode, setEditorMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [tagInput, setTagInput] = useState("Custom");

  const openCreateModal = () => {
    setEditorMode("create");
    setEditingId(null);
    setNameInput("");
    setDescInput("");
    setTagInput("Custom");
  };

  const openEditModal = (preset: UnitFramePreset) => {
    setEditorMode("edit");
    setEditingId(preset.id);
    setNameInput(preset.name);
    setDescInput(preset.description);
    setTagInput(preset.tag);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    if (editorMode === "create") {
      onCreatePreset({
        name: trimmed,
        description: descInput.trim() || "Preset personalizzato creato nella Web App.",
        tag: tagInput.trim() || "Custom",
      });
    } else if (editorMode === "edit" && editingId) {
      onUpdatePresetMeta(editingId, {
        name: trimmed,
        description: descInput.trim(),
        tag: tagInput.trim() || "Custom",
      });
    }
    setEditorMode(null);
  };

  const renderCard = (preset: UnitFramePreset) => {
    const isActive = activePresetId === preset.id;
    const presetGlobals: ProfileGlobals = {
      fonts: preset.fonts,
      darkMode: preset.darkMode,
      customColors: preset.customColors,
    };
    const cardSim: PreviewSimulationState = {
      ...sim,
      jiberishIconPack: preset.jiberishIconPack ?? "none",
    };

    return (
      <div key={preset.id} className={`eui-preset-card ${isActive ? "active" : ""}`}>
        {/* Card Top Header */}
        <div className="eui-preset-card-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <span className="eui-preset-card-title">{preset.name}</span>
              <span className="eui-preset-tag">{preset.tag}</span>
              {preset.builtIn ? (
                <span className="eui-preset-tag muted">Built-in</span>
              ) : (
                <span className="eui-preset-tag custom">Personale</span>
              )}
            </div>
            <p className="eui-preset-card-desc">{preset.description}</p>
          </div>
          <span className="eui-preset-font-badge">{preset.fonts.global}</span>
        </div>

        {/* Live Rendered Unit Frame Preview inside Card */}
        <div className={`eui-preset-preview-box ${darkStage ? "dark-canvas" : ""}`}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28, flexWrap: "wrap" }}>
            <UnitFrameRenderer
              unitKey="player"
              profile={preset.profile}
              profileGlobals={presetGlobals}
              sim={cardSim}
              scale={showTarget ? 0.78 : 0.92}
              compact
            />
            {showTarget && (
              <UnitFrameRenderer
                unitKey="target"
                profile={preset.profile}
                profileGlobals={presetGlobals}
                sim={cardSim}
                scale={0.78}
                compact
              />
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="eui-preset-card-actions">
          <button
            type="button"
            className={`eui-btn sm ${isActive ? "primary" : "primary"}`}
            onClick={() => onApplyPreset(preset)}
          >
            {isActive ? <Check size={12} /> : <Sparkles size={12} />}
            {isActive ? "Attivo — Riapplica" : "Applica Stile"}
          </button>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              className="eui-btn sm"
              title="Duplica questo stile come nuovo preset modificabile"
              onClick={() => onDuplicatePreset(preset)}
            >
              <Copy size={12} />
              Duplica
            </button>

            {!preset.builtIn && (
              <>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Sovrascrivi questo preset con la configurazione attuale"
                  onClick={() => onOverwritePresetWithCurrent(preset.id)}
                >
                  <RefreshCw size={12} />
                  Aggiorna
                </button>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Modifica nome e descrizione"
                  onClick={() => openEditModal(preset)}
                >
                  <Edit3 size={12} />
                </button>
                <button
                  type="button"
                  className="eui-btn sm danger"
                  title="Elimina preset"
                  onClick={() => onDeletePreset(preset.id)}
                >
                  <Trash2 size={12} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="eui-scroll-content">
      <div className="eui-content-inner" style={{ maxWidth: 1080 }}>
        {/* Top Banner & Controls */}
        <div className="eui-presets-topbar">
          <div>
            <h2 style={{ margin: "0 0 3px", fontSize: 17, fontWeight: 700 }}>
              Galleria Preset Unit Frames
            </h2>
            <div style={{ fontSize: 12, color: "var(--eui-text-dim)" }}>
              <strong>Bright Fable</strong> + 5 nuovi stili con font <strong>Gotham Narrow Ultra</strong> pronti da applicare ed esportare in WoW, più i tuoi preset personalizzati salvati in locale.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--eui-text-dim)" }}>
              <span>Classe</span>
              <select
                className="eui-inline-select"
                value={sim.playerClass}
                onChange={(e) => onSimChange({ playerClass: e.target.value })}
              >
                {Object.entries(WOW_CLASSES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={`eui-mini-chip ${showTarget ? "active" : ""}`}
              onClick={() => setShowTarget((v) => !v)}
            >
              Player + Target
            </button>

            <button
              type="button"
              className={`eui-mini-chip ${darkStage ? "active" : ""}`}
              onClick={() => setDarkStage((v) => !v)}
            >
              {darkStage ? "Sfondo Scuro" : "Sfondo Chiaro"}
            </button>

            <button type="button" className="eui-btn primary" onClick={openCreateModal}>
              <Plus size={14} />
              Salva Config come Nuovo Preset
            </button>
          </div>
        </div>

        {/* User Custom Presets Section */}
        <div className="eui-section-header" style={{ marginTop: 14 }}>
          <div>
            <span className="eui-section-title">I TUOI PRESET SALVATI ({customPresets.length})</span>
            <span className="eui-section-sub" style={{ marginLeft: 10 }}>
              Modificabili, aggiornabili ed eliminabili
            </span>
          </div>
        </div>

        {customPresets.length === 0 ? (
          <div className="eui-empty-presets">
            <div>
              Non hai ancora salvato preset personalizzati. Modifica il tuo layout in <strong>Main Frames</strong> oppure
              clicca <strong>Duplica</strong> su uno stile qui sotto, poi salva la tua creazione!
            </div>
            <button type="button" className="eui-btn sm primary" onClick={openCreateModal}>
              <Plus size={12} />
              Crea il tuo primo Preset
            </button>
          </div>
        ) : (
          <div className="eui-presets-grid">{customPresets.map(renderCard)}</div>
        )}

        {/* Built-in Presets */}
        <div className="eui-section-header" style={{ marginTop: 22 }}>
          <div>
            <span className="eui-section-title">BRIGHT FABLE + 5 STILI CURATI</span>
            <span className="eui-section-sub" style={{ marginLeft: 10 }}>
              Font: Gotham Narrow Ultra • 100% esportabili su WoW
            </span>
          </div>
        </div>

        <div className="eui-presets-grid">{builtInPresets.map(renderCard)}</div>
      </div>

      {/* Create / Edit Preset Modal */}
      {editorMode && (
        <div className="eui-modal-backdrop" onClick={() => setEditorMode(null)}>
          <div className="eui-modal" style={{ width: "min(480px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <div className="eui-modal-header">
              <span style={{ fontSize: 15, fontWeight: 700 }}>
                {editorMode === "create" ? "Salva Configurazione come Nuovo Preset" : "Modifica Dettagli Preset"}
              </span>
              <button type="button" className="eui-btn sm" onClick={() => setEditorMode(null)}>
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleSaveEditor} className="eui-modal-body">
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Nome Preset *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  className="eui-text-input"
                  style={{ width: "100%", height: 34 }}
                  placeholder="es. Holy Paladin M+ Clean"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Tag / Categoria</label>
                <input
                  type="text"
                  className="eui-text-input"
                  style={{ width: "100%", height: 34 }}
                  placeholder="es. Raid, M+, PvP, Forever..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Descrizione</label>
                <textarea
                  className="eui-textarea"
                  style={{ minHeight: 74, fontFamily: "var(--eui-font)", fontSize: 12 }}
                  placeholder="Breve nota sullo stile o classe per cui l'hai pensato..."
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                <button type="button" className="eui-btn" onClick={() => setEditorMode(null)}>
                  Annulla
                </button>
                <button type="submit" className="eui-btn primary">
                  <Check size={13} />
                  {editorMode === "create" ? "Salva Preset" : "Salva Modifiche"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

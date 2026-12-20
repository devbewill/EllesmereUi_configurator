import React, { useMemo, useState } from "react";
import { Check, Copy, Pencil, Plus, Save, Sparkles, Trash2, X } from "lucide-react";
import type { ClientKind, ProfileGlobals } from "../../codec/profileCodec.ts";
import { NameplatePresetMiniPreview } from "./NameplatePreview.tsx";
import {
  getBuiltInNameplatePresets,
  loadCustomNameplatePresets,
  saveCustomNameplatePresets,
  type NameplatePreset,
} from "./presets.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  client: ClientKind;
  currentProfile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  activePresetId: string | null;
  onApplyPreset: (preset: NameplatePreset) => void;
}

export const NameplatePresetGalleryPanel: React.FC<Props> = ({
  client,
  currentProfile,
  profileGlobals,
  activePresetId,
  onApplyPreset,
}) => {
  const builtIns = useMemo(() => getBuiltInNameplatePresets(client), [client]);
  const [customs, setCustoms] = useState<NameplatePreset[]>(() => loadCustomNameplatePresets());
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formTags, setFormTags] = useState("Custom, Nameplates");
  const [formAccent, setFormAccent] = useState("#A66335");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const persist = (next: NameplatePreset[]) => {
    setCustoms(next);
    saveCustomNameplatePresets(next);
  };

  const openCreateModal = (source?: NameplatePreset) => {
    setModalMode("create");
    setEditingId(null);
    setFormName(source ? `${source.name} (Copia)` : "Mio Stile Nameplates");
    setFormDesc(
      source
        ? source.description
        : "Configurazione personalizzata delle Nameplates salvata dallo stato corrente."
    );
    setFormTags(source ? source.tags.join(", ") : "Custom, Forever");
    setFormAccent(source ? source.accentHex : "#A66335");
  };

  const openEditModal = (preset: NameplatePreset) => {
    setModalMode("edit");
    setEditingId(preset.id);
    setFormName(preset.name);
    setFormDesc(preset.description);
    setFormTags(preset.tags.join(", "));
    setFormAccent(preset.accentHex);
  };

  const handleSaveModal = () => {
    const cleanName = formName.trim() || "Preset Nameplates";
    const tags = formTags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const activeFont = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";

    if (modalMode === "create") {
      const created: NameplatePreset = {
        id: `np-custom-${Date.now()}`,
        name: cleanName,
        author: "Rog Ness • Custom",
        description: formDesc.trim() || "Preset personalizzato Nameplates.",
        tags: tags.length > 0 ? tags : ["Custom"],
        accentHex: formAccent,
        font: activeFont,
        builtIn: false,
        createdAt: Date.now(),
        profile: structuredClone(currentProfile),
      };
      persist([created, ...customs]);
      onApplyPreset(created);
      showToast(`Preset "${cleanName}" salvato!`);
    } else if (modalMode === "edit" && editingId) {
      const next = customs.map((c) =>
        c.id === editingId
          ? {
              ...c,
              name: cleanName,
              description: formDesc.trim(),
              tags: tags.length > 0 ? tags : ["Custom"],
              accentHex: formAccent,
            }
          : c
      );
      persist(next);
      showToast(`Preset "${cleanName}" aggiornato.`);
    }
    setModalMode(null);
  };

  const handleOverwriteWithCurrent = (preset: NameplatePreset) => {
    const activeFont = profileGlobals?.fonts?.global || "Gotham Narrow Ultra";
    const next = customs.map((c) =>
      c.id === preset.id ? { ...c, font: activeFont, profile: structuredClone(currentProfile) } : c
    );
    persist(next);
    showToast(`"${preset.name}" sovrascritto con le Nameplates correnti.`);
  };

  const handleDelete = (preset: NameplatePreset) => {
    persist(customs.filter((c) => c.id !== preset.id));
    showToast(`Preset "${preset.name}" eliminato.`);
  };

  const handleDuplicate = (preset: NameplatePreset) => {
    const copy: NameplatePreset = {
      ...structuredClone(preset),
      id: `np-custom-${Date.now()}`,
      name: `${preset.name} (Copia)`,
      author: "Rog Ness • Custom",
      builtIn: false,
      createdAt: Date.now(),
    };
    persist([copy, ...customs]);
    showToast(`Duplicato "${preset.name}" nei tuoi preset personalizzati.`);
  };

  const renderCard = (preset: NameplatePreset) => {
    const isActive = activePresetId === preset.id;
    const totalW = 150 + (preset.profile.healthBarWidth ?? 6);
    return (
      <div
        key={preset.id}
        className={`eui-preset-card ${isActive ? "active" : ""}`}
        style={{ "--preset-accent": preset.accentHex } as React.CSSProperties}
      >
        <NameplatePresetMiniPreview profile={preset.profile} font={preset.font} />

        <div className="eui-preset-body">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: preset.accentHex,
                  flexShrink: 0,
                }}
              />
              <span className="eui-preset-title">{preset.name}</span>
            </div>
            <span className="eui-preset-meta">
              {totalW}×{preset.profile.healthBarHeight}px
            </span>
          </div>

          <div className="eui-preset-author">{preset.author} • {preset.font}</div>
          <p className="eui-preset-desc">{preset.description}</p>

          <div className="eui-preset-tags">
            {preset.tags.map((t) => (
              <span key={t} className="eui-preset-tag">
                {t}
              </span>
            ))}
          </div>

          <div className="eui-preset-actions">
            <button
              type="button"
              className={`eui-btn sm ${isActive ? "primary" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => {
                onApplyPreset(preset);
                showToast(`Applicato stile "${preset.name}"!`);
              }}
            >
              {isActive ? <Check size={12} /> : <Sparkles size={12} />}
              {isActive ? "Attivo" : "Applica Stile"}
            </button>

            <button
              type="button"
              className="eui-btn sm"
              title="Duplica nei tuoi preset"
              onClick={() => handleDuplicate(preset)}
            >
              <Copy size={12} />
            </button>

            {!preset.builtIn && (
              <>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Sovrascrivi con configurazione attuale"
                  onClick={() => handleOverwriteWithCurrent(preset)}
                >
                  <Save size={12} />
                </button>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Modifica nome e descrizione"
                  onClick={() => openEditModal(preset)}
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Elimina preset"
                  onClick={() => handleDelete(preset)}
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
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "14px 16px",
          borderRadius: 8,
          background: "var(--eui-surface)",
          border: "1px solid var(--eui-border)",
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--eui-text)" }}>
            Preset Stili Nameplates
          </div>
          <div style={{ fontSize: 12, color: "var(--eui-text-dim)", marginTop: 2 }}>
            Scegli tra <strong>Bright Fable</strong> + 5 stili curati con font{" "}
            <code>Gotham Narrow Ultra</code>, oppure salva e gestisci i tuoi preset personalizzati.
          </div>
        </div>

        <button type="button" className="eui-btn primary" onClick={() => openCreateModal()}>
          <Plus size={14} />
          Salva Configurazione Corrente
        </button>
      </div>

      {toast && (
        <div className="eui-alert success" style={{ padding: "8px 12px" }}>
          <Check size={14} />
          <span>{toast}</span>
        </div>
      )}

      {customs.length > 0 && (
        <div>
          <div className="eui-section-title" style={{ marginBottom: 10 }}>
            I Tuoi Preset Salvati ({customs.length})
          </div>
          <div className="eui-preset-grid">{customs.map(renderCard)}</div>
        </div>
      )}

      <div>
        <div className="eui-section-title" style={{ marginBottom: 10 }}>
          Stili Curati ({builtIns.length})
        </div>
        <div className="eui-preset-grid">{builtIns.map(renderCard)}</div>
      </div>

      {modalMode && (
        <div className="eui-modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="eui-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="eui-modal-header">
              <span style={{ fontSize: 14, fontWeight: 700 }}>
                {modalMode === "create" ? "Nuovo Preset Nameplates" : "Modifica Preset Nameplates"}
              </span>
              <button type="button" className="eui-btn sm" onClick={() => setModalMode(null)}>
                <X size={13} />
              </button>
            </div>
            <div className="eui-modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                <span style={{ fontWeight: 600 }}>Nome Preset</span>
                <input
                  type="text"
                  className="eui-text-input"
                  style={{ width: "100%" }}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                <span style={{ fontWeight: 600 }}>Descrizione</span>
                <textarea
                  className="eui-textarea"
                  style={{ minHeight: 72 }}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </label>

              <div style={{ display: "flex", gap: 12 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, flex: 1 }}>
                  <span style={{ fontWeight: 600 }}>Tag (separati da virgola)</span>
                  <input
                    type="text"
                    className="eui-text-input"
                    style={{ width: "100%" }}
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                  <span style={{ fontWeight: 600 }}>Colore Accent</span>
                  <input
                    type="color"
                    value={formAccent}
                    onChange={(e) => setFormAccent(e.target.value)}
                    style={{ width: 48, height: 32, border: "1px solid var(--eui-border)", borderRadius: 4 }}
                  />
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
                <button type="button" className="eui-btn" onClick={() => setModalMode(null)}>
                  Annulla
                </button>
                <button type="button" className="eui-btn primary" onClick={handleSaveModal}>
                  <Save size={13} />
                  Salva Preset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

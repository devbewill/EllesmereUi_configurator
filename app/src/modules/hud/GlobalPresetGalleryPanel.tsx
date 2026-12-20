import React, { useMemo, useState } from "react";
import { Check, Copy, Pencil, Plus, Save, Sparkles, Trash2, X } from "lucide-react";
import type { ClientKind, ProfileGlobals } from "../../codec/profileCodec.ts";
import type { ExtraModulesState } from "../extras/types.ts";
import type { NameplatesProfile, NameplateSimState } from "../nameplates/types.ts";
import type { PreviewSimulationState, UnitFramesProfile } from "../unitFrames/types.ts";
import { GlobalHudPreview, type HudBackdropKind } from "./GlobalHudPreview.tsx";
import {
  getBuiltInGlobalPresets,
  loadCustomGlobalPresets,
  saveCustomGlobalPresets,
  type GlobalUiPreset,
} from "./globalPresets.ts";

interface Props {
  client: ClientKind;
  ufProfile: UnitFramesProfile;
  npProfile: NameplatesProfile;
  extras: ExtraModulesState;
  profileGlobals?: ProfileGlobals;
  ufSim: PreviewSimulationState;
  npSim: NameplateSimState;
  resolution: import("./displayPresets.ts").GameResolutionKey;
  uiScale: number;
  backdrop: HudBackdropKind;
  onChangeBackdrop: (b: HudBackdropKind) => void;
  activePresetId: string | null;
  onApplyGlobalPreset: (preset: GlobalUiPreset) => void;
}

export const GlobalPresetGalleryPanel: React.FC<Props> = ({
  client,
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
  activePresetId,
  onApplyGlobalPreset,
}) => {
  const builtIns = useMemo(() => getBuiltInGlobalPresets(client), [client]);
  const [customs, setCustoms] = useState<GlobalUiPreset[]>(() => loadCustomGlobalPresets());
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formTags, setFormTags] = useState("Full UI, Custom");
  const [formAccent, setFormAccent] = useState("#A66335");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const persist = (next: GlobalUiPreset[]) => {
    setCustoms(next);
    saveCustomGlobalPresets(next);
  };

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setFormName("Mio Profilo Completo");
    setFormDesc("Configurazione globale salvata (Unit Frames, Nameplates, Action Bars, Raid, Chat, Minimap...).");
    setFormTags("Full UI, Rog Ness");
    setFormAccent("#A66335");
  };

  const openEditModal = (preset: GlobalUiPreset) => {
    setModalMode("edit");
    setEditingId(preset.id);
    setFormName(preset.name);
    setFormDesc(preset.description);
    setFormTags(preset.tags.join(", "));
    setFormAccent(preset.accentHex);
  };

  const handleSaveModal = () => {
    const cleanName = formName.trim() || "Preset Completo";
    const tags = formTags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (modalMode === "create") {
      const created: GlobalUiPreset = {
        id: `global-custom-${Date.now()}`,
        name: cleanName,
        author: "Rog Ness • Custom",
        description: formDesc.trim() || "Preset UI completo.",
        tags: tags.length > 0 ? tags : ["Full UI"],
        accentHex: formAccent,
        builtIn: false,
        createdAt: Date.now(),
        fonts: structuredClone(profileGlobals?.fonts ?? { global: "Gotham Narrow Ultra", outlineMode: "outline" }),
        darkMode: profileGlobals?.darkMode ? structuredClone(profileGlobals.darkMode) : undefined,
        customColors: profileGlobals?.customColors ? structuredClone(profileGlobals.customColors) : undefined,
        jiberishIconPack: ufSim.jiberishIconPack,
        ufProfile: structuredClone(ufProfile),
        npProfile: structuredClone(npProfile),
        extras: structuredClone(extras),
      };
      persist([created, ...customs]);
      onApplyGlobalPreset(created);
      showToast(`Preset globale "${cleanName}" salvato!`);
    } else if (modalMode === "edit" && editingId) {
      persist(
        customs.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: cleanName,
                description: formDesc.trim(),
                tags: tags.length > 0 ? tags : ["Full UI"],
                accentHex: formAccent,
              }
            : c
        )
      );
      showToast(`Preset "${cleanName}" aggiornato.`);
    }
    setModalMode(null);
  };

  const handleOverwrite = (preset: GlobalUiPreset) => {
    persist(
      customs.map((c) =>
        c.id === preset.id
          ? {
              ...c,
              fonts: structuredClone(
                profileGlobals?.fonts ?? { global: "Gotham Narrow Ultra", outlineMode: "outline" }
              ),
              darkMode: profileGlobals?.darkMode ? structuredClone(profileGlobals.darkMode) : undefined,
              customColors: profileGlobals?.customColors ? structuredClone(profileGlobals.customColors) : undefined,
              ufProfile: structuredClone(ufProfile),
              npProfile: structuredClone(npProfile),
              extras: structuredClone(extras),
            }
          : c
      )
    );
    showToast(`"${preset.name}" sovrascritto con tutta la UI attuale.`);
  };

  const handleDuplicate = (preset: GlobalUiPreset) => {
    const dup: GlobalUiPreset = {
      ...structuredClone(preset),
      id: `global-custom-${Date.now()}`,
      name: `${preset.name} (Copia)`,
      author: "Rog Ness • Custom",
      builtIn: false,
      createdAt: Date.now(),
    };
    persist([dup, ...customs]);
    showToast(`Duplicato "${preset.name}" nei tuoi preset.`);
  };

  const handleDelete = (preset: GlobalUiPreset) => {
    persist(customs.filter((c) => c.id !== preset.id));
    showToast(`Preset "${preset.name}" eliminato.`);
  };

  const renderCard = (preset: GlobalUiPreset) => {
    const isActive = activePresetId === preset.id;
    const presetGlobals: ProfileGlobals = {
      fonts: preset.fonts,
      darkMode: preset.darkMode,
      customColors: preset.customColors,
    };

    return (
      <div
        key={preset.id}
        className={`eui-preset-card ${isActive ? "active" : ""}`}
        style={{ "--preset-accent": preset.accentHex } as React.CSSProperties}
      >
        {/* LIVE GLOBAL IN-GAME HUD MINIATURE PREVIEW */}
        <div style={{ padding: 10, paddingBottom: 0 }}>
          <GlobalHudPreview
            ufProfile={preset.ufProfile}
            npProfile={preset.npProfile}
            extras={preset.extras}
            profileGlobals={presetGlobals}
            ufSim={{ ...ufSim, jiberishIconPack: preset.jiberishIconPack ?? "none" }}
            npSim={npSim}
            resolution={resolution}
            uiScale={uiScale}
            backdrop={backdrop}
            interactive={false}
            compact={true}
          />
        </div>

        <div className="eui-preset-body">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: preset.accentHex,
                  flexShrink: 0,
                }}
              />
              <span className="eui-preset-title">{preset.name}</span>
            </div>
            <span className="eui-preset-font-badge">{preset.fonts.global || "Gotham Narrow Ultra"}</span>
          </div>

          <div className="eui-preset-author">{preset.author} • Tutti i 12 moduli sincronizzati</div>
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
                onApplyGlobalPreset(preset);
                showToast(`Applicato stile globale "${preset.name}" a tutta la UI!`);
              }}
            >
              {isActive ? <Check size={12} /> : <Sparkles size={12} />}
              {isActive ? "Stile Attivo" : "Applica a Tutta la UI"}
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
                  title="Sovrascrivi con la UI attuale"
                  onClick={() => handleOverwrite(preset)}
                >
                  <Save size={12} />
                </button>
                <button
                  type="button"
                  className="eui-btn sm"
                  title="Modifica dettagli"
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
    <div className="eui-scroll-content">
      <div className="eui-content-inner" style={{ maxWidth: 1220, display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Header */}
        <div className="eui-presets-topbar">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--eui-text)" }}>
              Preset Stili Globali — Anteprima Schermata di Gioco
            </div>
            <div style={{ fontSize: 12, color: "var(--eui-text-dim)", marginTop: 3 }}>
              Ogni preset mostra la <strong>vista globale in-game</strong> (Unit Frames, Nameplates, Action Bars,
              Party, Cooldowns, Chat, Minimap, Quest Tracker e Damage Meters).
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div className="eui-segmented">
              {(
                [
                  { id: "world", label: "Azeroth 3D" },
                  { id: "raid", label: "Raid 3D" },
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

            <button type="button" className="eui-btn primary" onClick={openCreateModal}>
              <Plus size={14} />
              Salva UI Corrente come Preset
            </button>
          </div>
        </div>

        {toast && (
          <div className="eui-alert success">
            <Check size={14} />
            <span>{toast}</span>
          </div>
        )}

        {customs.length > 0 && (
          <div>
            <div className="eui-section-title" style={{ marginBottom: 10 }}>
              I Tuoi Preset Completi ({customs.length})
            </div>
            <div className="eui-presets-grid">{customs.map(renderCard)}</div>
          </div>
        )}

        <div>
          <div className="eui-section-title" style={{ marginBottom: 10 }}>
            Stili Completi Curati ({builtIns.length})
          </div>
          <div className="eui-presets-grid">{builtIns.map(renderCard)}</div>
        </div>

        {/* Create / Edit Modal */}
        {modalMode && (
          <div className="eui-modal-backdrop" onClick={() => setModalMode(null)}>
            <div className="eui-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div className="eui-modal-header">
                <span style={{ fontSize: 14, fontWeight: 700 }}>
                  {modalMode === "create" ? "Salva Nuovo Preset Globale" : "Modifica Preset Globale"}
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
                    <span style={{ fontWeight: 600 }}>Accent</span>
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
    </div>
  );
};

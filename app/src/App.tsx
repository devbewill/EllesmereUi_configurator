import React, { useEffect, useState } from "react";
import {
  Upload,
  Download,
  HeartPulse,
  ShieldAlert,
  LayoutGrid,
  Users,
  Timer,
  Sliders,
  Sparkles,
  Crosshair,
  RotateCcw,
  Palette,
  Layers,
  MessageSquare,
  Sun,
  Moon,
  Wand2,
  Monitor,
  Compass,
  ScrollText,
  BarChart3,
  Gauge,
  Settings,
} from "lucide-react";
import type { ClientKind, DecodedEllesmerePayload, ProfileGlobals } from "./codec/profileCodec.ts";
import { EUI_THEMES } from "./modules/unitFrames/catalog.ts";
import { createUnitFramesDefaults, mergeWithDefaults } from "./modules/unitFrames/defaults.ts";
import { MainFramesPanel } from "./modules/unitFrames/MainFramesPanel.tsx";
import { BossFramesPanel } from "./modules/unitFrames/BossFramesPanel.tsx";
import { MiniFramesPanel } from "./modules/unitFrames/MiniFramesPanel.tsx";
import { AuraBarsPanel } from "./modules/unitFrames/AuraBarsPanel.tsx";
import { UnlockCanvas } from "./modules/unitFrames/UnlockCanvas.tsx";
import { PresetGalleryPanel } from "./modules/unitFrames/PresetGalleryPanel.tsx";
import {
  BUILTIN_PRESETS,
  loadCustomPresets,
  saveCustomPresets,
  type UnitFramePreset,
} from "./modules/unitFrames/presets.ts";
import { createNameplatesDefaults, mergeNameplatesWithDefaults } from "./modules/nameplates/defaults.ts";
import { defaultNameplateSimState } from "./modules/nameplates/NameplatePreview.tsx";
import { NameplatesWorkspace } from "./modules/nameplates/NameplatesWorkspace.tsx";
import type { NameplatePreset } from "./modules/nameplates/presets.ts";
import type {
  NameplatesProfile,
  NameplatesSubPage,
  NameplateSimState,
} from "./modules/nameplates/types.ts";
import { createExtraModulesDefaults, mergeExtraModulesWithDefaults } from "./modules/extras/defaults.ts";
import { ExtraModuleEditor } from "./modules/extras/ExtraModuleEditor.tsx";
import type { ExtraModuleId, ExtraModulesState } from "./modules/extras/types.ts";
import type { HudBackdropKind, HudTargetModule } from "./modules/hud/GlobalHudPreview.tsx";
import { InGameOverviewPanel } from "./modules/hud/InGameOverviewPanel.tsx";
import { GlobalSettingsPanel } from "./modules/hud/GlobalSettingsPanel.tsx";
import {
  GAME_RESOLUTIONS,
  detectResolutionKey,
  type GameResolutionKey,
} from "./modules/hud/displayPresets.ts";
import { GlobalPresetGalleryPanel } from "./modules/hud/GlobalPresetGalleryPanel.tsx";
import {
  getBuiltInGlobalPresets,
  loadCustomGlobalPresets,
  type GlobalUiPreset,
} from "./modules/hud/globalPresets.ts";
import { ImportExportModal } from "./components/ImportExportModal.tsx";
import type {
  EUIThemeKey,
  FramePosition,
  MainUnitKey,
  MiniUnitKey,
  PreviewSimulationState,
  UnitFramesProfile,
  UnitFramesSubPage,
} from "./modules/unitFrames/types.ts";

type ActiveModule = "hud" | "presets" | "global" | "unitframes" | "nameplates" | ExtraModuleId;

const INITIAL_SIM: PreviewSimulationState = {
  playerClass: "PALADIN",
  hpPercent: 78,
  powerPercent: 86,
  absorbPercent: 0,
  healAbsorbPercent: 0,
  inCombat: true,
  casting: true,
  uninterruptible: false,
  targetReaction: "hostile",
  targetClassification: "elite",
  comboPoints: 4,
  threatPercent: 92,
  jiberishIconPack: "none",
};

const EXTRA_SIDEBAR_ITEMS: Array<{ id: ExtraModuleId; label: string; icon: React.ComponentType<any> }> = [
  { id: "actionbars", label: "Action Bars", icon: LayoutGrid },
  { id: "raidframes", label: "Raid & Party Frames", icon: Users },
  { id: "cdm", label: "Cooldown Manager", icon: Timer },
  { id: "resources", label: "Resource Bars", icon: Sliders },
  { id: "aurareminders", label: "Aura Reminders", icon: Sparkles },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "minimap", label: "Minimap", icon: Compass },
  { id: "questtracker", label: "Quest Tracker", icon: ScrollText },
  { id: "damagemeters", label: "Damage Meters", icon: BarChart3 },
  { id: "databars", label: "Data Bars & M+", icon: Gauge },
];

export const App: React.FC = () => {
  const [client, setClient] = useState<ClientKind>("forever");
  const [colorMode, setColorMode] = useState<"light" | "dark">("light");
  const [theme, setTheme] = useState<EUIThemeKey>("EllesmereUI Forever");
  const [activeModule, setActiveModule] = useState<ActiveModule>("hud");
  const [presetCategory, setPresetCategory] = useState<"global" | "unitframes" | "nameplates">("global");
  const [hudBackdrop, setHudBackdrop] = useState<HudBackdropKind>("world");
  const [resolution, setResolution] = useState<GameResolutionKey>("4k");
  const [uiScale, setUiScale] = useState<number>(GAME_RESOLUTIONS["4k"].recommendedScale);
  const [ufPage, setUfPage] = useState<UnitFramesSubPage>("main");
  const [npPage, setNpPage] = useState<NameplatesSubPage>("display");

  const [basePayload, setBasePayload] = useState<DecodedEllesmerePayload | null>(null);
  const [profileGlobals, setProfileGlobals] = useState<ProfileGlobals>({
    fonts: { global: "Gotham Narrow Ultra", outlineMode: "outline" },
  });
  const [baselineUF, setBaselineUF] = useState<UnitFramesProfile>(() => createUnitFramesDefaults("forever"));
  const [ufProfile, setUfProfile] = useState<UnitFramesProfile>(() => createUnitFramesDefaults("forever"));
  const [baselineNP, setBaselineNP] = useState<NameplatesProfile>(() => createNameplatesDefaults("forever"));
  const [npProfile, setNpProfile] = useState<NameplatesProfile>(() => createNameplatesDefaults("forever"));
  const [baselineExtras, setBaselineExtras] = useState<ExtraModulesState>(() => createExtraModulesDefaults());
  const [extras, setExtras] = useState<ExtraModulesState>(() => createExtraModulesDefaults());
  const [npSim, setNpSim] = useState<NameplateSimState>(() => defaultNameplateSimState());
  const [activeGlobalPresetId, setActiveGlobalPresetId] = useState<string | null>(null);
  const [activeNpPresetId, setActiveNpPresetId] = useState<string | null>(null);
  const [sim, setSim] = useState<PreviewSimulationState>(INITIAL_SIM);

  const [ioModalOpen, setIoModalOpen] = useState(false);
  const [ioModalTab, setIoModalTab] = useState<"import" | "export" | "diff">("import");
  const [toast, setToast] = useState<string | null>(null);

  const [customPresets, setCustomPresets] = useState<UnitFramePreset[]>(() => loadCustomPresets());
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  useEffect(() => {
    saveCustomPresets(customPresets);
  }, [customPresets]);

  // Sync light/dark mode and accent variables
  useEffect(() => {
    document.documentElement.setAttribute("data-color-mode", colorMode);
    const t = EUI_THEMES[theme];
    const isLight = colorMode === "light";
    document.documentElement.style.setProperty("--eui-accent", isLight ? t.lightAccent : t.accent);
    document.documentElement.style.setProperty("--eui-accent-rgb", isLight ? t.lightAccentRgb : t.accentRgb);
  }, [theme, colorMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleChangeResolution = (nextRes: GameResolutionKey) => {
    const spec = GAME_RESOLUTIONS[nextRes];
    setResolution(nextRes);
    setUiScale(spec.recommendedScale);
    showToast(`Risoluzione ${spec.label} • UI Scale impostato a ${spec.recommendedScale.toFixed(2)}`);
  };

  const handleImportSuccess = (payload: DecodedEllesmerePayload) => {
    setBasePayload(payload);
    if (payload.meta?.screenH) {
      const detRes = detectResolutionKey(payload.meta.screenH);
      setResolution(detRes);
      if (typeof payload.meta.euiScale === "number" && payload.meta.euiScale >= 0.4 && payload.meta.euiScale <= 1.15) {
        setUiScale(Number(payload.meta.euiScale.toFixed(4)));
      }
    }
    setProfileGlobals(payload.profileGlobals ?? { fonts: { global: "Gotham Narrow Ultra", outlineMode: "outline" } });
    const merged = mergeWithDefaults(createUnitFramesDefaults(client), payload.unitFramesRaw);
    setBaselineUF(structuredClone(merged));
    setUfProfile(merged);
    const mergedNP = mergeNameplatesWithDefaults(payload.nameplatesRaw, client);
    setBaselineNP(structuredClone(mergedNP));
    setNpProfile(mergedNP);
    const mergedEx = mergeExtraModulesWithDefaults(payload.extraAddonsRaw);
    setBaselineExtras(structuredClone(mergedEx));
    setExtras(mergedEx);
    setActivePresetId(null);
    setActiveNpPresetId(null);
    setActiveGlobalPresetId(null);
    if (payload.meta?.class) {
      setSim((prev) => ({ ...prev, playerClass: payload.meta!.class! }));
      setNpSim((prev) => ({ ...prev, playerClass: payload.meta!.class! }));
    } else if (payload.profileGlobals?.customColors?.class?.PALADIN) {
      setSim((prev) => ({ ...prev, playerClass: "PALADIN", hpPercent: 100, powerPercent: 100, targetReaction: "friendly" }));
      setNpSim((prev) => ({ ...prev, playerClass: "PALADIN" }));
    }
    const fontInfo = payload.profileGlobals?.fonts?.global ? ` • Font: ${payload.profileGlobals.fonts.global}` : "";
    showToast(`Profilo "${payload.profileName}" caricato (${payload.addonNames.length} moduli${fontInfo})`);
  };

  const updateFonts = (patch: { global?: string; outlineMode?: string }) => {
    setProfileGlobals((prev) => ({
      ...prev,
      fonts: { ...(prev.fonts ?? {}), ...patch },
    }));
  };

  const updateRoot = (patch: Record<string, any>) => {
    setUfProfile((prev) => ({ ...prev, ...patch }));
  };

  const updateUnit = (unit: MainUnitKey | MiniUnitKey | "boss", patch: Record<string, any>) => {
    setUfProfile((prev) => ({
      ...prev,
      [unit]: { ...(prev[unit] ?? {}), ...patch },
    }));
  };

  const updateAuraBars = (patch: Record<string, any>) => {
    setUfProfile((prev) => ({
      ...prev,
      playerAuraBars: { ...(prev.playerAuraBars ?? {}), ...patch },
    }));
  };

  const updatePosition = (key: string, pos: FramePosition) => {
    setUfProfile((prev) => ({
      ...prev,
      positions: { ...(prev.positions ?? {}), [key]: pos },
    }));
  };

  const updateExtras = <K extends keyof ExtraModulesState>(
    addonKey: K,
    updater: (prev: ExtraModulesState[K]) => ExtraModulesState[K]
  ) => {
    setExtras((prev) => ({
      ...prev,
      [addonKey]: updater(prev[addonKey]),
    }));
  };

  const copyUnitToOthers = (src: MainUnitKey, targets: MainUnitKey[]) => {
    setUfProfile((prev) => {
      const srcData = prev[src] ?? {};
      const next = { ...prev };
      const sharedStyleKeys = [
        "frameWidth",
        "healthHeight",
        "powerHeight",
        "powerPosition",
        "healthBarOpacity",
        "powerBarOpacity",
        "healthClassColored",
        "customBgColor",
        "bgClassColored",
        "borderTexture",
        "borderSize",
        "borderColor",
        "borderClassColored",
        "borderGradientEnabled",
        "borderGradientColor",
        "portraitStyle",
        "portraitMode",
        "classThemeStyle",
        "detachedPortraitShape",
        "leftTextSize",
        "rightTextSize",
        "centerTextSize",
        "castbarHeight",
        "castbarFillColor",
        "castbarClassColored",
        "buffSize",
        "debuffSize",
        "auraBorderTexture",
      ];
      for (const t of targets) {
        const dst = { ...(next[t] ?? {}) };
        for (const k of sharedStyleKeys) {
          if (srcData[k] !== undefined) dst[k] = structuredClone(srcData[k]);
        }
        next[t] = dst;
      }
      return next;
    });
    showToast(`Stile di ${src.toUpperCase()} applicato a ${targets.join(" & ").toUpperCase()}`);
  };

  const updateNameplates = (patch: Partial<NameplatesProfile>) => {
    setNpProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleApplyGlobalPreset = (preset: GlobalUiPreset) => {
    setUfProfile(structuredClone(preset.ufProfile));
    setNpProfile(structuredClone(preset.npProfile));
    setExtras(structuredClone(preset.extras));
    setProfileGlobals((prev) => ({
      ...prev,
      fonts: structuredClone(preset.fonts),
      darkMode: preset.darkMode ? structuredClone(preset.darkMode) : prev.darkMode,
      customColors: preset.customColors ? structuredClone(preset.customColors) : prev.customColors,
    }));
    setSim((prev) => ({
      ...prev,
      jiberishIconPack: preset.jiberishIconPack ?? "none",
    }));
    setActiveGlobalPresetId(preset.id);
    showToast(`Preset globale "${preset.name}" applicato a tutti i moduli!`);
  };

  const handleApplyNpPreset = (preset: NameplatePreset) => {
    setNpProfile(structuredClone(preset.profile));
    setProfileGlobals((prev) => ({
      ...prev,
      fonts: { ...(prev.fonts ?? {}), global: preset.font },
    }));
    setActiveNpPresetId(preset.id);
    showToast(`Preset Nameplates "${preset.name}" applicato!`);
  };

  const handleResetDefaults = () => {
    if (activeModule === "nameplates") {
      const freshNP = createNameplatesDefaults(client);
      setNpProfile(freshNP);
      setActiveNpPresetId(null);
      if (!basePayload) setBaselineNP(structuredClone(freshNP));
      showToast(`Nameplates resettate ai default ${client === "forever" ? "WoW Forever" : "Retail"}`);
      return;
    }
    if (activeModule === "unitframes") {
      const fresh = createUnitFramesDefaults(client);
      setUfProfile(fresh);
      setActivePresetId(null);
      if (!basePayload) setBaselineUF(structuredClone(fresh));
      showToast(`Unit Frames resettati ai default ${client === "forever" ? "WoW Forever" : "Retail"}`);
      return;
    }
    const freshUF = createUnitFramesDefaults(client);
    const freshNP = createNameplatesDefaults(client);
    const freshEx = createExtraModulesDefaults();
    setUfProfile(freshUF);
    setNpProfile(freshNP);
    setExtras(freshEx);
    setActiveGlobalPresetId(null);
    if (!basePayload) {
      setBaselineUF(structuredClone(freshUF));
      setBaselineNP(structuredClone(freshNP));
      setBaselineExtras(structuredClone(freshEx));
    }
    showToast("Tutti i moduli sono stati resettati ai default EllesmereUI.");
  };

  const handleApplyPreset = (preset: UnitFramePreset) => {
    setUfProfile(structuredClone(preset.profile));
    setProfileGlobals((prev) => ({
      ...prev,
      fonts: structuredClone(preset.fonts),
      darkMode: preset.darkMode ? structuredClone(preset.darkMode) : prev.darkMode,
      customColors: preset.customColors ? structuredClone(preset.customColors) : prev.customColors,
    }));
    setSim((prev) => ({
      ...prev,
      jiberishIconPack: preset.jiberishIconPack ?? "none",
    }));
    setActivePresetId(preset.id);
    showToast(`Preset Unit Frames "${preset.name}" applicato!`);
  };

  const handleCreatePreset = (meta: { name: string; description: string; tag: string }) => {
    const now = Date.now();
    const created: UnitFramePreset = {
      id: `custom-${now}-${Math.random().toString(36).slice(2, 7)}`,
      name: meta.name,
      description: meta.description,
      tag: meta.tag,
      builtIn: false,
      createdAt: now,
      updatedAt: now,
      profile: structuredClone(ufProfile),
      fonts: structuredClone(profileGlobals.fonts ?? { global: "Gotham Narrow Ultra", outlineMode: "outline" }),
      darkMode: profileGlobals.darkMode ? structuredClone(profileGlobals.darkMode) : undefined,
      customColors: profileGlobals.customColors ? structuredClone(profileGlobals.customColors) : undefined,
      jiberishIconPack: sim.jiberishIconPack,
    };
    setCustomPresets((prev) => [created, ...prev]);
    setActivePresetId(created.id);
    showToast(`Nuovo preset "${created.name}" salvato!`);
  };

  const handleDuplicatePreset = (preset: UnitFramePreset) => {
    const now = Date.now();
    const dup: UnitFramePreset = {
      ...structuredClone(preset),
      id: `custom-${now}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${preset.name} (Copia)`,
      builtIn: false,
      createdAt: now,
      updatedAt: now,
    };
    setCustomPresets((prev) => [dup, ...prev]);
    showToast(`Preset duplicato come "${dup.name}"`);
  };

  const handleUpdatePresetMeta = (id: string, meta: { name: string; description: string; tag: string }) => {
    setCustomPresets((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...meta, updatedAt: Date.now() } : p))
    );
    showToast(`Preset "${meta.name}" aggiornato`);
  };

  const handleOverwritePresetWithCurrent = (id: string) => {
    const target = customPresets.find((p) => p.id === id);
    if (!target) return;
    setCustomPresets((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              updatedAt: Date.now(),
              profile: structuredClone(ufProfile),
              fonts: structuredClone(profileGlobals.fonts ?? { global: "Gotham Narrow Ultra", outlineMode: "outline" }),
              darkMode: profileGlobals.darkMode ? structuredClone(profileGlobals.darkMode) : undefined,
              customColors: profileGlobals.customColors ? structuredClone(profileGlobals.customColors) : undefined,
              jiberishIconPack: sim.jiberishIconPack,
            }
          : p
      )
    );
    setActivePresetId(id);
    showToast(`Configurazione attuale salvata nel preset "${target.name}"!`);
  };

  const handleDeletePreset = (id: string) => {
    const target = customPresets.find((p) => p.id === id);
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
    if (activePresetId === id) setActivePresetId(null);
    if (target) showToast(`Preset "${target.name}" eliminato`);
  };

  const handleHudSelectModule = (mod: HudTargetModule) => {
    setActiveModule(mod);
    if (mod === "unitframes") setUfPage("main");
    if (mod === "nameplates") setNpPage("display");
  };

  const isExtraModule = (m: ActiveModule): m is ExtraModuleId =>
    EXTRA_SIDEBAR_ITEMS.some((it) => it.id === m);

  const globalPresetCount = getBuiltInGlobalPresets(client).length + loadCustomGlobalPresets().length;

  return (
    <div className="eui-app-shell">
      {/* Top Bar */}
      <header className="eui-topbar">
        <div className="eui-brand">
          <img src="/media/logo-full-thin.png" alt="EllesmereUI" className="eui-brand-logo" />
          <span className="eui-brand-badge">
            {client === "forever" ? "WoW Forever" : "Retail"} • Web
          </span>
        </div>

        <div className="eui-topbar-center">
          <div className="eui-profile-pill">
            <span className="eui-profile-dot" />
            <span>
              Profilo: <strong>{basePayload ? basePayload.profileName : "Rog Ness UI"}</strong>
            </span>
            {basePayload && (
              <span style={{ color: "var(--eui-text-dim)", fontSize: 11 }}>
                ({basePayload.kind === "fullaccount" ? "Full Account" : "Profile"} • {basePayload.addonNames.length} moduli)
              </span>
            )}
          </div>

          <div
            className="eui-profile-pill"
            style={{ gap: 6, padding: "3px 8px" }}
            title="Risoluzione di gioco e UI Scale esportato in WoW"
          >
            <select
              className="eui-inline-select"
              value={resolution}
              onChange={(e) => handleChangeResolution(e.target.value as GameResolutionKey)}
              style={{ fontWeight: 700, fontSize: 11 }}
            >
              <option value="5k">5K (5120×2880)</option>
              <option value="4k">4K (3840×2160)</option>
              <option value="2k">2K (2560×1440)</option>
              <option value="1080p">1080p (1920×1080)</option>
            </select>
            <span style={{ color: "var(--eui-text-dim)", fontSize: 11 }}>Scale</span>
            <input
              type="number"
              min={0.4}
              max={1.15}
              step={0.01}
              value={Number(uiScale.toFixed(2))}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n)) setUiScale(Math.max(0.4, Math.min(1.15, n)));
              }}
              style={{
                width: 48,
                padding: "1px 4px",
                borderRadius: 3,
                border: "1px solid var(--eui-border-strong)",
                background: "var(--eui-bg-elevated)",
                color: "var(--eui-accent)",
                fontFamily: "monospace",
                fontWeight: 700,
                fontSize: 11,
                textAlign: "center",
              }}
            />
          </div>
        </div>

        <div className="eui-topbar-actions">
          {activeModule !== "hud" && (
            <button
              type="button"
              className="eui-btn"
              onClick={() => setActiveModule("hud")}
              title="Torna alla schermata di gioco globale con tutti i componenti"
            >
              <Monitor size={13} />
              Vista In-Game
            </button>
          )}
          <button
            type="button"
            className="eui-btn"
            onClick={() => setColorMode((m) => (m === "light" ? "dark" : "light"))}
            title={colorMode === "light" ? "Passa alla modalità Dark" : "Passa alla modalità Light"}
          >
            {colorMode === "light" ? <Moon size={13} /> : <Sun size={13} />}
            {colorMode === "light" ? "Dark" : "Light"}
          </button>
          <button
            type="button"
            className="eui-btn"
            onClick={() => {
              setIoModalTab("import");
              setIoModalOpen(true);
            }}
          >
            <Upload size={13} />
            Importa
          </button>
          <button
            type="button"
            className="eui-btn primary"
            onClick={() => {
              setIoModalTab("export");
              setIoModalOpen(true);
            }}
          >
            <Download size={13} />
            Esporta !EUI_
          </button>
        </div>
      </header>

      <div className="eui-body">
        {/* Left Sidebar mirroring /eui in-game */}
        <aside className="eui-sidebar">
          {/* Top-level separated block: Preset Stili + Vista In-Game */}
          <div className="eui-sidebar-presets-block">
            <div className="eui-sidebar-group-label">Stili &amp; Anteprima</div>
            <button
              type="button"
              className={`eui-sidebar-item ${activeModule === "presets" ? "active" : ""}`}
              onClick={() => setActiveModule("presets")}
            >
              <span className="eui-sidebar-item-left">
                <Wand2 size={15} className="eui-sidebar-icon" />
                <span>Preset Stili</span>
              </span>
              <span className="eui-sidebar-tag next">{globalPresetCount}</span>
            </button>
            <button
              type="button"
              className={`eui-sidebar-item ${activeModule === "hud" ? "active" : ""}`}
              onClick={() => setActiveModule("hud")}
            >
              <span className="eui-sidebar-item-left">
                <Monitor size={15} className="eui-sidebar-icon" />
                <span>Vista In-Game</span>
              </span>
              <span className="eui-sidebar-tag next">Live</span>
            </button>
            <button
              type="button"
              className={`eui-sidebar-item ${activeModule === "global" ? "active" : ""}`}
              onClick={() => setActiveModule("global")}
            >
              <span className="eui-sidebar-item-left">
                <Settings size={15} className="eui-sidebar-icon" />
                <span>Impostazioni Globali</span>
              </span>
              <span className="eui-sidebar-tag next">Font/Scale</span>
            </button>
          </div>

          <div className="eui-sidebar-divider" />

          <div className="eui-sidebar-group-label">Componenti Modificabili</div>

          <button
            type="button"
            className={`eui-sidebar-item ${activeModule === "unitframes" ? "active" : ""}`}
            onClick={() => {
              setActiveModule("unitframes");
              if (ufPage === "presets") setUfPage("main");
            }}
          >
            <span className="eui-sidebar-item-left">
              <HeartPulse size={15} className="eui-sidebar-icon" />
              <span>Unit Frames</span>
            </span>
          </button>

          <button
            type="button"
            className={`eui-sidebar-item ${activeModule === "nameplates" ? "active" : ""}`}
            onClick={() => {
              setActiveModule("nameplates");
              if (npPage === "presets") setNpPage("display");
            }}
          >
            <span className="eui-sidebar-item-left">
              <ShieldAlert size={15} className="eui-sidebar-icon" />
              <span>Nameplates</span>
            </span>
          </button>

          {EXTRA_SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`eui-sidebar-item ${activeModule === id ? "active" : ""}`}
              onClick={() => setActiveModule(id)}
            >
              <span className="eui-sidebar-item-left">
                <Icon size={14} className="eui-sidebar-icon" />
                <span>{label}</span>
              </span>
            </button>
          ))}

          {/* Sidebar Footer: Client, Theme & Reset */}
          <div className="eui-sidebar-footer">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--eui-text-dim)" }}>
              <span>Client WoW</span>
              <select
                className="eui-inline-select"
                value={client}
                onChange={(e) => setClient(e.target.value as ClientKind)}
              >
                <option value="forever">WoW Forever</option>
                <option value="retail">WoW Retail</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--eui-text-dim)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Palette size={12} /> Tema UI
              </span>
              <select
                className="eui-inline-select"
                value={theme}
                onChange={(e) => setTheme(e.target.value as EUIThemeKey)}
              >
                {Object.entries(EUI_THEMES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="eui-btn sm"
                style={{ flex: 1 }}
                onClick={handleResetDefaults}
                title="Ripristina i parametri di default di EllesmereUI"
              >
                <RotateCcw size={12} />
                Reset Default
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="eui-main">
          {activeModule === "hud" ? (
            <InGameOverviewPanel
              ufProfile={ufProfile}
              npProfile={npProfile}
              extras={extras}
              profileGlobals={profileGlobals}
              ufSim={sim}
              npSim={npSim}
              resolution={resolution}
              uiScale={uiScale}
              onChangeResolution={handleChangeResolution}
              onChangeUiScale={setUiScale}
              backdrop={hudBackdrop}
              onChangeBackdrop={setHudBackdrop}
              onUfSimChange={(patch) => {
                setSim((p) => ({ ...p, ...patch }));
                if (patch.playerClass) setNpSim((p) => ({ ...p, playerClass: patch.playerClass! }));
              }}
              onSelectModule={handleHudSelectModule}
            />
          ) : activeModule === "global" ? (
            <GlobalSettingsPanel
              client={client}
              onClientChange={setClient}
              resolution={resolution}
              uiScale={uiScale}
              onChangeResolution={handleChangeResolution}
              onChangeUiScale={setUiScale}
              profileGlobals={profileGlobals}
              onUpdateGlobals={setProfileGlobals}
              ufProfile={ufProfile}
              npProfile={npProfile}
              extras={extras}
              ufSim={sim}
              npSim={npSim}
              backdrop={hudBackdrop}
              onChangeBackdrop={setHudBackdrop}
              onSelectModule={handleHudSelectModule}
            />
          ) : activeModule === "presets" ? (
            <>
              <div className="eui-page-header">
                <div className="eui-tabs">
                  <button
                    type="button"
                    className={`eui-tab ${presetCategory === "global" ? "active" : ""}`}
                    onClick={() => setPresetCategory("global")}
                  >
                    <Monitor size={13} />
                    Preset Globali (Schermata Intera)
                  </button>
                  <button
                    type="button"
                    className={`eui-tab ${presetCategory === "unitframes" ? "active" : ""}`}
                    onClick={() => setPresetCategory("unitframes")}
                  >
                    <HeartPulse size={13} />
                    Solo Unit Frames ({BUILTIN_PRESETS.length + customPresets.length})
                  </button>
                  <button
                    type="button"
                    className={`eui-tab ${presetCategory === "nameplates" ? "active" : ""}`}
                    onClick={() => setPresetCategory("nameplates")}
                  >
                    <ShieldAlert size={13} />
                    Solo Nameplates
                  </button>
                </div>

                <div style={{ paddingBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="eui-btn sm"
                    onClick={() => setActiveModule("hud")}
                  >
                    Apri Vista In-Game &rarr;
                  </button>
                </div>
              </div>

              {presetCategory === "global" ? (
                <GlobalPresetGalleryPanel
                  client={client}
                  ufProfile={ufProfile}
                  npProfile={npProfile}
                  extras={extras}
                  profileGlobals={profileGlobals}
                  ufSim={sim}
                  npSim={npSim}
                  resolution={resolution}
                  uiScale={uiScale}
                  backdrop={hudBackdrop}
                  onChangeBackdrop={setHudBackdrop}
                  activePresetId={activeGlobalPresetId}
                  onApplyGlobalPreset={handleApplyGlobalPreset}
                />
              ) : presetCategory === "unitframes" ? (
                <PresetGalleryPanel
                  builtInPresets={BUILTIN_PRESETS}
                  customPresets={customPresets}
                  activePresetId={activePresetId}
                  currentUF={ufProfile}
                  currentGlobals={profileGlobals}
                  sim={sim}
                  onSimChange={(patch) => setSim((p) => ({ ...p, ...patch }))}
                  onApplyPreset={handleApplyPreset}
                  onCreatePreset={handleCreatePreset}
                  onDuplicatePreset={handleDuplicatePreset}
                  onUpdatePresetMeta={handleUpdatePresetMeta}
                  onOverwritePresetWithCurrent={handleOverwritePresetWithCurrent}
                  onDeletePreset={handleDeletePreset}
                />
              ) : (
                <NameplatesWorkspace
                  subPage="presets"
                  onChangeSubPage={(tab) => {
                    if (tab !== "presets") {
                      setNpPage(tab);
                      setActiveModule("nameplates");
                    }
                  }}
                  client={client}
                  profile={npProfile}
                  profileGlobals={profileGlobals}
                  sim={npSim}
                  onSimChange={setNpSim}
                  onUpdate={updateNameplates}
                  onUpdateFonts={updateFonts}
                  activePresetId={activeNpPresetId}
                  onApplyPreset={handleApplyNpPreset}
                />
              )}
            </>
          ) : activeModule === "unitframes" ? (
            <>
              <div className="eui-page-header">
                <div className="eui-tabs">
                  {[
                    { id: "main", label: "Main Frames", icon: HeartPulse },
                    { id: "boss", label: "Boss Frames", icon: ShieldAlert },
                    { id: "mini", label: "Mini Frames", icon: Layers },
                    { id: "aurabars", label: "Player Aura Bars", icon: Sparkles },
                    { id: "unlock", label: "Unlock Mode", icon: Crosshair },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`eui-tab ${ufPage === id ? "active" : ""}`}
                      onClick={() => setUfPage(id as UnitFramesSubPage)}
                    >
                      <Icon size={13} />
                      {label}
                    </button>
                  ))}
                </div>

                <div style={{ paddingBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="eui-btn sm"
                    onClick={() => {
                      setIoModalTab("diff");
                      setIoModalOpen(true);
                    }}
                  >
                    Vedi Modifiche
                  </button>
                </div>
              </div>

              {ufPage === "main" && (
                <MainFramesPanel
                  profile={ufProfile}
                  profileGlobals={profileGlobals}
                  onUpdateFonts={updateFonts}
                  sim={sim}
                  onSimChange={(patch) => setSim((p) => ({ ...p, ...patch }))}
                  onUpdateRoot={updateRoot}
                  onUpdateUnit={updateUnit}
                  onCopyUnitToOthers={copyUnitToOthers}
                />
              )}
              {ufPage === "boss" && (
                <BossFramesPanel
                  profile={ufProfile}
                  profileGlobals={profileGlobals}
                  sim={sim}
                  onSimChange={(patch) => setSim((p) => ({ ...p, ...patch }))}
                  onUpdateRoot={updateRoot}
                  onUpdateBoss={(patch) => updateUnit("boss", patch)}
                />
              )}
              {ufPage === "mini" && (
                <MiniFramesPanel
                  profile={ufProfile}
                  profileGlobals={profileGlobals}
                  sim={sim}
                  onSimChange={(patch) => setSim((p) => ({ ...p, ...patch }))}
                  onUpdateRoot={updateRoot}
                  onUpdateMini={updateUnit}
                />
              )}
              {ufPage === "aurabars" && (
                <AuraBarsPanel
                  profile={ufProfile}
                  onUpdateAuraBars={updateAuraBars}
                  onUpdateRoot={updateRoot}
                />
              )}
              {ufPage === "unlock" && (
                <div className="eui-scroll-content">
                  <div className="eui-content-inner">
                    <UnlockCanvas
                      profile={ufProfile}
                      profileGlobals={profileGlobals}
                      sim={sim}
                      onUpdatePosition={updatePosition}
                    />
                  </div>
                </div>
              )}
            </>
          ) : activeModule === "nameplates" ? (
            <>
              <div className="eui-page-header">
                <div className="eui-tabs">
                  {[
                    { id: "display", label: "Display", icon: Sliders },
                    { id: "colors", label: "Colors & Threat", icon: Palette },
                    { id: "tfh", label: "Target, Focus & Hover", icon: Crosshair },
                    { id: "friendly", label: "Friendly Plates", icon: Users },
                    { id: "general", label: "General & Auras", icon: Sparkles },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`eui-tab ${npPage === id ? "active" : ""}`}
                      onClick={() => setNpPage(id as NameplatesSubPage)}
                    >
                      <Icon size={13} />
                      {label}
                    </button>
                  ))}
                </div>

                <div style={{ paddingBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="eui-btn sm"
                    onClick={() => {
                      setIoModalTab("diff");
                      setIoModalOpen(true);
                    }}
                  >
                    Vedi Modifiche
                  </button>
                </div>
              </div>

              <NameplatesWorkspace
                subPage={npPage}
                onChangeSubPage={setNpPage}
                client={client}
                profile={npProfile}
                profileGlobals={profileGlobals}
                sim={npSim}
                onSimChange={setNpSim}
                onUpdate={updateNameplates}
                onUpdateFonts={updateFonts}
                activePresetId={activeNpPresetId}
                onApplyPreset={handleApplyNpPreset}
              />
            </>
          ) : isExtraModule(activeModule) ? (
            <ExtraModuleEditor
              moduleId={activeModule}
              ufProfile={ufProfile}
              npProfile={npProfile}
              extras={extras}
              profileGlobals={profileGlobals}
              ufSim={sim}
              npSim={npSim}
              resolution={resolution}
              uiScale={uiScale}
              backdrop={hudBackdrop}
              onChangeBackdrop={setHudBackdrop}
              onUpdateExtras={updateExtras}
              onSelectModule={handleHudSelectModule}
            />
          ) : null}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && <div className="eui-toast">{toast}</div>}

      {/* Import / Export Modal */}
      <ImportExportModal
        open={ioModalOpen}
        initialTab={ioModalTab}
        onClose={() => setIoModalOpen(false)}
        basePayload={basePayload}
        profileFonts={profileGlobals.fonts}
        profileGlobals={profileGlobals}
        baselineUF={baselineUF}
        currentUF={ufProfile}
        baselineNP={baselineNP}
        currentNP={npProfile}
        baselineExtras={baselineExtras}
        currentExtras={extras}
        displaySettings={{
          screenW: GAME_RESOLUTIONS[resolution].width,
          screenH: GAME_RESOLUTIONS[resolution].height,
          uiScale,
        }}
        client={client}
        onClientChange={setClient}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default App;

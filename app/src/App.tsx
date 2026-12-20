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
} from "lucide-react";
import type { ClientKind, DecodedEllesmerePayload, ProfileGlobals } from "./codec/profileCodec.ts";
import { EUI_THEMES } from "./modules/unitFrames/catalog.ts";
import { createUnitFramesDefaults, mergeWithDefaults } from "./modules/unitFrames/defaults.ts";
import { MainFramesPanel } from "./modules/unitFrames/MainFramesPanel.tsx";
import { BossFramesPanel } from "./modules/unitFrames/BossFramesPanel.tsx";
import { MiniFramesPanel } from "./modules/unitFrames/MiniFramesPanel.tsx";
import { AuraBarsPanel } from "./modules/unitFrames/AuraBarsPanel.tsx";
import { UnlockCanvas } from "./modules/unitFrames/UnlockCanvas.tsx";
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

type ActiveModule = "unitframes" | "nameplates";

const INITIAL_SIM: PreviewSimulationState = {
  playerClass: "MAGE",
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

export const App: React.FC = () => {
  const [client, setClient] = useState<ClientKind>("forever");
  const [theme, setTheme] = useState<EUIThemeKey>("EllesmereUI Forever");
  const [activeModule, setActiveModule] = useState<ActiveModule>("unitframes");
  const [ufPage, setUfPage] = useState<UnitFramesSubPage>("main");

  const [basePayload, setBasePayload] = useState<DecodedEllesmerePayload | null>(null);
  const [profileGlobals, setProfileGlobals] = useState<ProfileGlobals>({
    fonts: { global: "Expressway", outlineMode: "outline" },
  });
  const [baselineUF, setBaselineUF] = useState<UnitFramesProfile>(() => createUnitFramesDefaults("forever"));
  const [ufProfile, setUfProfile] = useState<UnitFramesProfile>(() => createUnitFramesDefaults("forever"));
  const [sim, setSim] = useState<PreviewSimulationState>(INITIAL_SIM);

  const [ioModalOpen, setIoModalOpen] = useState(false);
  const [ioModalTab, setIoModalTab] = useState<"import" | "export" | "diff">("import");
  const [toast, setToast] = useState<string | null>(null);

  // Sync CSS accent variables when theme switches
  useEffect(() => {
    const t = EUI_THEMES[theme];
    document.documentElement.style.setProperty("--eui-accent", t.accent);
    document.documentElement.style.setProperty("--eui-accent-rgb", t.accentRgb);
  }, [theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleImportSuccess = (payload: DecodedEllesmerePayload) => {
    setBasePayload(payload);
    setProfileGlobals(payload.profileGlobals ?? { fonts: { global: "Expressway", outlineMode: "outline" } });
    const merged = mergeWithDefaults(createUnitFramesDefaults(client), payload.unitFramesRaw);
    setBaselineUF(structuredClone(merged));
    setUfProfile(merged);
    if (payload.meta?.class) {
      setSim((prev) => ({ ...prev, playerClass: payload.meta!.class! }));
    } else if (payload.profileGlobals?.customColors?.class?.PALADIN) {
      setSim((prev) => ({ ...prev, playerClass: "PALADIN", hpPercent: 100, powerPercent: 100, targetReaction: "friendly" }));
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

  const handleResetDefaults = () => {
    const fresh = createUnitFramesDefaults(client);
    setUfProfile(fresh);
    if (!basePayload) setBaselineUF(structuredClone(fresh));
    showToast(`Unit Frames resettati ai default ${client === "forever" ? "WoW Forever" : "Retail"}`);
  };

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
              Profilo: <strong>{basePayload ? basePayload.profileName : "Nuovo Profilo"}</strong>
            </span>
            {basePayload && (
              <span style={{ color: "var(--eui-text-dim)", fontSize: 11 }}>
                ({basePayload.kind === "fullaccount" ? "Full Account" : "Profile"} • {basePayload.addonNames.length} moduli)
              </span>
            )}
          </div>
        </div>

        <div className="eui-topbar-actions">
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
          <div className="eui-sidebar-group-label">Moduli Attivi</div>

          <button
            type="button"
            className={`eui-sidebar-item ${activeModule === "unitframes" ? "active" : ""}`}
            onClick={() => setActiveModule("unitframes")}
          >
            <span className="eui-sidebar-item-left">
              <HeartPulse size={15} className="eui-sidebar-icon" />
              <span>Unit Frames</span>
            </span>
            <span className="eui-sidebar-tag next">Ready</span>
          </button>

          <button
            type="button"
            className={`eui-sidebar-item ${activeModule === "nameplates" ? "active" : ""}`}
            onClick={() => setActiveModule("nameplates")}
          >
            <span className="eui-sidebar-item-left">
              <ShieldAlert size={15} className="eui-sidebar-icon" />
              <span>Nameplates</span>
            </span>
            <span className="eui-sidebar-tag">Fase 2</span>
          </button>

          <div className="eui-sidebar-group-label">Prossimi Moduli</div>

          {[
            { label: "Action Bars", icon: LayoutGrid },
            { label: "Raid & Party Frames", icon: Users },
            { label: "Cooldown Manager", icon: Timer },
            { label: "Resource Bars", icon: Sliders },
            { label: "AuraBuff Reminders", icon: Sparkles },
            { label: "Chat & Minimap", icon: MessageSquare },
          ].map(({ label, icon: Icon }) => (
            <button key={label} type="button" className="eui-sidebar-item soon" disabled>
              <span className="eui-sidebar-item-left">
                <Icon size={14} className="eui-sidebar-icon" />
                <span>{label}</span>
              </span>
            </button>
          ))}

          {/* Sidebar Footer: Theme & Client Switcher */}
          <div className="eui-sidebar-footer">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--eui-text-dim)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Palette size={12} /> Tema UI
              </span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as EUIThemeKey)}
                style={{
                  background: "#1a1816",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: 3,
                  padding: "2px 6px",
                  fontFamily: "var(--eui-font)",
                  fontSize: 11,
                }}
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
          {activeModule === "unitframes" ? (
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
          ) : (
            <div className="eui-scroll-content">
              <div className="eui-content-inner" style={{ paddingTop: 40, textAlign: "center" }}>
                <ShieldAlert size={40} style={{ color: "var(--eui-accent)", marginBottom: 12 }} />
                <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Nameplates — Prossimo Modulo (Fase 2)</h2>
                <p style={{ color: "var(--eui-text-dim)", maxWidth: 480, margin: "0 auto 18px", lineHeight: 1.5 }}>
                  I dati dei tuoi Nameplates presenti nella stringa <code>!EUI_</code> importata sono già preservati
                  al 100% durante l&apos;export! Una volta confermato il test di import/export degli Unit Frames in
                  game, attiveremo qui l&apos;editor completo dei Nameplates con anteprima live.
                </p>
                <button type="button" className="eui-btn primary" onClick={() => setActiveModule("unitframes")}>
                  Torna a Unit Frames
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 18,
            right: 22,
            background: "#1b1713",
            border: "1px solid rgba(var(--eui-accent-rgb), 0.65)",
            color: "#ffffff",
            padding: "9px 14px",
            borderRadius: 5,
            boxShadow: "0 10px 28px rgba(0,0,0,0.7)",
            fontSize: 12,
            zIndex: 200,
          }}
        >
          {toast}
        </div>
      )}

      {/* Import / Export Modal */}
      <ImportExportModal
        open={ioModalOpen}
        initialTab={ioModalTab}
        onClose={() => setIoModalOpen(false)}
        basePayload={basePayload}
        profileFonts={profileGlobals.fonts}
        baselineUF={baselineUF}
        currentUF={ufProfile}
        client={client}
        onClientChange={setClient}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default App;

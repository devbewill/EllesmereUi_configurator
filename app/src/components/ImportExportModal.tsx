import React, { useMemo, useState } from "react";
import {
  X,
  Upload,
  Download,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  GitCompare,
  Sparkles,
} from "lucide-react";
import {
  decodeEllesmereString,
  exportEllesmereString,
  type ClientKind,
  type DecodedEllesmerePayload,
  type ExportMode,
  type ProfileGlobals,
} from "../codec/profileCodec.ts";
import type { UnitFramesProfile } from "../modules/unitFrames/types.ts";
import type { NameplatesProfile } from "../modules/nameplates/types.ts";
import type { ExtraModulesState } from "../modules/extras/types.ts";

interface Props {
  open: boolean;
  initialTab?: "import" | "export" | "diff";
  onClose: () => void;
  basePayload: DecodedEllesmerePayload | null;
  profileFonts?: ProfileGlobals["fonts"];
  profileGlobals?: ProfileGlobals;
  baselineUF: UnitFramesProfile;
  currentUF: UnitFramesProfile;
  baselineNP: NameplatesProfile;
  currentNP: NameplatesProfile;
  baselineExtras: ExtraModulesState;
  currentExtras: ExtraModulesState;
  displaySettings?: { screenW: number; screenH: number; uiScale: number };
  client: ClientKind;
  onClientChange: (c: ClientKind) => void;
  onImportSuccess: (payload: DecodedEllesmerePayload) => void;
}

interface DiffItem {
  path: string;
  before: unknown;
  after: unknown;
}

function computeDiff(
  base: Record<string, any>,
  curr: Record<string, any>,
  prefix = "",
  out: DiffItem[] = []
): DiffItem[] {
  const keys = new Set([...Object.keys(base || {}), ...Object.keys(curr || {})]);
  for (const k of keys) {
    const p = prefix ? `${prefix}.${k}` : k;
    const bv = base?.[k];
    const cv = curr?.[k];
    if (bv === cv) continue;
    if (typeof bv === "number" && typeof cv === "number" && Math.abs(bv - cv) < 1e-6) continue;
    if (
      bv &&
      cv &&
      typeof bv === "object" &&
      typeof cv === "object" &&
      !Array.isArray(bv) &&
      !Array.isArray(cv)
    ) {
      computeDiff(bv, cv, p, out);
    } else if (JSON.stringify(bv) !== JSON.stringify(cv)) {
      out.push({ path: p, before: bv, after: cv });
    }
  }
  return out;
}

export const ImportExportModal: React.FC<Props> = ({
  open,
  initialTab = "import",
  onClose,
  basePayload,
  profileFonts,
  profileGlobals,
  baselineUF,
  currentUF,
  baselineNP,
  currentNP,
  baselineExtras,
  currentExtras,
  displaySettings,
  client,
  onClientChange,
  onImportSuccess,
}) => {
  const [tab, setTab] = useState<"import" | "export" | "diff">(initialTab);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [importInfo, setImportInfo] = useState<string | null>(null);
  const [exportMode, setExportMode] = useState<ExportMode>(
    basePayload ? "preserve" : "all_partial"
  );
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
      setExportMode(basePayload ? "preserve" : "all_partial");
      setImportError(null);
      setImportInfo(null);
    }
  }, [open, initialTab, basePayload]);

  const diffs = useMemo(() => {
    const ufDiffs = computeDiff(baselineUF, currentUF, "UnitFrames");
    const npDiffs = computeDiff(baselineNP, currentNP, "Nameplates");
    const exDiffs = computeDiff(baselineExtras, currentExtras, "Moduli");
    return [...ufDiffs, ...npDiffs, ...exDiffs];
  }, [baselineUF, currentUF, baselineNP, currentNP, baselineExtras, currentExtras]);

  const exportedString = useMemo(() => {
    if (!open || tab !== "export") return "";
    try {
      return exportEllesmereString({
        basePayload,
        unitFramesData: currentUF,
        nameplatesData: currentNP,
        extraAddonsData: currentExtras as unknown as Record<string, Record<string, unknown>>,
        profileFonts,
        profileGlobals,
        displaySettings,
        mode: exportMode,
        client,
      });
    } catch {
      return "";
    }
  }, [open, tab, basePayload, currentUF, currentNP, currentExtras, profileFonts, profileGlobals, displaySettings, exportMode, client]);

  if (!open) return null;

  const handleDecodeAndImport = (rawStr?: string) => {
    const target = (rawStr ?? importText).trim();
    setImportError(null);
    setImportInfo(null);
    const res = decodeEllesmereString(target);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    onImportSuccess(res.payload);
    setImportInfo(
      `Importato con successo! Profilo "${res.payload.profileName}" (${res.payload.kind === "fullaccount" ? "Full Account" : "Profilo"}, ${res.payload.addonNames.length} moduli rilevati).`
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? "").trim();
      setImportText(content);
      handleDecodeAndImport(content);
    };
    reader.readAsText(file);
  };

  const handleCopy = async () => {
    if (!exportedString) return;
    await navigator.clipboard.writeText(exportedString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!exportedString) return;
    const blob = new Blob([exportedString], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const prof = basePayload?.profileName ?? "EllesmereUI";
    a.download = `${prof}_${exportMode}_${client}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="eui-modal-backdrop" onClick={onClose}>
      <div className="eui-modal" onClick={(e) => e.stopPropagation()}>
        <div className="eui-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.04em" }}>
              Profili — Import &amp; Export WoW
            </span>
            <div className="eui-segmented">
              <button
                type="button"
                className={`eui-segmented-btn ${tab === "import" ? "active" : ""}`}
                onClick={() => setTab("import")}
              >
                <Upload size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                Importa da WoW
              </button>
              <button
                type="button"
                className={`eui-segmented-btn ${tab === "export" ? "active" : ""}`}
                onClick={() => setTab("export")}
              >
                <Download size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                Esporta per WoW
              </button>
              <button
                type="button"
                className={`eui-segmented-btn ${tab === "diff" ? "active" : ""}`}
                onClick={() => setTab("diff")}
              >
                <GitCompare size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                Modifiche ({diffs.length})
              </button>
            </div>
          </div>
          <button type="button" className="eui-btn sm" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="eui-modal-body">
          {tab === "import" && (
            <>
              <div className="eui-alert info">
                <Sparkles size={15} style={{ flexShrink: 0, marginTop: 1, color: "var(--eui-accent)" }} />
                <div>
                  Incolla una stringa <code>!EUI_...</code> esportata da EllesmereUI in game (sia{" "}
                  <strong>Full Account Export</strong> che <strong>Profile Export</strong>). Tutti gli altri 17 moduli
                  (Action Bars, Nameplates, CDM, Raid Frames, ecc.) vengono conservati intatti in modo 100% lossless.
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <label className="eui-btn" style={{ cursor: "pointer" }}>
                  <Upload size={13} />
                  Carica da file .txt
                  <input type="file" accept=".txt,*" style={{ display: "none" }} onChange={handleFileUpload} />
                </label>
              </div>

              <textarea
                className="eui-textarea"
                placeholder="Incolla qui la tua stringa !EUI_..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />

              {importError && (
                <div className="eui-alert error">
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  <span>{importError}</span>
                </div>
              )}

              {importInfo && (
                <div className="eui-alert success">
                  <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
                  <span>{importInfo}</span>
                </div>
              )}

              {basePayload && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 5,
                    background: "var(--eui-bg-subtle)",
                    border: "1px solid var(--eui-border)",
                    fontSize: 12,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ color: "var(--eui-text-dim)", fontSize: 10, textTransform: "uppercase" }}>
                      Profilo Attivo
                    </div>
                    <div style={{ fontWeight: 600 }}>{basePayload.profileName}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--eui-text-dim)", fontSize: 10, textTransform: "uppercase" }}>
                      Formato
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {basePayload.kind === "fullaccount" ? "Full Account" : "Profile"} (v{basePayload.version})
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--eui-text-dim)", fontSize: 10, textTransform: "uppercase" }}>
                      Moduli Salvati
                    </div>
                    <div style={{ fontWeight: 600 }}>{basePayload.addonNames.length} addon</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--eui-text-dim)", fontSize: 10, textTransform: "uppercase" }}>
                      Dimensione Stringa
                    </div>
                    <div style={{ fontWeight: 600 }}>{basePayload.stats.encodedChars.toLocaleString()} chars</div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  type="button"
                  className="eui-btn primary"
                  disabled={!importText.trim()}
                  onClick={() => handleDecodeAndImport()}
                >
                  <Upload size={13} />
                  Decodifica e Carica Profilo
                </button>
              </div>
            </>
          )}

          {tab === "export" && (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: "var(--eui-text-dim)", marginBottom: 4 }}>
                    Modalità di Export
                  </div>
                  <div className="eui-segmented" style={{ flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className={`eui-segmented-btn ${exportMode === "preserve" ? "active" : ""}`}
                      disabled={!basePayload}
                      onClick={() => setExportMode("preserve")}
                    >
                      Profilo Completo ({basePayload ? basePayload.addonNames.length : 0})
                    </button>
                    <button
                      type="button"
                      className={`eui-segmented-btn ${exportMode === "all_partial" ? "active" : ""}`}
                      onClick={() => setExportMode("all_partial")}
                    >
                      Tutti i Moduli (12)
                    </button>
                    <button
                      type="button"
                      className={`eui-segmented-btn ${exportMode === "unitframes_only" ? "active" : ""}`}
                      onClick={() => setExportMode("unitframes_only")}
                    >
                      Solo Unit Frames
                    </button>
                    <button
                      type="button"
                      className={`eui-segmented-btn ${exportMode === "nameplates_only" ? "active" : ""}`}
                      onClick={() => setExportMode("nameplates_only")}
                    >
                      Solo Nameplates
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, color: "var(--eui-text-dim)", marginBottom: 4 }}>
                    Client Target
                  </div>
                  <div className="eui-segmented">
                    <button
                      type="button"
                      className={`eui-segmented-btn ${client === "forever" ? "active" : ""}`}
                      onClick={() => onClientChange("forever")}
                    >
                      WoW Forever
                    </button>
                    <button
                      type="button"
                      className={`eui-segmented-btn ${client === "retail" ? "active" : ""}`}
                      onClick={() => onClientChange("retail")}
                    >
                      Retail
                    </button>
                  </div>
                </div>
              </div>

              <div className="eui-alert info">
                <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 1, color: "var(--eui-accent)" }} />
                <div>
                  {exportMode === "preserve" && basePayload ? (
                    <>
                      Esporta l&apos;intero profilo <strong>{basePayload.profileName}</strong> preservando al 100%
                      tutti gli altri moduli importati, applicando le tue <strong>{diffs.length} modifiche</strong>{" "}
                      (Unit Frames + Nameplates). In game: <code>/eui &rarr; Profiles &rarr; Import</code>.
                    </>
                  ) : exportMode === "nameplates_only" ? (
                    <>
                      Esporta una stringa leggera <strong>solo Nameplates</strong> (<code>partialImport</code>) che
                      importa in WoW esclusivamente <code>EllesmereUINameplates</code> senza toccare gli altri moduli.
                    </>
                  ) : exportMode === "both_partial" ? (
                    <>
                      Esporta una stringa parziale contenente <strong>Unit Frames + Nameplates</strong>{" "}
                      (<code>partialImport</code>) pronta da incollare in <code>/eui &rarr; Profiles &rarr; Import</code>.
                    </>
                  ) : (
                    <>
                      Esporta una stringa leggera <strong>solo Unit Frames</strong> (<code>partialImport</code>) che
                      importa in WoW esclusivamente la configurazione degli Unit Frames senza toccare gli altri tuoi
                      moduli.
                    </>
                  )}
                </div>
              </div>

              <textarea className="eui-textarea" readOnly value={exportedString} onFocus={(e) => e.target.select()} />

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ fontSize: 11, color: "var(--eui-text-dim)" }}>
                  Lunghezza: <strong>{exportedString.length.toLocaleString()}</strong> caratteri • Prefisso:{" "}
                  <code>!EUI_</code>
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="eui-btn" onClick={handleDownload}>
                    <Download size={13} />
                    Scarica .txt
                  </button>
                  <button type="button" className="eui-btn primary" onClick={handleCopy}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copiato negli appunti!" : "Copia Stringa !EUI_"}
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "diff" && (
            <>
              <div style={{ fontSize: 12, color: "var(--eui-text-dim)" }}>
                Parametri Unit Frames &amp; Nameplates modificati rispetto{" "}
                {basePayload ? `al profilo importato "${basePayload.profileName}"` : "ai default"}:
              </div>
              {diffs.length === 0 ? (
                <div className="eui-alert info">Nessuna modifica effettuata finora.</div>
              ) : (
                <div
                  style={{
                    maxHeight: 340,
                    overflowY: "auto",
                    border: "1px solid var(--eui-border)",
                    borderRadius: 4,
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead>
                      <tr style={{ background: "var(--eui-bg-subtle)", textAlign: "left" }}>
                        <th style={{ padding: "7px 10px", color: "var(--eui-text-dim)" }}>Chiave Lua</th>
                        <th style={{ padding: "7px 10px", color: "var(--eui-text-dim)" }}>Prima</th>
                        <th style={{ padding: "7px 10px", color: "var(--eui-text-dim)" }}>Dopo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {diffs.map((d) => (
                        <tr key={d.path} style={{ borderTop: "1px solid var(--eui-border)" }}>
                          <td style={{ padding: "6px 10px", fontFamily: "monospace", color: "var(--eui-accent)" }}>
                            {d.path}
                          </td>
                          <td style={{ padding: "6px 10px", color: "var(--eui-text-dim)", fontFamily: "monospace" }}>
                            {JSON.stringify(d.before)}
                          </td>
                          <td style={{ padding: "6px 10px", color: "var(--eui-success)", fontFamily: "monospace", fontWeight: 600 }}>
                            {JSON.stringify(d.after)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

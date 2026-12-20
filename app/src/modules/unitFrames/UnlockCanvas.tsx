import React, { useRef, useState } from "react";
import { Crosshair, RotateCcw } from "lucide-react";
import { DualRow, EuiSlider, RowsGroup, SectionHeader } from "../../components/eui/Widgets.tsx";
import type { ProfileGlobals } from "../../codec/profileCodec.ts";
import { UnitFrameRenderer } from "./UnitFramePreview.tsx";
import type { AllUnitKey, FramePosition, PreviewSimulationState, UnitFramesProfile } from "./types.ts";

interface Props {
  profile: UnitFramesProfile;
  profileGlobals?: ProfileGlobals;
  sim: PreviewSimulationState;
  onUpdatePosition: (key: string, pos: FramePosition) => void;
}

const UNLOCK_UNITS: { key: AllUnitKey; label: string }[] = [
  { key: "player", label: "Player" },
  { key: "target", label: "Target" },
  { key: "focus", label: "Focus" },
  { key: "pet", label: "Pet" },
  { key: "targettarget", label: "Target of Target" },
  { key: "focustarget", label: "Focus Target" },
  { key: "boss", label: "Boss 1" },
];

// Virtual WoW UIParent coordinate space (1920x1080 scaled to ~1365x768 at 0.711 UI scale)
const VIRTUAL_W = 1520;
const VIRTUAL_H = 855;

export const UnlockCanvas: React.FC<Props> = ({ profile, profileGlobals, sim, onUpdatePosition }) => {
  const [selected, setSelected] = useState<AllUnitKey>("player");
  const [snapGrid, setSnapGrid] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    key: AllUnitKey;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);

  const positions = profile.positions ?? {};

  const getPos = (k: string): FramePosition =>
    positions[k] ?? { point: "CENTER", relPoint: "CENTER", x: 0, y: 0 };

  const handlePointerDown = (e: React.PointerEvent, key: AllUnitKey) => {
    e.stopPropagation();
    setSelected(key);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = getPos(key);
    dragRef.current = {
      key,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: Number(p.x ?? 0),
      origY: Number(p.y ?? 0),
      scaleX: VIRTUAL_W / rect.width,
      scaleY: VIRTUAL_H / rect.height,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startClientX) * d.scaleX;
    const dy = -(e.clientY - d.startClientY) * d.scaleY; // WoW +Y is UP
    let nx = d.origX + dx;
    let ny = d.origY + dy;
    if (snapGrid) {
      nx = Math.round(nx / 5) * 5;
      ny = Math.round(ny / 5) * 5;
    } else {
      nx = Math.round(nx * 10) / 10;
      ny = Math.round(ny * 10) / 10;
    }
    const prev = getPos(d.key);
    onUpdatePosition(d.key, { ...prev, point: "CENTER", relPoint: "CENTER", x: nx, y: ny });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const selPos = getPos(selected);

  return (
    <div>
      <div className="eui-unit-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Crosshair size={15} style={{ color: "var(--eui-accent)" }} />
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            Unlock Mode — Trascina i frame per posizionare lo schermo WoW (coordinate reali <code>positions</code>)
          </span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className={`eui-mini-chip ${snapGrid ? "active" : ""}`}
            onClick={() => setSnapGrid((s) => !s)}
          >
            Snap 5px
          </button>
          <button
            type="button"
            className="eui-btn sm"
            onClick={() =>
              onUpdatePosition(selected, { point: "CENTER", relPoint: "CENTER", x: 0, y: 0 })
            }
          >
            <RotateCcw size={12} />
            Centra {selected}
          </button>
        </div>
      </div>

      <div
        ref={canvasRef}
        className="eui-unlock-canvas"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="eui-unlock-crosshair-h" />
        <div className="eui-unlock-crosshair-v" />

        {UNLOCK_UNITS.map(({ key, label }) => {
          const enabled = profile.enabledFrames?.[key] !== false;
          const p = getPos(key);
          const leftPct = 50 + (Number(p.x ?? 0) / VIRTUAL_W) * 100;
          const topPct = 50 - (Number(p.y ?? 0) / VIRTUAL_H) * 100;
          const isSel = selected === key;

          return (
            <div
              key={key}
              className={`eui-unlock-node ${isSel ? "selected" : ""}`}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: "translate(-50%, -50%)",
                opacity: enabled ? 1 : 0.3,
              }}
              onPointerDown={(e) => handlePointerDown(e, key)}
            >
              <span className="eui-unlock-node-tag">
                {label} ({Math.round(p.x)}, {Math.round(p.y)})
              </span>
              <UnitFrameRenderer unitKey={key} profile={profile} profileGlobals={profileGlobals} sim={sim} scale={0.62} compact />
            </div>
          );
        })}
      </div>

      <SectionHeader
        title="PRECISION COORDINATES"
        subtitle={`Selezionato: ${selected.toUpperCase()} (${selPos.point ?? "CENTER"})`}
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiSlider
              label="X Offset (from Center)"
              value={Math.round(Number(selPos.x ?? 0))}
              min={-760}
              max={760}
              onChange={(v) => onUpdatePosition(selected, { ...selPos, x: v })}
            />
          }
          right={
            <EuiSlider
              label="Y Offset (from Center)"
              value={Math.round(Number(selPos.y ?? 0))}
              min={-420}
              max={420}
              onChange={(v) => onUpdatePosition(selected, { ...selPos, y: v })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};

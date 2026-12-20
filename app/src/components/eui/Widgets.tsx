import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { RGBColor } from "../../modules/unitFrames/types.ts";
import type { SelectOption } from "../../modules/unitFrames/catalog.ts";

export function rgbToHex(c?: RGBColor | null): string {
  if (!c) return "#ffffff";
  const r = Math.max(0, Math.min(255, Math.round((c.r ?? 1) * 255)));
  const g = Math.max(0, Math.min(255, Math.round((c.g ?? 1) * 255)));
  const b = Math.max(0, Math.min(255, Math.round((c.b ?? 1) * 255)));
  return (
    "#" +
    r.toString(16).padStart(2, "0") +
    g.toString(16).padStart(2, "0") +
    b.toString(16).padStart(2, "0")
  );
}

export function hexToRgb(hex: string, prevAlpha?: number): RGBColor {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const res: RGBColor = {
    r: Number.isFinite(r) ? Number(r.toFixed(4)) : 1,
    g: Number.isFinite(g) ? Number(g.toFixed(4)) : 1,
    b: Number.isFinite(b) ? Number(b.toFixed(4)) : 1,
  };
  if (prevAlpha !== undefined) res.a = prevAlpha;
  return res;
}

export function rgbToCss(c?: RGBColor | null, alphaOverride?: number): string {
  if (!c) return "rgba(255,255,255,1)";
  const r = Math.round((c.r ?? 1) * 255);
  const g = Math.round((c.g ?? 1) * 255);
  const b = Math.round((c.b ?? 1) * 255);
  const a = alphaOverride !== undefined ? alphaOverride : (c.a ?? 1);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export const SectionHeader: React.FC<{
  id?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}> = ({ id, title, subtitle, right }) => (
  <div id={id} className="eui-section-header">
    <div>
      <span className="eui-section-title">{title}</span>
      {subtitle && <span className="eui-section-sub" style={{ marginLeft: 10 }}>{subtitle}</span>}
    </div>
    {right}
  </div>
);

export const RowsGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="eui-rows-group">{children}</div>
);

export const DualRow: React.FC<{
  left?: React.ReactNode;
  right?: React.ReactNode;
}> = ({ left, right }) => (
  <div className="eui-row">
    <div>{left}</div>
    <div>{right}</div>
  </div>
);

export const SingleRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="eui-row single">{children}</div>
);

const CellShell: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ label, hint, forever, disabled, children }) => (
  <div className={`eui-cell ${disabled ? "disabled" : ""}`}>
    <div className="eui-cell-label-wrap">
      <span className="eui-cell-label" title={label}>
        {label}
        {forever && <span className="eui-forever-tag">Forever</span>}
      </span>
      {hint && <span className="eui-cell-hint">{hint}</span>}
    </div>
    {children}
  </div>
);

export const EuiToggle: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  value: boolean;
  onChange: (v: boolean) => void;
}> = ({ label, hint, forever, disabled, value, onChange }) => (
  <CellShell label={label} hint={hint} forever={forever} disabled={disabled}>
    <button
      type="button"
      role="switch"
      aria-checked={value}
      className={`eui-toggle ${value ? "on" : ""}`}
      onClick={() => onChange(!value)}
    >
      <span className="eui-toggle-knob" />
    </button>
  </CellShell>
);

export const EuiSlider: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}> = ({ label, hint, forever, disabled, value, min, max, step = 1, onChange }) => {
  const safeVal = typeof value === "number" && Number.isFinite(value) ? value : min;
  const pct = max > min ? Math.max(0, Math.min(100, ((safeVal - min) / (max - min)) * 100)) : 0;

  return (
    <CellShell label={label} hint={hint} forever={forever} disabled={disabled}>
      <div className="eui-slider-wrap">
        <input
          type="range"
          className="eui-slider"
          min={min}
          max={max}
          step={step}
          value={safeVal}
          style={{
            background: `linear-gradient(90deg, rgba(var(--eui-accent-rgb), 0.85) ${pct}%, var(--eui-slider-track) ${pct}%)`,
          }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <input
          type="number"
          className="eui-slider-input"
          min={min}
          max={max}
          step={step}
          value={Number(safeVal.toFixed(step < 1 ? 2 : 0))}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (Number.isFinite(n)) onChange(n);
          }}
        />
      </div>
    </CellShell>
  );
};

export const EuiDropdown: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  value: string;
  options: SelectOption[];
  onChange: (v: string) => void;
}> = ({ label, hint, forever, disabled, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const current = options.find((o) => o.value === value) ?? { value, label: value || "—" };

  return (
    <CellShell label={label} hint={hint} forever={forever} disabled={disabled}>
      <div className="eui-dropdown-wrap" ref={ref}>
        <button
          type="button"
          className="eui-dropdown-trigger"
          onClick={() => setOpen((o) => !o)}
        >
          {current.textureUrl && (
            <span
              style={{
                width: 18,
                height: 11,
                borderRadius: 2,
                backgroundImage: `url(${current.textureUrl})`,
                backgroundSize: "cover",
                backgroundColor: "rgba(var(--eui-accent-rgb), 0.55)",
                flexShrink: 0,
              }}
            />
          )}
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {current.label}
          </span>
          <ChevronDown size={13} className="eui-dropdown-arrow" />
        </button>

        {open && (
          <div className="eui-dropdown-menu">
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`eui-dropdown-item ${selected ? "selected" : ""}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.textureUrl && (
                    <span
                      className="eui-tex-bg"
                      style={{ backgroundImage: `url(${opt.textureUrl})` }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1 }}>{opt.label}</span>
                  {selected && <Check size={12} style={{ position: "relative", zIndex: 1 }} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </CellShell>
  );
};

export const EuiColorPicker: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  value: RGBColor;
  onChange: (c: RGBColor) => void;
}> = ({ label, hint, forever, disabled, value, onChange }) => {
  const hex = rgbToHex(value);
  return (
    <CellShell label={label} hint={hint} forever={forever} disabled={disabled}>
      <div className="eui-color-wrap">
        <span className="eui-color-hex">{hex.toUpperCase()}</span>
        <div className="eui-color-swatch" style={{ backgroundColor: hex }}>
          <input
            type="color"
            className="eui-color-native"
            value={hex}
            onChange={(e) => onChange(hexToRgb(e.target.value, value?.a))}
          />
        </div>
      </div>
    </CellShell>
  );
};

export const EuiTextInput: React.FC<{
  label: string;
  hint?: string;
  forever?: boolean;
  disabled?: boolean;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}> = ({ label, hint, forever, disabled, value, placeholder, onChange }) => (
  <CellShell label={label} hint={hint} forever={forever} disabled={disabled}>
    <input
      type="text"
      className="eui-text-input"
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  </CellShell>
);

export const EuiSegmented: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}> = ({ options, value, onChange }) => (
  <div className="eui-segmented">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        className={`eui-segmented-btn ${o.value === value ? "active" : ""}`}
        onClick={() => onChange(o.value)}
      >
        {o.label}
      </button>
    ))}
  </div>
);

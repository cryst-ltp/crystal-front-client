/**
 * Editor Controls
 * Premium, reusable input primitives for the Puck settings panel.
 * Used both by custom fields (fields.tsx) and by global fieldType overrides (overrides.tsx).
 */

"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Link2, Link2Off, Minus, Plus, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

// ─── Shared ───────────────────────────────────────────────────────────────────

export const BRAND_SWATCHES = [
  "#0D32A3", // brand blue
  "#1D4ED8",
  "#FACC15", // brand yellow
  "#111827",
  "#374151",
  "#6B7280",
  "#E5E7EB",
  "#F3F4F6",
  "#FFFFFF",
  "#DC2626",
  "#16A34A",
  "transparent",
];

const clamp = (n: number, min?: number, max?: number) => {
  let v = n;
  if (typeof min === "number") v = Math.max(min, v);
  if (typeof max === "number") v = Math.min(max, v);
  return v;
};

const roundToStep = (n: number, step: number) => {
  const decimals = (step.toString().split(".")[1] || "").length;
  return Number(n.toFixed(decimals));
};

export function ControlLabel({
  children,
  hint,
  action,
}: {
  children: ReactNode;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="cv-control-label">
      <span>
        {children}
        {hint && <span className="cv-control-hint"> · {hint}</span>}
      </span>
      {action}
    </div>
  );
}

// ─── Number ───────────────────────────────────────────────────────────────────

export interface NumberControlProps {
  value: number | undefined | null;
  onChange: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
  /** Show a range slider under the input (requires min & max). */
  slider?: boolean;
  /** Allow clearing back to "auto" (undefined). */
  clearable?: boolean;
  presets?: number[];
  readOnly?: boolean;
  compact?: boolean;
}

export function NumberControl({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  placeholder = "Auto",
  slider = true,
  clearable = false,
  presets,
  readOnly,
  compact,
}: NumberControlProps) {
  const hasValue = typeof value === "number" && !Number.isNaN(value);
  const external = hasValue ? String(value) : "";
  const [draft, setDraft] = useState(external);
  const [lastExternal, setLastExternal] = useState(external);

  // Keep the local draft in sync when the value changes from outside (undo/redo,
  // slider, presets) — without clobbering partial input like "1." while typing.
  if (external !== lastExternal) {
    setLastExternal(external);
    if (parseFloat(draft) !== value) setDraft(external);
  }

  const commit = (n: number | undefined) => {
    if (readOnly) return;
    if (n === undefined) {
      onChange(undefined);
      return;
    }
    onChange(roundToStep(clamp(n, min, max), step));
  };

  const nudge = (dir: 1 | -1) => {
    const base = hasValue ? (value as number) : typeof min === "number" && min > 0 ? min : 0;
    commit(base + dir * step);
  };

  const showSlider = slider && !compact && typeof min === "number" && typeof max === "number";

  return (
    <div className={cn("cv-number", compact && "cv-number--compact")}>
      <div className="cv-number-row">
        <button
          type="button"
          className="cv-icon-btn"
          onClick={() => nudge(-1)}
          disabled={readOnly || (hasValue && typeof min === "number" && (value as number) <= min)}
          aria-label="Decrease"
        >
          <Minus size={12} />
        </button>
        <div className="cv-number-input-wrap">
          <input
            type="text"
            inputMode="decimal"
            className="cv-number-input"
            value={draft}
            placeholder={placeholder}
            readOnly={readOnly}
            onChange={(e) => {
              const raw = e.target.value;
              setDraft(raw);
              if (raw.trim() === "") {
                if (clearable) onChange(undefined);
                return;
              }
              const n = Number(raw);
              if (!Number.isNaN(n)) commit(n);
            }}
            onBlur={() => setDraft(hasValue ? String(value) : "")}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                nudge(1);
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                nudge(-1);
              }
            }}
          />
          {unit && <span className="cv-number-unit">{unit}</span>}
        </div>
        <button
          type="button"
          className="cv-icon-btn"
          onClick={() => nudge(1)}
          disabled={readOnly || (hasValue && typeof max === "number" && (value as number) >= max)}
          aria-label="Increase"
        >
          <Plus size={12} />
        </button>
        {clearable && hasValue && !readOnly && (
          <button
            type="button"
            className="cv-icon-btn cv-icon-btn--ghost"
            onClick={() => onChange(undefined)}
            title="Reset to auto"
            aria-label="Reset"
          >
            <RotateCcw size={12} />
          </button>
        )}
      </div>

      {showSlider && (
        <input
          type="range"
          className="cv-range"
          min={min}
          max={max}
          step={step}
          value={hasValue ? (value as number) : (min as number)}
          disabled={readOnly}
          onChange={(e) => commit(Number(e.target.value))}
          style={
            {
              "--cv-range-pct": `${
                (((hasValue ? (value as number) : (min as number)) - (min as number)) /
                  ((max as number) - (min as number) || 1)) *
                100
              }%`,
            } as React.CSSProperties
          }
        />
      )}

      {presets && presets.length > 0 && !readOnly && (
        <div className="cv-chips">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={cn("cv-chip", value === p && "cv-chip--active")}
              onClick={() => commit(p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Spacing (4 sides) ────────────────────────────────────────────────────────

export type Sides = { top?: number; right?: number; bottom?: number; left?: number };

type SideKey = "top" | "right" | "bottom" | "left";

export function SpacingControl({
  value,
  onChange,
  min = 0,
  max = 200,
  presets = [0, 8, 16, 24, 32, 48, 64, 96],
  readOnly,
}: {
  value: Sides | undefined;
  onChange: (value: Sides) => void;
  min?: number;
  max?: number;
  presets?: number[];
  readOnly?: boolean;
}) {
  const v = value ?? {};
  const allSame =
    v.top === v.right && v.top === v.bottom && v.top === v.left;
  const [linked, setLinked] = useState(allSame);

  const setSide = (side: SideKey, n: number | undefined) => {
    if (linked) {
      onChange({ top: n, right: n, bottom: n, left: n });
    } else {
      onChange({ ...v, [side]: n });
    }
  };

  const setAll = (n: number) => onChange({ top: n, right: n, bottom: n, left: n });

  const sideInput = (side: SideKey) => (
    <input
      type="number"
      className="cv-side-input"
      aria-label={side}
      title={side}
      min={min}
      max={max}
      placeholder="–"
      readOnly={readOnly}
      value={typeof v[side] === "number" ? v[side] : ""}
      onChange={(e) => {
        const raw = e.target.value;
        setSide(side, raw === "" ? undefined : clamp(Number(raw), min, max));
      }}
    />
  );

  return (
    <div className="cv-spacing">
      <div className="cv-spacing-box">
        <div className="cv-spacing-top">{sideInput("top")}</div>
        <div className="cv-spacing-mid">
          {sideInput("left")}
          <button
            type="button"
            className={cn("cv-link-btn", linked && "cv-link-btn--on")}
            onClick={() => setLinked((l) => !l)}
            title={linked ? "Sides linked — click to edit individually" : "Link all sides"}
            disabled={readOnly}
          >
            {linked ? <Link2 size={14} /> : <Link2Off size={14} />}
          </button>
          {sideInput("right")}
        </div>
        <div className="cv-spacing-bottom">{sideInput("bottom")}</div>
      </div>
      {!readOnly && (
        <div className="cv-chips">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={cn("cv-chip", allSame && v.top === p && "cv-chip--active")}
              onClick={() => setAll(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="cv-chip cv-chip--ghost"
            onClick={() => onChange({})}
            title="Clear"
          >
            <X size={11} />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Color ────────────────────────────────────────────────────────────────────

const isHex = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s);

export function ColorControl({
  value,
  onChange,
  swatches = BRAND_SWATCHES,
  readOnly,
  allowClear = true,
}: {
  value: string | undefined;
  onChange: (value: string) => void;
  swatches?: string[];
  readOnly?: boolean;
  allowClear?: boolean;
}) {
  const pickerId = useId();

  const pickerValue = value && isHex(value) && value.length === 7 ? value : "#000000";

  return (
    <div className="cv-color">
      <div className="cv-color-row">
        <label
          htmlFor={pickerId}
          className={cn("cv-color-swatch", !value && "cv-color-swatch--empty")}
          style={{ background: value || undefined }}
          title="Pick a color"
        >
          <input
            id={pickerId}
            type="color"
            className="cv-color-native"
            value={pickerValue}
            disabled={readOnly}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
        <input
          type="text"
          className="cv-text-input cv-color-text"
          value={value ?? ""}
          placeholder="#000000 or rgba(...)"
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
        />
        {allowClear && value && !readOnly && (
          <button
            type="button"
            className="cv-icon-btn cv-icon-btn--ghost"
            onClick={() => onChange("")}
            title="Clear color"
            aria-label="Clear color"
          >
            <X size={12} />
          </button>
        )}
      </div>
      {!readOnly && (
        <div className="cv-swatches">
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              title={s}
              className={cn(
                "cv-swatch",
                s === "transparent" && "cv-swatch--transparent",
                value?.toLowerCase() === s.toLowerCase() && "cv-swatch--active"
              )}
              style={{ background: s === "transparent" ? undefined : s }}
              onClick={() => onChange(s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Segmented ────────────────────────────────────────────────────────────────

export interface SegmentOption<T> {
  label: string;
  value: T;
  icon?: ReactNode;
}

export function SegmentedControl<T extends string | number | boolean | null | undefined>({
  value,
  onChange,
  options,
  readOnly,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentOption<T>[];
  readOnly?: boolean;
}) {
  return (
    <div className="cv-segmented" role="radiogroup">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={opt.label}
            disabled={readOnly}
            className={cn("cv-segment", active && "cv-segment--active")}
            onClick={() => onChange(opt.value)}
          >
            {opt.icon ?? opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

export function ToggleControl({
  value,
  onChange,
  label,
  readOnly,
}: {
  value: boolean | undefined;
  onChange: (value: boolean) => void;
  label?: ReactNode;
  readOnly?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!value}
      disabled={readOnly}
      className="cv-toggle-row"
      onClick={() => onChange(!value)}
    >
      {label && <span className="cv-toggle-label">{label}</span>}
      <span className={cn("cv-toggle", value && "cv-toggle--on")}>
        <span className="cv-toggle-knob" />
      </span>
    </button>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

export function SelectControl<T extends string>({
  value,
  onChange,
  options,
  placeholder,
  readOnly,
}: {
  value: T | undefined;
  onChange: (value: T) => void;
  options: readonly { label: string; value: T }[];
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="cv-select-wrap">
      <select
        className="cv-select"
        value={value ?? ""}
        disabled={readOnly}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="cv-select-chevron" />
    </div>
  );
}

// ─── Collapsible section ──────────────────────────────────────────────────────

export function PanelSection({
  title,
  icon,
  defaultOpen = false,
  badge,
  children,
}: {
  title: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
  badge?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyRef = useRef<HTMLDivElement>(null);

  return (
    <div className={cn("cv-section", open && "cv-section--open")}>
      <button type="button" className="cv-section-head" onClick={() => setOpen((o) => !o)}>
        <span className="cv-section-title">
          {icon && <span className="cv-section-icon">{icon}</span>}
          {title}
          {badge}
        </span>
        <ChevronDown size={14} className="cv-section-chevron" />
      </button>
      {open && (
        <div ref={bodyRef} className="cv-section-body">
          {children}
        </div>
      )}
    </div>
  );
}

export function ControlRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="cv-control">
      <ControlLabel hint={hint}>{label}</ControlLabel>
      {children}
    </div>
  );
}

/**
 * Field factories
 * Helpers that turn the premium controls into Puck `custom` fields, so block
 * configs can declare rich inputs in one line:
 *
 *   fontSize: numberField("Font size", { min: 12, max: 96, unit: "px" }),
 *   color:    colorField("Text color"),
 *   padding:  spacingField("Padding"),
 *   align:    alignField("Alignment"),
 */

"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { CustomField } from "@measured/puck";
import { FieldLabel } from "@measured/puck";
import type { ReactNode } from "react";
import { MediaPickerField } from "@/components/puck/shared/MediapickerField";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  StretchVertical,
} from "lucide-react";
import {
  ColorControl,
  NumberControl,
  SegmentedControl,
  SelectControl,
  SpacingControl,
  ToggleControl,
  type SegmentOption,
} from "./controls";

type NumberFieldOptions = {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  presets?: number[];
  clearable?: boolean;
  slider?: boolean;
  placeholder?: string;
  /**
   * How the value is stored.
   *  - "number" (default): stored as a number
   *  - "unit-string": stored as e.g. "16px" (for legacy string props)
   *  - "string": stored as e.g. "1.6"
   */
  store?: "number" | "unit-string" | "string";
};

const parseStored = (v: unknown): number | undefined => {
  if (typeof v === "number") return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = parseFloat(v);
    return Number.isNaN(n) ? undefined : n;
  }
  return undefined;
};

export function numberField(label: string, opts: NumberFieldOptions = {}): CustomField<any> {
  const { store = "number", unit, ...rest } = opts;
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <NumberControl
          {...rest}
          unit={unit}
          readOnly={readOnly}
          value={parseStored(value)}
          onChange={(n) => {
            if (n === undefined) return onChange(store === "number" ? undefined : "");
            if (store === "unit-string") return onChange(`${n}${unit ?? "px"}`);
            if (store === "string") return onChange(String(n));
            onChange(n);
          }}
        />
      </FieldLabel>
    ),
  };
}

export function colorField(label: string, swatches?: string[]): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <ColorControl value={value} onChange={onChange} readOnly={readOnly} swatches={swatches} />
      </FieldLabel>
    ),
  };
}

export function spacingField(label: string, opts: { max?: number } = {}): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <SpacingControl value={value} onChange={onChange} readOnly={readOnly} max={opts.max} />
      </FieldLabel>
    ),
  };
}

export function segmentedField<T extends string | number | boolean>(
  label: string,
  options: readonly SegmentOption<T>[]
): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <SegmentedControl value={value} onChange={onChange} options={options} readOnly={readOnly} />
      </FieldLabel>
    ),
  };
}

export function toggleField(label: string): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly }) => (
      <ToggleControl value={value} onChange={onChange} label={label} readOnly={readOnly} />
    ),
  };
}

export function selectField<T extends string>(
  label: string,
  options: readonly { label: string; value: T }[]
): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <SelectControl value={value} onChange={onChange} options={options} readOnly={readOnly} />
      </FieldLabel>
    ),
  };
}

// ─── Presets ──────────────────────────────────────────────────────────────────

const icon = (node: ReactNode) => node;

export const TEXT_ALIGN_OPTIONS = [
  { label: "Left", value: "left", icon: icon(<AlignLeft size={15} />) },
  { label: "Center", value: "center", icon: icon(<AlignCenter size={15} />) },
  { label: "Right", value: "right", icon: icon(<AlignRight size={15} />) },
] as const;

export const TEXT_ALIGN_JUSTIFY_OPTIONS = [
  ...TEXT_ALIGN_OPTIONS,
  { label: "Justify", value: "justify", icon: icon(<AlignJustify size={15} />) },
] as const;

export const VERTICAL_ALIGN_OPTIONS = [
  { label: "Top", value: "start", icon: icon(<AlignVerticalJustifyStart size={15} />) },
  { label: "Middle", value: "center", icon: icon(<AlignVerticalJustifyCenter size={15} />) },
  { label: "Bottom", value: "end", icon: icon(<AlignVerticalJustifyEnd size={15} />) },
  { label: "Stretch", value: "stretch", icon: icon(<StretchVertical size={15} />) },
] as const;

export const FONT_WEIGHT_OPTIONS = [
  { label: "Light (300)", value: "300" },
  { label: "Regular (400)", value: "400" },
  { label: "Medium (500)", value: "500" },
  { label: "Semibold (600)", value: "600" },
  { label: "Bold (700)", value: "700" },
  { label: "Extra bold (800)", value: "800" },
  { label: "Black (900)", value: "900" },
] as const;

export const alignField = (label = "Alignment") => segmentedField(label, TEXT_ALIGN_OPTIONS);

export function imageField(label: string): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <MediaPickerField label="" value={value ?? ""} onChange={onChange} />
      </FieldLabel>
    ),
  };
}

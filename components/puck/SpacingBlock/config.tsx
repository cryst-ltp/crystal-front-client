/**
 * Spacing Block Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { SpacingBlockProps } from "@/lib/puck/types";
import { numberField, segmentedField } from "@/components/puck/editor/fields";

export const SpacingBlockConfig: ComponentConfig<SpacingBlockProps> = {
  label: "Spacer",
  fields: {
    size: segmentedField("Height", [
      { label: "S", value: "small" },
      { label: "M", value: "medium" },
      { label: "L", value: "large" },
      { label: "XL", value: "xl" },
      { label: "Custom", value: "custom" },
    ]),
    customHeight: numberField("Custom height", {
      min: 0,
      max: 400,
      step: 4,
      unit: "px",
      presets: [8, 16, 24, 40, 80, 120],
    }),
    mobileHeight: numberField("Height on mobile (optional)", {
      min: 0,
      max: 400,
      step: 4,
      unit: "px",
      clearable: true,
    }),
  },
  defaultProps: {
    size: "medium",
    customHeight: 48,
  },
  resolveFields: (data, { fields }) => {
    if (data.props.size === "custom") return fields;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { customHeight, ...rest } = fields;
    return rest as typeof fields;
  },
  render: (props) => {
    return <SpacingBlockComponent {...props} />;
  },
};

const SIZE_PX: Record<Exclude<SpacingBlockProps["size"], "custom">, number> = {
  small: 64,
  medium: 128,
  large: 192,
  xl: 256,
};

function SpacingBlockComponent({ size = "medium", customHeight = 48, mobileHeight }: SpacingBlockProps) {
  const height = size === "custom" ? customHeight : SIZE_PX[size] ?? 128;
  const hasMobile = typeof mobileHeight === "number";

  return (
    <div
      aria-hidden
      className={hasMobile ? "h-[var(--cv-h-sm)] md:h-[var(--cv-h)]" : undefined}
      style={
        hasMobile
          ? ({ "--cv-h": `${height}px`, "--cv-h-sm": `${mobileHeight}px` } as React.CSSProperties)
          : { height }
      }
    />
  );
}

export default SpacingBlockComponent;

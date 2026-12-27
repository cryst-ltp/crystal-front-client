"use client";

import type { ComponentConfig } from "@measured/puck";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  alignField,
  colorField,
  FONT_WEIGHT_OPTIONS,
  numberField,
  segmentedField,
  selectField,
  toggleField,
  VERTICAL_ALIGN_OPTIONS,
} from "@/components/puck/editor/fields";
import {
  blockStyleClassName,
  blockStyleField,
  blockStyleToCss,
  type BlockStyle,
} from "@/components/puck/editor/blockStyle";
import { migrateRowProps } from "@/components/puck/editor/migrate";

type Slot =
  | ((props?: { className?: string; style?: CSSProperties }) => ReactNode)
  | undefined;

const toNum = (v: unknown, fallback: number) => {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : fallback;
};

// ─── Heading ──────────────────────────────────────────────────────────────────

type HeadingProps = {
  text: string;
  level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  fontSize: number;
  fontWeight?: string;
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: "none" | "uppercase" | "capitalize";
  alignment: "left" | "center" | "right";
  color: string;
  highlightColor?: string;
  subtitle?: string;
  subtitleColor?: string;
};

const HEADING_DEFAULT_SIZES: Record<HeadingProps["level"], number> = {
  h1: 48,
  h2: 36,
  h3: 28,
  h4: 22,
  h5: 18,
  h6: 16,
};

export const HeadingBlockConfig: ComponentConfig<HeadingProps> = {
  label: "Heading",
  fields: {
    text: { type: "textarea", label: "Heading text", contentEditable: true },
    subtitle: { type: "textarea", label: "Subtitle (optional)", contentEditable: true },
    level: segmentedField("Heading level", [
      { label: "H1", value: "h1" },
      { label: "H2", value: "h2" },
      { label: "H3", value: "h3" },
      { label: "H4", value: "h4" },
      { label: "H5", value: "h5" },
      { label: "H6", value: "h6" },
    ]),
    alignment: alignField("Alignment"),
    fontSize: numberField("Font size", { min: 12, max: 120, step: 1, unit: "px", presets: [16, 20, 24, 32, 40, 48, 64] }),
    fontWeight: selectField("Font weight", FONT_WEIGHT_OPTIONS),
    lineHeight: numberField("Line height", { min: 0.8, max: 2.5, step: 0.05 }),
    letterSpacing: numberField("Letter spacing", { min: -4, max: 12, step: 0.25, unit: "px" }),
    textTransform: segmentedField("Text case", [
      { label: "Aa", value: "none" },
      { label: "AA", value: "uppercase" },
      { label: "Ab Cd", value: "capitalize" },
    ]),
    color: colorField("Text color"),
    subtitleColor: colorField("Subtitle color"),
  },
  defaultProps: {
    text: "Add a heading",
    subtitle: "",
    level: "h2",
    fontSize: 36,
    fontWeight: "700",
    lineHeight: 1.2,
    letterSpacing: 0,
    textTransform: "none",
    alignment: "left",
    color: "#111827",
    subtitleColor: "#64748b",
  },
  resolveData: ({ props }, { lastData }) => {
    // When the user switches level, suggest a matching size.
    // (lastData is null on first load, so saved custom sizes are never overwritten.)
    if (lastData && lastData.props.level !== props.level && props.level) {
      return { props: { ...props, fontSize: HEADING_DEFAULT_SIZES[props.level] } };
    }
    return { props };
  },
  render: ({
    text,
    subtitle,
    level,
    fontSize = 36,
    fontWeight = "700",
    lineHeight = 1.2,
    letterSpacing = 0,
    textTransform = "none",
    alignment,
    color,
    subtitleColor = "#64748b",
  }) => {
    const Heading = level || "h2";
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-3" style={{ textAlign: alignment }}>
        <Heading
          style={{
            fontSize: `clamp(${Math.min(fontSize, Math.max(18, fontSize * 0.65))}px, 4vw + 0.5rem, ${fontSize}px)`,
            fontWeight: Number(fontWeight),
            lineHeight,
            letterSpacing: `${letterSpacing}px`,
            textTransform,
            color,
            margin: 0,
            whiteSpace: "pre-line",
          }}
        >
          {text}
        </Heading>
        {subtitle && (
          <p
            style={{
              color: subtitleColor,
              fontSize: `${Math.max(14, Math.round(fontSize * 0.45))}px`,
              lineHeight: 1.6,
              marginTop: 10,
              whiteSpace: "pre-line",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    );
  },
};

// ─── Button ───────────────────────────────────────────────────────────────────

type ButtonProps = {
  text: string;
  url: string;
  openInNewTab?: boolean;
  variant: "primary" | "secondary" | "outline" | "accent" | "link";
  size?: "sm" | "md" | "lg" | "xl";
  alignment: "left" | "center" | "right";
  fullWidth?: boolean;
  showArrow?: boolean;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  fontSize?: number;
};

const buttonStyles: Record<ButtonProps["variant"], string> = {
  primary: "bg-[#0D32A3] text-white hover:brightness-110 shadow-lg shadow-blue-900/20",
  secondary: "bg-gray-900 text-white hover:bg-gray-700",
  outline: "border-2 border-[#0D32A3] text-[#0D32A3] hover:bg-blue-50",
  accent: "bg-yellow-400 text-gray-900 hover:bg-yellow-300 shadow-lg shadow-yellow-600/20",
  link: "text-[#0D32A3] underline-offset-4 hover:underline !px-0",
};

const buttonSizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
  xl: "px-10 py-5 text-xl",
};

export const ButtonBlockConfig: ComponentConfig<ButtonProps> = {
  label: "Button",
  fields: {
    text: { type: "text", label: "Button label", contentEditable: true },
    url: { type: "text", label: "Link URL", placeholder: "/booking or https://…" },
    openInNewTab: toggleField("Open in new tab"),
    variant: selectField("Style", [
      { label: "Primary (brand blue)", value: "primary" },
      { label: "Accent (yellow)", value: "accent" },
      { label: "Secondary (dark)", value: "secondary" },
      { label: "Outline", value: "outline" },
      { label: "Text link", value: "link" },
    ]),
    size: segmentedField("Size", [
      { label: "S", value: "sm" },
      { label: "M", value: "md" },
      { label: "L", value: "lg" },
      { label: "XL", value: "xl" },
    ]),
    alignment: alignField("Alignment"),
    fullWidth: toggleField("Full width"),
    showArrow: toggleField("Show arrow icon"),
    backgroundColor: colorField("Custom background"),
    textColor: colorField("Custom text color"),
    borderRadius: numberField("Corner radius", { min: 0, max: 40, unit: "px", presets: [0, 6, 10, 16, 999] }),
    fontSize: numberField("Font size", { min: 10, max: 32, unit: "px", clearable: true }),
  },
  defaultProps: {
    text: "Learn more",
    url: "#",
    openInNewTab: false,
    variant: "primary",
    size: "md",
    alignment: "center",
    fullWidth: false,
    showArrow: false,
    backgroundColor: "",
    textColor: "",
    borderRadius: 10,
  },
  render: ({
    text,
    url,
    openInNewTab,
    variant = "primary",
    size = "md",
    alignment,
    fullWidth,
    showArrow,
    backgroundColor,
    textColor,
    borderRadius = 10,
    fontSize,
  }) => (
    <div className="mx-auto w-full max-w-7xl px-4 py-3" style={{ textAlign: alignment }}>
      <a
        href={url || "#"}
        target={openInNewTab ? "_blank" : undefined}
        rel={openInNewTab ? "noopener noreferrer" : undefined}
        className={cn(
          "group inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 hover:-translate-y-0.5",
          buttonSizes[size],
          buttonStyles[variant],
          fullWidth && "w-full"
        )}
        style={{
          borderRadius: `${borderRadius}px`,
          ...(backgroundColor ? { background: backgroundColor } : {}),
          ...(textColor ? { color: textColor } : {}),
          ...(fontSize ? { fontSize: `${fontSize}px` } : {}),
        }}
      >
        {text}
        {showArrow &&
          (openInNewTab ? (
            <ExternalLink className="h-4 w-4" />
          ) : (
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          ))}
      </a>
    </div>
  ),
};

// ─── Table ── (see ./table.tsx)

export { TableBlockConfig } from "./table";

// ─── Container ────────────────────────────────────────────────────────────────

type ContainerProps = {
  content?: Slot;
  maxWidth: "narrow" | "normal" | "wide" | "full" | "custom";
  customMaxWidth?: number;
  horizontalPadding: boolean;
  paddingX?: number;
};

const containerWidths: Record<Exclude<ContainerProps["maxWidth"], "custom">, string> = {
  narrow: "max-w-3xl",
  normal: "max-w-5xl",
  wide: "max-w-7xl",
  full: "max-w-none",
};

export const ContainerBlockConfig: ComponentConfig<ContainerProps> = {
  label: "Container",
  fields: {
    content: { type: "slot", label: "Content" },
    maxWidth: segmentedField("Maximum width", [
      { label: "Narrow", value: "narrow" },
      { label: "Normal", value: "normal" },
      { label: "Wide", value: "wide" },
      { label: "Full", value: "full" },
      { label: "Custom", value: "custom" },
    ]),
    customMaxWidth: numberField("Custom width", { min: 320, max: 1920, step: 10, unit: "px", presets: [720, 960, 1140, 1320] }),
    horizontalPadding: {
      type: "radio",
      label: "Side padding",
      options: [
        { label: "On", value: true },
        { label: "Off", value: false },
      ],
    },
    paddingX: numberField("Side padding size", { min: 0, max: 96, unit: "px", presets: [16, 24, 32, 48] }),
  },
  defaultProps: { maxWidth: "wide", customMaxWidth: 1140, horizontalPadding: true, paddingX: 16 },
  resolveFields: (data, { fields }) => {
    const out = { ...fields };
    if (data.props.maxWidth !== "custom") delete (out as Record<string, unknown>).customMaxWidth;
    if (!data.props.horizontalPadding) delete (out as Record<string, unknown>).paddingX;
    return out;
  },
  render: ({ content: Content, maxWidth = "wide", customMaxWidth = 1140, horizontalPadding, paddingX = 16 }) => (
    <div
      className={cn("mx-auto w-full", maxWidth !== "custom" && containerWidths[maxWidth])}
      style={{
        ...(maxWidth === "custom" ? { maxWidth: `${customMaxWidth}px` } : {}),
        ...(horizontalPadding ? { paddingLeft: paddingX, paddingRight: paddingX } : {}),
      }}
    >
      {Content && <Content />}
    </div>
  ),
};

// ─── Section ──────────────────────────────────────────────────────────────────

type SectionProps = {
  content?: Slot;
  backgroundColor: string;
  textColor?: string;
  verticalPadding: "none" | "small" | "medium" | "large" | "xl";
  contentWidth?: "full" | "wide" | "normal" | "narrow";
};

const sectionPadding: Record<SectionProps["verticalPadding"], string> = {
  none: "py-0",
  small: "py-6",
  medium: "py-12",
  large: "py-20",
  xl: "py-28",
};

const sectionWidths: Record<NonNullable<SectionProps["contentWidth"]>, string> = {
  full: "",
  wide: "mx-auto max-w-7xl",
  normal: "mx-auto max-w-5xl",
  narrow: "mx-auto max-w-3xl",
};

export const SectionBlockConfig: ComponentConfig<SectionProps> = {
  label: "Section",
  fields: {
    content: { type: "slot", label: "Section content" },
    backgroundColor: colorField("Background color"),
    textColor: colorField("Text color"),
    verticalPadding: segmentedField("Vertical spacing", [
      { label: "None", value: "none" },
      { label: "S", value: "small" },
      { label: "M", value: "medium" },
      { label: "L", value: "large" },
      { label: "XL", value: "xl" },
    ]),
    contentWidth: segmentedField("Content width", [
      { label: "Full", value: "full" },
      { label: "Wide", value: "wide" },
      { label: "Normal", value: "normal" },
      { label: "Narrow", value: "narrow" },
    ]),
  },
  defaultProps: { backgroundColor: "#ffffff", textColor: "", verticalPadding: "medium", contentWidth: "full" },
  render: ({ content: Content, backgroundColor, textColor, verticalPadding = "medium", contentWidth = "full" }) => (
    <section
      className={sectionPadding[verticalPadding] ?? "py-12"}
      style={{ backgroundColor, ...(textColor ? { color: textColor } : {}) }}
    >
      <div className={sectionWidths[contentWidth]}>{Content && <Content />}</div>
    </section>
  ),
};

// ─── Row ──────────────────────────────────────────────────────────────────────
//
// Row is a flex container with ONE drop area that only accepts Column blocks.
// Drag "Column" blocks into it; each Column sets its own width.
// Old rows (fixed column1..column6 slots) are converted by migrateRowProps —
// in the editor (resolveData) and on the live site (PuckRenderer).

type RowProps = {
  version?: number;
  columns?: Slot;
  gap: number;
  rowGap?: number;
  verticalAlign?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  stackOn?: "mobile" | "tablet" | "never";
  reverseOnMobile?: boolean;
  maxWidth?: "full" | "wide" | "normal" | "narrow";
  sidePadding?: boolean;
};

const resolveGap = (gap: unknown) => toNum(gap, 24);

const rowMaxWidths: Record<NonNullable<RowProps["maxWidth"]>, string> = {
  full: "max-w-none",
  wide: "max-w-7xl",
  normal: "max-w-5xl",
  narrow: "max-w-3xl",
};

// Stacking: force every column to 100% below the breakpoint
const stackClasses: Record<NonNullable<RowProps["stackOn"]>, string> = {
  mobile: "max-md:[&>*]:basis-full! max-md:[&>*]:max-w-full!",
  tablet: "max-lg:[&>*]:basis-full! max-lg:[&>*]:max-w-full!",
  never: "",
};
const reverseClasses: Record<NonNullable<RowProps["stackOn"]>, string> = {
  mobile: "max-md:flex-wrap-reverse",
  tablet: "max-lg:flex-wrap-reverse",
  never: "",
};
const justifyMap = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" } as const;

const newColumn = (width: ColumnWidth = "equal", customWidth?: number, content: unknown[] = []) => ({
  type: "ColumnBlock",
  props: { width, customWidth: customWidth ?? 50, verticalAlign: "start", content },
});

export const RowBlockConfig: ComponentConfig<RowProps> = {
  label: "Columns",
  fields: {
    columns: { type: "slot", label: "Columns", allow: ["ColumnBlock"] },
    gap: numberField("Space between columns", { min: 0, max: 120, unit: "px", presets: [0, 12, 24, 32, 48, 64] }),
    rowGap: numberField("Space between stacked columns", { min: 0, max: 120, unit: "px", presets: [0, 16, 24, 32] }),
    verticalAlign: segmentedField("Vertical alignment", VERTICAL_ALIGN_OPTIONS),
    justify: segmentedField("Horizontal alignment", [
      { label: "Start", value: "start" },
      { label: "Center", value: "center" },
      { label: "End", value: "end" },
      { label: "Spread", value: "between" },
    ]),
    stackOn: segmentedField("Stack columns on", [
      { label: "Mobile", value: "mobile" },
      { label: "Tablet", value: "tablet" },
      { label: "Never", value: "never" },
    ]),
    reverseOnMobile: toggleField("Reverse order when stacked"),
    maxWidth: segmentedField("Columns width", [
      { label: "Full", value: "full" },
      { label: "Wide", value: "wide" },
      { label: "Normal", value: "normal" },
      { label: "Narrow", value: "narrow" },
    ]),
    sidePadding: toggleField("Side padding"),
  },
  defaultProps: {
    version: 2,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: [newColumn(), newColumn()] as any,
    gap: 24,
    rowGap: 24,
    verticalAlign: "stretch",
    justify: "start",
    stackOn: "mobile",
    reverseOnMobile: false,
    maxWidth: "wide",
    sidePadding: true,
  },
  // Old rows (fixed column1..column6 slots) are converted into Column blocks
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resolveData: ({ props }) => ({ props: migrateRowProps(props) as any }),
  render: (props) => {
    const {
      columns: Columns,
      gap,
      rowGap,
      verticalAlign = "stretch",
      justify = "start",
      stackOn = "mobile",
      reverseOnMobile,
      maxWidth = "wide",
      sidePadding = true,
    } = props;
    const colGap = resolveGap(gap);
    const stackedGap = typeof rowGap === "number" ? rowGap : colGap;

    return (
      <div className={cn("mx-auto w-full", sidePadding && "px-4", rowMaxWidths[maxWidth])}>
        {Columns && (
          <Columns
            className={cn("flex flex-wrap", stackClasses[stackOn], reverseOnMobile && reverseClasses[stackOn])}
            style={
              {
                "--cv-gap": `${colGap}px`,
                columnGap: `${colGap}px`,
                rowGap: `${stackedGap}px`,
                alignItems: verticalAlign,
                justifyContent: justifyMap[justify],
                minHeight: 40,
              } as CSSProperties
            }
          />
        )}
      </div>
    );
  },
};

// ─── Column ───────────────────────────────────────────────────────────────────
//
// A standalone block. Drop it into a Columns block (or anywhere). `inline` means Puck
// attaches drag handles to the column itself, so it can be a real flex item.

type ColumnWidth = "equal" | "auto" | "1/4" | "1/3" | "1/2" | "2/3" | "3/4" | "full" | "custom";

type ColumnProps = {
  content?: Slot;
  width: ColumnWidth | "narrow" | "wide";
  customWidth?: number;
  verticalAlign?: "start" | "center" | "end";
  horizontalAlign?: "left" | "center" | "right";
  blockStyle?: BlockStyle;
};

const FRACTIONS: Record<string, number> = {
  "1/4": 0.25,
  "1/3": 1 / 3,
  "1/2": 0.5,
  "2/3": 2 / 3,
  "3/4": 0.75,
  full: 1,
  // legacy values
  narrow: 1 / 3,
  wide: 2 / 3,
};

const columnFlex = (width: ColumnProps["width"], custom = 50) => {
  if (width === "equal") return "1 1 0%";
  if (width === "auto") return "0 1 auto";
  const f = width === "custom" ? Math.min(100, Math.max(5, custom)) / 100 : FRACTIONS[width] ?? 0;
  if (!f) return "1 1 0%";
  // subtract this column's share of the row gap so fractions add up to 100%
  return `0 0 calc(${(f * 100).toFixed(4)}% - var(--cv-gap, 0px) * ${(1 - f).toFixed(4)})`;
};

export const ColumnBlockConfig: ComponentConfig<ColumnProps> = {
  label: "Row",
  inline: true,
  fields: {
    content: { type: "slot", label: "Row content" },
    width: selectField("Row width", [
      { label: "Equal (share space)", value: "equal" },
      { label: "Fit content", value: "auto" },
      { label: "1/4 — quarter", value: "1/4" },
      { label: "1/3 — third", value: "1/3" },
      { label: "1/2 — half", value: "1/2" },
      { label: "2/3 — two thirds", value: "2/3" },
      { label: "3/4 — three quarters", value: "3/4" },
      { label: "Full width", value: "full" },
      { label: "Custom %", value: "custom" },
    ]),
    customWidth: numberField("Custom width", { min: 5, max: 100, step: 1, unit: "%", presets: [20, 25, 33, 40, 50, 60, 75] }),
    verticalAlign: segmentedField("Vertical alignment", [
      { label: "Top", value: "start" },
      { label: "Middle", value: "center" },
      { label: "Bottom", value: "end" },
    ]),
    horizontalAlign: alignField("Text alignment"),
    blockStyle: blockStyleField,
  },
  defaultProps: { width: "equal", customWidth: 50, verticalAlign: "start", horizontalAlign: "left", blockStyle: {} },
  resolveFields: (data, { fields }) => {
    if (data.props.width === "custom") return fields;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { customWidth, ...rest } = fields;
    return rest as typeof fields;
  },
  render: ({ content: Content, width = "equal", customWidth = 50, verticalAlign = "start", horizontalAlign, blockStyle, puck }) => (
    <div
      ref={puck.dragRef}
      className={cn("flex min-w-0 flex-col", blockStyleClassName(blockStyle))}
      style={{
        ...blockStyleToCss(blockStyle),
        flex: columnFlex(width, customWidth),
        maxWidth: "100%",
        justifyContent: verticalAlign === "start" ? "flex-start" : verticalAlign === "end" ? "flex-end" : "center",
        textAlign: horizontalAlign,
      }}
    >
      {Content && <Content style={{ minHeight: 48 }} />}
    </div>
  ),
};

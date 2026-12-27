/**
 * Block Style
 * A universal "Design" panel added to every block, letting editors tweak
 * spacing, typography, background, border, size and visibility per block —
 * with no code. `withBlockStyle()` adds the field and applies the styles.
 *
 * Saved data is backwards-compatible: blocks without `blockStyle` render
 * exactly as before (no wrapper element is added).
 */

"use client";

import type { ComponentConfig, CustomField } from "@measured/puck";
import type { CSSProperties, ReactNode } from "react";
import {
  Eye,
  Maximize2,
  Move,
  Paintbrush,
  RotateCcw,
  Settings2,
  Square,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "@/components/puck/shared/MediapickerField";
import {
  ColorControl,
  ControlRow,
  NumberControl,
  PanelSection,
  SegmentedControl,
  SelectControl,
  SpacingControl,
  ToggleControl,
  type Sides,
} from "./controls";
import { FONT_WEIGHT_OPTIONS, TEXT_ALIGN_JUSTIFY_OPTIONS } from "./fields";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BlockStyle = {
  padding?: Sides;
  margin?: Sides;

  fontSize?: number;
  lineHeight?: number;
  fontWeight?: string;
  letterSpacing?: number;
  textAlign?: "left" | "center" | "right" | "justify";
  textColor?: string;

  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: "cover" | "contain" | "auto";
  overlayColor?: string;
  overlayOpacity?: number;

  borderWidth?: number;
  borderStyle?: "solid" | "dashed" | "dotted";
  borderColor?: string;
  borderRadius?: number;
  shadow?: "none" | "sm" | "md" | "lg" | "xl";

  maxWidth?: number;
  minHeight?: number;
  centerContent?: boolean;

  hideOnMobile?: boolean;
  hideOnTablet?: boolean;
  hideOnDesktop?: boolean;

  anchorId?: string;
  className?: string;
};

// ─── CSS builder ──────────────────────────────────────────────────────────────

const SHADOWS: Record<NonNullable<BlockStyle["shadow"]>, string | undefined> = {
  none: undefined,
  sm: "0 1px 2px rgba(15,23,42,.06), 0 1px 3px rgba(15,23,42,.08)",
  md: "0 4px 12px rgba(15,23,42,.08), 0 2px 4px rgba(15,23,42,.06)",
  lg: "0 12px 28px rgba(15,23,42,.10), 0 4px 10px rgba(15,23,42,.06)",
  xl: "0 24px 48px rgba(15,23,42,.14), 0 8px 16px rgba(15,23,42,.08)",
};

const sides = (s: Sides | undefined, prop: "padding" | "margin"): CSSProperties => {
  if (!s) return {};
  const out: Record<string, string> = {};
  (["top", "right", "bottom", "left"] as const).forEach((k) => {
    const v = s[k];
    if (typeof v === "number") out[`${prop}${k[0].toUpperCase()}${k.slice(1)}`] = `${v}px`;
  });
  return out as CSSProperties;
};

const num = (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v);

export function blockStyleToCss(s: BlockStyle | undefined): CSSProperties {
  if (!s) return {};
  const css: CSSProperties = {
    ...sides(s.padding, "padding"),
    ...sides(s.margin, "margin"),
  };

  if (num(s.fontSize)) css.fontSize = `${s.fontSize}px`;
  if (num(s.lineHeight)) css.lineHeight = s.lineHeight;
  if (s.fontWeight) css.fontWeight = Number(s.fontWeight);
  if (num(s.letterSpacing)) css.letterSpacing = `${s.letterSpacing}px`;
  if (s.textAlign) css.textAlign = s.textAlign;
  if (s.textColor) css.color = s.textColor;

  if (s.backgroundColor) css.backgroundColor = s.backgroundColor;
  if (s.backgroundImage) {
    css.backgroundImage = `url("${s.backgroundImage}")`;
    css.backgroundSize = s.backgroundSize || "cover";
    css.backgroundPosition = "center";
    css.backgroundRepeat = "no-repeat";
  }

  if (num(s.borderWidth) && s.borderWidth > 0) {
    css.borderWidth = `${s.borderWidth}px`;
    css.borderStyle = s.borderStyle || "solid";
    css.borderColor = s.borderColor || "#E5E7EB";
  }
  if (num(s.borderRadius)) {
    css.borderRadius = `${s.borderRadius}px`;
    css.overflow = "hidden";
  }
  if (s.shadow && SHADOWS[s.shadow]) css.boxShadow = SHADOWS[s.shadow];

  if (num(s.maxWidth)) {
    css.maxWidth = `${s.maxWidth}px`;
    if (s.centerContent !== false) {
      css.marginLeft = css.marginLeft ?? "auto";
      css.marginRight = css.marginRight ?? "auto";
    }
  }
  if (num(s.minHeight)) css.minHeight = `${s.minHeight}px`;

  return css;
}

const hasAnyValue = (s: BlockStyle | undefined) => {
  if (!s) return false;
  return Object.values(s).some((v) => {
    if (v === undefined || v === null || v === "" || v === false) return false;
    if (typeof v === "object") return Object.values(v).some((x) => x !== undefined && x !== null);
    return true;
  });
};

/** Responsive visibility + custom classes for a block style. */
export function blockStyleClassName(s: BlockStyle | undefined) {
  if (!s) return "";
  return cn(
    s.hideOnMobile && "max-md:hidden",
    s.hideOnTablet && "md:max-lg:hidden",
    s.hideOnDesktop && "lg:hidden",
    s.className
  );
}

// ─── Wrapper ──────────────────────────────────────────────────────────────────

export function BlockStyleWrapper({
  blockStyle,
  children,
}: {
  blockStyle?: BlockStyle;
  children: ReactNode;
}) {
  if (!hasAnyValue(blockStyle)) return <>{children}</>;
  const s = blockStyle as BlockStyle;

  const hasOverlay = !!s.overlayColor && num(s.overlayOpacity) && s.overlayOpacity > 0;
  const style = blockStyleToCss(s);
  if (hasOverlay) style.position = "relative";

  return (
    <div
      id={s.anchorId || undefined}
      data-cv-block=""
      className={cn("cv-block-style", blockStyleClassName(s))}
      style={style}
    >
      {hasOverlay && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: s.overlayColor,
            opacity: (s.overlayOpacity as number) / 100,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}
      {hasOverlay ? <div style={{ position: "relative", zIndex: 1 }}>{children}</div> : children}
    </div>
  );
}

// ─── Design panel (custom field) ──────────────────────────────────────────────

function countSet(s: BlockStyle, keys: (keyof BlockStyle)[]) {
  return keys.filter((k) => {
    const v = s[k];
    if (v === undefined || v === "" || v === false || v === null) return false;
    if (typeof v === "object") return Object.values(v).some((x) => x !== undefined);
    return true;
  }).length;
}

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="cv-badge">{n}</span> : null;

function DesignPanel({
  value,
  onChange,
  readOnly,
}: {
  value: BlockStyle | undefined;
  onChange: (v: BlockStyle) => void;
  readOnly?: boolean;
}) {
  const s = value ?? {};
  const set = <K extends keyof BlockStyle>(key: K, v: BlockStyle[K]) => onChange({ ...s, [key]: v });

  const total = countSet(s, Object.keys(s) as (keyof BlockStyle)[]);

  return (
    <div className="cv-design">
      <div className="cv-design-head">
        <div>
          <div className="cv-design-title">
            <Paintbrush size={14} /> Design
          </div>
          <div className="cv-design-sub">Fine-tune how this block looks. Changes preview instantly.</div>
        </div>
        {total > 0 && !readOnly && (
          <button type="button" className="cv-reset-btn" onClick={() => onChange({})} title="Reset all design settings">
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>

      <PanelSection
        title="Spacing"
        icon={<Move size={14} />}
        defaultOpen
        badge={<Badge n={countSet(s, ["padding", "margin"])} />}
      >
        <ControlRow label="Padding" hint="inside, px">
          <SpacingControl value={s.padding} onChange={(v) => set("padding", v)} readOnly={readOnly} />
        </ControlRow>
        <ControlRow label="Margin" hint="outside, px">
          <SpacingControl value={s.margin} onChange={(v) => set("margin", v)} readOnly={readOnly} />
        </ControlRow>
      </PanelSection>

      <PanelSection
        title="Typography"
        icon={<Type size={14} />}
        badge={<Badge n={countSet(s, ["fontSize", "lineHeight", "fontWeight", "letterSpacing", "textAlign", "textColor"])} />}
      >
        <p className="cv-note">Applies to text in this block that doesn&apos;t set its own style.</p>
        <div className="cv-grid-2">
          <ControlRow label="Font size" hint="px">
            <NumberControl
              compact
              clearable
              min={8}
              max={120}
              step={1}
              value={s.fontSize}
              onChange={(v) => set("fontSize", v)}
              readOnly={readOnly}
            />
          </ControlRow>
          <ControlRow label="Line height">
            <NumberControl
              compact
              clearable
              min={0.8}
              max={3}
              step={0.05}
              value={s.lineHeight}
              onChange={(v) => set("lineHeight", v)}
              readOnly={readOnly}
            />
          </ControlRow>
        </div>
        <div className="cv-grid-2">
          <ControlRow label="Weight">
            <SelectControl
              value={s.fontWeight}
              placeholder="Default"
              options={FONT_WEIGHT_OPTIONS}
              onChange={(v) => set("fontWeight", v || undefined)}
              readOnly={readOnly}
            />
          </ControlRow>
          <ControlRow label="Letter spacing" hint="px">
            <NumberControl
              compact
              clearable
              min={-5}
              max={20}
              step={0.5}
              value={s.letterSpacing}
              onChange={(v) => set("letterSpacing", v)}
              readOnly={readOnly}
            />
          </ControlRow>
        </div>
        <ControlRow label="Text align">
          <SegmentedControl
            value={s.textAlign}
            options={TEXT_ALIGN_JUSTIFY_OPTIONS}
            onChange={(v) => set("textAlign", v === s.textAlign ? undefined : v)}
            readOnly={readOnly}
          />
        </ControlRow>
        <ControlRow label="Text color">
          <ColorControl value={s.textColor} onChange={(v) => set("textColor", v || undefined)} readOnly={readOnly} />
        </ControlRow>
      </PanelSection>

      <PanelSection
        title="Background"
        icon={<Paintbrush size={14} />}
        badge={<Badge n={countSet(s, ["backgroundColor", "backgroundImage", "overlayColor"])} />}
      >
        <ControlRow label="Color">
          <ColorControl
            value={s.backgroundColor}
            onChange={(v) => set("backgroundColor", v || undefined)}
            readOnly={readOnly}
          />
        </ControlRow>
        <ControlRow label="Image">
          <MediaPickerField
            label=""
            value={s.backgroundImage ?? ""}
            onChange={(v: string) => set("backgroundImage", v || undefined)}
          />
        </ControlRow>
        {s.backgroundImage && (
          <>
            <ControlRow label="Image fit">
              <SegmentedControl
                value={s.backgroundSize ?? "cover"}
                options={[
                  { label: "Cover", value: "cover" },
                  { label: "Contain", value: "contain" },
                  { label: "Original", value: "auto" },
                ]}
                onChange={(v) => set("backgroundSize", v)}
                readOnly={readOnly}
              />
            </ControlRow>
            <ControlRow label="Overlay color">
              <ColorControl
                value={s.overlayColor}
                onChange={(v) => set("overlayColor", v || undefined)}
                readOnly={readOnly}
              />
            </ControlRow>
            <ControlRow label="Overlay opacity" hint="%">
              <NumberControl
                min={0}
                max={100}
                step={5}
                unit="%"
                value={s.overlayOpacity ?? 0}
                onChange={(v) => set("overlayOpacity", v)}
                readOnly={readOnly}
              />
            </ControlRow>
          </>
        )}
      </PanelSection>

      <PanelSection
        title="Border & Shadow"
        icon={<Square size={14} />}
        badge={<Badge n={countSet(s, ["borderWidth", "borderRadius", "shadow"])} />}
      >
        <div className="cv-grid-2">
          <ControlRow label="Border width" hint="px">
            <NumberControl
              compact
              clearable
              min={0}
              max={20}
              value={s.borderWidth}
              onChange={(v) => set("borderWidth", v)}
              readOnly={readOnly}
            />
          </ControlRow>
          <ControlRow label="Corner radius" hint="px">
            <NumberControl
              compact
              clearable
              min={0}
              max={80}
              value={s.borderRadius}
              onChange={(v) => set("borderRadius", v)}
              readOnly={readOnly}
            />
          </ControlRow>
        </div>
        {num(s.borderWidth) && s.borderWidth > 0 && (
          <>
            <ControlRow label="Border style">
              <SegmentedControl
                value={s.borderStyle ?? "solid"}
                options={[
                  { label: "Solid", value: "solid" },
                  { label: "Dashed", value: "dashed" },
                  { label: "Dotted", value: "dotted" },
                ]}
                onChange={(v) => set("borderStyle", v)}
                readOnly={readOnly}
              />
            </ControlRow>
            <ControlRow label="Border color">
              <ColorControl
                value={s.borderColor}
                onChange={(v) => set("borderColor", v || undefined)}
                readOnly={readOnly}
              />
            </ControlRow>
          </>
        )}
        <ControlRow label="Shadow">
          <SegmentedControl
            value={s.shadow ?? "none"}
            options={[
              { label: "None", value: "none" },
              { label: "S", value: "sm" },
              { label: "M", value: "md" },
              { label: "L", value: "lg" },
              { label: "XL", value: "xl" },
            ]}
            onChange={(v) => set("shadow", v === "none" ? undefined : v)}
            readOnly={readOnly}
          />
        </ControlRow>
      </PanelSection>

      <PanelSection
        title="Size"
        icon={<Maximize2 size={14} />}
        badge={<Badge n={countSet(s, ["maxWidth", "minHeight"])} />}
      >
        <ControlRow label="Max width" hint="px — empty = full">
          <NumberControl
            clearable
            min={200}
            max={1920}
            step={10}
            unit="px"
            presets={[640, 768, 960, 1152, 1280]}
            value={s.maxWidth}
            onChange={(v) => set("maxWidth", v)}
            readOnly={readOnly}
          />
        </ControlRow>
        <ControlRow label="Min height" hint="px">
          <NumberControl
            clearable
            min={0}
            max={1200}
            step={10}
            unit="px"
            value={s.minHeight}
            onChange={(v) => set("minHeight", v)}
            readOnly={readOnly}
          />
        </ControlRow>
      </PanelSection>

      <PanelSection
        title="Visibility"
        icon={<Eye size={14} />}
        badge={<Badge n={countSet(s, ["hideOnMobile", "hideOnTablet", "hideOnDesktop"])} />}
      >
        <p className="cv-note">Switch the preview device in the top bar to check each screen size.</p>
        <ToggleControl label="Hide on mobile" value={s.hideOnMobile} onChange={(v) => set("hideOnMobile", v)} readOnly={readOnly} />
        <ToggleControl label="Hide on tablet" value={s.hideOnTablet} onChange={(v) => set("hideOnTablet", v)} readOnly={readOnly} />
        <ToggleControl label="Hide on desktop" value={s.hideOnDesktop} onChange={(v) => set("hideOnDesktop", v)} readOnly={readOnly} />
      </PanelSection>

      <PanelSection
        title="Advanced"
        icon={<Settings2 size={14} />}
        badge={<Badge n={countSet(s, ["anchorId", "className"])} />}
      >
        <ControlRow label="Anchor ID" hint="for #links">
          <input
            className="cv-text-input"
            placeholder="e.g. pricing"
            value={s.anchorId ?? ""}
            readOnly={readOnly}
            onChange={(e) => set("anchorId", e.target.value.replace(/\s+/g, "-") || undefined)}
          />
        </ControlRow>
        <ControlRow label="CSS classes">
          <input
            className="cv-text-input"
            placeholder="optional"
            value={s.className ?? ""}
            readOnly={readOnly}
            onChange={(e) => set("className", e.target.value || undefined)}
          />
        </ControlRow>
      </PanelSection>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const blockStyleField: CustomField<any> = {
  type: "custom",
  label: "Design",
  render: ({ value, onChange, readOnly }) => (
    <DesignPanel value={value} onChange={onChange} readOnly={readOnly} />
  ),
};

// ─── HOC ──────────────────────────────────────────────────────────────────────

/**
 * Adds the universal Design panel to a component config and applies the
 * chosen styles around its output (in the editor and on the live site).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withBlockStyle<C extends ComponentConfig<any>>(config: C): C {
  if (!config || (config.fields && "blockStyle" in config.fields)) return config;
  const Inner = config.render;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const render = (props: any) => (
    <BlockStyleWrapper blockStyle={props.blockStyle}>
      <Inner {...props} />
    </BlockStyleWrapper>
  );

  return {
    ...config,
    fields: { ...(config.fields ?? {}), blockStyle: blockStyleField },
    render,
  } as C;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withBlockStyleAll<T extends Record<string, ComponentConfig<any>>>(
  components: T,
  exclude: string[] = []
): T {
  const out: Record<string, unknown> = {};
  for (const [name, cfg] of Object.entries(components)) {
    out[name] = exclude.includes(name) ? cfg : withBlockStyle(cfg);
  }
  return out as T;
}

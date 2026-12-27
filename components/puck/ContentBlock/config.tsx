/**
 * Content Block Puck Component — "Content Editor"
 * Uses CKEditor 5 for rich-text editing while retaining the existing stored HTML.
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { cn } from "@/lib/utils/helpers";
import { CKEditorField } from "@/components/puck/CKEditorField";
import {
  colorField,
  numberField,
  segmentedField,
  TEXT_ALIGN_JUSTIFY_OPTIONS,
} from "@/components/puck/editor/fields";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ContentEditorProps {
  content: string;
  alignment: "left" | "center" | "right" | "justify";
  maxWidth: "narrow" | "normal" | "wide" | "full";
  fontSize: string;
  lineHeight: string;
  textColor: string;
  linkColor?: string;
}

// ─── Puck Config ───────────────────────────────────────────────────────────────

export const ContentBlockConfig: ComponentConfig<ContentEditorProps> = {
  label: "Content Editor",

  fields: {
    content: {
      type: "custom",
      label: "Text content",
      render: ({ value, onChange }) => (
        <CKEditorField value={value ?? ""} onChange={onChange} />
      ),
    },

    fontSize: numberField("Font size", {
      min: 10,
      max: 64,
      step: 1,
      unit: "px",
      store: "unit-string",
      presets: [14, 16, 18, 20, 24],
    }),

    lineHeight: numberField("Line height", {
      min: 1,
      max: 2.5,
      step: 0.05,
      store: "string",
      presets: [1.25, 1.4, 1.6, 1.8, 2],
    }),

    textColor: colorField("Text color", [
      "#0f172a",
      "#334155",
      "#64748b",
      "#0D32A3",
      "#1d4ed8",
      "#15803d",
      "#b91c1c",
      "#ea580c",
      "#7e22ce",
      "#ffffff",
    ]),

    linkColor: colorField("Link color", ["#2563eb", "#0D32A3", "#1d4ed8", "#0f172a", "#b45309", "#15803d"]),

    alignment: segmentedField("Alignment", TEXT_ALIGN_JUSTIFY_OPTIONS),

    maxWidth: segmentedField("Content width", [
      { label: "Narrow", value: "narrow" },
      { label: "Normal", value: "normal" },
      { label: "Wide", value: "wide" },
      { label: "Full", value: "full" },
    ]),
  },

  defaultProps: {
    content: "<p>Start writing your content here...</p>",
    fontSize: "16px",
    lineHeight: "1.6",
    textColor: "#0f172a",
    linkColor: "#2563eb",
    alignment: "left",
    maxWidth: "normal",
  },

  render: (props) => <ContentBlockRenderer {...props} />,
};

// ─── Renderer (Front-end output) ───────────────────────────────────────────────

function ContentBlockRenderer({
  content,
  alignment = "left",
  maxWidth = "normal",
  fontSize = "16px",
  lineHeight = "1.6",
  textColor = "#0f172a",
  linkColor = "#2563eb",
}: ContentEditorProps) {
  const maxWidthClasses = {
    narrow: "max-w-2xl",
    normal: "max-w-5xl",
    wide: "max-w-7xl",
    full: "max-w-full",
  };

  return (
    <section className="pt-3 md:pt-4 bg-white">
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "mx-auto prose prose-slate max-w-none bg-transparent",
            // Links: always blue (configurable) + underlined, even though Tailwind's reset strips them
            "[&_a]:text-[var(--cv-link)] [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[3px] [&_a]:transition-colors",
            "[&_a:hover]:decoration-2 [&_a:hover]:brightness-75",
            maxWidthClasses[maxWidth]
          )}
          style={{
            fontSize,
            lineHeight,
            color: textColor,
            textAlign: alignment,
            ["--cv-link" as string]: linkColor || "#2563eb",
          }}
          dangerouslySetInnerHTML={{ __html: content || "" }}
        />
      </div>
    </section>
  );
}

export default ContentBlockRenderer;

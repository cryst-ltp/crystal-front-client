/**
 * FAQ Block — accordion of questions & answers with optional FAQ schema (SEO).
 */

"use client";

import { useId, useState } from "react";
import type { ComponentConfig } from "@measured/puck";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  alignField,
  colorField,
  numberField,
  segmentedField,
  toggleField,
} from "@/components/puck/editor/fields";

type FAQItem = { question: string; answer: string };

export type FAQProps = {
  title?: string;
  subtitle?: string;
  headingAlign?: "left" | "center" | "right";
  items: FAQItem[];
  style?: "cards" | "lines" | "minimal";
  icon?: "chevron" | "plus";
  allowMultiple?: boolean;
  openFirst?: boolean;
  columns?: "1" | "2";
  addSchema?: boolean;
  questionColor?: string;
  answerColor?: string;
  accentColor?: string;
  cardBackground?: string;
  questionSize?: number;
  answerSize?: number;
  maxWidth?: "full" | "wide" | "normal" | "narrow";
};

const widths = { full: "max-w-none", wide: "max-w-7xl", normal: "max-w-4xl", narrow: "max-w-2xl" } as const;

function FAQView(p: FAQProps & { isEditing?: boolean }) {
  const {
    title,
    subtitle,
    headingAlign = "center",
    items = [],
    style = "cards",
    icon = "chevron",
    allowMultiple = false,
    openFirst = true,
    columns = "1",
    addSchema = true,
    questionColor = "#0F172A",
    answerColor = "#475569",
    accentColor = "#0D32A3",
    cardBackground = "#FFFFFF",
    questionSize = 17,
    answerSize = 15,
    maxWidth = "normal",
    isEditing,
  } = p;

  const [open, setOpen] = useState<number[]>(openFirst ? [0] : []);
  const uid = useId();

  const toggle = (i: number) =>
    setOpen((cur) =>
      cur.includes(i) ? cur.filter((x) => x !== i) : allowMultiple ? [...cur, i] : [i]
    );

  const schema =
    addSchema && items.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items
            .filter((it) => it.question)
            .map((it) => ({
              "@type": "Question",
              name: it.question,
              acceptedAnswer: { "@type": "Answer", text: it.answer },
            })),
        }
      : null;

  return (
    <section className={cn("mx-auto w-full px-4 py-10", widths[maxWidth])}>
      {(title || subtitle) && (
        <div className="mb-8" style={{ textAlign: headingAlign }}>
          {title && (
            <h2 className="text-3xl font-bold md:text-4xl" style={{ color: questionColor }}>
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-3 text-base md:text-lg" style={{ color: answerColor }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className={cn("grid gap-3", columns === "2" && "md:grid-cols-2 md:gap-4")}>
        {items.map((item, i) => {
          // While editing, show every answer so content can be checked at a glance
          const isOpen = isEditing || open.includes(i);
          const panelId = `${uid}-faq-${i}`;
          return (
            <div
              key={i}
              className={cn(
                "transition-shadow",
                style === "cards" && "rounded-xl border border-gray-200 shadow-sm hover:shadow-md",
                style === "lines" && "border-b border-gray-200",
                style === "minimal" && ""
              )}
              style={{
                background: style === "cards" ? cardBackground : undefined,
                borderColor: style !== "minimal" && isOpen ? `${accentColor}55` : undefined,
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                className={cn(
                  "flex w-full items-center justify-between gap-4 text-left font-semibold",
                  style === "cards" ? "px-5 py-4" : "py-4"
                )}
                style={{ color: questionColor, fontSize: questionSize }}
              >
                <span>{item.question || "Question"}</span>
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300",
                    icon === "chevron" && isOpen && "rotate-180"
                  )}
                  style={{ background: `${accentColor}14`, color: accentColor }}
                >
                  {icon === "plus" ? (
                    isOpen ? <Minus size={15} /> : <Plus size={15} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </span>
              </button>
              <div
                id={panelId}
                role="region"
                className="grid transition-[grid-template-rows] duration-300 ease-out"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div
                    className={cn("whitespace-pre-line leading-relaxed", style === "cards" ? "px-5 pb-5" : "pb-5")}
                    style={{ color: answerColor, fontSize: answerSize }}
                  >
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {schema && !isEditing && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      )}
    </section>
  );
}

export const FAQBlockConfig: ComponentConfig<FAQProps> = {
  label: "FAQ",
  fields: {
    title: { type: "text", label: "Title", contentEditable: true },
    subtitle: { type: "textarea", label: "Subtitle", contentEditable: true },
    headingAlign: alignField("Title alignment"),
    items: {
      type: "array",
      label: "Questions",
      arrayFields: {
        question: { type: "text", label: "Question" },
        answer: { type: "textarea", label: "Answer" },
      },
      defaultItemProps: { question: "New question?", answer: "Write the answer here." },
      getItemSummary: (item, i) => item?.question || `Question ${(i ?? 0) + 1}`,
    },
    style: segmentedField("Style", [
      { label: "Cards", value: "cards" },
      { label: "Lines", value: "lines" },
      { label: "Minimal", value: "minimal" },
    ]),
    icon: segmentedField("Icon", [
      { label: "Chevron", value: "chevron" },
      { label: "Plus / minus", value: "plus" },
    ]),
    columns: segmentedField("Columns", [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
    ]),
    maxWidth: segmentedField("Width", [
      { label: "Full", value: "full" },
      { label: "Wide", value: "wide" },
      { label: "Normal", value: "normal" },
      { label: "Narrow", value: "narrow" },
    ]),
    openFirst: toggleField("Open first question"),
    allowMultiple: toggleField("Allow several open at once"),
    addSchema: toggleField("Add FAQ schema for Google"),
    questionColor: colorField("Question color"),
    answerColor: colorField("Answer color"),
    accentColor: colorField("Accent color"),
    cardBackground: colorField("Card background"),
    questionSize: numberField("Question size", { min: 12, max: 32, unit: "px" }),
    answerSize: numberField("Answer size", { min: 12, max: 24, unit: "px" }),
  },
  defaultProps: {
    title: "Frequently asked questions",
    subtitle: "Everything you need to know about our car wash & valeting services.",
    headingAlign: "center",
    items: [
      { question: "How long does a full valet take?", answer: "A full valet usually takes between 1.5 and 3 hours depending on the size and condition of your vehicle." },
      { question: "Do I need to book in advance?", answer: "Walk-ins are welcome, but booking online guarantees your slot and skips the queue." },
      { question: "Which payment methods do you accept?", answer: "We accept all major cards, Apple Pay, Google Pay and gift vouchers." },
    ],
    style: "cards",
    icon: "chevron",
    columns: "1",
    maxWidth: "normal",
    openFirst: true,
    allowMultiple: false,
    addSchema: true,
    questionColor: "#0F172A",
    answerColor: "#475569",
    accentColor: "#0D32A3",
    cardBackground: "#FFFFFF",
    questionSize: 17,
    answerSize: 15,
  },
  render: ({ puck, ...props }) => <FAQView {...(props as FAQProps)} isEditing={puck?.isEditing} />,
};

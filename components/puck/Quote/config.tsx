/**
 * Quote Block Puck Component
 * Styled quote blocks for blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface QuoteProps {
  quote: string;
  author: string;
  authorRole?: string;
  alignment: "left" | "center" | "right";
  style: "simple" | "boxed" | "bordered";
}

export const QuoteConfig: ComponentConfig<QuoteProps> = {
  fields: {
    quote: { type: "textarea" },
    author: { type: "text" },
    authorRole: { type: "text" },
    alignment: {
      type: "radio",
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
      ],
    },
    style: {
      type: "radio",
      options: [
        { label: "Simple", value: "simple" },
        { label: "Boxed", value: "boxed" },
        { label: "Bordered", value: "bordered" },
      ],
    },
  },
  defaultProps: {
    quote: "Add your inspiring quote here...",
    author: "Author Name",
    authorRole: "",
    alignment: "center",
    style: "boxed",
  },
  render: ({ quote, author, authorRole, alignment, style }) => {
    const alignmentClasses = {
      left: "text-left border-l-4",
      center: "text-center",
      right: "text-right border-r-4",
    };

    const styleClasses = {
      simple: "pl-6 italic",
      boxed: "bg-gray-50 rounded-xl p-6 italic",
      bordered: "border-red-600 pl-6 italic",
    };

    return (
      <blockquote className={`my-8 ${alignmentClasses[alignment]} ${styleClasses[style]}`}>
        <p className="text-xl md:text-2xl text-gray-700 leading-relaxed mb-4">
          "{quote}"
        </p>
        <footer className="text-gray-900 font-bold">
          — {author}
          {authorRole && (
            <span className="text-gray-500 font-normal text-sm block mt-1">
              {authorRole}
            </span>
          )}
        </footer>
      </blockquote>
    );
  },
};

export default QuoteConfig;

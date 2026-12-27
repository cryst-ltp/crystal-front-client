/**
 * Callout Box Puck Component
 * Highlighted information boxes for blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface CalloutProps {
  type: "info" | "warning" | "success" | "tip";
  title: string;
  content: string;
  icon?: string;
}

export const CalloutConfig: ComponentConfig<CalloutProps> = {
  fields: {
    type: {
      type: "radio",
      options: [
        { label: "Info", value: "info" },
        { label: "Warning", value: "warning" },
        { label: "Success", value: "success" },
        { label: "Tip", value: "tip" },
      ],
    },
    title: { type: "text" },
    content: { type: "textarea" },
    icon: { type: "text" },
  },
  defaultProps: {
    type: "info",
    title: "Important Information",
    content: "Add your callout content here...",
    icon: "",
  },
  render: ({ type, title, content, icon }) => {
    const typeStyles = {
      info: {
        bg: "bg-blue-50",
        border: "border-blue-200",
        text: "text-blue-800",
        icon: "📝",
      },
      warning: {
        bg: "bg-amber-50",
        border: "border-amber-200",
        text: "text-amber-800",
        icon: "⚠️",
      },
      success: {
        bg: "bg-green-50",
        border: "border-green-200",
        text: "text-green-800",
        icon: "✅",
      },
      tip: {
        bg: "bg-purple-50",
        border: "border-purple-200",
        text: "text-purple-800",
        icon: "💡",
      },
    };

    const style = typeStyles[type];

    return (
      <div className={`${style.bg} ${style.border} border-l-4 rounded-r-xl p-6 my-6`}>
        <div className="flex items-start gap-3">
          <div className="text-2xl flex-shrink-0">
            {icon || style.icon}
          </div>
          <div className="flex-1">
            <h4 className={`font-bold ${style.text} mb-2`}>{title}</h4>
            <p className="text-gray-700 leading-relaxed">{content}</p>
          </div>
        </div>
      </div>
    );
  },
};

export default CalloutConfig;

/**
 * Share Buttons Puck Component
 * Social sharing buttons for blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface ShareButtonsProps {
  title: string;
  showFacebook: boolean;
  showTwitter: boolean;
  showLinkedIn: boolean;
  showEmail: boolean;
  layout: "horizontal" | "vertical";
  size: "small" | "medium" | "large";
}

export const ShareButtonsConfig: ComponentConfig<ShareButtonsProps> = {
  fields: {
    title: { type: "text" },
    showFacebook: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    showTwitter: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    showLinkedIn: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    showEmail: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    layout: {
      type: "radio",
      options: [
        { label: "Horizontal", value: "horizontal" },
        { label: "Vertical", value: "vertical" },
      ],
    },
    size: {
      type: "radio",
      options: [
        { label: "Small", value: "small" },
        { label: "Medium", value: "medium" },
        { label: "Large", value: "large" },
      ],
    },
  },
  defaultProps: {
    title: "Share this post",
    showFacebook: true,
    showTwitter: true,
    showLinkedIn: true,
    showEmail: false,
    layout: "horizontal",
    size: "medium",
  },
  render: ({
    title,
    showFacebook,
    showTwitter,
    showLinkedIn,
    showEmail,
    layout,
    size,
  }) => {
    const sizeClasses = {
      small: "w-8 h-8 text-sm",
      medium: "w-10 h-10 text-base",
      large: "w-12 h-12 text-lg",
    };

    return (
      <div className={`my-8 ${layout === "vertical" ? "flex flex-col items-center gap-4" : ""}`}>
        {title && (
          <h4 className="text-lg font-bold text-gray-900 mb-4 text-center">
            {title}
          </h4>
        )}

        <div className={`flex gap-3 ${layout === "vertical" ? "" : "justify-center"}`}>
          {showFacebook && (
            <button className={`${sizeClasses[size]} rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition`}>
              <span>f</span>
            </button>
          )}

          {showTwitter && (
            <button className={`${sizeClasses[size]} rounded-full bg-sky-500 text-white flex items-center justify-center hover:bg-sky-600 transition`}>
              <span>𝕏</span>
            </button>
          )}

          {showLinkedIn && (
            <button className={`${sizeClasses[size]} rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition`}>
              <span>in</span>
            </button>
          )}

          {showEmail && (
            <button className={`${sizeClasses[size]} rounded-full bg-gray-600 text-white flex items-center justify-center hover:bg-gray-700 transition`}>
              <span>✉</span>
            </button>
          )}
        </div>
      </div>
    );
  },
};

export default ShareButtonsConfig;

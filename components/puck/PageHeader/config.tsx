"use client";

import { ComponentConfig } from "@measured/puck";
import { MediaPickerField } from "../shared/MediapickerField";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  overlayOpacity?: number;
}

export const PageHeaderConfig: ComponentConfig<PageHeaderProps> = {
  fields: {
    title: { type: "text", label: "Title" },
    subtitle: { type: "textarea", label: "Subtitle" },
    backgroundImage: {
      type: "custom",
      label: "Background image",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value ?? ""} onChange={onChange} label="Background Image" />
      ),
    },
    overlayOpacity: { type: "number", label: "Image overlay darkness (0–100)", min: 0, max: 100 },
  },
  defaultProps: {
    title: "Page Title",
    subtitle: "",
    backgroundImage: "",
    overlayOpacity: 45,
  },
  render: ({ title, subtitle, backgroundImage, overlayOpacity = 45 }) => {
    return (
      <section
        className="relative overflow-hidden bg-gray-900 text-white text-center"
        style={backgroundImage ? { backgroundImage: `url(${backgroundImage})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <div
          className="absolute inset-0 bg-black"
          style={{ opacity: Math.min(100, Math.max(0, overlayOpacity)) / 100 }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-24">
          <h1 className="text-4xl font-black sm:text-5xl">{title}</h1>
          {subtitle ? <p className="mt-4 max-w-3xl mx-auto text-center text-lg text-gray-100">{subtitle}</p> : null}
        </div>
      </section>
    );
  },
};

export default PageHeaderConfig;

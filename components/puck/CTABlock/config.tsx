/**
 * CTA Block Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { CTABlockProps } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

export const CTABlockConfig: ComponentConfig<CTABlockProps> = {
  fields: {
    title: { type: "text" },
    description: { type: "textarea" },
    primaryText: { type: "text" },
    primaryLink: { type: "text" },
    secondaryText: { type: "text" },
    secondaryLink: { type: "text" },
    layout: {
      type: "select",
      options: [
        { label: "Horizontal", value: "horizontal" },
        { label: "Vertical", value: "vertical" },
      ],
    },
    backgroundImage: { type: "text" },
    backgroundColor: { type: "text" },
  },
  defaultProps: {
    title: "Ready to Get Started?",
    description: "Contact us today for a free quote",
    layout: "horizontal",
  },
  render: (props) => {
    return <CTABlockComponent {...props} />;
  },
};

function CTABlockComponent({
  title,
  description,
  primaryText,
  primaryLink,
  secondaryText,
  secondaryLink,
  layout = "horizontal",
  backgroundImage,
  backgroundColor = "bg-gray-900",
}: CTABlockProps) {
  return (
    <section
      className={cn(
        "py-16 md:py-24",
        backgroundImage ? "bg-cover bg-center" : backgroundColor
      )}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
    >
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "flex flex-col items-center justify-center gap-6",
            layout === "horizontal" ? "md:flex-row md:gap-8" : "text-center"
          )}
        >
          <div className="flex-1 max-w-2xl">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4">
              {title}
            </h2>
            {description && (
              <p className="text-lg text-gray-300">{description}</p>
            )}
          </div>

          <div className={cn(
            "flex-shrink-0 flex gap-4",
            layout === "vertical" ? "flex-col md:flex-row md:justify-center" : ""
          )}>
            {primaryText && primaryLink && (
              <a
                href={primaryLink}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors duration-200"
              >
                {primaryText}
              </a>
            )}
            {secondaryText && secondaryLink && (
              <a
                href={secondaryLink}
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg transition-colors duration-200 backdrop-blur-sm"
              >
                {secondaryText}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTABlockComponent;

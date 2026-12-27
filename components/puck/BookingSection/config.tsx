/**
 * Booking Section Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { BookingSectionProps } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

export const BookingSectionConfig: ComponentConfig<BookingSectionProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    backgroundImage: { type: "text" },
    showServices: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
    ctaText: { type: "text" },
    ctaLink: { type: "text" },
  },
  defaultProps: {
    title: "Book Your Appointment",
    subtitle: "Schedule your valeting service today",
    showServices: true,
    ctaText: "Book Now",
    ctaLink: "/booking",
  },
  render: ({ title, subtitle, backgroundImage, showServices, ctaText, ctaLink }) => {
    return (
      <BookingSectionComponent
        title={title}
        subtitle={subtitle}
        backgroundImage={backgroundImage}
        showServices={showServices}
        ctaText={ctaText}
        ctaLink={ctaLink}
      />
    );
  },
};

function BookingSectionComponent({
  title,
  subtitle,
  backgroundImage,
  showServices,
  ctaText,
  ctaLink,
}: BookingSectionProps) {
  return (
    <section
      className={cn(
        "py-16 md:py-24 relative",
        backgroundImage
          ? "bg-cover bg-center"
          : "bg-gradient-to-r from-red-600 to-red-800"
      )}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Content */}
      <div className="relative container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4">
          {title}
        </h2>
        {subtitle && (
          <p className="text-lg text-gray-200 mb-8 max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}

        {/* Services Preview */}
        {showServices && (
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-10">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <div className="text-4xl mb-3">🚗</div>
              <h3 className="font-bold mb-2">Exterior Wash</h3>
              <p className="text-sm text-gray-300">Complete exterior cleaning</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <div className="text-4xl mb-3">✨</div>
              <h3 className="font-bold mb-2">Interior Valet</h3>
              <p className="text-sm text-gray-300">Deep interior cleaning</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <div className="text-4xl mb-3">💎</div>
              <h3 className="font-bold mb-2">Full Detail</h3>
              <p className="text-sm text-gray-300">Complete valeting service</p>
            </div>
          </div>
        )}

        {/* CTA */}
        {ctaText && ctaLink && (
          <a
            href={ctaLink}
            className="inline-block px-10 py-4 bg-white text-red-600 font-bold rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            {ctaText}
          </a>
        )}
      </div>
    </section>
  );
}

export default BookingSectionComponent;

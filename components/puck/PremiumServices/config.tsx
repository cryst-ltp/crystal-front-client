"use client";

import { useState } from "react";
import { ComponentConfig } from "@measured/puck";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
// ── Types ────────────────────────────────────────────────────────────────────

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
  images: string[]; // multiple images for slider
  imagesAlt?: string; // alt text for the slider images
}

interface PremiumServicesProps {
  sectionLabel: string;
  heading: string;
  subheading: string;
  services: ServiceItem[];
}

// ── Icons (inline SVG to avoid external deps) ────────────────────────────────

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-4 h-4 text-blue-500 flex-shrink-0"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 13.586l7.293-7.293a1 1 0 011.414 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ArrowCircleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-5 h-5"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z"
        clipRule="evenodd"
      />
    </svg>
  );
}

// ── Slider Sub-component ──────────────────────────────────────────────────────

function ImageSlider({ images, alt }: { images: string[]; alt: string }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const safeImages =
    images && images.length > 0
      ? images
      : ["/images/serv_01.jpg"];

  return (
    <div className="relative lg:w-1/2 h-[320px] lg:h-auto min-h-[320px] overflow-hidden bg-gray-900">
      {/* Image */}
      <img
        src={safeImages[currentSlide]}
        alt={alt}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
      />

      {/* Dark overlay for safety */}
      <div className="absolute inset-0 bg-black/10" />

      {/* Slide Counter */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-black/60 px-4 py-2 rounded-full text-xs font-bold text-white z-10 select-none">
        {currentSlide + 1} / {safeImages.length}
      </div>

      {/* Dot Navigation */}
      <div className="absolute bottom-5 right-5 flex gap-2 z-10">
        {safeImages.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${currentSlide === idx
              ? "bg-blue-500 scale-110"
              : "bg-white/50 hover:bg-white/80"
              }`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Service Card Sub-component ────────────────────────────────────────────────

function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <div className="flex flex-col lg:flex-row max-w-7xl mx-auto rounded-xl overflow-hidden shadow-xl">
      {/* Left — Image Slider */}
      <ImageSlider images={service.images} alt={altText(service.imagesAlt, service.title)} />

      {/* Right — Content */}
      <div className="lg:w-1/2 bg-white text-[#111] p-8 md:p-12 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl font-black uppercase tracking-tight mb-3">
            {service.title}
          </h3>

          <p className="text-gray-500 text-[15px] leading-relaxed mb-8">
            {service.description}
          </p>

          {service.features && service.features.length > 0 && (
            <ul className="space-y-3 mb-10">
              {service.features.map((item, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 text-[14px] font-medium"
                >
                  <CheckIcon />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* CTA Button */}
        {service.ctaText && service.ctaLink && (
          <a
            href={service.ctaLink}
            className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition-all text-white rounded-full px-10 py-4 font-bold uppercase text-[12px] tracking-widest flex items-center justify-center gap-3 w-full sm:w-fit"
          >
            {service.ctaText}
            <ArrowCircleIcon />
          </a>
        )}
      </div>
    </div>
  );
}

// ── Main Render Component ─────────────────────────────────────────────────────

function PremiumServicesComponent({
  sectionLabel,
  heading,
  subheading,
  services,
}: PremiumServicesProps) {
  return (
    <section className="lg:py-24 md:py-20 py-16 bg-[#0b0b0b] text-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          {sectionLabel && (
            <span className="text-blue-500 text-[14px] tracking-[0.3em] font-bold uppercase block mb-3">
              {sectionLabel}
            </span>
          )}
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-4">
            {heading}
          </h2>
          {subheading && (
            <p className="text-gray-400 text-[15px] max-w-xl mx-auto leading-relaxed">
              {subheading}
            </p>
          )}
        </div>

        {/* Service Cards */}
        {services && services.length > 0 ? (
          <div className="space-y-12">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-600 py-16">
            <p className="text-lg">No services added yet. Add services in the editor.</p>
          </div>
        )}
      </div>
    </section>
  );
}

// ── Puck Config ───────────────────────────────────────────────────────────────

export const PremiumServicesConfig: ComponentConfig<PremiumServicesProps> = {
  label: "Premium Services",

  fields: {
    sectionLabel: {
      type: "text",
      label: "Section Label (e.g. What We Do)",
    },
    heading: {
      type: "text",
      label: "Main Heading",
    },
    subheading: {
      type: "textarea",
      label: "Subheading / Description",
    },
    services: {
      type: "array",
      label: "Services",
      getItemSummary: (item) => item.title || "Untitled Service",
      arrayFields: {
        id: {
          type: "text",
          label: "Unique ID (e.g. exterior-wash)",
        },
        title: {
          type: "text",
          label: "Service Title",
        },
        description: {
          type: "textarea",
          label: "Service Description",
        },
        images: {
          type: "array",
          label: "Slider Images (URLs)",
          getItemSummary: (item) => item || "Image URL",
          arrayFields: {
            type: "text",
          } as any,
        },
        imagesAlt: imageAltField("Slider Images Alt Text"),
        features: {
          type: "array",
          label: "Features / Checklist Items",
          getItemSummary: (item) => item || "Feature",
          arrayFields: {
            type: "text",
          } as any,
        },
        ctaText: {
          type: "text",
          label: "Button Text (e.g. Get Plan)",
        },
        ctaLink: {
          type: "text",
          label: "Button Link (e.g. /booking)",
        },
      },
    },
  },

  defaultProps: {
    sectionLabel: "What We Do",
    heading: "Premium Washing Services",
    subheading:
      "Car washes using natural cleaners help maintain your vehicle's finish while being environmentally responsible.",
    services: [
      {
        id: "exterior-washing",
        title: "Exterior Washing",
        description:
          "Automatic car washes combine convenience and efficiency, offering quick cleaning solutions for busy drivers.",
        images: [
          "/images/serv_03.jpg",
          "/images/serv_01.jpg",
          "/images/serv_02.jpg",
          "/images/serv_04.jpg",
        ],
        features: [
          "Seats washing",
          "Vacuum cleaning",
          "Interior wet cleaning",
          "Window wiping",
        ],
        ctaText: "Get Plan",
        ctaLink: "/booking",
      },
    ],
  },

  render: (props) => <PremiumServicesComponent {...props} />,
};

export default PremiumServicesComponent;
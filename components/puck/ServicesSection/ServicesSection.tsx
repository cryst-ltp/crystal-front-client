/**
 * Services Section Component (Reusable)
 * Design fully ported from Services.tsx (2nd component)
 */

"use client";

import { ServiceItem } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";
import {
  Car,
  SprayCan,
  ShieldCheck,
  Sparkles,
  Phone,
} from "lucide-react";

import { altText } from "@/components/puck/shared/imageAlt";
/* ─────────────────────────────────────────
   Default icon fallback order by index
───────────────────────────────────────── */
const DEFAULT_ICONS = [Sparkles, ShieldCheck, SprayCan, Car];

/* ─────────────────────────────────────────
   Icon name → Lucide component map
───────────────────────────────────────── */
const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  ShieldCheck,
  SprayCan,
  Car,
};

function resolveIcon(iconStr: string | undefined, index: number) {
  if (iconStr && ICON_MAP[iconStr]) {
    const Icon = ICON_MAP[iconStr];
    return (
      <Icon size={64} strokeWidth={1.2} className="text-red-600" aria-hidden="true" />
    );
  }
  if (iconStr && iconStr.length <= 4) {
    return <span className="text-5xl leading-none">{iconStr}</span>;
  }
  const FallbackIcon = DEFAULT_ICONS[index % DEFAULT_ICONS.length];
  return (
    <FallbackIcon size={64} strokeWidth={1.2} className="text-red-600" aria-hidden="true" />
  );
}

/* ─────────────────────────────────────────
   Props
───────────────────────────────────────── */
interface ServicesSectionComponentProps {
  title: string;
  subtitle?: string;
  description?: string;
  phone?: string;
  sectionLabel?: string;
  heroImage?: string;
  heroImageAlt?: string;
  services: ServiceItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 2 | 3 | 4;
  className?: string;
}

/* ─────────────────────────────────────────
   Component
───────────────────────────────────────── */
export function ServicesSection({
  title,
  subtitle,
  description,
  phone,
  sectionLabel,
  heroImage,
  heroImageAlt,
  services,
  layout = "grid",
  columns = 4,
  className,
}: ServicesSectionComponentProps) {
  const hasServices = services && services.length > 0;

  const featureColClass: Record<number, string> = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  };

  const gridCols = featureColClass[columns] ?? featureColClass[4];

  return (
    <section
      id="services"
      className={cn("pt-10 pb-16 bg-white", className)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Intro: text left + image right ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 mb-12 lg:mb-16">

          {/* Left: content */}
          <div className="lg:col-span-5">

            {/* Section label with red line */}
            {sectionLabel && (
              <div className="flex items-center mb-5">
                <span className="h-px w-10 bg-red-600 mr-4 flex-shrink-0" />
                <span className="text-red-600 font-bold tracking-[0.3em] uppercase text-[13px]">
                  {sectionLabel}
                </span>
              </div>
            )}

            {/* Main heading */}
            <h2 className="text-[clamp(28px,4vw,38px)] leading-tight font-black text-gray-900 mb-6">
              {title}
            </h2>

            {/* Description paragraph */}
            {description && (
              <p className="text-gray-700 leading-relaxed mb-8 text-base">
                {description}
              </p>
            )}

            {/* Subtitle fallback if no description */}
            {!description && subtitle && (
              <p className="text-gray-700 leading-relaxed mb-8 text-base">
                {subtitle}
              </p>
            )}

            {/* Phone */}
            {phone && (
              <p className="text-[16px] font-black text-gray-900 mb-8 flex items-center gap-2 flex-wrap">
                <Phone size={18} className="text-red-600 flex-shrink-0" />
                Call for booking:
                <span className="text-red-600 text-[18px] ml-1">{phone}</span>
              </p>
            )}
          </div>

          {/* Right: hero image */}
          <div className="lg:col-span-7">
            {heroImage ? (
              <img
                src={heroImage}
                alt={altText(heroImageAlt)}
                className="w-full h-[300px] lg:h-[420px] object-cover rounded-xl"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-[300px] lg:h-[420px] bg-gray-100 rounded-xl flex items-center justify-center">
                <Car size={80} className="text-gray-300" />
              </div>
            )}
          </div>
        </div>

        {/* ── Feature / Services Grid ── */}
        {hasServices && (
          <div
            className={cn(
              "grid",
              gridCols,
              layout === "list" && "!grid-cols-1"
            )}
          >
            {services.map((service, i) => (
              <div
                key={service.id ?? i}
                className={cn(
                  "text-center px-6 lg:py-10 md:py-9 py-8 transition-colors duration-200 hover:bg-gray-50 rounded-xl",
                  i !== services.length - 1 &&
                  layout !== "list" &&
                  "lg:border-r border-gray-200"
                )}
              >
                {/* Icon or image */}
                <div className="mb-6 flex justify-center">
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={altText(service.imageAlt, service.title)}
                      className="w-16 h-16 object-cover rounded-xl"
                      loading="lazy"
                    />
                  ) : (
                    resolveIcon(service.icon, i)
                  )}
                </div>

                {/* Title */}
                <h3 className="text-[17px] font-black mb-3 tracking-tight uppercase text-gray-900">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-gray-500 text-[14px] leading-relaxed">
                  {service.description}
                </p>

                {/* Optional CTA link */}
                {service.link && service.linkText && (
                  <a
                    href={service.link}
                    className="inline-flex items-center mt-4 text-red-600 font-semibold text-sm hover:text-red-700 transition-colors"
                  >
                    {service.linkText}
                    <svg
                      className="w-4 h-4 ml-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Empty state ── */}
        {!hasServices && (
          <div className="text-center py-16 bg-gray-50 rounded-2xl mt-8">
            <Car size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">
              No services added yet.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}

export default ServicesSection;
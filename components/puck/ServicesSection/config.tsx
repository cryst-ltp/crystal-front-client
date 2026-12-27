"use client";

import { ComponentConfig } from "@measured/puck";
import { ServicesSectionProps } from "@/components/puck/libs/types";
import { cn } from "@/lib/utils/helpers";
import { Car, SprayCan, ShieldCheck, Sparkles, Phone } from "lucide-react";
import { MediaPickerField } from "../shared/MediapickerField";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
const DEFAULT_ICONS = [Sparkles, ShieldCheck, SprayCan, Car];

export const ServicesSectionConfig: ComponentConfig<ServicesSectionProps> = {
  label: "Services Section",
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    description: { type: "textarea" },
    phone: { type: "text" },
    sectionLabel: { type: "text" },
    // heroImage now uses the Media Library picker instead of a raw text URL
    heroImage: {
      type: "custom",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value} onChange={onChange} label="Hero Image" />
      ),
    },
    heroImageAlt: imageAltField("Hero Image Alt Text"),
    services: {
      type: "array",
      getItemSummary: (item) => item.title || "Service",
      arrayFields: {
        id: { type: "text" },
        title: { type: "text" },
        description: { type: "textarea" },
        icon: { type: "text" },
        image: { type: "text" },
        imageAlt: imageAltField(),
        link: { type: "text" },
        linkText: { type: "text" },
      },
    },
    layout: {
      type: "select",
      options: [
        { label: "Grid", value: "grid" },
        { label: "List", value: "list" },
        { label: "Carousel", value: "carousel" },
      ],
    },
    columns: {
      type: "select",
      options: [
        { label: "2", value: 2 },
        { label: "3", value: 3 },
        { label: "4", value: 4 },
      ],
    },
  },
  defaultProps: {
    title: "Professional car washing & detailing",
    subtitle: "Modern Equipment",
    description:
      "Professional car washing & detailing built for speed, quality, and convenience. Our automated systems use premium-grade equipment to deliver a flawless clean inside and out. From exterior wash to interior detailing, we ensure consistent, high-standard results. Enjoy seasonal offers and value-driven packages for smarter vehicle care.",
    phone: "0818 855 855",
    sectionLabel: "Modern Equipment",
    heroImage: "/images/services-image.png",
    services: [
      {
        id: "1",
        title: "Contactless Washing",
        description: "The quality of a car wash is often determined by the equipment.",
        icon: "Sparkles",
      },
      {
        id: "2",
        title: "Safety Materials",
        description: "Car washes often include tire cleaning, ensuring proper attention.",
        icon: "ShieldCheck",
      },
      {
        id: "3",
        title: "Modern Equipment",
        description: "High-pressure water jets are effective at removing road grime.",
        icon: "SprayCan",
      },
      {
        id: "4",
        title: "Extensive Cleaning",
        description: "Car wash stations often provide detailing services like waxing.",
        icon: "Car",
      },
    ],
    layout: "grid",
    columns: 4,
  },
  render: (props) => <ServicesSectionComponent {...props} />,
};

function resolveIcon(iconStr: string | undefined, index: number) {
  const iconMap: Record<string, React.ElementType> = {
    Sparkles,
    ShieldCheck,
    SprayCan,
    Car,
  };

  if (iconStr && iconMap[iconStr]) {
    const Icon = iconMap[iconStr];
    return <Icon size={64} strokeWidth={1.2} className="text-red-600" aria-hidden="true" />;
  }

  if (iconStr && iconStr.length <= 4) {
    return <span className="text-5xl leading-none">{iconStr}</span>;
  }

  const FallbackIcon = DEFAULT_ICONS[index % DEFAULT_ICONS.length];
  return <FallbackIcon size={64} strokeWidth={1.2} className="text-red-600" aria-hidden="true" />;
}

function ServicesSectionComponent({
  title = "Professional car washing & detailing",
  subtitle,
  description,
  phone,
  sectionLabel = "Modern Equipment",
  heroImage = "/images/services-image.png",
  heroImageAlt,
  services = [],
  layout = "grid",
  columns = 4,
}: ServicesSectionProps) {
  const hasServices = services && services.length > 0;

  const featureColClass: Record<number, string> = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  };

  const gridCols = featureColClass[columns ?? 4] ?? featureColClass[4];

  return (
    <section id="services" className="md:pt-10 pt-6 md:pb-16 pb-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 mb-12 lg:mb-16">

          <div className="lg:col-span-5">


            <h2 className="text-[clamp(28px,4vw,38px)] leading-tight font-black text-gray-900 mb-6">
              {title}
            </h2>

            {description && (
              <p className="text-gray-700 leading-relaxed mb-8 text-base">{description}</p>
            )}

            {!description && subtitle && (
              <p className="text-gray-700 leading-relaxed mb-8 text-base">{subtitle}</p>
            )}

            {phone && (
              <p className="text-[16px] font-black text-gray-900 mb-8 flex items-center gap-2 flex-wrap">
                <Phone size={18} className="text-red-600 flex-shrink-0" />
                Call for booking:
                <span className="text-red-600 text-[18px] ml-1">{phone}</span>
              </p>
            )}
          </div>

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

        {hasServices && (
          <div className={cn("grid", gridCols, layout === "list" && "!grid-cols-1")}>
            {services.map((service, i) => (
              <div
                key={service.id ?? i}
                className={cn(
                  "text-center px-6 lg:py-10 md:py-9 py-8 transition-colors duration-200",
                  i !== services.length - 1 && layout !== "list" && "lg:border-r border-gray-200",
                  "hover:bg-gray-50 rounded-xl"
                )}
              >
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

                <h3 className="text-[17px] font-black mb-3 tracking-tight uppercase text-gray-900">
                  {service.title}
                </h3>

                <p className="text-gray-500 text-[14px] leading-relaxed">
                  {service.description}
                </p>

                {service.link && service.linkText && (
                  <a
                    href={service.link}
                    className="inline-flex items-center mt-4 text-red-600 font-semibold text-sm hover:text-red-700 transition-colors"
                  >
                    {service.linkText}
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {!hasServices && (
          <div className="text-center py-16 bg-gray-50 rounded-2xl mt-8">
            <Car size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">
              No services added yet. Add services in the Puck editor.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ServicesSectionComponent;
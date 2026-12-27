/**
 * Services Grid Puck Component
 * Services listing for Services page
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { cn } from "@/lib/utils/helpers";

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  image: string;
  slug: string;
}

export interface ServicesGridProps {
  title?: string;
  subtitle?: string;
  services: ServiceItem[];
  columns?: 2 | 3;
  backgroundImage?: string;
}

export const ServicesGridConfig: ComponentConfig<ServicesGridProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    services: {
      type: "array",
      getItemSummary: (item) => item.name || "Service",
      arrayFields: {
        id: { type: "text" },
        name: { type: "text" },
        description: { type: "text" },
        image: { type: "text" },
        slug: { type: "text" },
      },
    },
    columns: {
      type: "select",
      options: [
        { label: "2", value: 2 },
        { label: "3", value: 3 },
      ],
    },
    backgroundImage: { type: "text" },
  },
  defaultProps: {
    title: "Our Services",
    subtitle: "Professional automotive care tailored to your needs",
    services: [],
    columns: 3,
    backgroundImage: "/images/serv_03.jpg",
  },
  render: ({ title, subtitle, services, columns = 3, backgroundImage }) => {
    const columnClasses = {
      2: "md:grid-cols-2",
      3: "md:grid-cols-2 lg:grid-cols-3",
    };

    return (
      <div>
        {/* Hero Section */}
        <div className="relative text-white">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          >
            <div className="absolute inset-0 bg-black/60"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 py-16 sm:py-24">
            <div className="text-center">
              <nav className="text-sm mb-4 opacity-90">
                <a href="/" className="hover:underline cursor-pointer">
                  Home
                </a>
                <span className="mx-2">/</span>
                <span>Services</span>
              </nav>
              {title && (
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-lg sm:text-xl opacity-90 max-w-2xl mx-auto">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Services Grid */}
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
          <div className={cn("grid gap-6", columnClasses[columns])}>
            {services.map((service) => (
              <a
                key={service.id}
                href={`/services/${service.slug}`}
                className="group relative overflow-hidden rounded-lg shadow-lg aspect-[4/3] block"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url(${service.image})` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent group-hover:from-primary/90 group-hover:via-primary/60 transition-all duration-500"></div>
                <div className="relative h-full flex flex-col justify-end p-6">
                  <h3 className="text-white text-2xl font-bold mb-2 transform transition-transform duration-300 group-hover:translate-y-[-4px]">
                    {service.name}
                  </h3>
                  <p className="text-white/90 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {service.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  },
};

export default ServicesGridConfig;

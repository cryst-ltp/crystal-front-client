/**
 * Brands Section Puck Component — Redesigned
 * - Logo height reduced (max-h-10)
 * - No grayscale filter (logos show in full color)
 * - Tighter gaps, modern pill/card style layout
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { BrandsSectionProps, Brand } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "../shared/MediapickerField";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export const BrandsSectionConfig: ComponentConfig<BrandsSectionProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    brands: {
      type: "array",
      getItemSummary: (item) => item.name || "Brand",
      arrayFields: {
        id: { type: "text" },
        name: { type: "text" },
        // logo now uses the Media Library picker instead of a raw text URL
        logo: {
          type: "custom",
          render: ({ value, onChange }) => (
            <MediaPickerField value={value} onChange={onChange} label="Logo" />
          ),
        },
        logoAlt: imageAltField("Logo Alt Text"),
        link: { type: "text" },
      },
    },
    columns: {
      type: "select",
      options: [
        { label: "3", value: 3 },
        { label: "4", value: 4 },
        { label: "5", value: 5 },
        { label: "6", value: 6 },
      ],
    },
    grayscale: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
  },
  defaultProps: {
    title: "Trusted by Leading Brands",
    subtitle: "",
    brands: [],
    columns: 5,
    grayscale: false,
  },
  render: ({ title, subtitle, brands, columns, grayscale }) => (
    <BrandsSectionComponent
      title={title}
      subtitle={subtitle}
      brands={brands}
      columns={columns}
      grayscale={grayscale}
    />
  ),
};

function BrandsSectionComponent({
  title,
  subtitle,
  brands,
  columns = 5,
  grayscale = false,
}: BrandsSectionProps) {
  const columnClasses: Record<number, string> = {
    3: "grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
    6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-6",
  };

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Header */}
        {title && (
          <div className="text-center mb-12">
            <p className="text-xs font-semibold tracking-[0.25em] uppercase text-primary mb-3">
              Partners &amp; Brands
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-4 text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
                {subtitle}
              </p>
            )}
            <div className="mt-7 mx-auto w-12 h-1 rounded-full bg-primary" />
          </div>
        )}

        {/* Brands Grid */}
        {brands && brands.length > 0 && (
          <div
            className={cn(
              "grid gap-4 items-center",
              columnClasses[columns ?? 5]
            )}
          >
            {brands.map((brand, index) => (
              <BrandCard
                key={brand.id || `${brand.name ?? "brand"}-${index}`}
                brand={brand}
                grayscale={grayscale}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {(!brands || brands.length === 0) && (
          <div className="text-center py-12">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-50 border border-gray-100 text-sm text-gray-400">
              <span className="w-2 h-2 rounded-full bg-gray-300" />
              No brands added yet. Add brands in the Puck editor.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function BrandCard({
  brand,
  grayscale,
}: {
  brand: Brand;
  grayscale: boolean;
}) {
  const inner = brand.logo ? (
    <img
      src={brand.logo}
      alt={altText(brand.logoAlt, brand.name)}
      className="max-h-20 w-auto object-contain transition-all duration-300"
    />
  ) : (
    <span className="text-sm font-semibold text-gray-500 tracking-wide">
      {brand.name}
    </span>
  );

  const cardClass =
    "group flex items-center justify-center px-6 py-5 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 cursor-pointer";

  return brand.link ? (
    <a
      href={brand.link}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClass}
      title={brand.name}
    >
      {inner}
    </a>
  ) : (
    <div className={cardClass}>{inner}</div>
  );
}

export default BrandsSectionComponent;
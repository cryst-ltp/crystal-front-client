/**
 * Products Section Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { ProductsSectionProps } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export const ProductsSectionConfig: ComponentConfig<ProductsSectionProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    products: {
      type: "array",
      getItemSummary: (item) => item.name || "Product",
      arrayFields: {
        id: { type: "text" },
        name: { type: "text" },
        price: { type: "number" },
        description: { type: "text" },
        image: { type: "text" },
        imageAlt: imageAltField(),
        link: { type: "text" },
        badge: { type: "text" },
      },
    },
    columns: {
      type: "select",
      options: [
        { label: "3", value: 3 },
        { label: "4", value: 4 },
      ],
    },
  },
  defaultProps: {
    title: "Our Products",
    subtitle: "Quality car care products",
    products: [],
    columns: 4,
  },
  render: (props) => {
    return <ProductsSectionComponent {...props} />;
  },
};

function ProductsSectionComponent({
  title,
  subtitle,
  products,
  columns = 4,
}: ProductsSectionProps) {
  const columnClasses = {
    3: "md:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-4">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Products Grid */}
        {products && products.length > 0 && (
          <div className={cn("grid gap-8", columnClasses[columns])}>
            {products.map((product) => (
              <div
                key={product.id}
                className="group bg-gray-50 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                {/* Image */}
                <div className="relative h-48 bg-gray-200 overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={altText(product.imageAlt, product.name)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg
                        className="w-16 h-16 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                        />
                      </svg>
                    </div>
                  )}

                  {/* Badge */}
                  {product.badge && (
                    <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                      {product.badge}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {product.name}
                  </h3>
                  {product.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-black text-red-600">
                      £{product.price}
                    </span>
                    {product.link && (
                      <a
                        href={product.link}
                        className="text-red-600 font-semibold hover:text-red-700 transition-colors"
                      >
                        View →
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductsSectionComponent;

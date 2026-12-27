/**
 * Pricing Section Component (Reusable)
 */

"use client";

import { PricingPlan } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

interface PricingSectionComponentProps {
  title: string;
  subtitle?: string;
  plans: PricingPlan[];
  currency?: string;
  billingPeriod?: "one-time" | "monthly" | "yearly";
  className?: string;
}

export function PricingSection({
  title,
  subtitle,
  plans,
  currency = "£",
  billingPeriod = "one-time",
  className,
}: PricingSectionComponentProps) {
  return (
    <section className={cn("py-16 md:py-24 bg-white", className)}>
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

        {/* Pricing Grid */}
        {plans && plans.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "relative rounded-2xl p-8 border-2 transition-all duration-200",
                  plan.isPopular
                    ? "border-red-600 bg-red-50 shadow-lg scale-105"
                    : "border-gray-200 bg-white hover:shadow-md"
                )}
              >
                {/* Popular Badge */}
                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-red-600 text-white px-4 py-1 rounded-full text-sm font-bold">
                      {plan.badge || "Most Popular"}
                    </span>
                  </div>
                )}

                {/* Plan Name */}
                <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                  {plan.name}
                </h3>

                {/* Price */}
                <div className="text-center mb-6">
                  <span className="text-5xl font-black text-gray-900">
                    {currency}
                    {plan.price}
                  </span>
                  {plan.duration && (
                    <span className="text-gray-500 ml-2">/{plan.duration}</span>
                  )}
                </div>

                {/* Features */}
                {plan.features && plan.features.length > 0 && (
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <svg
                          className="w-5 h-5 text-green-500 flex-shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* CTA */}
                {plan.ctaText && plan.ctaLink && (
                  <a
                    href={plan.ctaLink}
                    className={cn(
                      "block w-full py-3 px-6 text-center font-bold rounded-lg transition-colors",
                      plan.isPopular
                        ? "bg-red-600 hover:bg-red-700 text-white"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-900"
                    )}
                  >
                    {plan.ctaText}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default PricingSection;

"use client";

import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useGetValetServicesQuery } from "@/lib/redux/api/ValetServicesApi";
import type {
  ValetProduct,
  ValetLocation,
  ValetSite,
} from "@/lib/redux/api/ValetServicesApi";
import toast from "react-hot-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SiteEntry {
  locationName: string;
  site: ValetSite;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSiteById(
  product: ValetProduct,
  siteId: string,
): SiteEntry | undefined {
  for (const loc of product.locations) {
    for (const site of loc.sites) {
      if (site.id.toString() === siteId) {
        return { locationName: loc.name, site };
      }
    }
  }
  return undefined;
}

function getGridCols(count: number): string {
  if (count <= 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  if (count === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5";
}

function formatDateISO(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseFeatures(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split("/")
    .map((f) => f.trim())
    .filter(Boolean);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PricingSection(): React.ReactElement {
  const router = useRouter();
  const { data, isLoading, error } = useGetValetServicesQuery();

  const products: ValetProduct[] = data?.data?.products ?? [];

  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});
  const [selectedSiteId, setSelectedSiteId] = useState<Record<number, string>>({});

  const toggleExpand = (productId: number): void => {
    setExpandedCards((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const handleSiteChange = (
    productId: number,
    e: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    setSelectedSiteId((prev) => ({ ...prev, [productId]: e.target.value }));
  };

  const handleBookNow = (product: ValetProduct): void => {
    const siteId: string | undefined = selectedSiteId[product.id];

    if (!siteId) {
      toast("⚠️ Please select a location first.", {
        style: {
          borderRadius: "9999px",
          background: "#111827",
          color: "#fff",
          fontWeight: 500,
          fontSize: "0.875rem",
          padding: "12px 20px",
        },
      });
      return;
    }

    const entry: SiteEntry | undefined = getSiteById(product, siteId);
    if (!entry) return;

    const date: string = data?.data?.date ?? formatDateISO(new Date());
    const time: string = entry.site.time_slots[0] ?? "";

    const params = new URLSearchParams({
      siteId: entry.site.id.toString(),
      siteName: entry.site.name,
      productId: product.id.toString(),
      productName: product.name,
      productPrice: product.default_price,
      date,
      time,
    });

    router.push(`/booking/valet?${params.toString()}`);
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <section id="pricing" className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-gray-400 text-base">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading valet services…
          </div>
        </div>
      </section>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────
  if (error || products.length === 0) {
    return (
      <section id="pricing" className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center py-20">
          <p className="text-gray-400 text-sm">
            Could not load valet services. Please try again later.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="pricing" className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-sm font-semibold uppercase text-primary">
            Valet Services
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold mt-3 mb-4">
            Choose Your Valet Package
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
            Professional car valet services using premium products to keep your
            vehicle looking its best inside and out.
          </p>
        </div>

        <div className={`grid gap-3 ${getGridCols(products.length)}`}>
          {products.map((product: ValetProduct, index: number) => {
            const isExpanded: boolean = expandedCards[product.id] ?? false;
            const features: string[] = parseFeatures(product.features);
            const visibleFeatures: string[] = isExpanded
              ? features
              : features.slice(0, 5);
            const isFeatured: boolean = index === 2;
            const currentSiteId: string = selectedSiteId[product.id] ?? "";

            return (
              <PricingCard
                key={product.id}
                product={product}
                isFeatured={isFeatured}
                isExpanded={isExpanded}
                features={features}
                visibleFeatures={visibleFeatures}
                currentSiteId={currentSiteId}
                onToggleExpand={() => toggleExpand(product.id)}
                onSiteChange={(e) => handleSiteChange(product.id, e)}
                onBookNow={() => handleBookNow(product)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── PricingCard Sub-component ────────────────────────────────────────────────

interface PricingCardProps {
  product: ValetProduct;
  isFeatured: boolean;
  isExpanded: boolean;
  features: string[];
  visibleFeatures: string[];
  currentSiteId: string;
  onToggleExpand: () => void;
  onSiteChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBookNow: () => void;
}

function PricingCard({
  product,
  isFeatured,
  isExpanded,
  features,
  visibleFeatures,
  currentSiteId,
  onToggleExpand,
  onSiteChange,
  onBookNow,
}: PricingCardProps): React.ReactElement {
  return (
    <div
      className={`rounded-2xl p-6 flex flex-col border transition hover:shadow-xl bg-white ${isFeatured
        ? "border-blue-600 shadow-lg ring-2 ring-red-600"
        : "border-gray-200"
        }`}
      style={{ minHeight: "400px" }}
    >
      {isFeatured && (
        <span className="text-xs font-bold uppercase bg-primary text-white px-3 py-1 rounded-full self-center mb-3">
          Most Popular
        </span>
      )}

      <h3 className="text-lg font-extrabold mb-1 text-center">
        {product.name}
      </h3>

      <div className="text-2xl font-black mb-4 text-center text-primary">
        €{parseFloat(product.default_price).toFixed(0)}
      </div>

      {/* Features */}
      <div className="flex-1 mb-4">
        {features.length > 0 ? (
          <>
            <ul className="space-y-2 text-xs">
              {visibleFeatures.map((feature: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            {features.length > 5 && (
              <button
                onClick={onToggleExpand}
                className="mt-3 flex items-center gap-1 text-xs font-semibold text-primary hover:text-red-700 transition"
              >
                {isExpanded ? (
                  <>
                    See less <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    See more <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </>
        ) : (
          <p className="text-xs text-gray-400 italic">Features coming soon.</p>
        )}
      </div>

      {/* Location Dropdown */}
      <div className="mb-3">
        <select
          value={currentSiteId}
          onChange={onSiteChange}
          className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent cursor-pointer"
        >
          <option value="">Select Location</option>
          {product.locations.map((loc: ValetLocation) => (
            <optgroup key={loc.id} label={loc.name}>
              {loc.sites.map((site: ValetSite) => (
                <option key={site.id} value={site.id.toString()}>
                  {site.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Book Now */}
      <button
        onClick={onBookNow}
        className={`w-full rounded-full px-4 py-2.5 text-xs font-bold uppercase transition cursor-pointer ${isFeatured
          ? "bg-primary text-white hover:bg-red-700"
          : "bg-gray-900 text-white hover:bg-gray-800"
          }`}
      >
        Book Now
      </button>
    </div>
  );
}
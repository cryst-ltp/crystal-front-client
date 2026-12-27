"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ComponentConfig } from "@measured/puck";
import { Check, ChevronDown, ChevronUp, Loader2, Search, X, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useGetValetServicesQuery } from "@/lib/redux/api/ValetServicesApi";
import type {
    ValetProduct,
    ValetSite,
} from "@/lib/redux/api/ValetServicesApi";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import toast from "react-hot-toast";
import { useItemListTracking } from "@/lib/analytics/hooks";
import { serviceItem, trackSelectItem } from "@/lib/analytics/ecommerce";
import { headingTagField, resolveHeadingTag, type HeadingTag } from "@/components/puck/shared/headingTag";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PriceTableProps {
    badgeLabel: string;
    heading: string;
    headingTag?: HeadingTag;
    subheading: string;
    featuredIndex: number;
    featuredBadgeLabel: string;
    visibleFeaturesCount: number;
}

interface SiteEntryProduct {
    id: number;
    name: string;
    price: number;
    duration?: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── Render Component ─────────────────────────────────────────────────────────

function PriceTableComponent({
    badgeLabel,
    heading,
    headingTag,
    subheading,
    featuredIndex,
    featuredBadgeLabel,
    visibleFeaturesCount,
}: PriceTableProps): React.ReactElement {
    const HeadingEl = resolveHeadingTag(headingTag, "h1");
    const { data, isLoading, error } = useGetValetServicesQuery();

    const products: ValetProduct[] = data?.data?.products ?? [];
    const entryDate: string = data?.data?.date ?? formatDateISO(new Date());

    const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});
    const [selectedSiteId, setSelectedSiteId] = useState<Record<number, string>>({});

    // Analytics: the catalogue at its default (pre-site) prices
    useItemListTracking(
        "price_table",
        "Price table",
        products.map((p) => serviceItem({ productId: p.id, name: p.name, price: p.default_price }))
    );

    const toggleExpand = (productId: number): void => {
        setExpandedCards((prev) => ({ ...prev, [productId]: !prev[productId] }));
    };

    const handleSiteChange = (
        productId: number,
        siteId: string,
    ): void => {
        setSelectedSiteId((prev) => ({ ...prev, [productId]: siteId }));
    };

    // ── Loading ────────────────────────────────────────────────────────────────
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

    // ── Error ──────────────────────────────────────────────────────────────────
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
                {/* Header */}
                <div className="text-center mb-16">
                    <span className="text-sm font-semibold uppercase text-primary">
                        {badgeLabel}
                    </span>
                    <HeadingEl className="text-3xl md:text-4xl font-extrabold mt-3 mb-4">
                        {heading}
                    </HeadingEl>
                    <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
                        {subheading}
                    </p>
                </div>

                {/* Cards Grid */}
                <div className={`grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`}>
                    {products.map((product: ValetProduct, index: number) => {
                        const isExpanded: boolean = expandedCards[product.id] ?? false;
                        const features: string[] = parseFeatures(product.features);
                        const visibleFeatures: string[] = isExpanded
                            ? features
                            : features.slice(0, Math.max(visibleFeaturesCount, 8));
                        const isFeatured: boolean = index === featuredIndex;
                        const currentSiteId: string = selectedSiteId[product.id] ?? "";

                        return (
                            <PricingCard
                                key={product.id}
                                product={product}
                                isFeatured={isFeatured}
                                featuredBadgeLabel={featuredBadgeLabel}
                                isExpanded={isExpanded}
                                features={features}
                                visibleFeatures={visibleFeatures}
                                visibleFeaturesCount={visibleFeaturesCount}
                                currentSiteId={currentSiteId}
                                entryDate={entryDate}
                                onToggleExpand={() => toggleExpand(product.id)}
                                onSiteChange={(siteId) => handleSiteChange(product.id, siteId)}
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
    featuredBadgeLabel: string;
    isExpanded: boolean;
    features: string[];
    visibleFeatures: string[];
    visibleFeaturesCount: number;
    currentSiteId: string;
    entryDate: string;
    onToggleExpand: () => void;
    onSiteChange: (siteId: string) => void;
}

function PricingCard({
    product,
    isFeatured,
    featuredBadgeLabel,
    isExpanded,
    features,
    visibleFeatures,
    visibleFeaturesCount,
    currentSiteId,
    entryDate,
    onToggleExpand,
    onSiteChange,
}: PricingCardProps): React.ReactElement {
    const router = useRouter();
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAllSites, setShowAllSites] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const DROPDOWN_VISIBLE_COUNT = 20;
    const FEATURE_VISIBLE_MIN = Math.max(visibleFeaturesCount, 8);

    const allSites: { site: ValetSite; locationName: string }[] = [];
    product.locations.forEach((loc) => {
        loc.sites.forEach((site) => {
            allSites.push({ site, locationName: loc.name });
        });
    });

    // Fetch the selected site's own products so the price shown/booked
    // reflects that site (site prices can differ from the generic
    // default_price), same pattern as BookingSearch's config.tsx.
    const { data: siteData, isFetching: isSitePriceLoading } = useGetSiteByDateQuery(
        { siteId: currentSiteId, entryDate },
        { skip: !currentSiteId }
    );
    const siteProducts: SiteEntryProduct[] =
        (siteData as { data?: { site_products?: SiteEntryProduct[] } } | undefined)?.data
            ?.site_products ?? [];
    // Only close booking for the currently selected site
    const loadedSite = (siteData as { data?: { site?: { id?: number; is_bookable?: boolean } } } | undefined)
        ?.data?.site;
    const selectedSiteEntry = allSites.find(({ site }) => site.id.toString() === currentSiteId);
    const isSiteClosed =
        !!currentSiteId &&
        (selectedSiteEntry?.site.is_bookable === false ||
            (loadedSite?.id?.toString() === currentSiteId && loadedSite?.is_bookable === false));
    const matchedSiteProduct = siteProducts.find((sp) => sp.name === product.name);
    const sitePrice = currentSiteId && matchedSiteProduct ? matchedSiteProduct.price : null;
    const displayPrice = sitePrice ?? parseFloat(product.default_price);

    const smartMatch = (text: string, term: string): boolean => {
        let tIdx = 0;
        for (let i = 0; i < text.length && tIdx < term.length; i++) {
            if (text[i] === term[tIdx]) tIdx++;
        }
        return tIdx === term.length;
    };

    const filteredSites = allSites.filter(({ site, locationName }) => {
        const term = searchTerm.toLowerCase();
        const name = site.name.toLowerCase();
        const loc = locationName.toLowerCase();
        return smartMatch(name, term) || smartMatch(loc, term);
    });

    const visibleDropdownSites = showAllSites
        ? filteredSites
        : filteredSites.slice(0, DROPDOWN_VISIBLE_COUNT);

    const selectedSite = selectedSiteEntry;

    const closeDropdown = useCallback(() => {
        setSearchOpen(false);
        setSearchTerm("");
        setShowAllSites(false);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent): void => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                closeDropdown();
            }
        };
        if (searchOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [searchOpen, closeDropdown]);

    useEffect(() => {
        if (searchOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [searchOpen]);

    const handleBookNow = (): void => {
        if (!currentSiteId || !selectedSite) {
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
        if (isSiteClosed) return;

        const { site } = selectedSite;
        const price: number = sitePrice ?? parseFloat(product.default_price);

        trackSelectItem("price_table", "Price table", serviceItem({
            productId: product.id,
            name: product.name,
            siteId: site.id,
            price,
        }));

        const params = new URLSearchParams({
            siteId: site.id.toString(),
            siteName: site.name,
            productId: product.id.toString(),
            productName: product.name,
            productPrice: price.toString(),
            productDuration: "",
            productDescription: "",
            productImage: "",
            // No date/time — the customer picks them on the booking page.
        });

        router.push(`/booking/valet?${params.toString()}`);
    };

    return (
        <div
            className={`rounded-2xl p-6 flex flex-col border bg-white transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-2xl ${isFeatured
                ? "border-blue-600 shadow-lg ring-2 ring-red-600 hover:shadow-blue-200"
                : "border-gray-300 hover:border-gray-300 hover:shadow-gray-200"
                }`}
            style={{ minHeight: "400px" }}
        >
            {isFeatured && (
                <span className="text-xs font-bold uppercase bg-primary text-white px-3 py-1 rounded-full self-center mb-3">
                    {featuredBadgeLabel}
                </span>
            )}

            <h3 className="text-lg font-extrabold mb-1 text-center text-gray-800">
                {product.name}
            </h3>

            <div className="text-2xl font-black mb-4 text-center text-primary flex items-center justify-center gap-2">
                {currentSiteId && isSitePriceLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <>€{displayPrice.toFixed(0)}</>
                )}
            </div>

            {/* Features */}
            <div className="flex-1 mb-4">
                {features.length > 0 ? (
                    <>
                        <ul className="space-y-2.5">
                            {visibleFeatures.map((feature: string, idx: number) => (
                                <li
                                    key={idx}
                                    className="flex items-start gap-2.5 text-sm leading-snug"
                                >
                                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center">
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    </span>
                                    <span className="text-gray-900">{feature}</span>
                                </li>
                            ))}
                        </ul>

                        {features.length > FEATURE_VISIBLE_MIN && (
                            <button
                                onClick={onToggleExpand}
                                className="mt-3 flex items-center gap-1 text-sm font-semibold text-primary hover:text-red-700 transition cursor-pointer"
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
                    <p className="text-sm text-gray-400 italic">Features coming soon.</p>
                )}
            </div>

            {/* Searchable Location Dropdown */}
            <div className="mb-3 relative" ref={dropdownRef}>
                <button
                    type="button"
                    onClick={() => setSearchOpen(!searchOpen)}
                    className={`w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent cursor-pointer flex items-center justify-between gap-2 transition ${searchOpen ? "border-red-600 ring-2 ring-red-100" : "border-gray-300 hover:border-gray-400"}`}
                >
                    <span className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className={`truncate ${selectedSite ? "text-gray-700" : "text-gray-400"}`}>
                            {selectedSite
                                ? `${selectedSite.site.name}`
                                : "Select Location"}
                        </span>
                    </span>
                    {selectedSite ? (
                        <X
                            className="w-4 h-4 text-gray-400 hover:text-gray-600 flex-shrink-0"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSiteChange("");
                            }}
                        />
                    ) : (
                        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${searchOpen ? "rotate-180" : ""}`} />
                    )}
                </button>

                {searchOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden">
                        {/* Search input */}
                        <div className="p-2 border-b border-gray-100">
                            <div className="flex items-center gap-2 px-2 py-1.5 bg-gray-50 rounded-md">
                                <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search location..."
                                    className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Options list */}
                        <ul className="max-h-48 overflow-y-auto">
                            {visibleDropdownSites.length === 0 ? (
                                <li className="px-4 py-3 text-sm text-gray-400 text-center">
                                    No locations found
                                </li>
                            ) : (
                                visibleDropdownSites.map(({ site, locationName }) => {
                                    const isDisabled = site.is_bookable === false;
                                    return (
                                        <li key={site.id}>
                                            <button
                                                type="button"
                                                disabled={isDisabled}
                                                onClick={() => {
                                                    if (isDisabled) return;
                                                    onSiteChange(site.id.toString());
                                                    closeDropdown();
                                                }}
                                                className={`w-full text-left px-4 py-2.5 text-sm flex flex-col gap-0.5 transition ${isDisabled
                                                    ? "text-gray-400 bg-gray-50 cursor-not-allowed opacity-60"
                                                    : site.id.toString() === currentSiteId
                                                        ? "bg-red-50 text-red-700 font-semibold cursor-pointer"
                                                        : "text-gray-700 hover:bg-gray-50 cursor-pointer"
                                                    }`}
                                            >
                                                <span className="leading-tight">{site.name}</span>
                                                <span className="text-xs text-gray-400">
                                                    {locationName}
                                                    {isDisabled && <span className="text-red-500 font-medium"> · Closed</span>}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })
                            )}
                            {!showAllSites && filteredSites.length > DROPDOWN_VISIBLE_COUNT && (
                                <li className="border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setShowAllSites(true)}
                                        className="w-full px-4 py-2.5 text-sm font-semibold text-primary hover:text-red-700 hover:bg-gray-50 transition text-center cursor-pointer"
                                    >
                                        See more ({filteredSites.length - DROPDOWN_VISIBLE_COUNT})
                                    </button>
                                </li>
                            )}
                        </ul>
                    </div>
                )}
            </div>

            {/* Book Now */}
            <button
                onClick={handleBookNow}
                disabled={isSiteClosed}
                className={`w-full rounded-full px-4 py-2.5 text-xs font-bold uppercase transition-all duration-200 ${isSiteClosed
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : isFeatured
                        ? "bg-primary text-white hover:bg-red-700 hover:shadow-lg hover:shadow-red-200 cursor-pointer"
                        : "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-200 cursor-pointer"
                    }`}
            >
                Book Now
            </button>
            {isSiteClosed && (
                <p className="text-xs text-red-500 mt-2 text-center font-medium">
                    Site has been closed
                </p>
            )}
        </div>
    );
}

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const PriceTableConfig: ComponentConfig<PriceTableProps> = {
    label: "Price Table",
    fields: {
        badgeLabel: {
            type: "text",
            label: "Badge Label",
        },
        heading: {
            type: "text",
            label: "Heading",
        },
        headingTag: headingTagField,
        subheading: {
            type: "textarea",
            label: "Subheading",
        },
        featuredIndex: {
            type: "number",
            label: "Featured Card Index (0-based)",
            min: 0,
        },
        featuredBadgeLabel: {
            type: "text",
            label: "Featured Badge Text",
        },
        visibleFeaturesCount: {
            type: "number",
            label: "Features Visible Before 'See More'",
            min: 1,
            max: 20,
        },
    },
    defaultProps: {
        badgeLabel: "Valet Services",
        heading: "Choose Your Valet Package",
        headingTag: "h1",
        subheading:
            "Professional car valet services using premium products to keep your vehicle looking its best inside and out.",
        featuredIndex: 2,
        featuredBadgeLabel: "Most Popular",
        visibleFeaturesCount: 8,
    },
    render: (props) => <PriceTableComponent {...props} />,
};

export default PriceTableComponent;
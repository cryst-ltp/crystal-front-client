"use client";

import React from "react";
import Link from "next/link";
import { useGetLayoutQuery } from "@/lib/redux/api/layoutApi";
import { Car, Sparkles, Wrench, Leaf, ArrowUpRight } from "lucide-react";

type Service = {
    slug: string;
    label: string;
    tagline?: string;
    description?: string;
    icon?: any;
    accent?: string;
    badge?: string;
    badgeColor?: string;
};

export default function ServicesGridClient({ initialServices }: { initialServices: Service[] }) {
    const { data: layoutResp } = useGetLayoutQuery(undefined);
    const headerProps =
        layoutResp?.data?.header?.content?.[0]?.props ||
        layoutResp?.data?.header?.props ||
        layoutResp?.data?.header;

    let dynamicServices: Service[] = [];
    const headerItems = Array.isArray(headerProps?.items) ? headerProps.items : [];
    const servicesItem = headerItems.find((it: any) =>
        it?.dropdownKey === "services" || String(it?.label || "").toLowerCase() === "services"
    );
    if (servicesItem?.children && Array.isArray(servicesItem.children) && servicesItem.children.length > 0) {
        dynamicServices = servicesItem.children.map((c: any) => ({
            slug: (c.href || "").replace(/^\//, ""),
            // CMS menu links are already full paths
            href: c.href || "/services",
            label: c.label || c.title || "Service",
            tagline: c.desc || "",
            description: c.desc || "",
            icon: Car,
            accent: "from-slate-800 to-slate-900",
            badge: "",
            badgeColor: "bg-white/20 text-white",
        }));
    }

    const ICON_MAP: Record<string, any> = {
        "valet-services": Car,
        "specialist-service": Sparkles,
        "specialist-services": Sparkles,
        "car-care": Wrench,
        "eco-car-wash": Leaf,
    };

    const servicesWithIcons = (initialServices || []).map((s: any) => ({
        ...s,
        // Built-in services live under /services/{slug} (the root /{slug} may not exist → 404)
        href: s.href || `/services/${s.slug}`,
        icon: ICON_MAP[s.slug] || s.icon || Car,
    }));

    const servicesToRender = dynamicServices.length > 0 ? dynamicServices : servicesWithIcons;

    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {servicesToRender.map((service) => {
                    const Icon = service.icon || Car;
                    return (
                        <Link
                            key={service.slug}
                            href={(service as { href?: string }).href || `/services/${service.slug}`}
                            className="group relative flex flex-col rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                            <div className={`bg-gradient-to-br ${service.accent || "from-slate-800 to-slate-900"} p-7 text-white`}>
                                <div className="flex items-start justify-end mb-6">
                                    <ArrowUpRight className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200" />
                                </div>
                                <Icon className="w-10 h-10 mb-4 opacity-90" strokeWidth={1.5} />
                                <h2 className="text-2xl font-bold leading-tight mb-1">{service.label}</h2>
                                <p className="text-white/70 text-sm font-medium">{service.tagline}</p>
                            </div>

                            <div className="bg-white flex-1 p-6 border border-t-0 border-gray-100 rounded-b-2xl">
                                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                                    Learn more
                                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

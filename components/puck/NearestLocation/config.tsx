"use client";

import { ComponentConfig } from "@measured/puck";
import { MapPin, Loader2, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ApiSite {
  id: number;
  name: string;
  slug: string;
  navigation_title: string;
}

interface ApiLocation {
  id: number;
  name: string;
  url_prefix: string;
  sites: ApiSite[];
}

export interface NearestLocationProps {
  title?: string;
  subtitle?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const NearestLocation = ({
  title = "Click Your Nearest Location",
  subtitle,
}: NearestLocationProps) => {
  const { data, isLoading, isError } = useGetSitesQuery(undefined);

  const locations: ApiLocation[] = data?.data?.locations ?? [];

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-center gap-3 py-12">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          <span className="text-sm text-gray-500">Loading locations...</span>
        </div>
      </section>
    );
  }

  if (isError || locations.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-gray-500 text-sm sm:text-base">{subtitle}</p>
        )}
      </div>

      {/* Location buttons grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((location) => (
          <Link
            key={location.id}
            href={`/${location.url_prefix}`}
            className="group flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-2xl hover:border-blue-500 hover:shadow-lg transition-all duration-200"
          >
            <div className="w-12 h-12 bg-blue-50 group-hover:bg-blue-600 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200">
              <MapPin className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors duration-200" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                {location.name}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {location.sites.length} site{location.sites.length !== 1 ? "s" : ""}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shrink-0" />
          </Link>
        ))}
      </div>
    </section>
  );
};

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const NearestLocationConfig: ComponentConfig<NearestLocationProps> = {
  label: "Nearest Location",
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
  },
  defaultProps: {
    title: "Click Your Nearest Location",
    subtitle: "",
  },
  render: (props) => <NearestLocation {...props} />,
};

export default NearestLocationConfig;

/**
 * Locations Finder Puck Component
 * Location search for Locations page
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { useState } from "react";
import { MapPin, Search, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";
import { useSearchTracking } from "@/lib/analytics/hooks";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LocationItem {
  id: string;
  name: string;
  area: string;
  slug: string;
}

export interface CityGroup {
  id: string;
  name: string;
  color: string;
  urlPrefix: string;
  locations: LocationItem[];
}

export interface LocationsFinderProps {
  title?: string;
  subtitle?: string;
  cities: CityGroup[];
  ctaText?: string;
  ctaLink?: string;
  backgroundImage?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

interface ApiSite {
  id: number;
  name: string;
  slug: string;
  navigation_title: string;
  closed_dates: string[];
}

interface ApiLocation {
  id: number;
  name: string;
  url_prefix: string;
  sites: ApiSite[];
}

interface SitesApiResponse {
  message: string;
  data: {
    locations: ApiLocation[];
  };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CITY_COLORS = [
  "bg-blue-900",
  "bg-blue-800",
  "bg-blue-700",
  "bg-blue-600",
  "bg-blue-500",
  "bg-blue-400",
];

const STATIC_CITIES: CityGroup[] = [
  {
    id: "dublin",
    name: "Car Wash & Valeting Dublin",
    color: "bg-blue-900",
    urlPrefix: "car-valeting-dublin",
    locations: [
      {
        id: "dublin-1",
        name: "Trinity Street",
        area: "City Centre",
        slug: "trinity-street",
      },
      {
        id: "dublin-2",
        name: "Arnotts Multistory",
        area: "City Centre",
        slug: "arnotts-multistory",
      },
      {
        id: "dublin-3",
        name: "North Dublin Swords",
        area: "North Dublin",
        slug: "north-dublin-swords",
      },
      {
        id: "dublin-4",
        name: "The Spire (Clerys) Multistory Carpark",
        area: "City Centre",
        slug: "clerys-multistory-carpark",
      },
      {
        id: "dublin-5",
        name: "St Stephens Green",
        area: "City Centre",
        slug: "st-stevens",
      },
      { id: "dublin-6", name: "RCSI", area: "City Centre", slug: "rcsi" },
      {
        id: "dublin-7",
        name: "Dun Laoghaire Bloomfields Shopping Centre",
        area: "South Dublin",
        slug: "dun-laoghaire-bloomfields",
      },
      {
        id: "dublin-8",
        name: "Dawson Street Car Park",
        area: "City Centre",
        slug: "dawson-street",
      },
      {
        id: "dublin-9",
        name: "Fleet Street Car Park",
        area: "City Centre",
        slug: "fleet-street",
      },
      {
        id: "dublin-10",
        name: "Dublin Airport Concierge Services",
        area: "Airport",
        slug: "dublin-airport-concierge",
      },
      {
        id: "dublin-11",
        name: "Tallaght Cross",
        area: "South Dublin",
        slug: "tallaght-cross",
      },
      {
        id: "dublin-12",
        name: "Carrickmines Park",
        area: "South Dublin",
        slug: "carrickmines-park",
      },
      {
        id: "dublin-13",
        name: "Jervis Street Car Park",
        area: "City Centre",
        slug: "jervis-street",
      },
    ],
  },
  {
    id: "dublinAirport",
    name: "Car Valeting Dublin Airport",
    color: "bg-blue-800",
    urlPrefix: "car-valeting-dublin-airport",
    locations: [
      {
        id: "da-1",
        name: "Terminal 1 Short Term Car Park C",
        area: "Terminal 1",
        slug: "terminal-1-car-park-c",
      },
      {
        id: "da-2",
        name: "Terminal 2 Short Term Car Park",
        area: "Terminal 2",
        slug: "terminal-2-car-park",
      },
      {
        id: "da-3",
        name: "Long Term RED Car Park",
        area: "Long Term",
        slug: "long-term-red",
      },
      {
        id: "da-4",
        name: "Terminal 1 Short Term Car Park A",
        area: "Terminal 1",
        slug: "terminal-1-car-park-a",
      },
      {
        id: "da-5",
        name: "Long Term BLUE Car Park",
        area: "Long Term",
        slug: "long-term-blue",
      },
      {
        id: "da-6",
        name: "Long Term GREEN Car Park",
        area: "Long Term",
        slug: "long-term-green",
      },
    ],
  },
  {
    id: "galway",
    name: "Car Valeting Galway",
    color: "bg-blue-700",
    urlPrefix: "car-valeting-galway",
    locations: [
      {
        id: "galway-1",
        name: "Woodquay",
        area: "City Centre",
        slug: "woodquay",
      },
      {
        id: "galway-2",
        name: "Corrib Shopping Centre",
        area: "Shopping Centre",
        slug: "corrib-shopping-centre",
      },
      {
        id: "galway-3",
        name: "Eyre Square Shopping Centre",
        area: "City Centre",
        slug: "eyre-square",
      },
      {
        id: "galway-4",
        name: "Oranmore Tesco",
        area: "Oranmore",
        slug: "oranmore-tesco",
      },
      {
        id: "galway-5",
        name: "Tuam Shopping Centre",
        area: "Tuam",
        slug: "tuam-shopping-centre",
      },
    ],
  },
  {
    id: "limerick",
    name: "Car Valet Limerick",
    color: "bg-blue-600",
    urlPrefix: "car-valet-limerick",
    locations: [
      {
        id: "limerick-1",
        name: "Harveys Quay",
        area: "City Centre",
        slug: "harveys-quay",
      },
      {
        id: "limerick-2",
        name: "Cruises Street",
        area: "City Centre",
        slug: "cruises-street",
      },
      {
        id: "limerick-3",
        name: "Arthurs Quay",
        area: "City Centre",
        slug: "arthurs-quay",
      },
    ],
  },
  {
    id: "cork",
    name: "Car Valet Cork",
    color: "bg-blue-500",
    urlPrefix: "car-valet-cork",
    locations: [
      {
        id: "cork-1",
        name: "Grand Parade",
        area: "City Centre",
        slug: "grand-parade",
      },
      {
        id: "cork-2",
        name: "Carrolls Quay",
        area: "City Centre",
        slug: "carrolls-quay",
      },
      {
        id: "cork-3",
        name: "Merchants Quay",
        area: "City Centre",
        slug: "merchants-quay",
      },
      {
        id: "cork-4",
        name: "Douglas Shopping Centre",
        area: "Douglas",
        slug: "douglas-shopping-centre",
      },
      {
        id: "cork-5",
        name: "Market Square Mallow",
        area: "Mallow",
        slug: "market-square-mallow",
      },
      {
        id: "cork-6",
        name: "Charleville Shopping Centre",
        area: "Charleville",
        slug: "charleville-shopping-centre",
      },
      {
        id: "cork-7",
        name: "Shannon Airport",
        area: "Airport",
        slug: "shannon-airport",
      },
    ],
  },
  {
    id: "kerry",
    name: "Car Valet Service Kerry",
    color: "bg-blue-400",
    urlPrefix: "car-valet-kerry",
    locations: [
      {
        id: "kerry-1",
        name: "Manor West Retail Park",
        area: "Tralee",
        slug: "manor-west-retail-park",
      },
    ],
  },
];

// ─── Mapper ───────────────────────────────────────────────────────────────────

function mapApiToCityGroups(locations: ApiLocation[]): CityGroup[] {
  return locations.map((loc, index) => ({
    id: String(loc.id),
    name: loc.name,
    color: CITY_COLORS[index % CITY_COLORS.length],
    urlPrefix: loc.url_prefix,
    locations: loc.sites.map((site) => ({
      id: String(site.id),
      name: site.navigation_title,
      area: site.name,
      slug: site.slug,
    })),
  }));
}

// ─── Component ────────────────────────────────────────────────────────────────

const LocationsFinder = ({
  title,
  subtitle,
  cities: propCities,
  ctaText,
  ctaLink,
  backgroundImage,
}: LocationsFinderProps) => {
  const { data, isLoading, isError } = useGetSitesQuery(undefined);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");

  // Priority: API data → Puck editor cities → STATIC_CITIES
  const activeCities: CityGroup[] = data?.data?.locations?.length
    ? mapApiToCityGroups(data.data.locations)
    : propCities?.length
      ? propCities
      : STATIC_CITIES;

  const filteredLocations = activeCities.reduce<CityGroup[]>(
    (acc, cityData) => {
      if (selectedCity !== "all" && cityData.id !== selectedCity) return acc;

      const filtered = cityData.locations.filter(
        (loc) =>
          loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loc.area.toLowerCase().includes(searchTerm.toLowerCase()),
      );

      if (filtered.length > 0) acc.push({ ...cityData, locations: filtered });
      return acc;
    },
    [],
  );

  // Analytics: `search` once typing settles (term is PII-checked before sending)
  useSearchTracking(
    searchTerm,
    "location",
    filteredLocations.reduce((n, c) => n + c.locations.length, 0),
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-blue-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg font-medium">Loading locations...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-8 text-center max-w-md">
          <p className="font-semibold text-lg mb-1">Failed to load locations</p>
          <p className="text-sm text-red-500">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/** Section Header **/}
        {(title || subtitle) && (
          <div className="mb-10 text-center">
            {title && (
              <h1 className="text-4xl font-bold text-slate-900">{title}</h1>
            )}
            {subtitle && (
              <p className="mt-3 text-lg text-slate-600">{subtitle}</p>
            )}
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by location or area..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Cities</option>
              {activeCities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Locations Grid */}
        <div className="space-y-8">
          {filteredLocations.map((cityData) => (
            <div
              key={cityData.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden"
            >
              <div className={`${cityData.color} text-white px-6 py-4`}>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <MapPin className="w-6 h-6" />
                  <Link
                    href={`/${cityData.urlPrefix}`}
                    className="hover:text-blue-300 transition-colors"
                  >
                    {cityData.name}
                  </Link>
                  <span className="ml-auto text-sm font-normal bg-white/20 px-3 py-1 rounded-full">
                    {cityData.locations.length} Sites
                  </span>
                </h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                {cityData.locations.map((location) => (
                  <Link
                    key={location.id}
                    href={`/${cityData.urlPrefix}/${location.slug}`}
                    className="group text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
                          {location.name}
                        </h3>
                        <p className="text-sm text-gray-500">{location.area}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {filteredLocations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No locations found matching your search.
            </p>
          </div>
        )}

      
      </div>
    </div>
  );
};

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const LocationsFinderConfig: ComponentConfig<LocationsFinderProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    cities: {
      type: "array",
      getItemSummary: (item) => item.name || "City",
      arrayFields: {
        id: { type: "text" },
        name: { type: "text" },
        color: { type: "text" },
        urlPrefix: { type: "text" },
        locations: {
          type: "array",
          getItemSummary: (loc) => loc?.name || "Location",
          arrayFields: {
            id: { type: "text" },
            name: { type: "text" },
            area: { type: "text" },
            slug: { type: "text" },
          },
        },
      },
    },
    ctaText: { type: "text" },
    ctaLink: { type: "text" },
    backgroundImage: { type: "text" },
  },
  defaultProps: {
    title: "Our Locations",
    subtitle: "Find a Crystal Valet centre near you",
    cities: STATIC_CITIES,
    ctaText: "Book Now",
    ctaLink: "/booking",
    backgroundImage:
      "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=1200&q=80",
  },
  render: (props) => <LocationsFinder {...props} />,
};

export default LocationsFinderConfig;

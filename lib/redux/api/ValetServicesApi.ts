import { baseApi } from "./baseApi";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ValetSite {
  id: number;
  name: string;
  slug: string;
  time_slots: string[];
  is_bookable?: boolean;
}

export interface ValetLocation {
  id: number;
  name: string;
  url_prefix: string;
  sites: ValetSite[];
}

export interface ValetProduct {
  id: number;
  name: string;
  default_price: string;
  features: string | null;
  locations: ValetLocation[];
}

export interface ValetServicesResponse {
  message: string;
  data: {
    date: string;
    products: ValetProduct[];
  };
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const valetServicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getValetServices: builder.query<ValetServicesResponse, void>({
      query: () => "valet-services",
    }),
  }),
});

export const { useGetValetServicesQuery } = valetServicesApi;

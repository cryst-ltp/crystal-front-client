import { baseApi } from "./baseApi";

export interface LocationPage {
  id: number;
  title: string;
  slug: string;
  site_id: number;
  location_id: number;
  sort_order: number;
  source?: string;
}

export interface LocationPageDetails {
  id: number;
  title: string;
  slug: string;
  source: string;
  content: string | null;
}

export interface LocationWithPages {
  id: number;
  name: string;
  url_prefix: string;
  pages: LocationPage[];
}

export const locationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLocation: builder.query({
      query: (slug) => `locations/${slug}`,
    }),
    getLocationsWithPages: builder.query<
      { message: string; data: LocationWithPages[] },
      void
    >({
      query: () => "locations/pages",
    }),
    getLocationPage: builder.query<
      { message: string; data: { page: LocationPageDetails } },
      number
    >({
      query: (pageId) => `pages/${pageId}`,
    }),
  }),
});

export const {
  useGetLocationQuery,
  useGetLocationsWithPagesQuery,
  useGetLocationPageQuery,
} = locationsApi;
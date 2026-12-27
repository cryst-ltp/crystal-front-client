import { baseApi } from "./baseApi";

export const sitesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSites: builder.query({
      query: () => "sites",
    }),
  }),
});

export const { useGetSitesQuery } = sitesApi;
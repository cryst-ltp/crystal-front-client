import { baseApi } from "./baseApi";

export const siteDetailsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSiteByDate: builder.query<
      unknown,
      { siteId: string; entryDate: string }
    >({
      query: ({ siteId, entryDate }) => `sites/${siteId}?date=${entryDate}`,
    }),
  }),
});

export const { useGetSiteByDateQuery } = siteDetailsApi;

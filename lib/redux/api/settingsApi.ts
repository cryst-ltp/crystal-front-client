import { baseApi } from "./baseApi";

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPublicSettings: builder.query({
      query: () => "settings/public",
    }),
  }),
});

export const { useGetPublicSettingsQuery } = settingsApi;
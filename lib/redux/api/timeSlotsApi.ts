import { baseApi } from "./baseApi";

export interface TimeSlotsResponse {
  message: string;
  data: {
    site_id: number;
    date: string;
    time_slots: string[];
  };
}

export const timeSlotsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTimeSlots: builder.query<
      TimeSlotsResponse,
      { siteId: string; entryDate: string }
    >({
      query: ({ siteId, entryDate }) =>
        `sites/${siteId}/time-slots?date=${entryDate}`,
    }),
  }),
});

export const { useGetTimeSlotsQuery } = timeSlotsApi;

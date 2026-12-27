import { baseApi } from "./baseApi";
import { LayoutData } from "@/lib/api/types/api";

export const layoutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLayout: builder.query<{ message: string; data: LayoutData }, void>({
      query: () => "layout",
    }),
  }),
});

export const { useGetLayoutQuery } = layoutApi;

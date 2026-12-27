import { baseApi } from "./baseApi";

export interface CancellationRule {
  name: string;
  description: string;
  min_notice_time: number;
  max_notice_time: number;
}

interface CancellationRulesResponse {
  status: boolean;
  data: CancellationRule[];
}

export const cancellationRulesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCancellationRules: builder.query<
      CancellationRulesResponse,
      void
    >({
      query: () => "cancellation-rules/",
    }),
  }),
});

export const { useGetCancellationRulesQuery } =
  cancellationRulesApi;
/**
 * Customer Orders API (RTK Query)
 * GET /customer/orders — fetch authenticated customer's orders
 * The Authorization header is added automatically by baseApi's prepareHeaders.
 */

import { baseApi } from "./baseApi";
import type { CustomerOrder } from "@/lib/api/types/api";

export interface CustomerOrdersResponse {
  data?: CustomerOrder[];
  orders?: CustomerOrder[];
  // API might return a plain array
  [key: string]: unknown;
}

export const customerOrdersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerOrders: builder.query<CustomerOrder[], void>({
      query: () => "customer/orders",
      providesTags: ["CustomerOrders"],
      transformResponse: (raw: CustomerOrdersResponse | CustomerOrder[]) => {
        if (Array.isArray(raw)) return raw;
        if (Array.isArray(raw?.data)) return raw.data!;
        if (Array.isArray(raw?.orders)) return raw.orders!;
        return [];
      },
    }),
    cancelCustomerOrder: builder.mutation<
      unknown,
      { orderId: string | number; reason: string }
    >({
      query: ({ orderId, reason }) => ({
        url: `/customer/orders/${orderId}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["CustomerOrders"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCustomerOrdersQuery, useCancelCustomerOrderMutation } =
  customerOrdersApi;

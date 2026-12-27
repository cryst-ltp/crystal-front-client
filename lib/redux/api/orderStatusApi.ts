import { baseApi } from "./baseApi";

export const orderStatusApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // GET Order Status by ID
    getOrderStatus: builder.query({
      query: (orderId: string | number) => ({
        url: `orders/${orderId}/status`,
        method: "GET",
      }),
    }),

  }),
});

// export hook
export const { useGetOrderStatusQuery } = orderStatusApi;
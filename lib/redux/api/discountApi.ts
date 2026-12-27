import { baseApi } from "./baseApi";

export const discountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDiscounts: builder.query({
      query: () => "discounts",
    }),
    getDiscountBySlug: builder.query({
      query: (slug: string) => `discounts/${slug}`,
    }),
  }),
});

export const { useGetDiscountsQuery, useGetDiscountBySlugQuery } = discountApi;
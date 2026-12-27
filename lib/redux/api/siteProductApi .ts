import { baseApi } from "./baseApi";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface SiteProductResponse {
  id: number;
  site_id: number;
  site_product_id: number;
  name: string;
  type: string;
  price: number;
  discount: number | null;
  discount_price: number | null;
  applied_discount: string | null;
  duration: number;
  image: string | null;
  video: string | null;
  site: {
    id: number;
    name: string;
    stripe_public_key: string;
    voucher_stripe_public_key: string;
  };
  product: {
    id: number;
    name: string;
    image: string;
    description: string;
    features: string;
    category: string;
  };
}
export const siteProductApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSiteProduct: builder.query<ApiResponse<SiteProductResponse>, number>({
      query: (id) => ({
        url: `site-product/${id}`,
        method: "GET",
      }),
    }),
  }),
});

export const { useGetSiteProductQuery } = siteProductApi;
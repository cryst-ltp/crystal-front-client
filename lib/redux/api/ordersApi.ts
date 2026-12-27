import { baseApi } from "./baseApi";
import type { ApiResponse, OrderResponse } from "@/lib/api/types/api";

/** Which client submitted the order — sent on every order / Apple Pay intent request. */
export type SubmitFrom = "web" | "android" | "ios";
export const SUBMIT_FROM: SubmitFrom = "web";

// Voucher-specific response shape
export interface VoucherOrderResponse {
  order: {
    id: number;
    total: number;
    discount: number;
    voucher: boolean;
    status: string;
    payment_method?: string;
  };
  payment: {
    provider: string;
    payment_url: string;
    reference: string;
    status: string;
    client_secret: string | null;
  };
  customer_voucher?: { id: number };
}

export interface ValetOrderPayload {
  name: string;
  email: string;
  entry_date: string;
  entry_time: string;
  site_product: number;
  payment_method: string;
  phone?: string;
  order_comments?: string;
  coupon_code?: string;
  submit_from?: SubmitFrom;
}

// Payload for POST orders/valet/apple-pay-intent — same shape as a valet order,
// plus the Dublin-only fields buildOrderPayload() may attach.
export interface ApplePayIntentPayload {
  name: string;
  email: string;
  entry_date: string;
  entry_time: string;
  site_product: number;
  payment_method: string;
  phone?: string;
  order_comments?: string;
  registration?: string;
  return_date?: string;
  voucher_code?: string;
  coupon_code?: string;
  submit_from?: SubmitFrom;
}

/**
 * Everything Stripe.js needs to run the wallet sheet. Only `client_secret` is
 * guaranteed: `provider` marks the payload as Apple Pay's, `redirect_url` is
 * the return_url the API wants Stripe to land on, and the rest fill in the
 * publishable key / display amount when the API sends them.
 */
export interface ApplePayIntentData {
  provider?: string;
  client_secret: string;
  redirect_url?: string;
  payment_intent_id?: string;
  amount?: number;
  currency?: string;
  stripe_public_key?: string;
}

export interface VoucherOrderPayload {
  name: string;
  email: string;
  phone: string;
  recipient_email: string;
  recipient_name: string;
  voucher_id: number;
  payment_method: string;
  voucher_message: string;
  order_comments?: string;
  coupon_code?: string;
  submit_from?: SubmitFrom;
  google_pay_token?: string;
  apple_pay_token?: string;
}

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createValetOrder: builder.mutation<
      ApiResponse<OrderResponse>,
      ValetOrderPayload
    >({
      query: (body) => ({
        url: "orders/valet",
        method: "POST",
        body: { ...body, submit_from: body.submit_from ?? SUBMIT_FROM },
      }),
      invalidatesTags: ["CustomerOrders"],
    }),

    createVoucherOrder: builder.mutation<
      ApiResponse<VoucherOrderResponse>,
      VoucherOrderPayload
    >({
      query: (body) => ({
        url: "orders/voucher",
        method: "POST",
        body: { ...body, submit_from: body.submit_from ?? SUBMIT_FROM },
      }),
      invalidatesTags: ["CustomerOrders"],
    }),

    createApplePayIntent: builder.mutation<
      ApiResponse<ApplePayIntentData>,
      ApplePayIntentPayload
    >({
      query: (body) => ({
        url: "orders/valet/apple-pay-intent",
        method: "POST",
        body: { ...body, submit_from: body.submit_from ?? SUBMIT_FROM },
      }),
    }),

    createVoucherApplePayIntent: builder.mutation<
      ApiResponse<ApplePayIntentData>,
      VoucherOrderPayload
    >({
      query: (body) => ({
        url: "orders/voucher/apple-pay-intent",
        method: "POST",
        body: { ...body, submit_from: body.submit_from ?? SUBMIT_FROM },
      }),
    }),
  }),
});

export const {
  useCreateValetOrderMutation,
  useCreateVoucherOrderMutation,
  useCreateApplePayIntentMutation,
  useCreateVoucherApplePayIntentMutation,
} = ordersApi;

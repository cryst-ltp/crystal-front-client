import { baseApi } from "./baseApi";

export interface VoucherSite {
  id: number;
  name: string;
  slug: string;
  active: boolean;
  is_bookable?: boolean;
}

export interface Voucher {
  id: number;
  name: string;
  amount: string;
  balance: string;
  status: string;
  thumbnail: string | null;
  sites: VoucherSite[];
  // Stripe publishable key for Google Pay / Apple Pay — sent by GET vouchers/{id}
  // (not by the GET vouchers list).
  stripe_public_key?: string | null;
  /** Legacy name — still read as a fallback. */
  voucher_stripe_public_key?: string | null;
}

export interface VouchersResponse {
  status: boolean;
  data: Voucher[];
}

export interface VoucherResponse {
  status: boolean;
  data: Voucher;
}

// GET vouchers/{customer_voucher_id}/status — a purchased gift voucher
export interface CustomerVoucherStatus {
  id: number;
  unique_code: string;
  status: string;
  paid: boolean;
  payment_method: string | null;
  remaining_balance: number | string | null;
  customer_name: string | null;
  customer_email: string | null;
  recipient_name: string | null;
  recipient_email: string | null;
  message: string | null;
  voucher: { id: number; name: string; amount: number | string } | null;
  updated_at: string | null;
}

export interface CustomerVoucherStatusResponse {
  data: CustomerVoucherStatus;
}

export interface CustomerVoucher extends CustomerVoucherStatus {
  created_at?: string | null;
  expires_at?: string | null;
}

function extractCustomerVouchers(raw: unknown): CustomerVoucher[] {
  if (Array.isArray(raw)) return raw as CustomerVoucher[];
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid customer vouchers response.");
  }

  const response = raw as {
    data?: unknown;
    vouchers?: unknown;
    customer_vouchers?: unknown;
  };
  if (Array.isArray(response.data)) return response.data as CustomerVoucher[];
  if (Array.isArray(response.vouchers)) return response.vouchers as CustomerVoucher[];
  if (Array.isArray(response.customer_vouchers)) {
    return response.customer_vouchers as CustomerVoucher[];
  }
  if (response.data && typeof response.data === "object") {
    const data = response.data as { data?: unknown; vouchers?: unknown };
    if (Array.isArray(data.data)) return data.data as CustomerVoucher[];
    if (Array.isArray(data.vouchers)) return data.vouchers as CustomerVoucher[];
  }

  throw new Error("Invalid customer vouchers response.");
}

// GET voucher/redemption/{unique_code} — look up a gift voucher to redeem
export interface VoucherRedemption {
  id: number;
  unique_code: string;
  status: string;
  remaining_balance: number | string;
  customer_name: string | null;
  customer_email: string | null;
  recipient_name: string | null;
  recipient_email: string | null;
  message: string | null;
  payment_method: string | null;
  voucher: { id: number; name: string; amount: number | string } | null;
  created_at: string | null;
}

export interface VoucherRedemptionResponse {
  status: boolean;
  message?: string;
  data: VoucherRedemption;
}

export const vouchersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVouchers: builder.query<VouchersResponse, void>({
      query: () => "vouchers",
    }),
    getVoucher: builder.query<VoucherResponse, number>({
      query: (id) => `vouchers/${id}`,
    }),
    getCustomerVoucherStatus: builder.query<CustomerVoucherStatusResponse, string | number>({
      query: (customerVoucherId) => `vouchers/${customerVoucherId}/status`,
    }),
    getCustomerVouchers: builder.query<CustomerVoucher[], void>({
      query: () => "customer/vouchers",
      transformResponse: extractCustomerVouchers,
    }),
    getVoucherRedemption: builder.query<VoucherRedemptionResponse, string>({
      query: (code) => `voucher/redemption/${encodeURIComponent(code)}`,
    }),
  }),
});

export const {
  useGetVouchersQuery,
  useGetVoucherQuery,
  useGetCustomerVoucherStatusQuery,
  useGetCustomerVouchersQuery,
  useLazyGetVoucherRedemptionQuery,
} = vouchersApi;
